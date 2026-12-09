// Full-screen moment after a successful cash out (website Income page and the app).
// Clean and rewarding: a pink ring draws itself, the check lands with a pulse, a burst of dots,
// sparks and confetti leaves the badge (the confetti then drifts down), the amount counts up and settles. One success buzz on the phone,
// in time with the check.
import { useEffect, useRef, useState } from 'react';
import { motion, useReducedMotion } from 'framer-motion';
import { Capacitor } from '@capacitor/core';

const PINK = '#F52B8C';
const BURST_COLORS = ['#F52B8C', '#FFC94D', '#B794F6', '#FF8FC1'];
/** When the check finishes: the pulse, the burst, the shock ring and the buzz all start here (s). */
const HIT = 0.95;

/** Phone only: one clean success buzz when the check lands. Silent in a browser and on any failure. */
function buzz() {
  if (!Capacitor.isNativePlatform()) return;
  window.setTimeout(() => {
    void import('@capacitor/haptics')
      .then(({ Haptics, NotificationType }) => Haptics.notification({ type: NotificationType.Success }))
      .catch(() => undefined);
  }, HIT * 1000);
}

// Keyframes for the badge. Plain CSS: SVG stroke drawing and the burst are simpler here than in motion.
const CSS = `
.pc-play .pc-ring { stroke-dasharray: 302; stroke-dashoffset: 302; animation: pc-draw .75s .1s cubic-bezier(.65,0,.25,1) forwards; }
.pc-play .pc-tick { stroke-dasharray: 64; stroke-dashoffset: 64; animation: pc-draw .32s .7s cubic-bezier(.3,0,.2,1) forwards; }
@keyframes pc-draw { to { stroke-dashoffset: 0; } }
.pc-play .pc-pulse { transform-origin: 54px 54px; animation: pc-pulse .45s ${HIT}s cubic-bezier(.2,1.6,.4,1); }
@keyframes pc-pulse { 0% { transform: scale(1); } 45% { transform: scale(1.12); } 100% { transform: scale(1); } }
.pc-halo { opacity: 0; }
.pc-play .pc-halo { animation: pc-bloom 1.8s .9s ease-out forwards; }
.pc-still .pc-halo { opacity: .6; }
@keyframes pc-bloom { 0% { opacity: 0; transform: scale(.5); } 35% { opacity: 1; transform: scale(1.15); } 100% { opacity: .6; transform: scale(1); } }
.pc-shock { opacity: 0; }
.pc-play .pc-shock { animation: pc-shock .7s ${HIT}s ease-out; }
@keyframes pc-shock { 0% { opacity: .9; transform: scale(1); } 100% { opacity: 0; transform: scale(2.1); border-width: 1px; } }
.pc-burst i { position: absolute; left: 0; top: 0; border-radius: 99px; opacity: 0; }
.pc-play .pc-burst i { animation: pc-fly var(--t) var(--d) cubic-bezier(.08,.75,.25,1) forwards; }
.pc-confetti i { position: absolute; left: 0; top: 0; opacity: 0; }
.pc-play .pc-confetti i { animation: pc-pop .45s var(--d) cubic-bezier(.1,.8,.3,1) forwards, pc-fall var(--t) calc(var(--d) + .45s) cubic-bezier(.4,0,.8,.6) forwards; }
@keyframes pc-pop { 0% { opacity: 1; transform: translate(0,0) rotate(0) scale(.4); } 100% { opacity: 1; transform: translate(var(--x), var(--y)) rotate(calc(var(--s) * .3)) scale(1); } }
@keyframes pc-fall { 0% { opacity: 1; transform: translate(var(--x), var(--y)) rotate(calc(var(--s) * .3)) scale(1); } 75% { opacity: 1; } 100% { opacity: 0; transform: translate(calc(var(--x) * 1.15), calc(var(--y) + var(--f))) rotate(var(--s)) scale(1); } }
@keyframes pc-fly { 0% { opacity: 1; transform: rotate(var(--a)) translateY(-46px) scale(1); } 70% { opacity: 1; } 100% { opacity: 0; transform: rotate(var(--a)) translateY(calc(-46px - var(--r))) scale(.35); } }
`;

const CONFETTI_COLORS = ['#F52B8C', '#FFC94D', '#B794F6', '#5BD6A0', '#4F8DF7', '#FF9F43', '#FF8FC1'];
/** Fixed pseudo-random in [0, 1): the same confetti on every render. */
const rnd = (i: number, k: number) => {
  const x = Math.sin(i * 12.9898 + k * 78.233) * 43758.5453;
  return x - Math.floor(x);
};
/** Confetti pieces: they shoot out from the badge, then drift down while they spin. */
const CONFETTI = Array.from({ length: 44 }, (_, i) => {
  const a = ((360 / 44) * i + rnd(i, 1) * 14) * (Math.PI / 180);
  const d = 110 + rnd(i, 2) * 150;
  const shape = i % 4;
  return {
    x: Math.sin(a) * d,
    y: -Math.cos(a) * d * 0.85 - 30,
    fall: 120 + rnd(i, 3) * 160,
    spin: (rnd(i, 4) > 0.5 ? 1 : -1) * (360 + rnd(i, 5) * 540),
    delay: HIT + rnd(i, 6) * 0.08,
    time: 1.5 + rnd(i, 7) * 0.7,
    color: CONFETTI_COLORS[i % CONFETTI_COLORS.length],
    w: shape === 0 ? 7 : shape === 1 ? 9 : shape === 2 ? 4 : 7,
    h: shape === 0 ? 11 : shape === 1 ? 9 : shape === 2 ? 15 : 7,
    round: shape === 3,
  };
});

function Confetti() {
  return (
    <span className="pc-confetti pointer-events-none absolute left-1/2 top-1/2 h-0 w-0" aria-hidden="true">
      {CONFETTI.map((c, i) => (
        <i
          key={i}
          style={{
            ['--x' as string]: `${c.x}px`,
            ['--y' as string]: `${c.y}px`,
            ['--f' as string]: `${c.fall}px`,
            ['--s' as string]: `${c.spin}deg`,
            ['--d' as string]: `${c.delay}s`,
            ['--t' as string]: `${c.time}s`,
            width: c.w,
            height: c.h,
            margin: `${-c.h / 2}px ${-c.w / 2}px`,
            background: c.color,
            borderRadius: c.round ? 99 : 2,
          }}
        />
      ))}
    </span>
  );
}

/** Dots and short sparks leaving the badge at two radii, when the check lands. */
function Burst() {
  const n = 10;
  return (
    <span className="pc-burst absolute left-1/2 top-1/2 h-0 w-0" aria-hidden="true">
      {Array.from({ length: n }, (_, i) => {
        const a = (360 / n) * i;
        const c = BURST_COLORS[i % BURST_COLORS.length];
        return [
          <i key={`d${i}`} style={{ ['--a' as string]: `${a}deg`, ['--d' as string]: `${HIT}s`, ['--t' as string]: '.8s', ['--r' as string]: '46px', width: 8, height: 8, margin: -4, background: c }} />,
          <i key={`s${i}`} style={{ ['--a' as string]: `${a + 18}deg`, ['--d' as string]: `${HIT + 0.05}s`, ['--t' as string]: '.7s', ['--r' as string]: '30px', width: 3, height: 12, margin: '-6px -1.5px', background: c }} />,
        ];
      })}
    </span>
  );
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
  // The amount counts up from zero once the ring is drawn, then settles on the real figure
  const [shown, setShown] = useState(still ? value : 0);

  useEffect(() => { button.current?.focus(); if (!still) buzz(); }, [still]);
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => { if (e.key === 'Escape') onClose(); };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [onClose]);
  useEffect(() => {
    if (still) return;
    let frame = 0;
    const startAt = window.setTimeout(() => {
      const start = performance.now();
      const length = 950;
      const tick = (now: number) => {
        const t = Math.min(1, (now - start) / length);
        const eased = 1 - Math.pow(1 - t, 4);
        setShown(t === 1 ? value : value * eased);
        if (t < 1) frame = requestAnimationFrame(tick);
      };
      frame = requestAnimationFrame(tick);
    }, 800);
    return () => { window.clearTimeout(startAt); cancelAnimationFrame(frame); };
  }, [value, still]);

  const appear = (delay: number) => (still ? {} : { initial: { opacity: 0, y: 8 }, animate: { opacity: 1, y: 0 }, transition: { delay, duration: 0.45 } });

  return (
    <motion.div
      role="dialog"
      aria-modal="true"
      aria-label="You just cashed out"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className={`fixed inset-0 z-[70] flex flex-col overflow-hidden bg-white ${still ? 'pc-still' : 'pc-play'}`}
      style={{ paddingTop: 'env(safe-area-inset-top, 0px)', paddingBottom: 'env(safe-area-inset-bottom, 0px)' }}
    >
      <style>{CSS}</style>
      <motion.div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0"
        style={{ background: 'radial-gradient(70% 40% at 50% 30%, #FFE3F0 0%, rgba(255,255,255,0) 70%)' }}
        initial={still ? false : { opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 0.6, duration: 1.2 }}
      />

      <div className="relative z-10 flex flex-1 flex-col items-center px-6 pt-10 text-center">
        <div className="flex items-center gap-2.5">
          <span className="flex h-8 w-8 items-center justify-center rounded-[9px] bg-[#F52B8C] text-[18px] font-extrabold text-white">N</span>
          <span className="text-[24px] font-extrabold tracking-tight text-[#1A1A1A]">Nelsy</span>
        </div>

        <div className="flex flex-1 flex-col items-center justify-center pb-6">
          {/* The badge: halo, shock ring, burst, ring drawn, check drawn, pulse */}
          <div className="relative h-[116px] w-[116px]" aria-hidden="true">
            <span className="pc-halo absolute -inset-10 rounded-full" style={{ background: 'radial-gradient(circle, rgba(245,43,140,.32), rgba(255,201,77,.10) 45%, transparent 68%)' }} />
            <span className="pc-shock absolute inset-0 rounded-full border-[3px]" style={{ borderColor: 'rgba(245,43,140,.45)' }} />
            {!still && <Burst />}
            {!still && <Confetti />}
            <svg viewBox="0 0 108 108" className="relative h-full w-full overflow-visible">
              <defs>
                <linearGradient id="pc-grad" x1="0" y1="0" x2="1" y2="1">
                  <stop offset="0" stopColor="#FF7DBA" />
                  <stop offset="1" stopColor="#E0167A" />
                </linearGradient>
              </defs>
              <g className="pc-pulse">
                <circle cx="54" cy="54" r="48" fill="#FFF1F7" opacity=".9" />
                <circle className="pc-ring" cx="54" cy="54" r="48" fill="none" stroke="url(#pc-grad)" strokeWidth="7" strokeLinecap="round" transform="rotate(-90 54 54)" />
                <path className="pc-tick" d="M34 55l14 14 27-29" fill="none" stroke="url(#pc-grad)" strokeWidth="8" strokeLinecap="round" strokeLinejoin="round" />
              </g>
            </svg>
          </div>

          <motion.h2 className="mt-8 text-[22px] font-extrabold leading-snug text-[#1A1A1A]" {...appear(1.0)}>
            Congrats!
            <br />
            You just cashed out
          </motion.h2>

          <motion.p
            aria-live="polite"
            className="mt-3 text-[56px] font-black leading-none tracking-[-0.045em] text-[#1A1A1A] tabular-nums sm:text-[68px]"
            initial={false}
            animate={still ? undefined : { scale: [1, 1, 1.07, 1] }}
            transition={{ duration: 2.3, times: [0, 0.78, 0.86, 1] }}
          >
            {format(shown)}
          </motion.p>
        </div>
      </div>

      <div className="relative z-10 mx-auto w-full max-w-md px-5 pb-6">
        <motion.button
          ref={button}
          type="button"
          onClick={onClose}
          className="h-[56px] w-full rounded-2xl text-[17px] font-bold text-white shadow-[0_14px_30px_-12px_rgba(245,43,140,0.7)] hover:bg-[#E0167A]"
          style={{ backgroundColor: PINK }}
          initial={still ? false : { y: 30, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          transition={{ delay: 1.2, type: 'spring', stiffness: 260, damping: 20 }}
          whileTap={{ scale: 0.97 }}
        >
          Let's goo 💅
        </motion.button>
      </div>
    </motion.div>
  );
}
