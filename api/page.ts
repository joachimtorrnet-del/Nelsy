// Every URL that is not a file of the site comes here (see the rewrites in vercel.json), so that:
//
//  - a pro's booking page (getnelsy.com/<slug>) is served with her own title, description and
//    share preview (name, bio, photo) already in the HTML. iMessage, WhatsApp and Google read the
//    HTML without running the app, so before this they only saw the generic "Nelsy" title.
//  - a URL that is neither a page of the site nor an existing pro answers 404 instead of 200.
//
// How a URL is answered:
//   a page of the app (list below)        -> 200, the app shell untouched
//   /<slug> of an existing, live pro      -> 200, the app shell with her tags
//   /<slug> of a draft or paused pro      -> 200, the app shell marked noindex (the app shows "not available")
//   /<slug> nobody has, any other path    -> 404, the app shell marked noindex plus a plain not-found text
//   a missing file (/x.png, /old.js)      -> 404, short text
//   Supabase slow, down or misconfigured  -> 200, the app shell untouched (never a 404 by mistake)
//
// The 404 page still carries the app: if this function is ever wrong about a slug (a pro who signed
// up a second ago), the app loads and shows her page anyway. Only robots see the difference.
//
// Data: the public view `public_profiles` and active `services`, read with the public anon key the
// website already uses in the browser. No service key here.

import { brandTitle, studioDescription, studioTitle } from './_lib/studioMeta.ts';

export const config = { runtime: 'edge' };

// Vercel provides process.env in edge functions; the site's TypeScript config has no Node types.
declare const process: { env: Record<string, string | undefined> };

const SITE = 'https://getnelsy.com';
const DEFAULT_OG_IMAGE = `${SITE}/og-image.png`; // 1200 x 630
const DEFAULT_SUPABASE_URL = 'https://qbrqsvdustqeoplebzwi.supabase.co';

// ── Which URLs are pages of the app ───────────────────────────────────────────
// Keep in sync with the routes in src/App.tsx. A test (src/lib/__tests__/proPage.test.ts) reads
// App.tsx and fails when a route is missing here, so a new page can never answer 404 by accident.
// Most of these are prerendered files and never reach this function; they are listed for the day
// a prerender fails and the request falls through to here.
const APP_PAGES = new Set([
  '/', '/fr', '/es', '/pt', '/de',
  '/terms', '/privacy', '/legal', '/pricing', '/affiliates', '/affiliates/terms', '/contact', '/demo',
  '/nail-tech-deposits', '/instagram-booking-for-nail-techs', '/fresha-alternative-nail-techs',
  '/booksy-alternative-nail-techs', '/best-booking-app-for-nail-techs',
  // commercial pages (src/pages/seo/seoPages.ts)
  '/glossgenius-alternative-nail-techs', '/vagaro-alternative-nail-techs', '/square-appointments-alternative-nail-techs',
  '/acuity-alternative-nail-techs', '/styleseat-alternative-nail-techs', '/setmore-alternative-nail-techs',
  '/calendly-alternative-nail-techs', '/online-booking-system-for-nail-techs', '/nail-tech-scheduling-app',
  '/no-show-protection-for-nail-techs', '/appointment-reminders-for-nail-techs', '/card-payments-for-nail-techs',
  '/no-commission-booking-app-nail-techs', '/free-booking-app-for-nail-techs', '/link-in-bio-for-nail-techs',
  '/tiktok-booking-link-for-nail-techs', '/nail-tech-website', '/nail-service-menu-online',
  '/client-management-for-nail-techs', '/nail-salon-booking-software', '/booking-app-for-nail-techs-uk',
  '/booking-app-for-nail-techs-canada', '/booking-app-for-nail-techs-australia', '/booking-app-for-nail-techs-ireland',
  '/booking-app-for-nail-techs-south-africa',
  '/tools', '/tools/nail-tech-pricing-calculator', '/tools/instagram-engagement-calculator', '/tools/creator-rate-calculator',
  '/tools/deposit-calculator', '/tools/no-show-cost-calculator', '/tools/booking-app-fee-calculator', '/tools/profit-calculator',
  '/tools/beauty-business-name-generator', '/tools/instagram-bio-generator', '/tools/beauty-caption-generator',
  '/tools/username-generator', '/tools/nail-tech-cancellation-policy-generator', '/tools/nail-tech-appointment-reminder-templates',
  '/tools/nail-tech-client-consultation-form', '/tools/mobile-nail-tech-travel-fee-calculator',
  '/tools/nail-tech-price-increase-calculator', '/tools/nail-tech-client-message-templates',
  '/glossary', '/blog', '/learn',
  '/features/bookings', '/features/deposits', '/features/payments', '/features/link-in-bio', '/features/instagram-autodm',
  '/features/email-newsletters', '/features/audience-capture', '/features/crm', '/features/analytics', '/features/courses',
  '/features/digital-products', '/features/coaching', '/features/memberships', '/features/gift-cards', '/features/packages',
  '/features/custom-products',
  '/use-cases/nail-techs', '/use-cases/beauty-creators', '/use-cases/independent-beauty-pros', '/use-cases/nail-salons',
  '/use-cases/lash-techs', '/use-cases/reduce-no-shows', '/use-cases/turn-followers-into-bookings',
  '/onboarding', '/onboarding/success', '/dashboard', '/login', '/forgot-password', '/reset-password',
  '/onboarding-stripe', '/stripe/return', '/booking-confirmed',
]);

// Pages with a changing part: the dashboard, articles, and the links sent by email (tokens and ids).
// Unknown articles and glossary terms still answer 200 here; the app shows its noindex not-found page.
const APP_PATTERNS = [
  /^\/dashboard\/.+$/,
  /^\/(?:studio|blog|learn|glossary)\/[^/]+$/,
  /^\/(?:manage|review|waitlist|d|r|u)\/[^/]+$/,
  /^\/u\/emails\/[^/]+$/,
];

// A missing file must not get the app (a browser asking for an old .js would receive HTML).
const FILE_EXTENSION = /\.(?:js|mjs|css|map|json|xml|txt|html?|png|jpe?g|gif|webp|avif|svg|ico|woff2?|ttf|otf|eot|pdf|mp4|webm|mp3|wasm|webmanifest|php|aspx?|env|ya?ml|zip|gz|sql|bak)$/i;

// What a pro can have as her link today: lower case letters, digits, "-" and "_" (src/lib/username.ts).
// Kept loose on purpose (length, first character): the database has the last word, not this pattern.
const SLUG_SHAPE = /^[a-z0-9_-]{1,64}$/;

export type Route =
  | { kind: 'app' }
  | { kind: 'profile'; slug: string }
  | { kind: 'redirect'; to: string }
  | { kind: 'file' }
  | { kind: 'not-found' };

/** Decides what a path is, without any network call. `pathname` is the URL path, without the query. */
export function classify(pathname: string): Route {
  let path: string;
  try {
    path = decodeURIComponent(pathname);
  } catch {
    return { kind: 'not-found' }; // broken percent-encoding
  }
  // vercel.json already redirects trailing slashes; this is for the day that rule changes.
  path = path.replace(/\/{2,}/g, '/').replace(/(.)\/+$/, '$1');
  if (!path.startsWith('/')) path = `/${path}`;

  if (APP_PAGES.has(path) || APP_PATTERNS.some((p) => p.test(path))) return { kind: 'app' };

  const segments = path.slice(1).split('/');
  if (segments.length === 1) {
    const segment = segments[0];
    const lower = segment.toLowerCase();
    if (SLUG_SHAPE.test(lower)) {
      // Slugs are stored in lower case and pages are too: /LelandBeautyCo and /Pricing go to the real URL.
      if (segment !== lower) return { kind: 'redirect', to: `/${lower}` };
      return { kind: 'profile', slug: segment };
    }
  }
  if (FILE_EXTENSION.test(path)) return { kind: 'file' };
  return { kind: 'not-found' };
}

// ── Reading the pro from Supabase ─────────────────────────────────────────────

export interface PublicProfile {
  id: string;
  slug: string;
  full_name: string | null;
  salon_name: string | null;
  bio: string | null;
  logo_url: string | null;
  cover_url: string | null;
  specialty: string | null;
  location: string | null;
  subscription_status: string | null;
}

export interface PublicService { name: string; category: string | null }

export type Lookup =
  | { state: 'live'; profile: PublicProfile }
  | { state: 'unavailable' }
  | { state: 'missing' }
  | { state: 'unknown' }; // Supabase did not answer properly: we do not know, so we never say 404

// Same rule as the app (src/hooks/useStudio.ts): a draft, or paused after the plan or free trial ended.
const NOT_LIVE = new Set(['inactive', 'incomplete', 'canceled', 'cancelled']);

function supabaseSettings(): { url: string; key: string } | null {
  const url = (process.env.VITE_SUPABASE_URL || DEFAULT_SUPABASE_URL).replace(/\/$/, '');
  const key = process.env.VITE_SUPABASE_ANON_KEY;
  return key ? { url, key } : null;
}

async function supabaseGet<T>(pathAndQuery: string, timeoutMs: number): Promise<T> {
  const settings = supabaseSettings();
  if (!settings) throw new Error('Supabase settings missing');
  const res = await fetch(`${settings.url}/rest/v1/${pathAndQuery}`, {
    headers: { apikey: settings.key, Authorization: `Bearer ${settings.key}`, Accept: 'application/json' },
    signal: AbortSignal.timeout(timeoutMs),
  });
  if (!res.ok) throw new Error(`Supabase ${res.status}`);
  return (await res.json()) as T;
}

export async function lookupProfile(slug: string): Promise<Lookup> {
  let rows: PublicProfile[];
  try {
    rows = await supabaseGet<PublicProfile[]>(
      `public_profiles?select=id,slug,full_name,salon_name,bio,logo_url,cover_url,specialty,location,subscription_status&slug=eq.${encodeURIComponent(slug)}&limit=1`,
      1500,
    );
    if (!Array.isArray(rows)) return { state: 'unknown' };
  } catch {
    return { state: 'unknown' };
  }
  const profile = rows[0];
  if (!profile) return { state: 'missing' };
  if (!profile.subscription_status || NOT_LIVE.has(profile.subscription_status)) return { state: 'unavailable' };
  return { state: 'live', profile };
}

/**
 * Her active services: they give the "nail artist" fallback of the title and the first names of the
 * description. Without them (any error) the page still gets her name, bio and photo.
 */
async function activeServices(profileId: string): Promise<PublicService[]> {
  try {
    const list = await supabaseGet<PublicService[]>(
      `services?select=name,category&profile_id=eq.${encodeURIComponent(profileId)}&active=eq.true&order=display_order.asc&limit=20`,
      1200,
    );
    return Array.isArray(list) ? list : [];
  } catch {
    return [];
  }
}

// ── Her photo for the share preview ───────────────────────────────────────────

// Photos are stored as uploaded (several MB is common, nothing resizes them yet). WhatsApp drops a
// preview image that is too heavy, so: first a photo small enough for every app, then one that at
// least iMessage, Facebook and X accept, then the default Nelsy image.
export const OG_IMAGE_SAFE_BYTES = 600_000;
export const OG_IMAGE_MAX_BYTES = 5_000_000;

export interface OgImage { url: string; card: 'summary_large_image' | 'summary'; width?: number; height?: number }

const DEFAULT_IMAGE: OgImage = { url: DEFAULT_OG_IMAGE, card: 'summary_large_image', width: 1200, height: 630 };

/** Only photos in our own public storage are checked and used (a profile row is user input). */
function isOurStorage(url: string | null): url is string {
  if (!url) return false;
  try {
    const u = new URL(url);
    const ours = new URL(process.env.VITE_SUPABASE_URL || DEFAULT_SUPABASE_URL);
    return u.protocol === 'https:' && u.host === ours.host && u.pathname.startsWith('/storage/v1/object/public/');
  } catch {
    return false;
  }
}

async function imageBytes(url: string): Promise<number | null> {
  try {
    const res = await fetch(url, { method: 'HEAD', signal: AbortSignal.timeout(1200) });
    if (!res.ok || !/^image\/(?:jpeg|png|webp|gif)$/i.test(res.headers.get('content-type') ?? '')) return null;
    const bytes = Number(res.headers.get('content-length'));
    return Number.isFinite(bytes) && bytes > 0 ? bytes : null;
  } catch {
    return null;
  }
}

/** Pure choice, given the weight of each photo (null: unknown or not usable). */
export function chooseOgImage(candidates: { url: string; card: OgImage['card']; bytes: number | null }[]): OgImage {
  const known = candidates.filter((c): c is { url: string; card: OgImage['card']; bytes: number } => c.bytes !== null);
  const pick = known.find((c) => c.bytes <= OG_IMAGE_SAFE_BYTES) ?? known.find((c) => c.bytes <= OG_IMAGE_MAX_BYTES);
  return pick ? { url: pick.url, card: pick.card } : DEFAULT_IMAGE;
}

async function pickOgImage(profile: PublicProfile): Promise<OgImage> {
  // The cover is wide (large card); the profile photo is a portrait or a square (small card).
  const wanted = [
    { url: profile.cover_url, card: 'summary_large_image' as const },
    { url: profile.logo_url, card: 'summary' as const },
  ].filter((c): c is { url: string; card: OgImage['card'] } => isOurStorage(c.url));
  if (!wanted.length) return DEFAULT_IMAGE;
  const weighed = await Promise.all(wanted.map(async (c) => ({ ...c, bytes: await imageBytes(c.url) })));
  return chooseOgImage(weighed);
}

// ── Writing the tags into the app shell ───────────────────────────────────────

/** Safe inside HTML text and inside a double-quoted attribute. Names and bios are typed by users. */
export function escapeHtml(value: string): string {
  return value
    // eslint-disable-next-line no-control-regex
    .replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/g, '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

export interface HeadTags {
  title: string;
  description: string;
  /** Path on getnelsy.com, for the canonical link and og:url. */
  canonicalPath?: string;
  image?: OgImage;
  noindex?: boolean;
}

export function headHtml(tags: HeadTags): string {
  const title = escapeHtml(brandTitle(tags.title));
  const description = escapeHtml(tags.description);
  const lines = [`<title>${title}</title>`, `<meta name="description" content="${description}" />`];
  if (tags.noindex) lines.push('<meta name="robots" content="noindex,nofollow" />');
  if (tags.canonicalPath) {
    const url = escapeHtml(`${SITE}${tags.canonicalPath}`);
    lines.push(`<link rel="canonical" href="${url}" />`, `<meta property="og:url" content="${url}" />`);
  }
  lines.push(
    `<meta property="og:title" content="${title}" />`,
    `<meta property="og:description" content="${description}" />`,
    '<meta property="og:type" content="website" />',
    '<meta property="og:site_name" content="Nelsy" />',
  );
  if (tags.image) {
    const image = escapeHtml(tags.image.url);
    lines.push(`<meta property="og:image" content="${image}" />`);
    if (tags.image.width && tags.image.height) {
      lines.push(`<meta property="og:image:width" content="${tags.image.width}" />`, `<meta property="og:image:height" content="${tags.image.height}" />`);
    }
    lines.push(
      `<meta name="twitter:card" content="${tags.image.card}" />`,
      `<meta name="twitter:title" content="${title}" />`,
      `<meta name="twitter:description" content="${description}" />`,
      `<meta name="twitter:image" content="${image}" />`,
    );
  }
  return lines.join('\n    ');
}

/**
 * Puts the tags in place of the shell's default <title>, and optional text inside the app's root
 * (React replaces it when the app starts). Replacement functions are used so that "$" in a name
 * is never read as a pattern.
 */
export function injectIntoShell(shell: string, tags: HeadTags, rootHtml?: string): string {
  const head = headHtml(tags);
  let html = /<title>[\s\S]*?<\/title>/i.test(shell)
    ? shell.replace(/<title>[\s\S]*?<\/title>/i, () => head)
    : shell.replace(/<\/head>/i, () => `    ${head}\n  </head>`);
  if (rootHtml) html = html.replace('<div id="root"></div>', () => `<div id="root">${rootHtml}</div>`);
  return html;
}

const NOT_FOUND_TAGS: HeadTags = { title: 'Page not found', description: 'This page does not exist on Nelsy.', noindex: true };
const UNAVAILABLE_TAGS: HeadTags = { title: 'Page not available', description: 'This booking page is not available right now.', noindex: true };

// What a robot or a browser without JavaScript sees on a 404. The app draws its own page over it.
const NOT_FOUND_BLOCK = '<main style="min-height:100vh;display:flex;flex-direction:column;align-items:center;justify-content:center;padding:24px;text-align:center;font-family:Inter,system-ui,sans-serif;color:#1A1A1A">'
  + '<p style="margin:0 0 12px;font-size:14px;font-weight:700;letter-spacing:0.18em;color:#F52B8C">404</p>'
  + '<h1 style="margin:0 0 16px;font-size:32px">This page does not exist</h1>'
  + '<p style="margin:0 0 32px;color:#4b5563">The link may be old or mistyped.</p>'
  + '<a href="/" style="display:inline-block;padding:12px 24px;border-radius:9999px;background:#F52B8C;color:#fff;font-weight:600;text-decoration:none">Go to the homepage</a>'
  + '</main>';

/** A complete not-found page, for the rare case where the app shell itself cannot be read. */
export function standaloneNotFound(): string {
  return `<!doctype html>\n<html lang="en">\n  <head>\n    <meta charset="UTF-8" />\n    <meta name="viewport" content="width=device-width, initial-scale=1.0" />\n    ${headHtml(NOT_FOUND_TAGS)}\n  </head>\n  <body style="margin:0">${NOT_FOUND_BLOCK}</body>\n</html>\n`;
}

// ── The app shell ─────────────────────────────────────────────────────────────

// dist/app.html: the untouched single-page app (scripts/prerender.mjs keeps a copy before the home
// page is prerendered over index.html). Read from this same site and kept one minute per isolate.
let shellCache: { html: string; until: number } | null = null;

async function appShell(request: Request): Promise<string | null> {
  if (shellCache && shellCache.until > Date.now()) return shellCache.html;
  try {
    const headers: Record<string, string> = {};
    // Preview deployments behind Vercel's login need the visitor's cookie to read their own files.
    const cookie = request.headers.get('cookie');
    if (cookie) headers.cookie = cookie;
    const res = await fetch(new URL('/app.html', request.url).toString(), { headers, signal: AbortSignal.timeout(3000) });
    if (!res.ok) throw new Error(`shell ${res.status}`);
    const html = await res.text();
    if (!html.includes('<div id="root">') || !/<\/head>/i.test(html)) throw new Error('not the app shell');
    shellCache = { html, until: Date.now() + 60_000 };
    return html;
  } catch {
    // An older copy is better than none.
    return shellCache?.html ?? null;
  }
}

/** For tests. */
export function resetShellCache() {
  shellCache = null;
}

// ── The answer ────────────────────────────────────────────────────────────────

// Browsers always revalidate (like the static pages of the site).
const NO_STORE = 'no-store';
const LIKE_STATIC = 'public, max-age=0, must-revalidate';
// A live pro page is kept one minute at Vercel's edge, then refreshed in the background for five.
// So her page costs one Supabase read a minute at most, and a change of bio shows within minutes.
// Nothing else is cached: a 404 is never remembered, so a new pro's page works the second she signs up.
const PRO_PAGE = 'public, max-age=0, s-maxage=60, stale-while-revalidate=300';

function html(body: string, status: number, outcome: string, cacheControl: string, extra: Record<string, string> = {}): Response {
  return new Response(body, {
    status,
    headers: {
      'Content-Type': 'text/html; charset=utf-8',
      'Cache-Control': cacheControl,
      // Says which branch answered: `curl -sI https://getnelsy.com/<path> | grep -i x-nelsy-page`
      'X-Nelsy-Page': outcome,
      ...extra,
    },
  });
}

// vercel.json sends the request here as /api/page?nelsypath=<the path asked for>.
const PATH_PARAM = 'nelsypath';

/**
 * The path the visitor asked for. Vercel keeps the original URL in request.url; the rewrite also
 * passes it as a parameter, read when request.url shows the function's own address instead.
 * null: no way to know (the function was opened directly).
 */
export function requestedPath(url: URL): string | null {
  if (url.pathname !== '/api/page') return url.pathname;
  const fromRewrite = url.searchParams.get(PATH_PARAM);
  return fromRewrite === null ? null : `/${fromRewrite.replace(/^\/+/, '')}`;
}

/** The visitor's own query string, without the rewrite's parameter. */
function visitorQuery(url: URL): string {
  const params = new URLSearchParams(url.search);
  params.delete(PATH_PARAM);
  const query = params.toString();
  return query ? `?${query}` : '';
}

export default async function handler(request: Request): Promise<Response> {
  if (request.method !== 'GET' && request.method !== 'HEAD') {
    return new Response('Method not allowed', { status: 405, headers: { Allow: 'GET, HEAD', 'Cache-Control': NO_STORE } });
  }
  const url = new URL(request.url);
  const path = requestedPath(url);
  // Path unknown: answer like before this function existed (the app, 200) rather than guess a 404.
  const route: Route = path === null ? { kind: 'app' } : classify(path);

  if (route.kind === 'redirect') {
    return new Response(null, { status: 308, headers: { Location: `${route.to}${visitorQuery(url)}`, 'Cache-Control': LIKE_STATIC, 'X-Nelsy-Page': 'redirect' } });
  }
  if (route.kind === 'file') {
    return new Response('Not found', { status: 404, headers: { 'Content-Type': 'text/plain; charset=utf-8', 'Cache-Control': NO_STORE, 'X-Nelsy-Page': 'file-not-found' } });
  }

  // The lookup and the shell do not depend on each other: ask for both at once.
  const [shell, lookup] = await Promise.all([
    appShell(request),
    route.kind === 'profile' ? lookupProfile(route.slug) : Promise.resolve(null),
  ]);

  const notFound = () => html(
    shell ? injectIntoShell(shell, NOT_FOUND_TAGS, NOT_FOUND_BLOCK) : standaloneNotFound(),
    404, 'not-found', NO_STORE, { 'X-Robots-Tag': 'noindex' },
  );

  if (route.kind === 'not-found' || lookup?.state === 'missing') return notFound();

  if (!shell) {
    // The shell could not be read. /studio/<slug> shows the same page and is served straight from
    // the static shell by vercel.json, so a pro's link keeps working.
    if (route.kind === 'profile') {
      return new Response(null, { status: 302, headers: { Location: `/studio/${route.slug}${visitorQuery(url)}`, 'Cache-Control': NO_STORE, 'X-Nelsy-Page': 'shell-missing' } });
    }
    return html('<!doctype html><meta charset="UTF-8"><title>Nelsy</title><p>This page could not load. Please try again in a moment.</p>', 503, 'shell-missing', NO_STORE, { 'Retry-After': '5' });
  }

  if (route.kind === 'app') {
    return path === null
      ? html(shell, 200, 'path-unknown', NO_STORE, { 'X-Robots-Tag': 'noindex' })
      : html(shell, 200, 'app', LIKE_STATIC);
  }
  if (!lookup || lookup.state === 'unknown') return html(shell, 200, 'profile-unknown', NO_STORE);
  if (lookup.state === 'unavailable') return html(injectIntoShell(shell, UNAVAILABLE_TAGS), 200, 'profile-unavailable', NO_STORE);

  const { profile } = lookup;
  const [services, image] = await Promise.all([activeServices(profile.id), pickOgImage(profile)]);
  const meta = { salonName: profile.salon_name, fullName: profile.full_name, specialty: profile.specialty, location: profile.location, bio: profile.bio, services };
  const page = injectIntoShell(shell, {
    title: studioTitle(meta),
    description: studioDescription(meta),
    canonicalPath: `/${profile.slug}`,
    image,
  });
  return html(page, 200, 'profile', PRO_PAGE);
}
