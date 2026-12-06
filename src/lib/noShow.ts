// Client side of "card on file + no-show / late-cancellation fees".
// The rules (fee caps, eligibility, policy text, dispute threshold) live in
// supabase/functions/_shared/no-show-fees.ts, shared with the edge functions and unit tested.
import { supabase } from './supabase';
import { LOCALES } from '@/i18n/locales';
import { hasChosenLocale, preferredLocale } from '@/i18n/preference';
import {
  computeFee, feeSettingsFromProfile, normalizeLang, protectionApplies,
} from '../../supabase/functions/_shared/no-show-fees.ts';
import type { FeeKind, FeeLang, FeeSettings } from '../../supabase/functions/_shared/no-show-fees.ts';

export {
  cardStepCopy, computeFee, disputeSummary, feeEligibility, ineligibleText, lateCancelActive, validateFeeSettings,
  CHARGE_WINDOW_DAYS, DISPUTE_LIMIT, DISPUTE_WINDOW_DAYS, MAX_FEE_MAJOR, MAX_PERCENT,
} from '../../supabase/functions/_shared/no-show-fees.ts';
export type {
  FeeKind, FeeLang, FeeSettings, FeeType, IneligibleReason, PolicySnapshot, SettingsError,
} from '../../supabase/functions/_shared/no-show-fees.ts';

/** What the booking flow receives from create-payment-intent when a card is asked for. */
export interface PublicPolicy {
  policy_text: string;
  consent_text: string;
  language: FeeLang;
  fee_amount: number;
  charge_amount: number;
  currency: string;
  window_hours: number;
}

/**
 * Language of the policy shown to the client: the language she chose on the site, else her browser's
 * when Nelsy speaks it, else English. The policy is legal text: it must be in a language she reads.
 */
export function clientPolicyLanguage(): FeeLang {
  try {
    if (hasChosenLocale()) return normalizeLang(preferredLocale());
    const nav = typeof navigator !== 'undefined' ? navigator.language : '';
    const short = (nav || '').slice(0, 2).toLowerCase();
    return (LOCALES as readonly string[]).includes(short) ? normalizeLang(short) : 'en';
  } catch {
    return 'en';
  }
}

/** Fields of public_profiles the studio page reads for no-show protection. */
export interface PublicNoShowFields {
  noshow_card_required?: boolean | null;
  noshow_fee_type?: string | null;
  noshow_fee_value?: number | string | null;
  noshow_fee_enabled?: boolean | null;
  late_cancel_fee_enabled?: boolean | null;
  cancellation_hours?: number | null;
}

/** The studio's settings, or undefined when she does not ask for a card (or Stripe is not ready). */
export function noShowFromPublicProfile(p: PublicNoShowFields | null | undefined): FeeSettings | undefined {
  if (!p?.noshow_card_required) return undefined;
  return feeSettingsFromProfile({ ...p, noshow_protection_enabled: true } as Record<string, unknown>);
}

/**
 * Whether the booking flow will most likely ask for a card (to show the step in the progress bar).
 * The server decides for real: create-payment-intent answers with setup_required / policy.
 */
export function expectsCardStep(
  settings: FeeSettings | undefined,
  input: { paymentMode: 'on_arrival' | 'deposit' | 'full'; price: number; deposit: number; currency: string },
): boolean {
  if (!settings) return false;
  const amounts = computeFee(settings, {
    price: input.price, deposit: input.paymentMode === 'deposit' ? input.deposit : 0, currency: input.currency,
  });
  return protectionApplies(settings, { paymentMode: input.paymentMode, connectReady: true, amounts });
}

// ── Booking flow calls (public, booking_session_token is the credential) ─────

async function invokePublic(name: string, body: Record<string, unknown>): Promise<Record<string, unknown>> {
  if (!supabase) throw new Error('Not configured');
  const { data, error } = await supabase.functions.invoke(name, { body });
  if (error) {
    let msg = error.message;
    try {
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      const b = await (error as any).context?.json();
      msg = b?.error ?? msg;
    } catch { /* ignore */ }
    throw new Error(msg);
  }
  return (data ?? {}) as Record<string, unknown>;
}

/** Records her consent to the policy server-side (timestamp, IP, device) before the card is confirmed. */
export async function recordCardConsent(bookingId: string, token: string): Promise<void> {
  await invokePublic('booking-card', { action: 'consent', booking_id: bookingId, booking_session_token: token });
}

/** After confirmSetup: the server checks the card with Stripe and confirms the booking. */
export async function confirmCardBooking(bookingId: string, token: string): Promise<void> {
  await invokePublic('booking-card', { action: 'confirm', booking_id: bookingId, booking_session_token: token });
}

// ── Pro side ─────────────────────────────────────────────────────────────────

export type ChargeFeeResult =
  | { ok: true; amount: number; currency: string }
  | { ok: false; message: string; paused?: boolean };

export async function chargeBookingFee(bookingId: string, kind: FeeKind): Promise<ChargeFeeResult> {
  if (!supabase) return { ok: false, message: 'Not available in this mode.' };
  const { data, error } = await supabase.functions.invoke('charge-booking-fee', { body: { booking_id: bookingId, kind } });
  if (error) {
    try {
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      const b = await (error as any).context?.json();
      if (b?.message) return { ok: false, message: String(b.message), paused: b.reason === 'charging_paused' };
    } catch { /* ignore */ }
    return { ok: false, message: 'The fee could not be charged. Check your connection and try again.' };
  }
  const d = (data ?? {}) as Record<string, unknown>;
  if (d.ok === true) return { ok: true, amount: Number(d.amount) || 0, currency: String(d.currency ?? '') };
  return { ok: false, message: String(d.message ?? 'The card was declined. The fee was not charged.') };
}
