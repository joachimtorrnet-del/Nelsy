import { useEffect, useRef, useState } from 'react';
import type { ReactNode } from 'react';
import { Loader2, WifiOff } from 'lucide-react';
import { PINK } from '../lib/constants';

/** Thin bar shown while the phone has no connection, so a failed save is never a mystery. */
export function OfflineBanner() {
  const [offline, setOffline] = useState(() => typeof navigator !== 'undefined' && navigator.onLine === false);
  useEffect(() => {
    const on = () => setOffline(false);
    const off = () => setOffline(true);
    window.addEventListener('online', on);
    window.addEventListener('offline', off);
    return () => {
      window.removeEventListener('online', on);
      window.removeEventListener('offline', off);
    };
  }, []);
  if (!offline) return null;
  return (
    <div
      role="status"
      className="fixed inset-x-0 top-0 z-[200] flex items-center justify-center gap-2 bg-[#1A1A1A] px-4 pb-2 text-[13px] font-semibold text-white"
      style={{ paddingTop: 'calc(env(safe-area-inset-top, 0px) + 8px)' }}
    >
      <WifiOff size={15} aria-hidden="true" /> No connection. Changes will not save until you are back online.
    </div>
  );
}

const PULL_TRIGGER = 64;
const PULL_MAX = 90;

/**
 * Pull down at the top of a tab to reload its data, and reload when the app comes back to
 * the foreground after a while (a booking may have arrived meanwhile).
 */
export function PullToRefresh({ onRefresh, disabled = false, children }: { onRefresh: () => Promise<void>; /** The agenda loads its own data and has its own gestures. */ disabled?: boolean; children: ReactNode }) {
  const [pull, setPull] = useState(0);
  const [busy, setBusy] = useState(false);
  const startY = useRef<number | null>(null);
  const pullRef = useRef(0);
  const busyRef = useRef(false);
  const lastRefresh = useRef(Date.now());

  const run = async () => {
    if (busyRef.current) return;
    busyRef.current = true;
    setBusy(true);
    try {
      await onRefresh();
    } finally {
      lastRefresh.current = Date.now();
      busyRef.current = false;
      setBusy(false);
      setPull(0);
      pullRef.current = 0;
    }
  };
  const runRef = useRef(run);
  runRef.current = run;

  useEffect(() => {
    const onVisible = () => {
      if (document.visibilityState === 'visible' && Date.now() - lastRefresh.current > 60_000) void runRef.current();
    };
    document.addEventListener('visibilitychange', onVisible);
    return () => document.removeEventListener('visibilitychange', onVisible);
  }, []);

  return (
    <div
      onTouchStart={(e) => {
        // Only a pull that starts at the very top, with no sheet or dialog open, counts.
        const blocked = disabled || window.scrollY > 0 || !!document.querySelector('[role="dialog"], [aria-modal="true"]');
        startY.current = blocked ? null : e.touches[0].clientY;
      }}
      onTouchMove={(e) => {
        if (startY.current == null || busyRef.current) return;
        const dy = e.touches[0].clientY - startY.current;
        const next = dy > 0 && window.scrollY <= 0 ? Math.min(dy * 0.5, PULL_MAX) : 0;
        pullRef.current = next;
        setPull(next);
      }}
      onTouchEnd={() => {
        startY.current = null;
        if (pullRef.current >= PULL_TRIGGER) void run();
        else {
          pullRef.current = 0;
          setPull(0);
        }
      }}
    >
      <div
        aria-hidden={!busy}
        className="flex items-end justify-center overflow-hidden"
        style={{ height: busy ? 44 : pull, transition: pull === 0 || busy ? 'height 0.18s ease-out' : undefined }}
      >
        <Loader2
          size={22}
          className={busy ? 'mb-2.5 animate-spin' : 'mb-2.5'}
          style={{ color: PINK, opacity: busy ? 1 : Math.min(pull / PULL_TRIGGER, 1), transform: busy ? undefined : `rotate(${pull * 4}deg)` }}
          aria-label={busy ? 'Refreshing' : undefined}
        />
      </div>
      {children}
    </div>
  );
}
