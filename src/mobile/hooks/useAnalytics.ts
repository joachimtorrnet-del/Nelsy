import { useEffect, useMemo, useState } from 'react';
import { supabase } from '@/lib/supabase';
import { dayKey } from '../lib/format';
import type { ProSnapshot } from '../lib/types';

/**
 * Everything the Analytics tab shows for one period, each figure read as stored:
 *  - visits: rows of page_views (one per visit of her public page), with their source
 *  - collected: payments actually received (booking_payments), online or at the studio
 *  - bookings: appointments that took place in the period (cancelled and expired left out)
 * The same three figures are read for the period just before, to show the change.
 * Read only: nothing here computes or changes a balance.
 */
export type AnalyticsRange = 7 | 28 | 90;
export type AnalyticsMetric = 'visits' | 'collected' | 'bookings';

export interface AnalyticsData {
  loading: boolean;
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

const SOURCE_LABELS: Record<string, string> = { instagram: 'Instagram', tiktok: 'TikTok', direct: 'Direct link', other: 'Other' };
const COUNTED = new Set(['pending', 'confirmed', 'paid', 'completed', 'no_show']);

function dayKeys(range: number, tz: string): string[] {
  const today = dayKey(new Date(), tz);
  const base = Date.parse(`${today}T12:00:00Z`);
  return Array.from({ length: range }, (_, i) => new Date(base - (range - 1 - i) * 86_400_000).toISOString().slice(0, 10));
}

const empty = (range: number): Record<AnalyticsMetric, number[]> => ({
  visits: new Array(range).fill(0) as number[],
  collected: new Array(range).fill(0) as number[],
  bookings: new Array(range).fill(0) as number[],
});
const sum = (a: number[]) => a.reduce((n, v) => n + v, 0);

interface Rows {
  views: { created_at: string; source: string | null }[];
  payments: { amount: number; method: string | null; created_at: string }[];
}

export function useAnalytics(data: ProSnapshot | null, range: AnalyticsRange): AnalyticsData {
  const [rows, setRows] = useState<Rows | null>(null);
  const profileId = data?.profileId;
  const demo = data?.mode === 'demo';
  const tz = data?.timezone ?? 'UTC';
  const stamp = data?.bookings.length ?? 0;

  useEffect(() => {
    if (!profileId || demo) return;
    if (!supabase) { setRows({ views: [], payments: [] }); return; }
    let cancelled = false;
    setRows(null);
    const client = supabase;
    // Two periods back (the current one and the one before it), plus a day of margin for timezones.
    const since = new Date(Date.now() - (range * 2 + 1) * 86_400_000).toISOString();
    (async () => {
      const [views, payments] = await Promise.all([
        client.from('page_views').select('created_at, source').eq('profile_id', profileId).gte('created_at', since).limit(10000),
        client.from('booking_payments').select('amount, method, created_at').eq('profile_id', profileId).gte('created_at', since).limit(10000),
      ]);
      if (cancelled) return;
      setRows({ views: (views.data ?? []) as Rows['views'], payments: (payments.data ?? []) as Rows['payments'] });
    })().catch(() => { if (!cancelled) setRows({ views: [], payments: [] }); });
    return () => { cancelled = true; };
  }, [profileId, demo, range, stamp]);

  return useMemo<AnalyticsData>(() => {
    const days = dayKeys(range, tz);
    const prevDays = new Set(dayKeys(range * 2, tz).slice(0, range));
    const index = new Map(days.map((d, i) => [d, i]));
    const series = empty(range);
    const previous: Record<AnalyticsMetric, number> = { visits: 0, collected: 0, bookings: 0 };
    const bySource: Record<string, number> = {};
    const byService: Record<string, number> = {};
    let online = 0;
    let studio = 0;

    if (!data) return { loading: true, series, days, totals: { visits: 0, collected: 0, bookings: 0 }, previous, sources: [], online, studio, services: [] };

    // Appointments come from the snapshot the app already holds.
    const now = Date.now();
    for (const b of data.bookings) {
      if (!COUNTED.has(b.status) || +new Date(b.datetime) > now) continue;
      const key = dayKey(b.datetime, tz);
      const i = index.get(key);
      if (i !== undefined) {
        series.bookings[i] += 1;
        byService[b.serviceName] = (byService[b.serviceName] ?? 0) + 1;
      } else if (prevDays.has(key)) previous.bookings += 1;
    }

    if (demo) {
      // Example figures of the demo studio (shown under the "Demo mode" strip), stable from one visit to the next.
      const wave = (i: number, seed: number) => Math.abs(Math.sin((i + 1) * seed) * 10000) % 1;
      days.forEach((_, i) => {
        series.visits[i] = 6 + Math.round(wave(i, 12.9898) * 14);
      });
      // Collected follows the example appointments that were paid, so it agrees with the rest of the demo.
      for (const b of data.bookings) {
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
    } else if (rows) {
      for (const v of rows.views) {
        const key = dayKey(v.created_at, tz);
        const i = index.get(key);
        if (i !== undefined) {
          series.visits[i] += 1;
          const s = v.source && v.source in SOURCE_LABELS ? v.source : 'other';
          bySource[s] = (bySource[s] ?? 0) + 1;
        } else if (prevDays.has(key)) previous.visits += 1;
      }
      for (const p of rows.payments) {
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
      loading: !demo && rows === null,
      series,
      days,
      totals: { visits: sum(series.visits), collected: sum(series.collected), bookings: sum(series.bookings) },
      previous,
      sources: Object.entries(bySource).filter(([, n]) => n > 0).sort((a, b) => b[1] - a[1]).map(([id, count]) => ({ id, label: SOURCE_LABELS[id] ?? 'Other', count })),
      online,
      studio,
      services: Object.entries(byService).sort((a, b) => b[1] - a[1]).slice(0, 5).map(([name, count]) => ({ name, count })),
    };
  }, [data, demo, rows, range, tz]);
}
