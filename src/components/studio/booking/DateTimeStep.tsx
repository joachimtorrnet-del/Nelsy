import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import type { KeyboardEvent } from 'react';
import { ChevronLeft, ChevronRight, ChevronDown, ArrowRight, CalendarDays, X } from 'lucide-react';
import { NEXT_BATCH, bookingWindowNote, buildMonthGrids, describeDay, findNextAvailable, groupSlots, shortDayLabel } from './availability';
import type { SlotsByDate, StripDay } from './availability';
import { formatLongDay, formatSlotTime, weekdayHeaders } from '@/lib/clientFormat';
import type { ClientFormat } from '@/lib/clientFormat';

// Day chip width + gap, used to translate scroll position into a day index.
const CHIP_W = 56;
const CHIP_GAP = 6;
const STRIDE = CHIP_W + CHIP_GAP;

/** A day with more times than this shows the first rows of each part of the day, and a link for the rest. */
const MANY_TIMES = 18;
const TIMES_PER_PART = 6;

const FOCUS_RING = 'focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[color:var(--bk-ink)]';
// 44 px touch target around a 36 px outlined disc: easy to see, and clearly off when disabled
const ARROW = `group w-11 h-11 flex items-center justify-center rounded-full disabled:cursor-default ${FOCUS_RING}`;
const ARROW_DISC = 'w-9 h-9 flex items-center justify-center rounded-full border border-gray-300 text-gray-900 transition-colors group-hover:border-gray-900 group-disabled:border-gray-200 group-disabled:text-gray-300';

export type DaySource = 'strip' | 'next_available' | 'calendar';

interface Props {
  days: StripDay[];
  todayStr: string;
  slotsByDate: SlotsByDate;
  /** How many days of the strip have been requested so far. */
  requestedCount: number;
  selectedDate: string | null;
  selectedTime: string | null;
  /** Date and time habits of the pro's country ("9:00 AM", "Monday, December 28"). */
  format: ClientFormat;
  onSelectDay: (date: string, source: DaySource) => void;
  onSelectTime: (slot: string) => void;
  /** The client is looking further ahead: check availability for the first `count` days. */
  onNeedDays: (count: number) => void;
  /** Shown for online sessions: which timezone the times are in. */
  timezoneNote?: string | null;
  /** Set when the pro takes a waitlist and the chosen full day is one she works. */
  onJoinWaitlist?: () => void;
}

export function DateTimeStep({
  days, todayStr, slotsByDate, requestedCount, selectedDate, selectedTime, format,
  onSelectDay, onSelectTime, onNeedDays, timezoneNote, onJoinWaitlist,
}: Props) {
  const stripRef = useRef<HTMLDivElement>(null);
  const calendarRef = useRef<HTMLDivElement>(null);
  const calendarButtonRef = useRef<HTMLButtonElement>(null);
  const [firstVisible, setFirstVisible] = useState(0);
  const [edges, setEdges] = useState({ start: true, end: false });
  // Which day the client asked to see every time of (resets when the day changes)
  const [expandedDate, setExpandedDate] = useState<string | null>(null);
  // The whole booking window as a calendar, to jump to a far date in two taps
  const [calendarOpen, setCalendarOpen] = useState(false);
  const windowNote = bookingWindowNote(days.length);

  const syncScroll = useCallback(() => {
    const el = stripRef.current;
    if (!el) return;
    const first = Math.max(0, Math.min(days.length - 1, Math.round(el.scrollLeft / STRIDE)));
    setFirstVisible(first);
    setEdges({ start: el.scrollLeft <= 2, end: el.scrollLeft + el.clientWidth >= el.scrollWidth - 2 });
    const lastVisible = first + Math.ceil(el.clientWidth / STRIDE);
    if (lastVisible >= requestedCount - 2 && requestedCount < days.length) onNeedDays(lastVisible + NEXT_BATCH);
  }, [days.length, requestedCount, onNeedDays]);

  useEffect(() => { syncScroll(); }, [syncScroll]);

  // Keep the chosen day in view (it can change through the next-available shortcut or the calendar)
  const stripWasHidden = useRef(false);
  useEffect(() => {
    if (calendarOpen) { stripWasHidden.current = true; return; }
    const el = stripRef.current;
    if (!el || !selectedDate) return;
    const chip = el.querySelector<HTMLElement>(`[data-date="${selectedDate}"]`);
    if (!chip) return;
    const left = chip.offsetLeft;
    const fullyVisible = left >= el.scrollLeft && left + chip.offsetWidth <= el.scrollLeft + el.clientWidth;
    // Coming back from the calendar the strip is new: jump straight to the day, no long slide
    if (!fullyVisible) el.scrollTo({ left: Math.max(0, left - CHIP_GAP * 4), behavior: stripWasHidden.current ? 'auto' : 'smooth' });
    stripWasHidden.current = false;
    syncScroll();
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [selectedDate, calendarOpen]);

  // One tap moves by what the strip shows, so no day is skipped
  const page = (dir: 1 | -1) => {
    const el = stripRef.current;
    if (!el) return;
    const perPage = Math.max(1, Math.floor(el.clientWidth / STRIDE));
    el.scrollBy({ left: dir * perPage * STRIDE, behavior: 'smooth' });
  };

  const openCalendar = () => {
    setCalendarOpen(true);
    // The calendar marks the days with openings: check the whole window
    onNeedDays(days.length);
  };
  const closeCalendar = () => {
    setCalendarOpen(false);
    calendarButtonRef.current?.focus();
  };
  useEffect(() => {
    if (!calendarOpen) return;
    const root = calendarRef.current;
    (root?.querySelector<HTMLElement>('[aria-pressed="true"]') ?? root?.querySelector<HTMLElement>('button'))?.focus();
  }, [calendarOpen]);
  const months = useMemo(() => buildMonthGrids(days, format.weekStart), [days, format.weekStart]);

  // Roving focus: arrow keys move between days, Enter / Space picks one
  const onStripKey = (e: KeyboardEvent<HTMLDivElement>) => {
    const keys: Record<string, number> = { ArrowRight: 1, ArrowLeft: -1, ArrowDown: 1, ArrowUp: -1 };
    const delta = keys[e.key];
    const home = e.key === 'Home' ? 0 : e.key === 'End' ? days.length - 1 : null;
    if (delta === undefined && home === null) return;
    const current = (e.target as HTMLElement).closest<HTMLElement>('[data-date]')?.dataset.date;
    const idx = days.findIndex((d) => d.date === current);
    const next = home ?? Math.max(0, Math.min(days.length - 1, idx + (delta ?? 0)));
    const target = stripRef.current?.querySelector<HTMLElement>(`[data-date="${days[next].date}"]`);
    if (target) { e.preventDefault(); target.focus(); }
  };

  // Same in the calendar: arrows move by a day or a week
  const onCalendarKey = (e: KeyboardEvent<HTMLDivElement>) => {
    const keys: Record<string, number> = { ArrowRight: 1, ArrowLeft: -1, ArrowDown: 7, ArrowUp: -7 };
    if (e.key === 'Escape') { e.preventDefault(); e.stopPropagation(); e.nativeEvent.stopImmediatePropagation(); closeCalendar(); return; }
    const delta = keys[e.key];
    if (delta === undefined) return;
    const current = (e.target as HTMLElement).closest<HTMLElement>('[data-cal-date]')?.dataset.calDate;
    const idx = days.findIndex((d) => d.date === current);
    if (idx < 0) return;
    const next = Math.max(0, Math.min(days.length - 1, idx + delta));
    const target = calendarRef.current?.querySelector<HTMLElement>(`[data-cal-date="${days[next].date}"]`);
    if (target) { e.preventDefault(); target.focus(); }
  };

  const monthDay = days[firstVisible] ?? days[0];
  const monthLabel = monthDay ? `${monthDay.monthLong} ${monthDay.year}` : '';
  const tabStopDate = selectedDate ?? days[0]?.date;
  const calendarTabStop = selectedDate && days.some((d) => d.date === selectedDate) ? selectedDate : days[0]?.date;

  const selectedSlots = selectedDate ? slotsByDate[selectedDate] : undefined;
  const selectedInfo = selectedDate ? describeDay(selectedDate, todayStr) : null;
  const isEmpty = !!selectedSlots && selectedSlots.length === 0;
  const allDates = days.map((d) => d.date);
  const nextAvailable = selectedDate && isEmpty ? findNextAvailable(allDates, slotsByDate, selectedDate) : undefined;
  const earlierAvailable = isEmpty && nextAvailable === null ? findNextAvailable(allDates, slotsByDate, null) : undefined;

  // Morning, afternoon and evening are all on screen. A very long day shows the first rows of
  // each part and one link for the rest. A chosen time is never hidden.
  const total = selectedSlots?.length ?? 0;
  const collapsed = total > MANY_TIMES && expandedDate !== selectedDate;
  const groups = groupSlots(selectedSlots ?? []).map((g) => ({
    ...g,
    shown: collapsed && !(selectedTime && g.slots.indexOf(selectedTime) >= TIMES_PER_PART) ? g.slots.slice(0, TIMES_PER_PART) : g.slots,
  }));
  const hiddenTimes = total - groups.reduce((n, g) => n + g.shown.length, 0);
  const span = days.length % 7 === 0 ? `${days.length / 7} weeks` : `${days.length} days`;

  const timeChip = (slot: string) => {
    const selected = slot === selectedTime;
    return (
      <button
        key={slot}
        type="button"
        aria-pressed={selected}
        data-slot={slot}
        onClick={() => onSelectTime(slot)}
        className={`h-12 rounded-xl border text-[15px] font-medium tabular-nums whitespace-nowrap transition-colors active:scale-[0.97] ${FOCUS_RING} ${
          selected ? 'border-transparent' : 'border-gray-200 bg-white text-gray-900 hover:border-gray-400'
        }`}
        style={selected ? { backgroundColor: 'var(--bk-fill)', color: 'var(--bk-on-fill)' } : undefined}
      >
        {formatSlotTime(slot, format)}
      </button>
    );
  };

  return (
    <div>
      {/* ── Month (opens the calendar) + paging arrows ───────────── */}
      <div className="flex items-center justify-between -mt-1 min-h-[44px]">
        <button
          ref={calendarButtonRef}
          type="button"
          onClick={calendarOpen ? closeCalendar : openCalendar}
          aria-expanded={calendarOpen}
          aria-controls="bk-calendar"
          aria-label={calendarOpen ? 'Close the calendar' : `${monthLabel}. Open the calendar to jump to a date`}
          data-testid="calendar-toggle"
          className={`-ml-2 h-11 px-2 inline-flex items-center gap-2 rounded-xl text-[15px] font-semibold text-gray-900 hover:bg-gray-50 transition-colors ${FOCUS_RING}`}
        >
          <CalendarDays className="w-[18px] h-[18px]" style={{ color: 'var(--bk-ink)' }} aria-hidden="true" />
          <span>{calendarOpen ? 'Choose a date' : monthLabel}</span>
          {!calendarOpen && <ChevronDown className="w-4 h-4 text-gray-500" aria-hidden="true" />}
        </button>
        {calendarOpen ? (
          <button type="button" onClick={closeCalendar} aria-label="Close the calendar" className={`${ARROW} -mr-1`}>
            <span className={ARROW_DISC}><X className="w-[18px] h-[18px]" aria-hidden="true" /></span>
          </button>
        ) : (
          <div className="flex items-center -mr-1">
            <button type="button" onClick={() => page(-1)} disabled={edges.start} aria-label="Earlier days" className={ARROW}>
              <span className={ARROW_DISC}><ChevronLeft className="w-5 h-5" strokeWidth={2.25} aria-hidden="true" /></span>
            </button>
            <button type="button" onClick={() => page(1)} disabled={edges.end} aria-label="Later days" className={ARROW}>
              <span className={ARROW_DISC}><ChevronRight className="w-5 h-5" strokeWidth={2.25} aria-hidden="true" /></span>
            </button>
          </div>
        )}
      </div>

      {calendarOpen ? (
        /* ── Calendar: every bookable day, two taps to any date ───── */
        <div
          id="bk-calendar"
          ref={calendarRef}
          role="group"
          aria-label="Choose a date"
          onKeyDown={onCalendarKey}
          className="mt-1"
          data-testid="booking-calendar"
        >
          <p className="mb-2 text-[12px] text-gray-500 flex items-center gap-x-4 gap-y-0.5 flex-wrap">
            <span>{windowNote}</span>
            <span className="inline-flex items-center gap-1.5">
              <span className="w-1 h-1 rounded-full" style={{ backgroundColor: 'var(--bk-ink)' }} aria-hidden="true" />
              Days with openings
            </span>
          </p>
          <div className="grid grid-cols-7 text-center text-[11px] font-medium text-gray-500" aria-hidden="true">
            {weekdayHeaders(format).map((d) => <span key={d.long} className="py-1">{d.short}</span>)}
          </div>
          {months.map((month) => (
            <div key={month.key} className="mt-2">
              <p className="text-[13px] font-semibold text-gray-900">{month.label}</p>
              {month.weeks.map((week, w) => (
                <div key={w} className="grid grid-cols-7">
                  {week.map((d, c) => {
                    if (!d) return <span key={c} aria-hidden="true" />;
                    const slots = slotsByDate[d.date];
                    const open = !!slots && slots.length > 0;
                    const empty = !!slots && slots.length === 0;
                    const selected = d.date === selectedDate;
                    return (
                      <button
                        key={d.date}
                        type="button"
                        aria-pressed={selected}
                        tabIndex={d.date === calendarTabStop ? 0 : -1}
                        data-cal-date={d.date}
                        data-state={empty ? 'empty' : open ? 'open' : 'loading'}
                        aria-label={`${d.relative ? `${d.relative}, ` : ''}${formatLongDay(d.date, format)}${empty ? ', no availability' : open ? ', available' : ''}`}
                        onClick={() => { onSelectDay(d.date, 'calendar'); closeCalendar(); }}
                        className={`group relative h-[42px] flex items-center justify-center rounded-full ${FOCUS_RING}`}
                      >
                        <span
                          className={`w-9 h-9 pb-px flex items-center justify-center rounded-full text-[15px] tabular-nums transition-colors ${
                            selected ? 'font-semibold' : empty ? 'text-gray-300' : open ? 'font-semibold text-gray-900 group-hover:bg-gray-100' : 'text-gray-500'
                          } ${d.date === todayStr && !selected ? 'ring-1 ring-inset ring-gray-300' : ''}`}
                          style={selected ? { backgroundColor: 'var(--bk-fill)', color: 'var(--bk-on-fill)' } : undefined}
                        >
                          {d.day}
                        </span>
                        {open && !selected && (
                          <span className="absolute bottom-[2px] w-1 h-1 rounded-full" style={{ backgroundColor: 'var(--bk-ink)' }} aria-hidden="true" />
                        )}
                      </button>
                    );
                  })}
                </div>
              ))}
            </div>
          ))}
        </div>
      ) : (
        <>
          {/* ── Day strip ─────────────────────────────────────────── */}
          <div
            ref={stripRef}
            onScroll={syncScroll}
            onKeyDown={onStripKey}
            role="radiogroup"
            aria-label="Choose a day"
            className="relative flex overflow-x-auto -mx-5 px-5 md:-mx-8 md:px-8 py-1 snap-x scroll-pl-5 md:scroll-pl-8 [&::-webkit-scrollbar]:hidden"
            style={{ gap: CHIP_GAP, scrollbarWidth: 'none' }}
          >
            {days.map((d, i) => {
              const slots = slotsByDate[d.date];
              const loading = i < requestedCount && slots === undefined;
              const empty = slots !== undefined && slots.length === 0;
              const selected = d.date === selectedDate;
              return (
                <button
                  key={d.date}
                  type="button"
                  role="radio"
                  aria-checked={selected}
                  tabIndex={d.date === tabStopDate ? 0 : -1}
                  data-date={d.date}
                  data-state={empty ? 'empty' : loading ? 'loading' : 'open'}
                  onClick={() => onSelectDay(d.date, 'strip')}
                  aria-label={`${d.relative ? `${d.relative}, ` : ''}${formatLongDay(d.date, format)}${empty ? ', no availability' : ''}`}
                  className={`snap-start flex-shrink-0 flex flex-col items-center justify-center gap-1.5 rounded-2xl transition-colors ${FOCUS_RING} ${
                    selected ? '' : empty ? 'text-gray-300' : 'text-gray-900 hover:bg-gray-50'
                  }`}
                  style={{
                    width: CHIP_W, height: 64,
                    ...(selected ? { backgroundColor: 'var(--bk-fill)', color: 'var(--bk-on-fill)' } : {}),
                  }}
                >
                  <span className={`text-[11px] font-medium leading-none ${selected ? '' : empty ? '' : 'text-gray-500'}`}>
                    {d.relative === 'Today' ? 'Today' : d.weekday}
                  </span>
                  <span className="text-lg font-semibold leading-none tabular-nums">{d.day}</span>
                </button>
              );
            })}
            {/* The end of the calendar, said in plain words where the strip stops */}
            <div
              aria-hidden="true"
              data-testid="strip-end"
              className="flex-shrink-0 flex items-center ml-1 pl-3 border-l border-gray-200 text-[12px] leading-snug text-gray-500"
              style={{ width: 124, height: 64 }}
            >
              {windowNote}
            </div>
          </div>
          <p className="sr-only" aria-live="polite">{edges.end ? `${windowNote}.` : ''}</p>

          {timezoneNote && <p className="mt-4 text-[13px] text-gray-500">{timezoneNote}</p>}

          {/* ── Times ─────────────────────────────────────────────── */}
          <div className="mt-6" aria-live="polite" aria-busy={selectedSlots === undefined}>
            {selectedInfo && (
              <h3 className="text-[15px] font-semibold text-gray-900 mb-3" data-testid="selected-day">
                {selectedInfo.relative ? `${selectedInfo.relative}, ` : ''}{formatLongDay(selectedInfo.date, format)}
              </h3>
            )}

            {selectedSlots === undefined ? (
              <SlotsSkeleton />
            ) : isEmpty ? (
              <div className="py-8 text-center" data-testid="no-availability">
                <p className="font-semibold text-gray-900">No openings on this day</p>
                {nextAvailable === undefined && earlierAvailable === undefined ? (
                  <p className="mt-1 text-sm text-gray-500">Looking for the next opening…</p>
                ) : nextAvailable ? (
                  <NextButton date={nextAvailable} todayStr={todayStr} format={format} onClick={() => onSelectDay(nextAvailable, 'next_available')} />
                ) : earlierAvailable ? (
                  <>
                    <p className="mt-1 text-sm text-gray-500">Nothing later in the next {span}. There is an earlier opening.</p>
                    <NextButton date={earlierAvailable} todayStr={todayStr} format={format} onClick={() => onSelectDay(earlierAvailable, 'next_available')} />
                  </>
                ) : (
                  <p className="mt-1 text-sm text-gray-500">
                    No openings in the next {span}. Please check back soon.
                  </p>
                )}
                {onJoinWaitlist && (
                  <div className="mt-6 pt-5 border-t border-gray-100" data-testid="waitlist-offer">
                    <p className="text-sm text-gray-600">Want this day? Get an email if a spot opens.</p>
                    <button
                      type="button"
                      onClick={onJoinWaitlist}
                      className={`mt-3 inline-flex items-center justify-center h-11 px-5 rounded-full text-sm font-semibold transition-opacity hover:opacity-90 ${FOCUS_RING}`}
                      style={{ backgroundColor: 'var(--bk-fill)', color: 'var(--bk-on-fill)' }}
                    >
                      Join the waitlist
                    </button>
                  </div>
                )}
              </div>
            ) : (
              <>
                {groups.map((g, i) => (
                  <div key={g.key} role="group" aria-labelledby={`bk-part-${g.key}`} className={i > 0 ? 'mt-5' : ''}>
                    <p id={`bk-part-${g.key}`} className="text-[13px] font-medium text-gray-500 mb-2">{g.label}</p>
                    <div className="grid grid-cols-3 sm:grid-cols-4 gap-2">
                      {g.shown.map(timeChip)}
                    </div>
                  </div>
                ))}
                {hiddenTimes > 0 && (
                  <button
                    type="button"
                    onClick={() => setExpandedDate(selectedDate)}
                    className={`mt-3 min-h-[44px] text-sm font-semibold underline underline-offset-4 decoration-gray-300 hover:decoration-current rounded ${FOCUS_RING}`}
                    style={{ color: 'var(--bk-ink)' }}
                  >
                    Show all {total} times
                  </button>
                )}
              </>
            )}
          </div>
        </>
      )}
    </div>
  );
}

function NextButton({ date, todayStr, format, onClick }: { date: string; todayStr: string; format: ClientFormat; onClick: () => void }) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={`mt-4 inline-flex items-center gap-2 h-11 px-5 rounded-full border border-gray-200 text-sm font-semibold hover:border-gray-400 transition-colors ${FOCUS_RING}`}
      style={{ color: 'var(--bk-ink)' }}
    >
      Next available: {shortDayLabel(date, todayStr, format)}
      <ArrowRight className="w-4 h-4" aria-hidden="true" />
    </button>
  );
}

function SlotsSkeleton() {
  return (
    <div data-testid="slots-skeleton">
      <span className="sr-only">Checking availability</span>
      <div className="grid grid-cols-3 sm:grid-cols-4 gap-2" aria-hidden="true">
        {Array.from({ length: 6 }).map((_, i) => (
          <div key={i} className="h-12 rounded-xl bg-gray-100 animate-pulse" />
        ))}
      </div>
    </div>
  );
}
