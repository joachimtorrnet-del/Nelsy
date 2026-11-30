import { TrendingDown, TrendingUp } from 'lucide-react';

/** Change against the period before, or nothing when there is no earlier figure to compare with. */
export function Trend({ now, before }: { now: number; before: number }) {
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
