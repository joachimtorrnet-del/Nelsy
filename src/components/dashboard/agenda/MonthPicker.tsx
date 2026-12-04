import { useEffect, useRef, useState } from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { addMonths, dayOfWeek, formatDay, monthGrid, monthKey } from '../../../lib/agenda';
import type { DayKey } from '../../../lib/agenda';

interface MonthPickerProps {
  selected: DayKey;
  today: DayKey;
  /** 0 = Sunday, 1 = Monday: same first day as the week strip. */
  weekStartsOn: number;
  /** Number of appointments per day, for the dots. */
  counts: Map<DayKey, number>;
  closed: Set<DayKey>;
  onPick: (day: DayKey) => void;
  onClose: () => void;
}

/**
 * A month calendar that drops under the agenda title, to jump to any date in two taps.
 * A tap outside or Escape closes it.
 */
export default function MonthPicker({ selected, today, weekStartsOn, counts, closed, onPick, onClose }: MonthPickerProps) {
  const [month, setMonth] = useState(() => monthKey(selected));
  const panelRef = useRef<HTMLDivElement>(null);
  const onCloseRef = useRef(onClose);
  useEffect(() => { onCloseRef.current = onClose; }, [onClose]);

  useEffect(() => {
    panelRef.current?.focus({ preventScroll: true });
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.stopPropagation();
        onCloseRef.current();
      }
    };
    const onPointer = (e: PointerEvent) => {
      const target = e.target as HTMLElement | null;
      // The title button toggles the calendar itself.
      if (panelRef.current?.contains(target) || target?.closest('[data-month-picker-toggle]')) return;
      onCloseRef.current();
    };
    document.addEventListener('keydown', onKey);
    document.addEventListener('pointerdown', onPointer);
    return () => {
      document.removeEventListener('keydown', onKey);
      document.removeEventListener('pointerdown', onPointer);
    };
  }, []);

  const weeks = monthGrid(month, weekStartsOn);
  const title = formatDay(`${month}-01`, { month: 'long', year: 'numeric' });

  return (
    <div
      ref={panelRef}
      role="dialog"
      aria-label="Choose a date"
      tabIndex={-1}
      className="absolute left-3 top-[54px] z-30 w-[min(21.5rem,calc(100vw-1.5rem))] rounded-3xl border border-gray-100 bg-white p-3 shadow-xl shadow-black/10 focus:outline-none lg:left-8 lg:top-[68px]"
    >
      <div className="flex items-center justify-between pl-2">
        <p className="text-[16px] font-bold tracking-tight text-[#1A1A1A]" aria-live="polite">{title}</p>
        <div className="flex items-center">
          <button type="button" onClick={() => setMonth((m) => addMonths(m, -1))} aria-label="Previous month"
            className="flex h-11 w-11 items-center justify-center rounded-full text-gray-500 transition hover:bg-gray-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1A1A1A]">
            <ChevronLeft className="h-5 w-5" />
          </button>
          <button type="button" onClick={() => setMonth((m) => addMonths(m, 1))} aria-label="Next month"
            className="flex h-11 w-11 items-center justify-center rounded-full text-gray-500 transition hover:bg-gray-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1A1A1A]">
            <ChevronRight className="h-5 w-5" />
          </button>
        </div>
      </div>

      <div className="grid grid-cols-7" aria-hidden="true">
        {weeks[0].map((day) => (
          <span key={dayOfWeek(day)} className="pb-1 text-center text-[11px] font-semibold uppercase tracking-wide text-gray-400">
            {formatDay(day, { weekday: 'short' }).slice(0, 2)}
          </span>
        ))}
      </div>

      <div className="grid grid-cols-7" role="group" aria-label={title}>
        {weeks.flat().map((day) => {
          const inMonth = monthKey(day) === month;
          const isSelected = day === selected;
          const isToday = day === today;
          const count = counts.get(day) ?? 0;
          const isClosed = closed.has(day);
          return (
            <button
              key={day}
              type="button"
              onClick={() => onPick(day)}
              aria-pressed={isSelected}
              aria-current={isToday ? 'date' : undefined}
              aria-label={`${formatDay(day, { weekday: 'long', month: 'long', day: 'numeric' })}${isToday ? ', today' : ''}, ${
                isClosed ? 'day off' : count === 0 ? 'no bookings' : `${count} booking${count === 1 ? '' : 's'}`
              }`}
              className="group flex h-11 flex-col items-center justify-center focus-visible:outline-none"
            >
              <span className={`flex h-9 w-9 items-center justify-center rounded-full text-[15px] font-semibold tabular-nums transition group-focus-visible:ring-2 group-focus-visible:ring-[#1A1A1A] ${
                isSelected ? 'bg-[#1A1A1A] text-white'
                  : isToday ? 'text-[#F52B8C] group-hover:bg-gray-100'
                  : !inMonth || isClosed ? 'text-gray-300 group-hover:bg-gray-100'
                  : 'text-[#1A1A1A] group-hover:bg-gray-100'
              }`}>
                {Number(day.slice(8))}
              </span>
              <span className={`-mt-1 h-1 w-1 rounded-full ${count > 0 && !isSelected ? 'bg-[#F52B8C]' : 'bg-transparent'}`} aria-hidden="true" />
            </button>
          );
        })}
      </div>
    </div>
  );
}
