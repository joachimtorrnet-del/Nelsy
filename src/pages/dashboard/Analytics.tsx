// Website Analytics page. Same figures as the iPhone app's Analytics tab (src/lib/proAnalytics.ts),
// laid out for a computer: the figures in a row, a wide chart with money on the side, then where
// clients come from and what they book side by side. On a phone it stacks into one column.
import { useEffect, useMemo, useState } from 'react';
import type { ReactNode } from 'react';
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid } from 'recharts';
import { ArrowRight, Copy, Check, TrendingDown, TrendingUp, Eye, Wallet, CalendarCheck, Percent } from 'lucide-react';
import { supabase } from '../../lib/supabase';
import { formatMoney } from '../../lib/currency';
import { analyticsSince, changePercent, computeAnalytics } from '../../lib/proAnalytics';
import type { AnalyticsBooking, AnalyticsMetric, AnalyticsPayment, AnalyticsRange, AnalyticsView } from '../../lib/proAnalytics';
import { track } from '../../lib/analytics';

interface Profile {
  id?: string;
  slug?: string | null;
  timezone?: string | null;
  business_currency?: string | null;
}

const PINK = '#F52B8C';
const RANGES: [AnalyticsRange, string][] = [[7, '7 days'], [28, '28 days'], [90, '90 days']];
const SOURCE_COLORS: Record<string, string> = { instagram: '#E1306C', tiktok: '#1A1A1A', direct: PINK, other: '#9CA3AF' };

export interface AnalyticsRows { views: AnalyticsView[]; payments: AnalyticsPayment[]; bookings: AnalyticsBooking[] }
type Rows = AnalyticsRows;

const shortDay = (key: string) => new Date(`${key}T12:00:00Z`).toLocaleDateString('en-US', { month: 'short', day: 'numeric', timeZone: 'UTC' });
const longDay = (key: string) => new Date(`${key}T12:00:00Z`).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric', timeZone: 'UTC' });

/** Fetches the rows of this period and the one before (visits, payments, appointments with their service name). */
async function loadRows(profileId: string, range: AnalyticsRange): Promise<Rows> {
  if (!supabase) return { views: [], payments: [], bookings: [] };
  const since = analyticsSince(range).toISOString();
  const now = new Date().toISOString();
  const [views, payments, bookings, services] = await Promise.all([
    supabase.from('page_views').select('created_at, source').eq('profile_id', profileId).gte('created_at', since).limit(10000),
    supabase.from('booking_payments').select('amount, method, created_at').eq('profile_id', profileId).gte('created_at', since).limit(10000),
    supabase.from('bookings').select('booking_datetime, status, price_total, service_id').eq('profile_id', profileId)
      .gte('booking_datetime', since).lte('booking_datetime', now).limit(10000),
    supabase.from('services').select('id, name').eq('profile_id', profileId),
  ]);
  const names = new Map(((services.data ?? []) as { id: string; name: string }[]).map((s) => [s.id, s.name]));
  return {
    views: (views.data ?? []) as AnalyticsView[],
    payments: (payments.data ?? []) as AnalyticsPayment[],
    bookings: ((bookings.data ?? []) as { booking_datetime: string; status: string; price_total: number | string | null; service_id: string | null }[])
      .map((b) => ({ datetime: b.booking_datetime, status: b.status, price: Number(b.price_total) || 0, serviceName: (b.service_id && names.get(b.service_id)) || 'Booking' })),
  };
}

export default function Analytics({ profile, onNavigate, preview }: {
  profile: Profile | null;
  onNavigate?: (tab: string) => void;
  /** Dev sandbox only (/dev/analytics): rows to show instead of reading the database. */
  preview?: AnalyticsRows;
}) {
  const currency = (profile?.business_currency || 'EUR').toUpperCase();
  const tz = profile?.timezone || Intl.DateTimeFormat().resolvedOptions().timeZone || 'UTC';
  const [range, setRange] = useState<AnalyticsRange>(28);
  const [metric, setMetric] = useState<AnalyticsMetric>('visits');
  const [rows, setRows] = useState<Rows | null>(null);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    if (preview) { setRows(preview); return; }
    if (!profile?.id) { setRows({ views: [], payments: [], bookings: [] }); return; }
    let cancelled = false;
    setRows(null);
    loadRows(profile.id, range)
      .then((r) => { if (!cancelled) setRows(r); })
      .catch(() => { if (!cancelled) setRows({ views: [], payments: [], bookings: [] }); });
    return () => { cancelled = true; };
  }, [profile?.id, range, preview]);

  const a = useMemo(
    () => computeAnalytics({ range, tz, bookings: rows?.bookings ?? [], views: rows?.views ?? [], payments: rows?.payments ?? [] }),
    [rows, range, tz],
  );
  const loading = rows === null;
  const money = (n: number) => formatMoney(n, currency);
  const show = (m: AnalyticsMetric, n: number) => (m === 'collected' ? money(n) : n.toLocaleString('en-US'));
  const conversion = a.totals.visits > 0 ? Math.round((a.totals.bookings / a.totals.visits) * 1000) / 10 : null;
  const prevConversion = a.previous.visits > 0 ? (a.previous.bookings / a.previous.visits) * 100 : 0;
  const nothingYet = !loading && a.totals.visits === 0 && a.totals.collected === 0 && a.totals.bookings === 0;
  const link = `getnelsy.com/${profile?.slug ?? ''}`;

  // 90 days reads better as 13 weekly bars than 90 thin daily ones
  const chart = useMemo(() => {
    const values = a.series[metric];
    if (range !== 90) return a.days.map((d, i) => ({ label: shortDay(d), full: longDay(d), value: values[i] }));
    const out: { label: string; full: string; value: number }[] = [];
    for (let end = a.days.length; end > 0; end -= 7) {
      const start = Math.max(0, end - 7);
      out.unshift({
        label: shortDay(a.days[start]),
        full: `Week of ${longDay(a.days[start])}`,
        value: values.slice(start, end).reduce((n, v) => n + v, 0),
      });
    }
    return out;
  }, [a, metric, range]);

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(`https://${link}`);
      setCopied(true);
      track('link_copied', { source: 'analytics' });
      window.setTimeout(() => setCopied(false), 1800);
    } catch { /* the link stays visible to copy by hand */ }
  };

  const metricCards: { id: AnalyticsMetric; label: string; icon: ReactNode }[] = [
    { id: 'visits', label: 'Page visits', icon: <Eye className="h-4 w-4" /> },
    { id: 'collected', label: 'Money collected', icon: <Wallet className="h-4 w-4" /> },
    { id: 'bookings', label: 'Appointments', icon: <CalendarCheck className="h-4 w-4" /> },
  ];
  const metricTitle = metricCards.find((m) => m.id === metric)!.label;

  return (
    <>
    <div className="lg:hidden">
      <PhoneView a={a} range={range} setRange={setRange} loading={loading} currency={currency} />
    </div>
    <div className="mx-auto hidden max-w-[1400px] px-4 py-6 pb-24 lg:block lg:px-8 lg:py-8">
      {/* Header: title and period on one line on a computer */}
      <div className="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
        <div>
          <h1 className="sr-only">Analytics</h1>
          <p className="text-[15px] font-semibold text-gray-900">Last {range} days</p>
          <p className="mt-0.5 text-sm text-gray-500">{longDay(a.days[0])} to {longDay(a.days[a.days.length - 1])}</p>
        </div>
        <div className="flex w-full rounded-2xl bg-gray-100 p-1 lg:w-auto" role="tablist" aria-label="Period">
          {RANGES.map(([id, label]) => (
            <button key={id} type="button" role="tab" aria-selected={range === id} onClick={() => setRange(id)}
              className={`h-10 flex-1 rounded-xl px-5 text-sm font-semibold transition-colors lg:flex-none ${range === id ? 'bg-white text-gray-900 shadow-sm' : 'text-gray-500 hover:text-gray-800'}`}>
              {label}
            </button>
          ))}
        </div>
      </div>

      {/* The figures: click one to chart it */}
      <div className="mt-6 grid grid-cols-2 gap-3 lg:grid-cols-4 lg:gap-4">
        {metricCards.map((m) => {
          const on = metric === m.id;
          return (
            <button key={m.id} type="button" aria-pressed={on} onClick={() => setMetric(m.id)}
              className={`rounded-2xl border-2 bg-white p-4 text-left transition-colors lg:p-5 ${on ? 'border-[#F52B8C] shadow-[0_8px_24px_-12px_rgba(245,43,140,0.45)]' : 'border-gray-100 hover:border-gray-200'}`}>
              <span className={`flex items-center gap-1.5 text-[13px] font-semibold ${on ? 'text-[#E0167A]' : 'text-gray-500'}`}>{m.icon}{m.label}</span>
              <span className={`mt-2 block truncate text-[26px] font-extrabold leading-tight tracking-tight lg:text-[30px] ${loading ? 'text-gray-300' : 'text-gray-900'}`}>
                {loading ? '…' : show(m.id, a.totals[m.id])}
              </span>
              <Change now={a.totals[m.id]} before={a.previous[m.id]} days={range} />
            </button>
          );
        })}
        <div className="rounded-2xl border-2 border-gray-100 bg-white p-4 lg:p-5">
          <span className="flex items-center gap-1.5 text-[13px] font-semibold text-gray-500"><Percent className="h-4 w-4" />Visits that book</span>
          <span className={`mt-2 block text-[26px] font-extrabold leading-tight tracking-tight lg:text-[30px] ${loading ? 'text-gray-300' : 'text-gray-900'}`}>
            {loading ? '…' : conversion === null ? '–' : `${conversion}%`}
          </span>
          <Change now={conversion ?? 0} before={prevConversion} days={range} />
        </div>
      </div>

      {nothingYet && (
        <section className="mt-6 flex flex-col gap-4 rounded-3xl bg-[#FFF0F7] p-6 lg:flex-row lg:items-center lg:justify-between">
          <div>
            <p className="text-[17px] font-bold text-gray-900">Nothing to show for this period yet</p>
            <p className="mt-1 max-w-xl text-[15px] text-gray-600">Every visit of {link}, every booking and every payment shows up here. Put your link in your Instagram bio to get the first ones.</p>
          </div>
          <button type="button" onClick={() => void copy()}
            className="inline-flex h-11 flex-shrink-0 items-center justify-center gap-2 rounded-full px-6 text-[15px] font-bold text-white transition hover:opacity-90" style={{ backgroundColor: PINK }}>
            {copied ? <><Check className="h-4 w-4" /> Copied</> : <><Copy className="h-4 w-4" /> Copy my link</>}
          </button>
        </section>
      )}

      {/* Chart, with money on the side on a computer */}
      <div className="mt-6 grid gap-6 lg:grid-cols-[minmax(0,1fr)_340px]">
        <section className="rounded-3xl border border-gray-100 bg-white p-5 lg:p-6">
          <div className="flex items-baseline justify-between gap-3">
            <h2 className="text-[17px] font-bold text-gray-900">{metricTitle}</h2>
            <span className="text-sm text-gray-500">{range === 90 ? 'per week' : 'per day'}</span>
          </div>
          <div className={`mt-4 h-[240px] transition-opacity lg:h-[320px] ${loading ? 'opacity-40' : ''}`} aria-busy={loading}>
            {(
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={chart} margin={{ top: 8, right: 4, left: 0, bottom: 0 }}>
                  <CartesianGrid vertical={false} stroke="#F3F4F6" />
                  <XAxis dataKey="label" tick={{ fontSize: 11, fill: '#9CA3AF' }} tickLine={false} axisLine={false}
                    interval="preserveStartEnd" minTickGap={18} />
                  <YAxis tick={{ fontSize: 11, fill: '#9CA3AF' }} tickLine={false} axisLine={false} width={metric === 'collected' ? 64 : 36}
                    allowDecimals={false} tickFormatter={(v) => (metric === 'collected' ? formatMoney(Number(v), currency) : String(v))} />
                  <Tooltip
                    cursor={{ fill: 'rgba(245,43,140,0.06)' }}
                    contentStyle={{ background: '#fff', border: '1px solid #F3F4F6', borderRadius: 12, fontSize: 13, boxShadow: '0 6px 20px rgba(0,0,0,0.08)' }}
                    labelFormatter={(_, p) => (p?.[0]?.payload as { full?: string } | undefined)?.full ?? ''}
                    formatter={(value) => [show(metric, Number(value ?? 0)), metricTitle]}
                  />
                  <Bar dataKey="value" fill={PINK} radius={[6, 6, 0, 0]} maxBarSize={44} isAnimationActive={false} />
                </BarChart>
              </ResponsiveContainer>
            )}
          </div>
        </section>

        <section className="flex flex-col rounded-3xl border border-gray-100 bg-white p-5 lg:p-6">
          <h2 className="text-[17px] font-bold text-gray-900">Money collected</h2>
          <dl className="mt-5 space-y-3 text-[15px]">
            <div className="flex items-baseline justify-between"><dt className="text-gray-500">Paid online</dt><dd className="font-semibold text-gray-900">{money(a.online)}</dd></div>
            <div className="flex items-baseline justify-between"><dt className="text-gray-500">Paid at the studio</dt><dd className="font-semibold text-gray-900">{money(a.studio)}</dd></div>
            <div className="flex items-baseline justify-between border-t border-gray-100 pt-3"><dt className="font-semibold text-gray-900">Total</dt><dd className="text-[20px] font-bold text-gray-900">{money(a.totals.collected)}</dd></div>
          </dl>
          {a.totals.collected > 0 && (
            <div className="mt-4 h-2.5 w-full overflow-hidden rounded-full bg-gray-100" aria-hidden="true">
              <div className="h-full rounded-full" style={{ width: `${Math.round((a.online / a.totals.collected) * 100)}%`, backgroundColor: PINK }} />
            </div>
          )}
          <div className="mt-auto pt-6">
            <button type="button" onClick={() => onNavigate?.('revenue')}
              className="flex h-11 w-full items-center justify-center gap-1.5 rounded-full bg-[#FFF0F7] text-[15px] font-semibold text-[#E0167A] transition hover:bg-[#FCE3EF]">
              Income and payouts <ArrowRight className="h-4 w-4" />
            </button>
          </div>
        </section>
      </div>

      {/* Where they come from, what they book */}
      <div className="mt-6 grid gap-6 lg:grid-cols-2">
        <Panel title="Where do my clients come from?">
          {a.sources.length > 0 ? (
            <Breakdown rows={a.sources.map((s) => ({ label: s.label, count: s.count, color: SOURCE_COLORS[s.id] ?? '#9CA3AF' }))} />
          ) : (
            <Empty>No visits in this period.</Empty>
          )}
        </Panel>
        <Panel title="What do they book?">
          {a.services.length > 0 ? (
            <Breakdown rows={a.services.map((s) => ({ label: s.name, count: s.count, color: PINK }))} />
          ) : (
            <Empty>No appointments in this period.</Empty>
          )}
        </Panel>
      </div>
    </div>
    </>
  );
}

function Change({ now, before, days }: { now: number; before: number; days: number }) {
  const pct = changePercent(now, before);
  if (pct === null) return <span className="mt-1 block h-5 truncate text-[12px] text-gray-400"><span className="hidden lg:inline">vs previous {days} days</span></span>;
  const up = pct > 0;
  const Icon = up ? TrendingUp : TrendingDown;
  return (
    <span className={`mt-1 flex h-5 items-center gap-1 whitespace-nowrap text-[12px] font-semibold ${up ? 'text-emerald-600' : 'text-gray-400'}`}>
      <Icon className="h-3.5 w-3.5 flex-shrink-0" /> {up ? '+' : '−'}{Math.abs(pct)}% <span className="hidden truncate font-normal text-gray-400 lg:inline">vs previous {days} days</span>
    </span>
  );
}

function Panel({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section className="rounded-3xl border border-gray-100 bg-white p-5 lg:p-6">
      <h2 className="mb-5 text-[17px] font-bold text-gray-900">{title}</h2>
      {children}
    </section>
  );
}

function Empty({ children }: { children: ReactNode }) {
  return <p className="rounded-2xl bg-gray-50 px-4 py-6 text-center text-sm text-gray-400">{children}</p>;
}

function Breakdown({ rows }: { rows: { label: string; count: number; color: string }[] }) {
  const total = rows.reduce((n, r) => n + r.count, 0) || 1;
  return (
    <ul className="space-y-4">
      {rows.map((r) => {
        const pct = Math.round((r.count / total) * 100);
        return (
          <li key={r.label}>
            <div className="mb-1.5 flex items-baseline justify-between gap-3">
              <span className="truncate text-[15px] text-gray-700">{r.label}</span>
              <span className="flex-shrink-0 text-[15px] font-semibold text-gray-900">{r.count} <span className="font-normal text-gray-400">· {pct}%</span></span>
            </div>
            <div className="h-2.5 w-full overflow-hidden rounded-full bg-gray-100">
              <div className="h-full rounded-full transition-all duration-500" style={{ width: `${pct}%`, backgroundColor: r.color }} />
            </div>
          </li>
        );
      })}
    </ul>
  );
}

/**
 * Phone layout: the Analytics page as it was before the computer layout (period tabs, dates,
 * three figures with money highlighted, money per day, traffic sources), now fed by the shared
 * figures so it matches the iPhone app.
 */
function PhoneView({ a, range, setRange, loading, currency }: {
  a: ReturnType<typeof computeAnalytics>;
  range: AnalyticsRange;
  setRange: (r: AnalyticsRange) => void;
  loading: boolean;
  currency: string;
}) {
  const growth = changePercent(a.totals.collected, a.previous.collected) ?? 0;
  const chart = a.days.map((d, i) => ({ date: shortDay(d), amount: a.series.collected[i] }));
  const totalViews = a.totals.visits;
  return (
    <div className="bg-white min-h-screen pb-24">
      <div className="px-4 pt-5 space-y-5">
        <h1 className="text-2xl font-bold text-gray-900">Analytics</h1>

        <div className="flex bg-gray-100 p-1 rounded-2xl gap-1">
          {RANGES.map(([value, label]) => (
            <button key={value} onClick={() => setRange(value)}
              className={`flex-1 py-2.5 rounded-xl text-sm font-semibold transition-all ${range === value ? 'bg-[#F52B8C] text-white shadow-sm shadow-[#F52B8C]/30' : 'text-gray-500'}`}>
              {label}
            </button>
          ))}
        </div>

        <div className="flex items-center gap-2">
          <div className="flex-1 py-2.5 px-3 bg-gray-50 rounded-xl text-sm text-gray-600 text-center font-medium">{longDay(a.days[0])}</div>
          <span className="text-gray-400 font-medium">to</span>
          <div className="flex-1 py-2.5 px-3 bg-gray-50 rounded-xl text-sm text-gray-600 text-center font-medium">{longDay(a.days[a.days.length - 1])}</div>
        </div>

        <div className="flex gap-2">
          <div className="flex-1 p-3.5 bg-gray-50 rounded-2xl">
            <p className="text-gray-400 text-xs mb-1.5">Visits</p>
            <p className="text-2xl font-bold text-gray-900">{loading ? '…' : totalViews > 0 ? totalViews : '-'}</p>
          </div>
          <div className="flex-1 p-3.5 border-2 border-[#F52B8C] rounded-2xl">
            <div className="flex items-center gap-1 mb-1.5">
              <p className="text-gray-400 text-xs">Revenue</p>
              {growth !== 0 && (
                <div className={`flex items-center gap-0.5 ${growth > 0 ? 'text-green-600' : 'text-red-500'}`}>
                  {growth > 0 ? <TrendingUp className="w-3 h-3" /> : <TrendingDown className="w-3 h-3" />}
                  <span className="text-xs font-semibold">{Math.abs(growth)}%</span>
                </div>
              )}
            </div>
            <p className="text-2xl font-bold text-gray-900">{loading ? '…' : formatMoney(Math.round(a.totals.collected), currency)}</p>
          </div>
          <div className="flex-1 p-3.5 bg-gray-50 rounded-2xl">
            <p className="text-gray-400 text-xs mb-1.5">Bookings</p>
            <p className="text-2xl font-bold text-gray-900">{loading ? '…' : a.totals.bookings}</p>
          </div>
        </div>

        <div className="bg-gray-50 rounded-2xl p-4">
          <ResponsiveContainer width="100%" height={180}>
            <BarChart data={chart} margin={{ top: 4, right: 4, left: -20, bottom: 0 }}>
              <XAxis dataKey="date" tick={{ fontSize: 9, fill: '#9ca3af' }} tickLine={false} axisLine={false} interval="preserveStartEnd" minTickGap={14} />
              <YAxis tick={{ fontSize: 9, fill: '#9ca3af' }} tickLine={false} axisLine={false} tickFormatter={(v) => formatMoney(Number(v), currency)} />
              <Tooltip
                contentStyle={{ background: '#fff', border: '1px solid #f3f4f6', borderRadius: '10px', fontSize: '11px', boxShadow: '0 4px 12px rgba(0,0,0,0.08)' }}
                formatter={(value) => [formatMoney(Number(value ?? 0), currency), 'Revenue']}
                labelStyle={{ color: '#6b7280' }}
                cursor={{ fill: 'rgba(245,43,140,0.05)' }}
              />
              <Bar dataKey="amount" radius={[4, 4, 0, 0]} maxBarSize={32} fill="#F52B8C" fillOpacity={0.85} isAnimationActive={false} />
            </BarChart>
          </ResponsiveContainer>
        </div>

        <div>
          <h3 className="text-lg font-bold text-gray-900 mb-4">Where do my clients come from?</h3>
          {totalViews === 0 ? (
            <div className="bg-gray-50 rounded-2xl p-6 text-center">
              <p className="text-gray-400 text-sm">No visits recorded for this period.</p>
              <p className="text-gray-400 text-xs mt-1">Share your Nelsy link to start tracking.</p>
            </div>
          ) : (
            <div className="space-y-3">
              {a.sources.map((src) => {
                const pct = Math.round((src.count / totalViews) * 100);
                return (
                  <div key={src.id}>
                    <div className="flex items-center justify-between mb-1.5">
                      <p className="text-sm text-gray-700">{src.label}</p>
                      <p className="text-sm font-semibold text-gray-900">{src.count} <span className="text-gray-400 font-normal">({pct}%)</span></p>
                    </div>
                    <div className="w-full bg-gray-100 rounded-full h-2.5 overflow-hidden">
                      <div className={`h-full rounded-full transition-all duration-500 ${PHONE_SOURCE_COLORS[src.id] ?? 'bg-gray-400'}`} style={{ width: `${pct}%` }} />
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

const PHONE_SOURCE_COLORS: Record<string, string> = {
  instagram: 'bg-gradient-to-r from-purple-500 to-pink-500',
  tiktok: 'bg-black',
  direct: 'bg-[#F52B8C]',
  other: 'bg-gray-400',
};
