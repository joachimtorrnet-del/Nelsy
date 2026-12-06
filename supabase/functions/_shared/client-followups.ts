// Pure logic for client follow-ups: rebooking reminders, review requests and the waitlist.
// Used by the edge functions send-client-followups, review and waitlist, and by the Node unit
// tests in src/lib/__tests__/clientFollowups.test.ts. No Deno APIs and no network here.
import { esc, row, layout } from './email-html.ts'

export const SITE_URL = 'https://getnelsy.com'
export const DEFAULT_TIMEZONE = 'Europe/Paris' // same fallback as the reminder sender

// ── Settings (profiles.notification_preferences) ─────────────────────────────

/** Nail refills are typically every 2 to 3 weeks: 3 weeks is the default delay. */
export const DEFAULT_REBOOK_DAYS = 21
export const MIN_REBOOK_DAYS = 7
export const MAX_REBOOK_DAYS = 120

export interface FollowupPrefs {
  /** notification_preferences.rebooking_emails (absent = on) */
  rebooking: boolean
  /** notification_preferences.rebooking_delay_days (absent or invalid = 21) */
  rebookDays: number
  /** notification_preferences.waitlist_enabled (absent = on) */
  waitlist: boolean
  /** notification_preferences.review_requests (absent = on) */
  reviews: boolean
}

export function clampRebookDays(value: unknown): number {
  const n = typeof value === 'number' ? value : typeof value === 'string' && value.trim() ? Number(value) : NaN
  if (!Number.isFinite(n)) return DEFAULT_REBOOK_DAYS
  return Math.min(MAX_REBOOK_DAYS, Math.max(MIN_REBOOK_DAYS, Math.round(n)))
}

export function followupPrefs(raw: unknown): FollowupPrefs {
  const p = raw && typeof raw === 'object' ? (raw as Record<string, unknown>) : {}
  return {
    rebooking: p.rebooking_emails !== false,
    rebookDays: clampRebookDays(p.rebooking_delay_days),
    waitlist: p.waitlist_enabled !== false,
    reviews: p.review_requests !== false,
  }
}

/** Same rule as the public studio page: drafts and paused studios get no client emails or entries. */
export function studioIsLive(subscriptionStatus: unknown): boolean {
  return typeof subscriptionStatus === 'string' && !!subscriptionStatus
    && !['inactive', 'incomplete', 'canceled', 'cancelled'].includes(subscriptionStatus)
}

/** services.rebook_after_days overrides the pro's default. 0 means "never for this service".
 *  Returns null when no rebooking email should be sent for this service. */
export function rebookDelayDays(serviceDays: number | null | undefined, prefs: FollowupPrefs): number | null {
  if (serviceDays === 0) return null
  if (typeof serviceDays === 'number' && Number.isFinite(serviceDays) && serviceDays > 0) return clampRebookDays(serviceDays)
  return prefs.rebookDays
}

// ── Time helpers ─────────────────────────────────────────────────────────────

const HOUR = 3_600_000
const DAY = 24 * HOUR

export function safeTimezone(tz: string | null | undefined): string {
  if (!tz) return DEFAULT_TIMEZONE
  try {
    new Intl.DateTimeFormat('en-US', { timeZone: tz })
    return tz
  } catch {
    return DEFAULT_TIMEZONE
  }
}

/** 'YYYY-MM-DD' of an instant in a timezone. */
export function dayInZone(instant: Date | string | number, tz: string): string {
  return new Intl.DateTimeFormat('en-CA', { timeZone: safeTimezone(tz), year: 'numeric', month: '2-digit', day: '2-digit' })
    .format(new Date(instant))
}

/** Calendar-day arithmetic on 'YYYY-MM-DD' (no timezone involved). */
export function addDaysToKey(day: string, n: number): string {
  const [y, m, d] = day.split('-').map(Number)
  return new Date(Date.UTC(y, m - 1, d + n)).toISOString().slice(0, 10)
}

export function daysBetweenKeys(from: string, to: string): number {
  return Math.round((Date.parse(`${to}T00:00:00Z`) - Date.parse(`${from}T00:00:00Z`)) / DAY)
}

const DAY_RE = /^\d{4}-\d{2}-\d{2}$/
export function isDayKey(value: unknown): value is string {
  if (typeof value !== 'string' || !DAY_RE.test(value)) return false
  const t = Date.parse(`${value}T00:00:00Z`)
  return Number.isFinite(t) && new Date(t).toISOString().slice(0, 10) === value
}

/** "Tuesday, December 8" for a 'YYYY-MM-DD' key. */
export function formatDayLong(day: string): string {
  return new Date(`${day}T12:00:00Z`).toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric', timeZone: 'UTC' })
}

// ── Rebooking + review: who is due ───────────────────────────────────────────

/** Bookings that mean the appointment happened (or was due to, and was not marked no-show). */
export const FOLLOWUP_STATUSES = ['completed', 'confirmed', 'paid'] as const

/** Review request: 2 hours after the end when the pro marked the visit completed, otherwise the
 *  day after (that leaves her a day to mark a no-show, which stops it). */
export const REVIEW_DELAY_HOURS_COMPLETED = 2
export const REVIEW_DELAY_HOURS_UNMARKED = 24

/** A due email is sent at most this many days after its due date, never later. This also
 *  keeps the first run from emailing every client of the past months. */
export const SEND_WINDOW_DAYS = 7

/** At most one follow-up email (review or rebooking) per client and per pro in this time. */
export const CLIENT_COOLDOWN_HOURS = 48

/** The review link keeps working this long after the appointment. */
export const REVIEW_LINK_DAYS = 60

export interface FollowupCandidate {
  id: string
  profile_id: string
  status: string
  booking_datetime: string
  booking_end_datetime?: string | null
  duration_minutes?: number | null
  completed_at?: string | null
  client_email: string | null
  client_name?: string | null
  service_id?: string | null
  service_name?: string | null
  service_active?: boolean | null
  rebook_after_days?: number | null
  review_sent: boolean
  rebook_sent: boolean
  has_review: boolean
  /** The same client has a later booking with this pro (upcoming or past, not cancelled). */
  has_later_booking: boolean
  /** contacts.unsubscribed_at is set for this client and pro. */
  unsubscribed: boolean
  /** Last review or rebooking email this client got from this pro. */
  last_followup_at?: string | null
}

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
/** Reserved domains (RFC 2606/6761) used by demo and test data: never deliverable, so never sent to. */
const RESERVED_DOMAIN_RE = /@(?:[^@]+\.)?(?:example\.(?:com|net|org)|[^@]+\.(?:test|invalid|localhost|example))$/i

export function isEmail(value: unknown): value is string {
  if (typeof value !== 'string') return false
  const v = value.trim()
  return v.length <= 254 && EMAIL_RE.test(v) && !RESERVED_DOMAIN_RE.test(v)
}

/** End of the appointment in ms (end column, else start + duration, else start + 1h). */
export function appointmentEnd(c: Pick<FollowupCandidate, 'booking_datetime' | 'booking_end_datetime' | 'duration_minutes'>): number {
  const end = c.booking_end_datetime ? Date.parse(c.booking_end_datetime) : NaN
  if (Number.isFinite(end)) return end
  const start = Date.parse(c.booking_datetime)
  const minutes = Number(c.duration_minutes)
  return start + (Number.isFinite(minutes) && minutes > 0 ? minutes : 60) * 60_000
}

export function reviewDueAt(c: FollowupCandidate): number | null {
  if (!(FOLLOWUP_STATUSES as readonly string[]).includes(c.status)) return null
  const end = appointmentEnd(c)
  if (!Number.isFinite(end)) return null
  return end + (c.status === 'completed' ? REVIEW_DELAY_HOURS_COMPLETED : REVIEW_DELAY_HOURS_UNMARKED) * HOUR
}

export function rebookDueAt(c: FollowupCandidate, prefs: FollowupPrefs): number | null {
  if (!(FOLLOWUP_STATUSES as readonly string[]).includes(c.status)) return null
  const days = rebookDelayDays(c.rebook_after_days, prefs)
  if (days === null) return null
  const end = appointmentEnd(c)
  if (!Number.isFinite(end)) return null
  return end + days * DAY
}

/** Due and still inside its send window. */
export function isDueNow(due: number | null, now: Date): boolean {
  if (due === null || !Number.isFinite(due)) return false
  return due <= now.getTime() && now.getTime() < due + SEND_WINDOW_DAYS * DAY
}

export type FollowupSkip =
  | 'no_email' | 'unsubscribed' | 'status' | 'not_due' | 'already_sent' | 'pro_opted_out'
  | 'rebooked' | 'cooldown' | 'one_per_client'

export interface FollowupAction {
  candidate: FollowupCandidate
  review: boolean
  rebook: boolean
}

/** What is due for one booking, before the per-client dedupe. */
export function followupFor(c: FollowupCandidate, prefs: FollowupPrefs, now: Date): { review: boolean; rebook: boolean; skip: FollowupSkip | null } {
  if (!isEmail(c.client_email)) return { review: false, rebook: false, skip: 'no_email' }
  if (!(FOLLOWUP_STATUSES as readonly string[]).includes(c.status)) return { review: false, rebook: false, skip: 'status' }
  if (c.unsubscribed) return { review: false, rebook: false, skip: 'unsubscribed' }

  const reviewDue = !c.review_sent && !c.has_review && isDueNow(reviewDueAt(c), now)
  const rebookDue = !c.rebook_sent && isDueNow(rebookDueAt(c, prefs), now)
  const review = reviewDue && prefs.reviews
  // Someone who already booked again (or has a later visit) does not need the nudge.
  const rebook = rebookDue && prefs.rebooking && !c.has_later_booking

  if (review || rebook) return { review, rebook, skip: null }
  if ((reviewDue && !prefs.reviews) || (rebookDue && !prefs.rebooking)) return { review, rebook, skip: 'pro_opted_out' }
  if (rebookDue && c.has_later_booking) return { review, rebook, skip: 'rebooked' }
  if (c.review_sent && c.rebook_sent) return { review, rebook, skip: 'already_sent' }
  return { review, rebook, skip: 'not_due' }
}

/**
 * Turns candidate bookings into emails. Rules (all tested):
 *  - one email per client (pro + email) per run; when both a review and a rebooking are due for
 *    the same booking they go in ONE email with two actions
 *  - nothing to a client who got a follow-up from this pro in the last 48 hours (it waits for a
 *    later run, the 7-day send window leaves room)
 *  - review requests go first when one client has several bookings due
 */
export function planFollowups(
  candidates: FollowupCandidate[],
  prefsByProfile: Map<string, FollowupPrefs> | Record<string, FollowupPrefs>,
  now: Date,
): { actions: FollowupAction[]; skipped: Record<string, number> } {
  const getPrefs = (id: string): FollowupPrefs | undefined =>
    prefsByProfile instanceof Map ? prefsByProfile.get(id) : prefsByProfile[id]
  const skipped: Record<string, number> = {}
  const bump = (k: string) => { skipped[k] = (skipped[k] ?? 0) + 1 }
  const byClient = new Map<string, FollowupAction[]>()

  for (const c of candidates) {
    const prefs = getPrefs(c.profile_id)
    if (!prefs) { bump('no_profile'); continue }
    const d = followupFor(c, prefs, now)
    if (!d.review && !d.rebook) { bump(d.skip ?? 'not_due'); continue }
    const last = c.last_followup_at ? Date.parse(c.last_followup_at) : NaN
    if (Number.isFinite(last) && now.getTime() - last < CLIENT_COOLDOWN_HOURS * HOUR) { bump('cooldown'); continue }
    const key = `${c.profile_id}|${String(c.client_email).trim().toLowerCase()}`
    const list = byClient.get(key) ?? []
    list.push({ candidate: c, review: d.review, rebook: d.rebook })
    byClient.set(key, list)
  }

  const actions: FollowupAction[] = []
  for (const list of byClient.values()) {
    const score = (a: FollowupAction) => (a.review && a.rebook ? 3 : a.review ? 2 : 1)
    const sorted = [...list].sort((a, b) =>
      score(b) - score(a) || Date.parse(b.candidate.booking_datetime) - Date.parse(a.candidate.booking_datetime))
    actions.push(sorted[0])
    for (let i = 1; i < sorted.length; i++) bump('one_per_client')
  }
  return { actions, skipped }
}

// ── Reviews ──────────────────────────────────────────────────────────────────

export const MIN_VISIBLE_REVIEWS = 3
export const COMMENT_MAX = 500

const UUID_RE = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i
/** Review, waitlist and manage tokens are random uuids. */
export function isValidToken(value: unknown): value is string {
  return typeof value === 'string' && UUID_RE.test(value.trim())
}

export function parseRating(value: unknown): number | null {
  const n = typeof value === 'string' && value.trim() ? Number(value) : value
  return typeof n === 'number' && Number.isInteger(n) && n >= 1 && n <= 5 ? n : null
}

/** Plain text only: tags removed, control characters dropped, spaces tidied, 500 characters max.
 *  Returns null when nothing is left. The text is still escaped wherever it is shown. */
export function sanitizeComment(raw: unknown): string | null {
  if (typeof raw !== 'string') return null
  const text = raw
    .replace(/<[^>]*>?/g, ' ')
    // deno-lint-ignore no-control-regex
    .replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/g, '') // eslint-disable-line no-control-regex
    .replace(/\r\n?/g, '\n')
    .replace(/[ \t\u00A0]+/g, ' ')
    .replace(/ *\n */g, '\n')
    .replace(/\n{3,}/g, '\n\n')
    .trim()
  if (!text) return null
  return Array.from(text).slice(0, COMMENT_MAX).join('').trim()
}

/** "Emma R." from "Emma Roy". Public pages never show a full name or an email. */
export function reviewerDisplayName(clientName: unknown): string {
  const parts = String(clientName ?? '').replace(/[<>@]/g, ' ').trim().split(/\s+/).filter(Boolean)
  if (!parts.length) return 'Client'
  const first = Array.from(parts[0]).slice(0, 30).join('')
  const first2 = first.charAt(0).toUpperCase() + first.slice(1)
  const last = parts.length > 1 ? Array.from(parts[parts.length - 1])[0]?.toUpperCase() : ''
  return last ? `${first2} ${last}.` : first2
}

export interface ReviewSummary {
  count: number
  visibleCount: number
  /** Average of the visible reviews, one decimal. 0 when there is none. */
  average: number
  /** The public page shows reviews only from 3 visible ones. */
  showOnPage: boolean
}

export function reviewSummary(reviews: Array<{ rating: number; is_hidden?: boolean | null }>): ReviewSummary {
  const visible = reviews.filter((r) => !r.is_hidden && parseRating(r.rating) !== null)
  const sum = visible.reduce((s, r) => s + r.rating, 0)
  return {
    count: reviews.length,
    visibleCount: visible.length,
    average: visible.length ? Math.round((sum / visible.length) * 10) / 10 : 0,
    showOnPage: visible.length >= MIN_VISIBLE_REVIEWS,
  }
}

/** A review can be left for a visit that took place (not cancelled / no-show) in the last 60 days. */
export function reviewOpen(
  b: { status: string; booking_datetime: string; booking_end_datetime?: string | null; duration_minutes?: number | null },
  now: Date,
): 'ok' | 'not_eligible' | 'too_early' | 'expired' {
  if (!(FOLLOWUP_STATUSES as readonly string[]).includes(b.status)) return 'not_eligible'
  const end = appointmentEnd(b)
  if (!Number.isFinite(end)) return 'not_eligible'
  if (end > now.getTime()) return 'too_early'
  if (now.getTime() - end > REVIEW_LINK_DAYS * DAY) return 'expired'
  return 'ok'
}

// ── Waitlist ─────────────────────────────────────────────────────────────────

export const WAITLIST_MAX_SPAN_DAYS = 31     // a range covers at most 31 days
export const WAITLIST_MAX_AHEAD_DAYS = 120   // the first wanted day is at most 120 days ahead
export const WAITLIST_MAX_NOTIFICATIONS = 3  // "a spot opened" emails per entry, ever
export const WAITLIST_COOLDOWN_HOURS = 6     // between two of them
export const WAITLIST_ENTRIES_PER_CLIENT = 3 // active entries per client and per pro

export interface WaitlistInput {
  name: string
  email: string
  dateFrom: string
  dateTo: string
}

export type WaitlistError = 'name' | 'email' | 'date' | 'date_past' | 'date_far' | 'range'

export function validateWaitlistInput(
  input: { name?: unknown; email?: unknown; date_from?: unknown; date_to?: unknown },
  today: string,
): { ok: true; value: WaitlistInput } | { ok: false; error: WaitlistError } {
  const name = typeof input.name === 'string' ? input.name.replace(/<[^>]*>?/g, ' ').replace(/\s+/g, ' ').trim() : ''
  if (name.length < 2 || name.length > 100) return { ok: false, error: 'name' }
  if (!isEmail(input.email)) return { ok: false, error: 'email' }
  const email = String(input.email).trim().toLowerCase()
  if (!isDayKey(input.date_from)) return { ok: false, error: 'date' }
  const dateFrom = input.date_from
  const dateTo = input.date_to === undefined || input.date_to === null || input.date_to === '' ? dateFrom : input.date_to
  if (!isDayKey(dateTo)) return { ok: false, error: 'date' }
  if (dateFrom < today) return { ok: false, error: 'date_past' }
  if (daysBetweenKeys(today, dateFrom) > WAITLIST_MAX_AHEAD_DAYS) return { ok: false, error: 'date_far' }
  if (dateTo < dateFrom || daysBetweenKeys(dateFrom, dateTo) + 1 > WAITLIST_MAX_SPAN_DAYS) return { ok: false, error: 'range' }
  return { ok: true, value: { name, email, dateFrom, dateTo } }
}

/** Dedupe on join: an existing entry for the same client and service that overlaps or touches the
 *  new range is widened instead of adding a row (when the union stays within 31 days). */
export function mergeWaitlistRange(
  existing: { date_from: string; date_to: string },
  wanted: { dateFrom: string; dateTo: string },
): { date_from: string; date_to: string } | null {
  const touches = wanted.dateFrom <= addDaysToKey(existing.date_to, 1) && addDaysToKey(existing.date_from, -1) <= wanted.dateTo
  if (!touches) return null
  const from = existing.date_from < wanted.dateFrom ? existing.date_from : wanted.dateFrom
  const to = existing.date_to > wanted.dateTo ? existing.date_to : wanted.dateTo
  return daysBetweenKeys(from, to) + 1 <= WAITLIST_MAX_SPAN_DAYS ? { date_from: from, date_to: to } : null
}

export interface WaitlistEntryLike {
  id: string
  service_id: string | null
  date_from: string
  date_to: string
  notify_count: number
  last_notified_at: string | null
}

export interface WaitlistOpening {
  service_id: string | null
  /** 'YYYY-MM-DD' in the studio's timezone */
  day: string
}

/** The entry wants this day and this service (an entry or opening without a service matches any). */
export function entryMatchesOpening(e: Pick<WaitlistEntryLike, 'service_id' | 'date_from' | 'date_to'>, o: WaitlistOpening): boolean {
  if (o.day < e.date_from || o.day > e.date_to) return false
  return !e.service_id || !o.service_id || e.service_id === o.service_id
}

export type WaitlistSkip = 'no_match' | 'past_day' | 'max_notifications' | 'cooldown' | 'already_notified'

/** null = send "a spot opened" now. `notifiedDays` are the days this entry was already told about. */
export function waitlistSkipReason(
  e: WaitlistEntryLike,
  o: WaitlistOpening,
  today: string,
  now: Date,
  notifiedDays: ReadonlySet<string> = new Set(),
): WaitlistSkip | null {
  if (!entryMatchesOpening(e, o)) return 'no_match'
  if (o.day < today) return 'past_day'
  if (notifiedDays.has(o.day)) return 'already_notified'
  if (e.notify_count >= WAITLIST_MAX_NOTIFICATIONS) return 'max_notifications'
  const last = e.last_notified_at ? Date.parse(e.last_notified_at) : NaN
  if (Number.isFinite(last) && now.getTime() - last < WAITLIST_COOLDOWN_HOURS * HOUR) return 'cooldown'
  return null
}

/** Several cancellations on one day in the same run give one opening per (pro, day, service). */
export function dedupeOpenings<T extends { profile_id: string; day: string; service_id: string | null }>(openings: T[]): T[] {
  const seen = new Set<string>()
  return openings.filter((o) => {
    const key = `${o.profile_id}|${o.day}|${o.service_id ?? ''}`
    if (seen.has(key)) return false
    seen.add(key)
    return true
  })
}

// ── Links ────────────────────────────────────────────────────────────────────

function studioPath(slug: string): string {
  return `${SITE_URL}/${encodeURIComponent(slug)}`
}

/** The pro's page with the same service open in the booking sheet. */
export function rebookUrl(slug: string, serviceId?: string | null): string {
  const q = new URLSearchParams()
  if (serviceId) q.set('service', serviceId)
  q.set('src', 'rebook')
  return `${studioPath(slug)}?${q.toString()}`
}

/** The pro's page with the booking sheet open on that day. No hold: first come, first served. */
export function waitlistBookUrl(slug: string, serviceId: string | null, day: string): string {
  const q = new URLSearchParams()
  if (serviceId) q.set('service', serviceId)
  q.set('date', day)
  q.set('src', 'waitlist')
  return `${studioPath(slug)}?${q.toString()}`
}

export function reviewUrl(token: string, rating?: number): string {
  return `${SITE_URL}/review/${encodeURIComponent(token)}${rating ? `?rating=${rating}` : ''}`
}

export function waitlistLeaveUrl(token: string): string {
  return `${SITE_URL}/waitlist/${encodeURIComponent(token)}`
}

// ── Emails ───────────────────────────────────────────────────────────────────

const PINK = '#F52B8C'

function button(href: string, label: string): string {
  return `<div style="text-align:center;margin:0 0 20px"><a href="${esc(href)}" style="display:inline-block;background:${PINK};color:#ffffff;font-weight:700;padding:14px 28px;border-radius:12px;text-decoration:none">${label}</a></div>`
}

function firstNameOf(name: string | null | undefined): string {
  return (name ?? '').trim().split(/\s+/)[0] ?? ''
}

/** Five tappable stars: each opens the review page with that rating already picked. */
export function starLinksHtml(token: string): string {
  const stars = [1, 2, 3, 4, 5]
    .map((n) => `<a href="${esc(reviewUrl(token, n))}" title="${n} star${n > 1 ? 's' : ''}" style="color:${PINK};text-decoration:none;font-size:34px;line-height:1;padding:0 4px">&#9733;</a>`)
    .join('')
  return `<div style="text-align:center;margin:0 0 8px">${stars}</div>
    <p style="color:#6b7280;font-size:13px;text-align:center;margin:0 0 20px">Tap a star to rate your visit. You can add a comment on the next page.</p>`
}

export function followupFooterHtml(studioName: string, unsubscribeUrl: string | null): string {
  if (!unsubscribeUrl) return ''
  return `<p style="color:#9ca3af;font-size:12px;text-align:center;margin:20px 0 0">You get this email because you booked with ${esc(studioName)} on Nelsy. <a href="${esc(unsubscribeUrl)}" style="color:#6b7280;text-decoration:underline">Unsubscribe</a></p>`
}

function weeksLabel(days: number): string {
  if (days % 7 === 0) {
    const w = days / 7
    return w === 1 ? 'a week' : `${w} weeks`
  }
  return `${days} days`
}

export interface FollowupEmailInput {
  review: boolean
  rebook: boolean
  studioName: string
  clientName?: string | null
  serviceName?: string | null
  /** Appointment start (ISO) and the studio timezone, for the "Visit" row. */
  bookingDatetime: string
  timezone?: string | null
  /** Days since the visit, for the rebooking wording. */
  daysSince?: number
  reviewToken?: string | null
  rebookLink?: string | null
  unsubscribeUrl?: string | null
}

export function buildFollowupEmail(input: FollowupEmailInput): { subject: string; html: string } {
  const studio = input.studioName.trim() || 'your beauty pro'
  const service = (input.serviceName ?? '').trim()
  const first = firstNameOf(input.clientName)
  const hi = first ? `Hi ${esc(first)}, ` : ''
  const tz = safeTimezone(input.timezone)
  const visit = new Date(input.bookingDatetime).toLocaleDateString('en-US', { weekday: 'long', day: 'numeric', month: 'long', timeZone: tz })
  const review = input.review && !!input.reviewToken
  const rebook = input.rebook && !!input.rebookLink

  const rows = row('Studio', esc(studio)) + (service ? row('Service', esc(service)) : '') + row('Visit', esc(visit), true)

  let title: string
  let intro: string
  let subject: string
  let body = ''
  if (review && rebook) {
    title = 'How was your visit?'
    intro = `${hi}thank you for visiting ${esc(studio)}. Two quick things, both optional.`
    subject = `How was your visit with ${studio}?`
    body += `<p style="color:#111827;font-weight:700;text-align:center;margin:0 0 8px">1. Rate your visit</p>${starLinksHtml(input.reviewToken!)}`
    body += `<p style="color:#111827;font-weight:700;text-align:center;margin:0 0 12px">2. Book your next appointment</p>${button(input.rebookLink!, 'Book again')}`
  } else if (review) {
    title = 'How was your visit?'
    intro = `${hi}thank you for visiting ${esc(studio)}. How was ${service ? `your ${esc(service)}` : 'it'}?`
    subject = `How was your visit with ${studio}?`
    body += starLinksHtml(input.reviewToken!)
  } else {
    if (!rebook) throw new Error('buildFollowupEmail: nothing to send')
    const since = input.daysSince && input.daysSince > 0 ? weeksLabel(input.daysSince) : ''
    title = 'Ready for your next appointment?'
    intro = since
      ? `${hi}it has been ${since} since ${service ? `your ${esc(service)}` : 'your visit'} with ${esc(studio)}.`
      : `${hi}it may be time for your next visit with ${esc(studio)}.`
    subject = `Time to book your next visit with ${studio}?`
    body += button(input.rebookLink!, 'Book again')
    body += `<p style="color:#6b7280;font-size:13px;text-align:center;margin:0 0 8px">The button opens ${esc(studio)}&rsquo;s page${service ? ` with ${esc(service)} already picked` : ''}.</p>`
  }

  return { subject, html: layout(title, intro, rows, body + followupFooterHtml(studio, input.unsubscribeUrl ?? null)) }
}

export interface WaitlistEmailInput {
  studioName: string
  clientName?: string | null
  serviceName?: string | null
  day: string
  bookLink: string
  leaveLink?: string | null
}

export function buildWaitlistEmail(input: WaitlistEmailInput): { subject: string; html: string } {
  const studio = input.studioName.trim() || 'your beauty pro'
  const service = (input.serviceName ?? '').trim()
  const first = firstNameOf(input.clientName)
  const dayLabel = formatDayLong(input.day)
  const rows = row('Studio', esc(studio)) + (service ? row('Service', esc(service)) : '') + row('Day', esc(dayLabel), true)
  const leave = input.leaveLink
    ? `<p style="color:#9ca3af;font-size:12px;text-align:center;margin:20px 0 0">You get this email because you joined ${esc(studio)}&rsquo;s waitlist. <a href="${esc(input.leaveLink)}" style="color:#6b7280;text-decoration:underline">Leave the waitlist</a></p>`
    : ''
  return {
    subject: `A spot opened with ${studio} on ${dayLabel}`,
    html: layout(
      'A spot opened',
      `${first ? `Hi ${esc(first)}, a` : 'A'} spot just opened on ${esc(dayLabel)}${service ? ` for ${esc(service)}` : ''}.`,
      rows,
      button(input.bookLink, 'See the free times')
        + `<p style="color:#6b7280;font-size:13px;text-align:center;margin:0 0 8px">The spot is not held for you: whoever books first gets it.</p>`
        + leave,
    ),
  }
}
