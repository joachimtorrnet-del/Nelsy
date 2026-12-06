// Cron job (every 10 minutes): client follow-up emails.
//   1. Waitlist: for each freed slot queued by the trg_waitlist_opening trigger, email the clients
//      waiting for that day and service "A spot opened" with a link to the booking page on that day.
//   2. Review requests and rebooking reminders after a visit, one email per client at a time (both
//      in one email when both are due for the same visit).
//
// Auth: deploy with --no-verify-jwt. Every request must carry `x-cron-secret: <CRON_SECRET>` (same
// secret and Vault entry as send-booking-reminders, see 20261206_02_client_followups_cron.sql).
//
// Never twice:
//   - review / rebooking: a row in client_followup_sends (UNIQUE booking_id + kind) is inserted
//     BEFORE the send (ON CONFLICT DO NOTHING); only the run that inserted it sends. A failed send
//     deletes the row so a later run (inside the 7-day window) retries.
//   - waitlist: a row in waitlist_notifications (UNIQUE entry_id + day) is inserted before the
//     send, same pattern. Openings are claimed with processed_at.
//
// Body (optional JSON): { "dry_run": true } lists what would be sent without writing or sending.
// Writes only to the follow-up tables, review tokens and contacts (to get an unsubscribe link).
import { serve } from 'https://deno.land/std@0.208.0/http/server.ts'
import { createClient } from 'https://esm.sh/@supabase/supabase-js@2'
import { sendEmail } from '../_shared/email.ts'
import { upsertContact, unsubscribeLinks, unsubscribeHeaders } from '../_shared/contacts.ts'
import {
  appointmentEnd, buildFollowupEmail, buildWaitlistEmail, dayInZone, dedupeOpenings, followupPrefs,
  planFollowups, rebookUrl, safeTimezone, studioIsLive, waitlistBookUrl, waitlistLeaveUrl, waitlistSkipReason,
} from '../_shared/client-followups.ts'
import type { FollowupCandidate, FollowupPrefs, WaitlistEntryLike } from '../_shared/client-followups.ts'

const supabase = createClient(
  Deno.env.get('SUPABASE_URL') ?? '',
  Deno.env.get('SUPABASE_SERVICE_ROLE_KEY') ?? '',
)

const OPENINGS_PER_RUN = 200
const ENTRIES_PER_OPENING = 50
const FOLLOWUPS_PER_RUN = 200
/** An opening whose sends failed is retried for this long, then dropped. */
const OPENING_RETRY_HOURS = 6

function json(body: unknown, status = 200) {
  return new Response(JSON.stringify(body), { status, headers: { 'Content-Type': 'application/json' } })
}

function safeEqual(a: string, b: string): boolean {
  const ea = new TextEncoder().encode(a)
  const eb = new TextEncoder().encode(b)
  if (ea.length !== eb.length) return false
  let diff = 0
  for (let i = 0; i < ea.length; i++) diff |= ea[i] ^ eb[i]
  return diff === 0
}

interface ProfileRow {
  id: string
  slug: string | null
  salon_name: string | null
  full_name: string | null
  timezone: string | null
  notification_preferences: unknown
  subscription_status: string | null
}

async function loadProfiles(ids: string[]): Promise<Map<string, ProfileRow>> {
  const map = new Map<string, ProfileRow>()
  if (!ids.length) return map
  const { data, error } = await supabase
    .from('profiles')
    .select('id, slug, salon_name, full_name, timezone, notification_preferences, subscription_status')
    .in('id', ids)
  if (error) throw error
  for (const p of data ?? []) map.set(p.id as string, p as ProfileRow)
  return map
}

const studioNameOf = (p: ProfileRow) => String(p.salon_name || p.full_name || 'your beauty pro')

type Counts = Record<string, number>
const bump = (c: Counts, k: string, n = 1) => { c[k] = (c[k] ?? 0) + n }

// ── 1. Waitlist ──────────────────────────────────────────────────────────────

interface OpeningRow { id: number; profile_id: string; service_id: string | null; day: string; slot_start: string; created_at: string }
type EntryRow = WaitlistEntryLike & { client_name: string; client_email: string; service_name: string | null; token: string }

async function runWaitlist(now: Date, dryRun: boolean) {
  const out = { openings: 0, sent: 0, failed: 0, skipped: {} as Counts, would_send: [] as string[] }
  const { data: rows, error } = await supabase
    .from('waitlist_openings')
    .select('id, profile_id, service_id, day, slot_start, created_at')
    .is('processed_at', null)
    .order('created_at', { ascending: true })
    .limit(OPENINGS_PER_RUN)
  if (error) throw error
  let openings = (rows ?? []) as OpeningRow[]
  if (!openings.length) return out

  if (!dryRun) {
    // Claim: only one run handles an opening.
    const { data: claimed, error: claimErr } = await supabase
      .from('waitlist_openings')
      .update({ processed_at: now.toISOString() })
      .in('id', openings.map((o) => o.id))
      .is('processed_at', null)
      .select('id')
    if (claimErr) throw claimErr
    const ids = new Set((claimed ?? []).map((r) => r.id as number))
    openings = openings.filter((o) => ids.has(o.id))
  }
  out.openings = openings.length

  const profiles = await loadProfiles([...new Set(openings.map((o) => o.profile_id))])
  // Same pro, day and service several times in one run: handle once, release none of the others.
  for (const o of dedupeOpenings(openings)) {
    const p = profiles.get(o.profile_id)
    if (!p || !p.slug || !studioIsLive(p.subscription_status)) { bump(out.skipped, 'studio_not_live'); continue }
    if (!followupPrefs(p.notification_preferences).waitlist) { bump(out.skipped, 'pro_opted_out'); continue }
    if (Date.parse(o.slot_start) <= now.getTime()) { bump(out.skipped, 'slot_in_past'); continue }
    const tz = safeTimezone(p.timezone)
    const today = dayInZone(now, tz)

    const { data: entriesData, error: entriesErr } = await supabase
      .from('waitlist_entries')
      .select('id, service_id, service_name, client_name, client_email, date_from, date_to, token, notify_count, last_notified_at')
      .eq('profile_id', o.profile_id)
      .lte('date_from', o.day)
      .gte('date_to', o.day)
      .order('created_at', { ascending: true })
      .limit(ENTRIES_PER_OPENING)
    if (entriesErr) { console.error('[followups] waitlist entries select failed', entriesErr); bump(out.skipped, 'query_failed'); continue }
    const entries = (entriesData ?? []) as EntryRow[]
    if (!entries.length) { bump(out.skipped, 'nobody_waiting'); continue }

    const { data: done } = await supabase
      .from('waitlist_notifications')
      .select('entry_id')
      .in('entry_id', entries.map((e) => e.id))
      .eq('day', o.day)
    const notified = new Set((done ?? []).map((d) => d.entry_id as string))

    let failedHere = false
    for (const e of entries) {
      const reason = waitlistSkipReason(e, { service_id: o.service_id, day: o.day }, today, now, notified.has(e.id) ? new Set([o.day]) : new Set())
      if (reason) { bump(out.skipped, reason); continue }
      if (dryRun) { out.would_send.push(e.id); continue }

      const { data: claim, error: claimErr } = await supabase
        .from('waitlist_notifications')
        .insert({ entry_id: e.id, day: o.day })
        .select('id')
        .maybeSingle()
      if (claimErr || !claim) { bump(out.skipped, 'claimed_elsewhere'); continue }

      let ok = false
      try {
        const { subject, html } = buildWaitlistEmail({
          studioName: studioNameOf(p),
          clientName: e.client_name,
          serviceName: e.service_name,
          day: o.day,
          bookLink: waitlistBookUrl(p.slug, e.service_id ?? o.service_id, o.day),
          leaveLink: waitlistLeaveUrl(e.token),
        })
        ok = await sendEmail(e.client_email, subject, html)
      } catch (err) {
        console.error(`[followups] waitlist send threw for entry ${e.id}`, err)
      }
      if (ok) {
        out.sent++
        await supabase
          .from('waitlist_entries')
          .update({ notify_count: e.notify_count + 1, last_notified_at: new Date().toISOString() })
          .eq('id', e.id)
      } else {
        out.failed++
        failedHere = true
        await supabase.from('waitlist_notifications').delete().eq('id', claim.id)
      }
    }

    // Some sends failed: give the opening back to a later run (entries already told are skipped
    // by waitlist_notifications), for a few hours at most.
    if (failedHere && now.getTime() - Date.parse(o.created_at) < OPENING_RETRY_HOURS * 3_600_000) {
      await supabase.from('waitlist_openings').update({ processed_at: null }).eq('id', o.id)
    }
  }
  return out
}

// ── 2. Review requests + rebooking reminders ─────────────────────────────────

async function runFollowups(now: Date, dryRun: boolean) {
  const out = { candidates: 0, sent: 0, combined: 0, failed: 0, skipped: {} as Counts, would_send: [] as Array<{ booking: string; review: boolean; rebook: boolean }> }
  const { data, error } = await supabase.rpc('client_followup_candidates', { p_now: now.toISOString(), p_limit: 1000 })
  if (error) throw error
  const candidates = (data ?? []) as FollowupCandidate[]
  out.candidates = candidates.length
  if (!candidates.length) return out

  const profiles = await loadProfiles([...new Set(candidates.map((c) => c.profile_id))])
  const prefs = new Map<string, FollowupPrefs>()
  for (const p of profiles.values()) {
    // Paused or draft studios: their page cannot take the booking or show the review.
    if (p.slug && studioIsLive(p.subscription_status)) prefs.set(p.id, followupPrefs(p.notification_preferences))
  }

  const plan = planFollowups(candidates, prefs, now)
  for (const [k, n] of Object.entries(plan.skipped)) bump(out.skipped, k, n)

  for (const action of plan.actions.slice(0, FOLLOWUPS_PER_RUN)) {
    const c = action.candidate
    const p = profiles.get(c.profile_id)!
    const email = String(c.client_email).trim().toLowerCase()
    if (dryRun) { out.would_send.push({ booking: c.id, review: action.review, rebook: action.rebook }); continue }

    // Claim each kind; only what this run inserted is sent.
    const wanted = [...(action.review ? ['review'] : []), ...(action.rebook ? ['rebook'] : [])]
    const combined = wanted.length === 2
    const { data: claimedRows, error: claimErr } = await supabase
      .from('client_followup_sends')
      .upsert(wanted.map((kind) => ({ profile_id: c.profile_id, booking_id: c.id, kind, email, combined })), {
        onConflict: 'booking_id,kind', ignoreDuplicates: true,
      })
      .select('id, kind')
    if (claimErr || !claimedRows?.length) { bump(out.skipped, 'claimed_elsewhere'); continue }
    const claimedIds = claimedRows.map((r) => r.id as string)
    const release = async () => { await supabase.from('client_followup_sends').delete().in('id', claimedIds) }
    let review = claimedRows.some((r) => r.kind === 'review')
    const rebook = claimedRows.some((r) => r.kind === 'rebook')

    // Review link token, created on first need.
    let reviewToken: string | null = null
    if (review) {
      await supabase.from('booking_review_tokens').upsert({ booking_id: c.id }, { onConflict: 'booking_id', ignoreDuplicates: true })
      const { data: tok } = await supabase.from('booking_review_tokens').select('token').eq('booking_id', c.id).maybeSingle()
      reviewToken = (tok?.token as string | undefined) ?? null
      if (!reviewToken) {
        review = false
        const reviewRow = claimedRows.find((r) => r.kind === 'review')
        if (reviewRow) await supabase.from('client_followup_sends').delete().eq('id', reviewRow.id)
      }
    }
    if (!review && !rebook) { bump(out.skipped, 'no_review_token'); continue }

    // Marketing-like email: it must carry a working unsubscribe link, or it is not sent.
    const studioName = studioNameOf(p)
    const contactId = await upsertContact(supabase, {
      profileId: c.profile_id,
      email,
      firstName: (c.client_name ?? '').trim().split(/\s+/)[0] || null,
      source: 'booking',
      sourceRef: c.id,
      consent: false,
    })
    const links = contactId ? await unsubscribeLinks(contactId) : null
    if (!links) {
      await release()
      bump(out.skipped, 'no_unsubscribe_link')
      continue
    }

    let ok = false
    try {
      const { subject, html } = buildFollowupEmail({
        review,
        rebook,
        studioName,
        clientName: c.client_name,
        serviceName: c.service_name,
        bookingDatetime: c.booking_datetime,
        timezone: p.timezone,
        daysSince: Math.round((now.getTime() - appointmentEnd(c)) / 86_400_000),
        reviewToken,
        rebookLink: rebook ? rebookUrl(p.slug!, c.service_active === false ? null : c.service_id) : null,
        unsubscribeUrl: links.pageUrl,
      })
      ok = await sendEmail(email, subject, html, { headers: unsubscribeHeaders(links) })
    } catch (err) {
      console.error(`[followups] send threw for booking ${c.id}`, err)
    }

    if (ok) {
      out.sent++
      if (review && rebook) out.combined++
    } else {
      out.failed++
      await release()
    }
  }
  return out
}

// ── Handler ──────────────────────────────────────────────────────────────────

serve(async (req) => {
  if (req.method !== 'POST') return json({ error: 'Method not allowed' }, 405)

  const cronSecret = Deno.env.get('CRON_SECRET')
  if (!cronSecret) {
    console.error('[followups] CRON_SECRET is not set: refusing to run')
    return json({ error: 'Not configured' }, 500)
  }
  if (!safeEqual(req.headers.get('x-cron-secret') ?? '', cronSecret)) return json({ error: 'Unauthorized' }, 401)

  let dryRun = false
  try {
    const body = await req.json()
    dryRun = body?.dry_run === true
  } catch { /* empty body is fine */ }

  if (!dryRun && !Deno.env.get('RESEND_API_KEY')) {
    console.error('[followups] RESEND_API_KEY is not set: nothing sent')
    return json({ error: 'RESEND_API_KEY not set' }, 500)
  }

  const now = new Date()
  const summary: Record<string, unknown> = { dry_run: dryRun }
  try {
    summary.waitlist = await runWaitlist(now, dryRun)
  } catch (e) {
    console.error('[followups] waitlist run failed', e)
    summary.waitlist = { error: 'failed' }
  }
  try {
    summary.followups = await runFollowups(now, dryRun)
  } catch (e) {
    console.error('[followups] review/rebooking run failed', e)
    summary.followups = { error: 'failed' }
  }

  if (!dryRun) {
    // Housekeeping: waitlist entries whose last wanted day is past, and old processed openings.
    const yesterday = new Date(now.getTime() - 2 * 86_400_000).toISOString().slice(0, 10)
    await supabase.from('waitlist_entries').delete().lt('date_to', yesterday)
    await supabase.from('waitlist_openings').delete().lt('created_at', new Date(now.getTime() - 30 * 86_400_000).toISOString()).not('processed_at', 'is', null)
  }

  console.log('[followups]', JSON.stringify(summary))
  return json(summary)
})
