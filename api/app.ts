// getnelsy.com/app: one link for the Instagram bio and ManyChat messages.
//
//  - iPhone / iPad, where the Nelsy app is on the App Store in the visitor's country
//      -> the App Store page (with an App Store campaign tag, so App Store Connect shows the source)
//  - everyone else (Android, computers, or a country where the app is not available yet)
//      -> the website (with UTM tags, so PostHog shows the source):
//         the homepage for a visitor who only tapped the link in a bio, so she first sees what Nelsy
//         is and what it costs (since 2026-12-11: half of them left the bare signup form within 5 s);
//         straight to signup for the sources where she already asked to start (SIGNUP_SOURCES).
//
// Availability is read live from Apple's public lookup API, per country, and cached for a few
// minutes. So the link sends iPhones to the website before the app is released, and switches by
// itself on release day, country by country (EU countries follow once Apple validates the DSA
// verification). Nothing to change in the bio or in ManyChat.
//
// Sources: add ?src=bio, ?src=manychat, ?src=<creator> ... (letters, digits, - and _ only).
// Referrals: ?ref=<code, slug or profile id> is passed on to the website signup, which credits the
// referrer (src/lib/referrals.ts). The App Store cannot carry it: in the app she names her referrer
// at the "Who referred you?" step. The "Made with Nelsy" badge on booking pages uses src=studio_plg.

export const config = { runtime: 'edge' };

// Vercel provides process.env in edge functions; the site's TypeScript config has no Node types.
declare const process: { env: Record<string, string | undefined> };

export const APP_STORE_ID = '6843351642';
const SITE = 'https://getnelsy.com';
const SIGNUP_PATH = '/onboarding?plan=independent_monthly';
// She asked for the link in a DM (manychat) or tapped "Create your own page" on a booking page
// (studio_plg): she has decided to start, so she lands in signup. Every other source lands on the homepage.
export const SIGNUP_SOURCES = new Set(['manychat', 'studio_plg']);

export type Platform = 'ios' | 'android' | 'desktop';

export function platformOf(userAgent: string | null): Platform {
  const ua = userAgent ?? '';
  if (/iPhone|iPad|iPod/i.test(ua)) return 'ios';
  // iPadOS Safari presents itself as a Mac, with touch support we cannot see server side: treat as desktop.
  if (/Android/i.test(ua)) return 'android';
  return 'desktop';
}

/** Keeps a short, safe source label. Anything else becomes "direct". */
export function cleanSource(raw: string | null): string {
  const s = (raw ?? '').trim().toLowerCase();
  return /^[a-z0-9_-]{1,40}$/.test(s) ? s : 'direct';
}

/** A referral code, slug or profile id (letters, digits, - and _ only), or null. */
export function cleanRef(raw: string | null): string | null {
  const r = (raw ?? '').trim();
  return /^[A-Za-z0-9_-]{1,64}$/.test(r) ? r : null;
}

/** ISO country from Vercel's edge header, "US" when unknown. */
export function cleanCountry(raw: string | null): string {
  const c = (raw ?? '').trim().toUpperCase();
  return /^[A-Z]{2}$/.test(c) ? c : 'US';
}

export function destination(input: { platform: Platform; country: string; src: string; appAvailable: boolean; ref?: string | null }): string {
  if (input.platform === 'ios' && input.appAvailable) {
    const params = new URLSearchParams({ ct: input.src, mt: '8' });
    return `https://apps.apple.com/${input.country.toLowerCase()}/app/id${APP_STORE_ID}?${params.toString()}`;
  }
  const params = new URLSearchParams({ utm_source: input.src, utm_medium: 'app_link', utm_campaign: 'app_link' });
  if (input.ref) params.set('ref', input.ref);
  return SIGNUP_SOURCES.has(input.src) ? `${SITE}${SIGNUP_PATH}&${params.toString()}` : `${SITE}/?${params.toString()}`;
}

// Per-isolate cache: country -> { available, until }.
const cache = new Map<string, { available: boolean; until: number }>();

async function appAvailableIn(country: string): Promise<boolean> {
  const hit = cache.get(country);
  if (hit && hit.until > Date.now()) return hit.available;
  try {
    const res = await fetch(`https://itunes.apple.com/lookup?id=${APP_STORE_ID}&country=${country.toLowerCase()}`, {
      signal: AbortSignal.timeout(1500),
    });
    if (!res.ok) throw new Error(`lookup ${res.status}`);
    const json = (await res.json()) as { resultCount?: number };
    const available = (json.resultCount ?? 0) > 0;
    // Recheck an unavailable country sooner, so release day switches fast.
    cache.set(country, { available, until: Date.now() + (available ? 30 : 5) * 60_000 });
    return available;
  } catch {
    // Apple did not answer in time: the website always works, so send them there this once.
    return false;
  }
}

/** Click count in PostHog (event app_link_click). Best effort, never delays the redirect much. */
async function track(props: Record<string, string | boolean>) {
  // Public project key (it already ships in the website's JavaScript), so it is safe to keep here.
  const key = process.env.VITE_PUBLIC_POSTHOG_KEY || 'phc_BmmQzy7XcheBnocAXywtx4cxrowUSrvzVC6FS9AMS4pD';
  const host = (process.env.VITE_PUBLIC_POSTHOG_HOST || 'https://eu.i.posthog.com').replace(/\/$/, '');
  try {
    await fetch(`${host}/i/v0/e/`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        api_key: key,
        event: 'app_link_click',
        distinct_id: `app-link-${crypto.randomUUID()}`,
        properties: { ...props, $process_person_profile: false },
      }),
      signal: AbortSignal.timeout(800),
    });
  } catch {
    /* analytics must never block the visitor */
  }
}

export default async function handler(request: Request): Promise<Response> {
  const url = new URL(request.url);
  const src = cleanSource(url.searchParams.get('src'));
  const platform = platformOf(request.headers.get('user-agent'));
  const country = cleanCountry(request.headers.get('x-vercel-ip-country'));
  const appAvailable = platform === 'ios' ? await appAvailableIn(country) : false;
  const ref = cleanRef(url.searchParams.get('ref'));
  const to = destination({ platform, country, src, appAvailable, ref });

  await track({ src, platform, country, app_available: appAvailable, destination: to.startsWith('https://apps.apple.com') ? 'app_store' : 'website' });

  return new Response(null, {
    status: 302,
    headers: { Location: to, 'Cache-Control': 'no-store' },
  });
}
