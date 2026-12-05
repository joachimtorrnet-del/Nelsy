import { useEffect } from 'react';
import type { ReactNode } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { ArrowLeft, Video } from 'lucide-react';
import type { BookingStatus } from '../lib/types';
import { demoLabelHidden } from '../lib/demo';
import { PINK } from '../lib/constants';

const STATUS: Record<BookingStatus, { label: string; bg: string; fg: string }> = {
  pending: { label: 'Pending', bg: '#FFF4DB', fg: '#8A5A00' },
  confirmed: { label: 'Confirmed', bg: '#E5F0FF', fg: '#1F4FB8' },
  paid: { label: 'Paid', bg: '#E3F7EC', fg: '#11733F' },
  completed: { label: 'Completed', bg: '#EEEEEE', fg: '#3D3D3D' },
  no_show: { label: 'No-show', bg: '#FDE7E7', fg: '#B42318' },
  cancelled: { label: 'Cancelled', bg: '#FDE7E7', fg: '#B42318' },
  refunded: { label: 'Refunded', bg: '#F1EAFE', fg: '#5B35B5' },
  expired: { label: 'Expired', bg: '#EEEEEE', fg: '#6B6B6B' },
};

export function StatusChip({ status }: { status: BookingStatus }) {
  const s = STATUS[status] ?? STATUS.pending;
  return (
    <span
      className="inline-flex shrink-0 items-center rounded-full px-2.5 py-1 text-[12px] font-semibold leading-none"
      style={{ backgroundColor: s.bg, color: s.fg }}
    >
      {s.label}
    </span>
  );
}

export function Avatar({ src, name, size = 44 }: { src?: string | null; name: string; size?: number }) {
  const initials = name
    .split(/\s+/)
    .map((w) => w[0])
    .join('')
    .slice(0, 2)
    .toUpperCase();
  return src ? (
    <img src={src} alt="" className="shrink-0 rounded-full object-cover" style={{ width: size, height: size }} />
  ) : (
    <div
      className="flex shrink-0 items-center justify-center rounded-full font-bold text-white"
      style={{ width: size, height: size, backgroundColor: PINK, fontSize: size * 0.38 }}
    >
      {initials}
    </div>
  );
}

/** Persistent label on every screen when showing the example persona. */
export function DemoBanner() {
  if (demoLabelHidden()) return null;
  return (
    <div className="mx-5 mb-4 rounded-2xl bg-[#FFF0F7] px-4 py-2.5 text-center text-[13px] font-medium text-[#B0125E]">
      Demo mode: example studio and example data
    </div>
  );
}

export function Toggle({ checked, onChange, label }: { checked: boolean; onChange: (v: boolean) => void; label: string }) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      aria-label={label}
      onClick={() => onChange(!checked)}
      className="flex h-11 w-14 shrink-0 items-center justify-center"
    >
      <span
        className="relative block h-[30px] w-[50px] rounded-full transition-colors"
        style={{ backgroundColor: checked ? PINK : '#D9D9D9' }}
      >
        <span
          className="absolute top-[3px] h-6 w-6 rounded-full bg-white shadow transition-[left]"
          style={{ left: checked ? 23 : 3 }}
        />
      </span>
    </button>
  );
}

/** Bottom sheet with a dim backdrop. */
export function Sheet({ open, onClose, children, title }: { open: boolean; onClose: () => void; children: ReactNode; title?: string }) {
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && onClose();
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open, onClose]);
  if (!open) return null;
  return (
    <div className="fixed inset-0 z-50 flex flex-col justify-end">
      <button type="button" aria-label="Close" className="m-fade absolute inset-0 bg-black/40" onClick={onClose} />
      <div className="m-sheet relative max-h-[88dvh] overflow-y-auto overscroll-contain rounded-t-[28px] bg-white px-5 pb-safe pt-2">
        <div className="mx-auto mb-3 h-1.5 w-10 rounded-full bg-gray-300" />
        {title && <h3 className="mb-2 px-1 text-[20px] font-bold leading-snug tracking-tight">{title}</h3>}
        <div className="pb-4">{children}</div>
      </div>
    </div>
  );
}

export function SheetAction({ icon, label, onClick, danger }: { icon?: ReactNode; label: string; onClick: () => void; danger?: boolean }) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={`flex min-h-[54px] w-full items-center gap-3.5 rounded-2xl px-2 text-left text-[17px] font-medium active:bg-gray-100 ${
        danger ? 'text-[#B42318]' : 'text-[#1A1A1A]'
      }`}
    >
      {icon}
      {label}
    </button>
  );
}

export function ScreenTitle({ children, right }: { children: ReactNode; right?: ReactNode }) {
  return (
    <div className="m-gutter flex min-h-[60px] items-center justify-between gap-3 pb-1 pt-2">
      <h1 className="m-title min-w-0 truncate">{children}</h1>
      {right}
    </div>
  );
}

/** Back header for pushed screens (Audience, Delete account). */
export function BackHeader({ to, label, title }: { to: string; label: string; title?: string }) {
  const { state } = useLocation();
  const from = (state as { from?: string; fromLabel?: string } | null) ?? null;
  return (
    <div className="m-gutter">
      <Link to={from?.from ?? to} className="-ml-2 mt-2 inline-flex h-11 items-center gap-1.5 px-2 text-[17px] font-medium text-gray-600">
        <ArrowLeft size={20} /> {from?.fromLabel ?? label}
      </Link>
      {title && <h1 className="m-title mt-2">{title}</h1>}
    </div>
  );
}

/** Small "Video call" badge for online sessions (services.location_type = 'online'). */
export function VideoBadge() {
  return (
    <span className="inline-flex shrink-0 items-center gap-1 rounded-full bg-[#EEF2FF] px-2 py-[3px] text-[11px] font-semibold leading-none text-[#3730A3]">
      <Video size={11} strokeWidth={2.5} /> Video call
    </span>
  );
}

export function EmptyState({ icon, title, sub, children }: { icon: ReactNode; title: string; sub?: string; children?: ReactNode }) {
  return (
    <div className="m-card mx-5 mt-2 flex flex-col items-center px-6 py-10 text-center">
      <div className="flex h-14 w-14 items-center justify-center rounded-full bg-[#FFF0F7] text-[#F52B8C]">{icon}</div>
      <p className="m-row-title mt-4">{title}</p>
      {sub && <p className="m-row-sub mt-1">{sub}</p>}
      {children}
    </div>
  );
}

export function Spinner() {
  return (
    <div className="flex h-40 items-center justify-center">
      <span className="h-7 w-7 animate-spin rounded-full border-[3px] border-gray-200" style={{ borderTopColor: PINK }} />
    </div>
  );
}
