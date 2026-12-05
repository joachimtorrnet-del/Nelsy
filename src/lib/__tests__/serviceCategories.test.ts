import { describe, it, expect } from 'vitest';
import {
  OTHER_CATEGORY, categoryOptions, displayOrderUpdates, existingCategories, flattenGroups,
  groupServicesByCategory, matchesServiceQuery, moveCategory, moveServiceInCategory,
  normalizeCategory, shouldUseCategoryMenu,
} from '../serviceCategories';

type S = { id: string; name: string; category?: string | null; display_order?: number | null; description?: string };
const s = (id: string, name: string, category: string | null, display_order?: number): S => ({ id, name, category, display_order });

describe('normalizeCategory', () => {
  it('trims, collapses spaces and hides internal markers', () => {
    expect(normalizeCategory('  Gel   X ')).toBe('Gel X');
    expect(normalizeCategory('')).toBe('');
    expect(normalizeCategory(null)).toBe('');
    expect(normalizeCategory('_coaching')).toBe('');
  });
});

describe('groupServicesByCategory', () => {
  it('orders categories by their lowest display_order, then by name', () => {
    const groups = groupServicesByCategory([
      s('a', 'Acrylic full set', 'Acrylic', 5),
      s('b', 'Gel manicure', 'Gel', 2),
      s('c', 'Soak off', 'Removal', 2),
      s('d', 'Gel pedicure', 'Gel', 9),
    ]);
    expect(groups.map((g) => g.name)).toEqual(['Gel', 'Removal', 'Acrylic']);
    expect(groups[0].services.map((x) => x.id)).toEqual(['b', 'd']);
  });

  it('orders services by display_order, then name', () => {
    const [g] = groupServicesByCategory([
      s('1', 'Zebra', 'Gel', 1),
      s('2', 'Alpha', 'Gel', 1),
      s('3', 'Middle', 'Gel', 0),
    ]);
    expect(g.services.map((x) => x.name)).toEqual(['Middle', 'Alpha', 'Zebra']);
  });

  it('falls back to list position when display_order is missing', () => {
    const groups = groupServicesByCategory([s('1', 'B', 'Refill'), s('2', 'A', 'Gel'), s('3', 'C', 'Refill')]);
    expect(groups.map((g) => g.name)).toEqual(['Refill', 'Gel']);
    expect(groups[0].services.map((x) => x.id)).toEqual(['1', '3']);
  });

  it('is a single group when every service shares one category, blank included', () => {
    expect(groupServicesByCategory([s('1', 'A', 'Nails'), s('2', 'B', 'nails ')])).toHaveLength(1);
    const blank = groupServicesByCategory([s('1', 'A', null), s('2', 'B', '')]);
    expect(blank).toHaveLength(1);
    expect(blank[0].key).toBe('');
  });

  it('puts services with no category in a last "Other" group when mixed', () => {
    const groups = groupServicesByCategory([s('1', 'A', null, 0), s('2', 'B', 'Gel', 3), s('3', 'C', '_digital', 1)]);
    expect(groups.map((g) => g.name)).toEqual(['Gel', OTHER_CATEGORY]);
    expect(groups[1].services.map((x) => x.id)).toEqual(['1', '3']);
  });

  it('merges categories that differ only by case and keeps the first spelling', () => {
    const groups = groupServicesByCategory([s('1', 'A', 'Gel-X', 0), s('2', 'B', 'gel-x', 1), s('3', 'C', 'Acrylic', 2)]);
    expect(groups.map((g) => g.name)).toEqual(['Gel-X', 'Acrylic']);
    expect(groups[0].services).toHaveLength(2);
  });

  it('does not mutate its input', () => {
    const input = [s('1', 'B', 'Gel', 2), s('2', 'A', 'Gel', 1)];
    groupServicesByCategory(input);
    expect(input.map((x) => x.id)).toEqual(['1', '2']);
  });

  it('returns nothing for no services', () => {
    expect(groupServicesByCategory([])).toEqual([]);
  });
});

describe('shouldUseCategoryMenu', () => {
  const many = (n: number, cat: string | null) => Array.from({ length: n }, (_, i) => s(String(i), `S${i}`, cat, i));
  it('keeps the classic look for up to 6 services in one category', () => {
    expect(shouldUseCategoryMenu(many(6, 'Nails'))).toBe(false);
    expect(shouldUseCategoryMenu(many(3, null))).toBe(false);
  });
  it('switches above 6 services or with two categories', () => {
    expect(shouldUseCategoryMenu(many(7, 'Nails'))).toBe(true);
    expect(shouldUseCategoryMenu([s('1', 'A', 'Gel'), s('2', 'B', 'Acrylic')])).toBe(true);
  });
});

describe('search and options', () => {
  it('matches name, description and category without case or accents', () => {
    const svc = { ...s('1', 'Pédicure spa', 'Pedicure'), description: 'Soak and scrub' };
    expect(matchesServiceQuery(svc, 'pedi')).toBe(true);
    expect(matchesServiceQuery(svc, 'SCRUB')).toBe(true);
    expect(matchesServiceQuery(svc, 'acrylic')).toBe(false);
    expect(matchesServiceQuery(svc, '  ')).toBe(true);
  });

  it('lists her categories first, then suggestions she does not have', () => {
    const list = [s('1', 'A', 'Russian manicure', 0), s('2', 'B', 'gel', 1)];
    expect(existingCategories(list)).toEqual(['Russian manicure', 'gel']);
    const opts = categoryOptions(list);
    expect(opts.slice(0, 2)).toEqual(['Russian manicure', 'gel']);
    expect(opts).not.toContain('Gel');
    expect(opts).toContain('Gel-X');
    expect(categoryOptions(list, 'pedi')).toEqual(['Pedicure']);
  });
});

describe('reordering', () => {
  const list = [
    s('g1', 'Gel 1', 'Gel', 0), s('g2', 'Gel 2', 'Gel', 1), s('g3', 'Gel 3', 'Gel', 2),
    s('a1', 'Acrylic 1', 'Acrylic', 3), s('a2', 'Acrylic 2', 'Acrylic', 4),
  ];

  it('moves a service inside its category only', () => {
    const groups = moveServiceInCategory(groupServicesByCategory(list), 'g3', 0);
    expect(flattenGroups(groups).map((x) => x.id)).toEqual(['g3', 'g1', 'g2', 'a1', 'a2']);
  });

  it('moves a whole category and the new order survives regrouping', () => {
    const moved = flattenGroups(moveCategory(groupServicesByCategory(list), 'acrylic', 0));
    expect(moved.map((x) => x.id)).toEqual(['a1', 'a2', 'g1', 'g2', 'g3']);
    const stored = moved.map((x, i) => ({ ...x, display_order: i }));
    expect(groupServicesByCategory(stored).map((g) => g.name)).toEqual(['Acrylic', 'Gel']);
  });

  it('clamps out of range targets', () => {
    const groups = moveCategory(groupServicesByCategory(list), 'gel', 99);
    expect(groups.map((g) => g.key)).toEqual(['acrylic', 'gel']);
  });

  it('writes only the rows whose display_order changed', () => {
    const ordered = [s('a', 'A', 'Gel', 0), s('c', 'C', 'Gel', 2), s('b', 'B', 'Gel', 1)];
    expect(displayOrderUpdates(ordered)).toEqual([{ id: 'c', display_order: 1 }, { id: 'b', display_order: 2 }]);
  });
});
