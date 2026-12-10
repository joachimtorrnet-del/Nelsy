import { useEffect, useMemo, useState } from 'react';
import { supabase } from '@/lib/supabase';
import { analyticsSince, computeAnalytics, dayKeys } from '@/lib/proAnalytics';
import type { AnalyticsFigures, AnalyticsPayment, AnalyticsRange, AnalyticsView } from '@/lib/proAnalytics';
import type { ProSnapshot } from '../lib/types';

/**
 * Everything the Analytics tab shows for one period. The counting lives in src/lib/proAnalytics.ts,
 * shared with the website's Analytics page; this hook only fetches the rows the app does not hold yet.
 * Read only: nothing here computes or changes a balance.
 */
export type { AnalyticsMetric, AnalyticsRange } from '@/lib/proAnalytics';

export interface AnalyticsData extends AnalyticsFigures {
  loading: boolean;
}

interface Rows {
  views: AnalyticsView[];
  payments: AnalyticsPayment[];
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
    const since = analyticsSince(range).toISOString();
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
    if (!data) {
      const empty = computeAnalytics({ range, tz, bookings: [], views: [], payments: [] });
      return { ...empty, days: dayKeys(range, tz), loading: true };
    }
    const figures = computeAnalytics({
      range,
      tz,
      demo,
      bookings: data.bookings.map((b) => ({ datetime: b.datetime, status: b.status, serviceName: b.serviceName, price: b.price })),
      views: rows?.views ?? [],
      payments: rows?.payments ?? [],
    });
    return { ...figures, loading: !demo && rows === null };
  }, [data, demo, rows, range, tz]);
}
