import { useLocation } from 'react-router-dom';

/**
 * Languages of the site. English lives at the root (getnelsy.com/), every other language under
 * its own prefix (getnelsy.com/fr, /es, /pt, /de), so each language has its own address that can
 * be shared and indexed. All copy is written by hand per language in src/i18n: nothing is machine
 * translated at run time.
 */
export const LOCALES = ['en', 'fr', 'es', 'pt', 'de'] as const;
export type Locale = (typeof LOCALES)[number];
export const DEFAULT_LOCALE: Locale = 'en';

export const LOCALE_INFO: Record<Locale, { name: string; flag: string; htmlLang: string; ogLocale: string }> = {
  en: { name: 'English', flag: '🇺🇸', htmlLang: 'en', ogLocale: 'en_US' },
  fr: { name: 'Français', flag: '🇫🇷', htmlLang: 'fr', ogLocale: 'fr_FR' },
  es: { name: 'Español', flag: '🇪🇸', htmlLang: 'es', ogLocale: 'es_ES' },
  pt: { name: 'Português', flag: '🇧🇷', htmlLang: 'pt-BR', ogLocale: 'pt_BR' },
  de: { name: 'Deutsch', flag: '🇩🇪', htmlLang: 'de', ogLocale: 'de_DE' },
};

/**
 * Pages that exist in every language, as English paths. A page not listed here only exists in
 * English: links to it stay unprefixed, and the language switcher sends to the home page of the
 * chosen language instead of a page that does not exist.
 */
export const LOCALIZED_PATHS: readonly string[] = ['/'];

const PREFIX = new RegExp(`^/(${LOCALES.filter((l) => l !== DEFAULT_LOCALE).join('|')})(?=/|$)`);

/** Language of an address: "/fr/pricing" → "fr", "/pricing" → "en". */
export function localeOfPath(pathname: string): Locale {
  const m = pathname.match(PREFIX);
  return m ? (m[1] as Locale) : DEFAULT_LOCALE;
}

/** The English path behind an address: "/fr" → "/", "/fr/pricing" → "/pricing". */
export function stripLocale(pathname: string): string {
  const rest = pathname.replace(PREFIX, '');
  return rest === '' ? '/' : rest;
}

export function isLocalized(path: string): boolean {
  const clean = path.split(/[?#]/)[0].replace(/\/+$/, '') || '/';
  return LOCALIZED_PATHS.includes(clean);
}

/**
 * Address of `path` in `locale`. Pages that are not translated yet keep their English address,
 * so a visitor is never sent to a page that does not exist.
 */
export function localizePath(path: string, locale: Locale): string {
  if (locale === DEFAULT_LOCALE || !path.startsWith('/') || !isLocalized(path)) return path;
  const [pathname, tail = ''] = path.split(/(?=[?#])/, 2);
  return `/${locale}${pathname === '/' ? '' : pathname}${tail}`;
}

/** Where the language switcher sends from `pathname`: the same page when it is translated, else the home page. */
export function switchLocalePath(pathname: string, locale: Locale): string {
  const base = stripLocale(pathname);
  return localizePath(isLocalized(base) ? base : '/', locale);
}

/** Language of the page being shown. */
export function useLocale(): Locale {
  return localeOfPath(useLocation().pathname);
}
