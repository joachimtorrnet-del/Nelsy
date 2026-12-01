/**
 * Apple in-app subscription: what the profile says for each state Apple reports
 * (supabase/functions/_shared/apple.ts, the pure part).
 */
import { describe, expect, it } from 'vitest';
import { applePatch, decodeJwsPayload, planKeyForProduct } from '../../../supabase/functions/_shared/apple.ts';

const END = Date.UTC(2026, 11, 16, 10, 0, 0);
const tx = (extra: Record<string, unknown> = {}) => ({ productId: 'nelsy_independent_monthly', expiresDate: END, ...extra });

describe('planKeyForProduct', () => {
  it('maps the two products to the plan keys', () => {
    expect(planKeyForProduct('nelsy_independent_monthly')).toBe('independent_monthly');
    expect(planKeyForProduct('nelsy_independent_yearly')).toBe('independent_yearly');
    expect(planKeyForProduct(undefined)).toBe('independent_monthly');
  });
});

describe('applePatch', () => {
  it('free introductory offer: trialing until Apple expiry', () => {
    expect(applePatch(1, tx({ offerType: 1 }))).toEqual({
      subscription_status: 'trialing',
      trial_ends_at: new Date(END).toISOString(),
      current_period_end: new Date(END).toISOString(),
      plan: 'independent_monthly',
    });
  });

  it('paid period: active, no trial date', () => {
    const p = applePatch(1, tx({ productId: 'nelsy_independent_yearly' }));
    expect(p.subscription_status).toBe('active');
    expect(p.trial_ends_at).toBeNull();
    expect(p.current_period_end).toBe(new Date(END).toISOString());
    expect(p.plan).toBe('independent_yearly');
  });

  it('billing retry: past due, page kept by the rest of the app rules', () => {
    expect(applePatch(3, tx()).subscription_status).toBe('past_due');
  });

  it('grace period: still active, until the grace date when Apple gives one', () => {
    const grace = END + 5 * 86_400_000;
    const p = applePatch(4, tx(), { gracePeriodExpiresDate: grace });
    expect(p.subscription_status).toBe('active');
    expect(p.current_period_end).toBe(new Date(grace).toISOString());
  });

  it('expired or revoked: cancelled, page paused', () => {
    expect(applePatch(2, tx()).subscription_status).toBe('cancelled');
    expect(applePatch(5, tx()).subscription_status).toBe('cancelled');
  });

  it('a refund wins over an active status', () => {
    expect(applePatch(1, tx({ revocationDate: END - 1000 })).subscription_status).toBe('cancelled');
  });
});

describe('decodeJwsPayload', () => {
  const b64url = (o: unknown) => btoa(JSON.stringify(o)).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
  it('reads the payload of a JWS', () => {
    const jws = `${b64url({ alg: 'ES256' })}.${b64url({ originalTransactionId: '2000000123', productId: 'nelsy_independent_yearly' })}.sig`;
    expect(decodeJwsPayload<{ originalTransactionId: string }>(jws)?.originalTransactionId).toBe('2000000123');
  });
  it('returns null on garbage', () => {
    expect(decodeJwsPayload('not-a-jws')).toBeNull();
    expect(decodeJwsPayload('a.%%%.c')).toBeNull();
  });
});
