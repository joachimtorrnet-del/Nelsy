import type { Merchant } from '../types';
import { formatMoney } from './currency';
// The wording lives in api/_lib/studioMeta.ts so the server (api/page.ts) writes the same title and description.
import { mainCategory, studioDescription, studioTitle } from '../../api/_lib/studioMeta';

// Keep in sync with isIndexableStudio() in scripts/generate-routes.mjs (sitemap + prerender).
export const STUDIO_MIN_BIO = 40;

/** Only complete, real studios are worth indexing; test or empty pages stay out of Google. */
export function isStudioIndexable(m: Merchant): boolean {
  return m.services.length > 0
    && (m.bio ?? '').trim().length >= STUDIO_MIN_BIO
    && !!m.location?.trim()
    && !!m.logo_url;
}

export function buildStudioSeo(m: Merchant) {
  const name = m.salon_name || m.name;
  const place = m.location?.trim();
  const meta = { salonName: m.salon_name, fullName: m.name, specialty: m.specialty, location: m.location, bio: m.bio, services: m.services };
  const title = studioTitle(meta);
  const description = studioDescription(meta);

  const currency = m.currency || 'EUR';
  const prices = m.services.map((s) => s.price).filter((p) => p > 0);
  const priceRange = prices.length
    ? `${formatMoney(Math.min(...prices), currency)}${Math.max(...prices) !== Math.min(...prices) ? `–${formatMoney(Math.max(...prices), currency)}` : ''}`
    : undefined;

  const sameAs = [
    m.instagram && `https://instagram.com/${m.instagram.replace(/^@/, '')}`,
    m.tiktok && `https://tiktok.com/@${m.tiktok.replace(/^@/, '')}`,
    m.website_url,
  ].filter(Boolean);

  const url = `https://getnelsy.com/${m.slug}`;
  const jsonLd: Record<string, unknown> = {
    '@context': 'https://schema.org',
    '@type': mainCategory(m.services) === 'Nails' ? 'NailSalon' : 'BeautySalon',
    '@id': url,
    name,
    url,
    description: m.bio?.trim() || undefined,
    image: m.cover_url || m.logo_url || undefined,
    ...(place && { address: { '@type': 'PostalAddress', addressLocality: place } }),
    ...(priceRange && { priceRange }),
    ...(sameAs.length && { sameAs }),
    makesOffer: m.services.slice(0, 20).map((s) => ({
      '@type': 'Offer',
      price: s.price,
      priceCurrency: currency,
      itemOffered: { '@type': 'Service', name: s.name, ...(s.description && { description: s.description }) },
    })),
  };

  return { title, description, jsonLd, ogImage: m.cover_url || m.logo_url || undefined };
}
