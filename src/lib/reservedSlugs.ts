/**
 * Studio URLs live at getnelsy.com/<slug>, next to the site's own pages.
 * A studio can't take a slug that a site page uses (or may use soon): it would be hidden by that page.
 * Keep in sync with RESERVED in scripts/generate-routes.mjs.
 */
export const RESERVED_SLUGS = new Set([
  'about', 'admin', 'affiliate', 'affiliates', 'alternatives', 'api', 'app', 'assets', 'blog', 'booking-confirmed', 'compare',
  'contact', 'dashboard', 'demo', 'features', 'for', 'forgot-password', 'glossary', 'help', 'learn', 'login', 'nelsy',
  'onboarding', 'onboarding-stripe', 'pricing', 'privacy', 'reset-password', 'settings', 'signup', 'stripe',
  'studio', 'support', 'terms', 'tools', 'use-cases', 'www',
  // language prefixes of the site (src/i18n/locales.ts)
  'en', 'fr', 'es', 'pt', 'de',
  // commercial pages (src/pages/seo/seoPages.ts)
  'glossgenius-alternative-nail-techs', 'vagaro-alternative-nail-techs', 'square-appointments-alternative-nail-techs', 'acuity-alternative-nail-techs', 'styleseat-alternative-nail-techs', 'setmore-alternative-nail-techs', 'calendly-alternative-nail-techs', 'online-booking-system-for-nail-techs', 'nail-tech-scheduling-app', 'no-show-protection-for-nail-techs', 'appointment-reminders-for-nail-techs', 'card-payments-for-nail-techs', 'no-commission-booking-app-nail-techs', 'free-booking-app-for-nail-techs', 'link-in-bio-for-nail-techs', 'tiktok-booking-link-for-nail-techs', 'nail-tech-website', 'nail-service-menu-online', 'client-management-for-nail-techs', 'nail-salon-booking-software', 'booking-app-for-nail-techs-uk', 'booking-app-for-nail-techs-canada', 'booking-app-for-nail-techs-australia', 'booking-app-for-nail-techs-ireland', 'booking-app-for-nail-techs-south-africa',
]);

export function isReservedSlug(slug: string): boolean {
  return RESERVED_SLUGS.has(slug.toLowerCase());
}
