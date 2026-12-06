import { describe, it, expect } from 'vitest';
import {
  buildAccountSessionBody,
  readClientSecret,
  stripeLocaleFor,
  NELSY_CONNECT_APPEARANCE,
  NELSY_COLLECTION_OPTIONS,
} from '@/lib/stripe-connect-embedded';

const choices = { country: 'FR', timezone: ' Europe/Paris ', currency: 'eur', businessType: 'individual' as const };

describe('buildAccountSessionBody', () => {
  it('sends the pre-account choices when she has no account yet', () => {
    expect(buildAccountSessionBody(false, choices)).toEqual({
      country: 'FR',
      timezone: 'Europe/Paris',
      currency: 'eur',
      business_type: 'individual',
    });
  });

  it('leaves out an empty currency so the server picks the country default', () => {
    expect(buildAccountSessionBody(false, { ...choices, currency: '' })).not.toHaveProperty('currency');
  });

  it('sends nothing once the account exists (resume or session refresh)', () => {
    expect(buildAccountSessionBody(true, { ...choices, businessType: 'company' })).toEqual({});
  });
});

describe('readClientSecret', () => {
  it('returns the secret', () => {
    expect(readClientSecret({ client_secret: 'accs_secret_123' })).toBe('accs_secret_123');
  });

  it('throws when the answer has no secret', () => {
    expect(() => readClientSecret(null)).toThrow();
    expect(() => readClientSecret({})).toThrow();
    expect(() => readClientSecret({ client_secret: '' })).toThrow();
    expect(() => readClientSecret({ client_secret: 42 })).toThrow();
  });
});

describe('stripeLocaleFor', () => {
  it('maps the page language to a Stripe locale', () => {
    expect(stripeLocaleFor('en')).toBe('en-US');
    expect(stripeLocaleFor('fr')).toBe('fr-FR');
    expect(stripeLocaleFor('en-GB')).toBe('en-GB');
  });

  it('lets Stripe follow the browser when the language is unknown or missing', () => {
    expect(stripeLocaleFor('')).toBeUndefined();
    expect(stripeLocaleFor(undefined)).toBeUndefined();
    expect(stripeLocaleFor('xx')).toBeUndefined();
  });
});

describe('Nelsy appearance', () => {
  it('uses the brand pink, ink text and 12px corners', () => {
    expect(NELSY_CONNECT_APPEARANCE.variables.colorPrimary).toBe('#F52B8C');
    expect(NELSY_CONNECT_APPEARANCE.variables.colorText).toBe('#1A1A1A');
    expect(NELSY_CONNECT_APPEARANCE.variables.borderRadius).toBe('12px');
  });

  it('collects eventually due requirements', () => {
    expect(NELSY_COLLECTION_OPTIONS.fields).toBe('eventually_due');
  });
});
