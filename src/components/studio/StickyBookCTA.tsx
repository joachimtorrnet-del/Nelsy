import { useBookingStore } from '@/store/bookingStore';
import type { Merchant } from '@/types';
import { STUDIO_COLUMN_CLASS } from './bookNow';
import { NelsyBar } from './PlgCTA';

interface Props {
  merchant: Merchant;
  /** Kept for the templates that pass it; the page no longer has a fixed "Book now" bar. */
  show?: boolean;
}

/**
 * The only thing fixed at the bottom of a live page: the Nelsy bar ("Try 14 days free", like
 * Stan's). The pro's own "Book now" buttons live in the page itself, so the page stays clear.
 * While the booking sheet is open the bar steps aside.
 */
export function StickyBookCTA({ merchant }: Props) {
  const { isOpen } = useBookingStore();
  if (isOpen) return null;

  return (
    // As wide as the page column: full width on a phone, a centred column on a computer.
    // The fixed frame lets taps through on both sides.
    <div
      style={{
        position: 'fixed', bottom: 0, left: 0, right: 0, zIndex: 35,
        display: 'flex', justifyContent: 'center', pointerEvents: 'none',
      }}
    >
      <div
        className={STUDIO_COLUMN_CLASS}
        style={{ padding: '0 12px', paddingBottom: 'calc(10px + env(safe-area-inset-bottom, 0px))' }}
      >
        <NelsyBar profileId={merchant.id} />
      </div>
    </div>
  );
}
