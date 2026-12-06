// Demo extras (add-on options) for the demo studio, the app demo mode and the dev sandboxes.
// Never written to the database.
import type { Service } from '@/types';
import type { ServiceAddon } from './addons';

export const DEMO_ADDONS: ServiceAddon[] = [
  { id: 'a0000000-0000-4000-8000-000000000001', name: 'Nail art', description: 'Simple design on two nails per hand.', price: 10, duration_minutes: 15, active: true, display_order: 0 },
  { id: 'a0000000-0000-4000-8000-000000000002', name: 'French tips', description: null, price: 8, duration_minutes: 15, active: true, display_order: 1 },
  { id: 'a0000000-0000-4000-8000-000000000003', name: 'Gel removal', description: 'Soak-off of your previous set.', price: 10, duration_minutes: 20, active: true, display_order: 2 },
  { id: 'a0000000-0000-4000-8000-000000000004', name: 'Extra length', description: null, price: 10, duration_minutes: 15, active: true, display_order: 3 },
];

const [NAIL_ART, FRENCH, REMOVAL, LENGTH] = DEMO_ADDONS;

/** Which demo extras suit a service, from its name (an empty list for the others). */
export function demoAddonsFor(service: Pick<Service, 'name' | 'location_type'>): ServiceAddon[] {
  if (service.location_type === 'online') return [];
  const n = service.name.toLowerCase();
  if (/removal|repair|per nail|add-on|chrome|charms|custom art|polish change|pedicure|nail art/.test(n)) return [];
  if (/gel-x|acrylic full set|extension|capsule|with tips|full set/.test(n)) return [NAIL_ART, FRENCH, LENGTH, REMOVAL];
  if (/gel|manicure|signature|builder|fill|infill/.test(n)) return [NAIL_ART, FRENCH, REMOVAL];
  return [];
}

/** The demo services with their extras attached. */
export function withDemoAddons<T extends Service>(services: T[]): T[] {
  return services.map((s) => {
    const addons = s.addons ?? demoAddonsFor(s);
    return addons.length ? { ...s, addons } : s;
  });
}

/** service id → ids of its demo extras (for the in-memory editors). */
export function demoAddonLinks(services: Pick<Service, 'id' | 'name' | 'location_type'>[]): Record<string, string[]> {
  return Object.fromEntries(services.map((s) => [s.id, demoAddonsFor(s).map((a) => a.id)]).filter(([, ids]) => ids.length > 0));
}
