import { useId } from 'react';
import { PINK } from '../lib/constants';

/**
 * Money collected over the period as a rising line: each point is the running total, so the
 * curve only goes up and the last point is the figure printed above it. `points` are the
 * amounts per day, oldest first.
 */
export function RevenueChart({ points, labels, format }: { points: number[]; labels: string[]; format?: (n: number) => string }) {
  const id = useId();
  let run = 0;
  const totals = points.map((p) => (run += p));
  const max = Math.max(run, 1);
  const W = 300;
  const H = 110;
  const x = (i: number) => (points.length > 1 ? (i / (points.length - 1)) * W : W);
  const y = (v: number) => H - 4 - (v / max) * (H - 12);
  // Smooth steps: the line eases from one day's total to the next instead of jumping.
  let line = `M0,${y(0)}`;
  totals.forEach((v, i) => {
    const px = i === 0 ? 0 : x(i - 1);
    const py = i === 0 ? y(0) : y(totals[i - 1]);
    const mid = (px + x(i)) / 2;
    line += ` C${mid},${py} ${mid},${y(v)} ${x(i)},${y(v)}`;
  });
  const ticks = format && run > 0 ? [run, run / 2, 0] : null;
  return (
    <div>
      <div className="flex gap-2">
        {ticks && (
          <div className="flex h-[120px] flex-col justify-between py-0.5 text-right text-[10.5px] leading-none text-gray-400">
            {ticks.map((t) => (
              <span key={t}>{format!(Math.round(t))}</span>
            ))}
          </div>
        )}
        <svg viewBox={`0 0 ${W} ${H}`} preserveAspectRatio="none" className="h-[120px] min-w-0 flex-1" role="img" aria-label="Money collected over the period, running total">
          <defs>
            <linearGradient id={id} x1="0" x2="0" y1="0" y2="1">
              <stop offset="0%" stopColor={PINK} stopOpacity="0.28" />
              <stop offset="100%" stopColor={PINK} stopOpacity="0.02" />
            </linearGradient>
          </defs>
          {[0.33, 0.66].map((f) => (
            <line key={f} x1="0" x2={W} y1={H * f} y2={H * f} stroke="#F0F0F2" strokeDasharray="3 4" vectorEffect="non-scaling-stroke" />
          ))}
          <path d={`${line} L${W},${H} L0,${H} Z`} fill={`url(#${id})`} />
          <path d={line} fill="none" stroke={PINK} strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" vectorEffect="non-scaling-stroke" />
        </svg>
      </div>
      <div className="mt-1.5 flex justify-between text-[11px] text-gray-400">
        {labels.map((l) => (
          <span key={l}>{l}</span>
        ))}
      </div>
    </div>
  );
}
