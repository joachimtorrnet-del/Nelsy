import { describe, expect, it } from 'vitest';
import { REFERRAL_TERMS, withinCommissionWindow } from '../../../supabase/functions/_shared/referrals.ts';

describe('commission window', () => {
  const first = '2026-12-20T10:00:00Z';

  it('lasts 12 months', () => {
    expect(REFERRAL_TERMS.commissionMonths).toBe(12);
  });

  it('always pays the first payment', () => {
    expect(withinCommissionWindow(null, first)).toBe(true);
    expect(withinCommissionWindow(undefined, Date.now())).toBe(true);
  });

  it('pays the 12 monthly payments, not the 13th', () => {
    expect(withinCommissionWindow(first, '2027-01-20T10:00:00Z')).toBe(true);
    expect(withinCommissionWindow(first, '2027-11-20T10:00:05Z')).toBe(true); // 12th payment
    expect(withinCommissionWindow(first, '2027-12-20T10:00:00Z')).toBe(false); // 13th
    expect(withinCommissionWindow(first, '2028-03-01T00:00:00Z')).toBe(false);
  });

  it('pays a yearly plan once: its renewal is past the window', () => {
    expect(withinCommissionWindow(first, '2027-12-20T10:00:02Z')).toBe(false);
  });
});
