import { useId, useState } from 'react';
import { copyText } from '@/components/tools/toolWords';

const PINK = '#F52B8C';

export const CURRENCY_SYMBOLS = ['$', '£', '€'] as const;
export type CurrencySymbol = (typeof CURRENCY_SYMBOLS)[number];

/** Parses a field value typed by the user ("12.5" or "12,5") into a non-negative number. */
// eslint-disable-next-line react-refresh/only-export-components
export function toNumber(raw: string): number {
  const n = Number(raw.replace(',', '.'));
  return Number.isFinite(n) && n > 0 ? n : 0;
}

/** Number in the visitor's own locale (decimal comma or point, digit grouping). */
// eslint-disable-next-line react-refresh/only-export-components
export function formatNumber(n: number, digits = 2): string {
  const safe = Number.isFinite(n) ? n : 0;
  return safe.toLocaleString(undefined, { minimumFractionDigits: digits, maximumFractionDigits: digits });
}

/** Amount with the chosen currency symbol; whole amounts drop the decimals when `trim` is set. */
// eslint-disable-next-line react-refresh/only-export-components
export function formatMoney(n: number, symbol: string, trim = false): string {
  const safe = Number.isFinite(n) ? n : 0;
  const whole = trim && Math.abs(safe - Math.round(safe)) < 0.005;
  return `${symbol}${formatNumber(safe, whole ? 0 : 2)}`;
}

/** Numeric input with a real <label>, a 44px tap target and free typing (the value stays a string). */
export function AmountField({
  label, value, onChange, prefix, suffix, hint, step = 'any', max,
}: {
  label: string; value: string; onChange: (v: string) => void;
  prefix?: string; suffix?: string; hint?: string; step?: number | 'any'; max?: number;
}) {
  const id = useId();
  const hintId = `${id}-hint`;
  return (
    <div>
      <label htmlFor={id} className="block text-sm font-semibold text-gray-700 mb-1">{label}</label>
      {hint && <p id={hintId} className="text-xs text-gray-500 mb-2">{hint}</p>}
      <div className="flex items-stretch rounded-xl border-2 border-gray-200 focus-within:border-pink-400 overflow-hidden transition-colors min-h-[44px]">
        {prefix && <span className="flex items-center px-3 bg-gray-50 text-gray-500 text-sm font-medium border-r border-gray-200 select-none">{prefix}</span>}
        <input
          id={id}
          type="number"
          inputMode="decimal"
          min={0}
          max={max}
          step={step}
          value={value}
          aria-describedby={hint ? hintId : undefined}
          onChange={(e) => onChange(e.target.value)}
          className="flex-1 px-3 py-2.5 text-base sm:text-sm font-medium text-gray-900 outline-none bg-white min-w-0"
        />
        {suffix && <span className="flex items-center px-3 bg-gray-50 text-gray-500 text-sm font-medium border-l border-gray-200 select-none whitespace-nowrap">{suffix}</span>}
      </div>
    </div>
  );
}

/** Text or date input with a real <label> and a 44px tap target. */
export function LabeledInput({
  label, value, onChange, placeholder, hint, type = 'text', maxLength = 60,
}: {
  label: string; value: string; onChange: (v: string) => void;
  placeholder?: string; hint?: string; type?: 'text' | 'date'; maxLength?: number;
}) {
  const id = useId();
  const hintId = `${id}-hint`;
  return (
    <div>
      <label htmlFor={id} className="block text-sm font-semibold text-gray-700 mb-1">{label}</label>
      {hint && <p id={hintId} className="text-xs text-gray-500 mb-2">{hint}</p>}
      <input
        id={id}
        type={type}
        value={value}
        maxLength={type === 'text' ? maxLength : undefined}
        placeholder={placeholder}
        aria-describedby={hint ? hintId : undefined}
        onChange={(e) => onChange(e.target.value)}
        className="w-full min-h-[44px] rounded-xl border-2 border-gray-200 focus:border-pink-400 px-3 py-2.5 text-base sm:text-sm font-medium text-gray-900 outline-none bg-white transition-colors"
      />
    </div>
  );
}

/** One-of-several choice as large buttons (radio group semantics). */
export function Segmented<T extends string>({
  label, value, onChange, options,
}: {
  label: string; value: T; onChange: (v: T) => void; options: readonly { value: T; label: string }[];
}) {
  return (
    <div>
      <p className="block text-sm font-semibold text-gray-700 mb-2">{label}</p>
      <div className="flex flex-wrap gap-2" role="radiogroup" aria-label={label}>
        {options.map((o) => (
          <button
            key={o.value}
            type="button"
            role="radio"
            aria-checked={value === o.value}
            onClick={() => onChange(o.value)}
            className={`flex-1 min-w-[44px] min-h-[44px] rounded-xl border-2 px-3 py-2 text-sm font-semibold transition-colors ${
              value === o.value ? 'text-white' : 'border-gray-200 bg-white text-gray-600 hover:border-gray-300'
            }`}
            style={value === o.value ? { background: PINK, borderColor: PINK } : undefined}
          >
            {o.label}
          </button>
        ))}
      </div>
    </div>
  );
}

export function CurrencyField({ value, onChange }: { value: CurrencySymbol; onChange: (v: CurrencySymbol) => void }) {
  return <Segmented label="Currency symbol" value={value} onChange={onChange} options={CURRENCY_SYMBOLS.map((s) => ({ value: s, label: s }))} />;
}

/** Large action button: copies `text` when given, otherwise runs `onClick`. */
export function ActionButton({
  label, text, onClick, primary = false,
}: {
  label: string; text?: string; onClick?: () => void; primary?: boolean;
}) {
  const [state, setState] = useState<'idle' | 'copied' | 'failed'>('idle');
  async function handle() {
    if (text === undefined) {
      onClick?.();
      return;
    }
    const ok = await copyText(text);
    setState(ok ? 'copied' : 'failed');
    window.setTimeout(() => setState('idle'), 2000);
  }
  const base = 'inline-flex items-center justify-center min-h-[44px] rounded-xl border-2 px-5 py-2 text-sm font-bold transition-colors';
  const idle = primary ? 'text-white' : 'border-gray-200 bg-white text-gray-700 hover:border-pink-300';
  return (
    <button
      type="button"
      onClick={() => void handle()}
      data-copy={text}
      aria-live="polite"
      className={`${base} ${state === 'copied' ? 'border-green-300 bg-green-50 text-green-700' : idle}`}
      style={primary && state !== 'copied' ? { background: PINK, borderColor: PINK } : undefined}
    >
      {state === 'copied' ? 'Copied' : state === 'failed' ? 'Select the text and copy' : label}
    </button>
  );
}
