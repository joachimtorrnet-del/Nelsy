import { describe, it, expect } from 'vitest';
import { clientFormat, formatInstant, formatLongDay, formatShortDay, formatSlotTime, formatTimeRange, weekdayHeaders } from '../clientFormat';

const US = clientFormat({ timezone: 'America/Chicago' });
const FR = clientFormat({ timezone: 'Europe/Paris' });

describe('clientFormat', () => {
  it('reads the habits of the country from the time zone', () => {
    expect(US).toEqual({ hour12: true, monthFirst: true, weekStart: 0 });
    expect(FR).toEqual({ hour12: false, monthFirst: false, weekStart: 1 });
    expect(clientFormat({ timezone: 'America/Toronto' })).toMatchObject({ hour12: true, monthFirst: true });
    expect(clientFormat({ timezone: 'Australia/Sydney' })).toMatchObject({ hour12: true, monthFirst: false, weekStart: 1 });
    expect(clientFormat({ timezone: 'Europe/London' })).toMatchObject({ hour12: false, monthFirst: false });
  });

  it('falls back to the currency, then to the 24-hour clock', () => {
    expect(clientFormat({ timezone: null, currency: 'usd' }).hour12).toBe(true);
    expect(clientFormat({ timezone: 'Mars/Olympus', currency: 'CAD' }).hour12).toBe(true);
    expect(clientFormat({ timezone: null, currency: 'EUR' }).hour12).toBe(false);
    expect(clientFormat({}).hour12).toBe(false);
    // The time zone wins over the currency (a studio in Paris that prices in dollars)
    expect(clientFormat({ timezone: 'Europe/Paris', currency: 'USD' }).hour12).toBe(false);
  });
});

describe('times', () => {
  it('shows a slot on the 12-hour clock', () => {
    expect(formatSlotTime('09:00', US)).toBe('9:00 AM');
    expect(formatSlotTime('18:00', US)).toBe('6:00 PM');
    expect(formatSlotTime('00:30', US)).toBe('12:30 AM');
    expect(formatSlotTime('12:00', US)).toBe('12:00 PM');
    expect(formatSlotTime('23:45', US)).toBe('11:45 PM');
  });

  it('keeps the 24-hour clock elsewhere', () => {
    expect(formatSlotTime('09:00', FR)).toBe('09:00');
    expect(formatSlotTime('18:00', FR)).toBe('18:00');
  });

  it('shows a start and an end', () => {
    expect(formatTimeRange('18:00', 60, US)).toBe('6:00 PM to 7:00 PM');
    expect(formatTimeRange('11:30', 90, US)).toBe('11:30 AM to 1:00 PM');
    expect(formatTimeRange('18:00', 60, FR)).toBe('18:00 to 19:00');
    expect(formatTimeRange('23:30', 60, FR)).toBe('23:30 to 00:30');
  });
});

describe('days', () => {
  it('writes the month first for a US studio', () => {
    expect(formatLongDay('2026-12-28', US)).toBe('Monday, December 28');
    expect(formatShortDay('2026-12-28', US)).toBe('Mon, Dec 28');
  });

  it('writes the day first elsewhere', () => {
    expect(formatLongDay('2026-12-28', FR)).toBe('Monday 28 December');
    expect(formatShortDay('2027-01-03', FR)).toBe('Sun 3 Jan');
  });

  it('starts the week on the right day', () => {
    expect(weekdayHeaders(US).map((d) => d.short).join('')).toBe('SMTWTFS');
    expect(weekdayHeaders(FR).map((d) => d.long)[0]).toBe('Monday');
  });
});

describe('a stored booking', () => {
  it('is read in the studio time zone, whatever the device', () => {
    // 15:00 UTC on Dec 28 is 9:00 in Chicago and 16:00 in Paris
    expect(formatInstant('2026-12-28T15:00:00Z', 'America/Chicago', US)).toEqual({ date: 'Monday, December 28', time: '9:00 AM' });
    expect(formatInstant('2026-12-28T15:00:00Z', 'Europe/Paris', FR)).toEqual({ date: 'Monday 28 December', time: '16:00' });
    // Late evening in Chicago is already the next day in UTC
    expect(formatInstant('2026-12-29T03:30:00Z', 'America/Chicago', US)).toEqual({ date: 'Monday, December 28', time: '9:30 PM' });
    // Midnight is 12:00 AM, not 24:00
    expect(formatInstant('2026-12-28T06:00:00Z', 'America/Chicago', US).time).toBe('12:00 AM');
  });
});
