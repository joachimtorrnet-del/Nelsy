// Full-screen moment after a successful cash out (website Income page and the app): confetti
// raining down, the amount counting up, a success buzz on the phone, one button back to Income.
import { useEffect, useRef, useState } from 'react';
import { motion, useReducedMotion } from 'framer-motion';
import { Capacitor } from '@capacitor/core';

const COLORS = ['#F52B8C', '#FF8FC1', '#FFC94D', '#7C5CFF', '#34C38F', '#3FA9F5'];

/** Fixed layout (no randomness at render). Each piece falls, sways and spins on its own rhythm. */
const PIECES = Array.from({ length: 72 }, (_, i) => ({
  left: (i * 37 + 11) % 100,
  /** Where it rests when motion is reduced, and its phase in the fall otherwise */
  top: (i * 53 + 7) % 90,
  sway: ((i * 29) % 60) - 30,
  spin: 360 + ((i * 47) % 540),
  color: COLORS[i % COLORS.length],
  shape: i % 4, // 0 and 1: ribbon, 2: dot, 3: square
  duration: 2.6 + ((i * 13) % 20) / 10,
  delay: ((i * 17) % 30) / 10,
}));

const pieceSize = (shape: number) => (shape === 2 ? { width: 11, height: 11, borderRadius: 999 } : shape === 3 ? { width: 12, height: 12, borderRadius: 3 } : { width: 22, height: 9, borderRadius: 999 });

/** Phone only: three success buzzes, in rhythm with the burst. Silent in a browser and on any failure. */
function buzz() {
  if (!Capacitor.isNativePlatform()) return;
  void import('@capacitor/haptics')
    .then(({ Haptics, NotificationType, ImpactStyle }) => {
      void Haptics.notification({ type: NotificationType.Success }).catch(() => undefined);
      window.setTimeout(() => void Haptics.impact({ style: ImpactStyle.Medium }).catch(() => undefined), 350);
      window.setTimeout(() => void Haptics.impact({ style: ImpactStyle.Heavy }).catch(() => undefined), 1200);
    })
    .catch(() => undefined);
}

interface Props {
  /** Amount of the payout, in the unit `format` expects. */
  value: number;
  /** Writes an amount in her currency. */
  format: (value: number) => string;
  onClose: () => void;
}

export default function PayoutCelebration({ value, format, onClose }: Props) {
  const still = useReducedMotion();
  const button = useRef<HTMLButtonElement>(null);
  // The amount counts up from zero and lands on the real figure
  const [shown, setShown] = useState(still ? value : 0);

  useEffect(() => { button.current?.focus(); buzz(); }, []);
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => { if (e.key === 'Escape') onClose(); };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [onClose]);
  useEffect(() => {
    if (still) return;
    const start = performance.now();
    const length = 1200;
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
      aria-label="Payout started"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="fixed inset-0 z-[70] flex flex-col overflow-hidden"
      style={{
        paddingTop: 'env(safe-area-inset-top, 0px)',
        paddingBottom: 'env(safe-area-inset-bottom, 0px)',
        background: 'radial-gradient(120% 70% at 50% 38%, #FFE9F3 0%, #FFFFFF 62%)',
      }}
    >
      <div aria-hidden="true" className="pointer-events-none absolute inset-0 z-0">
        {PIECES.map((p, i) =>
          still ? (
            <span key={i} className="absolute block" style={{ left: `${p.left}%`, top: `${p.top}%`, backgroundColor: p.color, transform: `rotate(${p.spin}deg)`, ...pieceSize(p.shape) }} />
          ) : (
            <motion.span
              key={i}
              className="absolute block"
              style={{ left: `${p.left}%`, top: 0, backgroundColor: p.color, ...pieceSize(p.shape) }}
              initial={{ y: '-8vh', x: 0, rotate: 0, opacity: 0 }}
              animate={{ y: '108vh', x: [0, p.sway, -p.sway / 2, p.sway / 3], rotate: p.spin, opacity: [0, 1, 1, 1] }}
              transition={{ duration: p.duration, delay: p.delay, ease: 'linear', repeat: Infinity, repeatDelay: 0.2 }}
            />
          ),
        )}
      </div>

      <div className="relative z-10 flex flex-1 flex-col items-center px-6 pt-10 text-center">
        <div className="flex items-center gap-2.5">
          <span className="flex h-8 w-8 items-center justify-center rounded-[9px] bg-[#F52B8C] text-[18px] font-extrabold text-white">N</span>
          <span className="text-[24px] font-extrabold tracking-tight text-[#1A1A1A]">Nelsy</span>
        </div>

        <motion.p
          aria-hidden="true"
          className="mt-12 text-[92px] leading-none"
          initial={still ? false : { scale: 0, rotate: -30 }}
          animate={still ? undefined : { scale: [0, 1.35, 0.92, 1.08, 1], rotate: [-30, 12, -6, 3, 0] }}
          transition={{ duration: 0.9, times: [0, 0.45, 0.65, 0.85, 1] }}
        >
          🎉
        </motion.p>

        <motion.h2
          className="mt-7 text-[25px] font-extrabold leading-snug text-[#1A1A1A]"
          initial={still ? false : { opacity: 0, y: 14 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.25, duration: 0.4 }}
        >
          Congrats!
          <br />
          You just got paid
        </motion.h2>

        <motion.p
          aria-live="polite"
          className="mt-4 text-[64px] font-black leading-none tracking-tight text-[#1A1A1A] tabular-nums sm:text-[76px]"
          initial={still ? false : { scale: 0.6, opacity: 0 }}
          animate={still ? undefined : { scale: [0.6, 1.12, 1], opacity: 1 }}
          transition={{ delay: 0.35, duration: 0.7, times: [0, 0.7, 1] }}
        >
          {format(shown)}
        </motion.p>

        <motion.p
          className="mt-5 max-w-[300px] text-[15px] leading-relaxed text-gray-500"
          initial={still ? false : { opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 1.2, duration: 0.4 }}
        >
          Your money is on its way. It should reach your bank within 1 to 4 business days.
        </motion.p>
      </div>

      <div className="relative z-10 mx-auto w-full max-w-md px-5 pb-6">
        <motion.button
          ref={button}
          type="button"
          onClick={onClose}
          className="h-[60px] w-full rounded-2xl bg-[#F52B8C] text-[18px] font-extrabold text-white shadow-[0_14px_30px_-10px_rgba(245,43,140,0.7)] hover:bg-[#E0167A]"
          initial={still ? false : { y: 40, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          transition={{ delay: 0.9, type: 'spring', stiffness: 260, damping: 18 }}
          whileTap={{ scale: 0.96 }}
        >
          Let's go!
        </motion.button>
      </div>
    </motion.div>
  );
}
