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
 * The page shown inside TikTok on an iPhone. TikTok blocks every way out to the App Store from its
 * browser (tested 2026-12-28 on the owner's iPhone: itms-apps:// gives "The action could not be
 * completed"). The one route that always works is TikTok's own menu, ••• then "Open in browser",
 * so the page shows that first, with an arrow to the button. The pink button still tries Safari
 * (x-safari-https://) in case a TikTok version allows it.
 * Every value written into the page comes from destination(), which only builds Apple URLs.
 */
export function tiktokPage(storeUrl: string): string {
  const store = new URL(storeUrl);
  const safari = `x-safari-${store.toString()}`;
  const json = (s: string) => JSON.stringify(s).replace(/</g, '\\u003c');
  return `<!doctype html>
<html lang="en"><head><meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover">
<meta name="robots" content="noindex">
<title>Get Nelsy on the App Store</title>
<style>
  *{box-sizing:border-box;margin:0}
  body{font-family:-apple-system,BlinkMacSystemFont,"SF Pro Text",Inter,sans-serif;background:#FFFBFB;color:#1A1A1A;min-height:100vh;display:flex;flex-direction:column;align-items:center;padding:24px 16px 32px;text-align:center}
  .arrow{align-self:flex-end;margin-right:2px;color:#F52B8C}
  .logo{width:72px;height:72px;border-radius:17px;margin:8px 0 18px}
  h1{font-size:24px;font-weight:700;line-height:1.25;margin-bottom:8px;max-width:340px}
  p.sub{font-size:15px;color:#6B6B6B;line-height:1.45;max-width:320px}
  .steps{width:100%;max-width:340px;margin-top:26px;background:#fff;border-radius:20px;box-shadow:inset 0 0 0 1px #EFE6E8;padding:6px 18px;text-align:left}
  .step{display:flex;align-items:center;gap:14px;padding:14px 0;font-size:16px;line-height:1.35}
  .step+.step{border-top:1px solid #F3ECEE}
  .n{flex:none;width:28px;height:28px;border-radius:50%;background:#F52B8C;color:#fff;font-weight:700;font-size:14px;display:flex;align-items:center;justify-content:center}
  a.btn{display:block;width:100%;max-width:340px;margin-top:22px;padding:17px;border-radius:999px;background:#1A1A1A;color:#fff;font-size:16px;font-weight:600;text-decoration:none}
  .why{margin-top:14px;font-size:13px;color:#9A9A9A;max-width:320px}
</style></head>
<body>
  <svg class="arrow" width="64" height="56" viewBox="0 0 64 56" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M8 52 C 22 46, 44 34, 54 8"/><path d="M42 14 L54 6 L58 20"/></svg>
  <img class="logo" src="https://getnelsy.com/apple-touch-icon.png" alt="Nelsy">
  <h1>Get Nelsy on the App Store</h1>
  <p class="sub">The booking app for nail techs. 14 days free.</p>
  <div class="steps">
    <div class="step"><span class="n">1</span><span>Tap <b>•••</b> at the top right</span></div>
    <div class="step"><span class="n">2</span><span>Tap <b>Open in browser</b></span></div>
    <div class="step"><span class="n">3</span><span>The App Store opens on Nelsy</span></div>
  </div>
  <a class="btn" id="go" href="${store.toString().replace(/&/g, '&amp;')}">Try opening the App Store</a>
  <p class="why">TikTok does not let links open the App Store directly.</p>
<script>
  document.getElementById('go').addEventListener('click', function(e){ e.preventDefault(); window.location.href=${json(safari)}; });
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
