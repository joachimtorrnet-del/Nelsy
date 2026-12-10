// Pieces of the website signup that are private to the app's own file (src/mobile/screens/Onboarding.tsx):
// re-created here with the same look, their text coming from the translated copy (src/i18n/signup.ts).
import { useRef, useState } from 'react';
import type { ReactNode } from 'react';
import { Bell, Check, ChevronDown, LockKeyhole, LockKeyholeOpen, Search, Star, X } from 'lucide-react';
import { FAINT, FIELD, INVALID, MUTED, PillInput, TINT } from '@/mobile/components/onboardingUi';
import { COUNTRY_CODES, PASSWORD_RULES, defaultDialCode } from '@/mobile/lib/countries';
import { INK, PINK } from '@/mobile/lib/constants';
import { TRIAL_DAYS } from '@/lib/plans';
import type { BillingInterval } from '@/lib/plans';
import type { SignupCopy } from '@/i18n/signup';

export type SlugState = 'idle' | 'checking' | 'free' | 'taken' | 'reserved';

export function ErrorBox({ children }: { children: ReactNode }) {
  if (!children) return null;
  return (
    <p role="alert" data-signup-error className="mt-4 rounded-2xl bg-[#FDECEC] px-4 py-2.5 text-center text-[13px] font-medium text-[#B42318]">
      {children}
    </p>
  );
}

export function TextLink({ children, onClick, icon, disabled }: { children: ReactNode; onClick: () => void; icon?: ReactNode; disabled?: boolean }) {
  return (
    <button
      type="button"
      onClick={onClick}
      disabled={disabled}
      className="mx-auto mt-[8px] flex h-11 items-center gap-1.5 px-4 text-[17px] font-semibold disabled:opacity-50"
      style={{ color: MUTED }}
    >
      {icon}
      {children}
    </button>
  );
}

export function SlugHint({ slug, state, t }: { slug: string; state: SlugState; t: SignupCopy['signup'] }) {
  const status =
    state === 'checking' ? { text: t.checking, color: MUTED }
    : state === 'free' ? { text: t.available, color: '#11733F' }
    : state === 'taken' ? { text: t.taken, color: '#B42318' }
    : state === 'reserved' ? { text: t.reserved, color: '#B42318' }
    : null;
  return (
    <p className="mt-1.5 flex items-center justify-between gap-2 px-[18px] text-[12.5px]" style={{ color: MUTED }} aria-live="polite">
      <span className="truncate">
        getnelsy.com/<span className="font-semibold" style={{ color: slug ? INK : MUTED }}>{slug || t.linkPlaceholder}</span>
      </span>
      {status && (
        <span className="flex shrink-0 items-center gap-1 font-semibold" style={{ color: status.color }}>
          {state === 'free' && <Check size={13} strokeWidth={3} aria-hidden="true" />}
          {status.text}
        </span>
      )}
    </p>
  );
}

export function PasswordField({ value, onChange, invalid, t }: { value: string; onChange: (v: string) => void; invalid?: boolean; t: SignupCopy['signup'] }) {
  const [show, setShow] = useState(false);
  const [focused, setFocused] = useState(false);
  return (
    <div>
      <PillInput
        icon={<LockKeyhole size={19} strokeWidth={1.8} />}
        aria-label={t.password}
        placeholder={`${t.password}*`}
        type={show ? 'text' : 'password'}
        autoComplete="new-password"
        maxLength={72}
        aria-invalid={invalid || undefined}
        value={value}
        onFocus={() => setFocused(true)}
        onBlur={() => setFocused(false)}
        onChange={(e) => onChange(e.target.value)}
        right={
          value ? (
            <button
              type="button"
              onClick={() => setShow((s) => !s)}
              aria-label={show ? t.hideAria : t.showAria}
              className="h-11 shrink-0 px-2 text-[13px] font-semibold"
              style={{ color: MUTED }}
            >
              {show ? t.hide : t.show}
            </button>
          ) : null
        }
      />
      {(value || focused) && (
        <ul className="mt-2 flex flex-wrap gap-x-3 gap-y-1 px-[18px]" aria-live="polite">
          {PASSWORD_RULES.map((r, i) => {
            const ok = r.test(value);
            return (
              <li key={r.label} className="flex items-center gap-1 text-[12px]" style={{ color: ok ? '#11733F' : MUTED }}>
                {ok ? <Check size={12} strokeWidth={3} aria-hidden="true" /> : <span className="h-1 w-1 rounded-full" style={{ backgroundColor: FAINT }} />}
                {t.rules[i] ?? r.label}
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}

/** Phone pill with the country picker. Value is "+33 612345678", as in the app. */
export function PhoneField({ value, onChange, country, onCountry, invalid, t }: {
  value: string;
  onChange: (v: string) => void;
  /** Country picked in the list (several countries share a dial code); kept by the page so it survives Back. */
  country: string | null;
  onCountry: (name: string) => void;
  invalid?: boolean;
  t: SignupCopy['details'];
}) {
  const [code, setCode] = useState(() => value.match(/^\+\d+/)?.[0] ?? defaultDialCode());
  const [open, setOpen] = useState(false);
  const trigger = useRef<HTMLButtonElement>(null);
  const [q, setQ] = useState('');
  const digits = value.replace(/^\+\d+\s?/, '');
  const selected =
    COUNTRY_CODES.find((c) => c.code === code && (!country || c.name === country)) ??
    // +1 defaults to the United States rather than the first +1 entry in the list
    (code === '+1' ? COUNTRY_CODES.find((c) => c.name === 'United States') : undefined) ??
    COUNTRY_CODES.find((c) => c.code === code) ??
    COUNTRY_CODES[0];
  const list = COUNTRY_CODES.filter((c) => c.name.toLowerCase().includes(q.toLowerCase()) || c.code.includes(q));
  const close = () => {
    setOpen(false);
    setQ('');
    // Back to where she was, so the keyboard does not start again from the top of the page
    trigger.current?.focus();
  };
  const pick = (c: (typeof COUNTRY_CODES)[number]) => {
    onCountry(c.name);
    setCode(c.code);
    onChange(`${c.code} ${digits}`.trim());
    close();
  };
  return (
    <>
      <div className="flex h-[49px] items-center rounded-full border-2 border-transparent pl-[18px] pr-3 transition focus-within:border-[#F7B6D4]" style={{ backgroundColor: FIELD, ...(invalid ? { borderColor: INVALID } : null) }}>
        <button
          ref={trigger}
          type="button"
          onClick={() => setOpen(true)}
          className="flex h-full shrink-0 items-center gap-[10px] rounded-full"
          aria-haspopup="dialog"
          aria-label={t.countryAria(selected.name, selected.code)}
        >
          <span className="text-[27px] leading-none" aria-hidden="true">{selected.flag}</span>
          <ChevronDown size={15} strokeWidth={1.8} style={{ color: MUTED }} aria-hidden="true" />
          <span className="text-[16px]" style={{ color: INK }}>{selected.code}</span>
        </button>
        <input
          aria-label={t.phone}
          placeholder={t.phoneOptional}
          type="tel"
          inputMode="tel"
          autoComplete="tel-national"
          maxLength={15}
          aria-invalid={invalid || undefined}
          value={digits}
          onChange={(e) => onChange(`${code} ${e.target.value.replace(/\D/g, '')}`.trim())}
          className="ml-2 h-full min-w-0 flex-1 bg-transparent text-[16px] outline-none placeholder:text-[#F19BC3]"
          style={{ color: INK }}
        />
      </div>
      {open && (
        // Full screen on a phone (as in the app), a centered sheet on larger screens
        <div
          className="fixed inset-0 z-50 flex justify-center bg-white sm:items-center sm:bg-black/40"
          onMouseDown={(e) => { if (e.target === e.currentTarget) close(); }}
          onKeyDown={(e) => { if (e.key === 'Escape') close(); }}
        >
          <div role="dialog" aria-modal="true" aria-label={t.search} className="flex h-full w-full max-w-[430px] flex-col bg-white sm:h-[min(620px,80dvh)] sm:overflow-hidden sm:rounded-3xl sm:shadow-2xl">
            <div className="flex items-center gap-2 px-4 py-2 sm:pt-4">
              <div className="flex h-11 flex-1 items-center gap-2 rounded-full px-4" style={{ backgroundColor: FIELD }}>
                <Search size={18} style={{ color: FAINT }} aria-hidden="true" />
                <input
                  autoFocus
                  aria-label={t.search}
                  value={q}
                  onChange={(e) => setQ(e.target.value)}
                  onKeyDown={(e) => {
                    // Enter picks the first match; it must never submit the signup form behind the list
                    if (e.key !== 'Enter') return;
                    e.preventDefault();
                    if (list[0]) pick(list[0]);
                  }}
                  placeholder={t.search}
                  className="min-w-0 flex-1 bg-transparent text-[16px] outline-none placeholder:text-[#F19BC3]"
                />
              </div>
              <button type="button" onClick={close} className="flex h-11 w-11 items-center justify-center" aria-label={t.close}>
                <X size={22} aria-hidden="true" />
              </button>
            </div>
            <div className="flex-1 overflow-y-auto pb-[env(safe-area-inset-bottom)]">
              {list.length === 0 && <p className="py-6 text-center text-[14px]" style={{ color: MUTED }}>{t.noResults}</p>}
              {list.map((c) => (
                <button
                  key={`${c.name}-${c.code}`}
                  type="button"
                  onClick={() => pick(c)}
                  className="flex min-h-[48px] w-full items-center gap-3 px-4 text-left text-[15px] hover:bg-gray-50 active:bg-gray-50"
                  style={{ color: INK }}
                >
                  <span className="text-[20px]" aria-hidden="true">{c.flag}</span>
                  <span className="flex-1 truncate">{c.name}</span>
                  <span className="text-gray-500">{c.code}</span>
                </button>
              ))}
            </div>
          </div>
        </div>
      )}
    </>
  );
}

/** Monthly / Yearly control of the trial screen (in place of the app's plan tabs). */
export function IntervalSwitch({ value, onChange, labels, ariaLabel }: { value: BillingInterval; onChange: (v: BillingInterval) => void; labels: Record<BillingInterval, string>; ariaLabel: string }) {
  return (
    <div className="flex rounded-full p-[4px]" style={{ backgroundColor: TINT }} role="radiogroup" aria-label={ariaLabel}>
      {(['monthly', 'yearly'] as const).map((i) => (
        <button
          key={i}
          type="button"
          role="radio"
          aria-checked={i === value}
          onClick={() => onChange(i)}
          className="h-11 rounded-full px-[26px] text-[15px] font-semibold transition"
          style={i === value ? { backgroundColor: PINK, color: '#FFFFFF' } : { color: PINK }}
        >
          {labels[i]}
        </button>
      ))}
    </div>
  );
}

/** "Today / In 11 days / In 14 days", same drawing as the app's trial screen. */
export function TrialTimeline({ t, chargedPrice }: { t: SignupCopy['trial']; chargedPrice: string }) {
  const [before, bold, after] = t.charged(chargedPrice);
  const steps: { icon: ReactNode; title: string; text: ReactNode }[] = [
    { icon: <LockKeyholeOpen size={17} strokeWidth={2.2} />, title: t.today, text: t.todayText },
    { icon: <Bell size={17} strokeWidth={2.2} />, title: t.inDays(TRIAL_DAYS - 3), text: t.reminderText },
    { icon: <Star size={17} strokeWidth={2.2} />, title: t.inDays(TRIAL_DAYS), text: <>{before}<b style={{ color: INK }}>{bold}</b>{after}</> },
  ];
  return (
    <ol className="relative mx-auto max-w-[390px] pl-[44px] pr-[16px]">
      <span
        aria-hidden="true"
        className="absolute bottom-[-24px] left-[58px] top-[18px] w-[9px]"
        style={{ background: 'linear-gradient(#FBD3E6 0%, #FBD3E6 75%, rgba(251,211,230,0))' }}
      />
      {steps.map((s) => (
        <li key={s.title} className="relative flex gap-[11px] [&:not(:last-child)]:min-h-[113px] [&:not(:last-child)]:pb-[30px]">
          <span className="relative flex h-9 w-9 shrink-0 items-center justify-center rounded-full text-white" style={{ backgroundColor: PINK }} aria-hidden="true">
            {s.icon}
          </span>
          <div className="-mt-[4px]">
            <p className="text-[19px] font-bold" style={{ color: INK }}>{s.title}</p>
            <p className="mt-[4px] text-[16.5px] leading-[1.35]" style={{ color: MUTED }}>{s.text}</p>
          </div>
        </li>
      ))}
    </ol>
  );
}
