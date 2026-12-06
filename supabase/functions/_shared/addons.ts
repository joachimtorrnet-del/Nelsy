// Add-on options ("extras") on services: totals and validation.
//
// Pure functions, no imports: used by the create-payment-intent edge function (the authority on
// price and duration) and by the web/app booking flow (display and slot search), so both always
// compute the same numbers. Tested in src/lib/__tests__/addons.test.ts.
//
// The one rule that keeps existing bookings safe: with no extra chosen, bookingTotals returns
// the service's own price and duration unchanged, so every downstream input is identical.

export interface AddonLike {
  id: string
  name: string
  price: number
  duration_minutes: number
}

export interface AvailableAddon extends AddonLike {
  active: boolean
}

export interface BookingTotals {
  /** Service price + extras (what price_total stores). */
  price: number
  /** Service duration + extras, in minutes (what duration_minutes stores and slots are searched with). */
  duration: number
  addonsPrice: number
  addonsDuration: number
}

/** Most extras a client can pick on one booking. */
export const MAX_ADDONS = 10

const UUID_RE = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i

const cents = (n: number) => Math.round(n * 100) / 100

function safeNumber(n: unknown): number {
  const v = Number(n)
  return Number.isFinite(v) && v > 0 ? v : 0
}

/** Price and duration of a booking: the service plus the chosen extras. */
export function bookingTotals(
  service: { price: number; duration: number },
  addons: readonly Pick<AddonLike, 'price' | 'duration_minutes'>[] = [],
): BookingTotals {
  if (addons.length === 0) {
    return { price: service.price, duration: service.duration, addonsPrice: 0, addonsDuration: 0 }
  }
  const addonsPrice = cents(addons.reduce((sum, a) => sum + safeNumber(a.price), 0))
  const addonsDuration = addons.reduce((sum, a) => sum + Math.round(safeNumber(a.duration_minutes)), 0)
  return {
    price: cents(service.price + addonsPrice),
    duration: service.duration + addonsDuration,
    addonsPrice,
    addonsDuration,
  }
}

export type ParseResult = { ok: true; ids: string[] } | { ok: false; error: string }

/** Validates the addon_ids a client sends. Missing or null means "no extras". */
export function parseAddonIds(raw: unknown): ParseResult {
  if (raw === undefined || raw === null) return { ok: true, ids: [] }
  if (!Array.isArray(raw)) return { ok: false, error: 'Invalid extras' }
  if (raw.length > MAX_ADDONS) return { ok: false, error: `You can choose up to ${MAX_ADDONS} extras` }
  const ids: string[] = []
  for (const id of raw) {
    if (typeof id !== 'string' || !UUID_RE.test(id)) return { ok: false, error: 'Invalid extras' }
    const lower = id.toLowerCase()
    if (ids.includes(lower)) return { ok: false, error: 'Invalid extras' }
    ids.push(lower)
  }
  return { ok: true, ids }
}

export type ResolveResult<T extends AddonLike> = { ok: true; addons: T[] } | { ok: false; error: string }

/**
 * Matches chosen ids against the extras this service offers (already filtered to the right pro
 * and service by the caller). Every id must be offered and active. Online video services take no
 * extras. The result keeps the order of `available` (the pro's display order).
 */
export function resolveAddons<T extends AvailableAddon>(
  ids: readonly string[],
  available: readonly T[],
  opts: { online: boolean },
): ResolveResult<T> {
  if (ids.length === 0) return { ok: true, addons: [] }
  if (opts.online) return { ok: false, error: 'Extras are not available for online sessions' }
  const wanted = new Set(ids.map((id) => id.toLowerCase()))
  const picked = available.filter((a) => a.active && wanted.has(a.id.toLowerCase()))
  if (picked.length !== wanted.size) return { ok: false, error: 'This option is no longer available. Please review your extras.' }
  return { ok: true, addons: picked }
}

/** "Gel manicure + Nail art, French tips" (or just the service name without extras). */
export function serviceWithAddonsLabel(serviceName: string, addonNames: readonly string[]): string {
  const names = addonNames.map((n) => n.trim()).filter(Boolean)
  return names.length ? `${serviceName} + ${names.join(', ')}` : serviceName
}
