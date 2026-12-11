import { useEffect, useMemo, useState } from 'react';
import type { ReactNode } from 'react';
import { useParams } from 'react-router-dom';
import { CalendarDays, CheckCircle2, Loader2, XCircle } from 'lucide-react';
import {
  cancelManagedBooking, dayKeyInZone, loadManageSlots, loadManagedBooking, moveManagedBooking, slotLabel, upcomingDays,
} from '@/lib/manageBooking';
import type { ManagedBooking } from '@/lib/manageBooking';

type Mode = 'view' | 'move' | 'cancel';
type Done = 'moved' | 'cancelled' | null;

const DAYS_AHEAD = 45;

function fmtWhen(iso: string, timeZone: string) {
  const d = new Date(iso);
  return {
    date: d.toLocaleDateString('en-US', { weekday: 'long', day: 'numeric', month: 'long', timeZone }),
    time: d.toLocaleTimeString([], { hour: 'numeric', minute: '2-digit', timeZone }),
  };
}

function dayChip(key: string) {
  const d = new Date(`${key}T12:00:00Z`);
  return {
    weekday: d.toLocaleDateString('en-US', { weekday: 'short', timeZone: 'UTC' }),
    day: d.toLocaleDateString('en-US', { day: 'numeric', timeZone: 'UTC' }),
    month: d.toLocaleDateString('en-US', { month: 'short', timeZone: 'UTC' }),
    long: d.toLocaleDateString('en-US', { weekday: 'long', day: 'numeric', month: 'long', timeZone: 'UTC' }),
  };
}

function zoneCity(timeZone: string) {
  return (timeZone.split('/').pop() ?? timeZone).replace(/_/g, ' ');
}

/**
 * /manage/:token. A client opens the private link from her confirmation email to move or
 * cancel her appointment. Times are shown in the studio's time zone.
 */
export default function ManageBooking() {
  const { token = '' } = useParams<{ token: string }>();
  const [booking, setBooking] = useState<ManagedBooking | null>(null);
  const [state, setState] = useState<'loading' | 'ready' | 'not_found' | 'error'>('loading');
  const [mode, setMode] = useState<Mode>('view');
  const [done, setDone] = useState<Done>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [day, setDay] = useState<string | null>(null);
  const [slots, setSlots] = useState<string[] | null>(null);
  const [time, setTime] = useState<string | null>(null);

  useEffect(() => {
    let alive = true;
    void loadManagedBooking(token).then((res) => {
      if (!alive) return;
      if (res.kind === 'ok') { setBooking(res.booking); setState('ready'); }
      else setState(res.kind === 'not_found' ? 'not_found' : 'error');
    });
    return () => { alive = false; };
  }, [token]);

  const tz = booking?.timezone ?? 'UTC';
  const days = useMemo(() => upcomingDays(new Date(), tz, DAYS_AHEAD), [tz]);
  const deviceZone = Intl.DateTimeFormat().resolvedOptions().timeZone;

  const pickDay = (key: string) => {
    setDay(key);
    setTime(null);
    setSlots(null);
    setError(null);
    void loadManageSlots(token, key).then((list) => {
      setSlots(list);
    });
  };

  const startMove = () => {
    if (!booking) return;
    setMode('move');
    setError(null);
    // Start on the day of the appointment when it is still ahead, else today.
    const current = dayKeyInZone(new Date(booking.start), tz);
    pickDay(days.includes(current) ? current : days[0]);
  };

  const confirmMove = async () => {
    if (!day || !time) return;
    setBusy(true);
    setError(null);
    const res = await moveManagedBooking(token, day, time);
    setBusy(false);
    if (res.kind === 'ok') { setBooking(res.booking); setDone('moved'); setMode('view'); return; }
    if (res.kind === 'slot_taken') {
      setSlots(res.slots);
      setTime(null);
      setError('That time was just taken. Pick another one.');
      return;
    }
    if (res.kind === 'not_allowed' && res.booking) { setBooking(res.booking); setMode('view'); return; }
    setError('Your appointment was not moved. Check your connection and try again.');
  };

  const confirmCancel = async () => {
    setBusy(true);
    setError(null);
    const res = await cancelManagedBooking(token);
    setBusy(false);
    if (res.kind === 'ok') { setBooking(res.booking); setDone('cancelled'); setMode('view'); return; }
    if (res.kind === 'not_allowed' && res.booking) { setBooking(res.booking); setMode('view'); return; }
    setError('Your appointment was not cancelled. Check your connection and try again.');
  };

  const shell = (children: ReactNode) => (
    <div className="min-h-dvh bg-[#fbf8fa] flex items-start sm:items-center justify-center px-4 py-8 font-sans">
      <div className="w-full max-w-[440px] bg-white rounded-3xl border border-gray-100 shadow-[0_12px_40px_rgba(0,0,0,0.06)] p-5 sm:p-8">
        {children}
      </div>
    </div>
  );

  if (state === 'loading') {
    return shell(
      <div className="flex items-center justify-center py-16" role="status" aria-label="Loading your appointment">
        <Loader2 className="h-7 w-7 animate-spin text-[#F52B8C]" />
      </div>,
    );
  }

  if (state !== 'ready' || !booking) {
    return shell(
      <div className="py-6 text-center">
        <XCircle className="mx-auto h-9 w-9 text-gray-300" strokeWidth={1.6} />
        <h1 className="mt-4 text-xl font-bold text-[#1A1A1A]">
          {state === 'not_found' ? 'This link is not valid' : 'We could not load your appointment'}
        </h1>
        <p className="mt-2 text-sm text-gray-600">
          {state === 'not_found'
            ? 'Open the link from your confirmation email again, or contact your beauty pro.'
            : 'Check your connection and reload this page.'}
        </p>
      </div>,
    );
  }

  const when = fmtWhen(booking.start, tz);
  const studioHref = booking.slug ? `/${encodeURIComponent(booking.slug)}` : null;
  const cancelled = booking.status === 'cancelled';
  // Older servers do not send can_move: fall back to the shared rule.
  const canMove = booking.can_move ?? booking.can_change;

  const blockedText: Record<string, string> = {
    too_late: `Changes close ${booking.cutoff_hours} hours before the appointment. To change it now, contact ${booking.studio} directly.`,
    disabled: `To change this appointment, contact ${booking.studio} directly.`,
    past: 'This appointment has already started or passed.',
    not_confirmed: `This appointment cannot be changed here. Contact ${booking.studio} directly.`,
  };

  return shell(
    <>
      {done === 'moved' && (
        <div className="mb-5 flex items-start gap-2.5 rounded-2xl bg-green-50 border border-green-200 px-4 py-3" role="status">
          <CheckCircle2 className="mt-0.5 h-5 w-5 flex-shrink-0 text-green-600" />
          <p className="text-sm text-green-800"><strong>Your appointment is moved.</strong> {booking.studio} has been told and you will get an email.</p>
        </div>
      )}
      {done === 'cancelled' && (
        <div className="mb-5 flex items-start gap-2.5 rounded-2xl bg-gray-50 border border-gray-200 px-4 py-3" role="status">
          <CheckCircle2 className="mt-0.5 h-5 w-5 flex-shrink-0 text-gray-600" />
          <p className="text-sm text-gray-800"><strong>Your appointment is cancelled.</strong> {booking.studio} has been told.</p>
        </div>
      )}

      <p className="text-sm font-semibold text-[#F52B8C]">{booking.studio}</p>
      <h1 className="mt-1 text-2xl font-bold tracking-tight text-[#1A1A1A]">
        {cancelled ? 'Cancelled appointment' : 'Your appointment'}
      </h1>

      <div className={`mt-5 rounded-2xl border border-gray-100 bg-gray-50 p-4 ${cancelled ? 'opacity-60' : ''}`}>
        <p className="text-base font-semibold text-[#1A1A1A]">{booking.service}</p>
        <p className={`mt-1 flex items-center gap-2 text-sm text-gray-700 ${cancelled ? 'line-through' : ''}`}>
          <CalendarDays className="h-4 w-4 flex-shrink-0 text-gray-400" />
          {when.date} at {when.time}
        </p>
        {deviceZone !== tz && (
          <p className="mt-1 pl-6 text-[13px] text-gray-500">{zoneCity(tz)} time</p>
        )}
      </div>

      {mode === 'view' && !cancelled && booking.can_change && (
        <div className="mt-6 space-y-3">
          {canMove ? (
            <button
              type="button"
              onClick={startMove}
              className="flex h-12 w-full items-center justify-center rounded-2xl bg-[#1A1A1A] text-base font-semibold text-white transition hover:opacity-90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1A1A1A] focus-visible:ring-offset-2"
            >
              Move to another time
            </button>
          ) : (
            <p className="rounded-2xl bg-amber-50 border border-amber-200 px-4 py-3 text-sm text-amber-900">
              You have already moved this appointment {booking.max_moves ?? 3} times. To move it again, contact {booking.studio} directly.
            </p>
          )}
          <button
            type="button"
            onClick={() => { setMode('cancel'); setError(null); }}
            className="flex h-12 w-full items-center justify-center rounded-2xl text-base font-semibold text-red-600 transition hover:bg-red-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-red-600"
          >
            Cancel appointment
          </button>
          <p className="text-center text-[13px] text-gray-500">
            You can change it until {booking.cutoff_hours} hours before.
            {canMove && booking.moves_left === 1 && ' You can move it one more time.'}
          </p>
        </div>
      )}

      {mode === 'view' && !cancelled && !booking.can_change && booking.blocked && (
        <p className="mt-5 rounded-2xl bg-amber-50 border border-amber-200 px-4 py-3 text-sm text-amber-900">
          {booking.can_cancel_late && booking.late_cancel_fee
            ? `Changes close ${booking.cutoff_hours} hours before the appointment. You can still cancel, but under the policy you accepted, ${booking.studio} may charge a late cancellation fee of ${booking.late_cancel_fee} to your card.`
            : blockedText[booking.blocked] ?? blockedText.not_confirmed}
        </p>
      )}

      {mode === 'view' && !cancelled && !booking.can_change && booking.can_cancel_late && (
        <button
          type="button"
          onClick={() => { setMode('cancel'); setError(null); }}
          className="mt-3 flex h-12 w-full items-center justify-center rounded-2xl text-base font-semibold text-red-600 transition hover:bg-red-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-red-600"
        >
          Cancel anyway
        </button>
      )}

      {mode === 'view' && (cancelled || !booking.can_change) && studioHref && (
        <a
          href={studioHref}
          className="mt-5 flex h-12 w-full items-center justify-center rounded-2xl border border-gray-200 text-base font-semibold text-[#1A1A1A] transition hover:border-[#1A1A1A]"
        >
          {cancelled ? `Book again with ${booking.studio}` : `Open ${booking.studio}'s page`}
        </a>
      )}

      {mode === 'cancel' && (
        <div className="mt-6">
          <h2 className="text-lg font-bold text-[#1A1A1A]">Cancel this appointment?</h2>
          <p className="mt-1.5 text-sm text-gray-600">
            Your time goes back to {booking.studio}'s calendar.
            {booking.has_deposit && ` Your deposit is not refunded automatically: ${booking.studio} decides.`}
          </p>
          {booking.can_cancel_late && booking.late_cancel_fee && !booking.can_change && (
            <p className="mt-2 rounded-xl bg-amber-50 px-3 py-2.5 text-sm text-amber-900">
              This is a late cancellation: a fee of {booking.late_cancel_fee} may be charged to the card you saved.
            </p>
          )}
          {error && <p className="mt-3 text-sm text-red-600" role="alert">{error}</p>}
          <div className="mt-5 space-y-3">
            <button
              type="button"
              onClick={() => void confirmCancel()}
              disabled={busy}
              className="flex h-12 w-full items-center justify-center gap-2 rounded-2xl bg-red-600 text-base font-semibold text-white transition hover:opacity-90 disabled:opacity-50"
            >
              {busy && <Loader2 className="h-4 w-4 animate-spin" />} Yes, cancel it
            </button>
            <button
              type="button"
              onClick={() => { setMode('view'); setError(null); }}
              disabled={busy}
              className="flex h-12 w-full items-center justify-center rounded-2xl border border-gray-200 text-base font-semibold text-[#1A1A1A] transition hover:border-[#1A1A1A]"
            >
              Keep my appointment
            </button>
          </div>
        </div>
      )}

      {mode === 'move' && (
        <div className="mt-6">
          <h2 className="text-lg font-bold text-[#1A1A1A]">Pick a new time</h2>

          <div className="-mx-5 sm:-mx-8 mt-3 overflow-x-auto px-5 sm:px-8 pb-1" role="listbox" aria-label="Day">
            <div className="flex gap-2">
              {days.map((key) => {
                const chip = dayChip(key);
                const selected = key === day;
                return (
                  <button
                    key={key}
                    type="button"
                    role="option"
                    aria-selected={selected}
                    aria-label={chip.long}
                    onClick={() => pickDay(key)}
                    ref={selected ? (el) => { el?.scrollIntoView({ block: 'nearest', inline: 'center' }); } : undefined}
                    className={`flex h-[68px] w-[54px] flex-shrink-0 flex-col items-center justify-center rounded-2xl border text-center transition ${
                      selected ? 'border-[#1A1A1A] bg-[#1A1A1A] text-white' : 'border-gray-200 bg-white text-[#1A1A1A] hover:border-[#1A1A1A]'
                    }`}
                  >
                    <span className={`text-[11px] font-medium ${selected ? 'text-white/70' : 'text-gray-500'}`}>{chip.weekday}</span>
                    <span className="text-lg font-bold leading-tight">{chip.day}</span>
                    <span className={`text-[11px] ${selected ? 'text-white/70' : 'text-gray-500'}`}>{chip.month}</span>
                  </button>
                );
              })}
            </div>
          </div>

          <div className="mt-4 min-h-[96px]">
            {slots === null && (
              <div className="flex items-center justify-center py-8" role="status" aria-label="Loading times">
                <Loader2 className="h-5 w-5 animate-spin text-gray-400" />
              </div>
            )}
            {slots !== null && slots.length === 0 && (
              <p className="rounded-2xl bg-gray-50 px-4 py-5 text-center text-sm text-gray-600">No free time that day. Try another day.</p>
            )}
            {slots !== null && slots.length > 0 && (
              <div className="grid grid-cols-3 gap-2">
                {slots.map((s) => (
                  <button
                    key={s}
                    type="button"
                    aria-pressed={s === time}
                    onClick={() => { setTime(s); setError(null); }}
                    className={`h-11 rounded-xl border text-sm font-semibold transition ${
                      s === time ? 'border-[#F52B8C] bg-[#F52B8C] text-white' : 'border-gray-200 bg-white text-[#1A1A1A] hover:border-[#F52B8C]'
                    }`}
                  >
                    {slotLabel(s)}
                  </button>
                ))}
              </div>
            )}
          </div>

          {error && <p className="mt-3 text-sm text-red-600" role="alert">{error}</p>}

          <div className="mt-5 space-y-3">
            <button
              type="button"
              onClick={() => void confirmMove()}
              disabled={busy || !day || !time}
              className="flex min-h-12 w-full items-center justify-center gap-2 rounded-2xl bg-[#1A1A1A] px-4 py-3 text-base font-semibold text-white transition hover:opacity-90 disabled:opacity-40"
            >
              {busy && <Loader2 className="h-4 w-4 animate-spin" />}
              {day && time ? `Move to ${dayChip(day).weekday} ${dayChip(day).day} ${dayChip(day).month}, ${slotLabel(time)}` : 'Pick a time'}
            </button>
            <button
              type="button"
              onClick={() => { setMode('view'); setError(null); }}
              disabled={busy}
              className="flex h-12 w-full items-center justify-center rounded-2xl text-base font-semibold text-gray-600 transition hover:bg-gray-50"
            >
              Keep my current time
            </button>
          </div>
        </div>
      )}
    </>,
  );
}
