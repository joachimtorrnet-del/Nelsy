import { describe, expect, it } from 'vitest';
import { changePercent, computeAnalytics, dayKeys } from '../proAnalytics';

// Noon UTC on Dec 10, 2026: "today" in UTC
const NOW = Date.parse('2026-12-10T12:00:00Z');
const at = (daysAgo: number) => new Date(NOW - daysAgo * 86_400_000).toISOString();

describe('computeAnalytics', () => {
  it('counts this period and the one before, by day', () => {
    const a = computeAnalytics({
      range: 7, tz: 'UTC', now: NOW,
      views: [{ created_at: at(0), source: 'instagram' }, { created_at: at(1), source: 'tiktok' }, { created_at: at(9), source: 'instagram' }, { created_at: at(2), source: 'weird' }],
      payments: [{ created_at: at(0), amount: 40, method: 'stripe' }, { created_at: at(3), amount: 25, method: 'cash' }, { created_at: at(10), amount: 99, method: 'stripe' }],
      bookings: [
        { datetime: at(1), status: 'completed', serviceName: 'Gel-X', price: 65 },
        { datetime: at(2), status: 'cancelled', serviceName: 'Gel-X', price: 65 },
        { datetime: at(8), status: 'paid', serviceName: 'Fill', price: 45 },
      ],
    });
    expect(a.days).toEqual(dayKeys(7, 'UTC', NOW));
    expect(a.days[6]).toBe('2026-12-10');
    expect(a.totals).toEqual({ visits: 3, collected: 65, bookings: 1 });
    expect(a.previous).toEqual({ visits: 1, collected: 99, bookings: 1 });
    expect(a.series.visits[6]).toBe(1);
    expect(a.online).toBe(40);
    expect(a.studio).toBe(25);
    expect(a.sources.map((s) => s.id).sort()).toEqual(['instagram', 'other', 'tiktok']);
    expect(a.services).toEqual([{ name: 'Gel-X', count: 1 }]);
  });

  it('leaves future appointments out', () => {
    const a = computeAnalytics({ range: 7, tz: 'UTC', now: NOW, views: [], payments: [], bookings: [{ datetime: at(-1), status: 'confirmed', serviceName: 'X', price: 1 }] });
    expect(a.totals.bookings).toBe(0);
  });
});

describe('changePercent', () => {
  it('compares with the period before, nothing when there is no earlier figure', () => {
    expect(changePercent(150, 100)).toBe(50);
    expect(changePercent(50, 100)).toBe(-50);
    expect(changePercent(10, 0)).toBeNull();
    expect(changePercent(5, 5)).toBeNull();
  });
});
