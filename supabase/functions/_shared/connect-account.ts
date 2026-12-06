// Shared by create-connect-account (hosted Stripe page, older app builds, fallback link) and
// create-account-session (embedded onboarding on the website): one place creates a pro's
// Stripe Connect Express account, with the same prefill, so both paths open identical accounts.
import type Stripe from 'npm:stripe@13.11.0'
import type { SupabaseClient } from 'https://esm.sh/@supabase/supabase-js@2'
import { PostHog } from 'npm:posthog-node'
import { isAllowedCurrency } from './currencies.ts'

// ── Country → currency + timezone mapping (Stripe Connect Express supported countries) ──
// Source: https://stripe.com/docs/connect/cross-border-payouts (as of 2025-10)
export const COUNTRY_DATA: Record<string, { currency: string; timezone: string }> = {
  AU: { currency: 'aud', timezone: 'Australia/Sydney' },
  AT: { currency: 'eur', timezone: 'Europe/Vienna' },
  BE: { currency: 'eur', timezone: 'Europe/Brussels' },
  BG: { currency: 'bgn', timezone: 'Europe/Sofia' },
  CA: { currency: 'cad', timezone: 'America/Toronto' },
  HR: { currency: 'eur', timezone: 'Europe/Zagreb' },
  CY: { currency: 'eur', timezone: 'Asia/Nicosia' },
  CZ: { currency: 'czk', timezone: 'Europe/Prague' },
  DK: { currency: 'dkk', timezone: 'Europe/Copenhagen' },
  EE: { currency: 'eur', timezone: 'Europe/Tallinn' },
  FI: { currency: 'eur', timezone: 'Europe/Helsinki' },
  FR: { currency: 'eur', timezone: 'Europe/Paris' },
  DE: { currency: 'eur', timezone: 'Europe/Berlin' },
  GI: { currency: 'gbp', timezone: 'Europe/Gibraltar' },
  GR: { currency: 'eur', timezone: 'Europe/Athens' },
  HK: { currency: 'hkd', timezone: 'Asia/Hong_Kong' },
  HU: { currency: 'huf', timezone: 'Europe/Budapest' },
  IN: { currency: 'inr', timezone: 'Asia/Kolkata' },
  ID: { currency: 'idr', timezone: 'Asia/Jakarta' },
  IE: { currency: 'eur', timezone: 'Europe/Dublin' },
  IS: { currency: 'isk', timezone: 'Atlantic/Reykjavik' },
  IT: { currency: 'eur', timezone: 'Europe/Rome' },
  JP: { currency: 'jpy', timezone: 'Asia/Tokyo' },
  LV: { currency: 'eur', timezone: 'Europe/Riga' },
  LI: { currency: 'chf', timezone: 'Europe/Vaduz' },
  LT: { currency: 'eur', timezone: 'Europe/Vilnius' },
  LU: { currency: 'eur', timezone: 'Europe/Luxembourg' },
  MY: { currency: 'myr', timezone: 'Asia/Kuala_Lumpur' },
  MT: { currency: 'eur', timezone: 'Europe/Malta' },
  MX: { currency: 'mxn', timezone: 'America/Mexico_City' },
  NL: { currency: 'eur', timezone: 'Europe/Amsterdam' },
  NZ: { currency: 'nzd', timezone: 'Pacific/Auckland' },
  NO: { currency: 'nok', timezone: 'Europe/Oslo' },
  PL: { currency: 'pln', timezone: 'Europe/Warsaw' },
  PT: { currency: 'eur', timezone: 'Europe/Lisbon' },
  RO: { currency: 'ron', timezone: 'Europe/Bucharest' },
  SG: { currency: 'sgd', timezone: 'Asia/Singapore' },
  SK: { currency: 'eur', timezone: 'Europe/Bratislava' },
  SI: { currency: 'eur', timezone: 'Europe/Ljubljana' },
  KR: { currency: 'krw', timezone: 'Asia/Seoul' },
  ES: { currency: 'eur', timezone: 'Europe/Madrid' },
  SE: { currency: 'sek', timezone: 'Europe/Stockholm' },
  CH: { currency: 'chf', timezone: 'Europe/Zurich' },
  TH: { currency: 'thb', timezone: 'Asia/Bangkok' },
  AE: { currency: 'aed', timezone: 'Asia/Dubai' },
  GB: { currency: 'gbp', timezone: 'Europe/London' },
  US: { currency: 'usd', timezone: 'America/New_York' },
}

/** Profile columns ensureConnectAccount needs (select these). */
export const CONNECT_PROFILE_COLUMNS = 'stripe_account_id, business_country, business_currency, timezone, email, slug'

export interface ConnectProfile {
  stripe_account_id: string | null
  timezone: string | null
  email: string | null
  slug: string | null
}

/**
 * Answers Nelsy already knows, sent ahead so Stripe does not ask a solo nail tech for an
 * industry or a website she does not have. Her Nelsy page is her business website.
 * Names, date of birth, address, tax number and bank details are never prefilled: Stripe
 * collects and checks them itself.
 */
export function buildBusinessProfile(slug: string | null | undefined) {
  return {
    mcc: '7230', // Barber and Beauty Shops (docs.stripe.com/connect/setting-mcc)
    product_description: 'Nail and beauty services booked online by clients, with deposits or payment at booking.',
    ...(slug ? { url: `https://getnelsy.com/${slug}` } : {}),
  }
}

/**
 * "I work on my own" (default) or "I have a registered company", chosen on the Nelsy screen.
 * Fixed once the Stripe form is opened, so it is only sent when she made the choice there.
 */
export function normaliseBusinessType(value: unknown): 'individual' | 'company' | null {
  return value === 'company' ? 'company' : value === 'individual' ? 'individual' : null
}

export interface EnsureAccountInput {
  stripe: Stripe
  supabase: SupabaseClient
  profileId: string
  profile: ConnectProfile
  country?: string
  timezone?: string
  currency?: string
  businessType?: unknown
  /** Prefix for server logs, e.g. '[create-connect-account]'. */
  logTag: string
}

export type EnsureAccountResult =
  | { ok: true; accountId: string; created: boolean; prefilled: boolean | null }
  | { ok: false; status: number; error: string }

/**
 * Returns her existing connected account, or creates one (Express, same prefill, manual payouts)
 * and saves it on her profile. Throws only when the account was created but could not be saved.
 */
export async function ensureConnectAccount(input: EnsureAccountInput): Promise<EnsureAccountResult> {
  const { stripe, supabase, profileId, profile, logTag } = input
  if (profile.stripe_account_id) {
    return { ok: true, accountId: profile.stripe_account_id, created: false, prefilled: null }
  }

  // Country is required only when creating a new Connect account.
  const resolvedCountry = (typeof input.country === 'string' && input.country.toUpperCase() in COUNTRY_DATA)
    ? input.country.toUpperCase()
    : null

  if (!resolvedCountry) {
    return { ok: false, status: 400, error: `country must be a valid 2-letter ISO country code supported by Stripe Connect Express` }
  }

  const { currency: defaultCurrency, timezone: countryTz } = COUNTRY_DATA[resolvedCountry]
  const currency = isAllowedCurrency(resolvedCountry, input.currency)
    ? input.currency!.toLowerCase()
    : defaultCurrency

  const businessProfile = buildBusinessProfile(profile.slug)
  const businessType = normaliseBusinessType(input.businessType)

  let account: Stripe.Account
  let prefilled: boolean
  try {
    // Express, not Custom: Stripe collects the identity details itself. A platform based in
    // France cannot create Custom accounts without account tokens, so 'custom' was refused
    // by Stripe for every pro (Oct 31 to Nov 29, 2026). Charges stay direct charges.
    const base = {
      type: 'express' as const,
      country: resolvedCountry,
      // Passed as before the helper existed (create-connect-account sent the column as-is).
      email: profile.email as string,
      capabilities: {
        card_payments: { requested: true },
        transfers: { requested: true },
      },
      // Manual payout schedule: the pro controls when funds are withdrawn via
      // the create-payout Edge Function. Stripe applies its own retention limits
      // (typically 90 days for EU accounts). Nelsy must trigger a payout before
      // that limit if funds remain unclaimed. A future cron job should alert pros
      // approaching that limit.
      settings: {
        payouts: {
          schedule: { interval: 'manual' as const },
          // Let Stripe debit her bank account if her balance goes negative (refunds, lost disputes on
          // fees she charged). On Express this is already Stripe's default; set explicitly so it never
          // depends on a default. Nelsy (the platform) is liable for negative balances on these accounts.
          debit_negative_balances: true,
        },
      },
    }
    try {
      account = await stripe.accounts.create({
        ...base,
        business_profile: businessProfile,
        ...(businessType ? { business_type: businessType } : {}),
      })
      prefilled = true
    } catch (prefillErr) {
      prefilled = false
      // A prefilled answer Stripe refuses must never block the connection: open a plain account.
      console.error(`${logTag} prefill refused, retrying without:`, prefillErr instanceof Error ? prefillErr.message : prefillErr)
      account = await stripe.accounts.create(base)
    }
  } catch (stripeErr: unknown) {
    const msg = stripeErr instanceof Error ? stripeErr.message : 'Stripe account creation failed'
    console.error('Stripe error:', msg)
    return { ok: false, status: 500, error: msg }
  }

  const accountId = account.id

  // Persist: stripe_account_id, business_country, business_currency, and timezone if unset.
  // Prefer the browser-detected timezone (more accurate for countries with multiple zones).
  const resolvedTimezone = (input.timezone && typeof input.timezone === 'string')
    ? input.timezone
    : countryTz

  const updatePayload: Record<string, string | boolean> = {
    stripe_account_id: accountId,
    business_country: resolvedCountry,
    business_currency: currency,
  }
  if (!profile.timezone) {
    updatePayload.timezone = resolvedTimezone
  }

  const { error: updateError } = await supabase
    .from('profiles')
    .update(updatePayload)
    .eq('id', profileId)

  if (updateError) {
    console.error('Failed to persist stripe_account_id:', updateError.message)
    throw new Error('Failed to save Stripe account ID')
  }

  // Analytics is best-effort: failing here would leave the pro with an account but no way to continue
  const posthogKey = Deno.env.get('POSTHOG_API_KEY')
  if (posthogKey) {
    try {
      const posthog = new PostHog(posthogKey, {
        host: Deno.env.get('POSTHOG_HOST') ?? 'https://eu.i.posthog.com',
        flushAt: 1,
        flushInterval: 0,
      })
      posthog.capture({
        distinctId: profileId,
        event: 'stripe connect account created',
        properties: { stripe_account_id: accountId, country: resolvedCountry, currency },
      })
      await posthog.shutdown()
    } catch (err) {
      console.error('posthog failed:', err)
    }
  }

  return { ok: true, accountId, created: true, prefilled }
}
