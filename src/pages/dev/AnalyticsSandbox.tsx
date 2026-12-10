// ─────────────────────────────────────────────────────────────────────────────
// DEV-ONLY sandbox for the website Analytics page. Routed only when import.meta.env.DEV
// (see App.tsx), so it never ships to production.
//
//   /dev/analytics            Analytics tab with 6 months of example rows
//   /dev/analytics?empty=1    same, for a pro with nothing yet
// ─────────────────────────────────────────────────────────────────────────────
import { useMemo, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import DashboardLayout from '@/components/dashboard/DashboardLayout';
import Analytics from '@/pages/dashboard/Analytics';
import type { AnalyticsRows } from '@/pages/dashboard/Analytics';

const SERVICES: [string, number][] = [['Gel-X full set', 65], ['Builder gel fill', 45], ['Gel manicure', 35], ['Nail art (per nail)', 10], ['Soak off', 15]];
const SOURCES = ['instagram', 'instagram', 'instagram', 'instagram', 'tiktok', 'direct', 'other'];

/** Stable example rows: the same chart on every reload. */
function exampleRows(): AnalyticsRows {
  const rows: AnalyticsRows = { views: [], payments: [], bookings: [] };
  const wave = (i: number, seed: number) => Math.abs(Math.sin((i + 1) * seed) * 10000) % 1;
  const now = Date.now();
  for (let d = 0; d < 190; d++) {
    const day = now - d * 86_400_000;
    const growth = 1 + (190 - d) / 190;
    const visits = Math.round((4 + wave(d, 12.9898) * 14) * growth);
    for (let v = 0; v < visits; v++) {
      rows.views.push({ created_at: new Date(day - v * 600_000).toISOString(), source: SOURCES[Math.floor(wave(d * 31 + v, 7.31) * SOURCES.length)] });
    }
    const appts = Math.round(wave(d, 3.71) * 3 * growth);
    for (let b = 0; b < appts; b++) {
      const [name, price] = SERVICES[Math.floor(wave(d * 17 + b, 5.17) * SERVICES.length)];
      const at = new Date(day - (b + 1) * 3_600_000).toISOString();
      rows.bookings.push({ datetime: at, status: 'completed', serviceName: name, price });
      rows.payments.push({ created_at: at, amount: price, method: wave(d + b, 9.1) > 0.45 ? 'stripe' : 'cash' });
    }
  }
  return rows;
}

export function AnalyticsSandbox() {
  const [params] = useSearchParams();
  const empty = params.get('empty') === '1';
  const preview = useMemo<AnalyticsRows>(() => (empty ? { views: [], payments: [], bookings: [] } : exampleRows()), [empty]);
  const [tab, setTab] = useState('analytics');
  const profile = { id: 'demo', full_name: 'Maya Laurent', slug: 'studio-maya', subscription_status: 'active', plan: 'independent_monthly', business_currency: 'usd' };
  return (
    <DashboardLayout profile={profile} activeTab={tab} setActiveTab={setTab}>
      {tab === 'analytics' ? (
        <Analytics profile={profile} preview={preview} onNavigate={setTab} />
      ) : (
        <p className="p-8 text-sm text-gray-500">Sandbox: only the Analytics tab is wired.</p>
      )}
    </DashboardLayout>
  );
}
