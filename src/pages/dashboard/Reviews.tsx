import { useCallback, useEffect, useState } from 'react';
import { Eye, EyeOff, Star } from 'lucide-react';
import Toast from '../../components/dashboard/Toast';
import { useToast } from '../../hooks/useToast';
import { track } from '../../lib/analytics';
import { MIN_VISIBLE_REVIEWS, followupsApi, summarizeReviews } from '../../lib/followups';
import type { FollowupsApi, ProReview } from '../../lib/followups';

interface Props {
  profile: { id?: string } | null;
  /** Data source. The app demo and the dev sandbox pass an in-memory one. */
  api?: FollowupsApi;
  /** The app shows its own screen title. */
  hideTitle?: boolean;
}

function Stars({ rating, size = 16 }: { rating: number; size?: number }) {
  return (
    <span className="inline-flex gap-0.5" aria-label={`${rating} out of 5`}>
      {[1, 2, 3, 4, 5].map((n) => (
        <Star key={n} style={{ width: size, height: size, color: '#F52B8C', fill: n <= Math.round(rating) ? '#F52B8C' : 'transparent' }} strokeWidth={1.7} aria-hidden="true" />
      ))}
    </span>
  );
}

/**
 * Reviews clients left after a visit (link in their follow-up email). The pro can hide a review
 * from her page, never edit it. Her page shows the average and the latest reviews from 3 visible.
 */
export default function Reviews({ profile, api = followupsApi, hideTitle = false }: Props) {
  const [reviews, setReviews] = useState<ProReview[]>([]);
  const [state, setState] = useState<'loading' | 'ready' | 'error'>('loading');
  const [busyId, setBusyId] = useState<string | null>(null);
  const { toast, showSuccess, showError, hideToast } = useToast();
  const profileId = profile?.id;

  const load = useCallback(async () => {
    if (!profileId) return;
    try {
      setReviews(await api.listReviews(profileId));
      setState('ready');
    } catch {
      setState('error');
    }
  }, [api, profileId]);
  useEffect(() => { void load(); }, [load]);

  const toggle = async (r: ProReview) => {
    setBusyId(r.id);
    try {
      await api.setReviewHidden(r.id, !r.is_hidden);
      setReviews((list) => list.map((x) => (x.id === r.id ? { ...x, is_hidden: !r.is_hidden } : x)));
      track('review_visibility_changed', { hidden: !r.is_hidden });
      showSuccess(r.is_hidden ? 'Review shown on your page' : 'Review hidden from your page');
    } catch {
      showError('Could not save. Try again.');
    } finally {
      setBusyId(null);
    }
  };

  const s = summarizeReviews(reviews);
  const missing = Math.max(0, MIN_VISIBLE_REVIEWS - s.visibleCount);

  return (
    <div className="px-4 py-6 lg:px-8 max-w-3xl">
      {!hideTitle && <h1 className="text-2xl font-bold tracking-tight text-[#1A1A1A]">Reviews</h1>}
      <p className={`${hideTitle ? '' : 'mt-1'} text-[15px] text-gray-600`}>
        After a visit, your clients get one email asking for a rating. You can hide a review from your page, not edit it.
      </p>

      {state === 'loading' ? (
        <div className="mt-6 space-y-3 animate-pulse" aria-busy="true" aria-label="Loading reviews">
          <div className="h-24 rounded-2xl bg-gray-100" />
          <div className="h-20 rounded-2xl bg-gray-100" />
        </div>
      ) : state === 'error' ? (
        <div className="mt-6 rounded-2xl bg-gray-50 p-5">
          <p className="font-semibold text-[#1A1A1A]">Your reviews did not load.</p>
          <button type="button" onClick={() => { setState('loading'); void load(); }} className="mt-3 h-11 rounded-full bg-[#1A1A1A] px-5 text-sm font-semibold text-white">
            Try again
          </button>
        </div>
      ) : (
        <>
          <div className="mt-5 flex flex-wrap items-center gap-x-6 gap-y-3 rounded-2xl bg-[#FAF7F7] p-5">
            <div>
              <p className="text-4xl font-bold tracking-tight text-[#1A1A1A]">{s.visibleCount ? s.average.toFixed(1) : '-'}</p>
              <Stars rating={s.average} />
            </div>
            <div className="min-w-0 flex-1 text-[14px] leading-relaxed text-gray-600">
              <p><span className="font-semibold text-[#1A1A1A]">{s.count}</span> review{s.count === 1 ? '' : 's'}{s.count !== s.visibleCount ? `, ${s.count - s.visibleCount} hidden` : ''}</p>
              <p>
                {s.showOnPage
                  ? 'Your page shows your average and your latest visible reviews.'
                  : `Your page shows reviews from ${MIN_VISIBLE_REVIEWS} visible ones: ${missing} more to go.`}
              </p>
            </div>
          </div>

          {reviews.length === 0 ? (
            <p className="mt-6 text-[15px] text-gray-500">No reviews yet. They arrive after your next appointments.</p>
          ) : (
            <ul className="mt-5 space-y-3">
              {reviews.map((r) => (
                <li key={r.id} className={`rounded-2xl border p-4 ${r.is_hidden ? 'border-dashed border-gray-200 bg-gray-50' : 'border-gray-100 bg-white'}`}>
                  <div className="flex items-start justify-between gap-3">
                    <div className="min-w-0">
                      <div className="flex flex-wrap items-center gap-x-2 gap-y-1">
                        <Stars rating={r.rating} size={15} />
                        <span className="text-[15px] font-semibold text-[#1A1A1A]">{r.reviewer_name}</span>
                        {r.is_hidden && <span className="rounded-full bg-gray-200 px-2 py-0.5 text-[12px] font-semibold text-gray-600">Hidden</span>}
                      </div>
                      <p className="mt-0.5 text-[13px] text-gray-500">
                        {r.service_name ? `${r.service_name} · ` : ''}
                        {new Date(r.created_at).toLocaleDateString('en-US', { day: 'numeric', month: 'short', year: 'numeric' })}
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => void toggle(r)}
                      disabled={busyId === r.id}
                      className="inline-flex h-10 flex-shrink-0 items-center gap-1.5 rounded-full border border-gray-200 bg-white px-3.5 text-[13px] font-semibold text-[#1A1A1A] transition hover:bg-gray-50 disabled:opacity-40"
                    >
                      {r.is_hidden ? <><Eye className="h-4 w-4" aria-hidden="true" /> Show</> : <><EyeOff className="h-4 w-4" aria-hidden="true" /> Hide</>}
                    </button>
                  </div>
                  {r.comment && <p className="mt-2 whitespace-pre-line break-words text-[15px] leading-relaxed text-gray-800">{r.comment}</p>}
                </li>
              ))}
            </ul>
          )}
        </>
      )}
      {toast && <Toast type={toast.type} message={toast.message} onClose={hideToast} />}
    </div>
  );
}
