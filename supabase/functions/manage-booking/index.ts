// Public endpoint behind the page /manage/<token>: a client looks at, cancels or moves her own
// booking. The token (booking_manage_tokens) is the only credential; it is sent to her by email.
//
// Rules:
//   - the pro can switch client changes off (profiles.client_changes_enabled)
//   - changes stop cancellation_hours before the appointment (profiles.cancellation_hours, default 24)
//   - only confirmed or paid bookings can be changed
//   - money is never touched here: no refund, no charge. The pro decides about any deposit.
//   - a booking with a card on file whose policy has a late-cancellation fee can still be cancelled
//     inside the window (not moved): the page warns that the fee may be charged, and the pro decides
//     whether to charge it (charge-booking-fee). cancelled_by is 'client' on every cancellation here.
//   - a new time must be one of the slots get_available_slots offers; the database overlap
//     constraint (23P01) has the last word.
import { serve } from 'https://deno.land/std@0.208.0/http/server.ts'
import { createClient } from 'https://esm.sh/@supabase/supabase-js@2'
import { sendEmail, esc, row, layout } from '../_shared/email.ts'
import { formatMoney, parseSnapshot } from '../_shared/no-show-fees.ts'
import type { PolicySnapshot } from '../_shared/no-show-fees.ts'

const supabase = createClient(
  Deno.env.get('SUPABASE_URL') ?? '',
  Deno.env.get('SUPABASE_SERVICE_ROLE_KEY') ?? '',
)

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Methods': 'POST, OPTIONS',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
}

function json(body: unknown, status = 200) {
  return new Response(JSON.stringify(body), { status, headers: { 'Content-Type': 'application/json', ...corsHeaders } })
}

const UUID_RE = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i
const DATE_RE = /^\d{4}-\d{2}-\d{2}$/
const TIME_RE = /^([01]\d|2[0-3]):[0-5]\d$/
const CHANGEABLE = ['confirmed', 'paid']

function safeTimezone(tz: unknown): string {
  const zone = typeof tz === 'string' && tz.trim() ? tz.trim() : 'UTC'
  try {
    new Intl.DateTimeFormat('en-US', { timeZone: zone })
    return zone
  } catch {
    return 'UTC'
  }
}

/** Wall clock time in a time zone to the UTC instant (handles daylight saving). */
function zonedToUtc(date: string, time: string, tz: string): Date {
  const [y, mo, d] = date.split('-').map(Number)
  const [h, mi] = time.split(':').map(Number)
  const wanted = Date.UTC(y, mo - 1, d, h, mi)
  const fmt = new Intl.DateTimeFormat('en-US', {
    timeZone: tz, hourCycle: 'h23', year: 'numeric', month: '2-digit', day: '2-digit', hour: '2-digit', minute: '2-digit',
  })
  const shown = (instant: number) => {
    const p = Object.fromEntries(fmt.formatToParts(new Date(instant)).map((x) => [x.type, x.value]))
    return Date.UTC(Number(p.year), Number(p.month) - 1, Number(p.day), Number(p.hour), Number(p.minute))
  }
  let guess = wanted
  for (let i = 0; i < 3; i++) guess += wanted - shown(guess)
  return new Date(guess)
}

function formatWhen(iso: string, tz: string): string {
  return new Intl.DateTimeFormat('en-US', {
    weekday: 'long', day: 'numeric', month: 'long', hour: 'numeric', minute: '2-digit', timeZone: tz,
  }).format(new Date(iso))
}

interface Loaded {
  booking: Record<string, unknown>
  profile: Record<string, unknown>
  serviceName: string
  tz: string
  /** Policy she accepted with a saved card, when the booking has one. */
  card: { policy: PolicySnapshot; usable: boolean } | null
}

async function load(token: string): Promise<Loaded | null> {
  const { data: tok } = await supabase.from('booking_manage_tokens').select('booking_id').eq('token', token).maybeSingle()
  if (!tok) return null
  const { data: booking } = await supabase
    .from('bookings')
    .select('id, profile_id, service_id, booking_datetime, booking_end_datetime, duration_minutes, status, client_name, client_email, deposit_paid')
    .eq('id', tok.booking_id)
    .maybeSingle()
  if (!booking) return null
  const [{ data: profile }, { data: service }] = await Promise.all([
    supabase.from('profiles')
      .select('id, email, full_name, salon_name, slug, timezone, cancellation_hours, client_changes_enabled')
      .eq('id', booking.profile_id).maybeSingle(),
    booking.service_id
      ? supabase.from('services').select('name').eq('id', booking.service_id).maybeSingle()
      : Promise.resolve({ data: null }),
  ])
  if (!profile) return null
  // Optional read (the table may not exist yet): a failure only means "no card on file".
  let card: Loaded['card'] = null
  try {
    const { data: g } = await supabase
      .from('booking_guarantees')
      .select('policy, consent_at, stripe_payment_method_id')
      .eq('booking_id', booking.id)
      .maybeSingle()
    const policy = parseSnapshot(g?.policy)
    if (g && policy) card = { policy, usable: !!g.consent_at && !!g.stripe_payment_method_id }
  } catch { /* no card */ }
  return { booking, profile, serviceName: String(service?.name ?? 'Appointment'), tz: safeTimezone(profile.timezone), card }
}

type Blocked = 'disabled' | 'cancelled' | 'not_confirmed' | 'past' | 'too_late'

function cutoffHours(profile: Record<string, unknown>): number {
  const h = Number(profile.cancellation_hours)
  return Number.isFinite(h) && h >= 0 && h <= 720 ? h : 24
}

function blockedReason(l: Loaded, now: Date): Blocked | null {
  const status = String(l.booking.status)
  if (status === 'cancelled') return 'cancelled'
  if (!CHANGEABLE.includes(status)) return 'not_confirmed'
  const start = new Date(String(l.booking.booking_datetime)).getTime()
  if (start <= now.getTime()) return 'past'
  if (l.profile.client_changes_enabled === false) return 'disabled'
  if (start - now.getTime() < cutoffHours(l.profile) * 3600_000) return 'too_late'
  return null
}

/** Inside the window, a card on file with a late-cancellation fee still lets her cancel (with a warning). */
function lateCancelFee(l: Loaded, blocked: Blocked | null): string | null {
  if (blocked !== 'too_late' || !l.card?.usable || !l.card.policy.late_cancel_fee) return null
  const p = l.card.policy
  return p.charge_amount > 0 ? formatMoney(p.charge_amount, p.currency, 'en') : null
}

function view(l: Loaded, now: Date) {
  const blocked = blockedReason(l, now)
  const lateFee = lateCancelFee(l, blocked)
  return {
    studio: String(l.profile.salon_name || l.profile.full_name || 'your beauty pro'),
    slug: l.profile.slug ?? null,
    service: l.serviceName,
    start: l.booking.booking_datetime,
    end: l.booking.booking_end_datetime,
    duration_minutes: Number(l.booking.duration_minutes) || 30,
    timezone: l.tz,
    status: l.booking.status,
    client_first_name: String(l.booking.client_name ?? '').trim().split(/\s+/)[0] ?? '',
    can_change: blocked === null,
    blocked,
    cutoff_hours: cutoffHours(l.profile),
    has_deposit: Number(l.booking.deposit_paid) > 0,
    can_cancel_late: lateFee !== null,
    late_cancel_fee: lateFee,
  }
}

async function slotsFor(l: Loaded, date: string): Promise<string[]> {
  const { data, error } = await supabase.rpc('get_available_slots', {
    p_profile_id: l.profile.id,
    p_date: date,
    p_timezone: l.tz,
    p_duration_minutes: Number(l.booking.duration_minutes) || 30,
  })
  if (error || !data) return []
  return (data as Array<{ slot_time: string }>).map((r) => r.slot_time)
}

async function notify(l: Loaded, kind: 'cancelled' | 'moved', newStartIso?: string, late = false) {
  try {
    const studio = String(l.profile.salon_name || l.profile.full_name || 'your beauty pro')
    const client = String(l.booking.client_name ?? 'Your client').trim() || 'Your client'
    const was = formatWhen(String(l.booking.booking_datetime), l.tz)
    const now = newStartIso ? formatWhen(newStartIso, l.tz) : ''
    const dashboard = `<div style="text-align:center"><a href="https://getnelsy.com/dashboard/calendar" style="display:inline-block;background:#F52B8C;color:#ffffff;font-weight:700;padding:14px 28px;border-radius:12px;text-decoration:none">Open your calendar</a></div>`
    const studioLink = l.profile.slug
      ? `<div style="text-align:center"><a href="https://getnelsy.com/${encodeURIComponent(String(l.profile.slug))}" style="color:#F52B8C;font-weight:600">Book again with ${esc(studio)}</a></div>`
      : ''
    const proEmail = typeof l.profile.email === 'string' ? l.profile.email.trim() : ''
    const clientEmail = typeof l.booking.client_email === 'string' ? l.booking.client_email.trim() : ''
    const sends: Promise<boolean>[] = []
    if (kind === 'cancelled') {
      if (proEmail) sends.push(sendEmail(proEmail, `${client.slice(0, 60)} cancelled: ${l.serviceName}`, layout(
        'A client cancelled',
        late
          ? 'She cancelled inside your late-cancellation window. The slot is free again. You can charge your late-cancellation fee from the booking in your calendar.'
          : 'The slot is free again on your page. No refund was made: any deposit stays as it is until you decide.',
        row('Client', esc(client)) + row('Service', esc(l.serviceName)) + row('Was', esc(was), true),
        dashboard,
      )))
      if (clientEmail) sends.push(sendEmail(clientEmail, `Your appointment with ${studio} is cancelled`, layout(
        'Your appointment is cancelled',
        `${esc(studio)} has been told.`,
        row('Service', esc(l.serviceName)) + row('Was', esc(was), true),
        studioLink,
      )))
    } else {
      if (proEmail) sends.push(sendEmail(proEmail, `${client.slice(0, 60)} moved her appointment: ${l.serviceName}`, layout(
        'A client moved her appointment',
        'Your calendar is already up to date.',
        row('Client', esc(client)) + row('Service', esc(l.serviceName)) + row('Was', esc(was)) + row('Now', esc(now), true),
        dashboard,
      )))
      if (clientEmail) sends.push(sendEmail(clientEmail, `Your appointment with ${studio} is moved`, layout(
        'Your appointment is moved',
        `${esc(studio)} has been told.`,
        row('Service', esc(l.serviceName)) + row('Was', esc(was)) + row('Now', esc(now), true),
        '',
      )))
    }
    await Promise.all(sends)
  } catch (e) {
    console.error('[manage-booking] notification emails failed', e)
  }
}

serve(async (req) => {
  if (req.method === 'OPTIONS') return new Response('ok', { headers: corsHeaders })
  if (req.method !== 'POST') return json({ error: 'method_not_allowed' }, 405)

  let body: Record<string, unknown>
  try {
    body = await req.json()
  } catch {
    return json({ error: 'bad_request' }, 400)
  }
  const token = typeof body.token === 'string' ? body.token.trim() : ''
  const action = typeof body.action === 'string' ? body.action : 'get'
  if (!UUID_RE.test(token)) return json({ error: 'not_found' }, 404)

  try {
    const l = await load(token)
    if (!l) return json({ error: 'not_found' }, 404)
    const now = new Date()

    if (action === 'get') return json({ booking: view(l, now) })

    const blocked = blockedReason(l, now)
    const lateCancel = action === 'cancel' && lateCancelFee(l, blocked) !== null
    if (blocked && !lateCancel) return json({ error: 'not_allowed', blocked, booking: view(l, now) }, 409)

    if (action === 'slots') {
      const date = typeof body.date === 'string' ? body.date : ''
      if (!DATE_RE.test(date)) return json({ error: 'bad_request' }, 400)
      return json({ date, slots: await slotsFor(l, date) })
    }

    if (action === 'cancel') {
      const { data: updated, error } = await supabase
        .from('bookings')
        .update({ status: 'cancelled', cancelled_by: 'client' })
        .eq('id', l.booking.id)
        .in('status', CHANGEABLE)
        .select('id')
      if (error) throw error
      if (!updated?.length) return json({ error: 'not_allowed', blocked: 'not_confirmed' }, 409)
      if (l.card) {
        // Dispute evidence: she cancelled herself, with her private link.
        await supabase.from('booking_guarantees').update({ client_cancelled_via_link_at: new Date().toISOString() }).eq('booking_id', l.booking.id)
      }
      await notify(l, 'cancelled', undefined, lateCancel)
      const fresh = await load(token)
      return json({ ok: true, booking: fresh ? view(fresh, new Date()) : null })
    }

    if (action === 'reschedule') {
      const date = typeof body.date === 'string' ? body.date : ''
      const time = typeof body.time === 'string' ? body.time : ''
      if (!DATE_RE.test(date) || !TIME_RE.test(time)) return json({ error: 'bad_request' }, 400)
      const offered = await slotsFor(l, date)
      if (!offered.includes(time)) return json({ error: 'slot_taken', slots: offered }, 409)
      const newStart = zonedToUtc(date, time, l.tz)
      // The new time must respect the same cut-off as the change itself.
      if (newStart.getTime() <= now.getTime()) return json({ error: 'slot_taken', slots: offered }, 409)
      const { data: updated, error } = await supabase
        .from('bookings')
        .update({ booking_datetime: newStart.toISOString(), reminder_sent_at: null })
        .eq('id', l.booking.id)
        .in('status', CHANGEABLE)
        .select('id')
      if (error) {
        if (error.code === '23P01') return json({ error: 'slot_taken', slots: await slotsFor(l, date) }, 409)
        throw error
      }
      if (!updated?.length) return json({ error: 'not_allowed', blocked: 'not_confirmed' }, 409)
      await notify(l, 'moved', newStart.toISOString())
      const fresh = await load(token)
      return json({ ok: true, booking: fresh ? view(fresh, new Date()) : null })
    }

    return json({ error: 'bad_request' }, 400)
  } catch (e) {
    console.error('[manage-booking] failed', e)
    return json({ error: 'server_error' }, 500)
  }
})
