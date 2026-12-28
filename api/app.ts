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

/**
 * TikTok's in-app browser refuses to hand a link over to the App Store: a redirect ends on
 * "The action could not be completed" and she has to find "Open in browser" herself (seen by the
 * owner on 2026-12-28). For TikTok we serve a one-tap page instead (tiktokPage below).
 */
export function isTikTok(userAgent: string | null): boolean {
  return /musical_ly|BytedanceWebview|TikTok|trill_/i.test(userAgent ?? '');
}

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

/**
 * The page shown inside TikTok on an iPhone. One button; on tap it tries, in order:
 *  1. the App Store app directly (itms-apps://),
 *  2. Safari (x-safari-https://), which then opens the App Store by itself,
 *  3. if she is still here, a short line telling her where "Open in browser" is.
 * Every value written into the page comes from destination(), which only builds Apple URLs.
 */
export function tiktokPage(storeUrl: string): string {
  const store = new URL(storeUrl);
  const itms = `itms-apps://${store.host}${store.pathname}${store.search}`;
  const safari = `x-safari-${store.toString()}`;
  const json = (s: string) => JSON.stringify(s).replace(/</g, '\\u003c');
  return `<!doctype html>
<html lang="en"><head><meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover">
<meta name="robots" content="noindex">
<title>Get Nelsy on the App Store</title>
<style>
  *{box-sizing:border-box;margin:0}
  body{font-family:-apple-system,BlinkMacSystemFont,"SF Pro Text",Inter,sans-serif;background:#FFFBFB;color:#1A1A1A;min-height:100vh;display:flex;flex-direction:column;align-items:center;justify-content:center;padding:24px 16px;text-align:center}
  .logo{width:76px;height:76px;border-radius:18px;margin-bottom:20px}
  h1{font-size:24px;font-weight:700;line-height:1.25;margin-bottom:8px}
  p{font-size:15px;color:#6B6B6B;line-height:1.45;max-width:320px}
  a.btn{display:block;width:100%;max-width:340px;margin-top:28px;padding:18px;border-radius:999px;background:#F52B8C;color:#fff;font-size:17px;font-weight:600;text-decoration:none}
  #help{display:none;margin-top:20px;font-size:14px;color:#1A1A1A;max-width:320px}
</style></head>
<body>
  <img class="logo" src="https://getnelsy.com/apple-touch-icon.png" alt="Nelsy">
  <h1>Nelsy: the booking app for nail techs</h1>
  <p>Booking link for your bio, deposits, reminders. 14 days free.</p>
  <a class="btn" id="go" href="${store.toString().replace(/&/g, '&amp;')}">Get it on the App Store</a>
  <p id="help">Nothing opened? Tap <b>•••</b> at the top right, then <b>Open in browser</b>.</p>
<script>
  (function(){
    var itms=${json(itms)}, safari=${json(safari)};
    document.getElementById('go').addEventListener('click', function(e){
      e.preventDefault();
      var left=false;
      document.addEventListener('visibilitychange', function(){ if(document.hidden) left=true; });
      window.location.href=itms;
      setTimeout(function(){ if(!left) window.location.href=safari; }, 900);
      setTimeout(function(){ if(!left) document.getElementById('help').style.display='block'; }, 2200);
    });
  })();
</script>
</body></html>`;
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
  const toStore = to.startsWith('https://apps.apple.com');
  const tiktok = toStore && isTikTok(request.headers.get('user-agent'));

  await track({ src, platform, country, app_available: appAvailable, destination: tiktok ? 'tiktok_page' : toStore ? 'app_store' : 'website' });

  if (tiktok) {
    return new Response(tiktokPage(to), {
      status: 200,
      headers: { 'Content-Type': 'text/html; charset=utf-8', 'Cache-Control': 'no-store' },
    });
  }

  return new Response(null, {
    status: 302,
    headers: { Location: to, 'Cache-Control': 'no-store' },
  });
}
