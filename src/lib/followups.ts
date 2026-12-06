// Client follow-ups on the website and in the app: waitlist, reviews and the pro's settings.
// Server side: supabase/migrations/20261206_01_client_followups.sql and the edge functions
// waitlist, review and send-client-followups (shared rules in supabase/functions/_shared/client-followups.ts).
import { useEffect, useState } from 'react';
import { supabase } from './supabase';
import { DEMO_PUBLIC_REVIEWS, createDemoFollowupsApi } from './followupsDemo';

// ── Settings (profiles.notification_preferences, absent = on) ────────────────

export const FOLLOWUP_KEYS = {
  rebooking: 'rebooking_emails',
  rebookDays: 'rebooking_delay_days',
  waitlist: 'waitlist_enabled',
  reviews: 'review_requests',
} as const;

export const DEFAULT_REBOOK_DAYS = 21;
/** Choices offered in the settings (nail refills are typically every 2 to 3 weeks). */
export const REBOOK_DELAY_CHOICES = [14, 21, 28, 35, 42, 56] as const;
/** Per service: null = her default, 0 = never. */
export const SERVICE_REBOOK_CHOICES: Array<number | null> = [null, 14, 21, 28, 35, 42, 56, 84, 0];

export interface FollowupSettings {
  rebooking: boolean;
  rebookDays: number;
  waitlist: boolean;
  reviews: boolean;
}

export function readFollowupSettings(prefs: unknown): FollowupSettings {
  const p = prefs && typeof prefs === 'object' ? (prefs as Record<string, unknown>) : {};
  const days = Number(p[FOLLOWUP_KEYS.rebookDays]);
  return {
    rebooking: p[FOLLOWUP_KEYS.rebooking] !== false,
    rebookDays: Number.isFinite(days) && days >= 7 && days <= 120 ? Math.round(days) : DEFAULT_REBOOK_DAYS,
    waitlist: p[FOLLOWUP_KEYS.waitlist] !== false,
    reviews: p[FOLLOWUP_KEYS.reviews] !== false,
  };
}

/** "3 weeks", "10 days", "Never" (0), "My default" (null). */
export function delayLabel(days: number | null): string {
  if (days === null) return 'My default';
  if (days === 0) return 'Never';
  if (days % 7 === 0) return days === 7 ? '1 week' : `${days / 7} weeks`;
  return `${days} days`;
}

// ── Public studio page ───────────────────────────────────────────────────────

export const MIN_VISIBLE_REVIEWS = 3;

export interface PublicReview {
  id: string;
  rating: number;
  comment: string | null;
  name: string;
  service: string | null;
  created_at: string;
}

export interface PublicFollowups {
  waitlist: boolean;
  /** 0 = Sunday ... 6 = Saturday, days with opening hours. */
  open_weekdays: number[];
  closed_dates: string[];
  reviews: { count: number; average: number; items: PublicReview[] } | null;
  /** Demo / template studio: the reviews are fictional examples. */
  demo?: boolean;
}

const UUID_RE = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

/** Real studios have uuid ids. Template demos ("demo-...") and the mock studio do not. */
export function isDemoProfileId(id: string): boolean {
  return !UUID_RE.test(id);
}

const DEMO_FOLLOWUPS: PublicFollowups = {
  waitlist: true,
  open_weekdays: [0, 1, 2, 3, 4, 5, 6],
  closed_dates: [],
  reviews: {
    count: DEMO_PUBLIC_REVIEWS.length,
    average: Math.round((DEMO_PUBLIC_REVIEWS.reduce((s, r) => s + r.rating, 0) / DEMO_PUBLIC_REVIEWS.length) * 10) / 10,
    items: DEMO_PUBLIC_REVIEWS,
  },
  demo: true,
};

const cache = new Map<string, Promise<PublicFollowups | null>>();

/** One request per studio and page load (the page and the booking sheet share it). */
export function getPublicFollowups(profileId: string): Promise<PublicFollowups | null> {
  if (!profileId) return Promise.resolve(null);
  if (isDemoProfileId(profileId)) return Promise.resolve(DEMO_FOLLOWUPS);
  const hit = cache.get(profileId);
  if (hit) return hit;
  const req = (async () => {
    if (!supabase) return null;
    try {
      const { data, error } = await supabase.rpc('public_studio_followups', { p_profile_id: profileId });
      if (error || !data) return null;
      return normalizePublic(data as Record<string, unknown>);
    } catch {
      return null;
    }
  })();
  cache.set(profileId, req);
  return req;
}

export function normalizePublic(raw: Record<string, unknown>): PublicFollowups {
  const reviews = raw.reviews as PublicFollowups['reviews'] | null | undefined;
  return {
    waitlist: raw.waitlist === true,
    open_weekdays: Array.isArray(raw.open_weekdays) ? (raw.open_weekdays as number[]) : [],
    closed_dates: Array.isArray(raw.closed_dates) ? (raw.closed_dates as string[]) : [],
    reviews: reviews && Array.isArray(reviews.items)
      ? { count: Number(reviews.count) || 0, average: Number(reviews.average) || 0, items: reviews.items }
      : null,
  };
}

export function usePublicFollowups(profileId: string | undefined): PublicFollowups | null {
  const [data, setData] = useState<PublicFollowups | null>(null);
  useEffect(() => {
    let alive = true;
    if (!profileId) return;
    void getPublicFollowups(profileId).then((d) => { if (alive) setData(d); });
    return () => { alive = false; };
  }, [profileId]);
  return data;
}

/** The waitlist is offered on a full day the pro works, never on her days off. */
export function canJoinWaitlist(f: PublicFollowups | null, day: string | null): boolean {
  if (!f || !f.waitlist || !day) return false;
  if (f.closed_dates.includes(day)) return false;
  const weekday = new Date(`${day}T12:00:00Z`).getUTCDay();
  return f.open_weekdays.includes(weekday);
}

/** Reviews block: only from 3 visible reviews (the server already enforces it). */
export function reviewsToShow(f: PublicFollowups | null): PublicFollowups['reviews'] {
  const r = f?.reviews;
  if (!r || r.count < MIN_VISIBLE_REVIEWS || r.items.length === 0) return null;
  return r;
}

// ── Edge function calls (anonymous visitors) ─────────────────────────────────

const BASE = import.meta.env.VITE_SUPABASE_URL as string | undefined;
const ANON = import.meta.env.VITE_SUPABASE_ANON_KEY as string | undefined;

async function call(fn: string, body: Record<string, unknown>): Promise<{ status: number; data: Record<string, unknown> }> {
  if (!BASE) throw new Error('Not configured');
  const res = await fetch(`${BASE}/functions/v1/${fn}`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', ...(ANON ? { apikey: ANON, Authorization: `Bearer ${ANON}` } : {}) },
    body: JSON.stringify(body),
  });
  let data: Record<string, unknown> = {};
  try { data = await res.json() as Record<string, unknown>; } catch { /* empty body */ }
  return { status: res.status, data };
}

export interface JoinWaitlistInput {
  profileId: string;
  serviceId: string | null;
  name: string;
  email: string;
  dateFrom: string;
  dateTo: string;
  /** Honeypot field, empty for people. */
  website?: string;
}

export async function joinWaitlist(input: JoinWaitlistInput): Promise<{ ok: true } | { ok: false; message: string }> {
  if (isDemoProfileId(input.profileId)) {
    await new Promise((r) => setTimeout(r, 400));
    return { ok: true };
  }
  try {
    const { status, data } = await call('waitlist', {
      action: 'join',
      profile_id: input.profileId,
      service_id: input.serviceId,
      name: input.name,
      email: input.email,
      date_from: input.dateFrom,
      date_to: input.dateTo,
      website: input.website ?? '',
    });
    if (status === 200 && data.ok) return { ok: true };
    return { ok: false, message: typeof data.message === 'string' ? data.message : 'Something went wrong. Please try again.' };
  } catch {
    return { ok: false, message: 'Check your connection and try again.' };
  }
}

export interface WaitlistLinkEntry {
  studio: string;
  slug: string | null;
  service: string | null;
  first_name: string;
  date_from: string;
  date_to: string;
}

export async function getWaitlistEntry(token: string): Promise<WaitlistLinkEntry | 'not_found' | 'error'> {
  try {
    const { status, data } = await call('waitlist', { action: 'get', token });
    if (status === 200 && data.entry) return data.entry as WaitlistLinkEntry;
    return status === 404 ? 'not_found' : 'error';
  } catch {
    return 'error';
  }
}

export async function leaveWaitlist(token: string): Promise<'ok' | 'not_found' | 'error'> {
  try {
    const { status, data } = await call('waitlist', { action: 'leave', token });
    if (status === 200 && data.ok) return 'ok';
    return status === 404 ? 'not_found' : 'error';
  } catch {
    return 'error';
  }
}

export type ReviewState = 'ok' | 'submitted' | 'not_eligible' | 'too_early' | 'expired';

export interface ReviewVisit {
  studio: string;
  slug: string | null;
  logo_url: string | null;
  service: string | null;
  start: string;
  timezone: string;
  client_first_name: string;
  state: ReviewState;
  review: { rating: number; comment: string | null } | null;
}

export type ReviewResult =
  | { kind: 'ok'; visit: ReviewVisit }
  | { kind: 'not_found' }
  | { kind: 'refused'; visit: ReviewVisit | null }
  | { kind: 'error'; message?: string };

function toReviewResult(status: number, data: Record<string, unknown>): ReviewResult {
  if (status === 200 && data.visit) return { kind: 'ok', visit: data.visit as ReviewVisit };
  if (status === 404) return { kind: 'not_found' };
  if (status === 409) return { kind: 'refused', visit: (data.visit as ReviewVisit | undefined) ?? null };
  return { kind: 'error', message: typeof data.message === 'string' ? data.message : undefined };
}

export async function loadReviewVisit(token: string): Promise<ReviewResult> {
  try {
    const { status, data } = await call('review', { token, action: 'get' });
    return toReviewResult(status, data);
  } catch {
    return { kind: 'error' };
  }
}

export async function submitReview(token: string, rating: number, comment: string): Promise<ReviewResult> {
  try {
    const { status, data } = await call('review', { token, action: 'submit', rating, comment });
    return toReviewResult(status, data);
  } catch {
    return { kind: 'error' };
  }
}

export const COMMENT_MAX = 500;

// ── The pro's side (dashboard and app) ───────────────────────────────────────

export interface WaitlistEntry {
  id: string;
  service_id: string | null;
  service_name: string | null;
  client_name: string;
  client_email: string;
  date_from: string;
  date_to: string;
  notify_count: number;
  last_notified_at: string | null;
  created_at: string;
}

export interface ProReview {
  id: string;
  booking_id: string;
  rating: number;
  comment: string | null;
  reviewer_name: string;
  service_name: string | null;
  is_hidden: boolean;
  created_at: string;
}

export interface FollowupsApi {
  listWaitlist(profileId: string): Promise<WaitlistEntry[]>;
  removeWaitlistEntry(id: string): Promise<void>;
  listReviews(profileId: string): Promise<ProReview[]>;
  setReviewHidden(id: string, hidden: boolean): Promise<void>;
}

export const followupsApi: FollowupsApi = {
  async listWaitlist(profileId) {
    if (!supabase || isDemoProfileId(profileId)) return [];
    const { data, error } = await supabase
      .from('waitlist_entries')
      .select('id, service_id, service_name, client_name, client_email, date_from, date_to, notify_count, last_notified_at, created_at')
      .eq('profile_id', profileId)
      .order('date_from', { ascending: true })
      .limit(500);
    if (error) throw error;
    return (data ?? []) as WaitlistEntry[];
  },
  async removeWaitlistEntry(id) {
    if (!supabase) throw new Error('Supabase not initialized');
    const { error } = await supabase.from('waitlist_entries').delete().eq('id', id);
    if (error) throw error;
  },
  async listReviews(profileId) {
    if (!supabase || isDemoProfileId(profileId)) return [];
    const { data, error } = await supabase
      .from('booking_reviews')
      .select('id, booking_id, rating, comment, reviewer_name, service_name, is_hidden, created_at')
      .eq('profile_id', profileId)
      .order('created_at', { ascending: false })
      .limit(500);
    if (error) throw error;
    return (data ?? []) as ProReview[];
  },
  async setReviewHidden(id, hidden) {
    if (!supabase) throw new Error('Supabase not initialized');
    const { error } = await supabase.from('booking_reviews').update({ is_hidden: hidden }).eq('id', id);
    if (error) throw error;
  },
};

export { createDemoFollowupsApi };

/** Entries still waiting (their last wanted day is today or later), soonest first. */
export function activeWaitlist(entries: WaitlistEntry[], today: string): WaitlistEntry[] {
  return entries
    .filter((e) => e.date_to >= today)
    .sort((a, b) => a.date_from.localeCompare(b.date_from) || a.created_at.localeCompare(b.created_at));
}

/** Entries that want this day. */
export function waitlistForDay(entries: WaitlistEntry[], day: string): WaitlistEntry[] {
  return entries.filter((e) => e.date_from <= day && day <= e.date_to);
}

/** "Tue 8 Dec" or "Tue 8 Dec to Fri 11 Dec". */
export function waitlistRangeLabel(from: string, to: string): string {
  const f = (d: string) => new Date(`${d}T12:00:00Z`).toLocaleDateString('en-GB', { weekday: 'short', day: 'numeric', month: 'short', timeZone: 'UTC' });
  return from === to ? f(from) : `${f(from)} to ${f(to)}`;
}

/** Same rule as the server: average of the visible reviews, one decimal, page block from 3. */
export function summarizeReviews(reviews: Array<{ rating: number; is_hidden?: boolean }>): {
  count: number; visibleCount: number; average: number; showOnPage: boolean;
} {
  const visible = reviews.filter((r) => !r.is_hidden && Number.isInteger(r.rating) && r.rating >= 1 && r.rating <= 5);
  const sum = visible.reduce((s, r) => s + r.rating, 0);
  return {
    count: reviews.length,
    visibleCount: visible.length,
    average: visible.length ? Math.round((sum / visible.length) * 10) / 10 : 0,
    showOnPage: visible.length >= MIN_VISIBLE_REVIEWS,
  };
}

/** Booking link from an email: ?service=<id>&date=YYYY-MM-DD. Invalid parts are dropped. */
export function parseBookingLink(search: string, today: string): { serviceId: string | null; date: string | null } {
  const q = new URLSearchParams(search);
  const serviceId = q.get('service');
  const date = q.get('date');
  const t = date && /^\d{4}-\d{2}-\d{2}$/.test(date) ? Date.parse(`${date}T00:00:00Z`) : NaN;
  const validDate = !!date && Number.isFinite(t) && new Date(t).toISOString().slice(0, 10) === date && date >= today;
  return { serviceId: serviceId && serviceId.length <= 64 ? serviceId : null, date: validDate ? date : null };
}
