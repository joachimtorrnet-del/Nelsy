// Client side of the no-card free trial: start-trial and trial-card edge functions.
// Decision logic (eligibility, statuses) lives server side in supabase/functions/_shared/trial.ts.
import { useEffect, useState } from 'react';
import { supabase } from './supabase';
import { trialDaysLeft } from '../../supabase/functions/_shared/trial.ts';

export { trialDaysLeft };

export type StartTrialResult =
  | { kind: 'trialing'; trialEnd: string | null }
  | { kind: 'already_subscribed'; status: string }
  | { kind: 'checkout'; url: string };

async function invoke<T>(name: string, body: Record<string, unknown>): Promise<T> {
  if (!supabase) throw new Error('[session] Configuration error');
  const { data, error } = await supabase.functions.invoke(name, { body });
  if (error) {
    // FunctionsHttpError carries the Response: surface the function's own { error } message.
    let detail = error.message;
    let status: number | undefined;
    const ctx = (error as { context?: Response }).context;
    if (ctx && typeof ctx.json === 'function') {
      status = ctx.status;
      try { detail = ((await ctx.json()) as { error?: string }).error ?? detail; } catch { /* keep message */ }
    }
    throw new Error(`[${name}] ${status ? `${status}: ` : ''}${detail}`);
  }
  return data as T;
}

/** Starts the 14-day trial without a card, or returns a Checkout URL when the trial was already used. */
export async function startTrial(plan: string): Promise<StartTrialResult> {
  type Result = { status?: string; trialEnd?: string | null; alreadySubscribed?: boolean; checkoutRequired?: boolean; url?: string };
  let data: Result;
  try {
    data = await invoke<Result>('start-trial', { plan });
  } catch (err) {
    // No answer from the server (dropped connection, slow start): try once more. The function is
    // safe to call twice: it reuses the customer and the subscription it already created.
    const answered = /^\[start-trial\] \d{3}:/.test(err instanceof Error ? err.message : '');
    if (answered) throw err;
    await new Promise((r) => setTimeout(r, 1500));
    data = await invoke<Result>('start-trial', { plan });
  }
  if (data.checkoutRequired && data.url) return { kind: 'checkout', url: data.url };
  if (data.alreadySubscribed) return { kind: 'already_subscribed', status: data.status ?? 'active' };
  if (data.status === 'trialing') return { kind: 'trialing', trialEnd: data.trialEnd ?? null };
  throw new Error('[start-trial] Unexpected response');
}

export type TrialCardIntent =
  | { kind: 'intent'; clientSecret: string; type: 'setup' | 'payment' }
  | { kind: 'already_subscribed' };

/** Card-first trial: creates (or reuses) the trial subscription and returns the secret of its card form. */
export async function createTrialCardIntent(plan: string): Promise<TrialCardIntent> {
  const data = await invoke<{ clientSecret?: string; type?: 'setup' | 'payment'; alreadySubscribed?: boolean }>('create-subscription-intent', { plan });
  if (data.alreadySubscribed) return { kind: 'already_subscribed' };
  if (!data.clientSecret) throw new Error('[create-subscription-intent] No client secret returned');
  return { kind: 'intent', clientSecret: data.clientSecret, type: data.type ?? 'setup' };
}

/** Read only: can this signed-in account still get a free trial? */
export async function checkTrialEligibility(plan: string): Promise<{ eligible: boolean; alreadySubscribed: boolean }> {
  return invoke('start-trial', { plan, check: true });
}

export interface TrialCardStatus {
  status: string;
  trialStart?: string | null;
  trialEnd: string | null;
  hasCard: boolean;
  cancelAtPeriodEnd: boolean;
  /** Plan price in major units, e.g. { amount: 29, currency: 'usd', interval: 'month' } */
  price?: { amount: number; currency: string; interval: string } | null;
  /** Latest subscription was a no-card trial that ended without a card */
  trialEnded?: boolean;
}

/** Statuses for which the dashboard asks trial-card for details. */
const TRACKED = ['trialing', 'cancelled', 'canceled'];

let cached: { at: number; promise: Promise<TrialCardStatus> } | null = null;

export function getTrialCardStatus(force = false): Promise<TrialCardStatus> {
  if (!force && cached && Date.now() - cached.at < 60_000) return cached.promise;
  const promise = invoke<TrialCardStatus>('trial-card', { action: 'status' });
  cached = { at: Date.now(), promise };
  promise.catch(() => { cached = null; });
  return promise;
}

/** Opens Stripe Checkout (setup mode) to save a card. Nothing is charged before the trial ends. */
export async function openAddCard(): Promise<void> {
  const { url } = await invoke<{ url?: string }>('trial-card', { action: 'checkout' });
  if (!url) throw new Error('[trial-card] No URL returned');
  window.location.href = url;
}

/** Subscription details while trialing or after the plan ended; null otherwise, while loading or on error. */
export function useTrialCard(subscriptionStatus: string | undefined): TrialCardStatus | null {
  const [state, setState] = useState<TrialCardStatus | null>(null);
  useEffect(() => {
    if (!TRACKED.includes(subscriptionStatus ?? '')) { setState(null); return; }
    let alive = true;
    getTrialCardStatus().then((s) => { if (alive) setState(s); }).catch(() => { if (alive) setState(null); });
    return () => { alive = false; };
  }, [subscriptionStatus]);
  return state;
}

/** Stripe Billing Portal (manage plan, card, cancel). */
export async function openBillingPortal(): Promise<void> {
  const { url } = await invoke<{ url?: string }>('create-billing-portal', { return_url: `${window.location.origin}/dashboard` });
  if (!url) throw new Error('[create-billing-portal] No URL returned');
  window.location.href = url;
}

/**
 * Paused page: reactivate. start-trial sends an account that already used its trial to Checkout
 * (first payment today, no new trial); an account that never had a live trial gets it now.
 */
export async function reactivatePage(plan: string | null | undefined): Promise<'redirected' | 'live'> {
  const key = plan || 'independent_monthly';
  // Free trial still available: it starts with a card, on the last signup screen.
  const check = await checkTrialEligibility(key);
  if (check.alreadySubscribed) return 'live';
  if (check.eligible) {
    window.location.href = '/onboarding?resume=1';
    return 'redirected';
  }
  const result = await startTrial(key);
  if (result.kind === 'checkout') {
    window.location.href = result.url;
    return 'redirected';
  }
  return 'live';
}

export function formatPlanPrice(price: TrialCardStatus['price']): string {
  if (!price) return '';
  const amount = new Intl.NumberFormat('en-US', {
    style: 'currency', currency: price.currency.toUpperCase(),
    minimumFractionDigits: Number.isInteger(price.amount) ? 0 : 2,
  }).format(price.amount);
  return `${amount}/${price.interval === 'year' ? 'year' : 'month'}`;
}

export function formatTrialEnd(iso: string | null): string {
  if (!iso) return '';
  return new Date(iso).toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
}
