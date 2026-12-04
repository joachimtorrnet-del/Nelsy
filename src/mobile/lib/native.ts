import { Capacitor } from '@capacitor/core';
import { App } from '@capacitor/app';
import { StatusBar, Style } from '@capacitor/status-bar';
import { SplashScreen } from '@capacitor/splash-screen';
import { Preferences } from '@capacitor/preferences';
import { Haptics, ImpactStyle, NotificationType } from '@capacitor/haptics';

export const isNative = () => Capacitor.isNativePlatform();

/** A light tap on navigation, a success buzz after a save. Silent in a browser and on any failure. */
export function haptic(kind: 'tap' | 'success' = 'tap') {
  if (!Capacitor.isNativePlatform()) return;
  const done = kind === 'success' ? Haptics.notification({ type: NotificationType.Success }) : Haptics.impact({ style: ImpactStyle.Light });
  done.catch(() => undefined);
}
export const platform = () => Capacitor.getPlatform();

/**
 * Open a website page outside the app (system browser).
 * Capacitor sends navigations to non-app URLs to Safari / Chrome, so window.open is enough here.
 */
export function openExternal(url: string) {
  window.open(url, '_blank', 'noopener');
}

/**
 * Same, for an address that only arrives after a request (a Stripe link made by the server).
 * By then the tap is over, and the iPhone web view silently refuses window.open outside a tap.
 * A plain navigation to an outside address is always handed to the phone's browser by Capacitor,
 * and the app stays on its screen. In a desktop browser a new tab keeps the app open.
 */
export function openExternalAfterWait(url: string) {
  if (isNative()) window.location.href = url;
  else window.open(url, '_blank', 'noopener');
}

export async function copyText(text: string): Promise<boolean> {
  try {
    await navigator.clipboard.writeText(text);
    return true;
  } catch {
    return false;
  }
}

/**
 * getnelsy.com links that open the app (universal links / Android App Links, see
 * docs/mobile/app-store-checklist.md). Only the pro dashboard maps to app screens:
 * public studio pages (getnelsy.com/<slug>) are for clients and stay in the browser.
 */
export function routeForWebUrl(raw: string): string | null {
  let u: URL;
  try {
    u = new URL(raw);
  } catch {
    return null;
  }
  if (!/^(www\.)?getnelsy\.com$/.test(u.hostname)) return null;
  const path = u.pathname.replace(/\/+$/, '');
  const map: Record<string, string> = {
    '/dashboard': '/home',
    '/dashboard/calendar': '/bookings',
    '/dashboard/preview': '/studio?tab=preview',
    '/dashboard/settings': '/settings',
    '/dashboard/products': '/studio/products',
    '/dashboard/kit': '/studio/kit',
    '/dashboard/audience': '/audience',
    '/login': '/login',
  };
  return map[path] ?? (path.startsWith('/dashboard/') ? '/home' : null);
}

/** Native chrome setup. No-op in the browser. */
export async function initNativeShell(onBack: () => void, onDeepLink: (route: string) => void) {
  if (!isNative()) return;
  // The splash must never wait on another plugin: a status bar call that does not answer
  // would leave the app stuck on the pink launch screen.
  void SplashScreen.hide().catch(() => { /* splash plugin unavailable */ });
  void (async () => {
    try {
      // Style.Light = dark status bar text, for the white screens.
      await StatusBar.setStyle({ style: Style.Light });
      if (platform() === 'android') {
        await StatusBar.setOverlaysWebView({ overlay: true });
      }
    } catch {
      /* status bar plugin unavailable */
    }
  })();
  void App.addListener('backButton', ({ canGoBack }) => {
    if (canGoBack) onBack();
    else void App.exitApp();
  });
  void App.addListener('appUrlOpen', ({ url }) => {
    const route = routeForWebUrl(url);
    if (route) onDeepLink(route);
  });
}

/** Small key/value store: Capacitor Preferences on device, localStorage in the browser. */
export const prefs = {
  async get<T>(key: string, fallback: T): Promise<T> {
    try {
      const { value } = await Preferences.get({ key });
      return value == null ? fallback : (JSON.parse(value) as T);
    } catch {
      return fallback;
    }
  },
  async set(key: string, value: unknown) {
    try {
      await Preferences.set({ key, value: JSON.stringify(value) });
    } catch {
      /* storage unavailable */
    }
  },
};
