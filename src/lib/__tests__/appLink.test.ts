import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import handler, { cleanCountry, cleanRef, cleanSource, destination, isTikTok, platformOf } from '../../../api/app';

const IPHONE_IG = 'Mozilla/5.0 (iPhone; CPU iPhone OS 19_1 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Mobile/15E148 Instagram 400.0.0.0';
const ANDROID = 'Mozilla/5.0 (Linux; Android 15; SM-S921B) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/140.0 Mobile Safari/537.36';
const MAC = 'Mozilla/5.0 (Macintosh; Intel Mac OS X 15_2) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/19.0 Safari/605.1.15';

describe('getnelsy.com/app smart link', () => {
  it('detects the platform', () => {
    expect(platformOf(IPHONE_IG)).toBe('ios');
    expect(platformOf(ANDROID)).toBe('android');
    expect(platformOf(MAC)).toBe('desktop');
    expect(platformOf(null)).toBe('desktop');
  });

  it('keeps only safe source labels and countries', () => {
    expect(cleanSource('ManyChat')).toBe('manychat');
    expect(cleanSource('bio')).toBe('bio');
    expect(cleanSource('<script>')).toBe('direct');
    expect(cleanSource(null)).toBe('direct');
    expect(cleanCountry('gb')).toBe('GB');
    expect(cleanCountry('xyz')).toBe('US');
  });

  it('sends iPhones to the App Store only where the app is available', () => {
    expect(destination({ platform: 'ios', country: 'US', src: 'bio', appAvailable: true }))
      .toBe('https://apps.apple.com/us/app/id6843351642?ct=bio&mt=8');
    // Bio link where the app is not available: the homepage, not the bare signup form
    expect(destination({ platform: 'ios', country: 'FR', src: 'bio', appAvailable: false }))
      .toBe('https://getnelsy.com/?utm_source=bio&utm_medium=app_link&utm_campaign=app_link');
    expect(destination({ platform: 'android', country: 'DE', src: 'direct', appAvailable: false }))
      .toBe('https://getnelsy.com/?utm_source=direct&utm_medium=app_link&utm_campaign=app_link');
  });

  it('sends Android and computers straight to signup when she asked for the link', () => {
    for (const platform of ['android', 'desktop'] as const) {
      expect(destination({ platform, country: 'US', src: 'manychat', appAvailable: true }))
        .toBe('https://getnelsy.com/onboarding?plan=independent_monthly&utm_source=manychat&utm_medium=app_link&utm_campaign=app_link');
    }
  });

  it('passes a referral on to the website signup, never to the App Store', () => {
    const id = '0256ef85-04e7-59fc-b096-f0a9bb4a9e22';
    const web = destination({ platform: 'android', country: 'US', src: 'studio_plg', appAvailable: false, ref: id });
    expect(new URL(web).searchParams.get('ref')).toBe(id);
    expect(new URL(web).searchParams.get('utm_source')).toBe('studio_plg');
    const store = destination({ platform: 'ios', country: 'US', src: 'studio_plg', appAvailable: true, ref: id });
    expect(store).not.toContain('ref=');
  });

  it('keeps only safe referral values', () => {
    expect(cleanRef('ines_nails')).toBe('ines_nails');
    expect(cleanRef('a b')).toBeNull();
    expect(cleanRef('<script>')).toBeNull();
    expect(cleanRef(null)).toBeNull();
  });
});

describe('getnelsy.com/app inside TikTok', () => {
  // No network in tests: Apple's lookup says the app exists, and no click is sent to PostHog.
  beforeEach(() => { vi.stubGlobal('fetch', vi.fn(async (u: string) => new Response(JSON.stringify(String(u).includes('itunes') ? { resultCount: 1 } : {})))); });
  afterEach(() => { vi.unstubAllGlobals(); });

  const TIKTOK = 'Mozilla/5.0 (iPhone; CPU iPhone OS 19_1 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Mobile/15E148 musical_ly_40.0.0 JsSdk/2.0 NetType/WIFI Channel/App Store ByteLocale/en Region/US BytedanceWebview/d8a21c6';

  it('recognises the TikTok in-app browser only', () => {
    expect(isTikTok(TIKTOK)).toBe(true);
    expect(isTikTok(IPHONE_IG)).toBe(false);
    expect(isTikTok(null)).toBe(false);
  });

  it('serves a one-tap page that tries the App Store app, then Safari', async () => {
    const res = await handler(new Request('https://getnelsy.com/app?src=tiktok', { headers: { 'user-agent': TIKTOK, 'x-vercel-ip-country': 'US' } }));
    expect(res.status).toBe(200);
    const html = await res.text();
    expect(html).toContain('itms-apps://apps.apple.com/us/app/id6843351642?ct=tiktok&mt=8');
    expect(html).toContain('x-safari-https://apps.apple.com/us/app/id6843351642?ct=tiktok&mt=8');
    expect(html).toContain('Open in browser');
  });

  it('still redirects Instagram straight to the App Store', async () => {
    const res = await handler(new Request('https://getnelsy.com/app?src=bio', { headers: { 'user-agent': IPHONE_IG, 'x-vercel-ip-country': 'US' } }));
    expect(res.status).toBe(302);
    expect(res.headers.get('location')).toContain('https://apps.apple.com/us/app/id6843351642');
  });
});
