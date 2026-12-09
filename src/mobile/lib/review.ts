import { InAppReview } from '@capacitor-community/in-app-review';
import { track } from '@/lib/analytics';
import { isNative, openExternal, platform, prefs } from './native';

/**
 * App Store ratings (guideline 5.6.1): only Apple's own prompt, never a custom "Do you like Nelsy?"
 * screen and never a filter that asks only happy users. Apple decides whether the prompt really
 * shows and caps it at 3 times a year per person, so we only ask at moments of success.
 *
 * Moments (call sites): right after the payout celebration, at the 3rd booking, when the setup
 * checklist is complete. Never in the first days after the first launch, at most once per reason,
 * and at least 120 days between two asks from our side.
 */
export type ReviewMoment = 'payout' | 'bookings_3' | 'setup_done';

export const APP_STORE_ID = '6843351642';
const FIRST_OPEN = 'review-first-open';
const LAST_ASK = 'review-last-ask';
const DONE_PREFIX = 'review-asked-';
const MIN_DAYS_AFTER_FIRST_OPEN = 3;
const MIN_DAYS_BETWEEN_ASKS = 120;
const DAY = 24 * 60 * 60 * 1000;

/** Pure rule, tested: may we ask now? */
export function mayAskForReview(input: { now: number; firstOpen: number | null; lastAsk: number | null; alreadyAskedForThisMoment: boolean }): boolean {
  if (input.alreadyAskedForThisMoment) return false;
  if (input.firstOpen === null || input.now - input.firstOpen < MIN_DAYS_AFTER_FIRST_OPEN * DAY) return false;
  if (input.lastAsk !== null && input.now - input.lastAsk < MIN_DAYS_BETWEEN_ASKS * DAY) return false;
  return true;
}

/** Remembers the first launch of the app on this phone (called once at startup). */
export async function noteFirstOpen() {
  if (!isNative()) return;
  if ((await prefs.get<number | null>(FIRST_OPEN, null)) === null) await prefs.set(FIRST_OPEN, Date.now());
}

/** Shows Apple's rating prompt if this is a good moment. iPhone app only; never throws. */
export async function maybeAskForReview(moment: ReviewMoment) {
  try {
    if (!isNative() || platform() !== 'ios') return;
    const now = Date.now();
    const ok = mayAskForReview({
      now,
      firstOpen: await prefs.get<number | null>(FIRST_OPEN, null),
      lastAsk: await prefs.get<number | null>(LAST_ASK, null),
      alreadyAskedForThisMoment: await prefs.get<boolean>(DONE_PREFIX + moment, false),
    });
    if (!ok) return;
    await prefs.set(DONE_PREFIX + moment, true);
    await prefs.set(LAST_ASK, now);
    track('app_review_prompt', { moment });
    // Leave a beat after the screen that triggered it (confetti, a closing sheet).
    setTimeout(() => { InAppReview.requestReview().catch(() => undefined); }, 1200);
  } catch {
    /* a rating prompt is never worth an error */
  }
}

/** "Rate Nelsy" in Settings: the App Store page, review sheet open. Allowed at any time (user's choice). */
export function openAppStoreReview() {
  track('app_review_link', {});
  openExternal(`https://apps.apple.com/app/id${APP_STORE_ID}?action=write-review`);
}
