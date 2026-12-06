// Server side of "card on file": finishing a pay-on-arrival booking once the client's card is saved
// (SetupIntent on the pro's connected account), and saving the card of a deposit booking from its
// PaymentIntent. Used by booking-card (called by the booking flow right after confirmSetup) and by
// stripe-webhooks (backup when the page was closed or a 3D Secure redirect happened).
import type Stripe from 'npm:stripe@13.11.0'
import type { SupabaseClient } from 'https://esm.sh/@supabase/supabase-js@2'
import { fetchBookingAddonNames } from './booking-addons.ts'
import { sendOnArrivalConfirmation } from './on-arrival-confirmation.ts'
import { parseSnapshot } from './no-show-fees.ts'

export type FinalizeResult = 'confirmed' | 'already_confirmed' | 'not_found' | 'no_consent' | 'card_not_saved' | 'expired'

/**
 * Pay-on-arrival booking with a card: once the SetupIntent succeeded and the client accepted the policy,
 * save the card and confirm the booking (pending -> confirmed), then send the usual confirmation emails.
 * Idempotent: the conditional update decides who sends the emails.
 */
export async function finalizeCardBooking(
  supabase: SupabaseClient,
  stripe: Stripe,
  bookingId: string,
): Promise<FinalizeResult> {
  const { data: g } = await supabase
    .from('booking_guarantees')
    .select('booking_id, stripe_account_id, stripe_setup_intent_id, stripe_payment_method_id, consent_at, policy')
    .eq('booking_id', bookingId)
    .maybeSingle()
  if (!g || !g.stripe_setup_intent_id) return 'not_found'
  if (!g.consent_at) return 'no_consent'

  const si = await stripe.setupIntents.retrieve(g.stripe_setup_intent_id, {}, { stripeAccount: g.stripe_account_id })
  if (si.status !== 'succeeded' || !si.payment_method || si.metadata?.booking_id !== bookingId) return 'card_not_saved'
  const pm = typeof si.payment_method === 'string' ? si.payment_method : si.payment_method.id

  if (g.stripe_payment_method_id !== pm) {
    await supabase.from('booking_guarantees').update({ stripe_payment_method_id: pm }).eq('booking_id', bookingId)
  }

  const { data: updated, error } = await supabase
    .from('bookings')
    .update({ status: 'confirmed', expires_at: null })
    .eq('id', bookingId)
    .eq('status', 'pending')
    .select('id, profile_id, service_id, booking_datetime, price_total, currency, client_name, client_email, client_phone')
  if (error) throw error
  if (!updated?.length) {
    const { data: b } = await supabase.from('bookings').select('status').eq('id', bookingId).maybeSingle()
    return b?.status === 'confirmed' || b?.status === 'completed' || b?.status === 'no_show' ? 'already_confirmed' : 'expired'
  }

  const b = updated[0]
  const { data: profile } = await supabase.from('profiles').select('timezone').eq('id', b.profile_id).maybeSingle()
  await sendOnArrivalConfirmation(supabase, {
    bookingId,
    profileId: b.profile_id,
    serviceId: b.service_id,
    bookingDt: new Date(b.booking_datetime),
    timezone: (profile?.timezone as string | null) ?? 'Europe/Paris',
    currency: String(b.currency ?? 'eur').toLowerCase(),
    bookingPrice: Number(b.price_total),
    clientName: String(b.client_name ?? ''),
    clientEmail: String(b.client_email ?? '').trim(),
    clientPhone: String(b.client_phone ?? ''),
    addonNames: await fetchBookingAddonNames(supabase, bookingId),
    policyText: parseSnapshot(g.policy)?.policy_text ?? null,
  })
  return 'confirmed'
}

/**
 * Deposit booking with a card: the deposit PaymentIntent was created with setup_future_usage, so the
 * card it was paid with is the card on file. Never throws (runs after the ledger in the webhook).
 */
export async function saveDepositCard(supabase: SupabaseClient, pi: Stripe.PaymentIntent): Promise<void> {
  try {
    const bookingId = pi.metadata?.booking_id
    if (!bookingId || pi.metadata?.card_on_file !== '1' || !pi.payment_method) return
    const pm = typeof pi.payment_method === 'string' ? pi.payment_method : pi.payment_method.id
    const { error } = await supabase
      .from('booking_guarantees')
      .update({ stripe_payment_method_id: pm })
      .eq('booking_id', bookingId)
      .is('stripe_payment_method_id', null)
    if (error) console.error('[card_on_file] saving the deposit card failed:', error.message)
  } catch (e) {
    console.error('[card_on_file] saveDepositCard failed:', e)
  }
}
