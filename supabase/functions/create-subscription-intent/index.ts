import { serve } from 'https://deno.land/std@0.208.0/http/server.ts'
import Stripe from 'npm:stripe@13.11.0'
import { createClient } from 'npm:@supabase/supabase-js@2'
import { resolvePlan } from '../_shared/plans.ts'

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

serve(async (req) => {
  if (req.method === 'OPTIONS') return new Response(null, { headers: corsHeaders })

  try {
    const authHeader = req.headers.get('Authorization') ?? ''
    const token = authHeader.replace('Bearer ', '')

    const supabase = createClient(
      Deno.env.get('SUPABASE_URL') ?? '',
      Deno.env.get('SUPABASE_SERVICE_ROLE_KEY') ?? '',
    )

    const { data: { user }, error: authError } = await supabase.auth.getUser(token)
    if (authError || !user) {
      return new Response(JSON.stringify({ error: 'Unauthorized' }), {
        status: 401,
        headers: { 'Content-Type': 'application/json', ...corsHeaders },
      })
    }

    const body = await req.json() as { plan?: string }

    // Resolve plan to an authorized server-side Price ID: never accept an arbitrary priceId from the client
    const resolved = resolvePlan(body.plan)
    if (!resolved) {
      return new Response(JSON.stringify({ error: 'Unknown or unavailable plan' }), {
        status: 400,
        headers: { 'Content-Type': 'application/json', ...corsHeaders },
      })
    }
    const priceId = resolved.priceId
    const plan = resolved.key
    if (!priceId) {
      return new Response(JSON.stringify({ error: `${resolved.envVar} env var is not set` }), {
        status: 500,
        headers: { 'Content-Type': 'application/json', ...corsHeaders },
      })
    }

    // Load existing Stripe IDs and subscription status to prevent duplicate subscriptions
    const { data: existingProfile } = await supabase
      .from('profiles')
      .select('stripe_customer_id, stripe_subscription_id, subscription_status')
      .eq('id', user.id)
      .single()

    // Guard: if user already has a live subscription, return it rather than creating another
    if (
      existingProfile?.stripe_subscription_id &&
      (existingProfile.subscription_status === 'trialing' || existingProfile.subscription_status === 'active')
    ) {
      return new Response(
        JSON.stringify({
          alreadySubscribed: true,
          subscriptionId: existingProfile.stripe_subscription_id,
          subscription_status: existingProfile.subscription_status,
        }),
        { headers: { 'Content-Type': 'application/json', ...corsHeaders } },
      )
    }

    let customerId = existingProfile?.stripe_customer_id ?? null
    let staleSubId: string | null = null

    // If there's already a pending subscription with a live setup intent, reuse it.
    // This handles the case where the user abandoned the payment step and came back.
    if (existingProfile?.stripe_subscription_id) {
      try {
        const existingSub = await stripe.subscriptions.retrieve(existingProfile.stripe_subscription_id, {
          expand: ['pending_setup_intent'],
        })
        const psi = existingSub.pending_setup_intent as Stripe.SetupIntent | null

        // Card already saved on it (the webhook that should have told us was missed or is late):
        // repair the profile and stop here, never open a second subscription.
        if (!psi && (existingSub.status === 'trialing' || existingSub.status === 'active')) {
          await supabase.from('profiles').update({
            subscription_status: existingSub.status,
            trial_ends_at: existingSub.trial_end ? new Date(existingSub.trial_end * 1000).toISOString() : null,
            current_period_end: new Date(existingSub.current_period_end * 1000).toISOString(),
            updated_at: new Date().toISOString(),
          }).eq('id', user.id)
          return new Response(
            JSON.stringify({ alreadySubscribed: true, subscriptionId: existingSub.id, subscription_status: existingSub.status }),
            { headers: { 'Content-Type': 'application/json', ...corsHeaders } },
          )
        }

        // Same plan only: if she went back and switched monthly/yearly, a new subscription is created below.
        const samePrice = existingSub.items.data[0]?.price?.id === priceId
        if (psi?.client_secret && existingSub.status === 'trialing') {
          if (samePrice) {
            // She left the card form and came back later: the 14 days count from today, as the
            // screen says, not from her first visit.
            await stripe.subscriptions.update(existingSub.id, {
              trial_end: Math.floor(Date.now() / 1000) + 14 * 24 * 60 * 60,
              proration_behavior: 'none',
            })
            return new Response(
              JSON.stringify({ clientSecret: psi.client_secret, type: 'setup', subscriptionId: existingSub.id }),
              { headers: { 'Content-Type': 'application/json', ...corsHeaders } },
            )
          }
          // Other plan chosen: this card-less subscription is replaced below and cancelled after.
          staleSubId = existingSub.id
        }
      } catch (reuseErr) {
        console.error('create-subscription-intent reuse:', reuseErr instanceof Error ? reuseErr.message : reuseErr)
        // Subscription not found or already expired — fall through to create a new one
      }
    }

    // Reuse existing Stripe customer or create a new one
    if (!customerId) {
      const customer = await stripe.customers.create({
        email: user.email ?? '',
        metadata: { supabase_user_id: user.id, plan: plan },
      })
      customerId = customer.id
    }

    // Create subscription with 14-day trial.
    // payment_behavior: 'default_incomplete' + pending_setup_intent collects the card
    // upfront without charging. trial_settings ensures Stripe auto-cancels at trial end
    // if no payment method was ever saved.
    const subscription = await stripe.subscriptions.create({
      customer: customerId,
      items: [{ price: priceId }],
      trial_period_days: 14,
      trial_settings: {
        end_behavior: { missing_payment_method: 'cancel' },
      },
      payment_behavior: 'default_incomplete',
      payment_settings: {
        save_default_payment_method: 'on_subscription',
        payment_method_types: ['card'],
      },
      expand: ['latest_invoice.payment_intent', 'pending_setup_intent'],
      metadata: { supabase_user_id: user.id, plan },
    })

    const psi = subscription.pending_setup_intent as Stripe.SetupIntent | null
    const latestInvoice = subscription.latest_invoice as Stripe.Invoice | null
    const pi = latestInvoice?.payment_intent as Stripe.PaymentIntent | null

    let clientSecret: string | null = null
    let type: 'setup' | 'payment' = 'setup'

    if (psi?.client_secret) {
      clientSecret = psi.client_secret
      type = 'setup'
    } else if (pi?.client_secret) {
      clientSecret = pi.client_secret
      type = 'payment'
    }

    if (!clientSecret) throw new Error('No client_secret returned by Stripe subscription')

    // Save Stripe IDs so the webhook can look up the profile by stripe_customer_id.
    // Do NOT write subscription_status: the DB check constraint does not allow 'incomplete',
    // and the webhook will write 'inactive' → 'trialing' as the SetupIntent progresses.
    const { error: dbError } = await supabase.from('profiles').update({
      stripe_customer_id: customerId,
      stripe_subscription_id: subscription.id,
    }).eq('id', user.id)
    if (dbError) console.error('create-subscription-intent DB write error:', dbError.message)

    // The profile now points at the new subscription: the replaced one (no card on it) can go.
    if (staleSubId && staleSubId !== subscription.id) {
      try { await stripe.subscriptions.cancel(staleSubId) } catch (e) { console.error('create-subscription-intent cancel stale:', e) }
    }

    return new Response(
      JSON.stringify({ clientSecret, type, subscriptionId: subscription.id }),
      { headers: { 'Content-Type': 'application/json', ...corsHeaders } },
    )
  } catch (err) {
    const message = err instanceof Error ? err.message : 'Internal server error'
    console.error('create-subscription-intent error:', message)
    return new Response(
      JSON.stringify({ error: message }),
      { status: 500, headers: { 'Content-Type': 'application/json', ...corsHeaders } },
    )
  }
})
