/**
 * Pure logic of the client follow-ups (rebooking reminders, review requests, waitlist) used by the
 * edge functions send-client-followups, review and waitlist
 * (supabase/functions/_shared/client-followups.ts).
 */
import { describe, it, expect } from 'vitest';
import {
  CLIENT_COOLDOWN_HOURS, DEFAULT_REBOOK_DAYS, MIN_VISIBLE_REVIEWS, SEND_WINDOW_DAYS, WAITLIST_COOLDOWN_HOURS,
  WAITLIST_MAX_NOTIFICATIONS,
  addDaysToKey, appointmentEnd, buildFollowupEmail, buildWaitlistEmail, clampRebookDays, dayInZone, dedupeOpenings,
  entryMatchesOpening, followupFor, followupPrefs, formatDayLong, isDayKey, isDueNow, isValidToken, mergeWaitlistRange,
  parseRating, planFollowups, rebookDelayDays, rebookDueAt, rebookUrl, reviewDueAt, reviewOpen, reviewSummary, reviewUrl,
  reviewerDisplayName, sanitizeComment, starLinksHtml, studioIsLive, validateWaitlistInput, waitlistBookUrl,
  waitlistSkipReason,
} from '../../../supabase/functions/_shared/client-followups.ts';
import type { FollowupCandidate, WaitlistEntryLike } from '../../../supabase/functions/_shared/client-followups.ts';

const H = 3_600_000;
const D = 24 * H;
const NOW = new Date('2026-12-06T10:00:00Z');
const PREFS = followupPrefs({});
const TOKEN = '2b1f6a0e-8c1d-4f8e-9a51-6d2c3b4a5e6f';

function cand(over: Partial<FollowupCandidate> = {}): FollowupCandidate {
  return {
    id: 'b1',
    profile_id: 'p1',
    status: 'completed',
    booking_datetime: new Date(NOW.getTime() - 5 * H).toISOString(),
    booking_end_datetime: new Date(NOW.getTime() - 4 * H).toISOString(),
    duration_minutes: 60,
    client_email: 'Emma@Mail-Box.co',
    client_name: 'Emma Roy',
    service_id: 's1',
    service_name: 'Gel manicure',
    service_active: true,
    rebook_after_days: null,
    review_sent: false,
    rebook_sent: false,
    has_review: false,
    has_later_booking: false,
    unsubscribed: false,
    last_followup_at: null,
    ...over,
  };
}

/** A visit that ended `daysAgo` days before NOW. */
function endedDaysAgo(daysAgo: number, over: Partial<FollowupCandidate> = {}): FollowupCandidate {
  const end = NOW.getTime() - daysAgo * D;
  return cand({ booking_datetime: new Date(end - H).toISOString(), booking_end_datetime: new Date(end).toISOString(), ...over });
}

describe('settings', () => {
  it('defaults everything on with a 3 week delay', () => {
    expect(followupPrefs(null)).toEqual({ rebooking: true, rebookDays: 21, waitlist: true, reviews: true });
    expect(DEFAULT_REBOOK_DAYS).toBe(21);
  });
  it('reads the switches and the delay', () => {
    expect(followupPrefs({ rebooking_emails: false, waitlist_enabled: false, review_requests: false, rebooking_delay_days: 28 }))
      .toEqual({ rebooking: false, rebookDays: 28, waitlist: false, reviews: false });
  });
  it('clamps the delay and ignores junk', () => {
    expect(clampRebookDays(2)).toBe(7);
    expect(clampRebookDays(999)).toBe(120);
    expect(clampRebookDays('14')).toBe(14);
    expect(clampRebookDays('abc')).toBe(21);
    expect(clampRebookDays(undefined)).toBe(21);
  });
  it('a service delay overrides the default, 0 means never', () => {
    expect(rebookDelayDays(null, PREFS)).toBe(21);
    expect(rebookDelayDays(14, PREFS)).toBe(14);
    expect(rebookDelayDays(0, PREFS)).toBeNull();
  });
  it('only live studios', () => {
    expect(studioIsLive('active')).toBe(true);
    expect(studioIsLive('trialing')).toBe(true);
    expect(studioIsLive('inactive')).toBe(false);
    expect(studioIsLive(null)).toBe(false);
  });
});

describe('due dates', () => {
  it('uses the end column, else start + duration', () => {
    expect(appointmentEnd({ booking_datetime: '2026-12-01T10:00:00Z', booking_end_datetime: null, duration_minutes: 90 }))
      .toBe(Date.parse('2026-12-01T11:30:00Z'));
    expect(appointmentEnd({ booking_datetime: '2026-12-01T10:00:00Z', booking_end_datetime: '2026-12-01T10:45:00Z' }))
      .toBe(Date.parse('2026-12-01T10:45:00Z'));
  });
  it('review: 2h after a completed visit, 24h after an unmarked one, never for no-show / cancelled', () => {
    const c = cand();
    expect(reviewDueAt(c)).toBe(Date.parse(c.booking_end_datetime!) + 2 * H);
    expect(reviewDueAt(cand({ status: 'paid' }))).toBe(Date.parse(c.booking_end_datetime!) + 24 * H);
    expect(reviewDueAt(cand({ status: 'no_show' }))).toBeNull();
    expect(reviewDueAt(cand({ status: 'cancelled' }))).toBeNull();
  });
  it('rebook: delay days after the end', () => {
    const c = cand();
    expect(rebookDueAt(c, PREFS)).toBe(Date.parse(c.booking_end_datetime!) + 21 * D);
    expect(rebookDueAt(cand({ rebook_after_days: 14 }), PREFS)).toBe(Date.parse(c.booking_end_datetime!) + 14 * D);
    expect(rebookDueAt(cand({ rebook_after_days: 0 }), PREFS)).toBeNull();
  });
  it('a due email is only sent inside its 7 day window', () => {
    const due = NOW.getTime() - H;
    expect(isDueNow(due, NOW)).toBe(true);
    expect(isDueNow(NOW.getTime() + 1, NOW)).toBe(false);
    expect(isDueNow(NOW.getTime() - SEND_WINDOW_DAYS * D, NOW)).toBe(false);
    expect(isDueNow(null, NOW)).toBe(false);
  });
});

describe('followupFor', () => {
  it('review due for a completed visit that ended 4h ago', () => {
    expect(followupFor(cand(), PREFS, NOW)).toEqual({ review: true, rebook: false, skip: null });
  });
  it('unmarked visit waits a day for the review', () => {
    expect(followupFor(cand({ status: 'confirmed' }), PREFS, NOW).skip).toBe('not_due');
    expect(followupFor(endedDaysAgo(1.5, { status: 'confirmed' }), PREFS, NOW).review).toBe(true);
  });
  it('rebooking 21 days later, not when she already booked again', () => {
    const c = endedDaysAgo(21.2, { review_sent: true });
    expect(followupFor(c, PREFS, NOW)).toEqual({ review: false, rebook: true, skip: null });
    expect(followupFor({ ...c, has_later_booking: true }, PREFS, NOW).skip).toBe('rebooked');
  });
  it('old visits are never emailed (first run does not blast the past)', () => {
    expect(followupFor(endedDaysAgo(40), PREFS, NOW).skip).toBe('not_due');
  });
  it('respects the pro switches, unsubscribes and missing emails', () => {
    expect(followupFor(cand(), followupPrefs({ review_requests: false }), NOW).skip).toBe('pro_opted_out');
    expect(followupFor(endedDaysAgo(21.2, { review_sent: true }), followupPrefs({ rebooking_emails: false }), NOW).skip).toBe('pro_opted_out');
    expect(followupFor(cand({ unsubscribed: true }), PREFS, NOW).skip).toBe('unsubscribed');
    expect(followupFor(cand({ client_email: 'nope' }), PREFS, NOW).skip).toBe('no_email');
    for (const demo of ['ana@example.com', 'b@sub.example.org', 'c@salon.test', 'd@x.invalid']) {
      expect(followupFor(cand({ client_email: demo }), PREFS, NOW).skip).toBe('no_email');
    }
    expect(followupFor(cand({ client_email: 'e@myexample.com' }), PREFS, NOW).skip).not.toBe('no_email');
  });
  it('never twice: sent flags and an existing review stop it', () => {
    expect(followupFor(cand({ review_sent: true }), PREFS, NOW).review).toBe(false);
    expect(followupFor(cand({ has_review: true }), PREFS, NOW).review).toBe(false);
    expect(followupFor(endedDaysAgo(21.2, { review_sent: true, rebook_sent: true }), PREFS, NOW).skip).toBe('already_sent');
  });
  it('both due on the same visit (short delay, review not sent yet)', () => {
    const c = endedDaysAgo(7.5, { status: 'paid' });
    expect(followupFor(c, followupPrefs({ rebooking_delay_days: 7 }), NOW)).toEqual({ review: true, rebook: true, skip: null });
  });
});

describe('planFollowups (dedupe)', () => {
  const prefs = new Map([['p1', PREFS]]);
  it('one email per client per run, the review first', () => {
    const a = cand({ id: 'a' });
    const b = endedDaysAgo(21.2, { id: 'b', review_sent: true, client_email: 'emma@mail-box.co ' });
    const { actions, skipped } = planFollowups([b, a], prefs, NOW);
    expect(actions).toHaveLength(1);
    expect(actions[0].candidate.id).toBe('a');
    expect(skipped.one_per_client).toBe(1);
  });
  it('combines review + rebooking for the same visit into one action', () => {
    const c = endedDaysAgo(7.5, { status: 'paid' });
    const { actions } = planFollowups([c], new Map([['p1', followupPrefs({ rebooking_delay_days: 7 })]]), NOW);
    expect(actions).toEqual([{ candidate: c, review: true, rebook: true }]);
  });
  it('48h cooldown per client', () => {
    const c = cand({ last_followup_at: new Date(NOW.getTime() - (CLIENT_COOLDOWN_HOURS - 1) * H).toISOString() });
    expect(planFollowups([c], prefs, NOW).skipped.cooldown).toBe(1);
    const later = cand({ last_followup_at: new Date(NOW.getTime() - (CLIENT_COOLDOWN_HOURS + 1) * H).toISOString() });
    expect(planFollowups([later], prefs, NOW).actions).toHaveLength(1);
  });
  it('different clients and pros each get theirs; unknown or paused pros none', () => {
    const { actions, skipped } = planFollowups(
      [cand({ id: 'a' }), cand({ id: 'b', client_email: 'other@mail-box.co' }), cand({ id: 'c', profile_id: 'gone' })],
      prefs, NOW,
    );
    expect(actions.map((x) => x.candidate.id).sort()).toEqual(['a', 'b']);
    expect(skipped.no_profile).toBe(1);
  });
});

describe('reviews', () => {
  it('validates tokens', () => {
    expect(isValidToken(TOKEN)).toBe(true);
    expect(isValidToken(` ${TOKEN} `)).toBe(true);
    expect(isValidToken('abc')).toBe(false);
    expect(isValidToken(`${TOKEN}x`)).toBe(false);
    expect(isValidToken(null)).toBe(false);
  });
  it('ratings are whole numbers 1 to 5', () => {
    expect(parseRating(5)).toBe(5);
    expect(parseRating('3')).toBe(3);
    expect(parseRating(0)).toBeNull();
    expect(parseRating(4.5)).toBeNull();
    expect(parseRating('six')).toBeNull();
  });
  it('strips HTML, tidies spaces, limits length', () => {
    expect(sanitizeComment('<b>Lovely</b> <script>alert(1)</script>work!')).toBe('Lovely alert(1) work!');
    expect(sanitizeComment('  a\n\n\n\nb  ')).toBe('a\n\nb');
    expect(sanitizeComment('   ')).toBeNull();
    expect(sanitizeComment(42)).toBeNull();
    expect(sanitizeComment('x'.repeat(900))!.length).toBe(500);
    expect(sanitizeComment('Great <img src=x onerror=alert(1)')).toBe('Great');
  });
  it('public name is first name + initial, never the email', () => {
    expect(reviewerDisplayName('emma roy')).toBe('Emma R.');
    expect(reviewerDisplayName('Léa')).toBe('Léa');
    expect(reviewerDisplayName('  ')).toBe('Client');
    expect(reviewerDisplayName('a@b.com')).toBe('A B.');
  });
  it('average of visible reviews, shown on the page from 3', () => {
    expect(reviewSummary([])).toEqual({ count: 0, visibleCount: 0, average: 0, showOnPage: false });
    const s = reviewSummary([{ rating: 5 }, { rating: 4 }, { rating: 1, is_hidden: true }, { rating: 4 }]);
    expect(s).toEqual({ count: 4, visibleCount: 3, average: 4.3, showOnPage: true });
    expect(reviewSummary([{ rating: 5 }, { rating: 5 }]).showOnPage).toBe(false);
    expect(MIN_VISIBLE_REVIEWS).toBe(3);
  });
  it('the link works after the visit, for 60 days, never for cancelled ones', () => {
    const past = { status: 'completed', booking_datetime: '2026-12-01T10:00:00Z', duration_minutes: 60 };
    expect(reviewOpen(past, NOW)).toBe('ok');
    expect(reviewOpen({ ...past, booking_datetime: '2026-12-07T10:00:00Z' }, NOW)).toBe('too_early');
    expect(reviewOpen({ ...past, booking_datetime: '2026-09-01T10:00:00Z' }, NOW)).toBe('expired');
    expect(reviewOpen({ ...past, status: 'cancelled' }, NOW)).toBe('not_eligible');
  });
});

describe('waitlist', () => {
  const today = '2026-12-06';
  it('validates the join form', () => {
    expect(validateWaitlistInput({ name: 'Emma', email: 'E@x.com', date_from: '2026-12-08' }, today))
      .toEqual({ ok: true, value: { name: 'Emma', email: 'e@x.com', dateFrom: '2026-12-08', dateTo: '2026-12-08' } });
    expect(validateWaitlistInput({ name: 'E', email: 'e@x.com', date_from: '2026-12-08' }, today)).toEqual({ ok: false, error: 'name' });
    expect(validateWaitlistInput({ name: 'Emma', email: 'nope', date_from: '2026-12-08' }, today)).toEqual({ ok: false, error: 'email' });
    expect(validateWaitlistInput({ name: 'Emma', email: 'e@x.com', date_from: '2026-02-30' }, today)).toEqual({ ok: false, error: 'date' });
    expect(validateWaitlistInput({ name: 'Emma', email: 'e@x.com', date_from: '2026-12-05' }, today)).toEqual({ ok: false, error: 'date_past' });
    expect(validateWaitlistInput({ name: 'Emma', email: 'e@x.com', date_from: '2027-06-01' }, today)).toEqual({ ok: false, error: 'date_far' });
    expect(validateWaitlistInput({ name: 'Emma', email: 'e@x.com', date_from: '2026-12-08', date_to: '2026-12-07' }, today)).toEqual({ ok: false, error: 'range' });
    expect(validateWaitlistInput({ name: 'Emma', email: 'e@x.com', date_from: '2026-12-08', date_to: '2027-01-08' }, today)).toEqual({ ok: false, error: 'range' });
    expect(validateWaitlistInput({ name: '<b>Emma</b>', email: 'e@x.com', date_from: '2026-12-08' }, today).ok).toBe(true);
  });
  it('merges an overlapping or touching range (dedupe), not a far one', () => {
    expect(mergeWaitlistRange({ date_from: '2026-12-08', date_to: '2026-12-10' }, { dateFrom: '2026-12-11', dateTo: '2026-12-12' }))
      .toEqual({ date_from: '2026-12-08', date_to: '2026-12-12' });
    expect(mergeWaitlistRange({ date_from: '2026-12-08', date_to: '2026-12-10' }, { dateFrom: '2026-12-09', dateTo: '2026-12-09' }))
      .toEqual({ date_from: '2026-12-08', date_to: '2026-12-10' });
    expect(mergeWaitlistRange({ date_from: '2026-12-08', date_to: '2026-12-10' }, { dateFrom: '2026-12-20', dateTo: '2026-12-21' })).toBeNull();
    expect(mergeWaitlistRange({ date_from: '2026-12-01', date_to: '2026-12-25' }, { dateFrom: '2026-12-20', dateTo: '2027-01-10' })).toBeNull();
  });
  const entry = (over: Partial<WaitlistEntryLike> = {}): WaitlistEntryLike => ({
    id: 'e1', service_id: 's1', date_from: '2026-12-08', date_to: '2026-12-10', notify_count: 0, last_notified_at: null, ...over,
  });
  it('matches the day and the service', () => {
    expect(entryMatchesOpening(entry(), { day: '2026-12-09', service_id: 's1' })).toBe(true);
    expect(entryMatchesOpening(entry(), { day: '2026-12-11', service_id: 's1' })).toBe(false);
    expect(entryMatchesOpening(entry(), { day: '2026-12-09', service_id: 's2' })).toBe(false);
    expect(entryMatchesOpening(entry({ service_id: null }), { day: '2026-12-09', service_id: 's2' })).toBe(true);
  });
  it('rate limit and dedupe of "a spot opened"', () => {
    const o = { day: '2026-12-09', service_id: 's1' };
    expect(waitlistSkipReason(entry(), o, today, NOW)).toBeNull();
    expect(waitlistSkipReason(entry(), o, '2026-12-10', NOW)).toBe('past_day');
    expect(waitlistSkipReason(entry(), o, today, NOW, new Set(['2026-12-09']))).toBe('already_notified');
    expect(waitlistSkipReason(entry({ notify_count: WAITLIST_MAX_NOTIFICATIONS }), o, today, NOW)).toBe('max_notifications');
    const recent = new Date(NOW.getTime() - (WAITLIST_COOLDOWN_HOURS - 1) * H).toISOString();
    expect(waitlistSkipReason(entry({ last_notified_at: recent }), o, today, NOW)).toBe('cooldown');
    expect(waitlistSkipReason(entry(), { day: '2026-12-20', service_id: 's1' }, today, NOW)).toBe('no_match');
  });
  it('one opening per pro, day and service per run', () => {
    const rows = [
      { profile_id: 'p', day: '2026-12-09', service_id: 's1', id: 1 },
      { profile_id: 'p', day: '2026-12-09', service_id: 's1', id: 2 },
      { profile_id: 'p', day: '2026-12-09', service_id: null, id: 3 },
    ];
    expect(dedupeOpenings(rows).map((r) => r.id)).toEqual([1, 3]);
  });
});

describe('dates', () => {
  it('day keys in a timezone', () => {
    expect(dayInZone('2026-12-06T23:30:00Z', 'Europe/Paris')).toBe('2026-12-07');
    expect(dayInZone('2026-12-06T23:30:00Z', 'America/New_York')).toBe('2026-12-06');
    expect(dayInZone('2026-12-06T23:30:00Z', 'Not/AZone')).toBe('2026-12-07');
    expect(addDaysToKey('2026-12-31', 1)).toBe('2027-01-01');
    expect(isDayKey('2026-12-06')).toBe(true);
    expect(isDayKey('2026-13-01')).toBe(false);
    expect(formatDayLong('2026-12-08')).toBe('Tuesday, December 8');
  });
});

describe('links and emails', () => {
  it('rebooking link preselects the service', () => {
    expect(rebookUrl('studio-maya', 's1')).toBe('https://getnelsy.com/studio-maya?service=s1&src=rebook');
    expect(rebookUrl('studio-maya', null)).toBe('https://getnelsy.com/studio-maya?src=rebook');
    expect(waitlistBookUrl('studio-maya', 's1', '2026-12-08')).toBe('https://getnelsy.com/studio-maya?service=s1&date=2026-12-08&src=waitlist');
    expect(reviewUrl(TOKEN, 4)).toBe(`https://getnelsy.com/review/${TOKEN}?rating=4`);
  });
  it('review email: five star links, unsubscribe, escaped names, no em dash', () => {
    const { subject, html } = buildFollowupEmail({
      review: true, rebook: false, studioName: 'Studio <Maya>', clientName: 'Emma Roy', serviceName: 'Gel manicure',
      bookingDatetime: '2026-12-05T10:00:00Z', timezone: 'Europe/Paris', reviewToken: TOKEN, unsubscribeUrl: 'https://getnelsy.com/u/c?t=x',
    });
    expect(subject).toBe('How was your visit with Studio <Maya>?');
    expect(html).toContain('Studio &lt;Maya&gt;');
    expect((html.match(/\?rating=\d/g) ?? []).length).toBe(5);
    expect(html).toContain('Unsubscribe');
    expect(html).not.toContain('\u2014');
    expect(starLinksHtml(TOKEN)).toContain('rating=1');
  });
  it('rebooking email and combined email', () => {
    const rebook = buildFollowupEmail({
      review: false, rebook: true, studioName: 'Studio Maya', clientName: 'Emma', serviceName: 'Gel manicure', daysSince: 21,
      bookingDatetime: '2026-11-14T10:00:00Z', rebookLink: rebookUrl('studio-maya', 's1'), unsubscribeUrl: 'https://u',
    });
    expect(rebook.subject).toBe('Time to book your next visit with Studio Maya?');
    expect(rebook.html).toContain('3 weeks');
    expect(rebook.html).toContain('service=s1');
    const both = buildFollowupEmail({
      review: true, rebook: true, studioName: 'Studio Maya', bookingDatetime: '2026-11-14T10:00:00Z',
      reviewToken: TOKEN, rebookLink: rebookUrl('studio-maya', 's1'), unsubscribeUrl: 'https://u',
    });
    expect(both.html).toContain('Rate your visit');
    expect(both.html).toContain('Book again');
    expect(() => buildFollowupEmail({ review: false, rebook: false, studioName: 'S', bookingDatetime: NOW.toISOString() })).toThrow();
  });
  it('waitlist email: book link on the day, leave link, no hold promised', () => {
    const { subject, html } = buildWaitlistEmail({
      studioName: 'Studio Maya', clientName: 'Emma Roy', serviceName: 'Gel manicure', day: '2026-12-08',
      bookLink: waitlistBookUrl('studio-maya', 's1', '2026-12-08'), leaveLink: 'https://getnelsy.com/waitlist/t',
    });
    expect(subject).toBe('A spot opened with Studio Maya on Tuesday, December 8');
    expect(html).toContain('date=2026-12-08');
    expect(html).toContain('Leave the waitlist');
    expect(html).toContain('whoever books first');
  });
});
