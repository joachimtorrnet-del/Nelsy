import { Star } from 'lucide-react';
import type { ProductsTone } from './StudioProducts';
import { reviewsToShow, usePublicFollowups } from '@/lib/followups';

interface Props {
  profileId: string;
  /** Template colours (from NelsyTheme), same tone object as the Shop section. */
  tone: ProductsTone;
  padding?: string;
}

function Stars({ rating, size, color, empty }: { rating: number; size: number; color: string; empty: string }) {
  return (
    <span style={{ display: 'inline-flex', gap: 2 }} aria-hidden="true">
      {[1, 2, 3, 4, 5].map((s) => (
        <Star key={s} size={size} strokeWidth={1.8} style={{ color: s <= Math.round(rating) ? color : empty, fill: s <= Math.round(rating) ? color : 'transparent' }} />
      ))}
    </span>
  );
}

function shortDate(iso: string): string {
  return new Date(iso).toLocaleDateString('en-US', { month: 'short', year: 'numeric' });
}

/**
 * Client reviews collected after real visits (booking_reviews). Shown on every template, only when
 * the studio has at least 3 visible reviews; nothing renders otherwise. Demo studios show
 * fictional examples, labelled as such.
 */
export function StudioReviews({ profileId, tone, padding = '0 16px' }: Props) {
  const followups = usePublicFollowups(profileId);
  const reviews = reviewsToShow(followups);
  if (!reviews) return null;
  const demo = followups?.demo === true;

  return (
    <section id="nelsy-reviews" style={{ padding, margin: '20px 0 8px' }} aria-label="Client reviews">
      <div style={{ display: 'flex', alignItems: 'baseline', justifyContent: 'space-between', gap: 8, margin: '0 0 10px' }}>
        <p style={{ fontSize: 17, fontWeight: 800, color: tone.text, letterSpacing: '-0.02em', margin: 0 }}>Reviews</p>
        <p style={{ display: 'flex', alignItems: 'center', gap: 6, margin: 0, fontSize: 13, color: tone.muted }}>
          <Stars rating={reviews.average} size={14} color={tone.accent} empty={tone.muted} />
          <span>
            <strong style={{ color: tone.text }}>{reviews.average.toFixed(1)}</strong>
            {' '}· {reviews.count} review{reviews.count === 1 ? '' : 's'}
          </span>
        </p>
      </div>
      {demo && (
        <p style={{ fontSize: 12, color: tone.muted, margin: '-4px 0 10px' }}>Example reviews for this demo page.</p>
      )}
      <ul style={{ listStyle: 'none', margin: 0, padding: 0, display: 'grid', gap: 8 }}>
        {reviews.items.slice(0, 4).map((r) => (
          <li
            key={r.id}
            style={{
              backgroundColor: tone.cardBg, border: `1px solid ${tone.cardBorder}`, borderRadius: 16, padding: '12px 14px',
              backdropFilter: tone.cardBlur, WebkitBackdropFilter: tone.cardBlur, boxShadow: '0 1px 6px rgba(0,0,0,0.04)',
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 8 }}>
              <span style={{ display: 'flex', alignItems: 'center', gap: 8, minWidth: 0 }}>
                <Stars rating={r.rating} size={13} color={tone.accent} empty={tone.muted} />
                <span className="sr-only">{r.rating} out of 5</span>
                <span style={{ fontSize: 13, fontWeight: 700, color: tone.text, overflow: 'hidden', whiteSpace: 'nowrap', textOverflow: 'ellipsis' }}>
                  {r.name}
                </span>
              </span>
              <span style={{ fontSize: 12, color: tone.muted, flexShrink: 0 }}>{shortDate(r.created_at)}</span>
            </div>
            {r.comment && (
              <p style={{
                fontSize: 13.5, lineHeight: 1.5, color: tone.text, margin: '6px 0 0', whiteSpace: 'pre-line', overflowWrap: 'anywhere',
                display: '-webkit-box', WebkitLineClamp: 5, WebkitBoxOrient: 'vertical', overflow: 'hidden',
              }}>
                {r.comment}
              </p>
            )}
            {r.service && <p style={{ fontSize: 12, color: tone.muted, margin: '6px 0 0' }}>{r.service}</p>}
          </li>
        ))}
      </ul>
    </section>
  );
}
