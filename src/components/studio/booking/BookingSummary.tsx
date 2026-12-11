import { CalendarDays, Clock, Video, MapPin } from 'lucide-react';
import type { Merchant, Service } from '@/types';
import { useMoney } from '@/lib/currency';
import { getInitials } from '@/lib/utils';
import { formatLongDay, formatTimeRange } from '@/lib/clientFormat';
import type { ClientFormat } from '@/lib/clientFormat';
import { mapsUrl } from '@/lib/studioAddress';
import { bookingTotals } from '@/lib/addons';
import type { AddonLike } from '@/lib/addons';

/** What the selected offer charges online and what is left for the day. Mirrors create-payment-intent. */
export interface PaymentPlan {
  payOnArrival: boolean;
  hasDeposit: boolean;
  /** Amount charged online now (0 for pay on arrival). */
  dueToday: number;
  /** Amount left to pay in person (or at the session). */
  remainder: number;
  /** "Cash", "Card" or "Cash or card". */
  onSiteLabel: string;
  /** "at the studio" / "at the session". */
  payPlace: string;
}

interface Props {
  merchant: Merchant;
  service: Service;
  plan: PaymentPlan;
  selectedDate: string | null;
  selectedTime: string | null;
  online: boolean;
  /** Timezone label, shown for online sessions only. */
  timezone?: string | null;
  /** Hide the studio header (mobile, where the page behind already shows it). */
  showStudio?: boolean;
  /** Extras the client picked (added to the service price and duration). */
  addons?: AddonLike[];
  /** Date and time habits of the pro's country. */
  format: ClientFormat;
}

export function BookingSummary({ merchant, service, plan, selectedDate, selectedTime, online, timezone, showStudio = true, addons = [], format }: Props) {
  const money = useMoney();
  // Service + extras; exactly the service's own values when there are none
  const totals = bookingTotals({ price: service.price, duration: service.duration }, addons);
  const studioName = merchant.salon_name || merchant.name;
  // Where to go: the studio's address, never for a video session
  const address = !online ? merchant.location?.trim() || null : null;
  const addressLink = address ? mapsUrl(address) : null;

  return (
    <div className="text-[13px]" data-testid="booking-summary">
      {showStudio && (
        <div className="flex items-center gap-3 mb-6">
          {merchant.logo_url ? (
            <img src={merchant.logo_url} alt="" className="w-9 h-9 rounded-full object-cover flex-shrink-0" />
          ) : (
            <span
              className="w-9 h-9 rounded-full flex items-center justify-center text-xs font-semibold flex-shrink-0 bg-white text-gray-700"
              aria-hidden="true"
            >
              {getInitials(studioName)}
            </span>
          )}
          <p className="min-w-0 font-semibold text-gray-900 truncate">{studioName}</p>
        </div>
      )}

      {/* Service */}
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <p className="font-semibold text-gray-900 leading-snug">{service.name}</p>
          <p className="text-[13px] text-gray-500 mt-1 flex items-center gap-1.5 flex-wrap">
            <span>{service.duration} min</span>
            {online && (
              <span className="inline-flex items-center gap-1 rounded-full bg-gray-100 px-2 py-0.5 text-[11px] font-semibold text-gray-700">
                <Video className="w-3 h-3" aria-hidden="true" /> Video call
              </span>
            )}
          </p>
        </div>
        <p className="text-gray-900 tabular-nums flex-shrink-0">{money(service.price)}</p>
      </div>
      {addons.length > 0 && (
        <ul className="mt-2 space-y-1" data-testid="summary-extras">
          {addons.map((a) => (
            <li key={a.id} className="flex justify-between gap-3 text-gray-600">
              <span className="min-w-0">+ {a.name}{a.duration_minutes > 0 && <span className="text-gray-400"> · {a.duration_minutes} min</span>}</span>
              <span className="tabular-nums flex-shrink-0">{money(a.price)}</span>
            </li>
          ))}
        </ul>
      )}

      {/* Date + time */}
      <div className="mt-4 space-y-2">
        <p className="flex items-center gap-2.5">
          <CalendarDays className="w-4 h-4 flex-shrink-0 text-gray-400" aria-hidden="true" />
          {selectedDate
            ? <span className="font-medium text-gray-900">{formatLongDay(selectedDate, format)}</span>
            : <span className="text-gray-400">Choose a day</span>}
        </p>
        <p className="flex items-center gap-2.5">
          <Clock className="w-4 h-4 flex-shrink-0 text-gray-400" aria-hidden="true" />
          {selectedTime
            ? <span className="font-medium text-gray-900 tabular-nums">{formatTimeRange(selectedTime, totals.duration, format)}</span>
            : <span className="text-gray-400">Choose a time</span>}
        </p>
        {online && timezone && (
          <p className="text-xs text-gray-500 pl-[26px]">Times are in {timezone}</p>
        )}
        {address && (
          <p className="flex items-start gap-2.5" data-testid="summary-address">
            <MapPin className="w-4 h-4 flex-shrink-0 text-gray-400 mt-0.5" aria-hidden="true" />
            <span className="min-w-0">
              <span className="sr-only">Address: </span>
              <span className="font-medium text-gray-900 break-words">{address}</span>
              {addressLink && (
                <a
                  href={addressLink}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="block w-fit mt-0.5 py-1 text-[13px] font-semibold underline underline-offset-2 rounded focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[color:var(--bk-ink)]"
                  style={{ color: 'var(--bk-ink)' }}
                >
                  Open in Maps
                </a>
              )}
            </span>
          </p>
        )}
      </div>

      {/* Price breakdown: only once a time is picked, to keep the first screen quiet */}
      {selectedTime && (
      <dl className="mt-5 pt-5 border-t border-gray-200/70 space-y-2">
        {(plan.hasDeposit || plan.payOnArrival || addons.length > 0) && (
          <div className="flex justify-between gap-3 text-gray-600">
            <dt>{addons.length > 0 ? 'Total with extras' : 'Service total'}</dt>
            <dd className="tabular-nums">{money(totals.price)}</dd>
          </div>
        )}
        <div className="flex justify-between gap-3 items-baseline">
          <dt className="font-semibold text-gray-900">
            {plan.hasDeposit ? 'Deposit due today' : 'Due today'}
            {plan.payOnArrival && <span className="block text-xs font-normal text-gray-500">Nothing to pay now</span>}
          </dt>
          <dd className="font-semibold text-base text-gray-900 tabular-nums" data-testid="due-today">
            {money(plan.dueToday)}
          </dd>
        </div>
        {plan.remainder > 0 && (
          <div className="flex justify-between gap-3 text-gray-600">
            <dt>
              To pay {plan.payPlace}
              <span className="block text-xs text-gray-500">{plan.onSiteLabel}</span>
            </dt>
            <dd className="tabular-nums" data-testid="pay-later">{money(plan.remainder)}</dd>
          </div>
        )}
      </dl>
      )}
    </div>
  );
}
