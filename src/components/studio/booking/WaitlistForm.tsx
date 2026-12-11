import { useEffect, useRef, useState } from 'react';
import type { FormEvent } from 'react';
import { Check, Loader2, X } from 'lucide-react';
import { addDays } from './availability';
import { FORMAT_24H, formatLongDay } from '@/lib/clientFormat';
import type { ClientFormat } from '@/lib/clientFormat';
import { joinWaitlist } from '@/lib/followups';

const FOCUS_RING = 'focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[color:var(--bk-ink)]';

/** How flexible the client is after the full day she picked. */
const RANGES = [
  { days: 0, label: 'Only this day' },
  { days: 3, label: 'This day or up to 3 days later' },
  { days: 7, label: 'This day or up to a week later' },
  { days: 14, label: 'This day or up to 2 weeks later' },
] as const;

interface Props {
  profileId: string;
  studioName: string;
  service: { id: string; name: string };
  /** The full day the client was looking at ('YYYY-MM-DD', studio time). */
  day: string;
  onClose: () => void;
  /** Date habits of the pro's country ("Monday, December 28"). */
  format?: ClientFormat;
}

/**
 * "Join the waitlist" panel inside the booking sheet, shown on a full working day. When a booking
 * on that day is cancelled, the client gets an email with a link to book. Nothing is held for her:
 * first come, first served.
 */
export function WaitlistForm({ profileId, studioName, service, day, onClose, format = FORMAT_24H }: Props) {
  const longDay = (d: string) => formatLongDay(d, format);
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [rangeDays, setRangeDays] = useState<number>(0);
  const [website, setWebsite] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [done, setDone] = useState(false);
  const firstRef = useRef<HTMLInputElement>(null);
  const doneRef = useRef<HTMLHeadingElement>(null);

  useEffect(() => { firstRef.current?.focus(); }, []);
  useEffect(() => { if (done) doneRef.current?.focus(); }, [done]);

  const dateTo = addDays(day, rangeDays);

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    if (busy) return;
    if (name.trim().length < 2) { setError('Enter your name.'); return; }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) { setError('Enter a valid email address.'); return; }
    setBusy(true);
    setError(null);
    const res = await joinWaitlist({
      profileId, serviceId: service.id, name: name.trim(), email: email.trim(), dateFrom: day, dateTo, website,
    });
    setBusy(false);
    if (res.ok) setDone(true);
    else setError(res.message);
  };

  const input = `w-full h-[52px] px-4 rounded-xl border border-gray-300 bg-white text-gray-900 placeholder-gray-400 text-base outline-none transition-colors focus:border-[color:var(--bk-ink)] focus:ring-2 focus:ring-[color:var(--bk-soft)]`;

  return (
    <div className="absolute inset-0 z-10 flex items-end md:items-center justify-center bg-black/40 md:p-4">
      <div
        data-waitlist-panel
        role="dialog"
        aria-modal="true"
        aria-labelledby="bk-waitlist-title"
        className="w-full md:max-w-md max-h-full overflow-y-auto rounded-t-3xl md:rounded-3xl bg-white px-5 pt-5 pb-[max(20px,env(safe-area-inset-bottom))] md:p-7 shadow-2xl"
      >
        {done ? (
          <div className="text-center py-2">
            <div className="w-14 h-14 rounded-full flex items-center justify-center mx-auto mb-4" style={{ backgroundColor: 'var(--bk-fill)', color: 'var(--bk-on-fill)' }}>
              <Check className="w-7 h-7" strokeWidth={2.5} aria-hidden="true" />
            </div>
            <h3 ref={doneRef} tabIndex={-1} id="bk-waitlist-title" className="text-lg font-bold text-gray-900 outline-none">You are on the waitlist</h3>
            <p className="mt-2 text-sm text-gray-600 leading-relaxed">
              If a spot opens for {service.name} {rangeDays === 0 ? `on ${longDay(day)}` : `between ${longDay(day)} and ${longDay(dateTo)}`},
              we will email you at <span className="font-semibold text-gray-900 break-all">{email.trim()}</span>.
            </p>
            <p className="mt-2 text-sm text-gray-600">The spot is not held: whoever books first gets it.</p>
            <button
              type="button"
              onClick={onClose}
              className={`mt-6 w-full h-12 rounded-2xl font-bold ${FOCUS_RING}`}
              style={{ backgroundColor: 'var(--bk-fill)', color: 'var(--bk-on-fill)' }}
            >
              Done
            </button>
          </div>
        ) : (
          <form onSubmit={submit} noValidate>
            <div className="flex items-start justify-between gap-3">
              <div className="min-w-0">
                <h3 id="bk-waitlist-title" className="text-lg font-bold text-gray-900">Join the waitlist</h3>
                <p className="mt-1 text-sm text-gray-600">
                  {studioName} is fully booked on {longDay(day)}. We will email you if a spot opens.
                </p>
              </div>
              <button
                type="button"
                onClick={onClose}
                aria-label="Close the waitlist"
                className={`-mr-2 -mt-1 w-11 h-11 flex-shrink-0 flex items-center justify-center rounded-full text-gray-600 hover:bg-gray-100 ${FOCUS_RING}`}
              >
                <X className="w-5 h-5" aria-hidden="true" />
              </button>
            </div>

            <div className="mt-4 rounded-2xl bg-gray-50 px-4 py-3 text-sm">
              <span className="text-gray-500">Service</span>
              <span className="float-right font-semibold text-gray-900 text-right">{service.name}</span>
            </div>

            <div className="mt-4 space-y-4">
              <div>
                <label htmlFor="wl-range" className="block text-sm font-semibold text-gray-900 mb-1.5">Which days work for you?</label>
                <select
                  id="wl-range"
                  value={rangeDays}
                  onChange={(e) => setRangeDays(Number(e.target.value))}
                  className={`${input} appearance-none`}
                >
                  {RANGES.map((r) => <option key={r.days} value={r.days}>{r.label}</option>)}
                </select>
              </div>
              <div>
                <label htmlFor="wl-name" className="block text-sm font-semibold text-gray-900 mb-1.5">Full name</label>
                <input ref={firstRef} id="wl-name" type="text" autoComplete="name" placeholder="Your name" value={name} onChange={(e) => setName(e.target.value)} maxLength={100} className={input} />
              </div>
              <div>
                <label htmlFor="wl-email" className="block text-sm font-semibold text-gray-900 mb-1.5">Email</label>
                <input id="wl-email" type="email" inputMode="email" autoComplete="email" placeholder="you@email.com" value={email} onChange={(e) => setEmail(e.target.value)} maxLength={254} className={input} />
              </div>
              {/* Honeypot: hidden from people and screen readers, bots fill it. */}
              <div aria-hidden="true" style={{ position: 'absolute', left: '-10000px', width: 1, height: 1, overflow: 'hidden' }}>
                <label htmlFor="wl-website">Website</label>
                <input id="wl-website" type="text" tabIndex={-1} autoComplete="off" value={website} onChange={(e) => setWebsite(e.target.value)} />
              </div>
            </div>

            {error && <p role="alert" className="mt-3 text-[13px] text-red-600">{error}</p>}

            <button
              type="submit"
              disabled={busy}
              className={`mt-5 w-full h-[52px] rounded-2xl font-bold text-base flex items-center justify-center gap-2 disabled:opacity-60 ${FOCUS_RING}`}
              style={{ backgroundColor: 'var(--bk-fill)', color: 'var(--bk-on-fill)' }}
            >
              {busy ? <><Loader2 className="w-5 h-5 animate-spin" aria-hidden="true" /> Joining…</> : 'Join the waitlist'}
            </button>
            <p className="mt-3 text-[12px] text-gray-500 text-center">
              We email you at most 3 times, and every email has a link to leave the waitlist.
            </p>
          </form>
        )}
      </div>
    </div>
  );
}
