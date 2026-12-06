// Confirmation of a pay-on-arrival booking (emails to the client and the pro, push to the pro).
// Moved out of create-payment-intent unchanged, so the card-on-file path (booking-card, stripe-webhooks)
// sends exactly the same messages once the card is saved. Never throws.
import type { SupabaseClient } from 'https://esm.sh/@supabase/supabase-js@2'
import { sendEmail, esc, row, layout } from './email.ts'
import { fetchOnlineSession, onlineSessionRows, onlineSessionNote } from './online-session.ts'
import { notifyPro, newBookingMessage, pushFeatureEnabled } from './push.ts'
import { manageUrlFor, manageLinkHtml } from './manage-link.ts'
import { serviceWithAddonsLabel } from './addons.ts'

export interface OnArrivalConfirmation {
  bookingId: string
  profileId: string
  serviceId: string
  bookingDt: Date
  timezone: string
  currency: string
  bookingPrice: number
  clientName: string
  clientEmail: string
  clientPhone: string
  addonNames: string[]
  /** The cancellation policy she accepted, when a card was saved (shown in her email). */
  policyText?: string | null
}

export async function sendOnArrivalConfirmation(supabase: SupabaseClient, c: OnArrivalConfirmation): Promise<void> {
  const isZeroDecimal = ['jpy', 'krw'].includes(c.currency)
  // Email failures must never fail a booking that is already confirmed.
  try {
    const [{ data: pro }, { data: svc }, online] = await Promise.all([
      supabase.from('profiles').select('email, full_name, salon_name, slug').eq('id', c.profileId).single(),
      supabase.from('services').select('name, on_arrival_methods').eq('id', c.serviceId).single(),
      // Display only (video call badge + link). Best-effort, never affects the booking.
      fetchOnlineSession(supabase, c.serviceId),
    ])
    const when = new Intl.DateTimeFormat('en-US', { weekday: 'long', day: 'numeric', month: 'long', hour: '2-digit', minute: '2-digit', timeZone: c.timezone }).format(c.bookingDt)
    const amount = new Intl.NumberFormat('en-US', { style: 'currency', currency: c.currency.toUpperCase(), minimumFractionDigits: isZeroDecimal ? 0 : 2 }).format(c.bookingPrice)
    const methods = Array.isArray(svc?.on_arrival_methods) && svc.on_arrival_methods.length
      ? svc.on_arrival_methods.map((m: string) => (m === 'cash' ? 'Cash' : m === 'card' ? 'Card' : m)).join(' or ')
      : 'At the studio'
    const proName = esc(pro?.salon_name || pro?.full_name || 'your beauty pro')
    const serviceName = esc(serviceWithAddonsLabel(svc?.name ?? 'Your appointment', c.addonNames))
    const clientName = esc(c.clientName)
    const payWhere = online.online ? 'To pay at the session' : 'To pay at the studio'
    // Private link to cancel or move the appointment. Never throws; empty when unavailable.
    const manageHtml = manageLinkHtml(await manageUrlFor(supabase, c.bookingId))
    const policyHtml = c.policyText
      ? `<div style="border:1px solid #e5e7eb;border-radius:12px;padding:16px;margin-bottom:20px"><p style="color:#4b5563;margin:0;font-size:14px;line-height:1.5">${esc(c.policyText)}</p></div>`
      : ''

    await Promise.all([
      sendEmail(
        c.clientEmail,
        `Booking confirmed: ${svc?.name ?? 'your appointment'} with ${pro?.salon_name || pro?.full_name || 'your beauty pro'}`,
        layout(
          'Your booking is confirmed',
          `With ${proName}. Nothing to pay now: you pay at the appointment.`,
          row('Service', serviceName) + row('When', esc(when)) + onlineSessionRows(online, c.timezone, c.bookingDt, 'client') + row(payWhere, esc(amount)) + row('Payment', esc(methods), true),
          policyHtml + onlineSessionNote(online, 'client', pro?.salon_name || pro?.full_name || 'your pro') + manageHtml +
            (pro?.slug ? `<div style="text-align:center"><a href="https://getnelsy.com/${encodeURIComponent(pro.slug)}" style="color:#F52B8C;font-weight:600">View ${proName}&rsquo;s page</a></div>` : ''),
        ),
      ),
      pro?.email
        ? sendEmail(
            pro.email,
            `New booking: ${c.clientName.trim().slice(0, 60)}, ${svc?.name ?? 'appointment'}`,
            layout(
              'New booking',
              c.policyText
                ? 'Pay on arrival: collect the payment at the appointment and record it in Nelsy. A card is on file for your no-show policy.'
                : 'Pay on arrival: collect the payment at the appointment and record it in Nelsy.',
              row('Client', clientName) + row('Service', serviceName) + row('When', esc(when)) + onlineSessionRows(online, c.timezone, c.bookingDt, 'pro') + row('To collect', esc(amount)) + row('Client phone', esc(c.clientPhone || 'Not given'), true),
              onlineSessionNote(online, 'pro') + `<div style="text-align:center"><a href="https://getnelsy.com/dashboard" style="display:inline-block;background:#F52B8C;color:#ffffff;font-weight:700;padding:14px 28px;border-radius:12px;text-decoration:none">View in dashboard</a></div>`,
            ),
          )
        : Promise.resolve(),
    ])
  } catch (emailErr) {
    console.error('[on_arrival] confirmation emails failed', emailErr)
  }

  // Push to the pro's phone. After the booking insert and the emails; never affects the
  // response. Off until PUSH_ENABLED is set (docs/mobile/push-notifications.md).
  if (pushFeatureEnabled(Deno.env.get('PUSH_ENABLED'))) {
    try {
      const { data: pushSvc } = await supabase.from('services').select('name').eq('id', c.serviceId).maybeSingle()
      await notifyPro(supabase, c.profileId, newBookingMessage({
        clientName: c.clientName,
        serviceName: pushSvc?.name,
        bookingDatetime: c.bookingDt.toISOString(),
        timezone: c.timezone,
      }))
    } catch (pushErr) {
      console.error('[on_arrival] push failed (non-blocking)', pushErr)
    }
  }
}
