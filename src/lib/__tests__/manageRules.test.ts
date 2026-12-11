/**
 * Client manage page rules: who can still cancel or move, the cut-off, and the limit on moves
 * (supabase/functions/_shared/manage-rules.ts, used by the edge function manage-booking).
 */
import { describe, it, expect } from 'vitest';
import {
  MAX_CLIENT_MOVES,
  blockedReason,
  canMove,
  cutoffHours,
  moveCount,
  movesLeft,
} from '../../../supabase/functions/_shared/manage-rules.ts';
import { movedMessage } from '../../../supabase/functions/_shared/push-messages.ts';

const now = new Date('2026-12-10T22:23:00Z');
const hoursAhead = (h: number) => new Date(now.getTime() + h * 3600_000).toISOString();
const booking = (over: Partial<Parameters<typeof blockedReason>[0]> = {}) => ({
  status: 'confirmed',
  start: hoursAhead(72),
  changesEnabled: true,
  cancellationHours: 12,
  ...over,
});

describe('cut-off', () => {
  it('uses the hours the pro set, 24 when missing or absurd', () => {
    expect(cutoffHours(12)).toBe(12);
    expect(cutoffHours('48')).toBe(48);
    expect(cutoffHours(0)).toBe(0);
    expect(cutoffHours(null)).toBe(24);
    expect(cutoffHours(undefined)).toBe(24);
    expect(cutoffHours(-1)).toBe(24);
    expect(cutoffHours(721)).toBe(24);
    expect(cutoffHours('soon')).toBe(24);
  });

  it('lets her change a confirmed or paid booking well before the cut-off', () => {
    expect(blockedReason(booking(), now)).toBeNull();
    expect(blockedReason(booking({ status: 'paid' }), now)).toBeNull();
  });

  it('closes exactly at the cut-off', () => {
    expect(blockedReason(booking({ start: hoursAhead(12) }), now)).toBeNull();
    expect(blockedReason(booking({ start: hoursAhead(11.99) }), now)).toBe('too_late');
    expect(blockedReason(booking({ start: hoursAhead(30), cancellationHours: 48 }), now)).toBe('too_late');
  });

  it('with a cut-off of 0 she can change it until it starts', () => {
    expect(blockedReason(booking({ start: hoursAhead(0.1), cancellationHours: 0 }), now)).toBeNull();
    expect(blockedReason(booking({ start: now.toISOString(), cancellationHours: 0 }), now)).toBe('past');
  });

  it('never changes a booking that started, is cancelled or is not confirmed', () => {
    expect(blockedReason(booking({ start: hoursAhead(-1) }), now)).toBe('past');
    expect(blockedReason(booking({ start: 'not a date' }), now)).toBe('past');
    expect(blockedReason(booking({ status: 'cancelled' }), now)).toBe('cancelled');
    for (const status of ['pending', 'completed', 'no_show', 'refunded', 'expired']) {
      expect(blockedReason(booking({ status }), now)).toBe('not_confirmed');
    }
  });

  it('respects the pro switching client changes off (only an explicit false)', () => {
    expect(blockedReason(booking({ changesEnabled: false }), now)).toBe('disabled');
    expect(blockedReason(booking({ changesEnabled: null }), now)).toBeNull();
  });
});

describe('limit on moves', () => {
  it('reads the counter safely', () => {
    expect(moveCount(2)).toBe(2);
    expect(moveCount('2')).toBe(2);
    expect(moveCount(null)).toBe(0);
    expect(moveCount(undefined)).toBe(0);
    expect(moveCount(-4)).toBe(0);
    expect(moveCount('x')).toBe(0);
  });

  it(`allows ${MAX_CLIENT_MOVES} moves per booking, then stops`, () => {
    expect(MAX_CLIENT_MOVES).toBe(3);
    expect(movesLeft(0)).toBe(3);
    expect(movesLeft(2)).toBe(1);
    expect(movesLeft(3)).toBe(0);
    expect(movesLeft(9)).toBe(0);
    expect(canMove(null, 0)).toBe(true);
    expect(canMove(null, 2)).toBe(true);
    expect(canMove(null, 3)).toBe(false);
  });

  it('does not enforce the limit while the counter is unknown (column not there yet)', () => {
    expect(canMove(null, null)).toBe(true);
  });

  it('never lets her move when she could not cancel either', () => {
    expect(canMove('too_late', 0)).toBe(false);
    expect(canMove('disabled', 0)).toBe(false);
    expect(canMove('cancelled', 0)).toBe(false);
  });
});

describe('push to the pro when a client moves her appointment', () => {
  const moved = {
    clientName: 'Jade M.',
    serviceName: 'Gel manicure',
    previousDatetime: '2026-12-28T15:00:00Z',
    bookingDatetime: '2026-12-30T00:00:00Z',
    timezone: 'America/Chicago',
  };

  it('says who, what, from when to when, in the pro time zone', () => {
    const m = movedMessage(moved);
    expect(m.title).toBe('🔁 Appointment moved');
    expect(m.body).toBe('Jade M. · Gel manicure · from Mon, Dec 28 at 9:00 AM to Tue, Dec 29 at 6:00 PM');
    expect(m.route).toBe('/bookings');
  });

  it('follows the new-booking toggle', () => {
    expect(movedMessage(moved).kind).toBe('new_booking');
  });

  it('still says something when the old time is unknown', () => {
    expect(movedMessage({ ...moved, previousDatetime: null }).body).toBe('Jade M. · Gel manicure · Tue, Dec 29 at 6:00 PM');
  });
});
