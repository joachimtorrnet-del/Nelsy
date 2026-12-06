import { Check } from 'lucide-react';
import { useMoney } from '@/lib/currency';
import { addonDurationLabel, durationText } from '@/lib/addons';
import type { BookingTotals, ServiceAddon } from '@/lib/addons';

const FOCUS_RING = 'focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[color:var(--bk-ink)]';

interface Props {
  serviceName: string;
  addons: ServiceAddon[];
  selectedIds: string[];
  onToggle: (id: string) => void;
  totals: BookingTotals;
}

/** Booking step before the date and time: the client ticks the extras she wants. */
export function ExtrasStep({ serviceName, addons, selectedIds, onToggle, totals }: Props) {
  const money = useMoney();
  return (
    <div data-testid="extras-step">
      <p className="text-sm text-gray-600 mb-4">
        Add extras to your {serviceName}. They change the length of the appointment, so pick them before the time.
      </p>
      <ul className="space-y-2.5" aria-label="Extras">
        {addons.map((a) => {
          const checked = selectedIds.includes(a.id);
          const extraTime = addonDurationLabel(a.duration_minutes);
          return (
            <li key={a.id}>
              <button
                type="button"
                role="checkbox"
                aria-checked={checked}
                onClick={() => onToggle(a.id)}
                className={`w-full flex items-start gap-3 text-left rounded-2xl border p-4 transition-colors ${FOCUS_RING} ${
                  checked ? 'bg-[var(--bk-soft)]' : 'border-gray-200 hover:border-gray-300 bg-white'
                }`}
                style={checked ? { borderColor: 'var(--bk-fill)' } : undefined}
              >
                <span
                  className={`mt-0.5 w-5 h-5 rounded-md flex items-center justify-center flex-shrink-0 border ${checked ? '' : 'border-gray-300 bg-white'}`}
                  style={checked ? { backgroundColor: 'var(--bk-fill)', borderColor: 'var(--bk-fill)', color: 'var(--bk-on-fill)' } : undefined}
                  aria-hidden="true"
                >
                  {checked && <Check className="w-3.5 h-3.5" strokeWidth={3} />}
                </span>
                <span className="flex-1 min-w-0">
                  <span className="block font-semibold text-gray-900 leading-snug">{a.name}</span>
                  {a.description && <span className="block text-[13px] text-gray-500 mt-0.5">{a.description}</span>}
                  {extraTime && <span className="block text-[13px] text-gray-500 mt-0.5">{extraTime}</span>}
                </span>
                <span className="text-sm font-semibold text-gray-900 tabular-nums flex-shrink-0">
                  {a.price > 0 ? `+${money(a.price)}` : 'Free'}
                </span>
              </button>
            </li>
          );
        })}
      </ul>
      <p className="mt-5 text-sm text-gray-600" aria-live="polite" data-testid="extras-total">
        Total <span className="font-semibold text-gray-900 tabular-nums">{money(totals.price)}</span>
        {' · '}
        <span className="font-semibold text-gray-900">{durationText(totals.duration)}</span>
      </p>
    </div>
  );
}
