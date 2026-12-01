// Apple in-app subscription: shared helpers for apple-subscription and apple-notifications.
//
// Trust model: nothing the app or a notification sends is believed on its own. They only tell us
// WHICH transaction to look at; the state of the subscription is then read from Apple directly
// (App Store Server API, over TLS, signed with our App Store Connect key). So a forged request
// cannot activate a plan: Apple would not know the transaction.
//
// The pure part (applePatch, planKeyForProduct, decodeJwsPayload) has no Deno or network code so
// the Node unit tests can import it (src/lib/__tests__/apple.test.ts).

export const APPLE_PRODUCTION = 'https://api.storekit.itunes.apple.com'
export const APPLE_SANDBOX = 'https://api.storekit-sandbox.itunes.apple.com'

/** Fields of Apple's JWSTransactionDecodedPayload that we read. Dates are milliseconds. */
export interface AppleTransaction {
  originalTransactionId?: string
  transactionId?: string
  productId?: string
  bundleId?: string
  expiresDate?: number
  purchaseDate?: number
  /** 1 = introductory offer (our 14-day free trial). */
  offerType?: number
  /** Set by the app at purchase: the Nelsy account id (a UUID). */
  appAccountToken?: string
  revocationDate?: number
  environment?: string
}

/** Fields of Apple's JWSRenewalInfoDecodedPayload that we read. */
export interface AppleRenewal {
  /** 1 = will renew, 0 = she turned renewal off. */
  autoRenewStatus?: number
  gracePeriodExpiresDate?: number
}

/** Apple subscription status: 1 active, 2 expired, 3 billing retry, 4 billing grace period, 5 revoked. */
export type AppleStatus = 1 | 2 | 3 | 4 | 5

export interface ApplePatch {
  subscription_status: 'trialing' | 'active' | 'past_due' | 'cancelled'
  trial_ends_at: string | null
  current_period_end: string | null
  plan: string
}

/** Payload of a JWS (header.payload.signature), without verifying the signature: see the trust model above. */
export function decodeJwsPayload<T>(jws: string): T | null {
  try {
    const part = jws.split('.')[1]
    if (!part) return null
    const b64 = part.replace(/-/g, '+').replace(/_/g, '/')
    const padded = b64 + '='.repeat((4 - (b64.length % 4)) % 4)
    const bytes = Uint8Array.from(atob(padded), (c) => c.charCodeAt(0))
    return JSON.parse(new TextDecoder().decode(bytes)) as T
  } catch {
    return null
  }
}

/** Nelsy plan key for an App Store product id (e.g. nelsy_independent_yearly). */
export function planKeyForProduct(productId: string | undefined): string {
  return /year|annual/i.test(productId ?? '') ? 'independent_yearly' : 'independent_monthly'
}

const iso = (ms: number | undefined): string | null => (ms ? new Date(ms).toISOString() : null)

/**
 * What the profile should say for an Apple subscription in a given state.
 *  - active during the free introductory offer  -> trialing (page live, trial end = Apple's expiry)
 *  - active after it                            -> active
 *  - billing grace period                       -> active (Apple keeps access while it retries)
 *  - billing retry                              -> past_due
 *  - expired, revoked (refund)                  -> cancelled (page paused)
 */
export function applePatch(status: AppleStatus, tx: AppleTransaction, renewal: AppleRenewal | null = null): ApplePatch {
  const plan = planKeyForProduct(tx.productId)
  const end = iso(tx.expiresDate)
  if (tx.revocationDate || status === 5 || status === 2) {
    return { subscription_status: 'cancelled', trial_ends_at: null, current_period_end: null, plan }
  }
  if (status === 3) return { subscription_status: 'past_due', trial_ends_at: null, current_period_end: end, plan }
  if (status === 4) {
    return { subscription_status: 'active', trial_ends_at: null, current_period_end: iso(renewal?.gracePeriodExpiresDate) ?? end, plan }
  }
  if (tx.offerType === 1) return { subscription_status: 'trialing', trial_ends_at: end, current_period_end: end, plan }
  return { subscription_status: 'active', trial_ends_at: null, current_period_end: end, plan }
}

// ── App Store Server API (Deno only below) ───────────────────────────────────

function b64url(input: ArrayBuffer | Uint8Array | string): string {
  const bytes = typeof input === 'string' ? new TextEncoder().encode(input) : input instanceof Uint8Array ? input : new Uint8Array(input)
  let bin = ''
  for (const b of bytes) bin += String.fromCharCode(b)
  return btoa(bin).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '')
}

export interface AppleConfig { issuerId: string; keyId: string; privateKeyPem: string; bundleId: string }

/** Null when a secret is missing: the functions then answer "not configured" instead of failing oddly. */
export function appleConfig(env: (name: string) => string | undefined): AppleConfig | null {
  const issuerId = env('APPLE_ISSUER_ID')
  const keyId = env('APPLE_KEY_ID')
  const privateKeyPem = env('APPLE_PRIVATE_KEY')
  const bundleId = env('APPLE_BUNDLE_ID') ?? 'com.getnelsy.app'
  if (!issuerId || !keyId || !privateKeyPem) return null
  return { issuerId, keyId, privateKeyPem: privateKeyPem.replace(/\\n/g, '\n'), bundleId }
}

/** Short-lived ES256 token for the App Store Server API, signed with the App Store Connect key (.p8). */
export async function appleApiToken(cfg: AppleConfig): Promise<string> {
  const der = Uint8Array.from(
    atob(cfg.privateKeyPem.replace(/-----(BEGIN|END) PRIVATE KEY-----/g, '').replace(/\s+/g, '')),
    (c) => c.charCodeAt(0),
  )
  const key = await crypto.subtle.importKey('pkcs8', der, { name: 'ECDSA', namedCurve: 'P-256' }, false, ['sign'])
  const now = Math.floor(Date.now() / 1000)
  const head = b64url(JSON.stringify({ alg: 'ES256', kid: cfg.keyId, typ: 'JWT' }))
  const body = b64url(JSON.stringify({ iss: cfg.issuerId, iat: now, exp: now + 300, aud: 'appstoreconnect-v1', bid: cfg.bundleId }))
  const sig = await crypto.subtle.sign({ name: 'ECDSA', hash: 'SHA-256' }, key, new TextEncoder().encode(`${head}.${body}`))
  return `${head}.${body}.${b64url(sig)}`
}

/** GET on the App Store Server API: production first, then the sandbox (TestFlight and review builds). */
export async function appleGet<T>(cfg: AppleConfig, path: string): Promise<{ data: T; environment: 'Production' | 'Sandbox' } | null> {
  const token = await appleApiToken(cfg)
  for (const [base, environment] of [[APPLE_PRODUCTION, 'Production'], [APPLE_SANDBOX, 'Sandbox']] as const) {
    const res = await fetch(`${base}${path}`, { headers: { Authorization: `Bearer ${token}` } })
    if (res.ok) return { data: (await res.json()) as T, environment }
    if (res.status !== 404 && res.status !== 400) {
      console.error(`[apple] ${environment} ${path} -> ${res.status}`)
    }
  }
  return null
}

interface StatusResponse {
  data?: { lastTransactions?: { originalTransactionId?: string; status?: number; signedTransactionInfo?: string; signedRenewalInfo?: string }[] }[]
}

/**
 * The current state of the subscription a transaction belongs to, read from Apple.
 * Null when Apple does not know the transaction (or the secrets are wrong).
 */
export async function appleSubscriptionState(cfg: AppleConfig, transactionId: string): Promise<
  { status: AppleStatus; tx: AppleTransaction; renewal: AppleRenewal | null; environment: string } | null
> {
  const res = await appleGet<StatusResponse>(cfg, `/inApps/v1/subscriptions/${encodeURIComponent(transactionId)}`)
  if (!res) return null
  const all = (res.data.data ?? []).flatMap((g) => g.lastTransactions ?? [])
  // One subscription group, so one entry. If several, the live one wins.
  const entry = all.find((t) => t.status === 1 || t.status === 4) ?? all[0]
  if (!entry?.signedTransactionInfo || !entry.status) return null
  const tx = decodeJwsPayload<AppleTransaction>(entry.signedTransactionInfo)
  if (!tx || tx.bundleId !== cfg.bundleId) return null
  const renewal = entry.signedRenewalInfo ? decodeJwsPayload<AppleRenewal>(entry.signedRenewalInfo) : null
  return { status: entry.status as AppleStatus, tx, renewal, environment: res.environment }
}
