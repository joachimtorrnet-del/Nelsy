// Data access of the extras (add-on options): the pro's library (service_addons) and which
// services offer which extras (service_addon_links). Reads never throw for the public page:
// before the migration is applied, or on any error, a service simply has no extras.
import type { SupabaseClient } from '@supabase/supabase-js';
import { supabase } from './supabase';
import type { ServiceAddon } from './addons';
import { serviceTakesAddons } from './addons';
import type { Service } from '@/types';

const ADDON_COLUMNS = 'id, profile_id, name, description, price, duration_minutes, active, display_order';

function toAddon(r: Record<string, unknown>): ServiceAddon {
  return {
    id: String(r.id),
    profile_id: r.profile_id ? String(r.profile_id) : undefined,
    name: String(r.name ?? ''),
    description: (r.description as string | null) ?? null,
    price: Number(r.price) || 0,
    duration_minutes: Number(r.duration_minutes) || 0,
    active: r.active !== false,
    display_order: Number(r.display_order) || 0,
  };
}

const byOrder = (a: ServiceAddon, b: ServiceAddon) => a.display_order - b.display_order || a.name.localeCompare(b.name);

/** service id → extras it offers. activeOnly drops archived extras (the public page). */
export async function fetchAddonsByService(
  client: SupabaseClient,
  profileId: string,
  { activeOnly }: { activeOnly: boolean },
): Promise<Map<string, ServiceAddon[]>> {
  const map = new Map<string, ServiceAddon[]>();
  try {
    const { data, error } = await client
      .from('service_addon_links')
      .select(`service_id, service_addons(${ADDON_COLUMNS})`)
      .eq('profile_id', profileId);
    if (error || !data) return map;
    for (const row of data as { service_id: string; service_addons: Record<string, unknown> | Record<string, unknown>[] | null }[]) {
      const raw = Array.isArray(row.service_addons) ? row.service_addons[0] : row.service_addons;
      if (!raw) continue;
      const addon = toAddon(raw);
      if (activeOnly && !addon.active) continue;
      map.set(row.service_id, [...(map.get(row.service_id) ?? []), addon]);
    }
    for (const list of map.values()) list.sort(byOrder);
  } catch {
    // No extras rather than a broken page
  }
  return map;
}

/** Puts the active extras on each in-person service (the public booking page). */
export function attachAddons(services: Service[], byService: Map<string, ServiceAddon[]>): Service[] {
  if (byService.size === 0) return services;
  return services.map((s) => {
    const addons = serviceTakesAddons(s) ? byService.get(s.id) : undefined;
    return addons?.length ? { ...s, addons } : s;
  });
}

// ── Pro side: library and links ───────────────────────────────────────────────

export interface AddonInput {
  name: string;
  description?: string | null;
  price: number;
  duration_minutes: number;
}

export interface AddonsApi {
  list(profileId: string): Promise<ServiceAddon[]>;
  create(profileId: string, input: AddonInput): Promise<ServiceAddon>;
  update(id: string, patch: Partial<AddonInput> & { active?: boolean }): Promise<void>;
  /** Deletes the extra. Past bookings keep their copy (booking_addons). */
  remove(id: string): Promise<void>;
  /** Ids of the extras a service offers. */
  linkedIds(serviceId: string): Promise<string[]>;
  /** Replaces the extras a service offers. */
  setLinks(profileId: string, serviceId: string, addonIds: string[]): Promise<void>;
  /** How many services offer each extra (library screen). */
  usage(profileId: string): Promise<Map<string, number>>;
}

function client(): SupabaseClient {
  if (!supabase) throw new Error('Supabase not initialized');
  return supabase;
}

export const addonsApi: AddonsApi = {
  async list(profileId) {
    const { data, error } = await client().from('service_addons').select(ADDON_COLUMNS).eq('profile_id', profileId);
    if (error) throw error;
    return ((data ?? []) as Record<string, unknown>[]).map(toAddon).sort(byOrder);
  },

  async create(profileId, input) {
    const { data: last } = await client()
      .from('service_addons').select('display_order').eq('profile_id', profileId)
      .order('display_order', { ascending: false }).limit(1);
    const next = ((last ?? [])[0] as { display_order?: number } | undefined)?.display_order ?? -1;
    const { data, error } = await client()
      .from('service_addons')
      .insert({
        profile_id: profileId,
        name: input.name.trim().slice(0, 80),
        description: input.description?.trim() || null,
        price: Math.round(input.price * 100) / 100,
        duration_minutes: input.duration_minutes,
        display_order: next + 1,
      })
      .select(ADDON_COLUMNS)
      .single();
    if (error) throw error;
    return toAddon(data as Record<string, unknown>);
  },

  async update(id, patch) {
    const row: Record<string, unknown> = { updated_at: new Date().toISOString() };
    if (patch.name !== undefined) row.name = patch.name.trim().slice(0, 80);
    if (patch.description !== undefined) row.description = patch.description?.trim() || null;
    if (patch.price !== undefined) row.price = Math.round(patch.price * 100) / 100;
    if (patch.duration_minutes !== undefined) row.duration_minutes = patch.duration_minutes;
    if (patch.active !== undefined) row.active = patch.active;
    const { error } = await client().from('service_addons').update(row).eq('id', id);
    if (error) throw error;
  },

  async remove(id) {
    const { error } = await client().from('service_addons').delete().eq('id', id);
    if (error) throw error;
  },

  async linkedIds(serviceId) {
    const { data, error } = await client().from('service_addon_links').select('addon_id').eq('service_id', serviceId);
    if (error) throw error;
    return ((data ?? []) as { addon_id: string }[]).map((r) => r.addon_id);
  },

  async setLinks(profileId, serviceId, addonIds) {
    const db = client();
    const { error: delError } = await db.from('service_addon_links').delete().eq('service_id', serviceId);
    if (delError) throw delError;
    if (addonIds.length === 0) return;
    const { error } = await db.from('service_addon_links').insert(
      addonIds.map((addon_id, i) => ({ service_id: serviceId, addon_id, profile_id: profileId, display_order: i })),
    );
    if (error) throw error;
  },

  async usage(profileId) {
    const counts = new Map<string, number>();
    const { data, error } = await client().from('service_addon_links').select('addon_id').eq('profile_id', profileId);
    if (error) throw error;
    for (const r of (data ?? []) as { addon_id: string }[]) counts.set(r.addon_id, (counts.get(r.addon_id) ?? 0) + 1);
    return counts;
  },
};

/** In-memory version for the dev sandboxes and the app demo mode. */
export function createDemoAddonsApi(seed: ServiceAddon[], links: Record<string, string[]> = {}): AddonsApi {
  let addons = seed.map((a) => ({ ...a }));
  const linkMap = new Map<string, string[]>(Object.entries(links));
  let n = 0;
  return {
    async list() { return [...addons].sort(byOrder); },
    async create(profileId, input) {
      const a: ServiceAddon = {
        id: `demo-addon-${++n}`, profile_id: profileId, name: input.name.trim(), description: input.description ?? null,
        price: input.price, duration_minutes: input.duration_minutes, active: true,
        display_order: addons.length,
      };
      addons = [...addons, a];
      return a;
    },
    async update(id, patch) {
      addons = addons.map((a) => (a.id === id ? { ...a, ...patch } : a));
    },
    async remove(id) {
      addons = addons.filter((a) => a.id !== id);
      for (const [k, v] of linkMap) linkMap.set(k, v.filter((x) => x !== id));
    },
    async linkedIds(serviceId) { return linkMap.get(serviceId) ?? []; },
    async setLinks(_p, serviceId, addonIds) { linkMap.set(serviceId, [...addonIds]); },
    async usage() {
      const counts = new Map<string, number>();
      for (const ids of linkMap.values()) for (const id of ids) counts.set(id, (counts.get(id) ?? 0) + 1);
      return counts;
    },
  };
}
