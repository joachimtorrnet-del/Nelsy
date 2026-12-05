import { useCallback, useEffect, useRef, useState } from 'react';
import type { CSSProperties, PointerEvent as ReactPointerEvent } from 'react';

/**
 * Drag to reorder a vertical list with a handle, built on pointer events (touch, pen, mouse).
 *
 * Only the handle starts a drag and it has `touch-action: none`, so the page scrolls normally
 * everywhere else and iOS never has to guess between a scroll and a drag. The handle captures the
 * pointer, the dragged card follows the finger, the others slide out of the way, and the page
 * scrolls by itself near the top or bottom edge. Nothing moves in the DOM until the drop, when
 * `onDrop(listKey, id, toIndex)` is called once.
 */
interface DragState {
  list: string;
  id: string;
  ids: string[];
  from: number;
  to: number;
  dy: number;
  /** Page coordinates of each item at drag start. */
  tops: number[];
  heights: number[];
  gap: number;
}

const EDGE = 96;
const MAX_SPEED = 14;

export function useDragReorder(onDrop: (list: string, id: string, toIndex: number) => void) {
  const items = useRef(new Map<string, HTMLElement>());
  const [drag, setDrag] = useState<DragState | null>(null);
  const live = useRef<{ state: DragState; startY: number; startScroll: number; pointerY: number; raf: number } | null>(null);
  const onDropRef = useRef(onDrop);
  useEffect(() => { onDropRef.current = onDrop; }, [onDrop]);

  const itemRef = useCallback((id: string) => (el: HTMLElement | null) => {
    if (el) items.current.set(id, el);
    else items.current.delete(id);
  }, []);

  const compute = useCallback(() => {
    const l = live.current;
    if (!l) return;
    const s = l.state;
    const dy = l.pointerY - l.startY + (window.scrollY - l.startScroll);
    const center = s.tops[s.from] + s.heights[s.from] / 2 + dy;
    let to = 0;
    s.ids.forEach((_, i) => {
      if (i !== s.from && s.tops[i] + s.heights[i] / 2 < center) to += 1;
    });
    l.state = { ...s, dy, to };
    setDrag(l.state);
  }, []);

  // Auto scroll while the finger rests near an edge of the screen
  const startAutoScroll = useCallback(() => {
    function step() {
      const l = live.current;
      if (!l) return;
      const y = l.pointerY;
      const h = window.innerHeight;
      let speed = 0;
      if (y < EDGE) speed = -MAX_SPEED * ((EDGE - y) / EDGE);
      else if (y > h - EDGE - 60) speed = MAX_SPEED * Math.min(1, (y - (h - EDGE - 60)) / EDGE);
      if (speed) {
        window.scrollBy(0, speed);
        compute();
      }
      l.raf = requestAnimationFrame(step);
    }
    if (live.current) live.current.raf = requestAnimationFrame(step);
  }, [compute]);

  const end = useCallback((commit: boolean) => {
    const l = live.current;
    if (!l) return;
    cancelAnimationFrame(l.raf);
    live.current = null;
    const { list, id, from, to } = l.state;
    setDrag(null);
    if (commit && to !== from) onDropRef.current(list, id, to);
  }, []);

  useEffect(() => () => { if (live.current) cancelAnimationFrame(live.current.raf); }, []);

  /** Props for the drag handle of item `id` in list `list` (ids in display order). */
  const handleProps = (list: string, ids: string[], id: string) => ({
    style: { touchAction: 'none', userSelect: 'none', WebkitUserSelect: 'none', cursor: drag ? 'grabbing' : 'grab' } as CSSProperties,
    onPointerDown: (e: ReactPointerEvent<HTMLElement>) => {
      if (live.current || (e.pointerType === 'mouse' && e.button !== 0)) return;
      e.preventDefault();
      const rects = ids.map((x) => items.current.get(x)?.getBoundingClientRect());
      if (rects.some((r) => !r)) return;
      const tops = rects.map((r) => r!.top + window.scrollY);
      const heights = rects.map((r) => r!.height);
      const gap = ids.length > 1 ? Math.max(0, tops[1] - tops[0] - heights[0]) : 0;
      const from = ids.indexOf(id);
      e.currentTarget.setPointerCapture(e.pointerId);
      const state: DragState = { list, id, ids, from, to: from, dy: 0, tops, heights, gap };
      live.current = { state, startY: e.clientY, startScroll: window.scrollY, pointerY: e.clientY, raf: 0 };
      startAutoScroll();
      setDrag(state);
    },
    onPointerMove: (e: ReactPointerEvent<HTMLElement>) => {
      if (!live.current) return;
      live.current.pointerY = e.clientY;
      compute();
    },
    onPointerUp: () => end(true),
    onPointerCancel: () => end(false),
    onLostPointerCapture: () => end(true),
    onKeyDown: (e: React.KeyboardEvent<HTMLElement>) => {
      // Keyboard and switch control: arrows move the item one place
      const from = ids.indexOf(id);
      if (e.key === 'ArrowUp' && from > 0) { e.preventDefault(); onDropRef.current(list, id, from - 1); }
      if (e.key === 'ArrowDown' && from < ids.length - 1) { e.preventDefault(); onDropRef.current(list, id, from + 1); }
    },
  });

  /** Transform for an item while a drag is running. */
  const itemStyle = (list: string, id: string): CSSProperties => {
    if (!drag || drag.list !== list) return {};
    const i = drag.ids.indexOf(id);
    if (i < 0) return {};
    if (i === drag.from) {
      return {
        transform: `translateY(${drag.dy}px) scale(1.02)`,
        zIndex: 20,
        position: 'relative',
        boxShadow: '0 18px 40px -12px rgba(64,36,56,0.28)',
        transition: 'box-shadow 0.15s ease',
      };
    }
    const shift = drag.heights[drag.from] + drag.gap;
    let y = 0;
    if (drag.from < drag.to && i > drag.from && i <= drag.to) y = -shift;
    if (drag.to < drag.from && i >= drag.to && i < drag.from) y = shift;
    return { transform: `translateY(${y}px)`, transition: 'transform 0.18s ease' };
  };

  return { itemRef, handleProps, itemStyle, dragging: drag };
}
