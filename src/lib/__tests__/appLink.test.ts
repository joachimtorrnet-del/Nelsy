import { describe, expect, it } from 'vitest';
import { cleanCountry, cleanSource, destination, platformOf } from '../../../api/app';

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
    expect(destination({ platform: 'ios', country: 'FR', src: 'bio', appAvailable: false }))
      .toBe('https://getnelsy.com/onboarding?plan=independent_monthly&utm_source=bio&utm_medium=app_link&utm_campaign=app_link');
  });

  it('sends Android and computers to the website signup', () => {
    for (const platform of ['android', 'desktop'] as const) {
      expect(destination({ platform, country: 'US', src: 'manychat', appAvailable: true }))
        .toBe('https://getnelsy.com/onboarding?plan=independent_monthly&utm_source=manychat&utm_medium=app_link&utm_campaign=app_link');
    }
  });
});
