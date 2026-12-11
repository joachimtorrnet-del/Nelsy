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
//   - a new time must be one of the slots get_available_slots offers (opening hours, blocked
//     times, buffer, minimum notice: the same rules as a new booking); the database overlap
//     constraint bookings_no_overlap (23P01) has the last word, so two people can never win the
//     same time.
//   - a move changes booking_datetime only (booking_end_datetime is generated from it). Service,
//     extras, price, payment and any saved card stay as they are. reminder_sent_at is cleared so
//     the reminder goes out again for the new time.
//   - a client can move one booking MAX_CLIENT_MOVES times (bookings.client_reschedule_count).
//     After that she can still cancel, or contact the pro.
import { serve } from 'https://deno.land/std@0.208.0/http/server.ts'
import { createClient } from 'https://esm.sh/@supabase/supabase-js@2'
import { sendEmail, esc, row, layout } from '../_shared/email.ts'
import { formatMoney, parseSnapshot } from '../_shared/no-show-fees.ts'
import type { PolicySnapshot } from '../_shared/no-show-fees.ts'
import { manageLinkHtml } from '../_shared/manage-link.ts'
import { notifyPro, movedMessage, cancellationMessage } from '../_shared/push.ts'
import { CHANGEABLE, MAX_CLIENT_MOVES, blockedReason as changeBlocked, canMove, cutoffHours as cutoffOf, moveCount, movesLeft } from '../_shared/manage-rules.ts'
import type { Blocked } from '../_shared/manage-rules.ts'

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
  /** Times she already moved this booking. null when the column is not there yet (limit not enforced). */
  moves: number | null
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
  // Read on its own so this function keeps working if it is deployed before the migration
  // 20261211_01_client_reschedule_count.sql: without the column the limit is simply not enforced.
  let moves: number | null = null
  const { data: counter, error: counterErr } = await supabase
    .from('bookings').select('client_reschedule_count').eq('id', booking.id).maybeSingle()
  if (!counterErr && counter) moves = moveCount((counter as Record<string, unknown>).client_reschedule_count)
  return { booking, profile, serviceName: String(service?.name ?? 'Appointment'), tz: safeTimezone(profile.timezone), card, moves }
}

function cutoffHours(profile: Record<string, unknown>): number {
  return cutoffOf(profile.cancellation_hours)
}

function blockedReason(l: Loaded, now: Date): Blocked | null {
  return changeBlocked({
    status: l.booking.status,
    start: l.booking.booking_datetime,
    changesEnabled: l.profile.client_changes_enabled,
    cancellationHours: l.profile.cancellation_hours,
  }, now)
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
    can_move: canMove(blocked, l.moves),
    moves_left: movesLeft(l.moves),
    max_moves: MAX_CLIENT_MOVES,
    blocked,
    cutoff_hours: cutoffHours(l.profile),
    has_deposit: Number(l.booking.deposit_paid) > 0,
    can_cancel_late: lateFee !== null,
    late_cancel_fee: lateFee,
  }
}

async function slotsFor(l: Loaded, date: string): Promise<string[]> {
  const args = {
    p_profile_id: l.profile.id,
    p_date: date,
    p_timezone: l.tz,
    p_duration_minutes: Number(l.booking.duration_minutes) || 30,
  }
  // get_move_slots ignores the booking being moved, so she can move it 30 or 60 minutes earlier or
  // later. If that function is missing (migration not applied), fall back to the public one.
  let { data, error } = await supabase.rpc('get_move_slots', { ...args, p_exclude_booking_id: l.booking.id })
  if (error) ({ data, error } = await supabase.rpc('get_available_slots', args))
  if (error || !data) return []
  // Her current time is not a move.
  const current = new Date(String(l.booking.booking_datetime)).getTime()
  return (data as Array<{ slot_time: string }>).map((r) => r.slot_time)
    .filter((t) => zonedToUtc(date, t, l.tz).getTime() !== current)
}

async function notify(l: Loaded, kind: 'cancelled' | 'moved', token: string, newStartIso?: string, late = false) {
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
        // Same private link as in her confirmation, so this email is enough to change it again.
        manageLinkHtml(`https://getnelsy.com/manage/${token}`),
      )))
    }
    await Promise.all(sends)
  } catch (e) {
    console.error('[manage-booking] notification emails failed', e)
  }
  // Push to the pro's phone, after the emails. notifyPro never throws and does nothing until
  // PUSH_ENABLED is set.
  if (kind === 'cancelled') {
    await notifyPro(supabase, String(l.profile.id), cancellationMessage({
      clientName: String(l.booking.client_name ?? ''),
      serviceName: l.serviceName,
      bookingDatetime: String(l.booking.booking_datetime),
      timezone: l.tz,
    }))
  }
  if (kind === 'moved' && newStartIso) {
    await notifyPro(supabase, String(l.profile.id), movedMessage({
      clientName: String(l.booking.client_name ?? ''),
      serviceName: l.serviceName,
      previousDatetime: String(l.booking.booking_datetime),
      bookingDatetime: newStartIso,
      timezone: l.tz,
    }))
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
      await notify(l, 'cancelled', token, undefined, lateCancel)
      const fresh = await load(token)
      return json({ ok: true, booking: fresh ? view(fresh, new Date()) : null })
    }

    if (action === 'reschedule') {
      if (!canMove(blocked, l.moves)) return json({ error: 'not_allowed', blocked: 'move_limit', booking: view(l, now) }, 409)
      const date = typeof body.date === 'string' ? body.date : ''
      const time = typeof body.time === 'string' ? body.time : ''
      if (!DATE_RE.test(date) || !TIME_RE.test(time)) return json({ error: 'bad_request' }, 400)
      const offered = await slotsFor(l, date)
      if (!offered.includes(time)) return json({ error: 'slot_taken', slots: offered }, 409)
      const newStart = zonedToUtc(date, time, l.tz)
      // get_available_slots already applies the pro's minimum notice; this only guards the clock.
      if (newStart.getTime() <= now.getTime()) return json({ error: 'slot_taken', slots: offered }, 409)
      // One guarded UPDATE: it only applies if the booking is still confirmed, still at the time
      // she was shown, and nobody used one of her moves meanwhile (two tabs, double tap). The
      // overlap constraint is checked by the database in the same statement.
      let update = supabase
        .from('bookings')
        .update({
          booking_datetime: newStart.toISOString(),
          reminder_sent_at: null,
          ...(l.moves === null ? {} : { client_reschedule_count: l.moves + 1 }),
        })
        .eq('id', l.booking.id)
        .eq('booking_datetime', String(l.booking.booking_datetime))
        .in('status', CHANGEABLE)
      if (l.moves !== null) update = update.eq('client_reschedule_count', l.moves)
      const { data: updated, error } = await update.select('id')
      if (error) {
        if (error.code === '23P01') return json({ error: 'slot_taken', slots: await slotsFor(l, date) }, 409)
        throw error
      }
      if (!updated?.length) {
        // It changed under her (cancelled, or already moved from another tab): show what is true now.
        const current = await load(token)
        return json({ error: 'not_allowed', blocked: 'changed', booking: current ? view(current, new Date()) : null }, 409)
      }
      await notify(l, 'moved', token, newStart.toISOString())
      const fresh = await load(token)
      return json({ ok: true, booking: fresh ? view(fresh, new Date()) : null })
    }

    return json({ error: 'bad_request' }, 400)
  } catch (e) {
    console.error('[manage-booking] failed', e)
    return json({ error: 'server_error' }, 500)
  }
})
