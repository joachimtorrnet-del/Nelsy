// Add-on options ("extras") on services, app side.
// The totals and validation rules live in supabase/functions/_shared/addons.ts, shared with the
// create-payment-intent edge function so the page and the server always agree.
export {
  MAX_ADDONS,
  bookingTotals,
  parseAddonIds,
  resolveAddons,
  serviceWithAddonsLabel,
} from '../../supabase/functions/_shared/addons.ts';
export type { AddonLike, AvailableAddon, BookingTotals } from '../../supabase/functions/_shared/addons.ts';

/** A row of service_addons (the pro's library of extras). */
export interface ServiceAddon {
  id: string;
  profile_id?: string;
  name: string;
  description?: string | null;
  price: number;
  duration_minutes: number;
  active: boolean;
  display_order: number;
}

/** An extra copied onto a booking (booking_addons). */
export interface BookingAddon {
  addon_id: string | null;
  name: string;
  price: number;
  duration_minutes: number;
}

/** Durations an extra can add, in the editors. */
export const ADDON_DURATIONS = [0, 5, 10, 15, 20, 30, 45, 60, 90];

/** "+15 min", "+1 h 30" (empty for 0). */
export function addonDurationLabel(minutes: number): string {
  if (!minutes) return '';
  const h = Math.floor(minutes / 60);
  const m = minutes % 60;
  if (!h) return `+${m} min`;
  return m ? `+${h} h ${m}` : `+${h} h`;
}

/** Only in-person services take extras. */
export function serviceTakesAddons(service: { location_type?: string | null }): boolean {
  return service.location_type !== 'online';
}

/** The extras a client can pick on this service: active ones, never on online video services. */
export function offeredAddons(service: { addons?: ServiceAddon[]; location_type?: string | null }): ServiceAddon[] {
  if (!serviceTakesAddons(service)) return [];
  return (service.addons ?? []).filter((a) => a.active);
}

/** "1 h 45 min", "45 min". */
export function durationText(minutes: number): string {
  const h = Math.floor(minutes / 60);
  const m = minutes % 60;
  if (!h) return `${m} min`;
  return m ? `${h} h ${m} min` : `${h} h`;
}

/** What the pro types in the extra form (editors and library). */
export interface AddonDraft {
  name: string;
  price: string;
  duration_minutes: number;
}

export const emptyAddonDraft: AddonDraft = { name: '', price: '', duration_minutes: 15 };

export function addonToDraft(a: Pick<ServiceAddon, 'name' | 'price' | 'duration_minutes'>): AddonDraft {
  return { name: a.name, price: String(a.price), duration_minutes: a.duration_minutes };
}

export type DraftResult =
  | { ok: true; input: { name: string; price: number; duration_minutes: number } }
  | { ok: false; error: string };

/** Checks the extra form: a name, a price of 0 or more, minutes in steps of 5 up to 4 hours. */
export function parseAddonDraft(d: AddonDraft): DraftResult {
  const name = d.name.trim();
  if (!name) return { ok: false, error: 'Name the extra, for example Nail art.' };
  if (name.length > 80) return { ok: false, error: 'Keep the name under 80 characters.' };
  const price = Number(d.price.replace(',', '.').trim());
  if (d.price.trim() === '' || !Number.isFinite(price) || price < 0) return { ok: false, error: 'Enter a price (0 if it is free).' };
  if (price > 100000) return { ok: false, error: 'This price looks too high.' };
  const minutes = Math.round(d.duration_minutes);
  if (minutes < 0 || minutes > 240 || minutes % 5 !== 0) return { ok: false, error: 'Pick the extra time.' };
  return { ok: true, input: { name, price: Math.round(price * 100) / 100, duration_minutes: minutes } };
}
