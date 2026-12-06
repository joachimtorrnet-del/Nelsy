import { useEffect, useMemo, useState } from 'react';
import {
  CalendarClock, Check, ChevronRight, Copy, CreditCard, Loader2, Mail, MapPin, MessageSquare, Phone, RotateCcw, UserRound, UserX, Video, XCircle,
} from 'lucide-react';
import Sheet from './Sheet';
import BookingPaymentPanel from '../BookingPaymentPanel';
import { TONE } from './tones';
import {
  dayKeyInTz, findConflicts, formatDay, formatDuration, formatRange, minutesInTz, parseTimeInput, paymentSummary,
  toTimeInput, zonedToUtc, STATUS_META,
} from '../../../lib/agenda';
import type { AgendaBooking } from '../../../lib/agenda';
import type { AgendaApi } from '../../../lib/agendaApi';
import { formatMoney } from '../../../lib/currency';
import { isValidVideoUrl } from '../../../lib/onlineSessions';
import { feeEligibility } from '../../../lib/noShow';
import type { FeeKind } from '../../../lib/noShow';

interface BookingSheetProps {
  booking: AgendaBooking | null;
  onClose: () => void;
  api: AgendaApi;
  profileId: string;
  bookings: AgendaBooking[];
  timezone: string;
  currency: string;
  hour12: boolean;
  now: Date;
  /** Reload the agenda after a change. */
  onChanged: () => void | Promise<void>;
  onToast: (message: string, type?: 'success' | 'error' | 'info') => void;
  /** Omitted: the "View in Customers" row is not shown. */
  onViewClient?: (booking: AgendaBooking) => void;
}

type Mode = 'view' | 'reschedule' | 'cancel' | 'noshow' | 'checkout' | 'fee';

const FEE_LABEL: Record<FeeKind, string> = { no_show_fee: 'no-show fee', late_cancel_fee: 'late-cancellation fee' };

const FIELD = 'h-12 w-full rounded-xl border border-gray-200 bg-white px-3.5 text-base text-[#1A1A1A] transition focus:border-[#1A1A1A] focus:outline-none focus:ring-1 focus:ring-[#1A1A1A]';
const PRIMARY = 'flex h-12 w-full items-center justify-center gap-2 rounded-2xl bg-[#1A1A1A] px-5 text-[15px] font-semibold text-white transition hover:opacity-90 active:scale-[0.99] disabled:opacity-40 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1A1A1A] focus-visible:ring-offset-2';
const SECONDARY = 'flex h-12 w-full items-center justify-center gap-2 rounded-2xl border border-gray-200 bg-white px-5 text-[15px] font-semibold text-[#1A1A1A] transition hover:bg-gray-50 active:scale-[0.99] disabled:opacity-40 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1A1A1A] focus-visible:ring-offset-2';

/** Appointment details: contact, time, money, video link and the actions on its status. */
export default function BookingSheet({
  booking, onClose, api, profileId, bookings, timezone, currency, hour12, now, onChanged, onToast, onViewClient,
}: BookingSheetProps) {
  // Keep the last booking on screen while the sheet slides away.
  const [shown, setShown] = useState<AgendaBooking | null>(booking);
  useEffect(() => { if (booking) setShown(booking); }, [booking]);

  const [mode, setMode] = useState<Mode>('view');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);
  const [recording, setRecording] = useState(false);
  const [date, setDate] = useState('');
  const [time, setTime] = useState('');
  const [note, setNote] = useState('');
  const [noteBusy, setNoteBusy] = useState(false);
  const [feeKind, setFeeKind] = useState<FeeKind>('no_show_fee');
  const [cancelBy, setCancelBy] = useState<'pro' | 'client'>('pro');

  const openId = booking?.id;
  const savedNote = booking?.note ?? '';
  // Reset the draft when another booking opens or when the saved note changes after a reload.
  useEffect(() => { setNote(savedNote); }, [openId, savedNote]);
  useEffect(() => {
    setMode('view');
    setError(null);
    setCopied(false);
    setRecording(false);
    setBusy(false);
    setCancelBy('pro');
  }, [openId]);

  const b = shown;

  const newStart = useMemo(() => {
    const minutes = parseTimeInput(time);
    if (!date || minutes === null) return null;
    return zonedToUtc(date, minutes, timezone);
  }, [date, time, timezone]);

  const conflicts = useMemo(() => {
    if (!b || !newStart || mode !== 'reschedule') return [];
    return findConflicts(bookings, newStart, new Date(newStart.getTime() + b.durationMin * 60_000), b.id);
  }, [b, newStart, mode, bookings]);

  if (!b) return null;

  const meta = STATUS_META[b.status];
  const tone = TONE[meta.tone];
  const payment = paymentSummary(b);
  const day = dayKeyInTz(b.start, timezone);
  const startMin = minutesInTz(b.start, timezone);
  const active = b.status === 'pending' || b.status === 'confirmed' || b.status === 'paid';
  const started = b.start <= now;
  const videoOk = !!b.videoUrl && isValidVideoUrl(b.videoUrl);
  const firstName = b.clientName.trim().split(/\s+/)[0] || 'your client';

  // Card on file: which fee can be charged now (same rules as the server, which checks again).
  const g = b.guarantee;
  const feeFor = (kind: FeeKind) => feeEligibility({
    kind,
    now,
    booking: { status: b.status, start: b.start, cancelledAt: b.cancelledAt ?? null, cancelledBy: b.cancelledBy ?? null },
    guarantee: g ? { paymentMethodId: g.paymentMethodId, consentAt: g.consentAt, policy: g.policy, feeStatus: g.feeStatus, feeAttempts: g.feeAttempts } : null,
  });
  const noShowFee = feeFor('no_show_fee');
  const lateFee = feeFor('late_cancel_fee');
  const chargeable = ([['no_show_fee', noShowFee], ['late_cancel_fee', lateFee]] as const)
    .flatMap(([kind, e]) => (e.ok ? [{ kind, amount: e.amount, currency: e.currency }] : []));
  const feeInModal = mode === 'fee' ? chargeable.find((c) => c.kind === feeKind) : undefined;
  const hasCard = !!g?.paymentMethodId && !!g.consentAt;

  const chargeFee = async (kind: FeeKind) => {
    setBusy(true);
    setError(null);
    try {
      const result = await api.chargeFee(b.id, kind);
      await onChanged();
      if (result.ok) {
        onToast(`Fee charged: ${formatMoney(result.amount, result.currency || currency)}`);
        onClose();
      } else {
        setError(result.message);
      }
    } catch (err) {
      console.error('Charging the fee failed:', err);
      setError('The fee could not be charged. Check your connection and try again.');
    } finally {
      setBusy(false);
    }
  };

  const run = async (action: () => Promise<unknown>, success: string, closeAfter = true) => {
    setBusy(true);
    setError(null);
    try {
      const result = await action();
      if (result === 'conflict') {
        setError(mode === 'reschedule'
          ? 'That time overlaps another booking. Pick a different time.'
          : 'Another booking has taken this time since. Move one of them first.');
        return;
      }
      await onChanged();
      onToast(success);
      if (closeAfter) onClose();
      else setMode('view');
    } catch (err) {
      console.error('Agenda action failed:', err);
      setError('That did not work. Check your connection and try again.');
    } finally {
      setBusy(false);
    }
  };

  const noteDirty = note.trim() !== (b.note ?? '').trim();
  const saveNote = async () => {
    setNoteBusy(true);
    setError(null);
    try {
      await api.saveNote(profileId, b.id, note);
      await onChanged();
      onToast(note.trim() ? 'Note saved' : 'Note removed');
    } catch (err) {
      console.error('Saving the note failed:', err);
      setError('The note was not saved. Check your connection and try again.');
    } finally {
      setNoteBusy(false);
    }
  };

  const startReschedule = () => {
    setDate(day);
    setTime(toTimeInput(startMin));
    setError(null);
    setMode('reschedule');
  };

  const copyLink = async () => {
    if (!b.videoUrl) return;
    try {
      await navigator.clipboard.writeText(b.videoUrl);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      onToast('Could not copy the link', 'error');
    }
  };

  const contact = [
    { label: 'Call', Icon: Phone, href: b.clientPhone ? `tel:${b.clientPhone.replace(/[^\d+]/g, '')}` : null, missing: 'No phone number' },
    { label: 'Text', Icon: MessageSquare, href: b.clientPhone ? `sms:${b.clientPhone.replace(/[^\d+]/g, '')}` : null, missing: 'No phone number' },
    { label: 'Email', Icon: Mail, href: b.clientEmail ? `mailto:${b.clientEmail}` : null, missing: 'No email' },
  ];

  const footer = mode === 'reschedule' ? (
    <div className="flex gap-3">
      <button type="button" className={SECONDARY} onClick={() => { setMode('view'); setError(null); }} disabled={busy}>Back</button>
      <button
        type="button"
        className={PRIMARY}
        disabled={busy || !newStart || conflicts.length > 0}
        onClick={() => newStart && void run(() => api.reschedule(b.id, newStart.toISOString()), 'Booking moved')}
      >
        {busy && <Loader2 className="h-4 w-4 animate-spin" />} Save new time
      </button>
    </div>
  ) : mode === 'cancel' ? (
    <div className="flex gap-3">
      <button type="button" className={SECONDARY} onClick={() => { setMode('view'); setError(null); }} disabled={busy}>Keep it</button>
      <button
        type="button"
        disabled={busy}
        onClick={() => void run(() => api.cancel(b.id, cancelBy), 'Booking cancelled')}
        className="flex h-12 w-full items-center justify-center gap-2 rounded-2xl bg-red-600 px-5 text-[15px] font-semibold text-white transition hover:bg-red-700 active:scale-[0.99] disabled:opacity-40 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-red-600 focus-visible:ring-offset-2"
      >
        {busy && <Loader2 className="h-4 w-4 animate-spin" />} Cancel booking
      </button>
    </div>
  ) : mode === 'noshow' ? (
    <div className="flex gap-3">
      <button type="button" className={SECONDARY} onClick={() => { setMode('view'); setError(null); }} disabled={busy}>Back</button>
      <button
        type="button"
        disabled={busy}
        onClick={() => void run(() => api.noShow(b.id), 'Marked as no-show')}
        className="flex h-12 w-full items-center justify-center gap-2 rounded-2xl bg-[#C2410C] px-5 text-[15px] font-semibold text-white transition hover:bg-[#9A3412] active:scale-[0.99] disabled:opacity-40 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#C2410C] focus-visible:ring-offset-2"
      >
        {busy && <Loader2 className="h-4 w-4 animate-spin" />} Mark as no-show
      </button>
    </div>
  ) : b.status === 'pending' ? (
    <button type="button" className={PRIMARY} disabled={busy} onClick={() => void run(() => api.confirm(b.id), 'Booking confirmed')}>
      {busy ? <Loader2 className="h-4 w-4 animate-spin" /> : <Check className="h-4 w-4" />} Confirm booking
    </button>
  ) : mode === 'fee' ? (
    <div className="flex gap-3">
      <button type="button" className={SECONDARY} onClick={() => { setMode('view'); setError(null); }} disabled={busy}>Back</button>
      <button
        type="button"
        className={PRIMARY}
        disabled={busy || !feeInModal}
        onClick={() => feeInModal && void chargeFee(feeInModal.kind)}
      >
        {busy && <Loader2 className="h-4 w-4 animate-spin" />} Charge {feeInModal ? formatMoney(feeInModal.amount, feeInModal.currency) : ''}
      </button>
    </div>
  ) : mode === 'checkout' ? (
    <button type="button" className={SECONDARY} onClick={() => { setMode('view'); setError(null); }} disabled={busy}>Back</button>
  ) : active && started ? (
    payment.remaining > 0 ? (
      // Finishing and getting paid are one gesture, so the money she collected is always recorded.
      <button type="button" className={PRIMARY} disabled={busy} onClick={() => { setError(null); setMode('checkout'); }}>
        <Check className="h-4 w-4" /> Checkout · {formatMoney(payment.remaining, currency)}
      </button>
    ) : (
      <button type="button" className={PRIMARY} disabled={busy} onClick={() => void run(() => api.complete(b.id), 'Marked as completed')}>
        {busy ? <Loader2 className="h-4 w-4 animate-spin" /> : <Check className="h-4 w-4" />} Mark completed
      </button>
    )
  ) : undefined;

  return (
    <Sheet
      open={!!booking}
      onClose={onClose}
      title={mode === 'fee' ? `Charge the ${FEE_LABEL[feeKind]}?` : mode === 'checkout' ? 'Checkout' : mode === 'reschedule' ? 'Move this booking' : mode === 'cancel' ? 'Cancel this booking?' : mode === 'noshow' ? `${firstName === 'your client' ? 'Your client' : firstName} did not come?` : b.clientName || 'Client'}
      eyebrow={mode === 'view' ? (
        <span className="inline-flex items-center gap-1.5">
          <span className={`h-2 w-2 rounded-full ${tone.dot}`} aria-hidden="true" />
          <span className={`font-semibold ${tone.text}`}>{meta.label}</span>
        </span>
      ) : `${b.clientName} · ${b.serviceName}`}
      footer={footer}
    >
      {mode === 'reschedule' && (
        <div className="space-y-4 pt-1">
          <p className="text-[15px] text-gray-500">
            Now on {formatDay(day, { weekday: 'long', month: 'long', day: 'numeric' })}, {formatRange(startMin, startMin + b.durationMin, hour12)}.
          </p>
          <div className="grid grid-cols-2 gap-3">
            <label className="block">
              <span className="mb-1.5 block text-sm font-semibold text-[#1A1A1A]">New date</span>
              <input type="date" value={date} onChange={(e) => setDate(e.target.value)} className={FIELD} />
            </label>
            <label className="block">
              <span className="mb-1.5 block text-sm font-semibold text-[#1A1A1A]">New time</span>
              <input type="time" step={300} value={time} onChange={(e) => setTime(e.target.value)} className={FIELD} />
            </label>
          </div>
          {newStart && conflicts.length === 0 && (
            <p className="text-sm text-gray-500">
              {formatDay(dayKeyInTz(newStart, timezone), { weekday: 'long', month: 'long', day: 'numeric' })},{' '}
              {formatRange(minutesInTz(newStart, timezone), minutesInTz(newStart, timezone) + b.durationMin, hour12)}
            </p>
          )}
          {conflicts.length > 0 && (
            <p role="alert" className="rounded-2xl bg-red-50 px-4 py-3 text-sm font-medium text-red-700">
              Overlaps {conflicts[0].clientName}, {formatRange(minutesInTz(conflicts[0].start, timezone), minutesInTz(conflicts[0].start, timezone) + conflicts[0].durationMin, hour12)}. Pick another time.
            </p>
          )}
          <p className="text-[13px] leading-relaxed text-gray-500">Nelsy does not message {firstName} about the change, so send the new time yourself.</p>
          {error && <p role="alert" className="text-sm font-medium text-red-600">{error}</p>}
        </div>
      )}

      {mode === 'cancel' && (
        <div className="space-y-3 pt-1 text-[15px] leading-relaxed text-gray-600">
          <p>
            {b.serviceName} on {formatDay(day, { weekday: 'long', month: 'long', day: 'numeric' })} at {formatRange(startMin, startMin + b.durationMin, hour12).split(' to ')[0]}.
            The slot opens again for other clients.
          </p>
          <p>
            Nelsy does not message {firstName}, so tell them yourself.
            {payment.paid > 0 && ` The ${formatMoney(payment.paid, currency)} already paid is not refunded automatically.`}
          </p>
          <fieldset className="pt-1">
            <legend className="mb-2 text-sm font-semibold text-[#1A1A1A]">Who is cancelling?</legend>
            <div className="grid grid-cols-2 gap-2.5">
              {([['pro', 'I am'], ['client', `${firstName === 'your client' ? 'The client' : firstName} asked`]] as const).map(([value, label]) => (
                <button
                  key={value}
                  type="button"
                  role="radio"
                  aria-checked={cancelBy === value}
                  onClick={() => setCancelBy(value)}
                  className={`min-h-[48px] rounded-2xl border px-3 text-[15px] font-semibold transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1A1A1A] ${cancelBy === value ? 'border-[#1A1A1A] bg-gray-50 text-[#1A1A1A]' : 'border-gray-200 text-gray-600'}`}
                >
                  {label}
                </button>
              ))}
            </div>
            {hasCard && cancelBy === 'client' && (
              <p className="mt-2 text-[13px] text-gray-500">A card is on file. If this is inside your late-cancellation window, you can charge your fee next.</p>
            )}
          </fieldset>
          {error && <p role="alert" className="text-sm font-medium text-red-600">{error}</p>}
        </div>
      )}

      {mode === 'checkout' && (
        <div className="space-y-4 pt-1">
          <div className="rounded-2xl bg-gray-50 p-4 text-center">
            <p className="text-sm text-gray-500">{payment.paid > 0 ? 'Left to pay' : 'To pay'}</p>
            <p className="mt-0.5 text-[34px] font-bold leading-tight tracking-tight text-[#1A1A1A]">{formatMoney(payment.remaining, currency)}</p>
            {payment.paid > 0 && <p className="mt-0.5 text-[13px] text-gray-500">{formatMoney(payment.paid, currency)} already paid</p>}
          </div>
          <p className="text-[15px] font-semibold text-[#1A1A1A]">How did {firstName === 'your client' ? 'your client' : firstName} pay?</p>
          <div className="grid grid-cols-2 gap-3">
            {([['cash', 'Cash'], ['card_external', 'Card']] as const).map(([method, label]) => (
              <button
                key={method}
                type="button"
                disabled={busy}
                onClick={() => void run(() => api.checkout(profileId, b.id, payment.remaining, method), `Paid by ${label.toLowerCase()}. Booking completed`)}
                className="flex h-16 items-center justify-center gap-2 rounded-2xl bg-[#1A1A1A] text-[16px] font-semibold text-white transition hover:opacity-90 active:scale-[0.99] disabled:opacity-40 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1A1A1A] focus-visible:ring-offset-2"
              >
                {busy ? <Loader2 className="h-4 w-4 animate-spin" /> : label}
              </button>
            ))}
          </div>
          <button
            type="button"
            disabled={busy}
            onClick={() => void run(() => api.checkout(profileId, b.id, 0, null), 'Booking completed. Payment still to record')}
            className="flex h-12 w-full items-center justify-center rounded-2xl border border-gray-200 bg-white text-[15px] font-semibold text-[#1A1A1A] transition hover:bg-gray-50 disabled:opacity-40 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1A1A1A] focus-visible:ring-offset-2"
          >
            Not paid yet
          </button>
          <p className="text-[13px] leading-relaxed text-gray-500">
            Cash and card payments taken at the studio count in your revenue. They are not added to your online balance. A different amount? Use "Record a payment" on the booking instead.
          </p>
        </div>
      )}

      {mode === 'fee' && (
        <div className="space-y-4 pt-1">
          <div className="rounded-2xl bg-gray-50 p-4 text-center">
            <p className="text-sm text-gray-500">{FEE_LABEL[feeKind].charAt(0).toUpperCase() + FEE_LABEL[feeKind].slice(1)}</p>
            <p className="mt-0.5 text-[34px] font-bold leading-tight tracking-tight text-[#1A1A1A]">
              {feeInModal ? formatMoney(feeInModal.amount, feeInModal.currency) : '...'}
            </p>
            {payment.paid > 0 && <p className="mt-0.5 text-[13px] text-gray-500">The {formatMoney(payment.paid, currency)} already paid is counted.</p>}
          </div>
          <p className="text-[15px] leading-relaxed text-gray-600">
            Charged now to the card {firstName === 'your client' ? 'your client' : firstName} saved when booking, under the policy she accepted. She gets an email with the amount, the reason and that policy.
          </p>
          <p className="text-[13px] leading-relaxed text-gray-500">
            Only charge when it really applies. She can dispute it with her bank; a lost dispute and its fees come out of your payouts.
          </p>
          {error && <p role="alert" className="text-sm font-medium text-red-600">{error}</p>}
        </div>
      )}

      {mode === 'noshow' && (
        <div className="space-y-3 pt-1 text-[15px] leading-relaxed text-gray-600">
          <p>
            {b.serviceName} on {formatDay(day, { weekday: 'long', month: 'long', day: 'numeric' })} at {formatRange(startMin, startMin + b.durationMin, hour12).split(' to ')[0]}.
            The booking stays in your calendar, marked as a no-show.
          </p>
          <p>
            {noShowFee.ok
              ? 'A card is on file: you can charge your no-show fee from the booking afterwards.'
              : payment.paid > 0
              ? `You keep the ${formatMoney(payment.paid, currency)} already paid. Nothing is refunded and nothing more is charged.`
              : 'Nothing was paid online for this booking, so nothing is charged.'}
            {' '}You can undo this later.
          </p>
          {error && <p role="alert" className="text-sm font-medium text-red-600">{error}</p>}
        </div>
      )}

      {mode === 'view' && (
        <div className="space-y-5">
          <p className="-mt-1 text-[15px] text-gray-500">{b.serviceName} · {formatDuration(b.durationMin)}</p>
          {b.addons && b.addons.length > 0 && (
            <ul className="-mt-3 space-y-0.5 text-[14px] text-gray-500" aria-label="Extras" data-testid="booking-extras">
              {b.addons.map((x, i) => (
                <li key={`${x.addon_id ?? x.name}-${i}`} className="flex justify-between gap-3">
                  <span className="min-w-0 truncate">+ {x.name}{x.duration_minutes ? ` · ${formatDuration(x.duration_minutes)}` : ''}</span>
                  <span className="flex-shrink-0 tabular-nums">{formatMoney(x.price, currency)}</span>
                </li>
              ))}
            </ul>
          )}

          {/* Contact */}
          <div className="grid grid-cols-3 gap-2.5">
            {contact.map(({ label, Icon, href, missing }) => href ? (
              <a key={label} href={href}
                className="flex h-16 flex-col items-center justify-center gap-1 rounded-2xl bg-gray-50 text-[13px] font-semibold text-[#1A1A1A] transition hover:bg-gray-100 active:scale-95 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1A1A1A]">
                <Icon className="h-5 w-5" aria-hidden="true" /> {label}
              </a>
            ) : (
              <span key={label} role="link" aria-disabled="true" aria-label={`${label}: ${missing}`} title={missing}
                className="flex h-16 flex-col items-center justify-center gap-1 rounded-2xl bg-gray-50 text-[13px] font-semibold text-gray-300">
                <Icon className="h-5 w-5" aria-hidden="true" /> {label}
              </span>
            ))}
          </div>

          {/* When and where */}
          <dl className="divide-y divide-gray-100 rounded-2xl border border-gray-100">
            <div className="flex items-start gap-3 px-4 py-3.5">
              <CalendarClock className="mt-0.5 h-5 w-5 flex-shrink-0 text-gray-400" aria-hidden="true" />
              <div className="min-w-0">
                <dt className="sr-only">Date and time</dt>
                <dd className="text-[15px] font-semibold text-[#1A1A1A]">{formatDay(day, { weekday: 'long', month: 'long', day: 'numeric' })}</dd>
                <dd className="text-[14px] text-gray-500">{formatRange(startMin, startMin + b.durationMin, hour12)}</dd>
              </div>
            </div>
            <div className="flex items-start gap-3 px-4 py-3.5">
              {b.online ? <Video className="mt-0.5 h-5 w-5 flex-shrink-0 text-[#C2186F]" aria-hidden="true" /> : <MapPin className="mt-0.5 h-5 w-5 flex-shrink-0 text-gray-400" aria-hidden="true" />}
              <div className="min-w-0 flex-1">
                <dt className="sr-only">Location</dt>
                <dd className="text-[15px] font-semibold text-[#1A1A1A]">{b.online ? 'Video call' : 'At your studio'}</dd>
                {b.online && (videoOk ? (
                  <dd className="mt-2.5 flex gap-2">
                    <a href={b.videoUrl!} target="_blank" rel="noopener noreferrer"
                      className="flex h-11 flex-1 items-center justify-center gap-2 rounded-xl bg-[#1A1A1A] px-4 text-sm font-semibold text-white transition hover:opacity-90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1A1A1A] focus-visible:ring-offset-2">
                      <Video className="h-4 w-4" aria-hidden="true" /> Join
                    </a>
                    <button type="button" onClick={() => void copyLink()}
                      className="flex h-11 flex-1 items-center justify-center gap-2 rounded-xl border border-gray-200 px-4 text-sm font-semibold text-[#1A1A1A] transition hover:bg-gray-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1A1A1A]">
                      {copied ? <Check className="h-4 w-4 text-green-600" aria-hidden="true" /> : <Copy className="h-4 w-4" aria-hidden="true" />}
                      <span aria-live="polite">{copied ? 'Copied' : 'Copy link'}</span>
                    </button>
                  </dd>
                ) : (
                  <dd className="text-[14px] text-gray-500">No link saved on this service. Send {firstName} your link.</dd>
                ))}
              </div>
            </div>
          </dl>

          {/* Money */}
          <div className="rounded-2xl border border-gray-100 px-4 py-3.5">
            <dl className="space-y-2 text-[15px]">
              <div className="flex items-center justify-between">
                <dt className="text-gray-500">{b.addons?.length ? 'Price with extras' : 'Price'}</dt>
                <dd className="font-semibold tabular-nums text-[#1A1A1A]">{formatMoney(b.price, currency)}</dd>
              </div>
              {payment.state === 'deposit' && (
                <div className="flex items-center justify-between">
                  <dt className="text-gray-500">Deposit paid</dt>
                  <dd className="font-semibold tabular-nums text-[#1A1A1A]">{formatMoney(payment.paid, currency)}</dd>
                </div>
              )}
              {payment.state === 'paid' ? (
                <div className="flex items-center justify-between border-t border-gray-100 pt-2">
                  <dt className="font-semibold text-[#1A1A1A]">Paid</dt>
                  <dd className="flex items-center gap-1.5 font-bold tabular-nums text-green-700"><Check className="h-4 w-4" aria-hidden="true" />{formatMoney(payment.paid, currency)}</dd>
                </div>
              ) : payment.state !== 'free' && (
                <div className="flex items-center justify-between border-t border-gray-100 pt-2">
                  <dt className="font-semibold text-[#1A1A1A]">To pay at studio</dt>
                  <dd className="text-[17px] font-bold tabular-nums text-[#1A1A1A]">{formatMoney(payment.remaining, currency)}</dd>
                </div>
              )}
            </dl>
            {g && <FeeStatusLine guarantee={g} hasCard={hasCard} />}
            {b.status !== 'cancelled' && b.status !== 'refunded' && payment.state !== 'free' && !recording && (
              <button
                type="button"
                onClick={() => (api.live ? setRecording(true) : onToast('Payments are not recorded in the sandbox', 'info'))}
                className="mt-3 flex h-11 w-full items-center justify-center rounded-xl border border-gray-200 text-sm font-semibold text-[#1A1A1A] transition hover:bg-gray-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1A1A1A]"
              >
                {payment.remaining > 0 ? 'Record a payment' : 'See payments'}
              </button>
            )}
            {recording && api.live && (
              <div className="mt-3">
                <BookingPaymentPanel bookingId={b.id} profileId={profileId} price={b.price} currency={currency} onChanged={() => void onChanged()} />
              </div>
            )}
          </div>

          {/* What she wrote about this client in Customers */}
          {b.clientNote && (
            <div className="rounded-xl bg-[#fff8fa] border border-pink-100 px-3.5 py-3">
              <p className="text-[12px] font-semibold text-gray-500">About this client</p>
              <p className="mt-0.5 whitespace-pre-line break-words text-sm leading-snug text-[#1A1A1A]">{b.clientNote}</p>
            </div>
          )}

          {/* Private note */}
          <div>
            <label htmlFor="booking-note" className="mb-1.5 flex items-baseline justify-between gap-2">
              <span className="text-sm font-semibold text-[#1A1A1A]">Note</span>
              <span className="text-[12px] text-gray-500">Only you see this</span>
            </label>
            <textarea
              id="booking-note"
              value={note}
              onChange={(e) => setNote(e.target.value.slice(0, 2000))}
              rows={note.length > 80 ? 4 : 2}
              placeholder="Shape, colour, allergies, anything to remember"
              className="w-full resize-none rounded-xl border border-gray-200 bg-white px-3.5 py-3 text-base leading-snug text-[#1A1A1A] placeholder:text-gray-400 transition focus:border-[#1A1A1A] focus:outline-none focus:ring-1 focus:ring-[#1A1A1A]"
            />
            {noteDirty && (
              <button type="button" onClick={() => void saveNote()} disabled={noteBusy}
                className="mt-2 flex h-11 w-full items-center justify-center gap-2 rounded-xl bg-[#1A1A1A] text-sm font-semibold text-white transition hover:opacity-90 disabled:opacity-40 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1A1A1A] focus-visible:ring-offset-2">
                {noteBusy && <Loader2 className="h-4 w-4 animate-spin" />} Save note
              </button>
            )}
          </div>

          {/* Actions */}
          <div className="divide-y divide-gray-100 overflow-hidden rounded-2xl border border-gray-100">
            {active && (
              <button type="button" onClick={startReschedule}
                className="flex min-h-[52px] w-full items-center gap-3 px-4 text-left text-[15px] font-semibold text-[#1A1A1A] transition hover:bg-gray-50 focus-visible:bg-gray-50 focus-visible:outline-none">
                <CalendarClock className="h-5 w-5 text-gray-400" aria-hidden="true" /> <span className="flex-1">Reschedule</span>
                <ChevronRight className="h-4 w-4 text-gray-300" aria-hidden="true" />
              </button>
            )}
            {onViewClient && <button type="button" onClick={() => onViewClient(b)}
              className="flex min-h-[52px] w-full items-center gap-3 px-4 text-left text-[15px] font-semibold text-[#1A1A1A] transition hover:bg-gray-50 focus-visible:bg-gray-50 focus-visible:outline-none">
              <UserRound className="h-5 w-5 text-gray-400" aria-hidden="true" /> <span className="flex-1">View {firstName} in Customers</span>
              <ChevronRight className="h-4 w-4 text-gray-300" aria-hidden="true" />
            </button>}
            {active && started && b.status !== 'pending' && (
              <button type="button" onClick={() => { setError(null); setMode('noshow'); }}
                className="flex min-h-[52px] w-full items-center gap-3 px-4 text-left text-[15px] font-semibold text-[#C2410C] transition hover:bg-orange-50 focus-visible:bg-orange-50 focus-visible:outline-none">
                <UserX className="h-5 w-5" aria-hidden="true" /> <span className="flex-1">Mark as no-show</span>
                <ChevronRight className="h-4 w-4 text-orange-200" aria-hidden="true" />
              </button>
            )}
            {chargeable.map((c) => (
              <button key={c.kind} type="button" onClick={() => { setError(null); setFeeKind(c.kind); setMode('fee'); }}
                className="flex min-h-[52px] w-full items-center gap-3 px-4 text-left text-[15px] font-semibold text-[#1A1A1A] transition hover:bg-gray-50 focus-visible:bg-gray-50 focus-visible:outline-none">
                <CreditCard className="h-5 w-5 text-gray-400" aria-hidden="true" />
                <span className="flex-1">Charge {FEE_LABEL[c.kind]} · {formatMoney(c.amount, c.currency)}</span>
                <ChevronRight className="h-4 w-4 text-gray-300" aria-hidden="true" />
              </button>
            ))}
            {b.status === 'no_show' && (
              <button type="button" disabled={busy} onClick={() => void run(() => api.undoNoShow(b.id), 'No-show undone', false)}
                className="flex min-h-[52px] w-full items-center gap-3 px-4 text-left text-[15px] font-semibold text-[#1A1A1A] transition hover:bg-gray-50 focus-visible:bg-gray-50 focus-visible:outline-none disabled:opacity-40">
                {busy ? <Loader2 className="h-5 w-5 animate-spin text-gray-400" /> : <RotateCcw className="h-5 w-5 text-gray-400" aria-hidden="true" />}
                <span className="flex-1">Undo no-show</span>
              </button>
            )}
            {active && (
              <button type="button" onClick={() => { setError(null); setMode('cancel'); }}
                className="flex min-h-[52px] w-full items-center gap-3 px-4 text-left text-[15px] font-semibold text-red-600 transition hover:bg-red-50 focus-visible:bg-red-50 focus-visible:outline-none">
                <XCircle className="h-5 w-5" aria-hidden="true" /> <span className="flex-1">Cancel booking</span>
              </button>
            )}
          </div>

          {error && <p role="alert" className="text-sm font-medium text-red-600">{error}</p>}
        </div>
      )}
    </Sheet>
  );
}

/** Card on file and fee state of a booking, in one line under the money. */
function FeeStatusLine({ guarantee: g, hasCard }: { guarantee: NonNullable<AgendaBooking['guarantee']>; hasCard: boolean }) {
  const label = g.feeKind === 'late_cancel_fee' ? 'Late-cancellation fee' : 'No-show fee';
  const amount = g.feeAmount != null ? ` ${formatMoney(g.feeAmount, (g.policy as { currency?: string } | null)?.currency ?? 'EUR')}` : '';
  let text: string;
  let tone = 'text-gray-500';
  if (g.disputeStatus) {
    text = g.disputeStatus === 'won' ? `${label} disputed, then confirmed by the bank.` : g.disputeStatus === 'lost' ? `${label} disputed and refunded by the bank.` : `${label} disputed by the client. The bank is reviewing it.`;
    tone = g.disputeStatus === 'won' ? 'text-gray-500' : 'text-amber-700';
  } else if (g.feeStatus === 'succeeded') {
    text = `${label} charged:${amount}.`;
    tone = 'text-green-700';
  } else if (g.feeStatus === 'refunded') {
    text = `${label} refunded.`;
  } else if (g.feeStatus === 'processing') {
    text = `${label} being charged.`;
  } else if (g.feeStatus === 'failed') {
    text = g.feeFailureCode === 'authentication_required'
      ? `${label} not charged: her bank asked for her approval.`
      : `${label} not charged: the card was declined.`;
    tone = 'text-red-600';
  } else if (hasCard) {
    text = 'Card on file for your no-show policy.';
  } else {
    text = 'No card saved: the client did not finish the card step.';
  }
  return (
    <p className={`mt-2 flex items-center gap-1.5 text-[13px] ${tone}`} data-testid="fee-status">
      <CreditCard className="h-3.5 w-3.5 flex-shrink-0" aria-hidden="true" /> {text}
    </p>
  );
}
