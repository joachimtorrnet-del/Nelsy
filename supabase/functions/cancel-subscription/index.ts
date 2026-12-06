import { serve } from 'https://deno.land/std@0.208.0/http/server.ts'
import { createClient } from 'npm:@supabase/supabase-js@2'
import Stripe from 'npm:stripe@13.11.0'

const stripeSecretKey = Deno.env.get('STRIPE_SECRET_KEY')
if (!stripeSecretKey) throw new Error('STRIPE_SECRET_KEY is not set')

const stripe = new Stripe(stripeSecretKey, { apiVersion: '2023-10-16', httpClient: Stripe.createFetchHttpClient() })

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Methods': 'POST, OPTIONS',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
}

serve(async (req) => {
  if (req.method === 'OPTIONS') return new Response(null, { headers: corsHeaders })

  try {
    // Same sign-in check as start-trial: the token is verified with the service client. The old
    // anon-key client stopped accepting session tokens, so every cancellation answered 401.
    const token = (req.headers.get('authorization') ?? '').replace(/^Bearer\s+/i, '')
    const supabase = createClient(
      Deno.env.get('SUPABASE_URL') ?? '',
      Deno.env.get('SUPABASE_SERVICE_ROLE_KEY') ?? ''
    )
    const { data: { user }, error: authError } = token ? await supabase.auth.getUser(token) : { data: { user: null }, error: null }
    if (authError || !user) {
      console.error('cancel-subscription auth:', authError?.message ?? 'no token')
      return new Response(JSON.stringify({ error: 'Your session expired. Please log in again and retry.' }), {
        status: 401, headers: { 'Content-Type': 'application/json', ...corsHeaders },
      })
    }

    const { data: profile, error: profileError } = await supabase
      .from('profiles')
      .select('stripe_customer_id, stripe_subscription_id')
      .eq('id', user.id)
      .single()

    if (profileError || !profile?.stripe_customer_id) {
      return new Response(JSON.stringify({ error: 'No Stripe customer found.' }), {
        status: 400, headers: { 'Content-Type': 'application/json', ...corsHeaders },
      })
    }

    // The subscription her page runs on first; otherwise any live one of this customer.
    let subscription: Stripe.Subscription | null = null
    if (profile.stripe_subscription_id) {
      try {
        const own = await stripe.subscriptions.retrieve(profile.stripe_subscription_id)
        if (own.customer === profile.stripe_customer_id && ['trialing', 'active', 'past_due'].includes(own.status)) subscription = own
      } catch { /* not found: look it up below */ }
    }
    if (!subscription) {
      const live = await stripe.subscriptions.list({ customer: profile.stripe_customer_id, status: 'all', limit: 20 })
      subscription = live.data.find((s) => ['trialing', 'active', 'past_due'].includes(s.status)) ?? null
    }
    if (!subscription) {
      return new Response(JSON.stringify({ error: 'No active subscription found.' }), {
        status: 400, headers: { 'Content-Type': 'application/json', ...corsHeaders },
      })
    }

    const updated = await stripe.subscriptions.update(subscription.id, {
      cancel_at_period_end: true,
    })

    return new Response(JSON.stringify({
      success: true,
      current_period_end: updated.current_period_end,
    }), {
      headers: { 'Content-Type': 'application/json', ...corsHeaders },
    })
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : 'Internal server error'
    console.error('cancel-subscription error:', message)
    return new Response(JSON.stringify({ error: message }), {
      status: 500, headers: { 'Content-Type': 'application/json', ...corsHeaders },
    })
  }
})
