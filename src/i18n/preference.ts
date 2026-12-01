import { useState } from 'react';
import { DEFAULT_LOCALE, LOCALES } from './locales';
import type { Locale } from './locales';

/**
 * The language a visitor chose, remembered on her device so the pages that have a single address
 * (signup, dashboard) open in it too. It is set when she picks a language in the footer or lands
 * on a page in another language, and can be forced with ?lang=fr.
 */
const KEY = 'nelsy_lang';

const valid = (v: string | null | undefined): v is Locale => !!v && (LOCALES as readonly string[]).includes(v);

export function rememberLocale(locale: Locale): void {
  try { localStorage.setItem(KEY, locale); } catch { /* private browsing: the language stays per page */ }
}

/** True once a language was chosen or detected on this device (so it is not guessed again). */
export function hasChosenLocale(): boolean {
  try { return valid(localStorage.getItem(KEY)); } catch { return true; }
}

export function preferredLocale(): Locale {
  try {
    const forced = new URLSearchParams(window.location.search).get('lang');
    if (valid(forced)) { rememberLocale(forced); return forced; }
    const saved = localStorage.getItem(KEY);
    if (valid(saved)) return saved;
  } catch { /* SSR, prerender or storage blocked */ }
  return DEFAULT_LOCALE;
}

/** The remembered language, read once for the life of the screen. */
export function usePreferredLocale(): Locale {
  const [locale] = useState(preferredLocale);
  return locale;
}
