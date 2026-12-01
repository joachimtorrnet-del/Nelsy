// Links an Apple in-app subscription to the signed-in pro and puts her page live.
//
// Called by the iOS app right after a purchase or a restore, with the transaction id StoreKit
// returned. The id is only a pointer: the state of the subscription is read from Apple
// (see ../_shared/apple.ts). The purchase carries appAccountToken = her Nelsy account id, so a
// transaction bought for one account cannot be attached to another.
import { serve } from 'https://deno.land/std@0.208.0/http/server.ts'
import { createClient } from 'https://esm.sh/@supabase/supabase-js@2'
import Stripe from 'npm:stripe@13.11.0'
import { appleConfig, applePatch, appleSubscriptionState } from '../_shared/apple.ts'

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Methods': 'POST, OPTIONS',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
}
const json = (body: unknown, status = 200) =>
  new Response(JSON.stringify(body), { status, headers: { 'Content-Type': 'application/json', ...corsHeaders } })

serve(async (req) => {
  if (req.method === 'OPTIONS') return new Response(null, { headers: corsHeaders })
  try {
    const token = (req.headers.get('Authorization') ?? '').replace('Bearer ', '')
    if (!token) return json({ error: 'Unauthorized' }, 401)
    const supabase = createClient(Deno.env.get('SUPABASE_URL') ?? '', Deno.env.get('SUPABASE_SERVICE_ROLE_KEY') ?? '')
    const { data: { user }, error: authError } = await supabase.auth.getUser(token)
    if (authError || !user) return json({ error: 'Unauthorized' }, 401)

    const cfg = appleConfig((n) => Deno.env.get(n))
    if (!cfg) return json({ error: 'Apple purchases are not configured yet.' }, 503)

    const { transactionId } = await req.json().catch(() => ({})) as { transactionId?: string }
    if (!transactionId || !/^\d{1,32}$/.test(transactionId)) return json({ error: 'Missing transaction.' }, 400)

    const state = await appleSubscriptionState(cfg, transactionId)
    if (!state) return json({ error: 'Apple does not know this purchase.' }, 404)
    const { status, tx, renewal } = state
    if (!tx.originalTransactionId) return json({ error: 'Apple does not know this purchase.' }, 404)

    // The app sets appAccountToken to the account id at purchase. A restore of an older purchase may
    // lack it; a different account id is always refused.
    if (tx.appAccountToken && tx.appAccountToken.toLowerCase() !== user.id.toLowerCase()) {
      return json({ error: 'This Apple subscription belongs to another Nelsy account.' }, 409)
    }

    const { data: owner } = await supabase
      .from('profiles').select('id').eq('apple_original_transaction_id', tx.originalTransactionId).maybeSingle()
    if (owner && owner.id !== user.id) {
      return json({ error: 'This Apple subscription is already linked to another Nelsy account.' }, 409)
    }

    const { data: profile, error: profileError } = await supabase
      .from('profiles')
      .select('billing_provider, subscription_status, stripe_subscription_id')
      .eq('id', user.id).single()
    if (profileError || !profile) return json({ error: 'Profile not found' }, 404)

    const patch = applePatch(status, tx, renewal)
    const live = patch.subscription_status === 'trialing' || patch.subscription_status === 'active'

    // Never two plans for one account. A paying Stripe plan is kept and the Apple purchase refused
    // (she must cancel one). A Stripe free trial without a card is simply replaced by the Apple one.
    if (live && profile.billing_provider !== 'apple' && profile.stripe_subscription_id) {
      if (profile.subscription_status === 'active' || profile.subscription_status === 'past_due') {
        return json({ error: 'This account already has a plan paid on getnelsy.com. Manage it there.' }, 409)
      }
      const stripeKey = Deno.env.get('STRIPE_SECRET_KEY')
      if (stripeKey) {
        try {
          const stripe = new Stripe(stripeKey, { apiVersion: '2023-10-16', httpClient: Stripe.createFetchHttpClient() })
          await stripe.subscriptions.cancel(profile.stripe_subscription_id as string)
        } catch (e) {
          console.error('[apple-subscription] could not cancel the Stripe trial', e instanceof Error ? e.message : e)
        }
      }
    }

    const { error: updateError } = await supabase.from('profiles').update({
      billing_provider: 'apple',
      apple_original_transaction_id: tx.originalTransactionId,
      stripe_subscription_id: null,
      ...patch,
      onboarding_completed: true,
      updated_at: new Date().toISOString(),
    }).eq('id', user.id)
    if (updateError) {
      console.error('[apple-subscription] profile update', updateError.message)
      return json({ error: 'Could not save the subscription.' }, 500)
    }

    return json({ status: patch.subscription_status, trialEnd: patch.trial_ends_at, periodEnd: patch.current_period_end, plan: patch.plan })
  } catch (err) {
    console.error('apple-subscription error:', err instanceof Error ? err.message : err)
    return json({ error: 'Internal server error' }, 500)
  }
})
