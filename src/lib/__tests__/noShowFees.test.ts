/**
 * Pure logic of "card on file + no-show / late-cancellation fees", shared by create-payment-intent,
 * booking-card, charge-booking-fee, manage-booking, stripe-webhooks and the dashboard
 * (supabase/functions/_shared/no-show-fees.ts).
 */
import { describe, it, expect } from 'vitest';
import {
  FEE_LANGS, MAX_FEE_MAJOR, MAX_FEE_ATTEMPTS,
  buildDisputeEvidence, buildFeeChargedEmail, buildPolicySnapshot, cardStepCopy, clientIpFrom, computeFee,
  disputeSummary, feeEligibility, feeSettingsFromProfile, normalizeLang, parseSnapshot, protectionApplies,
  publicPolicy, toStripeAmount, validateFeeSettings, windowText,
} from '../../../supabase/functions/_shared/no-show-fees.ts';
import type { EligibilityInput, FeeSettings, PolicySnapshot } from '../../../supabase/functions/_shared/no-show-fees.ts';

const H = 3_600_000;
const D = 24 * H;
const NOW = new Date('2026-12-06T10:00:00Z');

const SETTINGS: FeeSettings = {
  enabled: true, feeType: 'percent', feeValue: 50, noShowFee: true, lateCancelFee: true, windowHours: 24,
};

function snapshot(over: Partial<FeeSettings> = {}, opts: { price?: number; deposit?: number; mode?: 'on_arrival' | 'deposit'; lang?: 'en' | 'fr' | 'es' | 'pt' | 'de'; currency?: string } = {}): PolicySnapshot {
  const settings = { ...SETTINGS, ...over };
  const price = opts.price ?? 60;
  const deposit = opts.deposit ?? 0;
  const currency = opts.currency ?? 'eur';
  return buildPolicySnapshot({
    settings,
    amounts: computeFee(settings, { price, deposit, currency }),
    price, deposit, currency,
    paymentMode: opts.mode ?? 'on_arrival',
    lang: opts.lang ?? 'en',
    studioName: 'Studio Maya',
    now: NOW,
  });
}

function input(over: Partial<EligibilityInput> & { policy?: PolicySnapshot } = {}): EligibilityInput {
  const { policy, ...rest } = over;
  return {
    kind: 'no_show_fee',
    now: NOW,
    booking: { status: 'confirmed', start: new Date(NOW.getTime() - 2 * H), cancelledAt: null, cancelledBy: null },
    guarantee: { paymentMethodId: 'pm_1', consentAt: '2026-12-01T09:00:00Z', policy: policy ?? snapshot(), feeStatus: null, feeAttempts: 0 },
    ...rest,
  };
}

describe('settings', () => {
  it('reads profile rows with safe defaults', () => {
    expect(feeSettingsFromProfile(null)).toEqual({ enabled: false, feeType: 'percent', feeValue: 0, noShowFee: true, lateCancelFee: true, windowHours: 24 });
    const s = feeSettingsFromProfile({ noshow_protection_enabled: true, noshow_fee_type: 'fixed', noshow_fee_value: '20', late_cancel_fee_enabled: false, cancellation_hours: 48 });
    expect(s).toMatchObject({ enabled: true, feeType: 'fixed', feeValue: 20, noShowFee: true, lateCancelFee: false, windowHours: 48 });
    expect(feeSettingsFromProfile({ cancellation_hours: 9999 }).windowHours).toBe(24);
  });

  it('validates the caps (100% and 150)', () => {
    expect(validateFeeSettings({ ...SETTINGS, feeValue: 100 })).toBeNull();
    expect(validateFeeSettings({ ...SETTINGS, feeValue: 101 })).toBe('percent_range');
    expect(validateFeeSettings({ ...SETTINGS, feeValue: 12.5 })).toBe('percent_range');
    expect(validateFeeSettings({ ...SETTINGS, feeType: 'fixed', feeValue: 150 })).toBeNull();
    expect(validateFeeSettings({ ...SETTINGS, feeType: 'fixed', feeValue: 150.01 })).toBe('fixed_range');
    expect(validateFeeSettings({ ...SETTINGS, feeValue: 0 })).toBe('value_required');
    expect(validateFeeSettings({ ...SETTINGS, feeValue: NaN })).toBe('value_required');
    expect(validateFeeSettings({ ...SETTINGS, noShowFee: false, lateCancelFee: false })).toBe('no_fee_selected');
    expect(validateFeeSettings({ ...SETTINGS, enabled: false, noShowFee: false, lateCancelFee: false })).toBeNull();
  });
});

describe('computeFee', () => {
  it('computes a percent of the booked price', () => {
    expect(computeFee({ feeType: 'percent', feeValue: 50 }, { price: 60, currency: 'eur' })).toEqual({ fee: 30, charge: 30, chargeable: true });
    expect(computeFee({ feeType: 'percent', feeValue: 33 }, { price: 45, currency: 'eur' }).fee).toBe(14.85);
  });

  it('never exceeds the price', () => {
    expect(computeFee({ feeType: 'fixed', feeValue: 40 }, { price: 25, currency: 'eur' }).fee).toBe(25);
    expect(computeFee({ feeType: 'percent', feeValue: 500 }, { price: 25, currency: 'eur' }).fee).toBe(25);
  });

  it('never exceeds 150 in the studio currency', () => {
    expect(computeFee({ feeType: 'percent', feeValue: 100 }, { price: 400, currency: 'usd' }).fee).toBe(MAX_FEE_MAJOR);
    expect(computeFee({ feeType: 'fixed', feeValue: 999 }, { price: 400, currency: 'eur' }).fee).toBe(MAX_FEE_MAJOR);
  });

  it('counts the deposit toward the fee', () => {
    expect(computeFee({ feeType: 'percent', feeValue: 50 }, { price: 80, deposit: 15, currency: 'eur' })).toEqual({ fee: 40, charge: 25, chargeable: true });
    expect(computeFee({ feeType: 'percent', feeValue: 20 }, { price: 80, deposit: 20, currency: 'eur' })).toEqual({ fee: 16, charge: 0, chargeable: false });
  });

  it('is not chargeable below the Stripe minimum', () => {
    expect(computeFee({ feeType: 'fixed', feeValue: 0.4 }, { price: 10, currency: 'eur' }).chargeable).toBe(false);
    expect(computeFee({ feeType: 'percent', feeValue: 10 }, { price: 300, currency: 'jpy' })).toEqual({ fee: 30, charge: 30, chargeable: false });
  });

  it('converts to Stripe amounts', () => {
    expect(toStripeAmount(14.85, 'eur')).toBe(1485);
    expect(toStripeAmount(150, 'jpy')).toBe(150);
  });
});

describe('protectionApplies', () => {
  const amounts = computeFee(SETTINGS, { price: 60, currency: 'eur' });
  it('only for pay-on-arrival and deposit offers, with Stripe ready', () => {
    expect(protectionApplies(SETTINGS, { paymentMode: 'on_arrival', connectReady: true, amounts })).toBe(true);
    expect(protectionApplies(SETTINGS, { paymentMode: 'deposit', connectReady: true, amounts })).toBe(true);
    expect(protectionApplies(SETTINGS, { paymentMode: 'full', connectReady: true, amounts })).toBe(false);
    expect(protectionApplies(SETTINGS, { paymentMode: 'on_arrival', connectReady: false, amounts })).toBe(false);
    expect(protectionApplies({ ...SETTINGS, enabled: false }, { paymentMode: 'on_arrival', connectReady: true, amounts })).toBe(false);
  });
  it('not when no fee is active or nothing could be charged', () => {
    expect(protectionApplies({ ...SETTINGS, noShowFee: false, windowHours: 0 }, { paymentMode: 'on_arrival', connectReady: true, amounts })).toBe(false);
    expect(protectionApplies(SETTINGS, { paymentMode: 'deposit', connectReady: true, amounts: { fee: 10, charge: 0, chargeable: false } })).toBe(false);
  });
});

describe('policy snapshot', () => {
  it('states the window and the fee in money', () => {
    const s = snapshot();
    expect(s.policy_text).toBe(
      'Studio Maya holds your appointment with your card. Nothing is charged today. '
      + 'If you cancel less than 24 hours before your appointment, a late cancellation fee of €30.00 may be charged to this card. '
      + 'If you miss your appointment without cancelling, a no-show fee of €30.00 may be charged to this card.',
    );
    expect(s.consent_text).toContain('Studio Maya');
    expect(s).toMatchObject({ fee_amount: 30, charge_amount: 30, window_hours: 24, no_show_fee: true, late_cancel_fee: true, language: 'en', version: 1 });
  });

  it('mentions the deposit on deposit offers', () => {
    const s = snapshot({}, { price: 80, deposit: 15, mode: 'deposit' });
    expect(s.policy_text).toContain('Only the deposit is charged today.');
    expect(s.policy_text).toContain('Your deposit of €15.00 counts toward the fee, so at most €25.00 more would be charged.');
    expect(s.charge_amount).toBe(25);
  });

  it('leaves out the fee that is off', () => {
    expect(snapshot({ lateCancelFee: false }).policy_text).not.toContain('cancel less than');
    expect(snapshot({ noShowFee: false }).policy_text).not.toContain('no-show');
    expect(snapshot({ windowHours: 0 }).late_cancel_fee).toBe(false);
  });

  it('is written in every language, without em dashes', () => {
    for (const lang of FEE_LANGS) {
      const s = snapshot({}, { lang });
      expect(s.language).toBe(lang);
      expect(s.policy_text).toContain('Studio Maya');
      expect(s.policy_text).toMatch(/30/);
      expect(s.policy_text).not.toMatch(/[—{}]/);
      expect(s.consent_text).not.toMatch(/[—{}]/);
      expect(Object.values(cardStepCopy(lang)).join(' ')).not.toMatch(/—/);
    }
    expect(snapshot({}, { lang: 'fr' }).policy_text).toContain('24 heures');
    expect(snapshot({ windowHours: 48 }, { lang: 'de' }).policy_text).toContain('2 Tage');
  });

  it('formats the window', () => {
    expect(windowText(1, 'en')).toBe('1 hour');
    expect(windowText(24, 'en')).toBe('24 hours');
    expect(windowText(72, 'es')).toBe('3 días');
  });

  it('round-trips and exposes only public fields', () => {
    const s = snapshot();
    expect(parseSnapshot(JSON.parse(JSON.stringify(s)))).toEqual(s);
    expect(parseSnapshot({ version: 2 })).toBeNull();
    expect(Object.keys(publicPolicy(s)).sort()).toEqual(['charge_amount', 'consent_text', 'currency', 'fee_amount', 'language', 'policy_text', 'window_hours']);
  });

  it('normalises languages', () => {
    expect(normalizeLang('fr-CA')).toBe('fr');
    expect(normalizeLang('it')).toBe('en');
    expect(normalizeLang(undefined)).toBe('en');
  });
});

describe('feeEligibility', () => {
  it('charges a no-show once the appointment has started', () => {
    expect(feeEligibility(input())).toEqual({ ok: true, amount: 30, currency: 'eur' });
    expect(feeEligibility(input({ booking: { status: 'no_show', start: new Date(NOW.getTime() - H) } })).ok).toBe(true);
    expect(feeEligibility(input({ booking: { status: 'confirmed', start: new Date(NOW.getTime() + H) } }))).toEqual({ ok: false, reason: 'not_started' });
  });

  it('refuses a no-show fee on a cancelled or completed booking', () => {
    expect(feeEligibility(input({ booking: { status: 'cancelled', start: new Date(NOW.getTime() - H) } }))).toEqual({ ok: false, reason: 'wrong_status' });
    expect(feeEligibility(input({ booking: { status: 'completed', start: new Date(NOW.getTime() - H) } }))).toEqual({ ok: false, reason: 'wrong_status' });
  });

  it('needs a saved card, consent and a policy that includes the fee', () => {
    expect(feeEligibility(input({ guarantee: null }))).toEqual({ ok: false, reason: 'no_card' });
    expect(feeEligibility(input({ guarantee: { paymentMethodId: null, consentAt: 'x', policy: snapshot() } }))).toEqual({ ok: false, reason: 'no_card' });
    expect(feeEligibility(input({ guarantee: { paymentMethodId: 'pm', consentAt: null, policy: snapshot() } }))).toEqual({ ok: false, reason: 'no_consent' });
    expect(feeEligibility(input({ policy: snapshot({ noShowFee: false }) }))).toEqual({ ok: false, reason: 'policy_off' });
  });

  it('charges a late cancellation by the client inside the window only', () => {
    const start = new Date(NOW.getTime() + 5 * H);
    const late = { kind: 'late_cancel_fee' as const };
    expect(feeEligibility(input({ ...late, booking: { status: 'cancelled', start, cancelledAt: new Date(start.getTime() - 3 * H), cancelledBy: 'client' } })).ok).toBe(true);
    expect(feeEligibility(input({ ...late, booking: { status: 'cancelled', start, cancelledAt: new Date(start.getTime() - 25 * H), cancelledBy: 'client' } }))).toEqual({ ok: false, reason: 'outside_window' });
    expect(feeEligibility(input({ ...late, booking: { status: 'cancelled', start, cancelledAt: new Date(start.getTime() - 24 * H), cancelledBy: 'client' } }))).toEqual({ ok: false, reason: 'outside_window' });
    expect(feeEligibility(input({ ...late, booking: { status: 'cancelled', start, cancelledAt: new Date(start.getTime() - H), cancelledBy: 'pro' } }))).toEqual({ ok: false, reason: 'not_cancelled_by_client' });
    expect(feeEligibility(input({ ...late, booking: { status: 'cancelled', start, cancelledAt: null, cancelledBy: 'client' } }))).toEqual({ ok: false, reason: 'outside_window' });
    expect(feeEligibility(input({ ...late, booking: { status: 'confirmed', start } }))).toEqual({ ok: false, reason: 'wrong_status' });
    expect(feeEligibility(input({ ...late, policy: snapshot({ lateCancelFee: false }), booking: { status: 'cancelled', start, cancelledAt: NOW, cancelledBy: 'client' } }))).toEqual({ ok: false, reason: 'policy_off' });
  });

  it('allows one fee per booking, with retries after a decline', () => {
    const g = { paymentMethodId: 'pm', consentAt: 'x', policy: snapshot() };
    expect(feeEligibility(input({ guarantee: { ...g, feeStatus: 'succeeded' } }))).toEqual({ ok: false, reason: 'already_charged' });
    expect(feeEligibility(input({ guarantee: { ...g, feeStatus: 'refunded' } }))).toEqual({ ok: false, reason: 'already_charged' });
    expect(feeEligibility(input({ guarantee: { ...g, feeStatus: 'processing' } }))).toEqual({ ok: false, reason: 'in_progress' });
    expect(feeEligibility(input({ guarantee: { ...g, feeStatus: 'failed', feeAttempts: 1 } })).ok).toBe(true);
    expect(feeEligibility(input({ guarantee: { ...g, feeStatus: 'failed', feeAttempts: MAX_FEE_ATTEMPTS } }))).toEqual({ ok: false, reason: 'too_many_attempts' });
  });

  it('stops 30 days after the appointment, and when charging is paused', () => {
    expect(feeEligibility(input({ booking: { status: 'confirmed', start: new Date(NOW.getTime() - 31 * D) } }))).toEqual({ ok: false, reason: 'too_old' });
    expect(feeEligibility(input({ chargingPaused: true }))).toEqual({ ok: false, reason: 'charging_paused' });
  });

  it('re-applies the caps to a stored snapshot', () => {
    const tampered = { ...snapshot(), charge_amount: 900, fee_amount: 900 };
    expect(feeEligibility(input({ policy: tampered }))).toEqual({ ok: true, amount: MAX_FEE_MAJOR, currency: 'eur' });
    const deposit = snapshot({}, { price: 80, deposit: 15, mode: 'deposit' });
    expect(feeEligibility(input({ policy: deposit }))).toEqual({ ok: true, amount: 25, currency: 'eur' });
  });
});

describe('disputeSummary', () => {
  it('pauses charging at 3 open or lost disputes in 90 days', () => {
    const recent = new Date(NOW.getTime() - 10 * D);
    const old = new Date(NOW.getTime() - 91 * D);
    expect(disputeSummary([
      { status: 'needs_response', disputedAt: recent },
      { status: 'lost', disputedAt: recent },
      { status: 'won', disputedAt: recent },
      { status: 'lost', disputedAt: old },
    ], NOW)).toEqual({ count: 2, blocked: false });
    expect(disputeSummary([
      { status: 'needs_response', disputedAt: recent },
      { status: 'under_review', disputedAt: recent },
      { status: 'lost', disputedAt: recent.toISOString() },
    ], NOW)).toEqual({ count: 3, blocked: true });
    expect(disputeSummary([{ status: 'warning_closed', disputedAt: recent }, { status: 'lost', disputedAt: null }], NOW).count).toBe(0);
  });
});

describe('dispute evidence', () => {
  it('quotes the policy and the consent timestamp', () => {
    const ev = buildDisputeEvidence({
      kind: 'late_cancel_fee', policy: snapshot({}, { lang: 'fr' }), clientEmail: 'emma@example.com', clientName: 'Emma Roy',
      appointmentStart: '2026-12-05T14:00:00Z', timezone: 'Europe/Paris', consentAt: '2026-12-01T09:00:00Z',
      consentIp: '203.0.113.9', consentUserAgent: 'Mozilla/5.0', cancelledAt: '2026-12-05T10:00:00Z', cancelledViaLink: true,
      serviceName: 'Gel manicure', amount: 30, bookingId: 'b1',
    });
    expect(ev.customer_email_address).toBe('emma@example.com');
    expect(ev.service_date).toBe('2026-12-05');
    expect(ev.customer_purchase_ip).toBe('203.0.113.9');
    expect(ev.cancellation_policy_disclosure).toContain('2026-12-01T09:00:00Z');
    expect(ev.cancellation_policy_disclosure).toContain('Studio Maya garantit votre rendez-vous');
    expect(ev.cancellation_rebuttal).toContain('private link');
    expect(ev.uncategorized_text).toContain('Policy consent timestamp: 2026-12-01T09:00:00Z');
  });
});

describe('fee email', () => {
  it('says what, why, the policy and when it was accepted, in her language', () => {
    for (const lang of FEE_LANGS) {
      const e = buildFeeChargedEmail({
        kind: 'no_show_fee', policy: snapshot({}, { lang }), amount: 30, appointmentStart: '2026-12-05T14:00:00Z',
        consentAt: '2026-12-01T09:00:00Z', timezone: 'Europe/Paris', studioName: 'Studio <Maya>', studioEmail: 'maya@example.com', studioSlug: 'maya',
      });
      expect(e.subject).toContain('Studio <Maya>');
      expect(e.html).toContain('Studio &lt;Maya&gt;');
      expect(e.html).toContain('mailto:maya@example.com');
      expect(e.html).toContain('https://getnelsy.com/maya');
      expect(e.html).toMatch(/30[.,]00/);
      expect(e.subject + e.html).not.toMatch(/—|\{\w+\}/);
    }
  });
});

describe('clientIpFrom', () => {
  it('takes the first forwarded address', () => {
    const headers: Record<string, string> = { 'x-forwarded-for': '203.0.113.9, 10.0.0.1' };
    expect(clientIpFrom((n) => headers[n] ?? null)).toBe('203.0.113.9');
    expect(clientIpFrom(() => null)).toBeNull();
  });
});
