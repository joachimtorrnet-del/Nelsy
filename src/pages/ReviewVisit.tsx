import { useEffect, useState } from 'react';
import type { ReactNode } from 'react';
import { useParams, useSearchParams } from 'react-router-dom';
import { CheckCircle2, Loader2, Star, XCircle } from 'lucide-react';
import { COMMENT_MAX, loadReviewVisit, submitReview } from '@/lib/followups';
import type { ReviewVisit as Visit } from '@/lib/followups';

const LABELS = ['', 'Poor', 'Fair', 'Good', 'Very good', 'Excellent'];

function visitDate(iso: string, timeZone: string) {
  return new Date(iso).toLocaleDateString('en-US', { weekday: 'long', day: 'numeric', month: 'long', timeZone });
}

/**
 * /review/:token. A client rates a past visit from the link in her follow-up email.
 * One review per visit; the pro can hide it from her page but never edit it.
 */
export default function ReviewVisit() {
  const { token = '' } = useParams<{ token: string }>();
  const [params] = useSearchParams();
  const preset = Number(params.get('rating'));
  const [visit, setVisit] = useState<Visit | null>(null);
  const [state, setState] = useState<'loading' | 'ready' | 'not_found' | 'error'>('loading');
  const [rating, setRating] = useState<number>(Number.isInteger(preset) && preset >= 1 && preset <= 5 ? preset : 0);
  const [hover, setHover] = useState(0);
  const [comment, setComment] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [justSent, setJustSent] = useState(false);

  useEffect(() => {
    let alive = true;
    void loadReviewVisit(token).then((res) => {
      if (!alive) return;
      if (res.kind === 'ok') { setVisit(res.visit); setState('ready'); }
      else setState(res.kind === 'not_found' ? 'not_found' : 'error');
    });
    return () => { alive = false; };
  }, [token]);

  const send = async () => {
    if (!rating || busy) return;
    setBusy(true);
    setError(null);
    const res = await submitReview(token, rating, comment);
    setBusy(false);
    if (res.kind === 'ok') { setVisit(res.visit); setJustSent(true); return; }
    if (res.kind === 'refused' && res.visit) { setVisit(res.visit); return; }
    setError(res.kind === 'error' && res.message ? res.message : 'Your review was not sent. Check your connection and try again.');
  };

  const shell = (children: ReactNode) => (
    <div className="min-h-dvh bg-[#fbf8fa] flex items-start sm:items-center justify-center px-4 py-8 font-sans">
      <div className="w-full max-w-[440px] bg-white rounded-3xl border border-gray-100 shadow-[0_12px_40px_rgba(0,0,0,0.06)] p-5 sm:p-8">
        {children}
      </div>
    </div>
  );

  if (state === 'loading') {
    return shell(
      <div className="flex items-center justify-center py-16" role="status" aria-label="Loading your visit">
        <Loader2 className="h-7 w-7 animate-spin text-[#F52B8C]" />
      </div>,
    );
  }

  if (state !== 'ready' || !visit) {
    return shell(
      <div className="py-6 text-center">
        <XCircle className="mx-auto h-9 w-9 text-gray-300" strokeWidth={1.6} />
        <h1 className="mt-4 text-xl font-bold text-[#1A1A1A]">
          {state === 'not_found' ? 'This link is not valid' : 'We could not load your visit'}
        </h1>
        <p className="mt-2 text-sm text-gray-600">
          {state === 'not_found' ? 'Open the link from your email again.' : 'Check your connection and reload this page.'}
        </p>
      </div>,
    );
  }

  const studioLink = visit.slug ? `/${visit.slug}` : null;
  const header = (
    <>
      <p className="text-sm font-semibold text-[#F52B8C]">{visit.studio}</p>
      <p className="mt-1 text-sm text-gray-500">
        {visit.service ? `${visit.service}, ` : ''}{visitDate(visit.start, visit.timezone)}
      </p>
    </>
  );

  if (visit.state === 'submitted') {
    const r = visit.review;
    return shell(
      <div>
        {header}
        <div className="mt-5 flex items-start gap-2.5 rounded-2xl bg-green-50 border border-green-200 px-4 py-3" role="status">
          <CheckCircle2 className="mt-0.5 h-5 w-5 flex-shrink-0 text-green-600" />
          <p className="text-sm text-green-800">
            <strong>{justSent ? 'Thank you for your review.' : 'You already reviewed this visit.'}</strong>{' '}
            {visit.studio} can see it.
          </p>
        </div>
        {r && (
          <div className="mt-5">
            <div className="flex gap-1" aria-label={`${r.rating} out of 5`}>
              {[1, 2, 3, 4, 5].map((n) => (
                <Star key={n} className="h-6 w-6" strokeWidth={1.6} style={{ color: '#F52B8C', fill: n <= r.rating ? '#F52B8C' : 'transparent' }} aria-hidden="true" />
              ))}
            </div>
            {r.comment && <p className="mt-3 text-[15px] leading-relaxed text-gray-800 whitespace-pre-line break-words">{r.comment}</p>}
          </div>
        )}
        {studioLink && (
          <a href={studioLink} className="mt-6 flex h-12 w-full items-center justify-center rounded-2xl bg-[#1A1A1A] text-[15px] font-bold text-white">
            Book again with {visit.studio}
          </a>
        )}
      </div>,
    );
  }

  if (visit.state !== 'ok') {
    const text = visit.state === 'too_early'
      ? 'You can rate this visit once it has taken place.'
      : visit.state === 'expired'
        ? 'This visit was more than 60 days ago, so it can no longer be reviewed.'
        : 'This visit cannot be reviewed.';
    return shell(
      <div>
        {header}
        <p className="mt-5 text-[15px] text-gray-700">{text}</p>
        {studioLink && (
          <a href={studioLink} className="mt-6 flex h-12 w-full items-center justify-center rounded-2xl border border-gray-200 text-[15px] font-semibold text-[#1A1A1A]">
            Go to {visit.studio}&rsquo;s page
          </a>
        )}
      </div>,
    );
  }

  const shown = hover || rating;
  return shell(
    <div>
      {header}
      <h1 className="mt-5 text-2xl font-bold tracking-tight text-[#1A1A1A]">
        {visit.client_first_name ? `How was your visit, ${visit.client_first_name}?` : 'How was your visit?'}
      </h1>

      <div className="mt-5" role="radiogroup" aria-label="Your rating">
        <div className="flex gap-1.5" onMouseLeave={() => setHover(0)}>
          {[1, 2, 3, 4, 5].map((n) => (
            <button
              key={n}
              type="button"
              role="radio"
              aria-checked={rating === n}
              aria-label={`${n} star${n > 1 ? 's' : ''}, ${LABELS[n]}`}
              onClick={() => setRating(n)}
              onMouseEnter={() => setHover(n)}
              className="flex h-12 w-12 items-center justify-center rounded-xl focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1A1A1A]"
            >
              <Star className="h-9 w-9 transition-colors" strokeWidth={1.5} style={{ color: '#F52B8C', fill: n <= shown ? '#F52B8C' : 'transparent' }} aria-hidden="true" />
            </button>
          ))}
        </div>
        <p className="mt-1 h-5 text-sm font-medium text-gray-600" aria-live="polite">{shown ? LABELS[shown] : 'Tap a star'}</p>
      </div>

      <label htmlFor="rv-comment" className="mt-5 block text-sm font-semibold text-[#1A1A1A]">
        Add a comment <span className="font-normal text-gray-500">(optional)</span>
      </label>
      <textarea
        id="rv-comment"
        value={comment}
        onChange={(e) => setComment(e.target.value.slice(0, COMMENT_MAX))}
        rows={4}
        maxLength={COMMENT_MAX}
        placeholder="What did you like? Anything to improve?"
        className="mt-1.5 w-full rounded-xl border border-gray-300 px-4 py-3 text-base text-gray-900 placeholder-gray-400 outline-none focus:border-[#1A1A1A] focus:ring-2 focus:ring-[#F52B8C]/20"
      />
      <p className="mt-1 text-right text-xs text-gray-400">{comment.length}/{COMMENT_MAX}</p>

      <p className="mt-2 text-[13px] text-gray-500">
        Your first name and the first letter of your last name may appear with your review on {visit.studio}&rsquo;s page.
      </p>

      {error && <p role="alert" className="mt-3 text-sm text-red-600">{error}</p>}

      <button
        type="button"
        onClick={() => void send()}
        disabled={!rating || busy}
        className="mt-5 flex h-[52px] w-full items-center justify-center gap-2 rounded-2xl bg-[#F52B8C] text-base font-bold text-white transition-opacity hover:opacity-90 disabled:bg-gray-200 disabled:text-gray-500"
      >
        {busy ? <><Loader2 className="h-5 w-5 animate-spin" /> Sending…</> : 'Send my review'}
      </button>
    </div>,
  );
}
