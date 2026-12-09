// Full-screen moment after a successful cash out (website Income page and the app).
// Nelsy's own take: the amount lands with a nail-polish shine sweeping across it, a few soft pink
// sparkles, when the money should reach the bank, and the 0% fee. A success buzz on the phone.
import { useEffect, useRef, useState } from 'react';
import { motion, useReducedMotion } from 'framer-motion';
import { Capacitor } from '@capacitor/core';

const PINK = '#F52B8C';

/** Sparkles around the amount: fixed spots (no randomness at render), each twinkling on its own beat. */
const SPARKLES = [
  { left: '16%', top: '24%', size: 26, delay: 0.2 },
  { left: '78%', top: '20%', size: 18, delay: 0.6 },
  { left: '82%', top: '40%', size: 30, delay: 0.9 },
  { left: '12%', top: '44%', size: 16, delay: 1.2 },
  { left: '48%', top: '16%', size: 14, delay: 0.4 },
];

/** Phone only: a success buzz when the amount lands. Silent in a browser and on any failure. */
function buzz() {
  if (!Capacitor.isNativePlatform()) return;
  void import('@capacitor/haptics')
    .then(({ Haptics, NotificationType, ImpactStyle }) => {
      void Haptics.notification({ type: NotificationType.Success }).catch(() => undefined);
      window.setTimeout(() => void Haptics.impact({ style: ImpactStyle.Light }).catch(() => undefined), 900);
    })
    .catch(() => undefined);
}

/** `n` business days after `from` (Saturdays and Sundays skipped). */
export function addBusinessDays(from: Date, n: number): Date {
  const d = new Date(from);
  let left = n;
  while (left > 0) {
    d.setDate(d.getDate() + 1);
    const day = d.getDay();
    if (day !== 0 && day !== 6) left--;
  }
  return d;
}

const shortDate = (d: Date) => d.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });

function Sparkle({ size }: { size: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill={PINK} aria-hidden="true">
      <path d="M12 0c.8 6.6 5.4 11.2 12 12-6.6.8-11.2 5.4-12 12-.8-6.6-5.4-11.2-12-12C6.6 11.2 11.2 6.6 12 0z" />
    </svg>
  );
}

interface Props {
  /** Amount of the payout, in the unit `format` expects. */
  value: number;
  /** Writes an amount in her currency. */
  format: (value: number) => string;
  onClose: () => void;
  /** When the cash out was made (today by default): the arrival window counts from it. */
  sentAt?: Date;
}

export default function PayoutCelebration({ value, format, onClose, sentAt }: Props) {
  const still = useReducedMotion();
  const button = useRef<HTMLButtonElement>(null);
  // The amount counts up from zero and lands on the real figure
  const [shown, setShown] = useState(still ? value : 0);
  const [from] = useState(() => sentAt ?? new Date());
  const earliest = shortDate(addBusinessDays(from, 1));
  const latest = shortDate(addBusinessDays(from, 4));

  useEffect(() => { button.current?.focus(); buzz(); }, []);
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => { if (e.key === 'Escape') onClose(); };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [onClose]);
  useEffect(() => {
    if (still) return;
    const start = performance.now();
    const length = 1100;
    let frame = 0;
    const tick = (now: number) => {
      const t = Math.min(1, (now - start) / length);
      const eased = 1 - Math.pow(1 - t, 3);
      setShown(t === 1 ? value : Math.round(value * eased));
      if (t < 1) frame = requestAnimationFrame(tick);
    };
    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, [value, still]);

  return (
    <motion.div
      role="dialog"
      aria-modal="true"
      aria-label="Cash out on its way"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="fixed inset-0 z-[70] flex flex-col overflow-hidden"
      style={{
        paddingTop: 'env(safe-area-inset-top, 0px)',
        paddingBottom: 'env(safe-area-inset-bottom, 0px)',
        background: 'radial-gradient(90% 55% at 50% 36%, #FFD3E7 0%, #FFF6FA 70%, #FFFFFF 100%)',
      }}
    >
      <div aria-hidden="true" className="pointer-events-none absolute inset-0 z-0">
        {SPARKLES.map((s, i) => (
          <motion.span
            key={i}
            className="absolute block"
            style={{ left: s.left, top: s.top }}
            initial={still ? false : { scale: 0, opacity: 0, rotate: -20 }}
            animate={still ? undefined : { scale: [0, 1.2, 0.85, 1], opacity: [0, 1, 0.7, 0.9], rotate: 0 }}
            transition={{ delay: s.delay, duration: 1.1, ease: 'easeOut' }}
          >
            <Sparkle size={s.size} />
          </motion.span>
        ))}
      </div>

      <div className="relative z-10 flex flex-1 flex-col items-center px-6 pt-10 text-center">
        <div className="flex items-center gap-2.5">
          <span className="flex h-8 w-8 items-center justify-center rounded-[9px] bg-[#F52B8C] text-[18px] font-extrabold text-white">N</span>
          <span className="text-[24px] font-extrabold tracking-tight text-[#1A1A1A]">Nelsy</span>
        </div>

        <div className="flex flex-1 flex-col items-center justify-center pb-10">
          <motion.p
            className="text-[16px] font-bold uppercase tracking-[0.06em] text-[#E0167A]"
            initial={still ? false : { opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.15, duration: 0.4 }}
          >
            Cashed out
          </motion.p>

          {/* The amount, with a polish shine sweeping across it once it has landed */}
          <div className="relative mt-3 overflow-hidden rounded-xl px-2">
            <motion.p
              aria-live="polite"
              className="text-[64px] font-black leading-none tracking-[-0.045em] text-[#1A1A1A] tabular-nums sm:text-[76px]"
              initial={still ? false : { scale: 0.85, opacity: 0 }}
              animate={still ? undefined : { scale: [0.85, 1.04, 1], opacity: 1 }}
              transition={{ delay: 0.25, duration: 0.6, times: [0, 0.7, 1] }}
            >
              {format(shown)}
            </motion.p>
            {!still && (
              <motion.span
                aria-hidden="true"
                className="pointer-events-none absolute -bottom-5 -top-5 w-12"
                style={{ background: 'linear-gradient(90deg, transparent, rgba(255,255,255,.95), transparent)', skewX: -20 }}
                initial={{ left: '-25%' }}
                animate={{ left: '125%' }}
                transition={{ delay: 1.3, duration: 0.9, ease: 'easeInOut', repeat: 2, repeatDelay: 2.2 }}
              />
            )}
          </div>

          <motion.p
            className="mt-5 max-w-[300px] text-[16px] leading-relaxed text-gray-500"
            initial={still ? false : { opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 1.0, duration: 0.4 }}
          >
            On its way to your bank.
            <br />
            Expect it between <b className="text-[#1A1A1A]">{earliest}</b> and <b className="text-[#1A1A1A]">{latest}</b>.
          </motion.p>

          <motion.div
            className="mt-9 grid w-full max-w-[340px] grid-cols-2 gap-2.5"
            initial={still ? false : { opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 1.25, duration: 0.4 }}
          >
            {[['1 to 4', 'business days'], ['0%', 'Nelsy fee']].map(([big, small]) => (
              <div key={small} className="rounded-[18px] bg-white px-3 py-4 shadow-[0_10px_30px_-12px_rgba(120,20,70,0.25)]">
                <p className="text-[24px] font-extrabold tracking-tight text-[#1A1A1A]">{big}</p>
                <p className="mt-0.5 text-[13px] text-gray-500">{small}</p>
              </div>
            ))}
          </motion.div>
        </div>
      </div>

      <div className="relative z-10 mx-auto w-full max-w-md px-5 pb-6">
        <motion.button
          ref={button}
          type="button"
          onClick={onClose}
          className="h-[56px] w-full rounded-2xl bg-[#F52B8C] text-[17px] font-bold text-white shadow-[0_14px_30px_-12px_rgba(245,43,140,0.6)] hover:bg-[#E0167A]"
          initial={still ? false : { y: 30, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          transition={{ delay: 0.8, type: 'spring', stiffness: 260, damping: 20 }}
          whileTap={{ scale: 0.97 }}
        >
          Back to my income
        </motion.button>
      </div>
    </motion.div>
  );
}
