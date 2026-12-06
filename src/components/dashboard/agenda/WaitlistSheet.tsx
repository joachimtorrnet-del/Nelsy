import { useState } from 'react';
import { Mail, Trash2 } from 'lucide-react';
import Sheet from './Sheet';
import { formatDay } from '../../../lib/agenda';
import type { DayKey } from '../../../lib/agenda';
import { waitlistForDay, waitlistRangeLabel } from '../../../lib/followups';
import type { WaitlistEntry } from '../../../lib/followups';

interface Props {
  open: boolean;
  onClose: () => void;
  /** Every active entry (last wanted day today or later). */
  entries: WaitlistEntry[];
  /** The day the agenda shows: its entries come first. */
  day: DayKey;
  onRemove: (entry: WaitlistEntry) => Promise<void>;
}

function Row({ e, onRemove, busy }: { e: WaitlistEntry; onRemove: () => void; busy: boolean }) {
  return (
    <li className="flex items-start gap-3 py-3">
      <div className="min-w-0 flex-1">
        <p className="text-[15px] font-semibold text-[#1A1A1A]">{e.client_name}</p>
        <p className="mt-0.5 text-[13px] text-gray-500">
          {e.service_name ?? 'Any service'} · {waitlistRangeLabel(e.date_from, e.date_to)}
        </p>
        <p className="mt-0.5 truncate text-[13px] text-gray-500">{e.client_email}</p>
        {e.notify_count > 0 && (
          <p className="mt-1 inline-flex items-center gap-1 text-[12px] font-medium text-gray-500">
            <Mail className="h-3.5 w-3.5" aria-hidden="true" />
            Told about {e.notify_count} opening{e.notify_count === 1 ? '' : 's'}
          </p>
        )}
      </div>
      <button
        type="button"
        onClick={onRemove}
        disabled={busy}
        aria-label={`Remove ${e.client_name} from the waitlist`}
        className="flex h-11 w-11 flex-shrink-0 items-center justify-center rounded-full text-gray-500 transition hover:bg-gray-100 hover:text-[#B42318] disabled:opacity-40 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1A1A1A]"
      >
        <Trash2 className="h-[18px] w-[18px]" aria-hidden="true" />
      </button>
    </li>
  );
}

/**
 * The pro's waitlist, opened from the agenda. Clients join it from her page on a full day; when a
 * booking that day is cancelled they get an email with a link to book (first come, first served).
 */
export default function WaitlistSheet({ open, onClose, entries, day, onRemove }: Props) {
  const [busyId, setBusyId] = useState<string | null>(null);
  const forDay = waitlistForDay(entries, day);
  const others = entries.filter((e) => !forDay.includes(e));

  const remove = async (e: WaitlistEntry) => {
    setBusyId(e.id);
    try { await onRemove(e); } finally { setBusyId(null); }
  };

  return (
    <Sheet open={open} onClose={onClose} title="Waitlist" eyebrow={`${entries.length} client${entries.length === 1 ? '' : 's'} waiting`}>
      <p className="text-[14px] leading-relaxed text-gray-600">
        When a booking is cancelled, the clients waiting for that day get an email with a link to your page. Nothing is held: whoever books first gets the spot.
      </p>
      {entries.length === 0 ? (
        <p className="mt-6 text-[15px] text-gray-500">Nobody is on your waitlist right now.</p>
      ) : (
        <>
          {forDay.length > 0 && (
            <>
              <h3 className="mt-5 text-[13px] font-semibold uppercase tracking-wide text-gray-400">{formatDay(day, { weekday: 'long', month: 'short', day: 'numeric' })}</h3>
              <ul className="divide-y divide-gray-100">
                {forDay.map((e) => <Row key={e.id} e={e} busy={busyId === e.id} onRemove={() => void remove(e)} />)}
              </ul>
            </>
          )}
          {others.length > 0 && (
            <>
              <h3 className="mt-5 text-[13px] font-semibold uppercase tracking-wide text-gray-400">{forDay.length ? 'Other days' : 'Upcoming'}</h3>
              <ul className="divide-y divide-gray-100">
                {others.map((e) => <Row key={e.id} e={e} busy={busyId === e.id} onRemove={() => void remove(e)} />)}
              </ul>
            </>
          )}
        </>
      )}
    </Sheet>
  );
}
