import { useState } from 'react';
import { Link } from 'react-router-dom';
import { ChevronRight, TrendingDown, TrendingUp } from 'lucide-react';
import { useMoney } from '@/lib/currency';
import { useProData } from '../hooks/useProData';
import { useAnalytics } from '../hooks/useAnalytics';
import type { AnalyticsMetric, AnalyticsRange } from '../hooks/useAnalytics';
import { DemoBanner, ScreenTitle } from '../components/ui';
import { PINK, pageUrl } from '../lib/constants';
import { copyText, haptic } from '../lib/native';

const RANGES: [AnalyticsRange, string][] = [
  [7, '7 days'],
  [28, '28 days'],
  [90, '90 days'],
];

const METRICS: [AnalyticsMetric, string][] = [
  ['visits', 'Visits'],
  ['collected', 'Collected'],
  ['bookings', 'Bookings'],
];

const shortDay = (key: string) => new Date(`${key}T12:00:00Z`).toLocaleDateString('en-US', { month: 'short', day: 'numeric', timeZone: 'UTC' });
const longDay = (key: string) => new Date(`${key}T12:00:00Z`).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric', timeZone: 'UTC' });

/** Change against the period before, or nothing when there is no earlier figure to compare with. */
function Trend({ now, before }: { now: number; before: number }) {
  if (before <= 0 || now === before) return null;
  const pct = Math.round(((now - before) / before) * 100);
  const up = pct > 0;
  const Icon = up ? TrendingUp : TrendingDown;
  return (
    <span className={`inline-flex items-center gap-0.5 text-[11px] font-bold ${up ? 'text-emerald-600' : 'text-gray-400'}`}>
      <Icon size={12} /> {Math.abs(pct)}%
    </span>
  );
}

/** One bar per day, or per week on the 90-day view. */
function Bars({ values, days, format }: { values: number[]; days: string[]; format: (n: number) => string }) {
  const size = values.length > 31 ? 7 : 1;
  const buckets: { value: number; from: string; to: string }[] = [];
  for (let end = values.length; end > 0; end -= size) {
    const start = Math.max(0, end - size);
    buckets.unshift({ value: values.slice(start, end).reduce((n, v) => n + v, 0), from: days[start], to: days[end - 1] });
  }
  const max = Math.max(...buckets.map((b) => b.value), 0);
  const [picked, setPicked] = useState<number | null>(null);
  const shown = picked !== null && picked < buckets.length ? buckets[picked] : null;
  return (
    <div>
      <p className="h-5 text-[13px] font-semibold text-gray-500" aria-live="polite">
        {shown ? `${shown.from === shown.to ? shortDay(shown.from) : `${shortDay(shown.from)} to ${shortDay(shown.to)}`}: ${format(shown.value)}` : max === 0 ? '' : size === 7 ? 'Per week. Tap a bar for its figure.' : 'Tap a bar for its figure.'}
      </p>
      <div className="mt-2 flex h-36 items-end gap-[3px]" role="img" aria-label="Chart of the selected figure over the period">
        {buckets.map((b, i) => (
          <button
            key={b.from}
            type="button"
            onClick={() => setPicked(picked === i ? null : i)}
            aria-label={`${shortDay(b.from)}: ${format(b.value)}`}
            className="flex h-full flex-1 items-end"
          >
            <span
              className="w-full rounded-t-[5px] transition-all duration-300"
              style={{
                height: max > 0 && b.value > 0 ? `${Math.max(4, (b.value / max) * 100)}%` : 3,
                backgroundColor: b.value > 0 ? PINK : '#EEEEEE',
                opacity: picked === null || picked === i ? 1 : 0.35,
              }}
            />
          </button>
        ))}
      </div>
      <div className="mt-1.5 flex justify-between text-[11px] text-gray-400">
        <span>{shortDay(days[0])}</span>
        <span>Today</span>
      </div>
    </div>
  );
}

function Breakdown({ rows }: { rows: { label: string; count: number }[] }) {
  const max = Math.max(...rows.map((r) => r.count), 1);
  return (
    <ul className="space-y-3">
      {rows.map((r) => (
        <li key={r.label}>
          <div className="flex items-baseline justify-between gap-3">
            <span className="min-w-0 truncate text-[14px] font-medium">{r.label}</span>
            <span className="text-[14px] font-bold">{r.count}</span>
          </div>
          <div className="mt-1.5 h-2.5 overflow-hidden rounded-full bg-gray-100">
            <div className="h-full rounded-full" style={{ width: `${Math.max(4, (r.count / max) * 100)}%`, backgroundColor: PINK }} />
          </div>
        </li>
      ))}
    </ul>
  );
}

function Card({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <section className="mx-4 mt-4 rounded-3xl border border-gray-100 bg-white p-4">
      <h2 className="mb-3 text-[17px] font-extrabold">{title}</h2>
      {children}
    </section>
  );
}

/** Visits, money and bookings in one place, for a period she picks. Read only. */
export default function Analytics() {
  const { data } = useProData();
  const money = useMoney();
  const [range, setRange] = useState<AnalyticsRange>(7);
  const [metric, setMetric] = useState<AnalyticsMetric>('visits');
  const [copied, setCopied] = useState(false);
  const a = useAnalytics(data, range);
  if (!data) return null;

  const show = (m: AnalyticsMetric, n: number) => (m === 'collected' ? money(n) : String(n));
  const nothingYet = !a.loading && a.totals.visits === 0 && a.totals.collected === 0 && a.totals.bookings === 0;
  const link = pageUrl(data.slug);
  const copy = async () => {
    if (await copyText(`https://${link}`)) {
      haptic('success');
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1800);
    }
  };

  return (
    <div className="min-h-full bg-[#FAFAFA] pb-28">
      <div className="bg-white pb-4">
        <ScreenTitle>Analytics</ScreenTitle>
        {data.mode === 'demo' && <DemoBanner />}

        {/* Period */}
        <div className="mx-4 flex rounded-2xl bg-gray-100 p-1" role="tablist" aria-label="Period">
          {RANGES.map(([id, label]) => (
            <button
              key={id}
              type="button"
              role="tab"
              aria-selected={range === id}
              onClick={() => { haptic('tap'); setRange(id); }}
              className={`h-11 flex-1 rounded-xl text-[14px] font-bold transition-colors ${range === id ? 'text-white' : 'text-gray-500'}`}
              style={range === id ? { backgroundColor: PINK } : undefined}
            >
              {label}
            </button>
          ))}
        </div>
        <p className="mx-4 mt-2.5 text-[13px] text-gray-400">
          {longDay(a.days[0])} to {longDay(a.days[a.days.length - 1])}
        </p>

        {/* The three figures: tap one to chart it */}
        <div className="mx-4 mt-3 grid grid-cols-3 gap-2">
          {METRICS.map(([id, label]) => (
            <button
              key={id}
              type="button"
              aria-pressed={metric === id}
              onClick={() => { haptic('tap'); setMetric(id); }}
              className={`min-h-[88px] rounded-2xl border-2 px-3 py-2.5 text-left transition-colors ${metric === id ? 'border-[#F52B8C] bg-[#FFF7FB]' : 'border-gray-100 bg-white'}`}
            >
              <span className="block text-[12px] text-gray-500">{label}</span>
              <span className={`mt-0.5 block truncate text-[21px] font-extrabold leading-tight ${a.loading ? 'text-gray-300' : ''}`}>
                {a.loading ? '...' : show(id, a.totals[id])}
              </span>
              <span className="mt-0.5 block h-4">
                <Trend now={a.totals[id]} before={a.previous[id]} />
              </span>
            </button>
          ))}
        </div>

        <div className="mx-4 mt-4">
          <Bars key={`${range}-${metric}`} values={a.series[metric]} days={a.days} format={(n) => show(metric, n)} />
        </div>
      </div>

      {nothingYet && (
        <section className="mx-4 mt-4 rounded-3xl bg-[#FFF0F7] p-4">
          <p className="text-[15px] font-bold">Nothing to show for this period yet</p>
          <p className="mt-1 text-[13px] text-gray-600">Every visit of {link}, every booking and every payment shows up here. Put your link in your bio to get the first ones.</p>
          <button type="button" onClick={copy} className="mt-3 h-11 rounded-full px-4 text-[13px] font-bold text-white" style={{ backgroundColor: PINK }}>
            {copied ? 'Copied' : 'Copy my link'}
          </button>
        </section>
      )}

      {/* Money */}
      <Card title="Money collected">
        <div className="flex items-baseline justify-between">
          <span className="text-[14px] text-gray-500">Paid online</span>
          <span className="text-[15px] font-bold">{money(a.online)}</span>
        </div>
        <div className="mt-2 flex items-baseline justify-between">
          <span className="text-[14px] text-gray-500">Paid at the studio</span>
          <span className="text-[15px] font-bold">{money(a.studio)}</span>
        </div>
        <div className="mt-3 flex items-baseline justify-between border-t border-gray-100 pt-3">
          <span className="text-[14px] font-bold">Total</span>
          <span className="text-[17px] font-extrabold">{money(a.totals.collected)}</span>
        </div>
        <Link to="/income" state={{ from: '/analytics', fromLabel: 'Analytics' }} className="mt-3 flex h-11 items-center justify-center gap-0.5 rounded-full border-2 border-gray-100 text-[14px] font-bold" style={{ color: PINK }}>
          Income and payouts <ChevronRight size={16} />
        </Link>
      </Card>

      <Card title="Where do my clients come from?">
        {a.sources.length > 0 ? <Breakdown rows={a.sources} /> : <p className="text-[14px] text-gray-500">No visits in this period.</p>}
      </Card>

      <Card title="What do they book?">
        {a.services.length > 0 ? (
          <Breakdown rows={a.services.map((s) => ({ label: s.name, count: s.count }))} />
        ) : (
          <p className="text-[14px] text-gray-500">No appointments in this period.</p>
        )}
      </Card>
    </div>
  );
}
