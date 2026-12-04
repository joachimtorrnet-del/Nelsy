import { useEffect, useMemo, useRef, useState } from 'react';
import { Video } from 'lucide-react';
import {
  blockRect, clientInitials, dayBlocks, formatDay, formatHourLabel, formatMinutes, formatRange, gridHeight, gridSlots, layoutColumns,
  minuteToY, workingWindow, GRID_STATUSES, SLOT_HEIGHT, STATUS_META,
} from '../../../lib/agenda';
import type { AgendaBooking, AvailabilityWindow, ClosedDate, DayKey, GridBounds, TimeBlock } from '../../../lib/agenda';
import { TONE } from './tones';

interface TimeGridProps {
  days: DayKey[];
  bounds: GridBounds;
  bookings: AgendaBooking[];
  availability: AvailabilityWindow[];
  closedDates: ClosedDate[];
  /** Parts of a day she blocked: drawn behind the appointments, tap to remove. */
  timeBlocks?: TimeBlock[];
  onTimeBlock?: (block: TimeBlock) => void;
  timezone: string;
  today: DayKey;
  nowMin: number;
  hour12: boolean;
  /** Bumped by the parent to bring the current time (or the first booking) into view. */
  focusKey: string;
  /** False keeps the page at the top (a brand-new pro must see the welcome line first). */
  autoFocus?: boolean;
  onSlot: (day: DayKey, minutes: number) => void;
  onBooking: (booking: AgendaBooking) => void;
  /** Height of a 30 minute row. Phones pass a tighter one so most of a working day fits on screen. */
  slotHeight?: number;
}

/** Under this width a block cannot show a name ("Chl…"): it shows the client's initials instead. */
const TINY_BLOCK_PX = 64;

const GUTTER = 'w-12 sm:w-14';

/** Diagonal hatch for hours outside her working day, light enough to stay in the background. */
const OFF_HOURS = {
  backgroundColor: '#FAFAFA',
  backgroundImage: 'repeating-linear-gradient(135deg, transparent 0, transparent 7px, #F0F0F0 7px, #F0F0F0 8px)',
};

/** Darker hatch for time she blocked herself: visibly not bookable, clearly not an appointment. */
const BLOCKED = {
  backgroundColor: '#F1F1F1',
  backgroundImage: 'repeating-linear-gradient(135deg, transparent 0, transparent 6px, #DCDCDC 6px, #DCDCDC 8px)',
};
const NO_BLOCKS: TimeBlock[] = [];

/**
 * Vertical time grid: one column per day, 30 minute rows that open the add sheet, and
 * appointment blocks placed by time. One column is the Day view, 3 or 7 the Week view.
 */
export default function TimeGrid({
  days, bounds, bookings, availability, closedDates, timeBlocks = NO_BLOCKS, onTimeBlock, timezone, today, nowMin, hour12, focusKey, autoFocus = true, onSlot, onBooking,
  slotHeight = SLOT_HEIGHT,
}: TimeGridProps) {
  const compact = days.length > 1;
  const dense = slotHeight < SLOT_HEIGHT;
  const height = gridHeight(bounds, slotHeight);
  const y = (minute: number) => minuteToY(minute, bounds, slotHeight);
  // Width of the day columns, to know when side by side appointments get too narrow for a name.
  const gridRef = useRef<HTMLDivElement>(null);
  const [gridWidth, setGridWidth] = useState(0);
  useEffect(() => {
    const el = gridRef.current;
    if (!el) return;
    const measure = () => setGridWidth(el.clientWidth);
    measure();
    if (typeof ResizeObserver === 'undefined') return;
    const observer = new ResizeObserver(measure);
    observer.observe(el);
    return () => observer.disconnect();
  }, []);
  const columnWidth = gridWidth / days.length;
  const slots = useMemo(() => gridSlots(bounds), [bounds]);
  const hours = slots.filter((m) => m % 60 === 0);
  const visible = useMemo(() => bookings.filter((b) => GRID_STATUSES.has(b.status)), [bookings]);
  const closed = useMemo(() => new Set(closedDates.map((c) => c.day)), [closedDates]);
  const focusRef = useRef<HTMLDivElement>(null);

  const columns = useMemo(() => days.map((day) => ({
    day,
    blocks: layoutColumns(dayBlocks(visible, day, timezone)),
    window: closed.has(day) ? null : workingWindow(availability, day),
    blocked: dayBlocks(timeBlocks, day, timezone),
  })), [days, visible, timezone, availability, closed, timeBlocks]);

  // Where to land: the current time when today is visible, else the first booking, else opening time.
  const focusMinute = useMemo(() => {
    if (days.includes(today) && nowMin >= bounds.startMin && nowMin <= bounds.endMin) return nowMin;
    const firstBlock = Math.min(...columns.flatMap((c) => c.blocks.map((b) => b.startMin)));
    if (Number.isFinite(firstBlock)) return firstBlock;
    const opening = Math.min(...columns.map((c) => c.window?.startMin ?? Infinity));
    return Number.isFinite(opening) ? opening : bounds.startMin;
    // Only recomputed when the parent asks for a new focus, not on every minute tick.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [focusKey, bounds.startMin, bounds.endMin]);

  // Scroll the page (not a nested box) so the focus minute sits in the upper third, below the sticky header.
  useEffect(() => {
    const el = focusRef.current;
    if (!el || !autoFocus) return;
    let parent: HTMLElement | null = el.parentElement;
    while (parent && !/(auto|scroll)/.test(getComputedStyle(parent).overflowY)) parent = parent.parentElement;
    if (!parent) return;
    const header = parent.querySelector<HTMLElement>('[data-agenda-header]');
    const headerHeight = header?.offsetHeight ?? 0;
    const offset = el.getBoundingClientRect().top - parent.getBoundingClientRect().top + parent.scrollTop;
    const room = Math.max(0, parent.clientHeight - headerHeight);
    parent.scrollTop = Math.max(0, offset - headerHeight - room * 0.3);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [focusKey, focusMinute]);

  const showNow = days.includes(today) && nowMin >= bounds.startMin && nowMin <= bounds.endMin;
  const nowY = y(nowMin);

  return (
    <div className="relative flex pt-3 pb-4 pr-4 lg:pr-8" data-testid="time-grid">
      {/* Hour labels */}
      <div className={`relative flex-shrink-0 ${GUTTER}`} style={{ height }} aria-hidden="true">
        {hours.map((m) => (
          <span
            key={m}
            className="absolute right-2 -translate-y-1/2 whitespace-nowrap text-[11px] font-medium tabular-nums text-gray-400"
            style={{ top: y(m) }}
          >
            {formatHourLabel(m, hour12)}
          </span>
        ))}
        {showNow && (
          <span
            className="absolute right-1 -translate-y-1/2 rounded-md bg-[#F52B8C] px-1 py-0.5 text-[10px] font-bold tabular-nums leading-none text-white"
            style={{ top: nowY }}
          >
            {formatMinutes(nowMin, hour12).replace(/ (AM|PM)$/, '')}
          </span>
        )}
      </div>

      <div
        ref={gridRef}
        className="relative grid min-w-0 flex-1"
        style={{ gridTemplateColumns: `repeat(${days.length}, minmax(0, 1fr))`, height }}
      >
        <div ref={focusRef} className="pointer-events-none absolute left-0 h-px w-px" style={{ top: y(focusMinute) }} aria-hidden="true" />

        {columns.map(({ day, blocks, window, blocked }, index) => {
          const dayLabel = formatDay(day, { weekday: 'long', month: 'long', day: 'numeric' });
          return (
            <section
              key={day}
              aria-label={dayLabel}
              className={`relative border-l border-gray-200 ${index === days.length - 1 ? 'border-r' : ''}`}
            >
              {/* Hours she does not work */}
              {window ? (
                <>
                  {window.startMin > bounds.startMin && (
                    <div className="absolute inset-x-0 top-0" style={{ height: y(window.startMin), ...OFF_HOURS }} aria-hidden="true" />
                  )}
                  {window.endMin < bounds.endMin && (
                    <div className="absolute inset-x-0 bottom-0" style={{ top: y(window.endMin), ...OFF_HOURS }} aria-hidden="true" />
                  )}
                </>
              ) : (
                <div className="absolute inset-0" style={OFF_HOURS} aria-hidden="true" />
              )}

              {/* 30 minute rows: tap to add at that time */}
              {slots.map((m) => (
                <button
                  key={m}
                  type="button"
                  onClick={() => onSlot(day, m)}
                  aria-label={`Add a booking on ${dayLabel} at ${formatMinutes(m, hour12)}`}
                  className={`absolute inset-x-0 border-t transition-colors hover:bg-[#F52B8C]/5 focus-visible:z-10 focus-visible:bg-[#F52B8C]/10 focus-visible:outline-none active:bg-[#F52B8C]/10 ${
                    m % 60 === 0 ? 'border-gray-200' : 'border-gray-100'
                  }`}
                  style={{ top: y(m), height: slotHeight }}
                />
              ))}
              <div className="pointer-events-none absolute inset-x-0 bottom-0 border-t border-gray-200" aria-hidden="true" />

              {/* Blocked time */}
              {blocked.map(({ booking: tb, startMin, endMin }) => {
                const from = Math.max(startMin, bounds.startMin);
                const to = Math.min(endMin, bounds.endMin);
                if (to <= from) return null;
                const top = y(from);
                const blockHeight = y(to) - top;
                const range = formatRange(startMin, endMin, hour12);
                return (
                  <button
                    key={tb.id}
                    type="button"
                    onClick={() => onTimeBlock?.(tb)}
                    aria-label={`Blocked time${tb.reason ? `, ${tb.reason}` : ''}, ${range}`}
                    className="absolute inset-x-0 z-[3] flex items-start overflow-hidden border-y border-gray-300 px-2.5 py-1 text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-[#1A1A1A]"
                    style={{ top, height: blockHeight, ...BLOCKED }}
                  >
                    <span className={`truncate rounded bg-white/80 px-1.5 py-0.5 font-semibold leading-tight text-gray-600 ${compact ? 'text-[10px]' : 'text-[12px]'}`}>
                      {tb.reason || 'Blocked'}{!compact && <span className="font-medium text-gray-500"> · {range}</span>}
                    </span>
                  </button>
                );
              })}

              {/* Appointments */}
              {blocks.map((block) => {
                const rect = blockRect(block, bounds, slotHeight);
                const b = block.booking;
                const tone = TONE[STATUS_META[b.status].tone];
                const range = formatRange(block.startMin, block.endMin, hour12);
                const narrow = compact || block.columns > 1;
                // Side by side appointments in a narrow column: initials stay readable where a name would be cut to "Chl…".
                const tiny = block.columns > 1 && columnWidth > 0 && columnWidth / block.columns < TINY_BLOCK_PX;
                // How many lines of text fit. The roomy desktop rows keep their one or three lines.
                const lines = dense
                  ? (rect.height < (tiny ? 34 : 46) ? 1 : rect.height < 66 ? 2 : 3)
                  : (rect.height < SLOT_HEIGHT * 1.5 ? 1 : 3);
                const short = lines === 1;
                const startLabel = formatMinutes(block.startMin, hour12);
                const note = b.status === 'no_show' ? ' · No-show' : b.status === 'pending' ? ' · Pending' : '';
                return (
                  <div
                    key={b.id}
                    className="absolute z-[5] p-px"
                    style={{ top: rect.top, height: rect.height, left: `${rect.leftPct}%`, width: `${rect.widthPct}%` }}
                  >
                    <button
                      type="button"
                      onClick={() => onBooking(b)}
                      aria-label={`${b.clientName}, ${b.serviceName}, ${range}, ${STATUS_META[b.status].label}${b.online ? ', video call' : ''}`}
                      className={`group relative flex h-full w-full overflow-hidden text-left transition active:scale-[0.99] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1A1A1A] focus-visible:ring-offset-1 ${dense && short ? 'rounded-lg' : 'rounded-xl'} ${tone.block} ${
                        b.status === 'pending' ? 'outline-dashed outline-1 -outline-offset-1 outline-amber-300' : ''
                      }`}
                    >
                      <span className={`w-1 flex-shrink-0 ${tone.bar}`} aria-hidden="true" />
                      {tiny ? (
                        <span className={`flex min-w-0 flex-1 flex-col px-1 ${short ? 'justify-center' : 'py-1'}`}>
                          <span className={`whitespace-nowrap text-[12px] font-bold leading-tight tracking-wide ${b.status === 'no_show' ? 'line-through decoration-1' : ''}`}>
                            {clientInitials(b.clientName)}
                          </span>
                          {!short && (
                            <span className="whitespace-nowrap text-[10px] font-medium tabular-nums leading-snug opacity-70">
                              {startLabel.replace(/ (AM|PM)$/, (_, p: string) => p[0].toLowerCase())}
                            </span>
                          )}
                        </span>
                      ) : (
                        <span className={`flex min-w-0 flex-1 flex-col ${narrow ? 'px-1.5' : 'px-2.5'} ${short ? 'justify-center py-0.5' : dense ? 'py-1' : 'py-1.5'}`}>
                          <span className="flex items-center gap-1.5">
                            {!(compact && block.columns > 1) && <span className={`h-1.5 w-1.5 flex-shrink-0 rounded-full ${tone.dot}`} aria-hidden="true" />}
                            <span className={`min-w-0 flex-1 truncate font-semibold leading-tight ${narrow ? 'text-[12px]' : dense && short ? 'text-[13px]' : 'text-[14px]'} ${b.status === 'no_show' ? 'line-through decoration-1' : ''}`}>
                              {b.clientName || 'Client'}
                            </span>
                            {b.online && <Video className="h-3.5 w-3.5 flex-shrink-0 text-[#C2186F]" aria-hidden="true" />}
                            {short && !narrow && (
                              <span className="flex-shrink-0 text-[11px] font-medium tabular-nums opacity-70">{startLabel}</span>
                            )}
                          </span>
                          {lines === 2 && (
                            // Two lines: the time first, then as much of the service as fits.
                            <span className={`truncate leading-snug opacity-70 ${narrow ? 'text-[11px]' : 'text-[12.5px]'}`}>
                              <span className="font-medium tabular-nums">{narrow ? startLabel : range}</span>
                              {note || (narrow ? '' : ` · ${b.serviceName}`)}
                            </span>
                          )}
                          {lines === 3 && (
                            <>
                              <span className={`truncate leading-snug opacity-80 ${narrow ? 'text-[11px]' : 'text-[13px]'}`}>{b.serviceName}</span>
                              <span className={`truncate font-medium tabular-nums leading-snug opacity-60 ${narrow ? 'text-[10px]' : 'text-[12px]'}`}>
                                {narrow ? startLabel : range}
                                {note}
                              </span>
                            </>
                          )}
                        </span>
                      )}
                    </button>
                  </div>
                );
              })}

              {/* Current time */}
              {showNow && day === today && (
                <div className="pointer-events-none absolute inset-x-0 z-[4] flex items-center" style={{ top: nowY }} aria-hidden="true">
                  <span className="-ml-1 h-2 w-2 -translate-y-1/2 rounded-full bg-[#F52B8C]" />
                  <span className="h-0.5 flex-1 -translate-y-1/2 bg-[#F52B8C]" />
                </div>
              )}
            </section>
          );
        })}
      </div>
    </div>
  );
}

export const TIME_GRID_GUTTER = GUTTER;
