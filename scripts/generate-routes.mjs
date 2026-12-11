/**
 * Scans src/pages/learn/articles/ and writes dist/learn-routes.json.
 *
 * This file is the Node.js equivalent of the Vite-side import.meta.glob:
 * it discovers article slugs by filename so prerender.mjs and
 * generate-sitemap.mjs can consume the list without running the full app.
 *
 * Called automatically as part of the postbuild sequence.
 * No manual updates needed when a new article file is added.
 */

import { readdirSync, readFileSync, writeFileSync, mkdirSync, existsSync } from 'fs';
import { resolve, basename, extname, dirname } from 'path';
import { fileURLToPath } from 'url';

const __dirname = dirname(fileURLToPath(import.meta.url));
const ARTICLES_DIR = resolve(__dirname, '../src/pages/learn/articles');
const OUT_FILE = resolve(__dirname, '../dist/learn-routes.json');

const TODAY = new Date().toISOString().slice(0, 10);

// Should pros' booking pages (getnelsy.com/<slug>) be listed in sitemap.xml for Google?
// FOUNDER DECISION PENDING (audit 2026-12-11, B3). Until it is made this stays false, which is what
// the site did in practice: the list was meant to be included, but a bug (TODAY was read before it
// was defined) made every build skip it with "Could not load studios". The bug is fixed; the switch
// keeps the result unchanged. Set to true to list the complete, live studios (see fetchIndexableStudios).
// Either way studio pages are not prerendered: api/page.ts serves them with fresh tags on each visit,
// and a prerendered copy would go stale and hide that function.
const STUDIO_PAGES_IN_SITEMAP = false;

// ── Studio pages ──────────────────────────────────────────────────────────────
// Read Supabase settings from the environment (Vercel) or the local .env files.
function loadEnv() {
  const env = { ...process.env };
  for (const file of ['../.env', '../.env.local', '../.env.production']) {
    const path = resolve(__dirname, file);
    if (!existsSync(path)) continue;
    for (const line of readFileSync(path, 'utf8').split('\n')) {
      const m = line.match(/^\s*([A-Z0-9_]+)\s*=\s*"?([^"\n]*)"?\s*$/);
      if (m && !env[m[1]]) env[m[1]] = m[2];
    }
  }
  return env;
}

// Top-level app routes a studio slug must never shadow
const RESERVED = new Set(['about', 'admin', 'affiliate', 'affiliates', 'alternatives', 'api', 'app', 'assets', 'blog', 'booking-confirmed',
  'compare', 'contact', 'dashboard', 'demo', 'features', 'for', 'forgot-password', 'glossary', 'help', 'learn', 'login', 'nelsy',
  'onboarding', 'onboarding-stripe', 'pricing', 'privacy', 'reset-password', 'settings', 'signup', 'stripe', 'studio',
  'support', 'terms', 'tools', 'use-cases', 'www', 'en', 'fr', 'es', 'pt', 'de',
  'legal', 'manage', 'review', 'waitlist', 'dev', 'nail-tech-deposits', 'instagram-booking-for-nail-techs',
  'fresha-alternative-nail-techs', 'booksy-alternative-nail-techs', 'best-booking-app-for-nail-techs',
  // commercial pages (src/pages/seo/seoPages.ts)
  'glossgenius-alternative-nail-techs', 'vagaro-alternative-nail-techs', 'square-appointments-alternative-nail-techs', 'acuity-alternative-nail-techs', 'styleseat-alternative-nail-techs', 'setmore-alternative-nail-techs', 'calendly-alternative-nail-techs', 'online-booking-system-for-nail-techs', 'nail-tech-scheduling-app', 'no-show-protection-for-nail-techs', 'appointment-reminders-for-nail-techs', 'card-payments-for-nail-techs', 'no-commission-booking-app-nail-techs', 'free-booking-app-for-nail-techs', 'link-in-bio-for-nail-techs', 'tiktok-booking-link-for-nail-techs', 'nail-tech-website', 'nail-service-menu-online', 'client-management-for-nail-techs', 'nail-salon-booking-software', 'booking-app-for-nail-techs-uk', 'booking-app-for-nail-techs-canada', 'booking-app-for-nail-techs-australia', 'booking-app-for-nail-techs-ireland', 'booking-app-for-nail-techs-south-africa']); // keep in sync with src/lib/reservedSlugs.ts

// Keep in sync with isStudioIndexable() in src/lib/studioSeo.ts
const STUDIO_MIN_BIO = 40;

async function fetchIndexableStudios() {
  const env = loadEnv();
  const url = env.VITE_SUPABASE_URL;
  const key = env.VITE_SUPABASE_ANON_KEY;
  if (!url || !key) {
    console.warn('⚠️  Supabase env missing: studio pages skipped');
    return [];
  }
  const headers = { apikey: key, Authorization: `Bearer ${key}` };
  try {
    const [profilesRes, servicesRes] = await Promise.all([
      fetch(`${url}/rest/v1/public_profiles?select=id,slug,bio,location,logo_url,subscription_status&subscription_status=in.(active,trialing,trial)`, { headers }),
      fetch(`${url}/rest/v1/services?select=profile_id&active=eq.true`, { headers }),
    ]);
    if (!profilesRes.ok || !servicesRes.ok) throw new Error(`HTTP ${profilesRes.status}/${servicesRes.status}`);
    const profiles = await profilesRes.json();
    const withServices = new Set((await servicesRes.json()).map((s) => s.profile_id));
    return profiles
      .filter((p) => p.slug && /^[a-z0-9_-]+$/.test(p.slug) && !RESERVED.has(p.slug))
      .filter((p) => withServices.has(p.id)
        && (p.bio ?? '').trim().length >= STUDIO_MIN_BIO
        && (p.location ?? '').trim()
        && p.logo_url)
      .map((p) => ({ path: `/${p.slug}`, priority: '0.7', changefreq: 'weekly', lastmod: TODAY }));
  } catch (err) {
    console.warn(`⚠️  Could not load studios, skipped: ${err instanceof Error ? err.message : err}`);
    return [];
  }
}

const studioRoutes = STUDIO_PAGES_IN_SITEMAP ? await fetchIndexableStudios() : [];

// Glossary term pages: slugs read from src/lib/glossary.ts (one `slug: '...'` per term)
const GLOSSARY_FILE = resolve(__dirname, '../src/lib/glossary.ts');
const GLOSSARY_ROUTES = [...readFileSync(GLOSSARY_FILE, 'utf8').matchAll(/^\s*slug:\s*'([a-z0-9-]+)'/gm)]
  .map((m) => ({ path: `/glossary/${m[1]}`, priority: '0.6', changefreq: 'monthly', lastmod: '2026-11-26' }));

// SEO pages and tool pages that are always prerendered / in the sitemap.
// These don't need to be article files — they're standalone pages.
// lastmod for static pages: use a known stable date so rebuilds don't
// falsely signal to Google that these pages were updated.
// Commercial pages: keep in sync with src/pages/seo/seoPages.ts
const COMMERCIAL_ROUTES = [
  '/glossgenius-alternative-nail-techs',
  '/vagaro-alternative-nail-techs',
  '/square-appointments-alternative-nail-techs',
  '/acuity-alternative-nail-techs',
  '/styleseat-alternative-nail-techs',
  '/setmore-alternative-nail-techs',
  '/calendly-alternative-nail-techs',
  '/online-booking-system-for-nail-techs',
  '/nail-tech-scheduling-app',
  '/no-show-protection-for-nail-techs',
  '/appointment-reminders-for-nail-techs',
  '/card-payments-for-nail-techs',
  '/no-commission-booking-app-nail-techs',
  '/free-booking-app-for-nail-techs',
  '/link-in-bio-for-nail-techs',
  '/tiktok-booking-link-for-nail-techs',
  '/nail-tech-website',
  '/nail-service-menu-online',
  '/client-management-for-nail-techs',
  '/nail-salon-booking-software',
  '/booking-app-for-nail-techs-uk',
  '/booking-app-for-nail-techs-canada',
  '/booking-app-for-nail-techs-australia',
  '/booking-app-for-nail-techs-ireland',
  '/booking-app-for-nail-techs-south-africa',
];

const STATIC_SEO_ROUTES = [
  ...COMMERCIAL_ROUTES.map((path) => ({ path, priority: '0.8', changefreq: 'monthly', lastmod: '2026-12-02' })),
  { path: '/blog',                                           priority: '0.9', changefreq: 'weekly',  lastmod: TODAY },
  { path: '/tools/instagram-engagement-calculator', priority: '0.8', changefreq: 'monthly', lastmod: '2026-11-24' },
  { path: '/tools/creator-rate-calculator', priority: '0.8', changefreq: 'monthly', lastmod: '2026-11-24' },
  { path: '/tools/deposit-calculator', priority: '0.8', changefreq: 'monthly', lastmod: '2026-11-26' },
  { path: '/tools/no-show-cost-calculator', priority: '0.8', changefreq: 'monthly', lastmod: '2026-11-26' },
  { path: '/tools/booking-app-fee-calculator', priority: '0.8', changefreq: 'monthly', lastmod: '2026-11-26' },
  { path: '/tools/profit-calculator', priority: '0.8', changefreq: 'monthly', lastmod: '2026-11-27' },
  { path: '/tools/beauty-business-name-generator', priority: '0.8', changefreq: 'monthly', lastmod: '2026-11-27' },
  { path: '/tools/instagram-bio-generator', priority: '0.8', changefreq: 'monthly', lastmod: '2026-11-27' },
  { path: '/tools/beauty-caption-generator', priority: '0.8', changefreq: 'monthly', lastmod: '2026-11-27' },
  { path: '/tools/username-generator', priority: '0.8', changefreq: 'monthly', lastmod: '2026-11-27' },
  { path: '/glossary', priority: '0.7', changefreq: 'monthly', lastmod: '2026-11-26' },
  ...GLOSSARY_ROUTES,
  { path: '/pricing',                                        priority: '0.9', changefreq: 'monthly', lastmod: '2026-11-23' },
  { path: '/affiliates', priority: '0.7', changefreq: 'monthly', lastmod: '2026-11-28' },
  { path: '/features/bookings', priority: '0.8', changefreq: 'monthly', lastmod: '2026-11-23' },
  { path: '/features/deposits', priority: '0.8', changefreq: 'monthly', lastmod: '2026-11-23' },
  { path: '/features/payments', priority: '0.8', changefreq: 'monthly', lastmod: '2026-11-23' },
  { path: '/features/link-in-bio', priority: '0.8', changefreq: 'monthly', lastmod: '2026-11-23' },
  { path: '/features/crm', priority: '0.8', changefreq: 'monthly', lastmod: '2026-11-23' },
  { path: '/features/analytics', priority: '0.8', changefreq: 'monthly', lastmod: '2026-11-23' },
  { path: '/features/courses', priority: '0.8', changefreq: 'monthly', lastmod: '2026-11-24' },
  { path: '/features/digital-products', priority: '0.8', changefreq: 'monthly', lastmod: '2026-11-24' },
  { path: '/features/coaching', priority: '0.8', changefreq: 'monthly', lastmod: '2026-11-24' },
  { path: '/features/memberships', priority: '0.8', changefreq: 'monthly', lastmod: '2026-11-24' },
  { path: '/features/instagram-autodm', priority: '0.8', changefreq: 'monthly', lastmod: '2026-11-24' },
  { path: '/features/email-newsletters', priority: '0.8', changefreq: 'monthly', lastmod: '2026-11-24' },
  { path: '/features/audience-capture', priority: '0.8', changefreq: 'monthly', lastmod: '2026-11-24' },
  { path: '/features/gift-cards', priority: '0.6', changefreq: 'monthly', lastmod: '2026-11-27' },
  { path: '/features/packages', priority: '0.6', changefreq: 'monthly', lastmod: '2026-11-27' },
  { path: '/features/custom-products', priority: '0.6', changefreq: 'monthly', lastmod: '2026-11-27' },
  { path: '/use-cases/beauty-creators', priority: '0.9', changefreq: 'monthly', lastmod: '2026-11-27' },
  { path: '/use-cases/independent-beauty-pros', priority: '0.9', changefreq: 'monthly', lastmod: '2026-11-24' },
  { path: '/use-cases/nail-techs', priority: '0.9', changefreq: 'monthly', lastmod: '2026-11-27' },
  { path: '/use-cases/nail-salons', priority: '0.9', changefreq: 'monthly', lastmod: '2026-11-27' },
  { path: '/use-cases/lash-techs', priority: '0.8', changefreq: 'monthly', lastmod: '2026-11-23' },
  { path: '/use-cases/reduce-no-shows', priority: '0.8', changefreq: 'monthly', lastmod: '2026-11-23' },
  { path: '/use-cases/turn-followers-into-bookings', priority: '0.8', changefreq: 'monthly', lastmod: '2026-11-23' },
  { path: '/demo', priority: '0.8', changefreq: 'monthly', lastmod: '2026-11-24' },
  { path: '/contact', priority: '0.4', changefreq: 'yearly', lastmod: '2026-11-24' },
  { path: '/privacy', priority: '0.2', changefreq: 'yearly', lastmod: '2026-12-05' },
  { path: '/terms', priority: '0.2', changefreq: 'yearly', lastmod: '2026-12-05' },
  { path: '/legal', priority: '0.1', changefreq: 'yearly', lastmod: '2026-12-05' },
  { path: '/nail-tech-deposits',                             priority: '0.9', changefreq: 'monthly', lastmod: '2026-10-20' },
  { path: '/instagram-booking-for-nail-techs',               priority: '0.9', changefreq: 'monthly', lastmod: '2026-10-20' },
  { path: '/fresha-alternative-nail-techs',                  priority: '0.8', changefreq: 'monthly', lastmod: '2026-10-20' },
  { path: '/booksy-alternative-nail-techs',                  priority: '0.8', changefreq: 'monthly', lastmod: '2026-10-20' },
  { path: '/best-booking-app-for-nail-techs',                priority: '0.9', changefreq: 'monthly', lastmod: '2026-10-20' },
  { path: '/tools',                                           priority: '0.8', changefreq: 'monthly', lastmod: '2026-10-21' },
  { path: '/tools/nail-tech-pricing-calculator',             priority: '0.8', changefreq: 'monthly', lastmod: '2026-10-20' },
  { path: '/tools/nail-tech-cancellation-policy-generator',  priority: '0.8', changefreq: 'monthly', lastmod: '2026-10-20' },
  { path: '/tools/nail-tech-appointment-reminder-templates', priority: '0.8', changefreq: 'monthly', lastmod: '2026-10-20' },
  { path: '/tools/nail-tech-client-consultation-form', priority: '0.8', changefreq: 'monthly', lastmod: '2026-12-03' },
  { path: '/tools/mobile-nail-tech-travel-fee-calculator', priority: '0.8', changefreq: 'monthly', lastmod: '2026-12-03' },
  { path: '/tools/nail-tech-price-increase-calculator', priority: '0.8', changefreq: 'monthly', lastmod: '2026-12-03' },
  { path: '/tools/nail-tech-client-message-templates', priority: '0.8', changefreq: 'monthly', lastmod: '2026-12-03' },
];

// Discover article slugs from filenames and extract real dates from source
const articleFiles = readdirSync(ARTICLES_DIR).filter(
  (f) => f.endsWith('.tsx') || f.endsWith('.ts'),
);

function extractDate(source, field) {
  const m = source.match(new RegExp(`${field}:\\s*['"]([\\d]{4}-[\\d]{2}-[\\d]{2})['"]`));
  return m ? m[1] : null;
}

const articleRoutes = articleFiles.map((f) => {
  const source = readFileSync(resolve(ARTICLES_DIR, f), 'utf8');
  const updatedAt = extractDate(source, 'updatedAt');
  const publishedAt = extractDate(source, 'publishedAt');
  const lastmod = updatedAt ?? publishedAt ?? TODAY;
  return {
    path: `/blog/${basename(f, extname(f))}`,
    priority: '0.8',
    changefreq: 'monthly',
    lastmod,
  };
});

// Keep in sync with LOCALES and LOCALIZED_PATHS in src/i18n/locales.ts
const LOCALE_HOMES = ['/fr', '/es', '/pt', '/de'];

const manifest = {
  // '/' is included here for prerender ordering but not sitemap (listed separately)
  prerender: [
    ...STATIC_SEO_ROUTES.map((r) => r.path),
    ...articleRoutes.map((r) => r.path),
    ...LOCALE_HOMES, // the landing page in each language (src/i18n/locales.ts)
    '/', // must be last — overwrites dist/index.html used as SPA fallback
  ],
  sitemap: [
    { path: '/', priority: '1.0', changefreq: 'weekly', lastmod: TODAY },
    ...LOCALE_HOMES.map((path) => ({ path, priority: '0.9', changefreq: 'weekly', lastmod: TODAY })),
    ...STATIC_SEO_ROUTES,
    ...articleRoutes,
    ...studioRoutes,
  ],
};

mkdirSync(dirname(OUT_FILE), { recursive: true });
writeFileSync(OUT_FILE, JSON.stringify(manifest, null, 2));

console.log(`✅  Generated learn-routes.json`);
console.log(`   ${articleRoutes.length} article routes discovered`);
console.log(`   ${studioRoutes.length} studio pages in the sitemap${STUDIO_PAGES_IN_SITEMAP ? '' : ' (STUDIO_PAGES_IN_SITEMAP is off)'}`);
console.log(`   ${manifest.prerender.length} total prerender routes`);
console.log(`   ${manifest.sitemap.length} total sitemap URLs`);
