import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import handler, {
  chooseOgImage, classify, escapeHtml, headHtml, injectIntoShell, requestedPath, resetShellCache, standaloneNotFound,
  OG_IMAGE_MAX_BYTES, OG_IMAGE_SAFE_BYTES,
} from '../../../api/page';
import { brandTitle, studioDescription, studioTitle } from '../../../api/_lib/studioMeta';
import { RESERVED_SLUGS } from '../reservedSlugs';
// Source files read as text (Vite's ?raw), to check the lists in api/page.ts against the real routes.
import appSource from '../../App.tsx?raw';
import seoPagesSource from '../../pages/seo/seoPages.ts?raw';
import routesScriptSource from '../../../scripts/generate-routes.mjs?raw';
import vercelJson from '../../../vercel.json?raw';


const SHELL = `<!doctype html>
<html lang="en">
  <head>
    <meta charset="UTF-8" />
    <!-- Default title -->
    <title>Nelsy | The All-in-One Booking Link for Nail Techs</title>
    <script type="module" crossorigin src="/assets/index-abc.js"></script>
  </head>
  <body>
    <div id="root"></div>
  </body>
</html>`;

const ANISSAH = {
  id: 'p1', slug: 'lelandbeautyco', full_name: 'Anissah Carlblom', salon_name: 'Anissah Carlblom',
  bio: 'Hi! I am a new nail technician specializing in Gel-X.', specialty: 'Nail technician',
  location: 'Sandy Salon & Spa 2108 University Dr S Fargo, ND 58103',
  logo_url: 'https://qbrqsvdustqeoplebzwi.supabase.co/storage/v1/object/public/images/avatars/a.png',
  cover_url: 'https://qbrqsvdustqeoplebzwi.supabase.co/storage/v1/object/public/images/covers/c.jpeg',
  subscription_status: 'trialing',
};

describe('which URLs are pages (api/page.ts classify)', () => {
  it('knows every route of src/App.tsx, so a real page can never answer 404', () => {
    const app = appSource;
    const seoPages = seoPagesSource;
    const paths = [
      ...[...app.matchAll(/path="([^"]+)"/g)].map((m) => m[1]),
      ...[...seoPages.matchAll(/path: '([^']+)'/g)].map((m) => m[1]),
      '/fr', '/es', '/pt', '/de',
    ].filter((p) => p !== '*' && p !== '/:slug' && !p.startsWith('/dev/'));
    expect(paths.length).toBeGreaterThan(90);
    for (const path of paths) {
      // Fill the changing parts the way a real link would
      const concrete = path.replace('/*', '/bookings').replace(/:[A-Za-z]+/g, 'Abc-123_x');
      expect([concrete, classify(concrete).kind]).toEqual([concrete, 'app']);
    }
  });

  it('keeps the first word of every site page out of reach of a pro (reserved slugs)', () => {
    const app = appSource;
    const firstWords = new Set([...app.matchAll(/path="\/([a-z0-9-]+)[/"]/g)].map((m) => m[1]).filter((w) => w.length >= 3));
    for (const word of firstWords) expect([word, RESERVED_SLUGS.has(word)]).toEqual([word, true]);
    const script = routesScriptSource;
    for (const word of RESERVED_SLUGS) expect([word, script.includes(`'${word}'`)]).toEqual([word, true]);
  });

  it('treats one unknown word as a possible pro', () => {
    expect(classify('/lelandbeautyco')).toEqual({ kind: 'profile', slug: 'lelandbeautyco' });
    expect(classify('/nails_byshyshy')).toEqual({ kind: 'profile', slug: 'nails_byshyshy' });
    expect(classify('/laura-nails/')).toEqual({ kind: 'profile', slug: 'laura-nails' });
    expect(classify('/this-page-does-not-exist-xyz')).toEqual({ kind: 'profile', slug: 'this-page-does-not-exist-xyz' });
    // reserved words that are not pages are looked up like any slug (nobody has them: 404)
    expect(classify('/admin').kind).toBe('profile');
  });

  it('sends upper case to the lower case URL', () => {
    expect(classify('/LelandBeautyCo')).toEqual({ kind: 'redirect', to: '/lelandbeautyco' });
    expect(classify('/Pricing')).toEqual({ kind: 'redirect', to: '/pricing' });
    // tokens in email links keep their case
    expect(classify('/manage/AbC123').kind).toBe('app');
  });

  it('answers not found for everything else', () => {
    expect(classify('/foo/bar').kind).toBe('not-found');
    expect(classify('/features/does-not-exist').kind).toBe('not-found');
    expect(classify('/tools/x/y').kind).toBe('not-found');
    expect(classify('/a b').kind).toBe('not-found');
    expect(classify('/%E0%A4%A').kind).toBe('not-found');
    expect(classify('/<script>').kind).toBe('not-found');
    expect(classify('/wp-login.php').kind).toBe('file');
    expect(classify('/assets/index-old.js').kind).toBe('file');
    expect(classify('/.well-known/apple-app-site-association').kind).toBe('not-found');
    expect(classify('/.env').kind).toBe('file');
  });

  it('reads the path from the URL, or from the rewrite parameter', () => {
    expect(requestedPath(new URL('https://getnelsy.com/maya?service=1'))).toBe('/maya');
    expect(requestedPath(new URL('https://getnelsy.com/api/page?nelsypath=maya&service=1'))).toBe('/maya');
    expect(requestedPath(new URL('https://getnelsy.com/api/page?nelsypath=foo/bar'))).toBe('/foo/bar');
    expect(requestedPath(new URL('https://getnelsy.com/api/page'))).toBeNull();
  });
});

describe('title and description of a pro page', () => {
  const meta = { salonName: ANISSAH.salon_name, fullName: ANISSAH.full_name, specialty: ANISSAH.specialty, location: ANISSAH.location, bio: ANISSAH.bio, services: [{ name: 'Gel-X full set', category: 'Nails' }] };

  it('uses the wording of the browser tab', () => {
    expect(studioTitle(meta)).toBe('Anissah Carlblom, nail technician in Sandy Salon & Spa 2108 University Dr S Fargo, ND 58103: book online');
    expect(studioTitle({ ...meta, location: ' ' })).toBe('Anissah Carlblom: book online');
    expect(studioTitle({ ...meta, specialty: null })).toContain(', nail artist in ');
    expect(studioTitle({ ...meta, specialty: null, services: [] })).toContain(', beauty professional in ');
    expect(studioTitle({ ...meta, salonName: '', location: null })).toBe('Anissah Carlblom: book online');
  });

  it('builds a one-line description that fits', () => {
    expect(studioDescription(meta)).toBe('Hi! I am a new nail technician specializing in Gel-X. Services: Gel-X full set. Book and pay online on Nelsy.');
    expect(studioDescription({ ...meta, bio: '#SoftGel\n #PolyGel\n\n#HardGel', services: [] })).toBe('#SoftGel #PolyGel #HardGel Book and pay online on Nelsy.');
    const long = studioDescription({ ...meta, bio: 'word '.repeat(80) });
    expect(long.length).toBeLessThanOrEqual(158);
    expect(long.endsWith('…')).toBe(true);
  });

  it('adds the brand only when the title stays short', () => {
    expect(brandTitle('Maya: book online')).toBe('Maya: book online | Nelsy');
    expect(brandTitle('Page not found')).toBe('Page not found | Nelsy');
    expect(brandTitle(studioTitle(meta))).toBe(studioTitle(meta));
  });
});

describe('tags written into the app shell', () => {
  it('escapes everything a pro typed', () => {
    expect(escapeHtml(`"><script>alert(1)</script> & 'x'`)).toBe('&quot;&gt;&lt;script&gt;alert(1)&lt;/script&gt; &amp; &#39;x&#39;');
    expect(escapeHtml('a\u0000b\u0007c')).toBe('abc');
    const head = headHtml({
      title: '</title><script>alert(1)</script>',
      description: '" onload="alert(1)',
      canonicalPath: '/x',
      image: { url: 'https://x.test/a.png"><script>', card: 'summary' },
    });
    expect(head).not.toContain('<script>');
    expect(head).not.toContain('</title><');
    expect(head).not.toContain('" onload="');
    expect(head.match(/<title>/g)).toHaveLength(1);
  });

  it('replaces the default title and keeps the rest of the shell', () => {
    const html = injectIntoShell(SHELL, { title: 'Cash $& money $1 $$', description: 'D', canonicalPath: '/maya', image: { url: 'https://getnelsy.com/og-image.png', card: 'summary_large_image', width: 1200, height: 630 } });
    expect(html.match(/<title>/g)).toHaveLength(1);
    expect(html).toContain('<title>Cash $&amp; money $1 $$ | Nelsy</title>');
    expect(html).not.toContain('All-in-One Booking Link');
    expect(html).toContain('<link rel="canonical" href="https://getnelsy.com/maya" />');
    expect(html).toContain('<meta property="og:url" content="https://getnelsy.com/maya" />');
    expect(html).toContain('<meta property="og:image" content="https://getnelsy.com/og-image.png" />');
    expect(html).toContain('<meta name="twitter:card" content="summary_large_image" />');
    expect(html).toContain('<script type="module" crossorigin src="/assets/index-abc.js"></script>');
    expect(html).toContain('<div id="root"></div>');
    expect(html).not.toContain('noindex');
  });

  it('writes a noindex not-found page with a link home', () => {
    const page = standaloneNotFound();
    expect(page).toContain('<meta name="robots" content="noindex,nofollow" />');
    expect(page).toContain('<a href="/"');
    expect(page).toContain('This page does not exist');
  });

  it('prefers a photo light enough for every app, then any acceptable one, then the default', () => {
    const cover = { url: 'cover', card: 'summary_large_image' as const };
    const logo = { url: 'logo', card: 'summary' as const };
    expect(chooseOgImage([{ ...cover, bytes: 400_000 }, { ...logo, bytes: 100_000 }]).url).toBe('cover');
    expect(chooseOgImage([{ ...cover, bytes: OG_IMAGE_SAFE_BYTES + 1 }, { ...logo, bytes: 300_000 }])).toEqual({ url: 'logo', card: 'summary' });
    expect(chooseOgImage([{ ...cover, bytes: 1_800_000 }, { ...logo, bytes: 2_000_000 }]).url).toBe('cover');
    expect(chooseOgImage([{ ...cover, bytes: OG_IMAGE_MAX_BYTES + 1 }, { ...logo, bytes: null }]).url).toBe('https://getnelsy.com/og-image.png');
    expect(chooseOgImage([])).toEqual({ url: 'https://getnelsy.com/og-image.png', card: 'summary_large_image', width: 1200, height: 630 });
  });
});

describe('the function end to end (network replaced)', () => {
  type Reply = { status?: number; body?: unknown; headers?: Record<string, string> } | 'fail';
  let replies: { shell: Reply; profiles: Reply; services: Reply; images: Record<string, number> };
  let calls: string[];

  beforeEach(() => {
    resetShellCache();
    vi.stubEnv('VITE_SUPABASE_URL', 'https://qbrqsvdustqeoplebzwi.supabase.co');
    vi.stubEnv('VITE_SUPABASE_ANON_KEY', 'anon-key');
    calls = [];
    replies = { shell: { body: SHELL }, profiles: { body: [ANISSAH] }, services: { body: [{ name: 'Gel-X full set', category: 'Nails' }] }, images: { 'c.jpeg': 1_831_433, 'a.png': 310_245 } };
    vi.stubGlobal('fetch', async (input: string | URL, init?: RequestInit) => {
      const url = String(input);
      calls.push(`${init?.method ?? 'GET'} ${url}`);
      const answer = (r: Reply) => {
        if (r === 'fail') throw new Error('network down');
        return new Response(typeof r.body === 'string' ? r.body : JSON.stringify(r.body ?? null), { status: r.status ?? 200, headers: r.headers });
      };
      if (url.endsWith('/app.html')) return answer(replies.shell);
      if (url.includes('/rest/v1/public_profiles')) {
        expect((init?.headers as Record<string, string>).apikey).toBe('anon-key');
        return answer(replies.profiles);
      }
      if (url.includes('/rest/v1/services')) return answer(replies.services);
      if (url.includes('/storage/v1/object/public/')) {
        const name = url.split('/').pop() ?? '';
        if (!(name in replies.images)) return new Response(null, { status: 404 });
        return new Response(null, { status: 200, headers: { 'content-type': name.endsWith('png') ? 'image/png' : 'image/jpeg', 'content-length': String(replies.images[name]) } });
      }
      throw new Error(`unexpected fetch ${url}`);
    });
  });

  afterEach(() => {
    vi.unstubAllGlobals();
    vi.unstubAllEnvs();
  });

  const get = (path: string, init?: RequestInit) => handler(new Request(`https://getnelsy.com${path}`, init));

  it('serves a live pro page with her tags, cached briefly at the edge', async () => {
    const res = await get('/lelandbeautyco');
    const html = await res.text();
    expect(res.status).toBe(200);
    expect(res.headers.get('x-nelsy-page')).toBe('profile');
    expect(res.headers.get('cache-control')).toContain('s-maxage=60');
    expect(html).toContain('<title>Anissah Carlblom, nail technician in Sandy Salon &amp; Spa 2108 University Dr S Fargo, ND 58103: book online</title>');
    expect(html).toContain('<meta name="description" content="Hi! I am a new nail technician specializing in Gel-X. Services: Gel-X full set. Book and pay online on Nelsy." />');
    expect(html).toContain('<link rel="canonical" href="https://getnelsy.com/lelandbeautyco" />');
    // the cover weighs 1.8 MB, the profile photo 310 KB: the photo is the one every app accepts
    expect(html).toContain(`<meta property="og:image" content="${ANISSAH.logo_url}" />`);
    expect(html).toContain('<meta name="twitter:card" content="summary" />');
    expect(html).not.toContain('noindex');
    expect(html).toContain('<div id="root"></div>');
    expect(calls.filter((c) => c.startsWith('HEAD '))).toHaveLength(2);
  });

  it('never lets a profile inject HTML', async () => {
    replies.profiles = { body: [{ ...ANISSAH, salon_name: '</title><script>alert(1)</script>', bio: '"><img src=x onerror=alert(1)>', location: '<b>x</b>', cover_url: 'https://evil.example/x.png"><script>', logo_url: 'javascript:alert(1)' }] };
    const html = await (await get('/lelandbeautyco')).text();
    expect(html).not.toContain('<script>alert');
    expect(html).not.toContain('<img src=x');
    expect(html).not.toContain('evil.example');
    expect(html).toContain('<meta property="og:image" content="https://getnelsy.com/og-image.png" />');
    expect(calls.some((c) => c.includes('evil.example'))).toBe(false);
  });

  it('answers 404 for a slug nobody has, with the app still inside and nothing cached', async () => {
    replies.profiles = { body: [] };
    const res = await get('/this-page-does-not-exist-xyz');
    const html = await res.text();
    expect(res.status).toBe(404);
    expect(res.headers.get('cache-control')).toBe('no-store');
    expect(res.headers.get('x-robots-tag')).toBe('noindex');
    expect(html).toContain('<title>Page not found | Nelsy</title>');
    expect(html).toContain('<meta name="robots" content="noindex,nofollow" />');
    expect(html).toContain('<a href="/"');
    expect(html).toContain('/assets/index-abc.js');
  });

  it('answers 404 for unknown longer paths without asking Supabase, and plain text for missing files', async () => {
    const res = await get('/foo/bar');
    expect(res.status).toBe(404);
    expect(calls.some((c) => c.includes('supabase'))).toBe(false);
    const file = await get('/assets/index-old.js');
    expect(file.status).toBe(404);
    expect(file.headers.get('content-type')).toContain('text/plain');
  });

  it('never answers 404 when Supabase is down, slow, refuses, or is not configured', async () => {
    for (const broken of ['fail', { status: 500, body: { message: 'boom' } }, { status: 401, body: {} }, { body: { not: 'a list' } }] as Reply[]) {
      replies.profiles = broken;
      const res = await get('/lelandbeautyco');
      expect(res.status).toBe(200);
      expect(res.headers.get('x-nelsy-page')).toBe('profile-unknown');
      expect(res.headers.get('cache-control')).toBe('no-store');
      expect(await res.text()).toBe(SHELL);
    }
    vi.stubEnv('VITE_SUPABASE_ANON_KEY', '');
    const res = await get('/lelandbeautyco');
    expect(res.status).toBe(200);
    expect(res.headers.get('x-nelsy-page')).toBe('profile-unknown');
  });

  it('keeps a draft or paused page at 200 and out of Google, without her details', async () => {
    replies.profiles = { body: [{ ...ANISSAH, subscription_status: 'inactive' }] };
    const res = await get('/lelandbeautyco');
    const html = await res.text();
    expect(res.status).toBe(200);
    expect(res.headers.get('cache-control')).toBe('no-store');
    expect(html).toContain('<title>Page not available | Nelsy</title>');
    expect(html).toContain('noindex,nofollow');
    expect(html).not.toContain('Anissah');
  });

  it('still serves her tags when services or photos cannot be read', async () => {
    replies.services = 'fail';
    replies.images = {};
    const html = await (await get('/lelandbeautyco')).text();
    expect(html).toContain('<title>Anissah Carlblom, nail technician in');
    expect(html).toContain('<meta property="og:image" content="https://getnelsy.com/og-image.png" />');
    expect(html).toContain('<meta property="og:image:width" content="1200" />');
  });

  it('serves pages of the app untouched', async () => {
    const res = await get('/pricing');
    expect(res.status).toBe(200);
    expect(res.headers.get('x-nelsy-page')).toBe('app');
    expect(await res.text()).toBe(SHELL);
    expect(calls.some((c) => c.includes('supabase'))).toBe(false);
  });

  it('redirects upper case, keeping the visitor query and dropping the rewrite parameter', async () => {
    const res = await get('/api/page?nelsypath=LelandBeautyCo&service=abc');
    expect(res.status).toBe(308);
    expect(res.headers.get('location')).toBe('/lelandbeautyco?service=abc');
  });

  it('works when Vercel shows the function address instead of the page address', async () => {
    const res = await get('/api/page?nelsypath=lelandbeautyco');
    expect(res.headers.get('x-nelsy-page')).toBe('profile');
    replies.profiles = { body: [] };
    expect((await get('/api/page?nelsypath=nobody-here')).status).toBe(404);
    // opened directly, no path: the app, never a guess
    const direct = await get('/api/page');
    expect(direct.status).toBe(200);
    expect(direct.headers.get('x-nelsy-page')).toBe('path-unknown');
  });

  it('keeps a pro link working when the app shell cannot be read', async () => {
    replies.shell = { status: 401, body: 'login' };
    const res = await get('/lelandbeautyco?service=abc');
    expect(res.status).toBe(302);
    expect(res.headers.get('location')).toBe('/studio/lelandbeautyco?service=abc');
    replies.profiles = { body: [] };
    const missing = await get('/nobody-here');
    expect(missing.status).toBe(404);
    expect(await missing.text()).toContain('This page does not exist');
    expect((await get('/pricing')).status).toBe(503);
  });

  it('reads the shell once a minute, not on every visit', async () => {
    await get('/lelandbeautyco');
    await get('/lelandbeautyco');
    expect(calls.filter((c) => c.endsWith('/app.html'))).toHaveLength(1);
  });

  it('refuses other methods', async () => {
    expect((await get('/lelandbeautyco', { method: 'POST' })).status).toBe(405);
  });
});

describe('vercel.json', () => {
  const config = JSON.parse(vercelJson) as {
    headers: { source: string; headers: { key: string; value: string }[] }[];
    rewrites: { source: string; destination: string }[];
  };
  const headers = Object.fromEntries(config.headers[0].headers.map((h) => [h.key, h.value]));

  it('sends the security headers on every response', () => {
    expect(config.headers[0].source).toBe('/(.*)');
    expect(headers['X-Content-Type-Options']).toBe('nosniff');
    expect(headers['Referrer-Policy']).toBe('strict-origin-when-cross-origin');
    expect(headers['X-Frame-Options']).toBe('SAMEORIGIN');
    expect(headers['Permissions-Policy']).toContain('microphone=()');
    expect(headers['Permissions-Policy']).toContain('geolocation=()');
    // Stripe needs payment (Apple Pay, Google Pay): it must not be switched off
    expect(headers['Permissions-Policy']).not.toContain('payment');
  });

  it('only reports on the content policy, never enforces it', () => {
    expect(headers['Content-Security-Policy']).toBeUndefined();
    const csp = headers['Content-Security-Policy-Report-Only'];
    for (const origin of ['https://js.stripe.com', 'https://eu.i.posthog.com', 'https://eu-assets.i.posthog.com', 'https://qbrqsvdustqeoplebzwi.supabase.co', 'wss://qbrqsvdustqeoplebzwi.supabase.co', 'https://fonts.googleapis.com', 'https://fonts.gstatic.com']) {
      expect([origin, csp.includes(origin)]).toEqual([origin, true]);
    }
  });

  it('sends app pages straight to the shell and everything else to api/page', () => {
    const [appLink, shell, page] = config.rewrites;
    expect(appLink).toEqual({ source: '/app', destination: '/api/app' });
    expect(shell.destination).toBe('/app.html');
    expect(page.destination).toBe('/api/page?nelsypath=:nelsypath');
    // The same expressions Vercel builds from these sources (anchored, case sensitive)
    const direct = new RegExp(`^${shell.source}$`);
    for (const path of ['/dashboard', '/dashboard/offer/1', '/onboarding', '/onboarding/success', '/onboarding-stripe', '/login', '/stripe/return', '/manage/tok', '/d/1', '/u/emails/1', '/studio/maya']) {
      expect([path, direct.test(path)]).toEqual([path, true]);
      // and the function agrees these are pages, should one reach it
      expect([path, classify(path).kind]).toEqual([path, 'app']);
    }
    for (const path of ['/lelandbeautyco', '/dashboards', '/loginx', '/dx', '/pricing', '/api/app']) {
      expect([path, direct.test(path)]).toEqual([path, false]);
    }
    const catchAll = new RegExp(`^${page.source.replace(':nelsypath', '')}$`);
    expect(catchAll.test('/lelandbeautyco')).toBe(true);
    expect(catchAll.test('/foo/bar')).toBe(true);
    expect(catchAll.test('/api/app')).toBe(false);
    expect(catchAll.test('/api/does-not-exist')).toBe(false);
  });
});
