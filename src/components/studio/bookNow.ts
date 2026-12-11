import type { Merchant, Service } from '@/types';

/**
 * What the page's main "Book now" button does:
 *  - one service: open its booking straight away
 *  - several: bring the list on screen and flash each service once, so the tap always has a
 *    visible effect, including when the list was already in view (a scroll would do nothing)
 *  - a template without the list on the page: open the first service
 */
export function bookNow(merchant: Merchant, open: (service: Service) => void, accent = '#F52B8C') {
  const services = merchant.services;
  if (services.length === 1) { open(services[0]); return; }
  const list = document.getElementById('nelsy-services');
  if (!list) { if (services[0]) open(services[0]); return; }

  const top = list.getBoundingClientRect().top;
  const inView = top >= 0 && top < window.innerHeight * 0.55;
  if (!inView) list.scrollIntoView({ behavior: 'smooth', block: 'start' });

  const ring = /^#[0-9a-f]{6}$/i.test(accent) ? accent : '#F52B8C';
  window.setTimeout(() => {
    const cards = Array.from(list.children) as HTMLElement[];
    cards.forEach((card, i) => {
      try {
        card.animate(
          [
            { boxShadow: `0 0 0 0 ${ring}00`, transform: 'scale(1)' },
            { boxShadow: `0 0 0 4px ${ring}66`, transform: 'scale(1.015)' },
            { boxShadow: `0 0 0 0 ${ring}00`, transform: 'scale(1)' },
          ],
          { duration: 520, delay: i * 70, easing: 'ease-out' },
        );
      } catch { /* animation not supported: the scroll is enough */ }
    });
  }, inView ? 0 : 420);
}

/**
 * Space to leave under the last thing on a live page so the fixed "Book now" bar never covers it:
 * the bar is 72 px tall plus the iPhone home-indicator area, and 24 px of air above it.
 */
export const STICKY_BOOK_CLEARANCE = 'calc(96px + env(safe-area-inset-bottom, 0px))';

/**
 * Width of a live page: one phone-sized column, centred on a wide screen. The page (Studio.tsx)
 * and the fixed "Book now" bar share it, so the bar never spans the whole window on a computer.
 */
export const STUDIO_COLUMN_CLASS = 'w-full max-w-[480px] md:max-w-[560px]';
