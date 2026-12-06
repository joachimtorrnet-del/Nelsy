/**
 * Add-on options ("extras"): totals and validation shared by the booking flow and the
 * create-payment-intent edge function (supabase/functions/_shared/addons.ts).
 */
import { describe, it, expect } from 'vitest';
import {
  MAX_ADDONS,
  addonDurationLabel,
  bookingTotals,
  offeredAddons,
  parseAddonDraft,
  parseAddonIds,
  resolveAddons,
  serviceTakesAddons,
  serviceWithAddonsLabel,
} from '../addons';
import { useBookingStore, STEP_EXTRAS } from '../../store/bookingStore';
import { demoAddonsFor } from '../addonsDemo';

const A = '11111111-1111-4111-8111-111111111111';
const B = '22222222-2222-4222-8222-222222222222';
const C = '33333333-3333-4333-8333-333333333333';

const library = [
  { id: A, name: 'Nail art', price: 10, duration_minutes: 15, active: true },
  { id: B, name: 'French tips', price: 8, duration_minutes: 15, active: true },
  { id: C, name: 'Gel removal', price: 10, duration_minutes: 20, active: false },
];

describe('bookingTotals', () => {
  it('no extra means the exact service price and duration (identical inputs downstream)', () => {
    const services = [
      { price: 45, duration: 60 },
      { price: 0.5, duration: 30 },
      { price: 129.99, duration: 150 },
      { price: 3500, duration: 45 }, // zero-decimal currencies keep their value too
    ];
    for (const s of services) {
      const t = bookingTotals(s, []);
      expect(t.price).toBe(s.price);
      expect(t.duration).toBe(s.duration);
      expect(t.addonsPrice).toBe(0);
      expect(t.addonsDuration).toBe(0);
      // Same as calling it without the argument at all
      expect(bookingTotals(s)).toEqual(t);
    }
  });

  it('adds price and minutes of every extra', () => {
    const t = bookingTotals({ price: 45, duration: 60 }, [library[0], library[1]]);
    expect(t).toEqual({ price: 63, duration: 90, addonsPrice: 18, addonsDuration: 30 });
  });

  it('rounds money to cents', () => {
    const t = bookingTotals({ price: 10.1, duration: 30 }, [
      { price: 0.1, duration_minutes: 0 },
      { price: 0.2, duration_minutes: 5 },
    ]);
    expect(t.price).toBe(10.4);
    expect(t.addonsPrice).toBe(0.3);
    expect(t.duration).toBe(35);
  });

  it('a free extra still adds its time, a 0-minute extra still adds its price', () => {
    expect(bookingTotals({ price: 40, duration: 60 }, [{ price: 0, duration_minutes: 15 }])).toMatchObject({ price: 40, duration: 75 });
    expect(bookingTotals({ price: 40, duration: 60 }, [{ price: 5, duration_minutes: 0 }])).toMatchObject({ price: 45, duration: 60 });
  });

  it('ignores negative or broken values instead of lowering the total', () => {
    const t = bookingTotals({ price: 40, duration: 60 }, [{ price: -10, duration_minutes: -30 }, { price: NaN, duration_minutes: NaN }]);
    expect(t).toMatchObject({ price: 40, duration: 60 });
  });
});

describe('parseAddonIds', () => {
  it('missing or null means no extras', () => {
    expect(parseAddonIds(undefined)).toEqual({ ok: true, ids: [] });
    expect(parseAddonIds(null)).toEqual({ ok: true, ids: [] });
    expect(parseAddonIds([])).toEqual({ ok: true, ids: [] });
  });

  it('accepts unique uuids, lowercased', () => {
    expect(parseAddonIds([A, B.toUpperCase()])).toEqual({ ok: true, ids: [A, B] });
  });

  it('rejects anything else', () => {
    expect(parseAddonIds('abc').ok).toBe(false);
    expect(parseAddonIds({ 0: A }).ok).toBe(false);
    expect(parseAddonIds(['not-a-uuid']).ok).toBe(false);
    expect(parseAddonIds([A, 42]).ok).toBe(false);
    expect(parseAddonIds([A, A]).ok).toBe(false);
    expect(parseAddonIds([A, A.toUpperCase()]).ok).toBe(false);
  });

  it(`caps the list at ${MAX_ADDONS}`, () => {
    const many = Array.from({ length: MAX_ADDONS + 1 }, (_, i) => `00000000-0000-4000-8000-${String(i).padStart(12, '0')}`);
    expect(parseAddonIds(many.slice(0, MAX_ADDONS)).ok).toBe(true);
    expect(parseAddonIds(many).ok).toBe(false);
  });
});

describe('resolveAddons', () => {
  it('no ids is always fine, even for online sessions', () => {
    expect(resolveAddons([], library, { online: false })).toEqual({ ok: true, addons: [] });
    expect(resolveAddons([], library, { online: true })).toEqual({ ok: true, addons: [] });
  });

  it('returns the offered extras in the pro display order', () => {
    const r = resolveAddons([B, A], library, { online: false });
    expect(r.ok).toBe(true);
    if (r.ok) expect(r.addons.map((a) => a.name)).toEqual(['Nail art', 'French tips']);
  });

  it('rejects an extra this service does not offer', () => {
    expect(resolveAddons(['44444444-4444-4444-8444-444444444444'], library, { online: false }).ok).toBe(false);
  });

  it('rejects an archived extra', () => {
    expect(resolveAddons([C], library, { online: false }).ok).toBe(false);
  });

  it('rejects extras on online video services', () => {
    const r = resolveAddons([A], library, { online: true });
    expect(r).toEqual({ ok: false, error: 'Extras are not available for online sessions' });
  });
});

describe('labels', () => {
  it('service with extras', () => {
    expect(serviceWithAddonsLabel('Gel manicure', [])).toBe('Gel manicure');
    expect(serviceWithAddonsLabel('Gel manicure', ['Nail art', ' French tips '])).toBe('Gel manicure + Nail art, French tips');
  });

  it('durations', () => {
    expect(addonDurationLabel(0)).toBe('');
    expect(addonDurationLabel(15)).toBe('+15 min');
    expect(addonDurationLabel(60)).toBe('+1 h');
    expect(addonDurationLabel(90)).toBe('+1 h 30');
  });

  it('only in-person services take extras', () => {
    expect(serviceTakesAddons({ location_type: 'online' })).toBe(false);
    expect(serviceTakesAddons({ location_type: 'in_person' })).toBe(true);
    expect(serviceTakesAddons({})).toBe(true);
  });
});

describe('parseAddonDraft', () => {
  it('accepts a valid extra and rounds the price', () => {
    expect(parseAddonDraft({ name: ' Nail art ', price: '10,505', duration_minutes: 15 }))
      .toEqual({ ok: true, input: { name: 'Nail art', price: 10.51, duration_minutes: 15 } });
    expect(parseAddonDraft({ name: 'Free fix', price: '0', duration_minutes: 0 }).ok).toBe(true);
  });

  it('rejects a missing name, price or a wrong time', () => {
    expect(parseAddonDraft({ name: '', price: '10', duration_minutes: 15 }).ok).toBe(false);
    expect(parseAddonDraft({ name: 'Art', price: '', duration_minutes: 15 }).ok).toBe(false);
    expect(parseAddonDraft({ name: 'Art', price: '-1', duration_minutes: 15 }).ok).toBe(false);
    expect(parseAddonDraft({ name: 'Art', price: '5', duration_minutes: 7 }).ok).toBe(false);
    expect(parseAddonDraft({ name: 'Art', price: '5', duration_minutes: 300 }).ok).toBe(false);
  });
});

describe('booking flow entry', () => {
  const base = { id: 's', name: 'Gel manicure', description: '', price: 45, duration: 60, deposit: 15 };
  const addon = { id: A, name: 'Nail art', price: 10, duration_minutes: 15, active: true, display_order: 0 };

  it('a service without extras opens on the date step, exactly as before', () => {
    useBookingStore.getState().openModal(base);
    expect(useBookingStore.getState().step).toBe(1);
    expect(useBookingStore.getState().selectedAddonIds).toEqual([]);
  });

  it('a service with extras opens on the extras step', () => {
    useBookingStore.getState().openModal({ ...base, addons: [addon] });
    expect(useBookingStore.getState().step).toBe(STEP_EXTRAS);
  });

  it('archived extras or an online service skip the extras step', () => {
    useBookingStore.getState().openModal({ ...base, addons: [{ ...addon, active: false }] });
    expect(useBookingStore.getState().step).toBe(1);
    useBookingStore.getState().openModal({ ...base, location_type: 'online', addons: [addon] });
    expect(useBookingStore.getState().step).toBe(1);
    expect(offeredAddons({ location_type: 'online', addons: [addon] })).toEqual([]);
  });

  it('opening another service clears the extras picked before', () => {
    useBookingStore.getState().openModal({ ...base, addons: [addon] });
    useBookingStore.getState().setSelectedAddonIds([A]);
    useBookingStore.getState().openModal({ ...base, addons: [addon] });
    expect(useBookingStore.getState().selectedAddonIds).toEqual([]);
  });
});

describe('demo extras', () => {
  it('go on gel and extension services, never on removal, art or online services', () => {
    expect(demoAddonsFor({ name: 'Gel manicure' }).map((a) => a.name)).toEqual(['Nail art', 'French tips', 'Gel removal']);
    expect(demoAddonsFor({ name: 'Gel-X set, long' }).map((a) => a.name)).toContain('Extra length');
    expect(demoAddonsFor({ name: 'Gel removal' })).toEqual([]);
    expect(demoAddonsFor({ name: 'Chrome finish' })).toEqual([]);
    expect(demoAddonsFor({ name: 'Gel manicure', location_type: 'online' })).toEqual([]);
  });
});
