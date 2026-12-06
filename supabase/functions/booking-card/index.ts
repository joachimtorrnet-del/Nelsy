// Public endpoint of the booking flow for "card on file" (no-show protection).
//
//   action 'consent'  the client ticked the policy checkbox and pressed the button: record when, from which
//                     IP and device, BEFORE her card is confirmed with Stripe. The policy text itself was
//                     written server-side by create-payment-intent (booking_guarantees.policy).
//   action 'confirm'  right after stripe.confirmSetup succeeded (pay-on-arrival offers): check the
//                     SetupIntent on the pro's connected account, save the card, confirm the booking and
//                     send the confirmation emails. stripe-webhooks does the same on setup_intent.succeeded
//                     as a backup. Deposit offers do not call it: the deposit webhook saves the card.
//
// The booking_session_token returned by create-payment-intent is the credential (same as its retries).
// Deploy with the same JWT setting as create-payment-intent (the booking page calls it with the anon key).
import { serve } from 'https://deno.land/std@0.208.0/http/server.ts'
import { createClient } from 'https://esm.sh/@supabase/supabase-js@2'
import Stripe from 'npm:stripe@13.11.0'
import { finalizeCardBooking } from '../_shared/booking-card.ts'
import { clientIpFrom } from '../_shared/no-show-fees.ts'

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

serve(async (req) => {
  if (req.method === 'OPTIONS') return new Response('ok', { headers: corsHeaders })
  if (req.method !== 'POST') return json({ error: 'method_not_allowed' }, 405)

  let body: Record<string, unknown>
  try {
    body = await req.json()
  } catch {
    return json({ error: 'bad_request' }, 400)
  }
  const bookingId = typeof body.booking_id === 'string' ? body.booking_id : ''
  const token = typeof body.booking_session_token === 'string' ? body.booking_session_token : ''
  const action = body.action
  if (!UUID_RE.test(bookingId) || !UUID_RE.test(token)) return json({ error: 'bad_request' }, 400)

  try {
    const { data: booking } = await supabase
      .from('bookings')
      .select('id, status, booking_session_token, expires_at')
      .eq('id', bookingId)
      .maybeSingle()
    if (!booking || booking.booking_session_token !== token) return json({ error: 'not_found' }, 404)

    if (action === 'consent') {
      if (booking.status !== 'pending') return json({ error: 'not_pending' }, 409)
      if (booking.expires_at && new Date(booking.expires_at) < new Date()) return json({ error: 'expired' }, 409)
      const ua = (req.headers.get('user-agent') ?? '').slice(0, 500) || null
      const ip = clientIpFrom((n) => req.headers.get(n))
      // First consent wins: a retry never moves the timestamp.
      const { data: rows, error } = await supabase
        .from('booking_guarantees')
        .update({ consent_at: new Date().toISOString(), consent_ip: ip, consent_user_agent: ua })
        .eq('booking_id', bookingId)
        .is('consent_at', null)
        .select('booking_id')
      if (error) throw error
      if (!rows?.length) {
        const { data: g } = await supabase.from('booking_guarantees').select('consent_at').eq('booking_id', bookingId).maybeSingle()
        if (!g) return json({ error: 'not_found' }, 404)
      }
      return json({ ok: true })
    }

    if (action === 'confirm') {
      const result = await finalizeCardBooking(supabase, stripe, bookingId)
      if (result === 'confirmed' || result === 'already_confirmed') return json({ ok: true, status: 'confirmed' })
      return json({ error: result }, 409)
    }

    return json({ error: 'bad_request' }, 400)
  } catch (e) {
    console.error('[booking-card] failed:', e instanceof Error ? e.message : String(e))
    return json({ error: 'server_error' }, 500)
  }
})
