// Settings for Stripe's embedded onboarding form (Connect embedded components) on the website.
// Kept free of the Stripe packages so it can be unit tested and imported without loading Connect.js.
// Appearance options: https://docs.stripe.com/connect/embedded-appearance-options

/** Without the publishable key the website keeps the hosted Stripe page. */
export const isEmbeddedOnboardingConfigured = Boolean(import.meta.env.VITE_STRIPE_PUBLISHABLE_KEY);

/** Nelsy look: pink accent, ink text, Inter, 12px corners. */
export const NELSY_CONNECT_APPEARANCE = {
  variables: {
    colorPrimary: '#F52B8C',
    colorText: '#1A1A1A',
    colorBackground: '#FFFFFF',
    fontFamily: 'Inter, system-ui, sans-serif',
    borderRadius: '12px',
    buttonBorderRadius: '12px',
    formBorderRadius: '12px',
    overlayBorderRadius: '12px',
  },
} as const;

/** Inter, from the same Google Fonts stylesheet the site loads (index.html). */
export const NELSY_CONNECT_FONTS = [
  { cssSrc: 'https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&display=swap' },
];

/** Collect everything Stripe will eventually need in one go, so she is not asked again soon. */
export const NELSY_COLLECTION_OPTIONS = { fields: 'eventually_due' } as const;

export interface PreAccountChoices {
  country: string;
  timezone: string;
  currency: string;
  businessType: 'individual' | 'company';
}

/**
 * Body for the create-account-session function. The choices only matter when her account does
 * not exist yet; once it exists (resume, or Connect.js refreshing an expired session) they are
 * left out so nothing on the existing account can be affected.
 */
export function buildAccountSessionBody(hasAccount: boolean, choices: PreAccountChoices): Record<string, string> {
  if (hasAccount) return {};
  const body: Record<string, string> = {
    country: choices.country,
    timezone: choices.timezone.trim(),
    business_type: choices.businessType,
  };
  if (choices.currency) body.currency = choices.currency;
  return body;
}

const STRIPE_LOCALE_BY_LANGUAGE: Record<string, string> = {
  en: 'en-US', fr: 'fr-FR', es: 'es-ES', pt: 'pt-PT', de: 'de-DE',
};

/**
 * Stripe locale for the page language (<html lang>), so the form speaks the same language as the
 * page around it rather than the browser's. Undefined lets Stripe follow the browser.
 */
export function stripeLocaleFor(lang: string | null | undefined): string | undefined {
  if (!lang) return undefined;
  if (lang.includes('-')) return lang;
  return STRIPE_LOCALE_BY_LANGUAGE[lang.toLowerCase()];
}

/** Reads the client secret from the function's answer, or explains why there is none. */
export function readClientSecret(data: unknown): string {
  const secret = (data as { client_secret?: unknown } | null)?.client_secret;
  if (typeof secret !== 'string' || !secret) throw new Error('Stripe did not return a session');
  return secret;
}
