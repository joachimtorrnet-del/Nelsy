import { lazy, Suspense, useState, useEffect, useRef } from 'react';
import type { ReactNode } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { ArrowLeft, Mail, User } from 'lucide-react';
import type { User as AuthUser } from '@supabase/supabase-js';
import { supabase } from '../lib/supabase';
import { validatePassword } from '../utils/validation';
import { isReservedSlug } from '@/lib/reservedSlugs';
import { track, identify } from '../lib/analytics';
import { PLANS, TRIAL_DAYS, parsePlanParam, planKey } from '@/lib/plans';
import type { BillingInterval } from '@/lib/plans';
import { saveProfileTimezone } from '@/lib/timezone';
import { saveProfileCurrency } from '@/lib/region';
import { updateProfile } from '@/lib/supabase-queries';
import { SIGNUP_COPY } from '@/i18n/signup';
import type { SignupCopy } from '@/i18n/signup';
import { SITE_COPY } from '@/i18n/site';
import { usePreferredLocale } from '@/i18n/preference';
import { checkTrialEligibility, createTrialCardIntent, startTrial } from '@/lib/trial';
import { claimReferral, claimStoredReferral } from '@/lib/referrals';
import { isPlaceholderName, mergeAnswers, readSignupAnswers, resumeStep, splitPhone } from '@/lib/onboardingResume';
import { Logo } from '@/mobile/components/Logo';
import { MUTED, PillInput, PrimaryPill, TINT, Title } from '@/mobile/components/onboardingUi';
import { INK, PINK } from '@/mobile/lib/constants';
import { COUNTRY_CODES, defaultDialCode } from '@/mobile/lib/countries';
import { CATEGORIES, QUESTIONS, QUESTION_NUMBER, QUESTION_TOTAL } from '@/components/onboarding/choices';
import type { CategoryId, QuestionStep } from '@/components/onboarding/choices';
import { ErrorBox, IntervalSwitch, PasswordField, PhoneField, SlugHint, TextLink, TrialTimeline } from '@/components/onboarding/pieces';
import type { SlugState } from '@/components/onboarding/pieces';
import { cleanUsername } from '@/lib/username';
import { saveSetupState } from '@/lib/setup';
import { suggestEmail } from '@/lib/emailSuggest';

// Website signup: the same screens, order, layout and (in English) wording as the app's signup
// (src/mobile/screens/Onboarding.tsx):
//   signup (username + email + password, account created here) → details (name + phone)
//   → 4 questions (Step 1/5 to 4/5) → referral (Step 5/5) → how your trial works → card form.
// The differences with the app: here the trial always starts with a card, on this page
// (TrialCardForm), nothing goes through Apple, and every step is saved as she goes: a signed-in
// account that comes back resumes at the first step it has not completed (the rule is in
// src/lib/onboardingResume.ts).

/**
 * What the address asked for, read when the page opens (not when this file loads: the page can be
 * opened twice in one visit, with another plan).
 *   ?plan=independent_yearly (legacy ?plan=yearly): plan picked on the landing / pricing page;
 *     unavailable tiers fall back to Independent.
 *   ?next=affiliates (from /affiliates): land on the Referrals tab once the account is ready.
 *   ?resume=1: the account exists (dashboard banner, reminder email, app); sign in first if needed.
 */
function readQuery() {
  let search = '';
  try { search = window.location.search; } catch { /* prerender */ }
  const q = new URLSearchParams(search);
  const selected = parsePlanParam(q.get('plan'));
  return {
    selected,
    plan: PLANS[selected.tier],
    after: q.get('next') === 'affiliates' ? '/dashboard/referrals' : '/dashboard',
    resume: q.get('resume') === '1',
    search,
  };
}

// Stripe.js loads only when she reaches the card form
const TrialCardForm = lazy(() => import('@/components/onboarding/TrialCardForm'));

const STEPS = ['signup', 'details', 'categories', 'booking_method', 'clients_per_week', 'first_goal', 'referral', 'trial'] as const;
type StepName = (typeof STEPS)[number];
const TRIAL_STEP = STEPS.indexOf('trial');
const DIAL_CODES = COUNTRY_CODES.map((c) => c.code);

// ─── Types ────────────────────────────────────────────────────────────────────

interface FormData {
  username: string;
  email: string;
  password: string;
  fullName: string;
  phone: string; // "+33 612345678"
  /** Country picked in the phone list (several countries share a dial code). */
  phoneCountry: string | null;
  categories: CategoryId[];
  booking_method: string;
  clients_per_week: string;
  first_goal: string;
  referredBy: string;
}

// ─── Helpers ──────────────────────────────────────────────────────────────────

const isNetworkError = (msg: string) => /failed to fetch|networkerror|load failed|network request failed|failed to send a request/i.test(msg);

function parseBackendError(msg: string): { operation: string; http_status?: number; error_type: string } {
  const opMatch = msg.match(/^\[([^\]]+)\]/);
  const rawOp = opMatch?.[1] ?? 'unknown';
  const opMap: Record<string, string> = {
    signup: 'signup', profile: 'profile_creation',
    signin: 'signin', intent: 'subscription_intent', session: 'session',
    'start-trial': 'start_trial', 'create-subscription-intent': 'subscription_intent',
    slug: 'slug_update', details: 'details_update',
  };
  const operation = opMap[rawOp] ?? 'unknown';
  const statusMatch = msg.match(/\] (\d{3}):/);
  const http_status = statusMatch ? parseInt(statusMatch[1]) : undefined;
  const error_type = msg.includes('timed out') ? 'timeout'
    : msg.includes('No user') ? 'no_user'
    : msg.includes('No session') ? 'no_session'
    : isNetworkError(msg) ? 'network'
    : http_status ? `http_${http_status}`
    : 'unknown';
  return { operation, http_status, error_type };
}

/**
 * What she reads when the backend refuses something. Backend messages are in English and written
 * for developers: they go to the console and to PostHog, she gets a sentence in her language.
 */
function friendlyError(msg: string, e: SignupCopy['errors']): string {
  if (isNetworkError(msg)) return e.network;
  if (/rate limit|too many|\b429\b|for security purposes/i.test(msg)) return e.rateLimit;
  if (/timed out/i.test(msg)) return e.profileTimeout;
  if (/password/i.test(msg) && /weak|easy to guess|pwned|should be|should contain/i.test(msg)) return e.passwordWeak;
  if (/email/i.test(msg) && /invalid|validate/i.test(msg)) return e.emailInvalid;
  return e.generic;
}

const emailOk = (email: string) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
const nationalDigits = (phone: string) => phone.replace(/^\+\d+\s?/, '').replace(/\D/g, '');
/** "@ines", "instagram.com/ines", "getnelsy.com/ines" → "ines" (same cleaning as the app). */
const cleanHandle = (h: string) =>
  h.trim().replace(/^https?:\/\/(www\.)?(instagram\.com|tiktok\.com|getnelsy\.com)\/@?/i, '').replace(/^@/, '').replace(/\/.*$/, '').slice(0, 60);

function passwordErrorType(password: string): 'required' | 'too_short' | 'missing_uppercase' | 'missing_lowercase' | 'missing_number' | 'too_weak' {
  if (!password) return 'required';
  const pwErrors = validatePassword(password).errors;
  return pwErrors.some(e => e.includes('8 characters')) ? 'too_short'
    : pwErrors.some(e => e.includes('uppercase')) ? 'missing_uppercase'
    : pwErrors.some(e => e.includes('lowercase')) ? 'missing_lowercase'
    : pwErrors.some(e => e.includes('number')) ? 'missing_number'
    : 'too_weak';
}

/** "December 18": the day the trial ends, written out so no language needs an abbreviation dot. */
function trialEndLabel(dateLocale: string): string {
  const d = new Date();
  d.setDate(d.getDate() + TRIAL_DAYS);
  return d.toLocaleDateString(dateLocale, { month: 'long', day: 'numeric' });
}

const sleep = (ms: number) => new Promise<void>((r) => setTimeout(r, ms));

/** Centered phone-width column: full height on a phone, a centered block on a large screen. */
function Shell({ children }: { children: ReactNode }) {
  return (
    <div className="flex min-h-[100dvh] justify-center bg-white sm:items-center">
      <div className="flex min-h-[100dvh] w-full max-w-[430px] flex-col sm:min-h-[min(100dvh,844px)]">{children}</div>
    </div>
  );
}

const Spinner = () => <div className="h-10 w-10 animate-spin rounded-full border-4 border-[#F52B8C] border-t-transparent" />;

// ─── Main Onboarding ──────────────────────────────────────────────────────────

export default function Onboarding() {
  const navigate = useNavigate();
  const [query] = useState(readQuery);
  const SELECTED = query.selected;
  const SELECTED_PLAN = query.plan;
  const AFTER_SIGNUP = query.after;
  const YEARLY_SAVING_PCT = Math.round((1 - SELECTED_PLAN.yearlyTotal / (SELECTED_PLAN.monthly * 12)) * 100);
  const [booting, setBooting] = useState(!!supabase);
  const [step, setStep] = useState(0);
  const [formData, setFormData] = useState<FormData>({
    username: '', email: '', password: '', fullName: '', phone: '', phoneCountry: null,
    categories: [], booking_method: '', clients_per_week: '', first_goal: '', referredBy: '',
  });
  // Billing interval picked on the landing pricing section; the trial screen lets her switch
  const [interval, setIntervalChoice] = useState<BillingInterval>(query.selected.interval);
  const [busy, setBusy] = useState(false);
  // Same as `busy`, readable at once: two clicks in the same instant must not both go through
  const busyRef = useRef(false);
  const [error, setError] = useState<ReactNode>('');
  // The field the error is about (aria-invalid)
  const [errorField, setErrorField] = useState('');
  // The language she chose on the site (or ?lang=fr): the whole signup follows it
  const locale = usePreferredLocale();
  const t = SIGNUP_COPY[locale];
  // Amounts never break across two lines ("29,99 $" in French has a space)
  const money = (n: number) => SITE_COPY[locale].plans.money(n).replace(/ /g, ' ');
  // Set once the account exists (created on the first screen, or signed in when the page opened)
  const [userId, setUserId] = useState<string | null>(null);
  // Username saved on the account: going back to the first screen can only change it
  const [createdSlug, setCreatedSlug] = useState<string | null>(null);
  // Signed in when the page opened (mobile app ?resume=1, dashboard "Start free trial", reactivation)
  const [resumed, setResumed] = useState(false);
  // false: this account already used its free trial, the last screen reactivates with a payment
  const [trialEligible, setTrialEligible] = useState(true);
  // Set once the trial subscription exists: the last screen shows its card form
  const [card, setCard] = useState<{ secret: string; type: 'setup' | 'payment' } | null>(null);

  const name: StepName = STEPS[step];
  const accountExists = !!userId;
  const viewedSteps = useRef<Set<number>>(new Set());
  // Always-current interval so the effects below read a fresh value without re-running on every toggle
  const intervalRef = useRef<BillingInterval>(interval);
  useEffect(() => { intervalRef.current = interval; }, [interval]);
  // The account was created by this page load (as opposed to a session found when the page opened)
  const signedUpHere = useRef(false);
  // Name and page name as saved on the profile, to tell her own values from the signup placeholders
  const saved = useRef({ fullName: '', salonName: '' });
  // The server already said whether this account can still get a free trial
  const eligibilityKnown = useRef(false);
  const trialStepTracked = useRef(false);
  // Account from before this flow whose details were missing: it is not asked the questions
  const skipQuestions = useRef(false);

  const set = (patch: Partial<FormData>) => {
    setFormData((f) => ({ ...f, ...patch }));
    setError('');
    setErrorField('');
  };

  useEffect(() => {
    track('onboarding_started');
  }, []);

  const toLogin = () => {
    const q = new URLSearchParams(query.search);
    q.set('resume', '1');
    navigate(`/login?next=${encodeURIComponent(`/onboarding?${q.toString()}`)}`, { replace: true });
  };

  // ── Resume: a signed-in account goes to the first step it has not completed ─
  // Accounts from before this flow go to the trial screen (see src/lib/onboardingResume.ts).
  const resumeAccount = async (user: AuthUser, cancelled: () => boolean = () => false) => {
    const client = supabase;
    if (!client) return;
    identify(user.id);
    setUserId(user.id);
    setResumed(true);
    let profile: { slug: string | null; full_name: string | null; salon_name: string | null; phone: string | null; onboarding_answers: unknown } | null = null;
    try {
      const { data } = await client.from('profiles').select('slug, full_name, salon_name, phone, onboarding_answers').eq('id', user.id).maybeSingle();
      profile = data;
    } catch { /* not loaded: the trial screen, as before */ }
    if (cancelled()) return;

    const target = resumeStep(profile);
    const answers = readSignupAnswers(profile?.onboarding_answers);
    const slug = profile?.slug ?? '';
    const placeholder = isPlaceholderName(profile?.full_name, slug) && !answers.detailsSaved;
    const metaPhone = typeof user.user_metadata?.phone === 'string' ? user.user_metadata.phone : '';
    const phone = splitPhone(profile?.phone || metaPhone, DIAL_CODES, defaultDialCode());
    saved.current = { fullName: profile?.full_name ?? '', salonName: profile?.salon_name ?? '' };
    skipQuestions.current = !answers.started;
    setCreatedSlug(slug || null);
    setFormData((f) => ({
      ...f,
      username: slug,
      email: user.email ?? '',
      password: '',
      fullName: placeholder ? '' : (profile?.full_name ?? '').trim(),
      phone: phone.national ? `${phone.code} ${phone.national}` : '',
      phoneCountry: null,
      categories: answers.categories,
      booking_method: answers.booking_method,
      clients_per_week: answers.clients_per_week,
      first_goal: answers.first_goal,
      referredBy: answers.referred_by,
    }));

    // Already subscribed: nothing to do here. Trial already used: the last screen takes a payment.
    const check = checkTrialEligibility(planKey(SELECTED.tier, intervalRef.current))
      .then((c): 'left' | 'stay' => {
        if (cancelled()) return 'left';
        eligibilityKnown.current = true;
        if (c.alreadySubscribed) { navigate(AFTER_SIGNUP, { replace: true }); return 'left'; }
        setTrialEligible(c.eligible);
        return 'stay';
      })
      .catch((): 'stay' => 'stay'); // keep the trial copy: the server decides again when she starts
    // The trial screen waits for the answer (no flash of the wrong screen); earlier steps do not
    if (target === 'trial' && (await Promise.race([check, sleep(6000).then((): 'stay' => 'stay')])) === 'left') return;
    if (cancelled()) return;
    setError('');
    setErrorField('');
    setCard(null);
    setStep(STEPS.indexOf(target));
    track('onboarding_resumed', { step: target, step_number: STEPS.indexOf(target) + 1, plan: intervalRef.current });
    setBooting(false);
  };
  const resumeRef = useRef(resumeAccount);
  useEffect(() => { resumeRef.current = resumeAccount; });

  // ?resume=1 without a session: sign in first and come back here.
  useEffect(() => {
    if (!supabase) return;
    let cancelled = false;
    supabase.auth.getSession().then(async ({ data: { session } }) => {
      if (cancelled) return;
      if (session) {
        await resumeRef.current(session.user, () => cancelled);
      } else if (query.resume) {
        navigate(`/login?next=${encodeURIComponent(`/onboarding${query.search}`)}`, { replace: true });
      } else {
        setBooting(false);
      }
    }).catch(() => { if (!cancelled) setBooting(false); });
    return () => { cancelled = true; };
  }, [navigate, query]);

  useEffect(() => {
    if (booting || viewedSteps.current.has(step)) return;
    viewedSteps.current.add(step);
    track('onboarding_step_viewed', { step: STEPS[step], step_number: step + 1, plan: intervalRef.current, resumed });
  }, [step, booting, resumed]);
  useEffect(() => {
    window.scrollTo(0, 0);
  }, [step, card]);
  // An error can appear below the fold on a small phone: bring it into view
  useEffect(() => {
    if (error) document.querySelector('[data-signup-error]')?.scrollIntoView({ block: 'center' });
  }, [error]);

  const fail = (field: string, error_type: string, message: ReactNode) => {
    track('onboarding_validation_error', { step: name, field, error_type });
    setErrorField(field);
    setError(message);
  };

  const advance = (extra?: Record<string, unknown>) => {
    track('onboarding_step_completed', { step: name, step_number: step + 1, plan: interval, ...extra });
    setError('');
    setErrorField('');
    setStep((s) => Math.min(s + 1, STEPS.length - 1));
  };

  const back = () => {
    setError('');
    setErrorField('');
    if (step === 0) navigate('/');
    else setStep(step - 1);
  };

  /** Logs and tracks a backend failure, and returns the sentence to show her. */
  const backendError = (stepName: StepName, err: unknown): string => {
    const msg = err instanceof Error ? err.message : String(err);
    console.error('[Onboarding]', msg);
    const { operation, http_status, error_type } = parseBackendError(msg);
    track('onboarding_backend_error', {
      step: stepName, operation, error_type,
      ...(http_status !== undefined ? { http_status } : {}),
    });
    return friendlyError(msg, t.errors);
  };

  // ── Username (page link) availability: debounced, same check as the app ────
  // Only the answer of the lookup is state; the rest is derived from what she typed.
  const [lookup, setLookup] = useState<{ slug: string; taken: boolean } | null>(null);
  const username = formData.username;
  const needsLookup = username.length >= 3 && !isReservedSlug(username) && !!supabase && username !== createdSlug;
  /** profiles is not readable by anon; the public view exposes slug. An error counts as free: the unique constraint still guards it. */
  const isSlugTaken = async (slug: string): Promise<boolean> => {
    if (!supabase) return false;
    try {
      const { data } = await supabase.from('public_profiles').select('slug').eq('slug', slug).maybeSingle();
      return !!data;
    } catch {
      return false;
    }
  };
  useEffect(() => {
    const client = supabase;
    if (!needsLookup || !client) return;
    let alive = true;
    const timer = setTimeout(async () => {
      let taken = false;
      try {
        const { data } = await client.from('public_profiles').select('slug').eq('slug', username).maybeSingle();
        taken = !!data;
      } catch { /* counts as free */ }
      if (alive) setLookup({ slug: username, taken });
    }, 450);
    return () => { alive = false; clearTimeout(timer); };
  }, [username, needsLookup]);
  const slugState: SlugState =
    username.length < 3 ? 'idle'
    : isReservedSlug(username) ? 'reserved'
    : !needsLookup ? 'free'
    : lookup?.slug !== username ? 'checking'
    : lookup.taken ? 'taken' : 'free';

  /** Merges `patch` into profiles.onboarding_answers (and `columns` into the profile). Never throws, never blocks the flow. */
  const saveAnswers = async (patch: Record<string, unknown>, columns: Record<string, unknown> = {}) => {
    const client = supabase;
    if (!client) return;
    try {
      const uid = userId ?? (await client.auth.getSession()).data.session?.user.id;
      if (!uid) return;
      // The dashboard keeps its setup progress in the same column: read, merge, write. A failed
      // read writes nothing (it would erase what is there).
      const { data, error: readError } = await client.from('profiles').select('onboarding_answers').eq('id', uid).maybeSingle();
      if (readError) throw readError;
      const merged = mergeAnswers((data as { onboarding_answers?: unknown } | null)?.onboarding_answers, patch);
      if (!merged.source) merged.source = 'web';
      const { error: e } = await updateProfile(uid, { ...columns, onboarding_answers: merged });
      if (e) throw e;
    } catch {
      track('onboarding_backend_error', { step: name, operation: 'answers', error_type: 'unknown' });
    }
  };

  // ── Screen 1: account creation ─────────────────────────────────────────────

  /** Came back to the first screen after the account exists: only the username can change. */
  const renameAccount = async (uid: string, from: string): Promise<boolean> => {
    const to = formData.username;
    if (to === from) return true;
    const client = supabase;
    if (!client) return false;
    // Name and page name still follow the username until she types hers on the next screen
    const columns: Record<string, unknown> = { slug: to };
    if (saved.current.fullName === from) columns.full_name = to;
    if (saved.current.salonName === from) columns.salon_name = to;
    const { error: slugError } = await updateProfile(uid, columns);
    if (slugError?.code === '23505') {
      setLookup({ slug: to, taken: true });
      fail('username', 'already_taken', t.errors.taken);
      return false;
    }
    if (slugError) throw new Error(`[slug] ${slugError.message}`);
    if (saved.current.fullName === from) saved.current.fullName = to;
    if (saved.current.salonName === from) saved.current.salonName = to;
    setCreatedSlug(to);
    track('onboarding_username_changed');
    // Same value in the other places that carry it (never blocks: the link itself is saved)
    void client.from('profiles').update({ username: to }).eq('id', uid).then(() => undefined, () => undefined);
    void client.auth.updateUser({ data: { slug: to, username: to } }).then(() => undefined, () => undefined);
    return true;
  };

  /** After signUp (or a retry of this screen): wait for the profile, then store what the signup knows. */
  const finishAccount = async (uid: string): Promise<boolean> => {
    const client = supabase;
    if (!client) return false;
    // The DB trigger creates the profile
    let profile: { slug: string | null; full_name: string | null; salon_name: string | null; onboarding_answers: unknown } | null = null;
    for (let tries = 0; tries < 6 && !profile; tries++) {
      if (tries) await sleep(500);
      const { data } = await client.from('profiles').select('slug, full_name, salon_name, onboarding_answers').eq('id', uid).maybeSingle();
      profile = data;
    }
    if (!profile) throw new Error('[profile] Profile creation timed out');
    saved.current = { fullName: profile.full_name ?? '', salonName: profile.salon_name ?? '' };
    setUserId(uid);
    const slug = profile.slug ?? formData.username;
    setCreatedSlug(slug);
    // She changed the username between two attempts of this screen
    if (slug !== formData.username && !(await renameAccount(uid, slug))) return false;

    // Store the device timezone: slots, reminders and calendar times all follow profiles.timezone
    await saveProfileTimezone(uid);
    // The language she signed up in: her dashboard and her emails will follow it
    void client.from('profiles').update({ language: locale }).eq('id', uid).then(() => undefined, () => undefined);
    // And the currency of her country, so her prices are not shown in euros by default (never blocks signup)
    void saveProfileCurrency();
    // Marks the account as created by this flow: this is what makes it resume inside the flow
    if (!readSignupAnswers(profile.onboarding_answers).started) {
      await saveAnswers({ source: 'web', started_at: new Date().toISOString() });
    }
    // Referral program: attach this new account to the pro whose link she clicked (never blocks signup)
    if (await claimStoredReferral()) track('referral_claimed', { source: 'link' });
    return true;
  };

  const createAccount = async (): Promise<boolean> => {
    const client = supabase;
    if (!client) { setError(t.errors.config); return false; }
    try {
      const { data: { session: existingSession } } = await client.auth.getSession();
      if (existingSession) {
        const uid = existingSession.user.id;
        identify(uid);
        if (createdSlug) return await renameAccount(uid, createdSlug);
        // Account created by an earlier attempt of this screen that did not finish (slow profile)
        if (signedUpHere.current) return await finishAccount(uid);
        // Signed in meanwhile (another tab): continue with that account, where it stopped
        await resumeAccount(existingSession.user);
        return false;
      }
      // The account exists but its session is gone: sign in again and come back
      if (accountExists) { toLogin(); return false; }

      const { data: { user, session }, error: signUpError } = await client.auth.signUp({
        email: formData.email,
        password: formData.password,
        options: {
          data: {
            // Her name comes on the next screen ("Share your details"): the username stands in until
            // then, so the profile trigger does not build the link from the email address or name
            // the page "Salon" (it reads username, fullName and salonName).
            full_name: formData.username,
            slug: formData.username,
            username: formData.username,
            fullName: formData.username,
            salonName: formData.username,
            phone: '',
            instagram: '',
            tiktok: '',
          },
        },
      });
      // With email confirmation on, Supabase answers an existing email with a user that has
      // no identities instead of an error; without it, it returns "User already registered".
      if (signUpError?.message?.toLowerCase().includes('already registered') || (user && user.identities?.length === 0)) {
        fail('email', 'already_registered', (
          <>{t.errors.emailExists} <Link to="/login" className="inline-flex min-h-[44px] items-center font-semibold underline">{t.errors.logInInstead}</Link></>
        ));
        return false;
      }
      // The profile trigger fails on a unique constraint when someone took the username meanwhile.
      if (signUpError?.message?.toLowerCase().includes('database error')) {
        const taken = await isSlugTaken(formData.username);
        if (taken) setLookup({ slug: formData.username, taken: true });
        track('onboarding_backend_error', { step: 'signup', operation: 'signup', error_type: 'database_error' });
        fail('username', 'already_taken', taken ? t.errors.linkClaimed : t.errors.taken);
        return false;
      }
      // The server can refuse a password our 8-character rule accepted (a known leaked password, or a
      // stricter policy set in Supabase): say so on the password field instead of a generic error
      if (signUpError && (signUpError.code === 'weak_password' || /password/i.test(signUpError.message))) {
        fail('password', 'server_weak', t.errors.passwordWeak);
        return false;
      }
      if (signUpError) throw new Error(`[signup] ${signUpError.status ? `${signUpError.status}: ` : ''}${signUpError.message}`);
      if (!user) throw new Error('[signup] No user returned');
      identify(user.id);
      track('account_created', { plan: interval });
      signedUpHere.current = true;

      if (!session) {
        const { error: signInError } = await client.auth.signInWithPassword({ email: formData.email, password: formData.password });
        if (signInError) throw new Error(`[signin] ${signInError.message}`);
      }
      return await finishAccount(user.id);
    } catch (err: unknown) {
      setError(backendError('signup', err));
      return false;
    }
  };

  // ── Screen 2: name and phone, saved on the profile like the app does ───────
  const saveDetails = async (): Promise<boolean> => {
    const client = supabase;
    if (!client) return true;
    try {
      const uid = (await client.auth.getSession()).data.session?.user.id;
      if (!uid) { toLogin(); return false; }
      const fullName = formData.fullName.trim();
      // Left empty: store nothing rather than a lone dial code like "+1"
      const phone = nationalDigits(formData.phone) ? formData.phone : '';
      const columns: Record<string, unknown> = { full_name: fullName, phone };
      // salon_name is what clients see on her page: it starts as her name (she can change it in
      // My Studio). A page name she already chose is left alone.
      const salon = saved.current.salonName;
      const ownSalonName = !!salon && salon !== 'Salon' && salon !== createdSlug && salon !== saved.current.fullName;
      if (!ownSalonName) columns.salon_name = fullName;
      // Details done, in the column the resume reads (merged: the dashboard keeps its setup progress there)
      try {
        const { data, error: readError } = await client.from('profiles').select('onboarding_answers').eq('id', uid).maybeSingle();
        if (readError) throw readError;
        const current = (data as { onboarding_answers?: unknown } | null)?.onboarding_answers;
        const now = new Date().toISOString();
        const marker = signedUpHere.current && !readSignupAnswers(current).started ? { source: 'web', started_at: now } : {};
        columns.onboarding_answers = mergeAnswers(current, { ...marker, details_at: now });
      } catch { /* the name and the phone are what matters here */ }
      const { error: e } = await updateProfile(uid, columns);
      if (e) throw new Error(`[details] ${e.message}`);
      saved.current = { fullName, salonName: ownSalonName ? salon : fullName };
      // Keep auth metadata in line with the profile (same keys as the signup metadata)
      await client.auth.updateUser({
        data: { full_name: fullName, fullName, phone, ...(ownSalonName ? {} : { salonName: fullName }) },
      }).catch(() => undefined);
      return true;
    } catch (err: unknown) {
      setError(backendError('details', err));
      return false;
    }
  };

  /** Last question screen: the answers are complete, and the handle she typed may be a referrer. */
  const finishAnswers = async (referredBy: string) => {
    await saveAnswers({
      categories: formData.categories,
      booking_method: formData.booking_method || null,
      clients_per_week: formData.clients_per_week || null,
      first_goal: formData.first_goal || null,
      referred_by: referredBy || null,
      answered_at: new Date().toISOString(),
    });
    // Referral program: when the handle is a Nelsy pro (her slug or referral code), she becomes the
    // referrer. Unknown handles, self-referrals and an account already referred by a link are ignored.
    // The database only knows 'link', 'badge' and 'app_handle' as sources: a typed handle is
    // recorded as 'app_handle', and the analytics event says it came from the website.
    if (referredBy && (await claimReferral(referredBy, 'app_handle'))) {
      track('referral_claimed', { source: 'web_handle' });
    }
  };

  // ── Screen 8: start the trial (card required) ──────────────────────────────
  // Free trial: the button opens the card form on this page. The card is saved on Stripe, nothing
  // is charged today, and the page goes live when Stripe confirms the card.
  const trialStarted = () => {
    track('subscription_trial_started', { plan: interval, trial_type: 'card' });
    track('onboarding_completed', { plan: interval, trial_type: 'card' });
    sessionStorage.setItem('nelsy_onboarding_just_completed', '1');
    navigate(AFTER_SIGNUP);
  };

  const beginTrial = async () => {
    const plan = planKey(SELECTED.tier, interval);
    try {
      // Account created earlier (app, another tab): the claim is a no-op when already done or too late
      await claimStoredReferral();
      let eligible = trialEligible;
      if (eligible && resumed && !eligibilityKnown.current) {
        // Returning account whose check did not answer when the page opened: make sure the free
        // trial was not used before opening a card-first trial
        try {
          const check = await checkTrialEligibility(plan);
          eligibilityKnown.current = true;
          if (check.alreadySubscribed) { navigate(AFTER_SIGNUP); return; }
          eligible = check.eligible;
          setTrialEligible(check.eligible);
          // The screen now says "Reactivate" with the price due today: she confirms on that screen
          if (!eligible) return;
        } catch { /* keep the trial path */ }
      }
      if (eligible) {
        // The free trial only ever starts with a card: this creates the subscription and its card form
        const intent = await createTrialCardIntent(plan);
        if (intent.kind === 'already_subscribed') { navigate(AFTER_SIGNUP); return; }
        if (!trialStepTracked.current) {
          trialStepTracked.current = true;
          track('onboarding_step_completed', { step: 'trial', step_number: TRIAL_STEP + 1, plan: interval });
        }
        track('trial_card_form_shown', { plan: interval });
        setCard({ secret: intent.clientSecret, type: intent.type });
        return;
      }
      // Trial already used on this account: pay now on Stripe Checkout
      const result = await startTrial(plan);
      if (result.kind === 'checkout') {
        track('reactivation_checkout_opened', { plan });
        window.location.href = result.url;
        // Stay busy until the browser leaves for Stripe
        await sleep(4000);
        return;
      }
      navigate(AFTER_SIGNUP);
    } catch (err: unknown) {
      const message = backendError('trial', err);
      setError(message === t.errors.generic ? t.errors.trialFailed : message);
    }
  };

  const logout = async () => {
    track('onboarding_logout', { step: name });
    try { await supabase?.auth.signOut(); } catch { /* ignore */ }
    navigate('/', { replace: true });
  };

  const run = async (fn: () => Promise<void> | void) => {
    if (busyRef.current) return;
    busyRef.current = true;
    setBusy(true);
    try { await fn(); } finally { busyRef.current = false; setBusy(false); }
  };

  const onNext = () =>
    run(async () => {
      switch (name) {
        case 'signup': {
          if (formData.username.length < 3) return fail('username', 'too_short', t.errors.usernameShort);
          if (slugState === 'reserved') return fail('username', 'reserved', t.errors.reserved);
          // She pressed the button before the availability check answered: ask now
          let taken = slugState === 'taken';
          if (slugState === 'checking') {
            taken = await isSlugTaken(formData.username);
            setLookup({ slug: formData.username, taken });
          }
          if (taken) return fail('username', 'already_taken', t.errors.taken);
          // Email and password belong to the account once it exists: only the username is read then
          if (!accountExists) {
            if (!emailOk(formData.email)) return fail('email', formData.email ? 'invalid_format' : 'required', t.errors.emailInvalid);
            const pw = validatePassword(formData.password);
            if (!pw.valid) {
              const kind = passwordErrorType(formData.password);
              return fail('password', kind, kind === 'too_weak' ? t.errors.passwordWeak : t.errors.password[kind]);
            }
          }
          if (await createAccount()) advance();
          return;
        }
        case 'details': {
          if (formData.fullName.trim().length < 2) return fail('full_name', 'too_short', t.errors.nameShort);
          const digits = nationalDigits(formData.phone);
          // Optional: empty is fine, a number started but too short asks to be fixed
          if (digits.length > 0 && digits.length < 6) return fail('phone', 'too_short', t.errors.phoneShort);
          if (!(await saveDetails())) return;
          if (!skipQuestions.current) return advance();
          track('onboarding_step_completed', { step: name, step_number: step + 1, plan: interval });
          setStep(TRIAL_STEP);
          return;
        }
        case 'categories': {
          if (!formData.categories.length) return fail('categories', 'required', t.errors.category);
          track('onboarding_answer', { question: 'categories', answer: formData.categories });
          // Saved question by question, so she resumes where she stopped
          const specialty = CATEGORIES.find((c) => c.id === formData.categories[0])?.specialty;
          await saveAnswers({ categories: formData.categories }, specialty ? { specialty } : {});
          return advance();
        }
        case 'booking_method':
        case 'clients_per_week':
        case 'first_goal':
          if (!formData[name]) return fail(name, 'required', t.errors.choice);
          track('onboarding_answer', { question: name, answer: formData[name] });
          await saveAnswers({ [name]: formData[name] });
          return advance();
        case 'referral': {
          const handle = cleanHandle(formData.referredBy);
          track('onboarding_answer', { question: 'referred_by', answer: handle ? 'provided' : 'skipped' });
          await finishAnswers(handle);
          return advance({ skipped: !handle });
        }
        case 'trial':
          if (card) return;
          return beginTrial();
      }
    });

  const skipReferral = () =>
    run(async () => {
      set({ referredBy: '' });
      track('onboarding_answer', { question: 'referred_by', answer: 'skipped' });
      await finishAnswers('');
      advance({ skipped: true });
    });

  // Enter with nothing focused (she tapped a choice, then pressed Enter on a keyboard) goes on,
  // as it does from a text field.
  const enterRef = useRef<() => void>(() => undefined);
  useEffect(() => { enterRef.current = () => { if (!booting) void onNext(); }; });
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== 'Enter' || e.defaultPrevented || e.repeat) return;
      if (e.target !== document.body && e.target !== document.documentElement) return;
      enterRef.current();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);

  if (booting) {
    return (
      <div className="flex min-h-[100dvh] items-center justify-center bg-white">
        <Spinner />
      </div>
    );
  }

  const errorBox = <ErrorBox>{error}</ErrorBox>;
  const legalLink = 'flex h-11 items-center px-2 underline underline-offset-2';

  // "Decide later" on the trial screen: straight into the dashboard with an unpublished page.
  // The three-screen guided setup is marked as passed (the same mark its own "Skip for now" leaves),
  // so she lands on Home with the getting-started checklist, not on more steps.
  const decideLater = async () => {
    track('onboarding_trial_skipped', { plan: interval, resumed, trial_eligible: trialEligible });
    if (userId) await saveSetupState(userId, { completed_at: new Date().toISOString() }).catch(() => {});
    navigate('/dashboard');
  };

  // ── Card form (after "Start my free trial") ────────────────────────────────
  if (name === 'trial' && card) {
    return (
      <Shell>
        <div className="flex-1 px-5 pb-8 pt-2" data-step="card">
          <button type="button" onClick={() => { setCard(null); setError(''); }} className="-ml-2 flex h-11 items-center gap-1.5 rounded-full px-2 text-[17px] font-semibold" style={{ color: MUTED }}>
            <ArrowLeft size={18} strokeWidth={2.2} aria-hidden="true" />
            {t.back}
          </button>
          <div className="mt-4">
            <Suspense fallback={<div className="flex justify-center py-16"><Spinner /></div>}>
              <TrialCardForm
                clientSecret={card.secret}
                intentType={card.type}
                plan={interval}
                planName={t.reactivate.planName}
                planPrice={interval === 'yearly'
                  ? `${t.trial.perMonth(money(SELECTED_PLAN.yearly))}, ${t.trial.billedYearly}`
                  : t.trial.perMonth(money(SELECTED_PLAN.monthly))}
                zero={money(0)}
                locale={locale}
                copy={{ ...t.card, sub: t.card.sub(trialEndLabel(t.dateLocale)), submit: t.trial.start }}
                onSuccess={trialStarted}
              />
            </Suspense>
          </div>
        </div>
      </Shell>
    );
  }

  // ── How your trial works (or, trial already used: reactivate with a payment) ─
  if (name === 'trial') {
    const yearly = interval === 'yearly';
    const perMonthPrice = yearly
      ? `${t.trial.perMonth(money(SELECTED_PLAN.yearly))}, ${t.trial.billedYearly}`
      : t.trial.perMonth(money(SELECTED_PLAN.monthly));
    const switchLabels = { monthly: t.trial.monthly, yearly: t.trial.yearly };
    return (
      <Shell>
        <form className="flex flex-1 flex-col" data-step={trialEligible ? 'trial' : 'reactivate'} onSubmit={(e) => { e.preventDefault(); void onNext(); }} noValidate>
          <div className="flex-1 px-5 pb-6">
            <div className="mt-[23px] flex h-[30px] items-center justify-center">
              <Logo size={30} textSize={31} gap={10} />
            </div>
            {trialEligible ? (
              <>
                <h1 className="mt-[min(40px,4.7dvh)] text-center text-[29px] font-extrabold leading-[36px] tracking-[-0.02em] [text-wrap:balance]" style={{ color: INK }}>
                  {t.trial.title}
                </h1>
                <p className="mt-[8px] text-center text-[17px]" style={{ color: MUTED }}>
                  {t.trial.sub(TRIAL_DAYS, perMonthPrice)}
                </p>
                <div className="mt-[min(32px,3.8dvh)] flex justify-center">
                  <IntervalSwitch value={interval} onChange={(v) => { setIntervalChoice(v); setError(''); }} labels={switchLabels} ariaLabel={t.trial.intervalAria} />
                </div>
                <div className="mt-[min(50px,5.9dvh)]">
                  <TrialTimeline t={t.trial} chargedPrice={money(yearly ? SELECTED_PLAN.yearlyTotal : SELECTED_PLAN.monthly)} />
                </div>
                {/* Reassurance before the button: the price read against her own work, not in the abstract */}
                <p className="mx-auto mt-5 max-w-[340px] rounded-2xl bg-[#FFF0F7] px-4 py-3 text-center text-[14.5px] leading-snug [text-wrap:balance]" style={{ color: INK }}>
                  {t.trial.covers(money(0), money(Math.ceil(SELECTED_PLAN.monthly / 5) * 5))}
                </p>
              </>
            ) : (
              <>
                <h1 className="mt-[min(40px,4.7dvh)] text-center text-[29px] font-extrabold leading-[36px] tracking-[-0.02em] [text-wrap:balance]" style={{ color: INK }}>
                  {t.reactivate.title}
                </h1>
                <p className="mx-auto mt-[8px] max-w-[340px] text-center text-[16px] leading-[1.4] [text-wrap:balance]" style={{ color: MUTED }}>
                  {t.reactivate.sub(yearly ? t.reactivate.perYear(money(SELECTED_PLAN.yearlyTotal)) : t.reactivate.perMonth(money(SELECTED_PLAN.monthly)))}
                </p>
                <div className="mt-[32px] flex justify-center">
                  <IntervalSwitch
                    value={interval}
                    onChange={(v) => { setIntervalChoice(v); setError(''); }}
                    labels={{ monthly: t.reactivate.monthly, yearly: t.reactivate.yearlySave(YEARLY_SAVING_PCT) }}
                    ariaLabel={t.reactivate.billingAria}
                  />
                </div>
                <div className="mx-auto mt-[32px] max-w-[340px] rounded-[14px] px-5 py-6 text-center" style={{ backgroundColor: TINT }}>
                  <p className="text-[19px] font-bold" style={{ color: INK }}>{t.reactivate.planName}</p>
                  <p className="mt-1 text-[14.5px] leading-[1.35]" style={{ color: MUTED }}>{t.reactivate.tagline}</p>
                  <p className="mt-4 text-[15px]" style={{ color: MUTED }}>
                    <span className="text-[34px] font-extrabold leading-none tracking-[-0.02em]" style={{ color: INK }}>
                      {money(yearly ? SELECTED_PLAN.yearlyTotal : SELECTED_PLAN.monthly)}
                    </span>{' '}
                    {yearly ? t.reactivate.perYearLong : t.reactivate.perMonthLong}
                  </p>
                </div>
              </>
            )}
            {errorBox}
          </div>

          <div className="sticky bottom-0 border-t border-[#EFEFEF] bg-white px-5 pb-[env(safe-area-inset-bottom)] pt-[20px]">
            <PrimaryPill type="submit" disabled={busy} className="h-[61px] text-[19px] font-semibold">
              {busy ? t.trial.starting : trialEligible ? t.trial.start : t.reactivate.submit}
            </PrimaryPill>
            {/* Decide later: she goes in and builds her page. It stays unpublished (the dashboard says so and
                offers the trial again) until she starts the trial. Added 2026-12-11: with the card as the only
                way forward, 4 of 52 accounts started a trial. */}
            <button
              type="button"
              onClick={() => void decideLater()}
              disabled={busy}
              data-testid="decide-later"
              className="mt-3 flex h-[52px] w-full items-center justify-center rounded-full border border-[#E5E5E5] bg-white text-[17px] font-semibold text-[#1A1A1A] transition active:scale-[0.98] disabled:opacity-40"
            >
              {t.trial.decideLater}
            </button>
            <p className="mt-2 text-center text-[13.5px] leading-snug" style={{ color: MUTED }}>{t.trial.decideLaterHint}</p>
            <div className="flex min-h-[60px] flex-wrap items-center justify-around text-[13.5px]" style={{ color: MUTED }}>
              <a href="/terms" target="_blank" rel="noopener noreferrer" className={legalLink}>{t.trial.terms}</a>
              <a href="/privacy" target="_blank" rel="noopener noreferrer" className={legalLink}>{t.trial.privacy}</a>
              <button type="button" className={legalLink} onClick={() => void logout()} disabled={busy}>{t.trial.logout}</button>
            </div>
          </div>
        </form>
      </Shell>
    );
  }

  // ── Screens 1 to 7 ─────────────────────────────────────────────────────────
  const backLink = <TextLink onClick={back} disabled={busy} icon={<ArrowLeft size={18} strokeWidth={2.2} aria-hidden="true" />}>{t.back}</TextLink>;
  let body: ReactNode;
  let footer: ReactNode = null;
  let above: ReactNode = null;

  if (name === 'signup') {
    body = (
      <>
        <div className="mt-3 flex h-[30px] items-center justify-center">
          <Logo size={30} textSize={31} gap={10} />
        </div>
        <div className="mt-[min(104px,12.3dvh)]">
          <Title sub={t.signup.sub}>{t.signup.title}</Title>
        </div>
        <div className="mt-[29px] space-y-4">
          <div>
            <PillInput
              icon={<User size={19} strokeWidth={1.8} />}
              aria-label={t.signup.username}
              aria-invalid={errorField === 'username' || undefined}
              maxLength={30}
              placeholder={`${t.signup.username}*`}
              autoCapitalize="none"
              autoCorrect="off"
              autoComplete="username"
              spellCheck={false}
              value={formData.username}
              onChange={(e) => set({ username: cleanUsername(e.target.value) })}
            />
            <SlugHint slug={formData.username} state={slugState} t={t.signup} />
          </div>
          {/* The account exists: its email is shown, and only the username can still change */}
          <div style={accountExists ? { opacity: 0.6 } : undefined}>
          <PillInput
            icon={<Mail size={19} strokeWidth={1.8} />}
            aria-label={t.signup.email}
            aria-invalid={errorField === 'email' || undefined}
            placeholder={`${t.signup.email}*`}
            type="email"
            inputMode="email"
            autoComplete="email"
            autoCapitalize="none"
            maxLength={254}
            readOnly={accountExists}
            value={formData.email}
            onChange={(e) => set({ email: e.target.value.trim() })}
          />
          </div>
          {!accountExists && suggestEmail(formData.email) && (
            <button
              type="button"
              onClick={() => set({ email: suggestEmail(formData.email) ?? formData.email })}
              className="-mt-1 min-h-[40px] w-full px-[18px] text-left text-[14.5px] leading-[1.35]"
              style={{ color: MUTED }}
            >
              {t.details.didYouMean} <span className="font-semibold underline underline-offset-2">{suggestEmail(formData.email)}</span>?
            </button>
          )}
          {accountExists ? (
            <p className="px-[18px] text-center text-[13.5px] leading-[1.35]" style={{ color: MUTED }}>{t.signup.accountReady}</p>
          ) : (
            <PasswordField value={formData.password} onChange={(password) => set({ password })} invalid={errorField === 'password'} t={t.signup} />
          )}
        </div>
        {errorBox}
      </>
    );
    footer = accountExists ? null : (
      <>
        <p className="mt-[15px] text-center text-[16.5px] font-medium" style={{ color: MUTED }}>
          {t.signup.haveAccount}{' '}
          <Link to="/login" className="inline-flex min-h-[44px] items-center font-bold underline underline-offset-2" style={{ color: PINK }}>
            {t.signup.logIn}
          </Link>
        </p>
        <p className="mx-auto mt-[11px] max-w-[310px] pb-4 text-center text-[12px] leading-[1.35] tracking-[0.01em]" style={{ color: MUTED }}>
          {t.signup.legal.before}{' '}
          <a href="/terms" target="_blank" rel="noopener noreferrer" className="underline">{t.signup.legal.terms}</a>
          {t.signup.legal.middle}{' '}
          <a href="/privacy" target="_blank" rel="noopener noreferrer" className="underline">{t.signup.legal.privacy}</a>
          {t.signup.legal.end}
        </p>
      </>
    );
  } else if (name === 'details') {
    body = (
      <>
        <div className="pt-[min(150px,17.8dvh)]">
          <Title sub={t.details.sub(formData.username || t.details.you)}>{t.details.title}</Title>
        </div>
        <div className="mt-[29px] space-y-4">
          <PillInput
            icon={<User size={19} strokeWidth={1.8} />}
            aria-label={t.details.fullName}
            placeholder={`${t.details.fullName}*`}
            autoComplete="name"
            aria-invalid={errorField === 'full_name' || undefined}
            maxLength={80}
            value={formData.fullName}
            onChange={(e) => set({ fullName: e.target.value })}
          />
          <PhoneField
            value={formData.phone}
            onChange={(phone) => set({ phone })}
            country={formData.phoneCountry}
            onCountry={(phoneCountry) => set({ phoneCountry })}
            invalid={errorField === 'phone'}
            t={t.details}
          />
        </div>
        {errorBox}
      </>
    );
    footer = backLink;
  } else if (name === 'categories') {
    body = (
      <>
        <div className="pt-[44px]">
          <Title step={t.step(1, QUESTION_TOTAL)}><span className="block [text-wrap:balance] min-[390px]:whitespace-pre-line">{t.categories.title}</span></Title>
        </div>
        <div className="mt-[22px] flex flex-wrap justify-center gap-x-[10px] gap-y-[10px]" role="group" aria-label={t.categories.aria}>
          {CATEGORIES.map((c) => {
            const on = formData.categories.includes(c.id);
            return (
              <button
                key={c.id}
                type="button"
                aria-pressed={on}
                onClick={() => {
                  if (on) set({ categories: formData.categories.filter((x) => x !== c.id) });
                  // A third pick replaces the oldest: before, the tap did nothing (rage clicks on these chips)
                  else set({ categories: [...formData.categories, c.id].slice(-2) });
                }}
                // The chip is drawn 34px high; the ::after (placed from inside its 1.5px border) stretches its tap area to 44px
                className="relative flex h-[34px] items-center gap-[7px] rounded-[10px] border-[1.5px] px-[9px] text-[15.5px] font-medium transition after:absolute after:-inset-y-[6.5px] after:inset-x-0 after:content-[''] active:scale-[0.97]"
                style={{ backgroundColor: on ? '#FFD9EA' : TINT, borderColor: on ? PINK : 'transparent', color: INK }}
              >
                <span className="text-[16px]" aria-hidden="true">{c.emoji}</span>
                {t.categories.labels[c.id]}
              </button>
            );
          })}
        </div>
        {errorBox}
      </>
    );
    above = (
      <p className="mb-[min(47px,5.6dvh)] text-center text-[16px] font-semibold" style={{ color: MUTED }}>
        {t.categories.hint}
      </p>
    );
    footer = backLink;
  } else if (name === 'referral') {
    body = (
      <>
        <div className="pt-[36px]">
          <Title step={t.step(QUESTION_TOTAL, QUESTION_TOTAL)}><span className="block [text-wrap:balance]">{t.referral.title}</span></Title>
        </div>
        <div className="mt-[min(76px,9dvh)]">
          <PillInput
            icon={<User size={19} strokeWidth={1.8} />}
            aria-label={t.referral.aria}
            placeholder={t.referral.placeholder}
            autoCapitalize="none"
            autoCorrect="off"
            spellCheck={false}
            maxLength={120}
            value={formData.referredBy}
            onChange={(e) => set({ referredBy: e.target.value })}
          />
        </div>
        <p className="mx-auto mt-[17px] max-w-[330px] text-center text-[14.5px] leading-[1.3]" style={{ color: MUTED }}>
          {t.referral.note}
        </p>
        {errorBox}
      </>
    );
    footer = <TextLink onClick={() => void skipReferral()} disabled={busy}>{t.skip}</TextLink>;
  } else {
    const q: QuestionStep = name;
    const copy = t.questions[q];
    const labels = copy.choices as Record<string, string>;
    body = (
      <>
        <div className="pt-[44px]">
          <Title step={t.step(QUESTION_NUMBER[q], QUESTION_TOTAL)}><span className="block [text-wrap:balance] min-[390px]:whitespace-pre-line">{copy.title}</span></Title>
        </div>
        <div className="mx-auto mt-[min(57px,6.8dvh)] grid max-w-[306px] grid-cols-2 gap-3" role="radiogroup" aria-label={copy.title.replace('\n', ' ')}>
          {QUESTIONS[q].map((c) => {
            const on = formData[q] === c.id;
            return (
              <button
                key={c.id}
                type="button"
                role="radio"
                aria-checked={on}
                onClick={() => set({ [q]: c.id })}
                // Enter on the choice she already picked goes on to the next screen
                onKeyDown={(e) => { if (e.key === 'Enter' && on) { e.preventDefault(); e.currentTarget.form?.requestSubmit(); } }}
                className="flex h-[128px] flex-col items-center justify-center rounded-[14px] border-2 px-3 text-center transition active:scale-[0.98]"
                style={{ backgroundColor: on ? '#FFD9EA' : TINT, borderColor: on ? PINK : 'transparent' }}
              >
                <span className="text-[37px] leading-none" aria-hidden="true">{c.emoji}</span>
                <span className="mt-[14px] text-[16px] font-semibold leading-[1.15]" style={{ color: INK }}>
                  {labels[c.id]}
                </span>
              </button>
            );
          })}
        </div>
        {errorBox}
      </>
    );
    footer = backLink;
  }

  const label =
    name === 'signup' && !accountExists ? (busy ? t.signup.creating : t.signup.submit)
    : name === 'referral' ? t.referral.finish
    : busy ? t.saving : t.next;

  return (
    <Shell>
      <form className="flex flex-1 flex-col" data-step={name} onSubmit={(e) => { e.preventDefault(); void onNext(); }} noValidate>
        <div className="flex-1 px-8 pb-4">{body}</div>
        <div className="sticky bottom-0 bg-white px-8 pb-[env(safe-area-inset-bottom)]">
          <div className="pt-3">
            {above}
            <PrimaryPill type="submit" disabled={busy}>
              {label}
            </PrimaryPill>
            <div className="flex min-h-[95px] flex-col">{footer}</div>
          </div>
        </div>
      </form>
    </Shell>
  );
}
