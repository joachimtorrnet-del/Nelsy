/**
 * Service menu categories, built from the existing `services.category` text column.
 *
 * Ordering rules (shared by the public page, the app My page and the website services list):
 * - A service's position is its `display_order`, or its index in the list when it has none.
 * - Categories are ordered by the lowest position among their services, then alphabetically.
 * - Inside a category: position, then name.
 * - A blank category (or an internal marker starting with "_") is "no category". When every
 *   service shares one category (including "no category"), there is a single group. When
 *   categories are mixed, services with no category go in a last "Other" group.
 */

export const OTHER_CATEGORY = 'Other';
/** Longest category name the editors accept. */
export const CATEGORY_MAX = 40;

/** Shown in the category picker after the pro's own categories. */
export const CATEGORY_SUGGESTIONS = [
  'Gel',
  'Gel-X',
  'Acrylic',
  'Builder gel',
  'Refill',
  'Removal',
  'Nail art',
  'Manicure',
  'Pedicure',
  'Add-ons',
];

/** Up to this many services in a single category, the public page keeps its classic cards. */
export const CLASSIC_MENU_MAX = 6;
/** Above this many services, the public page shows a search field. */
export const SEARCH_MIN = 16;

export interface CategorizedService {
  name: string;
  category?: string | null;
  display_order?: number | null;
}

export interface CategoryGroup<T> {
  /** Stable key for React and anchors. '' means "no category". */
  key: string;
  /** Label to show. */
  name: string;
  services: T[];
}

/** Trimmed category, or '' when it is blank or an internal marker. */
export function normalizeCategory(category: string | null | undefined): string {
  const c = (category ?? '').trim().replace(/\s+/g, ' ');
  if (!c || c.startsWith('_')) return '';
  return c;
}

/** Categories compare without case, so "gel" and "Gel " land together. */
function categoryKey(category: string | null | undefined): string {
  return normalizeCategory(category).toLocaleLowerCase();
}

const byName = (a: string, b: string) => a.localeCompare(b, undefined, { sensitivity: 'base' });

/** Groups services into ordered categories. Never mutates the input. */
export function groupServicesByCategory<T extends CategorizedService>(services: readonly T[]): CategoryGroup<T>[] {
  const pos = new Map<T, number>();
  services.forEach((s, i) => pos.set(s, typeof s.display_order === 'number' ? s.display_order : i));

  const groups = new Map<string, { name: string; services: T[]; min: number }>();
  for (const s of services) {
    const key = categoryKey(s.category);
    const p = pos.get(s)!;
    const g = groups.get(key);
    if (g) {
      g.services.push(s);
      g.min = Math.min(g.min, p);
    } else {
      groups.set(key, { name: normalizeCategory(s.category), services: [s], min: p });
    }
  }

  const sortServices = (list: T[]) =>
    [...list].sort((a, b) => pos.get(a)! - pos.get(b)! || byName(a.name, b.name));

  const named = [...groups.entries()].filter(([key]) => key !== '');
  const blank = groups.get('');

  // A single category (or none at all): one group, labelled with that category if it has one.
  if (groups.size <= 1) {
    const only = [...groups.entries()][0];
    if (!only) return [];
    return [{ key: only[0], name: only[1].name, services: sortServices(only[1].services) }];
  }

  const ordered: CategoryGroup<T>[] = named
    .sort(([, a], [, b]) => a.min - b.min || byName(a.name, b.name))
    .map(([key, g]) => ({ key, name: g.name, services: sortServices(g.services) }));
  if (blank) ordered.push({ key: '', name: OTHER_CATEGORY, services: sortServices(blank.services) });
  return ordered;
}

/** True when the public page should show the category menu instead of its classic cards. */
export function shouldUseCategoryMenu(services: readonly CategorizedService[]): boolean {
  if (services.length > CLASSIC_MENU_MAX) return true;
  return groupServicesByCategory(services).length > 1;
}

/** Case and accent insensitive match on name, description and category. */
export function matchesServiceQuery(
  s: CategorizedService & { description?: string | null },
  query: string,
): boolean {
  const fold = (v: string) => v.normalize('NFD').replace(/[̀-ͯ]/g, '').toLocaleLowerCase();
  const q = fold(query.trim());
  if (!q) return true;
  return [s.name, s.description ?? '', normalizeCategory(s.category)].some((v) => fold(v).includes(q));
}

/** The pro's own categories, in menu order, without duplicates. */
export function existingCategories(services: readonly CategorizedService[]): string[] {
  return groupServicesByCategory(services)
    .filter((g) => g.key !== '')
    .map((g) => g.name);
}

/** Options for the category picker: her categories first, then suggestions she does not have yet. */
export function categoryOptions(services: readonly CategorizedService[], query = ''): string[] {
  const mine = existingCategories(services);
  const have = new Set(mine.map((c) => c.toLocaleLowerCase()));
  const all = [...mine, ...CATEGORY_SUGGESTIONS.filter((c) => !have.has(c.toLocaleLowerCase()))];
  const q = query.trim().toLocaleLowerCase();
  return q ? all.filter((c) => c.toLocaleLowerCase().includes(q)) : all;
}

// ── Reordering ──────────────────────────────────────────────────────────────

/** Flattens groups into one list: the new display_order of each service is its index. */
export function flattenGroups<T>(groups: readonly CategoryGroup<T>[]): T[] {
  return groups.flatMap((g) => g.services);
}

function move<T>(list: readonly T[], from: number, to: number): T[] {
  const next = [...list];
  if (from < 0 || from >= next.length) return next;
  const clamped = Math.max(0, Math.min(next.length - 1, to));
  const [item] = next.splice(from, 1);
  next.splice(clamped, 0, item);
  return next;
}

/** Moves a service to another position inside its own category. */
export function moveServiceInCategory<T extends CategorizedService & { id: string }>(
  groups: readonly CategoryGroup<T>[],
  serviceId: string,
  toIndex: number,
): CategoryGroup<T>[] {
  return groups.map((g) => {
    const from = g.services.findIndex((s) => s.id === serviceId);
    return from < 0 ? g : { ...g, services: move(g.services, from, toIndex) };
  });
}

/** Moves a whole category to another position. */
export function moveCategory<T>(groups: readonly CategoryGroup<T>[], key: string, toIndex: number): CategoryGroup<T>[] {
  const from = groups.findIndex((g) => g.key === key);
  return move(groups, from, toIndex);
}

/** display_order writes needed to store `ordered` (index = new display_order), changed rows only. */
export function displayOrderUpdates<T extends { id: string; display_order?: number | null }>(
  ordered: readonly T[],
): { id: string; display_order: number }[] {
  return ordered
    .map((s, i) => ({ id: s.id, display_order: i, before: s.display_order }))
    .filter((u) => u.before !== u.display_order)
    .map(({ id, display_order }) => ({ id, display_order }));
}

// ── Last category used (prefills a new service) ─────────────────────────────

const LAST_KEY = 'nelsy_last_service_category';

/** Category of the last service she saved on this device, to prefill a new one. */
export function readLastCategory(): string {
  try {
    return normalizeCategory(localStorage.getItem(LAST_KEY));
  } catch {
    return '';
  }
}

export function rememberLastCategory(category: string) {
  try {
    const c = normalizeCategory(category);
    if (c) localStorage.setItem(LAST_KEY, c);
    else localStorage.removeItem(LAST_KEY);
  } catch {
    /* private mode */
  }
}
