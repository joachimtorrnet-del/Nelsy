import { serve } from 'https://deno.land/std@0.208.0/http/server.ts'
import { createClient } from 'https://esm.sh/@supabase/supabase-js@2'
import Stripe from 'npm:stripe@13.11.0'
import { CONNECT_PROFILE_COLUMNS, ensureConnectAccount } from '../_shared/connect-account.ts'

const stripeSecretKey = Deno.env.get('STRIPE_SECRET_KEY')
if (!stripeSecretKey) throw new Error('STRIPE_SECRET_KEY is not set')

const stripe = new Stripe(stripeSecretKey, {
  apiVersion: '2023-10-16',
  httpClient: Stripe.createFetchHttpClient(),
})

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Methods': 'POST, OPTIONS',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
}

// ── Origin validation ─────────────────────────────────────────────────────────
const DEFAULT_ALLOWED_ORIGINS = ['https://getnelsy.com', 'http://localhost:5173', 'http://localhost:3000']
function getAllowedOrigins(): string[] {
  const env = Deno.env.get('ALLOWED_ORIGINS')
  if (env) return env.split(',').map((o) => o.trim()).filter(Boolean)
  return DEFAULT_ALLOWED_ORIGINS
}
function validateOrigin(url: string): boolean {
  return getAllowedOrigins().some((origin) => url.startsWith(origin))
}

serve(async (req) => {
  if (req.method === 'OPTIONS') return new Response(null, { headers: corsHeaders })

  const jsonError = (msg: string, status = 400) =>
    new Response(JSON.stringify({ error: msg }), {
      status,
      headers: { 'Content-Type': 'application/json', ...corsHeaders },
    })

  try {
    const authHeader = req.headers.get('Authorization') ?? ''
    const token = authHeader.replace('Bearer ', '')
    if (!token) return jsonError('Unauthorized', 401)

    const supabase = createClient(
      Deno.env.get('SUPABASE_URL') ?? '',
      Deno.env.get('SUPABASE_SERVICE_ROLE_KEY') ?? '',
    )

    const { data: { user }, error: authError } = await supabase.auth.getUser(token)
    if (authError || !user) return jsonError('Unauthorized', 401)

    const {
      refresh_url,
      return_url,
      country,
      timezone: clientTimezone,
      currency: clientCurrency,
      link_type = 'account_onboarding',
      business_type: clientBusinessType,
    } = await req.json() as {
      refresh_url: string
      return_url: string
      country?: string
      timezone?: string
      currency?: string
      link_type?: 'account_onboarding' | 'account_update'
      business_type?: string
    }
    if (!refresh_url || !return_url) return jsonError('Missing refresh_url or return_url')
    if (link_type !== 'account_onboarding' && link_type !== 'account_update') {
      return jsonError('link_type must be account_onboarding or account_update')
    }

    const appUrl = Deno.env.get('APP_URL') ?? 'https://getnelsy.com'
    const safeRefreshUrl = validateOrigin(refresh_url) ? refresh_url : `${appUrl}/onboarding-stripe`
    const safeReturnUrl  = validateOrigin(return_url)  ? return_url  : `${appUrl}/stripe/return`

    const profile_id = user.id

    const { data: profile, error: profileError } = await supabase
      .from('profiles')
      .select(CONNECT_PROFILE_COLUMNS)
      .eq('id', profile_id)
      .single()

    if (profileError || !profile) return jsonError('Profile not found', 404)

    let accountId = profile.stripe_account_id
    // null: no account created in this call. true/false: whether Stripe accepted the prefilled answers.
    let prefilled: boolean | null = null

    // account_update: generate a management link for an existing account only.
    // Use this to update bank account details, KYC documents, or personal info.
    if (link_type === 'account_update') {
      if (!accountId) return jsonError('No Stripe account exists — use account_onboarding first', 400)
      const updateLink = await stripe.accountLinks.create({
        account: accountId,
        refresh_url: safeRefreshUrl,
        return_url: safeReturnUrl,
        type: 'account_update',
      })
      return new Response(
        JSON.stringify({ url: updateLink.url, account_id: accountId }),
        { headers: { 'Content-Type': 'application/json', ...corsHeaders } },
      )
    }

    if (!accountId) {
      // Same creation and prefill as create-account-session (embedded onboarding): see _shared/connect-account.ts
      const result = await ensureConnectAccount({
        stripe,
        supabase,
        profileId: profile_id,
        profile,
        country,
        timezone: clientTimezone,
        currency: clientCurrency,
        businessType: clientBusinessType,
        logTag: '[create-connect-account]',
      })
      if (!result.ok) return jsonError(result.error, result.status)
      accountId = result.accountId
      prefilled = result.prefilled
    }

    const accountLink = await stripe.accountLinks.create({
      account: accountId,
      refresh_url: safeRefreshUrl,
      return_url: safeReturnUrl,
      type: 'account_onboarding',
    })

    return new Response(
      JSON.stringify({ url: accountLink.url, account_id: accountId, prefilled }),
      { headers: { 'Content-Type': 'application/json', ...corsHeaders } },
    )
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : 'Internal server error'
    return new Response(JSON.stringify({ error: message }), {
      status: 500,
      headers: { 'Content-Type': 'application/json', ...corsHeaders },
    })
  }
})
