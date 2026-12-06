// Pure logic for "card on file + no-show / late-cancellation fees".
// Used by the edge functions create-payment-intent, booking-card, charge-booking-fee, manage-booking and
// stripe-webhooks, by the booking flow and the agenda on the website / app, and by the Node unit tests in
// src/lib/__tests__/noShowFees.test.ts. No Deno APIs and no network here.
//
// Money is always in major units (euros, dollars) here. Stripe amounts (smallest unit) are converted with
// toStripeAmount at the very last moment.
import { esc, row, layout } from './email-html.ts'

// ── Limits ───────────────────────────────────────────────────────────────────

/** A fee never exceeds this amount, in the studio currency (major unit). Also a DB CHECK. */
export const MAX_FEE_MAJOR = 150
/** A percent fee is at most 100% of the booked price. Also a DB CHECK. */
export const MAX_PERCENT = 100
/** A fee can be charged up to this many days after the appointment (older charges invite disputes). */
export const CHARGE_WINDOW_DAYS = 30
/** Charging stops for a pro with this many open or lost disputes on fees... */
export const DISPUTE_LIMIT = 3
/** ...within this many days. */
export const DISPUTE_WINDOW_DAYS = 90
/** Failed attempts allowed on one booking (a declined card can be retried twice). Also a DB CHECK. */
export const MAX_FEE_ATTEMPTS = 3

export const ZERO_DECIMAL = ['jpy', 'krw']

/** Stripe minimum charge per currency (major unit). Same table as create-payment-intent. */
export const STRIPE_MINIMUMS: Record<string, number> = {
  aud: 0.50, bgn: 1.00, cad: 0.50, chf: 0.50, czk: 15.00, dkk: 2.50,
  eur: 0.50, gbp: 0.30, hkd: 4.00, huf: 175, idr: 10000, inr: 0.50,
  isk: 100, jpy: 50, krw: 50, mxn: 10.00, myr: 2.00, nok: 3.00,
  nzd: 0.50, pln: 2.00, ron: 2.00, sek: 3.00, sgd: 0.50, thb: 10.00,
  usd: 0.50, aed: 2.00,
}

export function currencyMinimum(currency: string): number {
  return STRIPE_MINIMUMS[currency.toLowerCase()] ?? 0.5
}

export function isZeroDecimal(currency: string): boolean {
  return ZERO_DECIMAL.includes(currency.toLowerCase())
}

export function roundMoney(amount: number, currency: string): number {
  if (!Number.isFinite(amount)) return 0
  return isZeroDecimal(currency) ? Math.round(amount) : Math.round(amount * 100) / 100
}

export function toStripeAmount(amount: number, currency: string): number {
  return isZeroDecimal(currency) ? Math.round(amount) : Math.round(amount * 100)
}

// ── Settings (profiles.noshow_*) ─────────────────────────────────────────────

export type FeeType = 'percent' | 'fixed'
export type FeeKind = 'no_show_fee' | 'late_cancel_fee'
export type PaymentMode = 'on_arrival' | 'deposit' | 'full'

export interface FeeSettings {
  enabled: boolean
  feeType: FeeType
  feeValue: number
  noShowFee: boolean
  lateCancelFee: boolean
  /** Late-cancellation window: profiles.cancellation_hours (default 24), the same cut-off as client changes. */
  windowHours: number
}

export function windowHoursFrom(value: unknown): number {
  const h = Number(value)
  return Number.isFinite(h) && h >= 0 && h <= 720 ? Math.round(h) : 24
}

export function feeSettingsFromProfile(row: Record<string, unknown> | null | undefined): FeeSettings {
  const r = row ?? {}
  const value = Number(r.noshow_fee_value)
  return {
    enabled: r.noshow_protection_enabled === true,
    feeType: r.noshow_fee_type === 'fixed' ? 'fixed' : 'percent',
    feeValue: Number.isFinite(value) ? value : 0,
    noShowFee: r.noshow_fee_enabled !== false,
    lateCancelFee: r.late_cancel_fee_enabled !== false,
    windowHours: windowHoursFrom(r.cancellation_hours),
  }
}

export type SettingsError = 'value_required' | 'percent_range' | 'fixed_range' | 'no_fee_selected'

/** Same rules as the DB CHECK constraints. null = valid. */
export function validateFeeSettings(s: Pick<FeeSettings, 'enabled' | 'feeType' | 'feeValue' | 'noShowFee' | 'lateCancelFee'>): SettingsError | null {
  if (!Number.isFinite(s.feeValue) || s.feeValue <= 0) return 'value_required'
  if (s.feeType === 'percent' && (s.feeValue > MAX_PERCENT || !Number.isInteger(s.feeValue))) return 'percent_range'
  if (s.feeType === 'fixed' && s.feeValue > MAX_FEE_MAJOR) return 'fixed_range'
  if (s.enabled && !s.noShowFee && !s.lateCancelFee) return 'no_fee_selected'
  return null
}

export interface FeeAmounts {
  /** The whole fee: percent or fixed, never above the booked price nor MAX_FEE_MAJOR. */
  fee: number
  /** What would actually be charged to the card: the fee minus any deposit already paid online. */
  charge: number
  /** False when the charge is below Stripe's minimum (or zero): no card is asked for then. */
  chargeable: boolean
}

export function computeFee(
  s: Pick<FeeSettings, 'feeType' | 'feeValue'>,
  input: { price: number; deposit?: number; currency: string },
): FeeAmounts {
  const price = Math.max(0, Number(input.price) || 0)
  const deposit = Math.max(0, Number(input.deposit) || 0)
  const value = Math.max(0, Number(s.feeValue) || 0)
  const raw = s.feeType === 'percent' ? (price * Math.min(value, MAX_PERCENT)) / 100 : value
  const fee = roundMoney(Math.min(raw, price, MAX_FEE_MAJOR), input.currency)
  const charge = roundMoney(Math.max(0, fee - deposit), input.currency)
  return { fee, charge, chargeable: charge > 0 && charge >= currencyMinimum(input.currency) }
}

/** Late cancellation only means something with a window of at least one hour. */
export function lateCancelActive(s: Pick<FeeSettings, 'lateCancelFee' | 'windowHours'>): boolean {
  return s.lateCancelFee && s.windowHours > 0
}

/**
 * Whether a booking asks for a card. Only pay-on-arrival and deposit offers: for 'full' everything is
 * paid already and there is nothing to protect.
 */
export function protectionApplies(
  s: FeeSettings,
  input: { paymentMode: PaymentMode; connectReady: boolean; amounts: FeeAmounts },
): boolean {
  if (!s.enabled || !input.connectReady) return false
  if (input.paymentMode !== 'on_arrival' && input.paymentMode !== 'deposit') return false
  if (!s.noShowFee && !lateCancelActive(s)) return false
  if (validateFeeSettings(s)) return false
  return input.amounts.chargeable
}

// ── Languages ────────────────────────────────────────────────────────────────

export type FeeLang = 'en' | 'fr' | 'es' | 'pt' | 'de'
export const FEE_LANGS: FeeLang[] = ['en', 'fr', 'es', 'pt', 'de']
const LOCALE_TAG: Record<FeeLang, string> = { en: 'en-US', fr: 'fr-FR', es: 'es-ES', pt: 'pt-BR', de: 'de-DE' }

export function normalizeLang(value: unknown): FeeLang {
  const v = typeof value === 'string' ? value.trim().toLowerCase().slice(0, 2) : ''
  return (FEE_LANGS as string[]).includes(v) ? (v as FeeLang) : 'en'
}

export function formatMoney(amount: number, currency: string, lang: FeeLang = 'en'): string {
  const cur = currency.toUpperCase()
  try {
    const zero = isZeroDecimal(currency)
    return new Intl.NumberFormat(LOCALE_TAG[lang], { style: 'currency', currency: cur, minimumFractionDigits: zero ? 0 : 2, maximumFractionDigits: zero ? 0 : 2 }).format(amount)
  } catch {
    return `${amount.toFixed(2)} ${cur}`
  }
}

/** "24 hours", "2 days", "1 hour" in each language. */
export function windowText(hours: number, lang: FeeLang): string {
  const days = hours >= 48 && hours % 24 === 0 ? hours / 24 : null
  const n = days ?? hours
  const one = n === 1
  const words: Record<FeeLang, [string, string, string, string]> = {
    en: ['hour', 'hours', 'day', 'days'],
    fr: ['heure', 'heures', 'jour', 'jours'],
    es: ['hora', 'horas', 'día', 'días'],
    pt: ['hora', 'horas', 'dia', 'dias'],
    de: ['Stunde', 'Stunden', 'Tag', 'Tage'],
  }
  const w = words[lang]
  const unit = days ? (one ? w[2] : w[3]) : (one ? w[0] : w[1])
  return `${n} ${unit}`
}

interface PolicyCopy {
  introCard: string
  introDeposit: string
  late: string
  noShow: string
  deposit: string
  consent: string
}

const POLICY_COPY: Record<FeeLang, PolicyCopy> = {
  en: {
    introCard: '{studio} holds your appointment with your card. Nothing is charged today.',
    introDeposit: '{studio} keeps your card on file for this appointment. Only the deposit is charged today.',
    late: 'If you cancel less than {window} before your appointment, a late cancellation fee of {amount} may be charged to this card.',
    noShow: 'If you miss your appointment without cancelling, a no-show fee of {amount} may be charged to this card.',
    deposit: 'Your deposit of {deposit} counts toward the fee, so at most {charge} more would be charged.',
    consent: 'I accept this cancellation policy and allow {studio} to charge my card under these terms.',
  },
  fr: {
    introCard: '{studio} garantit votre rendez-vous avec votre carte. Rien n\'est débité aujourd\'hui.',
    introDeposit: '{studio} enregistre votre carte pour ce rendez-vous. Seul l\'acompte est débité aujourd\'hui.',
    late: 'Si vous annulez moins de {window} avant votre rendez-vous, des frais d\'annulation tardive de {amount} peuvent être débités sur cette carte.',
    noShow: 'Si vous ne venez pas sans avoir annulé, des frais de non-présentation de {amount} peuvent être débités sur cette carte.',
    deposit: 'Votre acompte de {deposit} est déduit de ces frais : au maximum {charge} seraient débités en plus.',
    consent: 'J\'accepte ces conditions d\'annulation et j\'autorise {studio} à débiter ma carte selon ces conditions.',
  },
  es: {
    introCard: '{studio} reserva tu cita con tu tarjeta. Hoy no se cobra nada.',
    introDeposit: '{studio} guarda tu tarjeta para esta cita. Hoy solo se cobra el depósito.',
    late: 'Si cancelas con menos de {window} de antelación, se podrá cobrar en esta tarjeta un cargo por cancelación tardía de {amount}.',
    noShow: 'Si no acudes a tu cita sin haberla cancelado, se podrá cobrar en esta tarjeta un cargo por inasistencia de {amount}.',
    deposit: 'Tu depósito de {deposit} se descuenta de ese cargo, así que como máximo se cobrarían {charge} más.',
    consent: 'Acepto esta política de cancelación y autorizo a {studio} a cobrar en mi tarjeta según estas condiciones.',
  },
  pt: {
    introCard: '{studio} garante o seu horário com o seu cartão. Nada é cobrado hoje.',
    introDeposit: '{studio} guarda o seu cartão para este horário. Hoje só o sinal é cobrado.',
    late: 'Se você cancelar com menos de {window} de antecedência, poderá ser cobrada neste cartão uma taxa de cancelamento tardio de {amount}.',
    noShow: 'Se você faltar sem ter cancelado, poderá ser cobrada neste cartão uma taxa de não comparecimento de {amount}.',
    deposit: 'O seu sinal de {deposit} é descontado dessa taxa, então no máximo {charge} a mais seriam cobrados.',
    consent: 'Aceito esta política de cancelamento e autorizo {studio} a cobrar no meu cartão nestas condições.',
  },
  de: {
    introCard: '{studio} sichert deinen Termin mit deiner Karte. Heute wird nichts abgebucht.',
    introDeposit: '{studio} hinterlegt deine Karte für diesen Termin. Heute wird nur die Anzahlung abgebucht.',
    late: 'Wenn du weniger als {window} vor dem Termin absagst, kann eine Gebühr für kurzfristige Absagen von {amount} von dieser Karte abgebucht werden.',
    noShow: 'Wenn du ohne Absage nicht erscheinst, kann eine Ausfallgebühr von {amount} von dieser Karte abgebucht werden.',
    deposit: 'Deine Anzahlung von {deposit} wird angerechnet, es würden also höchstens {charge} zusätzlich abgebucht.',
    consent: 'Ich akzeptiere diese Stornobedingungen und erlaube {studio}, meine Karte zu diesen Bedingungen zu belasten.',
  },
}

function fill(template: string, values: Record<string, string>): string {
  return template.replace(/\{(\w+)\}/g, (_, k: string) => values[k] ?? '')
}

// ── Policy snapshot (stored on the booking as dispute evidence) ──────────────

export interface PolicySnapshot {
  version: 1
  fee_type: FeeType
  fee_value: number
  /** Whole fee (capped). */
  fee_amount: number
  /** What the card would be charged: fee minus the deposit paid online. */
  charge_amount: number
  deposit_amount: number
  price: number
  currency: string
  window_hours: number
  no_show_fee: boolean
  late_cancel_fee: boolean
  payment_mode: 'on_arrival' | 'deposit'
  language: FeeLang
  studio_name: string
  /** Exact policy text shown to the client. */
  policy_text: string
  /** Exact label of the consent checkbox. */
  consent_text: string
  created_at: string
}

export function buildPolicySnapshot(input: {
  settings: FeeSettings
  amounts: FeeAmounts
  price: number
  deposit: number
  currency: string
  paymentMode: 'on_arrival' | 'deposit'
  lang: FeeLang
  studioName: string
  now: Date
}): PolicySnapshot {
  const { settings, amounts, lang } = input
  const c = POLICY_COPY[lang]
  const currency = input.currency.toLowerCase()
  const studio = (input.studioName || '').trim().slice(0, 80) || 'The studio'
  const values = {
    studio,
    window: windowText(settings.windowHours, lang),
    amount: formatMoney(amounts.fee, currency, lang),
    deposit: formatMoney(input.deposit, currency, lang),
    charge: formatMoney(amounts.charge, currency, lang),
  }
  const late = lateCancelActive(settings)
  const parts = [fill(input.paymentMode === 'deposit' ? c.introDeposit : c.introCard, values)]
  if (late) parts.push(fill(c.late, values))
  if (settings.noShowFee) parts.push(fill(c.noShow, values))
  if (input.paymentMode === 'deposit' && input.deposit > 0) parts.push(fill(c.deposit, values))
  return {
    version: 1,
    fee_type: settings.feeType,
    fee_value: settings.feeValue,
    fee_amount: amounts.fee,
    charge_amount: amounts.charge,
    deposit_amount: roundMoney(input.deposit, currency),
    price: roundMoney(input.price, currency),
    currency,
    window_hours: settings.windowHours,
    no_show_fee: settings.noShowFee,
    late_cancel_fee: late,
    payment_mode: input.paymentMode,
    language: lang,
    studio_name: studio,
    policy_text: parts.join(' '),
    consent_text: fill(c.consent, values),
    created_at: input.now.toISOString(),
  }
}

/** Reads a stored snapshot back; null when it is missing or not one of ours. */
export function parseSnapshot(raw: unknown): PolicySnapshot | null {
  if (!raw || typeof raw !== 'object') return null
  const s = raw as Record<string, unknown>
  if (s.version !== 1 || typeof s.policy_text !== 'string' || typeof s.currency !== 'string') return null
  const charge = Number(s.charge_amount)
  if (!Number.isFinite(charge)) return null
  return raw as PolicySnapshot
}

/** What the public booking flow receives (no ids, no internal values). */
export function publicPolicy(s: PolicySnapshot) {
  return {
    policy_text: s.policy_text,
    consent_text: s.consent_text,
    language: s.language,
    fee_amount: s.fee_amount,
    charge_amount: s.charge_amount,
    currency: s.currency,
    window_hours: s.window_hours,
  }
}

// ── Card step copy (booking flow), in the language of the policy ─────────────

export interface CardStepCopy {
  title: string
  intro: string
  policyTitle: string
  save: string
  saving: string
  tickToContinue: string
  secured: string
  failed: string
}

const CARD_STEP: Record<FeeLang, CardStepCopy> = {
  en: {
    title: 'Hold your booking with a card',
    intro: 'Nothing is charged today.',
    policyTitle: 'Cancellation policy',
    save: 'Save card and book',
    saving: 'Saving your card…',
    tickToContinue: 'Tick the box to accept the policy.',
    secured: 'Your card is saved securely by Stripe.',
    failed: 'Your card could not be saved. Try again or use another card.',
  },
  fr: {
    title: 'Garantissez votre rendez-vous avec une carte',
    intro: 'Rien n\'est débité aujourd\'hui.',
    policyTitle: 'Conditions d\'annulation',
    save: 'Enregistrer la carte et réserver',
    saving: 'Enregistrement de la carte…',
    tickToContinue: 'Cochez la case pour accepter les conditions.',
    secured: 'Votre carte est enregistrée de façon sécurisée par Stripe.',
    failed: 'Votre carte n\'a pas pu être enregistrée. Réessayez ou utilisez une autre carte.',
  },
  es: {
    title: 'Reserva tu cita con una tarjeta',
    intro: 'Hoy no se cobra nada.',
    policyTitle: 'Política de cancelación',
    save: 'Guardar tarjeta y reservar',
    saving: 'Guardando tu tarjeta…',
    tickToContinue: 'Marca la casilla para aceptar la política.',
    secured: 'Stripe guarda tu tarjeta de forma segura.',
    failed: 'No se pudo guardar tu tarjeta. Inténtalo de nuevo o usa otra tarjeta.',
  },
  pt: {
    title: 'Garanta o seu horário com um cartão',
    intro: 'Nada é cobrado hoje.',
    policyTitle: 'Política de cancelamento',
    save: 'Salvar cartão e reservar',
    saving: 'Salvando o seu cartão…',
    tickToContinue: 'Marque a caixa para aceitar a política.',
    secured: 'O seu cartão é salvo com segurança pela Stripe.',
    failed: 'Não foi possível salvar o seu cartão. Tente de novo ou use outro cartão.',
  },
  de: {
    title: 'Sichere deinen Termin mit einer Karte',
    intro: 'Heute wird nichts abgebucht.',
    policyTitle: 'Stornobedingungen',
    save: 'Karte speichern und buchen',
    saving: 'Karte wird gespeichert…',
    tickToContinue: 'Setze das Häkchen, um die Bedingungen zu akzeptieren.',
    secured: 'Deine Karte wird sicher bei Stripe gespeichert.',
    failed: 'Deine Karte konnte nicht gespeichert werden. Versuche es noch einmal oder nutze eine andere Karte.',
  },
}

export function cardStepCopy(lang: FeeLang): CardStepCopy {
  return CARD_STEP[lang] ?? CARD_STEP.en
}

// ── Eligibility of a fee charge ──────────────────────────────────────────────

const HOUR = 3_600_000
const DAY = 24 * HOUR

export type FeeStatus = 'processing' | 'succeeded' | 'failed' | 'refunded'

export interface EligibilityInput {
  kind: FeeKind
  now: Date
  booking: {
    status: string
    start: Date | string
    cancelledAt?: Date | string | null
    cancelledBy?: string | null
  }
  guarantee: {
    paymentMethodId?: string | null
    consentAt?: Date | string | null
    policy: unknown
    feeStatus?: string | null
    feeAttempts?: number | null
  } | null
  chargingPaused?: boolean
}

export type IneligibleReason =
  | 'no_card' | 'no_consent' | 'policy_off' | 'not_started' | 'wrong_status' | 'not_cancelled_by_client'
  | 'outside_window' | 'too_old' | 'already_charged' | 'in_progress' | 'too_many_attempts'
  | 'charging_paused' | 'amount_too_small'

export type Eligibility =
  | { ok: true; amount: number; currency: string }
  | { ok: false; reason: IneligibleReason }

/** Statuses a no-show fee can be charged on: the appointment was live (not cancelled, not done). */
export const NO_SHOW_STATUSES = ['confirmed', 'paid', 'no_show']

export function feeEligibility(input: EligibilityInput): Eligibility {
  const g = input.guarantee
  if (!g || !g.paymentMethodId) return { ok: false, reason: 'no_card' }
  if (!g.consentAt) return { ok: false, reason: 'no_consent' }
  const policy = parseSnapshot(g.policy)
  if (!policy) return { ok: false, reason: 'no_card' }

  if (g.feeStatus === 'succeeded' || g.feeStatus === 'refunded') return { ok: false, reason: 'already_charged' }
  if (g.feeStatus === 'processing') return { ok: false, reason: 'in_progress' }
  if ((g.feeAttempts ?? 0) >= MAX_FEE_ATTEMPTS) return { ok: false, reason: 'too_many_attempts' }

  const now = input.now.getTime()
  const start = new Date(input.booking.start).getTime()
  if (!Number.isFinite(start)) return { ok: false, reason: 'wrong_status' }

  if (input.kind === 'no_show_fee') {
    if (!policy.no_show_fee) return { ok: false, reason: 'policy_off' }
    if (!NO_SHOW_STATUSES.includes(input.booking.status)) return { ok: false, reason: 'wrong_status' }
    if (start > now) return { ok: false, reason: 'not_started' }
  } else {
    if (!policy.late_cancel_fee) return { ok: false, reason: 'policy_off' }
    if (input.booking.status !== 'cancelled') return { ok: false, reason: 'wrong_status' }
    if (input.booking.cancelledBy !== 'client') return { ok: false, reason: 'not_cancelled_by_client' }
    const cancelled = input.booking.cancelledAt ? new Date(input.booking.cancelledAt).getTime() : NaN
    if (!Number.isFinite(cancelled)) return { ok: false, reason: 'outside_window' }
    if (start - cancelled >= policy.window_hours * HOUR) return { ok: false, reason: 'outside_window' }
  }
  if (now - start > CHARGE_WINDOW_DAYS * DAY) return { ok: false, reason: 'too_old' }
  if (input.chargingPaused) return { ok: false, reason: 'charging_paused' }

  const amount = roundMoney(Math.min(Number(policy.charge_amount), Number(policy.fee_amount), MAX_FEE_MAJOR), policy.currency)
  if (!(amount > 0) || amount < currencyMinimum(policy.currency)) return { ok: false, reason: 'amount_too_small' }
  return { ok: true, amount, currency: policy.currency }
}

/** Short English sentence for the pro (dashboard copy is English). */
export function ineligibleText(reason: IneligibleReason): string {
  switch (reason) {
    case 'no_card': return 'No card was saved for this booking.'
    case 'no_consent': return 'The client did not accept the policy for this booking.'
    case 'policy_off': return 'This fee was not part of the policy the client accepted.'
    case 'not_started': return 'You can charge a no-show fee once the appointment time has passed.'
    case 'wrong_status': return 'This booking cannot be charged in its current state.'
    case 'not_cancelled_by_client': return 'Only a cancellation by the client can be charged.'
    case 'outside_window': return 'The booking was not cancelled inside your late-cancellation window.'
    case 'too_old': return `Fees can only be charged within ${CHARGE_WINDOW_DAYS} days of the appointment.`
    case 'already_charged': return 'A fee was already charged for this booking.'
    case 'in_progress': return 'A charge is already in progress for this booking.'
    case 'too_many_attempts': return 'The card was tried too many times. Contact your client directly.'
    case 'charging_paused': return 'Fee charging is paused on your account because of recent disputes.'
    case 'amount_too_small': return 'The fee is below the minimum card payment.'
  }
}

// ── Disputes ─────────────────────────────────────────────────────────────────

export const OPEN_DISPUTE_STATUSES = ['warning_needs_response', 'warning_under_review', 'needs_response', 'under_review']

/** Open or lost: the disputes that count toward pausing fee charges. */
export function disputeCounts(status: string | null | undefined): boolean {
  return !!status && (OPEN_DISPUTE_STATUSES.includes(status) || status === 'lost')
}

export interface DisputeLike { status: string | null; disputedAt: Date | string | null }

export function disputeSummary(disputes: DisputeLike[], now: Date): { count: number; blocked: boolean } {
  const since = now.getTime() - DISPUTE_WINDOW_DAYS * DAY
  const count = disputes.filter((d) => {
    if (!disputeCounts(d.status) || !d.disputedAt) return false
    const t = new Date(d.disputedAt).getTime()
    return Number.isFinite(t) && t >= since
  }).length
  return { count, blocked: count >= DISPUTE_LIMIT }
}

const clip = (s: string, n: number) => (s.length > n ? `${s.slice(0, n - 1)}…` : s)

/**
 * Text evidence for stripe.disputes.update (written for the card issuer, so in English, with the policy
 * quoted exactly as the client saw it in her language).
 */
export function buildDisputeEvidence(input: {
  kind: FeeKind
  policy: PolicySnapshot
  clientEmail: string | null
  clientName: string | null
  appointmentStart: string
  timezone: string
  consentAt: string
  consentIp: string | null
  consentUserAgent: string | null
  cancelledAt: string | null
  cancelledViaLink: boolean
  serviceName: string
  amount: number
  bookingId: string
}): Record<string, string> {
  const p = input.policy
  const when = new Date(input.appointmentStart)
  const serviceDate = new Intl.DateTimeFormat('en-CA', { timeZone: input.timezone, year: 'numeric', month: '2-digit', day: '2-digit' }).format(when)
  const whenText = new Intl.DateTimeFormat('en-US', { timeZone: input.timezone, dateStyle: 'full', timeStyle: 'short' }).format(when)
  const money = formatMoney(input.amount, p.currency, 'en')
  const kindText = input.kind === 'no_show_fee' ? 'no-show fee' : 'late cancellation fee'

  const disclosure = [
    `At booking, the customer was shown this cancellation policy (language: ${p.language}):`,
    `"${p.policy_text}"`,
    `She ticked a required checkbox reading: "${p.consent_text}"`,
    `Consent recorded on ${input.consentAt} (UTC)${input.consentIp ? ` from IP ${input.consentIp}` : ''}.`,
    'Her card was saved for off-session use with this consent. Nothing was charged at booking for this fee.',
  ].join('\n')

  const rebuttal = input.kind === 'no_show_fee'
    ? `The customer booked ${input.serviceName} for ${whenText} and did not come, without cancelling. The ${kindText} of ${money} was charged under the policy she accepted, which caps the fee at ${formatMoney(p.fee_amount, p.currency, 'en')}.`
    : `The customer booked ${input.serviceName} for ${whenText} and cancelled on ${input.cancelledAt ?? 'an unknown date'} (UTC)${input.cancelledViaLink ? ' herself, using the private link in her confirmation email' : ''}, less than ${p.window_hours} hours before the appointment. The ${kindText} of ${money} was charged under the policy she accepted.`

  const uncategorized = [
    `Booking reference: ${input.bookingId}`,
    `Fee: ${kindText}, ${money}`,
    `Appointment: ${whenText} (${input.timezone})`,
    `Policy consent timestamp: ${input.consentAt} (UTC)`,
    input.consentIp ? `Consent IP: ${input.consentIp}` : '',
    input.consentUserAgent ? `Consent device: ${clip(input.consentUserAgent, 300)}` : '',
    'The customer received an email at the time of the charge explaining the fee, quoting the policy and the consent timestamp.',
  ].filter(Boolean).join('\n')

  const evidence: Record<string, string> = {
    service_date: serviceDate,
    product_description: clip(`${input.serviceName} appointment (${kindText})`, 1000),
    cancellation_policy_disclosure: clip(disclosure, 19000),
    cancellation_rebuttal: clip(rebuttal, 19000),
    uncategorized_text: clip(uncategorized, 19000),
  }
  if (input.clientEmail) evidence.customer_email_address = input.clientEmail
  if (input.clientName) evidence.customer_name = clip(input.clientName, 200)
  if (input.consentIp) evidence.customer_purchase_ip = input.consentIp
  return evidence
}

// ── Request helpers ──────────────────────────────────────────────────────────

/** First address of x-forwarded-for (Supabase edge sits behind a proxy), else cf-connecting-ip / x-real-ip. */
export function clientIpFrom(get: (name: string) => string | null): string | null {
  const fwd = get('x-forwarded-for')
  const first = fwd?.split(',')[0]?.trim()
  const ip = first || get('cf-connecting-ip')?.trim() || get('x-real-ip')?.trim() || ''
  return ip && ip.length <= 64 ? ip : null
}

// ── Client email at charge time ──────────────────────────────────────────────

interface EmailCopy {
  subject: string
  title: string
  intro: string
  feeLabel: Record<FeeKind, string>
  reason: Record<FeeKind, string>
  rowFee: string
  rowAmount: string
  rowAppointment: string
  rowAccepted: string
  rowStudio: string
  policyHeading: string
  contact: string
  viewPage: string
}

const EMAIL_COPY: Record<FeeLang, EmailCopy> = {
  en: {
    subject: '{studio} charged a {fee} of {amount}',
    title: 'A fee was charged to your card',
    intro: '{studio} charged this fee under the cancellation policy you accepted when you booked.',
    feeLabel: { no_show_fee: 'no-show fee', late_cancel_fee: 'late cancellation fee' },
    reason: {
      no_show_fee: 'You did not come to your appointment and it was not cancelled.',
      late_cancel_fee: 'Your appointment was cancelled less than {window} before it started.',
    },
    rowFee: 'Fee', rowAmount: 'Amount', rowAppointment: 'Appointment', rowAccepted: 'Policy accepted', rowStudio: 'Studio',
    policyHeading: 'The policy you accepted',
    contact: 'A question about this charge? Contact {studio}{email}.',
    viewPage: 'View {studio}’s page',
  },
  fr: {
    subject: '{studio} a débité des {fee} de {amount}',
    title: 'Des frais ont été débités sur votre carte',
    intro: '{studio} a débité ces frais selon les conditions d\'annulation acceptées lors de votre réservation.',
    feeLabel: { no_show_fee: 'frais de non-présentation', late_cancel_fee: 'frais d\'annulation tardive' },
    reason: {
      no_show_fee: 'Le rendez-vous n\'a pas été honoré et il n\'avait pas été annulé.',
      late_cancel_fee: 'Votre rendez-vous a été annulé moins de {window} avant son début.',
    },
    rowFee: 'Frais', rowAmount: 'Montant', rowAppointment: 'Rendez-vous', rowAccepted: 'Conditions acceptées', rowStudio: 'Studio',
    policyHeading: 'Les conditions que vous avez acceptées',
    contact: 'Une question sur ce débit ? Contactez {studio}{email}.',
    viewPage: 'Voir la page de {studio}',
  },
  es: {
    subject: '{studio} ha cobrado un {fee} de {amount}',
    title: 'Se ha cobrado un cargo en tu tarjeta',
    intro: '{studio} ha cobrado este cargo según la política de cancelación que aceptaste al reservar.',
    feeLabel: { no_show_fee: 'cargo por inasistencia', late_cancel_fee: 'cargo por cancelación tardía' },
    reason: {
      no_show_fee: 'No acudiste a tu cita y no se canceló.',
      late_cancel_fee: 'Tu cita se canceló con menos de {window} de antelación.',
    },
    rowFee: 'Cargo', rowAmount: 'Importe', rowAppointment: 'Cita', rowAccepted: 'Política aceptada', rowStudio: 'Estudio',
    policyHeading: 'La política que aceptaste',
    contact: '¿Tienes alguna pregunta sobre este cargo? Contacta con {studio}{email}.',
    viewPage: 'Ver la página de {studio}',
  },
  pt: {
    subject: '{studio} cobrou uma {fee} de {amount}',
    title: 'Uma taxa foi cobrada no seu cartão',
    intro: '{studio} cobrou esta taxa conforme a política de cancelamento que você aceitou ao reservar.',
    feeLabel: { no_show_fee: 'taxa de não comparecimento', late_cancel_fee: 'taxa de cancelamento tardio' },
    reason: {
      no_show_fee: 'Você não compareceu ao horário e ele não foi cancelado.',
      late_cancel_fee: 'O seu horário foi cancelado com menos de {window} de antecedência.',
    },
    rowFee: 'Taxa', rowAmount: 'Valor', rowAppointment: 'Horário', rowAccepted: 'Política aceita', rowStudio: 'Estúdio',
    policyHeading: 'A política que você aceitou',
    contact: 'Alguma dúvida sobre esta cobrança? Fale com {studio}{email}.',
    viewPage: 'Ver a página de {studio}',
  },
  de: {
    subject: '{studio} hat eine {fee} von {amount} abgebucht',
    title: 'Von deiner Karte wurde eine Gebühr abgebucht',
    intro: '{studio} hat diese Gebühr gemäß den Stornobedingungen abgebucht, die du bei der Buchung akzeptiert hast.',
    feeLabel: { no_show_fee: 'Ausfallgebühr', late_cancel_fee: 'Gebühr für kurzfristige Absagen' },
    reason: {
      no_show_fee: 'Du bist nicht zu deinem Termin erschienen und er wurde nicht abgesagt.',
      late_cancel_fee: 'Dein Termin wurde weniger als {window} vor Beginn abgesagt.',
    },
    rowFee: 'Gebühr', rowAmount: 'Betrag', rowAppointment: 'Termin', rowAccepted: 'Bedingungen akzeptiert', rowStudio: 'Studio',
    policyHeading: 'Die Bedingungen, die du akzeptiert hast',
    contact: 'Fragen zu dieser Abbuchung? Wende dich an {studio}{email}.',
    viewPage: 'Seite von {studio} ansehen',
  },
}

const CONTACT_JOIN: Record<FeeLang, string> = { en: ' at ', fr: ' à ', es: ' en ', pt: ' em ', de: ' unter ' }

export function formatInstant(iso: string, timezone: string, lang: FeeLang): string {
  try {
    return new Intl.DateTimeFormat(LOCALE_TAG[lang], { timeZone: timezone, dateStyle: 'long', timeStyle: 'short', timeZoneName: 'short' } as Intl.DateTimeFormatOptions).format(new Date(iso))
  } catch {
    return new Date(iso).toISOString()
  }
}

export function buildFeeChargedEmail(input: {
  kind: FeeKind
  policy: PolicySnapshot
  amount: number
  appointmentStart: string
  consentAt: string
  timezone: string
  studioName: string
  studioEmail: string | null
  studioSlug: string | null
  siteUrl?: string
}): { subject: string; html: string } {
  const lang = normalizeLang(input.policy.language)
  const c = EMAIL_COPY[lang]
  const studio = (input.studioName || input.policy.studio_name || 'Your studio').trim()
  const amount = formatMoney(input.amount, input.policy.currency, lang)
  const fee = c.feeLabel[input.kind]
  const window = windowText(input.policy.window_hours, lang)
  const reason = fill(c.reason[input.kind], { window })
  const feeCap = fee.charAt(0).toUpperCase() + fee.slice(1)
  const site = input.siteUrl ?? 'https://getnelsy.com'

  const rows =
    row(esc(c.rowFee), esc(feeCap)) +
    row(esc(c.rowAmount), esc(amount)) +
    row(esc(c.rowAppointment), esc(formatInstant(input.appointmentStart, input.timezone, lang))) +
    row(esc(c.rowAccepted), esc(formatInstant(input.consentAt, input.timezone, lang))) +
    row(esc(c.rowStudio), esc(studio), true)

  const emailPart = input.studioEmail ? `${CONTACT_JOIN[lang]}<a href="mailto:${esc(input.studioEmail)}" style="color:#F52B8C">${esc(input.studioEmail)}</a>` : ''
  const footer =
    `<p style="color:#374151;margin:0 0 16px">${esc(reason)}</p>` +
    `<div style="border:1px solid #e5e7eb;border-radius:12px;padding:16px;margin-bottom:20px">` +
    `<p style="font-weight:600;color:#111827;margin:0 0 8px">${esc(c.policyHeading)}</p>` +
    `<p style="color:#4b5563;margin:0;font-size:14px;line-height:1.5">${esc(input.policy.policy_text)}</p></div>` +
    `<p style="color:#374151;margin:0 0 16px">${fill(esc(c.contact), { studio: esc(studio), email: emailPart })}</p>` +
    (input.studioSlug
      ? `<div style="text-align:center"><a href="${site}/${encodeURIComponent(input.studioSlug)}" style="color:#F52B8C;font-weight:600">${esc(fill(c.viewPage, { studio }))}</a></div>`
      : '')

  return {
    subject: fill(c.subject, { studio, fee, amount }),
    html: layout(esc(c.title), esc(fill(c.intro, { studio })), rows, footer),
  }
}
