// Pure rules of the client manage page (/manage/<token>, edge function manage-booking).
// No Deno APIs and no network: imported by manage-booking AND by the Node unit tests in
// src/lib/__tests__/manageRules.test.ts. Keep it that way.

/** Statuses a client may still cancel or move. */
export const CHANGEABLE = ['confirmed', 'paid']

/** How many times a client may move one booking herself. After that she contacts the pro. */
export const MAX_CLIENT_MOVES = 3

export type Blocked = 'disabled' | 'cancelled' | 'not_confirmed' | 'past' | 'too_late'

/** profiles.cancellation_hours, or 24 when it is missing or out of range. */
export function cutoffHours(value: unknown): number {
  if (value === null || value === undefined || value === '') return 24
  const h = Number(value)
  return Number.isFinite(h) && h >= 0 && h <= 720 ? h : 24
}

export interface ChangeInput {
  status: unknown
  /** bookings.booking_datetime (ISO). */
  start: unknown
  /** profiles.client_changes_enabled: only an explicit false switches changes off. */
  changesEnabled: unknown
  /** profiles.cancellation_hours. */
  cancellationHours: unknown
}

/** Why she cannot cancel or move any more, or null when she still can. One rule for both. */
export function blockedReason(b: ChangeInput, now: Date): Blocked | null {
  const status = String(b.status)
  if (status === 'cancelled') return 'cancelled'
  if (!CHANGEABLE.includes(status)) return 'not_confirmed'
  const start = new Date(String(b.start)).getTime()
  if (!Number.isFinite(start) || start <= now.getTime()) return 'past'
  if (b.changesEnabled === false) return 'disabled'
  if (start - now.getTime() < cutoffHours(b.cancellationHours) * 3600_000) return 'too_late'
  return null
}

/** bookings.client_reschedule_count as a safe number (0 when missing). */
export function moveCount(value: unknown): number {
  const n = Math.floor(Number(value))
  return Number.isFinite(n) && n > 0 ? n : 0
}

export function movesLeft(count: unknown): number {
  return Math.max(0, MAX_CLIENT_MOVES - moveCount(count))
}

/** Moving needs everything cancelling needs, plus one of her moves left. */
export function canMove(blocked: Blocked | null, count: unknown): boolean {
  return blocked === null && movesLeft(count) > 0
}
