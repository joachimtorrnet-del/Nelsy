// Title and description of a pro's booking page (getnelsy.com/<slug>).
//
// One place for the wording, used twice:
//  - in the browser, by src/lib/studioSeo.ts (the tab title and the tags React sets)
//  - on the server, by api/page.ts (the tags in the HTML that iMessage, WhatsApp and Google read)
// so both always say the same thing. Pure code: no imports, no browser or Node APIs.

export interface StudioMetaInput {
  salonName?: string | null;
  fullName?: string | null;
  specialty?: string | null;
  location?: string | null;
  bio?: string | null;
  /** Active services, in display order. */
  services: { name: string; category?: string | null }[];
}

const SITE_NAME = 'Nelsy';
const DESCRIPTION_MAX = 158;

function truncate(text: string, max: number): string {
  if (text.length <= max) return text;
  const cut = text.slice(0, max - 1);
  return `${cut.slice(0, cut.lastIndexOf(' ') > 40 ? cut.lastIndexOf(' ') : cut.length)}…`;
}

/** Line breaks and runs of spaces become one space (bios are typed on several lines). */
function oneLine(text: string | null | undefined): string {
  return (text ?? '').replace(/\s+/g, ' ').trim();
}

/** The category most of her services are in, if any. */
export function mainCategory(services: { category?: string | null }[]): string | undefined {
  const counts = new Map<string, number>();
  for (const s of services) if (s.category) counts.set(s.category, (counts.get(s.category) ?? 0) + 1);
  return [...counts.entries()].sort((a, b) => b[1] - a[1])[0]?.[0];
}

/**
 * The brand suffix, only when it fits: Google cuts titles around 60 characters.
 * Keep in sync with the same rule in src/components/SEOMeta.tsx.
 */
export function brandTitle(title: string): string {
  const suffixed = `${title} | ${SITE_NAME}`;
  return title.includes(SITE_NAME) || suffixed.length > 62 ? title : suffixed;
}

export function studioTitle(input: StudioMetaInput): string {
  const name = oneLine(input.salonName) || oneLine(input.fullName) || SITE_NAME;
  const specialty = oneLine(input.specialty) || (mainCategory(input.services) === 'Nails' ? 'Nail artist' : 'Beauty professional');
  const place = oneLine(input.location);
  return place ? `${name}, ${specialty.toLowerCase()} in ${place}: book online` : `${name}: book online`;
}

export function studioDescription(input: StudioMetaInput): string {
  const serviceNames = input.services.slice(0, 3).map((s) => oneLine(s.name)).filter(Boolean).join(', ');
  return truncate(
    [oneLine(input.bio), serviceNames && `Services: ${serviceNames}.`, 'Book and pay online on Nelsy.'].filter(Boolean).join(' '),
    DESCRIPTION_MAX,
  );
}
