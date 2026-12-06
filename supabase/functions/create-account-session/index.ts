// Embedded Stripe onboarding on the website (StripeSettings): returns a single-use Account Session
// client secret for the account_onboarding component. Creates her Express account first when she
// has none, with the same prefill as create-connect-account (shared helper). Connect.js calls this
// again whenever a session expires, so every call creates a fresh Account Session.
// Docs: https://docs.stripe.com/connect/supported-embedded-components/account-onboarding
//       https://docs.stripe.com/api/account_sessions/create
// Deploy with JWT verification on (the default).
import { serve } from 'https://deno.land/std@0.208.0/http/server.ts'
import { createClient } from 'https://esm.sh/@supabase/supabase-js@2'
import Stripe from 'npm:stripe@13.11.0'
import { CONNECT_PROFILE_COLUMNS, ensureConnectAccount } from '../_shared/connect-account.ts'

const stripeSecretKey = Deno.env.get('STRIPE_SECRET_KEY')
if (!stripeSecretKey) throw new Error('STRIPE_SECRET_KEY is not set')

// Same SDK and API version as the other functions: stripe@13.11.0 already has
// accountSessions.create with components.account_onboarding.
const stripe = new Stripe(stripeSecretKey, {
  apiVersion: '2023-10-16',
  httpClient: Stripe.createFetchHttpClient(),
})

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Methods': 'POST, OPTIONS',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
}

serve(async (req) => {
  if (req.method === 'OPTIONS') return new Response(null, { headers: corsHeaders })

  const json = (body: unknown, status = 200) =>
    new Response(JSON.stringify(body), {
      status,
      headers: { 'Content-Type': 'application/json', ...corsHeaders },
    })
  const jsonError = (msg: string, status = 400) => json({ error: msg }, status)

  try {
    if (req.method !== 'POST') return jsonError('Method not allowed', 405)

    const authHeader = req.headers.get('Authorization') ?? ''
    const token = authHeader.replace('Bearer ', '')
    if (!token) return jsonError('Unauthorized', 401)

    const supabase = createClient(
      Deno.env.get('SUPABASE_URL') ?? '',
      Deno.env.get('SUPABASE_SERVICE_ROLE_KEY') ?? '',
    )

    const { data: { user }, error: authError } = await supabase.auth.getUser(token)
    if (authError || !user) return jsonError('Unauthorized', 401)

    // The choices made on the Nelsy screen before the account exists. Ignored once she has one
    // (session refreshes and the 5 pros who already started send nothing new).
    const body = await req.json().catch(() => ({})) as {
      country?: string
      timezone?: string
      currency?: string
      business_type?: string
    }

    const { data: profile, error: profileError } = await supabase
      .from('profiles')
      .select(CONNECT_PROFILE_COLUMNS)
      .eq('id', user.id)
      .single()

    if (profileError || !profile) return jsonError('Profile not found', 404)

    const result = await ensureConnectAccount({
      stripe,
      supabase,
      profileId: user.id,
      profile,
      country: body.country,
      timezone: body.timezone,
      currency: body.currency,
      businessType: body.business_type,
      logTag: '[create-account-session]',
    })
    if (!result.ok) return jsonError(result.error, result.status)

    // Express accounts: Stripe collects requirements, so Stripe's own sign-in step stays on
    // (disable_stripe_user_authentication is only allowed when the platform collects them).
    // features.external_account_collection defaults to true, so her bank details are collected in
    // the form; no `features` are sent (they are not in the stripe@13.11.0 types, and the defaults
    // are what we want).
    const session = await stripe.accountSessions.create({
      account: result.accountId,
      components: {
        account_onboarding: { enabled: true },
      },
    })

    // Only the single-use client secret leaves the server.
    return json({ client_secret: session.client_secret })
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : 'Internal server error'
    console.error('[create-account-session]', message)
    return jsonError(message, 500)
  }
})
