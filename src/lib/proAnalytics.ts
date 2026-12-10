// The figures of the Analytics page, for one period, shared by the website (src/pages/dashboard/Analytics.tsx)
// and the iPhone app (src/mobile/hooks/useAnalytics.ts) so both always show the same numbers.
//  - visits: rows of page_views (one per visit of her public page), with their source
//  - collected: payments actually received (booking_payments), online or at the studio
//  - bookings: appointments that took place in the period (cancelled and expired left out)
// The same three figures are counted for the period just before, to show the change.
// Pure: callers fetch the rows. Tests: src/lib/__tests__/proAnalytics.test.ts
import { dayKey } from '../mobile/lib/format';

export type AnalyticsRange = 7 | 28 | 90;
export type AnalyticsMetric = 'visits' | 'collected' | 'bookings';

export interface AnalyticsFigures {
  /** One value per day of the period, oldest first. */
  series: Record<AnalyticsMetric, number[]>;
  /** Day keys ("2026-11-30") matching the series. */
  days: string[];
  totals: Record<AnalyticsMetric, number>;
  previous: Record<AnalyticsMetric, number>;
  sources: { id: string; label: string; count: number }[];
  online: number;
  studio: number;
  services: { name: string; count: number }[];
}

export interface AnalyticsBooking { datetime: string; status: string; serviceName: string; price: number }
export interface AnalyticsView { created_at: string; source: string | null }
export interface AnalyticsPayment { amount: number; method: string | null; created_at: string }

export const SOURCE_LABELS: Record<string, string> = { instagram: 'Instagram', tiktok: 'TikTok', direct: 'Direct link', other: 'Other' };
const COUNTED = new Set(['pending', 'confirmed', 'paid', 'completed', 'no_show']);
const DAY = 86_400_000;

/** The last `range` days in her timezone, oldest first, ending today. */
export function dayKeys(range: number, tz: string, now = Date.now()): string[] {
  const today = dayKey(new Date(now), tz);
  const base = Date.parse(`${today}T12:00:00Z`);
  return Array.from({ length: range }, (_, i) => new Date(base - (range - 1 - i) * DAY).toISOString().slice(0, 10));
}

/** Earliest moment the rows must cover: this period and the one before, plus a day for timezones. */
export function analyticsSince(range: AnalyticsRange, now = Date.now()): Date {
  return new Date(now - (range * 2 + 1) * DAY);
}

const sum = (a: number[]) => a.reduce((n, v) => n + v, 0);

export function computeAnalytics(input: {
  range: AnalyticsRange;
  tz: string;
  bookings: AnalyticsBooking[];
  views: AnalyticsView[];
  payments: AnalyticsPayment[];
  /** Example studio: visits and money are made up, stable from one visit to the next. */
  demo?: boolean;
  now?: number;
}): AnalyticsFigures {
  const { range, tz, demo } = input;
  const now = input.now ?? Date.now();
  const days = dayKeys(range, tz, now);
  const prevDays = new Set(dayKeys(range * 2, tz, now).slice(0, range));
  const index = new Map(days.map((d, i) => [d, i]));
  const series: Record<AnalyticsMetric, number[]> = {
    visits: new Array(range).fill(0) as number[],
    collected: new Array(range).fill(0) as number[],
    bookings: new Array(range).fill(0) as number[],
  };
  const previous: Record<AnalyticsMetric, number> = { visits: 0, collected: 0, bookings: 0 };
  const bySource: Record<string, number> = {};
  const byService: Record<string, number> = {};
  let online = 0;
  let studio = 0;

  for (const b of input.bookings) {
    if (!COUNTED.has(b.status) || +new Date(b.datetime) > now) continue;
    const key = dayKey(b.datetime, tz);
    const i = index.get(key);
    if (i !== undefined) {
      series.bookings[i] += 1;
      byService[b.serviceName] = (byService[b.serviceName] ?? 0) + 1;
    } else if (prevDays.has(key)) previous.bookings += 1;
  }

  if (demo) {
    const wave = (i: number, seed: number) => Math.abs(Math.sin((i + 1) * seed) * 10000) % 1;
    days.forEach((_, i) => { series.visits[i] = 6 + Math.round(wave(i, 12.9898) * 14); });
    // Collected follows the example appointments that were paid, so it agrees with the rest of the demo.
    for (const b of input.bookings) {
      if (b.status !== 'paid' && b.status !== 'completed') continue;
      const i = index.get(dayKey(b.datetime, tz));
      if (i !== undefined && +new Date(b.datetime) <= now) series.collected[i] += b.price;
    }
    previous.visits = Math.round(sum(series.visits) * 0.82);
    previous.collected = Math.round(sum(series.collected) * 0.9);
    const v = sum(series.visits);
    bySource.instagram = Math.round(v * 0.68);
    bySource.tiktok = Math.round(v * 0.17);
    bySource.direct = Math.round(v * 0.11);
    bySource.other = v - bySource.instagram - bySource.tiktok - bySource.direct;
    online = Math.round(sum(series.collected) * 0.6);
    studio = sum(series.collected) - online;
  } else {
    for (const v of input.views) {
      const key = dayKey(v.created_at, tz);
      const i = index.get(key);
      if (i !== undefined) {
        series.visits[i] += 1;
        const s = v.source && v.source in SOURCE_LABELS ? v.source : 'other';
        bySource[s] = (bySource[s] ?? 0) + 1;
      } else if (prevDays.has(key)) previous.visits += 1;
    }
    for (const p of input.payments) {
      const amount = Number(p.amount) || 0;
      const key = dayKey(p.created_at, tz);
      const i = index.get(key);
      if (i !== undefined) {
        series.collected[i] += amount;
        if (p.method === 'stripe') online += amount;
        else studio += amount;
      } else if (prevDays.has(key)) previous.collected += amount;
    }
  }

  return {
    series,
    days,
    totals: { visits: sum(series.visits), collected: sum(series.collected), bookings: sum(series.bookings) },
    previous,
    sources: Object.entries(bySource).filter(([, n]) => n > 0).sort((a, b) => b[1] - a[1]).map(([id, count]) => ({ id, label: SOURCE_LABELS[id] ?? 'Other', count })),
    online,
    studio,
    services: Object.entries(byService).sort((a, b) => b[1] - a[1]).slice(0, 5).map(([name, count]) => ({ name, count })),
  };
}

/** Change against the period before, in whole percent, or null when there is nothing to compare with. */
export function changePercent(now: number, before: number): number | null {
  if (before <= 0 || now === before) return null;
  return Math.round(((now - before) / before) * 100);
}
