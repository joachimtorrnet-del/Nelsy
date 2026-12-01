import { Helmet } from 'react-helmet-async';
import { DEFAULT_LOCALE, LOCALES, LOCALE_INFO, localizePath } from '@/i18n/locales';
import type { Locale } from '@/i18n/locales';

const SITE_NAME = 'Nelsy';
const CANONICAL_ORIGIN = 'https://getnelsy.com';
const DEFAULT_OG_IMAGE = `${CANONICAL_ORIGIN}/og-image.png`;

interface SEOMetaProps {
  title: string;
  description: string;
  canonical?: string;
  noindex?: boolean;
  ogImage?: string;
  ogType?: 'website' | 'article';
  jsonLd?: Record<string, unknown> | Record<string, unknown>[];
  /** Language of the page (default English). Sets <html lang> and og:locale. */
  locale?: Locale;
  /** The page exists in every language: `canonical` is its English path, and each language is declared to search engines. */
  localized?: boolean;
}

export default function SEOMeta({
  title,
  description,
  canonical,
  noindex = false,
  ogImage = DEFAULT_OG_IMAGE,
  ogType = 'website',
  jsonLd,
  locale = DEFAULT_LOCALE,
  localized = false,
}: SEOMetaProps) {
  // Brand suffix only when it fits: Google truncates titles around 60 characters
  const suffixed = `${title} | ${SITE_NAME}`;
  const fullTitle = title.includes(SITE_NAME) || suffixed.length > 62 ? title : suffixed;
  const abs = (path: string) => `${CANONICAL_ORIGIN}${path}`;
  // Each language is its own page: it is canonical for itself and lists the others as alternates.
  const canonicalUrl = canonical ? abs(localized ? localizePath(canonical, locale) : canonical) : undefined;
  const alternates = canonical && localized
    ? [
      ...LOCALES.map((l) => ({ hreflang: LOCALE_INFO[l].htmlLang, href: abs(localizePath(canonical, l)) })),
      { hreflang: 'x-default', href: abs(canonical) },
    ]
    : [];

  return (
    <Helmet>
      <html lang={LOCALE_INFO[locale].htmlLang} />
      <title>{fullTitle}</title>
      <meta name="description" content={description} />

      {noindex ? (
        <meta name="robots" content="noindex,nofollow" />
      ) : (
        <meta name="robots" content="index,follow" />
      )}

      {canonicalUrl && <link rel="canonical" href={canonicalUrl} />}
      {alternates.map((a) => <link key={a.hreflang} rel="alternate" hrefLang={a.hreflang} href={a.href} />)}

      {/* Open Graph */}
      <meta property="og:title" content={fullTitle} />
      <meta property="og:description" content={description} />
      <meta property="og:type" content={ogType} />
      <meta property="og:site_name" content={SITE_NAME} />
      <meta property="og:locale" content={LOCALE_INFO[locale].ogLocale} />
      {canonicalUrl && <meta property="og:url" content={canonicalUrl} />}
      <meta property="og:image" content={ogImage} />

      {/* Twitter */}
      <meta name="twitter:card" content="summary_large_image" />
      <meta name="twitter:title" content={fullTitle} />
      <meta name="twitter:description" content={description} />
      <meta name="twitter:image" content={ogImage} />

      {jsonLd && (
        <script type="application/ld+json">
          {JSON.stringify(Array.isArray(jsonLd) ? jsonLd : [jsonLd])}
        </script>
      )}
    </Helmet>
  );
}
