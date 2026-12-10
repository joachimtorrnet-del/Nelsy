// Website signup (/onboarding): where a signed-in account resumes, and how its answers are read and
// merged. Pure functions (no Supabase, no browser), tested in src/lib/__tests__/onboardingResume.test.ts.
//
// The rule:
//   1. Only accounts created through this signup flow resume inside it. They are recognised by the
//      marker written at account creation (onboarding_answers.source) or by the placeholder name the
//      signup gives the profile until the "Share your details" screen (full_name === slug).
//   2. Every other account (created before this flow: a real name, no marker) goes straight to the
//      trial screen, as before. It is never asked for a phone number or for the questions.
//   3. A flow account resumes at the first step it has not completed:
//      details (name still the placeholder; the phone is optional) → the first unanswered question →
//      referral (questions answered, not finished) → trial (answered_at set).
import { CATEGORIES, QUESTIONS } from '../components/onboarding/choices';
import type { CategoryId, QuestionStep } from '../components/onboarding/choices';

export const RESUME_STEPS = ['details', 'categories', 'booking_method', 'clients_per_week', 'first_goal', 'referral', 'trial'] as const;
export type ResumeStep = (typeof RESUME_STEPS)[number];

/** The profile columns the decision reads. */
export interface ResumeProfile {
  slug?: string | null;
  full_name?: string | null;
  phone?: string | null;
  onboarding_answers?: unknown;
}

export interface SignupAnswers {
  categories: CategoryId[];
  booking_method: string;
  clients_per_week: string;
  first_goal: string;
  referred_by: string;
  /** Account created through the signup flow (website marker, or the app once it finished). */
  started: boolean;
  /** "Share your details" was saved by this flow. */
  detailsSaved: boolean;
  /** The last question screen (referral) was passed. */
  answered: boolean;
}

const QUESTION_KEYS = Object.keys(QUESTIONS) as QuestionStep[];
const CATEGORY_IDS = new Set<string>(CATEGORIES.map((c) => c.id));

const asObject = (raw: unknown): Record<string, unknown> =>
  raw && typeof raw === 'object' && !Array.isArray(raw) ? (raw as Record<string, unknown>) : {};

const text = (v: unknown): string => (typeof v === 'string' ? v : '');

/** Reads profiles.onboarding_answers, dropping anything that is not a known choice. */
export function readSignupAnswers(raw: unknown): SignupAnswers {
  const o = asObject(raw);
  const categories = (Array.isArray(o.categories) ? o.categories : [])
    .filter((c): c is CategoryId => typeof c === 'string' && CATEGORY_IDS.has(c))
    .filter((c, i, all) => all.indexOf(c) === i)
    .slice(0, 2);
  const choice = (q: QuestionStep): string => {
    const v = text(o[q]);
    return QUESTIONS[q].some((c) => c.id === v) ? v : '';
  };
  return {
    categories,
    booking_method: choice('booking_method'),
    clients_per_week: choice('clients_per_week'),
    first_goal: choice('first_goal'),
    referred_by: text(o.referred_by),
    started: !!text(o.source),
    detailsSaved: !!text(o.details_at),
    answered: !!text(o.answered_at),
  };
}

/**
 * The name the signup gives a profile before she types hers: her username, or the defaults of the
 * profile trigger when the metadata is missing.
 */
export function isPlaceholderName(fullName: string | null | undefined, slug: string | null | undefined): boolean {
  const name = (fullName ?? '').trim();
  return name.length < 2 || name === 'User' || (!!slug && name === slug);
}

/** A phone number with at least six digits after the country code. */
export function hasPhone(phone: string | null | undefined): boolean {
  return (phone ?? '').replace(/^\+\d{1,4}\s/, '').replace(/\D/g, '').length >= 6;
}

/** The first step a signed-in account still has to do. null profile (not loaded): the trial screen. */
export function resumeStep(profile: ResumeProfile | null | undefined): ResumeStep {
  if (!profile) return 'trial';
  const a = readSignupAnswers(profile.onboarding_answers);
  const placeholder = isPlaceholderName(profile.full_name, profile.slug) && !a.detailsSaved;
  // Created before this flow existed: straight to the trial screen.
  if (!a.started && !placeholder) return 'trial';
  // The phone is optional (it blocked signups when it was required): only her name brings her back here
  if (placeholder) return 'details';
  // Finished, or an account that only had its details missing (no marker): nothing more to ask.
  if (a.answered || !a.started) return 'trial';
  if (!a.categories.length) return 'categories';
  for (const q of QUESTION_KEYS) if (!a[q]) return q;
  return 'referral';
}

/**
 * onboarding_answers after a signup write. Everything already stored is kept: the dashboard keeps its
 * setup progress in the same column (`setup`), and earlier answers stay until they are answered again.
 */
export function mergeAnswers(current: unknown, patch: Record<string, unknown>): Record<string, unknown> {
  return { ...asObject(current), ...patch };
}

/**
 * "+33 612345678", "+33612345678" or "0612345678" → the dial code and the national digits, for the
 * phone field. The longest known dial code wins; no known code: `fallbackCode` and all the digits.
 */
export function splitPhone(phone: string | null | undefined, dialCodes: readonly string[], fallbackCode: string): { code: string; national: string } {
  const raw = (phone ?? '').trim();
  const spaced = raw.match(/^(\+\d{1,4})\s+(.*)$/);
  if (spaced) return { code: spaced[1], national: spaced[2].replace(/\D/g, '') };
  const digits = raw.replace(/\D/g, '');
  if (raw.startsWith('+')) {
    const code = [...dialCodes].sort((a, b) => b.length - a.length).find((c) => `+${digits}`.startsWith(c));
    if (code) return { code, national: digits.slice(code.length - 1) };
  }
  return { code: fallbackCode, national: digits };
}
