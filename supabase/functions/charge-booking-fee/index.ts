// The pro charges a no-show fee or a late-cancellation fee on a booking with a card on file.
// Deploy with JWT verification ON: only a signed-in pro can call it, on her own bookings.
//
// Checks, in order: the booking is hers, charging is not paused by disputes, the booking is eligible
// (feeEligibility: card + consent + policy + timing + one fee per booking + caps), then an atomic claim
// on booking_guarantees (fee_status -> 'processing', attempt + 1) so two taps never charge twice.
// The PaymentIntent is created on her connected account (direct charge), off_session and confirmed at
// once, with a Stripe idempotency key per attempt. A declined card or a bank asking for authentication
// is recorded as 'failed' and explained to the pro; nothing is retried automatically.
//
// The fee does not go through the booking ledger (process_booking_payment / balance_transactions):
// stripe-webhooks skips these PaymentIntents (metadata.kind) before the ledger.
import { serve } from 'https://deno.land/std@0.208.0/http/server.ts'
import { createClient } from 'https://esm.sh/@supabase/supabase-js@2'
import Stripe from 'npm:stripe@13.11.0'
import { sendEmail } from '../_shared/email.ts'
import {
  buildFeeChargedEmail, disputeSummary, feeEligibility, ineligibleText, parseSnapshot, toStripeAmount,
  DISPUTE_WINDOW_DAYS,
} from '../_shared/no-show-fees.ts'
import type { FeeKind } from '../_shared/no-show-fees.ts'

const stripeSecretKey = Deno.env.get('STRIPE_SECRET_KEY')
if (!stripeSecretKey) throw new Error('STRIPE_SECRET_KEY is not set')
const stripe = new Stripe(stripeSecretKey, { apiVersion: '2023-10-16', httpClient: Stripe.createFetchHttpClient() })

const supabase = createClient(Deno.env.get('SUPABASE_URL') ?? '', Deno.env.get('SUPABASE_SERVICE_ROLE_KEY') ?? '')

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Methods': 'POST, OPTIONS',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
}

function json(body: unknown, status = 200) {
  return new Response(JSON.stringify(body), { status, headers: { 'Content-Type': 'application/json', ...corsHeaders } })
}

const UUID_RE = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i

/** What to tell the pro when the card did not go through. */
function failureText(code: string | null): string {
  if (code === 'authentication_required') return 'The client\'s bank asked for her approval, which is not possible without her. The fee was not charged. Contact her to settle it directly.'
  if (code === 'insufficient_funds') return 'The card was declined for insufficient funds. The fee was not charged.'
  if (code === 'expired_card') return 'The card has expired. The fee was not charged.'
  return 'The card was declined. The fee was not charged.'
}

serve(async (req) => {
  if (req.method === 'OPTIONS') return new Response(null, { headers: corsHeaders })
  if (req.method !== 'POST') return json({ error: 'method_not_allowed' }, 405)

  const jwt = (req.headers.get('Authorization') ?? '').replace('Bearer ', '')
  if (!jwt) return json({ error: 'unauthorized' }, 401)
  const { data: { user }, error: authError } = await supabase.auth.getUser(jwt)
  if (authError || !user) return json({ error: 'unauthorized' }, 401)

  let body: Record<string, unknown>
  try {
    body = await req.json()
  } catch {
    return json({ error: 'bad_request' }, 400)
  }
  const bookingId = typeof body.booking_id === 'string' ? body.booking_id : ''
  const kind = body.kind === 'no_show_fee' || body.kind === 'late_cancel_fee' ? (body.kind as FeeKind) : null
  if (!UUID_RE.test(bookingId) || !kind) return json({ error: 'bad_request' }, 400)

  try {
    const [{ data: booking }, { data: g }] = await Promise.all([
      supabase.from('bookings')
        .select('id, profile_id, status, booking_datetime, cancelled_at, cancelled_by, client_email, client_name')
        .eq('id', bookingId).eq('profile_id', user.id).maybeSingle(),
      supabase.from('booking_guarantees').select('*').eq('booking_id', bookingId).eq('profile_id', user.id).maybeSingle(),
    ])
    if (!booking) return json({ error: 'not_found' }, 404)

    const { data: profile } = await supabase
      .from('profiles')
      .select('stripe_account_id, email, full_name, salon_name, slug, timezone')
      .eq('id', user.id)
      .single()

    // Disputes on her fee charges in the last 90 days (open or lost): 3 or more pause charging.
    const since = new Date(Date.now() - DISPUTE_WINDOW_DAYS * 86_400_000).toISOString()
    const { data: disputes } = await supabase
      .from('booking_guarantees')
      .select('dispute_status, disputed_at')
      .eq('profile_id', user.id)
      .not('dispute_id', 'is', null)
      .gte('disputed_at', since)
    const paused = disputeSummary((disputes ?? []).map((d) => ({ status: d.dispute_status, disputedAt: d.disputed_at })), new Date()).blocked

    const eligibility = feeEligibility({
      kind,
      now: new Date(),
      booking: { status: booking.status, start: booking.booking_datetime, cancelledAt: booking.cancelled_at, cancelledBy: booking.cancelled_by },
      guarantee: g
        ? { paymentMethodId: g.stripe_payment_method_id, consentAt: g.consent_at, policy: g.policy, feeStatus: g.fee_status, feeAttempts: g.fee_attempts }
        : null,
      chargingPaused: paused,
    })
    if (!eligibility.ok) return json({ error: 'not_eligible', reason: eligibility.reason, message: ineligibleText(eligibility.reason) }, 409)
    const policy = parseSnapshot(g!.policy)!
    // The card lives on the account it was saved on: it must still be hers.
    if (!profile?.stripe_account_id || profile.stripe_account_id !== g!.stripe_account_id) {
      return json({ error: 'not_eligible', reason: 'no_card', message: 'This card was saved on another payment account.' }, 409)
    }

    // ── Atomic claim: one charge in flight per booking ─────────────────────────
    const attempt = Number(g!.fee_attempts ?? 0) + 1
    const { data: claimed, error: claimErr } = await supabase
      .from('booking_guarantees')
      .update({ fee_status: 'processing', fee_attempts: attempt, fee_kind: kind, fee_amount: eligibility.amount, fee_failure_code: null, fee_failure_message: null })
      .eq('booking_id', bookingId)
      .eq('fee_attempts', attempt - 1)
      .or('fee_status.is.null,fee_status.eq.failed')
      .select('booking_id')
    if (claimErr) throw claimErr
    if (!claimed?.length) return json({ error: 'not_eligible', reason: 'in_progress', message: ineligibleText('in_progress') }, 409)

    const studio = String(profile.salon_name || profile.full_name || 'Your beauty pro')
    let pi: Stripe.PaymentIntent | null = null
    let failureCode: string | null = null
    let failureMessage: string | null = null
    try {
      pi = await stripe.paymentIntents.create(
        {
          amount: toStripeAmount(eligibility.amount, eligibility.currency),
          currency: eligibility.currency,
          customer: g!.stripe_customer_id,
          payment_method: g!.stripe_payment_method_id,
          payment_method_types: ['card'],
          off_session: true,
          confirm: true,
          description: `${kind === 'no_show_fee' ? 'No-show fee' : 'Late cancellation fee'}, ${studio}`.slice(0, 200),
          metadata: { booking_id: bookingId, profile_id: user.id, kind },
        },
        { idempotencyKey: `booking-fee-${bookingId}-${attempt}`, stripeAccount: g!.stripe_account_id },
      )
    } catch (err) {
      const e = err as { type?: string; code?: string; decline_code?: string; message?: string; raw?: { payment_intent?: { id?: string } } }
      if (e.type === 'StripeCardError' || e.code === 'authentication_required') {
        failureCode = e.code === 'card_declined' && e.decline_code ? e.decline_code : (e.code ?? 'card_declined')
        failureMessage = (e.message ?? '').slice(0, 300)
        const failedPi = e.raw?.payment_intent?.id
        // Leave nothing half-open on her account.
        if (failedPi) {
          try { await stripe.paymentIntents.cancel(failedPi, {}, { stripeAccount: g!.stripe_account_id }) } catch { /* already final */ }
        }
      } else {
        // Unknown outcome (network, Stripe outage): the charge may or may not exist. Give the attempt
        // back, so her next tap reuses the SAME idempotency key: Stripe then returns the original
        // result instead of charging twice.
        await supabase.from('booking_guarantees')
          .update({ fee_status: g!.fee_status ?? null, fee_attempts: attempt - 1, fee_failure_code: 'error', fee_failure_message: 'Stripe could not be reached' })
          .eq('booking_id', bookingId)
          .eq('fee_attempts', attempt)
        throw err
      }
    }

    if (!pi || failureCode) {
      await supabase.from('booking_guarantees')
        .update({ fee_status: 'failed', fee_failure_code: failureCode, fee_failure_message: failureMessage })
        .eq('booking_id', bookingId)
      console.log(`[charge-booking-fee] ${kind} on ${bookingId} failed: ${failureCode}`)
      return json({ ok: false, status: 'failed', reason: failureCode, message: failureText(failureCode) })
    }

    const status = pi.status === 'succeeded' ? 'succeeded' : pi.status === 'processing' ? 'processing' : 'failed'
    const chargedAt = new Date().toISOString()
    await supabase.from('booking_guarantees')
      .update({
        fee_status: status,
        fee_payment_intent_id: pi.id,
        fee_charged_at: status === 'failed' ? null : chargedAt,
        ...(status === 'failed' ? { fee_failure_code: pi.status, fee_failure_message: 'The payment needs an action from the client.' } : {}),
      })
      .eq('booking_id', bookingId)

    if (status === 'failed') {
      try { await stripe.paymentIntents.cancel(pi.id, {}, { stripeAccount: g!.stripe_account_id }) } catch { /* ignore */ }
      return json({ ok: false, status: 'failed', reason: 'authentication_required', message: failureText('authentication_required') })
    }

    // A charged no-show is a no-show.
    if (kind === 'no_show_fee' && (booking.status === 'confirmed' || booking.status === 'paid')) {
      await supabase.from('bookings').update({ status: 'no_show' }).eq('id', bookingId).eq('status', booking.status)
    }

    // Email to the client: what, why, the policy she accepted and when, the studio contact. Never fails the charge.
    if (booking.client_email && status === 'succeeded') {
      try {
        const email = buildFeeChargedEmail({
          kind,
          policy,
          amount: eligibility.amount,
          appointmentStart: booking.booking_datetime,
          consentAt: g!.consent_at,
          timezone: profile.timezone || 'Europe/Paris',
          studioName: studio,
          studioEmail: profile.email ?? null,
          studioSlug: profile.slug ?? null,
        })
        await sendEmail(String(booking.client_email).trim(), email.subject, email.html, profile.email ? { replyTo: profile.email } : {})
      } catch (mailErr) {
        console.error('[charge-booking-fee] client email failed:', mailErr)
      }
    }

    return json({ ok: true, status, amount: eligibility.amount, currency: eligibility.currency })
  } catch (e) {
    console.error('[charge-booking-fee] failed:', e instanceof Error ? e.message : String(e))
    return json({ error: 'server_error' }, 500)
  }
})
