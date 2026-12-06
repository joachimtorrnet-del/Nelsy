/**
 * Client side of the follow-ups (src/lib/followups.ts): settings, the public waitlist offer,
 * the reviews block rule, email links and the pro's lists.
 */
import { describe, it, expect } from 'vitest';
import {
  activeWaitlist, canJoinWaitlist, delayLabel, isDemoProfileId, normalizePublic, parseBookingLink, readFollowupSettings,
  reviewsToShow, summarizeReviews, waitlistForDay, waitlistRangeLabel,
} from '../followups';
import type { PublicFollowups, WaitlistEntry } from '../followups';
import { createDemoFollowupsApi, DEMO_PUBLIC_REVIEWS } from '../followupsDemo';

const base: PublicFollowups = { waitlist: true, open_weekdays: [2, 3, 4, 5, 6], closed_dates: ['2026-12-10'], reviews: null };

describe('settings', () => {
  it('absent = on, delay 3 weeks, junk ignored', () => {
    expect(readFollowupSettings(undefined)).toEqual({ rebooking: true, rebookDays: 21, waitlist: true, reviews: true });
    expect(readFollowupSettings({ rebooking_emails: false, rebooking_delay_days: 28, waitlist_enabled: false, review_requests: false }))
      .toEqual({ rebooking: false, rebookDays: 28, waitlist: false, reviews: false });
    expect(readFollowupSettings({ rebooking_delay_days: 3 }).rebookDays).toBe(21);
  });
  it('labels', () => {
    expect(delayLabel(21)).toBe('3 weeks');
    expect(delayLabel(7)).toBe('1 week');
    expect(delayLabel(10)).toBe('10 days');
    expect(delayLabel(0)).toBe('Never');
    expect(delayLabel(null)).toBe('My default');
  });
});

describe('public page', () => {
  it('offers the waitlist on a full working day only', () => {
    expect(canJoinWaitlist(base, '2026-12-08')).toBe(true); // Tuesday
    expect(canJoinWaitlist(base, '2026-12-07')).toBe(false); // Monday, day off
    expect(canJoinWaitlist(base, '2026-12-10')).toBe(false); // closed date
    expect(canJoinWaitlist({ ...base, waitlist: false }, '2026-12-08')).toBe(false);
    expect(canJoinWaitlist(null, '2026-12-08')).toBe(false);
    expect(canJoinWaitlist(base, null)).toBe(false);
  });
  it('reviews block from 3 reviews only', () => {
    const items = DEMO_PUBLIC_REVIEWS.slice(0, 2);
    expect(reviewsToShow({ ...base, reviews: { count: 2, average: 5, items } })).toBeNull();
    expect(reviewsToShow({ ...base, reviews: { count: 3, average: 4.7, items: DEMO_PUBLIC_REVIEWS } })?.average).toBe(4.7);
    expect(reviewsToShow(base)).toBeNull();
  });
  it('normalizes the RPC answer defensively', () => {
    expect(normalizePublic({ waitlist: true })).toEqual({ waitlist: true, open_weekdays: [], closed_dates: [], reviews: null });
    expect(normalizePublic({ reviews: { count: '4', average: '4.5', items: [] } }).reviews).toEqual({ count: 4, average: 4.5, items: [] });
  });
  it('real studios have uuid ids, demos do not', () => {
    expect(isDemoProfileId('demo-classic')).toBe(true);
    expect(isDemoProfileId('1')).toBe(true);
    expect(isDemoProfileId('2b1f6a0e-8c1d-4f8e-9a51-6d2c3b4a5e6f')).toBe(false);
  });
  it('demo reviews are labelled as examples', () => {
    expect(DEMO_PUBLIC_REVIEWS.every((r) => r.name.startsWith('Example'))).toBe(true);
  });
});

describe('links from emails', () => {
  it('reads service and date, drops a past or invalid date', () => {
    expect(parseBookingLink('?service=abc&date=2026-12-08&src=waitlist', '2026-12-06')).toEqual({ serviceId: 'abc', date: '2026-12-08' });
    expect(parseBookingLink('?service=abc&date=2026-12-01', '2026-12-06')).toEqual({ serviceId: 'abc', date: null });
    expect(parseBookingLink('?date=2026-02-30', '2026-01-01')).toEqual({ serviceId: null, date: null });
    expect(parseBookingLink('', '2026-12-06')).toEqual({ serviceId: null, date: null });
  });
});

describe('pro lists', () => {
  const e = (id: string, from: string, to: string): WaitlistEntry => ({
    id, service_id: null, service_name: null, client_name: id, client_email: `${id}@x.com`, date_from: from, date_to: to,
    notify_count: 0, last_notified_at: null, created_at: '2026-12-01T00:00:00Z',
  });
  it('active entries soonest first, and per day', () => {
    const list = [e('c', '2026-12-09', '2026-12-12'), e('a', '2026-12-01', '2026-12-05'), e('b', '2026-12-07', '2026-12-07')];
    expect(activeWaitlist(list, '2026-12-06').map((x) => x.id)).toEqual(['b', 'c']);
    expect(waitlistForDay(list, '2026-12-10').map((x) => x.id)).toEqual(['c']);
  });
  it('range label', () => {
    expect(waitlistRangeLabel('2026-12-08', '2026-12-08')).toBe('Tue 8 Dec');
    expect(waitlistRangeLabel('2026-12-08', '2026-12-11')).toBe('Tue 8 Dec to Fri 11 Dec');
  });
  it('average rating of visible reviews (same rule as the server)', () => {
    expect(summarizeReviews([{ rating: 5 }, { rating: 3 }, { rating: 1, is_hidden: true }]))
      .toEqual({ count: 3, visibleCount: 2, average: 4, showOnPage: false });
    expect(summarizeReviews([{ rating: 5 }, { rating: 4 }, { rating: 4 }]).average).toBe(4.3);
  });
  it('demo api hides and removes in memory', async () => {
    const api = createDemoFollowupsApi();
    const reviews = await api.listReviews('demo');
    await api.setReviewHidden(reviews[0].id, true);
    expect((await api.listReviews('demo'))[0].is_hidden).toBe(true);
    const list = await api.listWaitlist('demo');
    await api.removeWaitlistEntry(list[0].id);
    expect(await api.listWaitlist('demo')).toHaveLength(list.length - 1);
  });
});
