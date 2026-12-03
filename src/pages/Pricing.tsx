import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  BellRing, BookOpen, CalendarCheck, Check, ChevronDown, ChevronRight, CreditCard, Handshake,
  MessageCircle, Percent, ShieldCheck, Smartphone, Sparkles, Video, WalletCards, X,
} from 'lucide-react';
import type { LucideIcon } from 'lucide-react';
import type { ReactNode } from 'react';
import SEOMeta from '@/components/SEOMeta';
import SiteNav from '@/components/layout/SiteNav';
import SiteFooter from '@/components/layout/SiteFooter';
import { PLANS, TRIAL_DAYS, planKey } from '@/lib/plans';
import type { BillingInterval } from '@/lib/plans';
import { SITE_COPY } from '@/i18n/site';
import { localizePath, useLocale } from '@/i18n/locales';
import { track, trackSeoCTAClicked } from '@/lib/analytics';

// Same design language as the landing page and the affiliate page (src/pages/Affiliates.tsx).
const PINK = '#F52B8C';
const INK = '#1A1A1A';
const PINK_TINT = '#FDE8F3';
const COLUMN_TINT = '#FFF5FA';
const WRAP = 'max-w-[1240px] mx-auto px-5 sm:px-8 lg:px-12';
const H2 = 'font-bold tracking-tight leading-[1.08] text-[32px] sm:text-[40px] lg:text-[52px]';
const H2_STYLE = { color: INK, letterSpacing: '-0.03em' } as const;
const BTN = 'inline-flex items-center justify-center gap-3 rounded-full font-bold transition hover:opacity-90 active:scale-[0.98]';
const LINK = 'underline underline-offset-4 decoration-gray-300 hover:text-[#F52B8C] hover:decoration-[#F52B8C] transition-colors';
const PAGE_BG = 'radial-gradient(ellipse 110% 85% at 50% 60%, #FFCBD9 0%, #FFD8E4 18%, #FFE5EE 36%, #FFF0F6 55%, #FFF7FA 74%, #FFFBFD 100%)';

// Every price on this page comes from PLANS: change it there, not here.
const PLAN = PLANS.independent;
const COPY = SITE_COPY.en.plans;
const money = COPY.money;
const SAVE_PERCENT = Math.floor(((PLAN.monthly - PLAN.yearly) / PLAN.monthly) * 100);
const SAVE_PER_YEAR = PLAN.monthly * 12 - PLAN.yearlyTotal;

/** Icon and group for each highlight of the plan (matched on the text, like PlanPicker). */
const FEATURE_META: { match: keyof typeof COPY.features; icon: LucideIcon; group: string }[] = [
  { match: 'your booking page', icon: Smartphone, group: 'Get booked and paid' },
  { match: 'online payments', icon: CreditCard, group: 'Get booked and paid' },
  { match: 'email reminder', icon: BellRing, group: 'Get booked and paid' },
  { match: 'digital products', icon: BookOpen, group: 'Sell more than your time' },
  { match: 'online video', icon: Video, group: 'Sell more than your time' },
  { match: 'shop my kit', icon: Handshake, group: 'Sell more than your time' },
  { match: '0% nelsy', icon: Percent, group: 'Fees' },
];

interface PlanFeature { key: string; icon: LucideIcon; title: string; detail: string; group: string }

// Built from the plan's highlights, so a highlight added in plans.ts shows up here on its own.
const FEATURES: PlanFeature[] = PLAN.highlights.map((h) => {
  const meta = FEATURE_META.find((m) => h.toLowerCase().includes(m.match));
  const words = meta ? COPY.features[meta.match] : undefined;
  return { key: h, icon: meta?.icon ?? Check, title: words?.title ?? h, detail: words?.detail ?? '', group: meta?.group ?? 'Also included' };
});
const FEATURE_GROUPS = [...new Set(FEATURES.map((f) => f.group))].map((name) => ({ name, items: FEATURES.filter((f) => f.group === name) }));

// Live feature pages, linked from the pricing page for internal linking.
const PLAN_FEATURES = [
  {
    title: 'Book & Get Paid',
    items: [
      { label: 'Online bookings', route: '/features/bookings' },
      { label: 'Deposits', route: '/features/deposits' },
      { label: 'Online payments', route: '/features/payments' },
      { label: 'Booking policies & cancellation', route: null },
    ],
  },
  {
    title: 'Grow',
    items: [
      { label: 'Link in bio', route: '/features/link-in-bio' },
      { label: 'Instagram AutoDM', route: '/features/instagram-autodm' },
      { label: 'Audience capture', route: '/features/audience-capture' },
      { label: 'Email & newsletters', route: '/features/email-newsletters' },
    ],
  },
  {
    title: 'Run Your Business',
    items: [
      { label: 'Client CRM', route: '/features/crm' },
      { label: 'Analytics dashboard', route: '/features/analytics' },
    ],
  },
];

const VALUE_PROPS: { icon: LucideIcon; heading: string; desc: string }[] = [
  { icon: Smartphone, heading: 'Turn followers into booked clients', desc: 'One link, one booking page, zero friction.' },
  { icon: ShieldCheck, heading: 'Reduce no-shows', desc: 'Deposits and booking policies protect your time.' },
  { icon: MessageCircle, heading: 'Spend less time in DMs', desc: 'Clients book, pay, and manage appointments themselves.' },
  { icon: Sparkles, heading: 'Build a business that looks like you', desc: 'Your booking page, your brand.' },
];

const COMPARISON_ROWS = [
  { without: 'Bookings through DMs', with: 'Clients book themselves, 24/7' },
  { without: 'Manually chasing deposits', with: 'Deposits collected at booking' },
  { without: 'Sending prices in every DM', with: 'Services and pricing on your page' },
  { without: 'Scattered tools', with: 'One page for your whole business' },
];

const REASSURANCE: { icon: LucideIcon; title: string; text: string }[] = [
  { icon: CalendarCheck, title: `${TRIAL_DAYS} days free`, text: 'Full access, and your page goes live right away.' },
  { icon: WalletCards, title: 'No card to start', text: 'Add a card before the trial ends to keep your page live.' },
  { icon: ShieldCheck, title: 'Cancel anytime', text: 'From your dashboard. Your page stays active until the end of your billing period.' },
  { icon: Percent, title: '0% Nelsy commission', text: 'Standard payment processing fees apply.' },
];

const FAQ_ITEMS = [
  {
    q: 'How does the 14-day free trial work?',
    a: 'When you sign up for Independent, you get 14 days of full access at no cost and your page goes live right away. No card is needed to start. Add a card before the trial ends to keep your page live.',
  },
  {
    q: 'Do I need a credit card to start?',
    a: 'No. You start your 14-day free trial without a card and your booking page is live from day one. We remind you 3 days before the trial ends so you can add a card.',
  },
  {
    q: 'Does Nelsy charge booking commission?',
    a: 'No. Nelsy does not take a percentage of bookings made through your page. You keep what you earn. Standard payment processing fees apply to online payments.',
  },
  {
    q: 'Are there payment processing fees?',
    a: 'Nelsy charges 0% commission. Standard payment processing fees (e.g. Stripe) apply when clients pay online. These are charged by the payment processor, not Nelsy.',
  },
  {
    q: 'Can I cancel anytime?',
    a: 'Yes. You can cancel your subscription at any time from your dashboard. Your page stays active until the end of your billing period.',
  },
  {
    q: 'What happens when my trial ends?',
    a: 'If you added a card, your subscription starts and your card is charged. If you did not, your page simply pauses and nothing is charged. Add a card anytime to reactivate it.',
  },
  {
    q: 'Is Nelsy only for nail techs?',
    a: 'No. Nelsy is built for all beauty professionals, including nail techs, lash techs, brow artists, hair stylists, makeup artists, estheticians, and more.',
  },
  {
    q: 'Can I change my services and booking page?',
    a: 'Yes. You can update your services, pricing, photos, and booking page settings at any time from your dashboard.',
  },
];

function Eyebrow({ children }: { children: ReactNode }) {
  return (
    <p className="inline-flex items-center gap-2 text-[13px] font-bold uppercase tracking-[0.14em]" style={{ color: INK }}>
      <span aria-hidden="true" style={{ color: PINK }}>[</span>
      {children}
      <span aria-hidden="true" style={{ color: PINK }}>]</span>
    </p>
  );
}

function billingLine(interval: BillingInterval) {
  return interval === 'yearly'
    ? `per month, billed yearly (${money(PLAN.yearlyTotal)})`
    : 'per month, billed monthly';
}

function BillingToggle({ interval, onChange }: { interval: BillingInterval; onChange: (b: BillingInterval) => void }) {
  return (
    <div className="inline-flex max-w-full rounded-full border border-white bg-white/70 p-[5px] shadow-[0_8px_24px_-16px_rgba(26,26,26,0.35)] backdrop-blur" role="radiogroup" aria-label={COPY.billingAria}>
      {(['monthly', 'yearly'] as const).map((b) => {
        const on = interval === b;
        return (
          <button
            key={b}
            type="button"
            role="radio"
            aria-checked={on}
            onClick={() => onChange(b)}
            className={`inline-flex h-11 min-w-[124px] items-center justify-center gap-2 rounded-full px-5 text-[15px] transition ${on ? 'font-bold text-white' : 'font-medium text-gray-600 hover:text-gray-900'}`}
            style={on ? { background: INK } : undefined}
          >
            {b === 'monthly' ? COPY.monthly : COPY.yearly}
            {b === 'yearly' && SAVE_PERCENT > 0 && (
              <span
                className="rounded-full px-2 py-0.5 text-[12px] font-bold leading-4 tabular-nums"
                style={on ? { background: PINK, color: '#FFFFFF' } : { background: PINK_TINT, color: '#C2186F' }}
              >
                -{SAVE_PERCENT}%
              </span>
            )}
          </button>
        );
      })}
    </div>
  );
}

function TrialButton({ onClick, className = '' }: { onClick: () => void; className?: string }) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={`${BTN} pl-6 pr-2 text-white ${className}`}
      style={{ background: PINK, boxShadow: '0 12px 32px -8px rgba(245,43,140,0.6)' }}
    >
      {COPY.startTrial}
      <span className="inline-flex h-9 w-9 items-center justify-center rounded-full bg-white/25" aria-hidden="true">
        <ChevronRight className="h-5 w-5" />
      </span>
    </button>
  );
}

export default function Pricing() {
  const navigate = useNavigate();
  const locale = useLocale();
  const [interval, setBilling] = useState<BillingInterval>('monthly');
  const price = interval === 'yearly' ? PLAN.yearly : PLAN.monthly;

  // Same handler as the plan picker this page used before: analytics, then onboarding with the plan key.
  const startTrial = () => {
    const key = planKey(PLAN.tier, interval);
    track('pricing_cta_clicked', { plan: key, action: 'start_trial' });
    trackSeoCTAClicked('/pricing', 'inline', 'Start my free trial');
    navigate(localizePath(`/onboarding?plan=${key}`, locale));
  };

  const jsonLd = [
    {
      '@context': 'https://schema.org',
      '@type': 'WebPage',
      name: 'Nelsy pricing',
      description:
        'One Nelsy plan for nail techs: bookings, deposits, online payments and email reminders, free for 14 days with no card needed.',
      url: 'https://getnelsy.com/pricing',
    },
    {
      '@context': 'https://schema.org',
      '@type': 'FAQPage',
      mainEntity: FAQ_ITEMS.map(f => ({
        '@type': 'Question',
        name: f.q,
        acceptedAnswer: { '@type': 'Answer', text: f.a },
      })),
    },
  ];

  return (
    <div className="font-sans min-h-screen antialiased" style={{ background: '#FFF0F6' }}>
      <SEOMeta
        title="Pricing: $29.99/month, 0% Booking Commission"
        description="Nelsy pricing: one plan at $29.99/month ($25 billed yearly). Free for 14 days, no card needed, 0% Nelsy commission on your bookings."
        canonical="/pricing"
        jsonLd={jsonLd}
      />
      <SiteNav />

      <main>
        {/* 1. Hero: label, headline, billing toggle, then the plan card and the reassurance strip */}
        <section className="relative overflow-hidden" style={{ background: PAGE_BG }}>
          <div className={`${WRAP} pt-28 lg:pt-36 pb-16 lg:pb-24`}>
            <div className="text-center">
              <Eyebrow>Pricing</Eyebrow>
              <h1
                className="mx-auto mt-5 max-w-[820px] font-bold leading-[1.05] text-[38px] sm:text-[52px] lg:text-[68px] [text-wrap:balance]"
                style={{ color: INK, letterSpacing: '-0.035em' }}
              >
                Simple pricing for beauty professionals.
              </h1>
              <p className="mx-auto mt-5 max-w-[560px] text-[16px] lg:text-lg leading-relaxed text-gray-600">
                One plan with everything you need to get booked and paid. Free for {TRIAL_DAYS} days, no card needed.
              </p>
              <div className="mt-8 lg:mt-11">
                <BillingToggle interval={interval} onChange={setBilling} />
              </div>
            </div>

            {/* Plan card: offer on the left, what the plan includes on the right */}
            <div
              className="mx-auto mt-8 lg:mt-10 grid max-w-[980px] gap-7 lg:gap-0 rounded-[28px] border-2 bg-white p-6 sm:p-8 lg:grid-cols-[minmax(0,360px)_minmax(0,1fr)] shadow-[0_30px_70px_-40px_rgba(245,43,140,0.55)]"
              style={{ borderColor: PINK }}
            >
              <div className="lg:pr-10">
                <div className="flex flex-wrap items-center gap-2.5">
                  <h2 className="text-[20px] font-bold leading-6" style={{ color: INK }}>{PLAN.name}</h2>
                  <span className="rounded-full px-2.5 py-1 text-[12px] font-bold leading-4" style={{ background: PINK_TINT, color: '#C2186F' }}>
                    {COPY.daysFree(TRIAL_DAYS)}
                  </span>
                </div>
                <p className="mt-1.5 text-[15px] leading-snug text-gray-600">{PLAN.tagline}</p>

                <div className="mt-7 flex flex-wrap items-center gap-x-3 gap-y-2">
                  <p className="text-[52px] font-bold leading-none tabular-nums" style={{ color: INK, letterSpacing: '-0.04em' }} data-testid="plan-price">
                    {money(price)}
                  </p>
                  {interval === 'yearly' && SAVE_PERCENT > 0 && (
                    <span className="rounded-full px-2.5 py-1 text-[13px] font-bold leading-4 text-white tabular-nums" style={{ background: PINK }}>
                      Save {SAVE_PERCENT}%
                    </span>
                  )}
                </div>
                <p className="mt-2 text-[15px] text-gray-600" data-testid="plan-billing">{billingLine(interval)}</p>
                <p className="mt-0.5 min-h-[20px] text-[14px] text-gray-500">
                  {interval === 'yearly'
                    ? `${money(SAVE_PER_YEAR)} less per year than paying monthly.`
                    : `Or ${money(PLAN.yearly)} per month when billed yearly.`}
                </p>

                <TrialButton onClick={startTrial} className="mt-7 h-14 w-full text-[17px]" />
                <p className="mt-4 text-center text-[14px] text-gray-600">
                  {COPY.dueToday} <strong style={{ color: INK }}>{money(0)}</strong> · {COPY.afterTrial(TRIAL_DAYS)}
                </p>
              </div>

              <div className="border-t border-dashed border-gray-200 pt-6 lg:border-t-0 lg:border-l lg:pt-0 lg:pl-10">
                <p className="text-[14px] font-medium text-gray-500">Included in your plan</p>
                <ul className="mt-3">
                  {FEATURES.map((f) => (
                    <li key={f.key} className="flex min-h-[44px] items-center gap-3 py-1.5">
                      <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full" style={{ background: PINK_TINT }} aria-hidden="true">
                        <f.icon className="h-4 w-4" style={{ color: PINK }} strokeWidth={2} />
                      </span>
                      <span className="min-w-0 flex-1 text-[16px] font-semibold leading-snug" style={{ color: INK }}>{f.title}</span>
                      <Check className="h-4 w-4 shrink-0" style={{ color: PINK }} strokeWidth={3} aria-hidden="true" />
                    </li>
                  ))}
                </ul>
              </div>
            </div>

            {/* Reassurance strip */}
            <ul className="mx-auto mt-5 grid max-w-[980px] grid-cols-2 gap-3 lg:grid-cols-4 lg:gap-5">
              {REASSURANCE.map((r) => (
                <li key={r.title} className="rounded-[20px] border border-white bg-white/70 p-4 lg:p-5 backdrop-blur">
                  <r.icon className="h-5 w-5" style={{ color: PINK }} aria-hidden="true" />
                  <p className="mt-2.5 text-[15px] font-bold leading-snug" style={{ color: INK }}>{r.title}</p>
                  <p className="mt-1 text-[13px] leading-snug text-gray-600">{r.text}</p>
                </li>
              ))}
            </ul>
            <p className="mt-5 text-center text-[12px] text-gray-500">{COPY.fineprint}</p>
          </div>
        </section>

        {/* White sheet laid over the pink page */}
        <div className="relative -mt-6 mx-1.5 sm:mx-2 rounded-[32px] lg:rounded-[40px] bg-white">

          {/* 2. Everything included: plays the role of a plan comparison table, with one plan */}
          <section className="pt-16 lg:pt-24 pb-14 lg:pb-20">
            <div className={WRAP}>
              <div className="text-center">
                <Eyebrow>Everything included</Eyebrow>
                <h2 className={`${H2} mt-4`} style={H2_STYLE}>One plan, nothing locked</h2>
                <p className="mx-auto mt-4 max-w-[500px] text-[16px] lg:text-[17px] leading-relaxed text-gray-600">
                  Every feature below is part of {PLAN.name}, during your free trial and after.
                </p>
              </div>

              <div className="mx-auto mt-10 lg:mt-14 max-w-[980px]">
                {/* Table head: the plan column */}
                <div className="grid border-b border-gray-200 md:grid-cols-[minmax(0,1fr)_300px]">
                  <div className="hidden md:block" />
                  <div className="rounded-t-[20px] px-5 pt-5 pb-5" style={{ background: COLUMN_TINT }}>
                    <p className="text-[18px] font-bold" style={{ color: INK }}>{PLAN.name}</p>
                    <p className="mt-0.5 text-[14px] text-gray-600">{money(price)} {billingLine(interval)}</p>
                    <TrialButton onClick={startTrial} className="mt-4 h-12 w-full text-[15px]" />
                  </div>
                </div>

                {FEATURE_GROUPS.map((g) => (
                  <div key={g.name}>
                    <div className="grid grid-cols-[minmax(0,1fr)_56px] md:grid-cols-[minmax(0,1fr)_300px]">
                      <h3 className="pt-9 pb-4 text-[20px] font-semibold" style={{ color: INK }}>{g.name}</h3>
                      <div style={{ background: COLUMN_TINT }} aria-hidden="true" />
                    </div>
                    <ul>
                      {g.items.map((f) => (
                        <li key={f.key} className="grid grid-cols-[minmax(0,1fr)_56px] border-t border-gray-100 last:border-b md:grid-cols-[minmax(0,1fr)_300px]">
                          <div className="py-4 pr-4">
                            <p className="text-[15px] font-semibold leading-snug" style={{ color: INK }}>{f.title}</p>
                            {f.detail && <p className="mt-0.5 text-[14px] leading-snug text-gray-600">{f.detail}</p>}
                          </div>
                          <div className="flex items-center justify-center" style={{ background: COLUMN_TINT }}>
                            <Check className="h-5 w-5" style={{ color: INK }} strokeWidth={2.25} aria-hidden="true" />
                            <span className="sr-only">Included</span>
                          </div>
                        </li>
                      ))}
                    </ul>
                  </div>
                ))}
                <div className="grid grid-cols-[minmax(0,1fr)_56px] md:grid-cols-[minmax(0,1fr)_300px]" aria-hidden="true">
                  <div />
                  <div className="h-5 rounded-b-[20px]" style={{ background: COLUMN_TINT }} />
                </div>

                {/* Commission note */}
                <div className="mt-10 rounded-[28px] p-6 sm:p-8 text-center" style={{ background: COLUMN_TINT, border: `1.5px solid ${PINK}30` }}>
                  <p className="text-[24px] sm:text-[28px] font-bold tracking-tight" style={{ color: INK }}>0% Nelsy booking commission</p>
                  <p className="mx-auto mt-3 max-w-xl text-[15px] leading-relaxed text-gray-600">
                    Nelsy does not take a percentage of the{' '}
                    <Link to="/features/bookings" className={LINK}>bookings</Link>{' '}
                    your clients make through your page. Standard payment processing fees apply to{' '}
                    <Link to="/features/payments" className={LINK}>online payments</Link>.
                  </p>
                </div>
              </div>
            </div>
          </section>

          {/* 3. Without Nelsy vs. with Nelsy */}
          <section className="py-14 lg:py-20">
            <div className={WRAP}>
              <div className="text-center">
                <Eyebrow>Compare</Eyebrow>
                <h2 className={`${H2} mt-4`} style={H2_STYLE}>Without Nelsy vs. With Nelsy</h2>
              </div>
              <div className="mx-auto mt-10 lg:mt-14 max-w-[980px] overflow-hidden rounded-[28px] border border-gray-200">
                <div className="grid grid-cols-2">
                  <p className="bg-gray-50 px-4 py-4 sm:px-6 text-[12px] font-bold uppercase tracking-[0.14em] text-gray-500">Without Nelsy</p>
                  <p className="px-4 py-4 sm:px-6 text-[12px] font-bold uppercase tracking-[0.14em]" style={{ background: COLUMN_TINT, color: PINK }}>With Nelsy</p>
                </div>
                {COMPARISON_ROWS.map((row) => (
                  <div key={row.without} className="grid grid-cols-2 border-t border-gray-200">
                    <p className="flex items-start gap-2 bg-gray-50 px-4 py-4 sm:px-6 text-[14px] sm:text-[15px] leading-snug text-gray-500">
                      <X className="mt-0.5 h-4 w-4 shrink-0 text-gray-300" aria-hidden="true" />
                      {row.without}
                    </p>
                    <p className="flex items-start gap-2 px-4 py-4 sm:px-6 text-[14px] sm:text-[15px] font-medium leading-snug" style={{ background: COLUMN_TINT, color: INK }}>
                      <Check className="mt-0.5 h-4 w-4 shrink-0" style={{ color: PINK }} strokeWidth={2.5} aria-hidden="true" />
                      {row.with}
                    </p>
                  </div>
                ))}
              </div>
            </div>
          </section>

          {/* 4. Why Nelsy, then the feature pages (internal links) */}
          <section className="py-14 lg:py-20">
            <div className={WRAP}>
              <div className="text-center">
                <Eyebrow>Why Nelsy</Eyebrow>
                <h2 className={`${H2} mx-auto mt-4 max-w-[760px]`} style={H2_STYLE}>Why beauty professionals use Nelsy</h2>
                <p className="mx-auto mt-4 max-w-[440px] text-[16px] lg:text-[17px] leading-relaxed text-gray-600">Built for the way you actually work.</p>
              </div>
              <ul className="mt-10 lg:mt-14 grid gap-4 sm:grid-cols-2 lg:grid-cols-4 lg:gap-5">
                {VALUE_PROPS.map((vp) => (
                  <li key={vp.heading} className="rounded-[28px] border border-gray-100 bg-white p-6 shadow-[0_18px_40px_-28px_rgba(26,26,26,0.35)]">
                    <span className="flex h-11 w-11 items-center justify-center rounded-full" style={{ background: PINK_TINT }} aria-hidden="true">
                      <vp.icon className="h-5 w-5" style={{ color: PINK }} />
                    </span>
                    <h3 className="mt-5 text-[17px] font-bold leading-snug" style={{ color: INK }}>{vp.heading}</h3>
                    <p className="mt-2 text-[15px] leading-relaxed text-gray-600">{vp.desc}</p>
                  </li>
                ))}
              </ul>

              <div className="mt-8 lg:mt-10 rounded-[28px] p-6 sm:p-8 lg:p-10" style={{ background: '#F7F3F5' }}>
                <div className="grid gap-8 lg:grid-cols-[minmax(0,300px)_minmax(0,1fr)] lg:gap-12">
                  <div>
                    <h2 className="text-[24px] sm:text-[28px] font-bold tracking-tight leading-tight" style={{ color: INK }}>Explore the features</h2>
                    <p className="mt-2 text-[15px] text-gray-600">See how each part of Nelsy works.</p>
                  </div>
                  <div className="grid gap-8 sm:grid-cols-3">
                    {PLAN_FEATURES.map((group) => (
                      <div key={group.title}>
                        <p className="text-[12px] font-bold uppercase tracking-[0.14em] text-gray-500">{group.title}</p>
                        <ul className="mt-3 space-y-1">
                          {group.items.map((f) => (
                            <li key={f.label} className="text-[15px] text-gray-700">
                              {f.route
                                ? <Link to={f.route} className={`inline-block py-1.5 ${LINK}`}>{f.label}</Link>
                                : <span className="inline-block py-1.5">{f.label}</span>}
                            </li>
                          ))}
                        </ul>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          </section>

          {/* 5. FAQ */}
          <section className="pt-14 lg:pt-20 pb-20 lg:pb-28">
            <div className={`${WRAP} grid lg:grid-cols-[minmax(0,1fr)_minmax(0,582px)] gap-8 lg:gap-24`}>
              <div className="lg:sticky lg:top-28 lg:self-start">
                <Eyebrow>F.A.Q</Eyebrow>
                <h2 className={`${H2} mt-4 max-w-[480px]`} style={H2_STYLE}>Frequently asked questions</h2>
                <p className="mt-4 text-[16px] leading-relaxed text-gray-600">
                  Everything you need to know. Can't find your answer? Write to us at{' '}
                  <a href="mailto:hello@getnelsy.com" className="inline-block py-1 underline underline-offset-4 hover:text-gray-900">hello@getnelsy.com</a>
                </p>
              </div>
              <div className="divide-y divide-gray-200 border-y border-gray-200">
                {FAQ_ITEMS.map((f) => (
                  <details key={f.q} className="group">
                    <summary
                      className="flex min-h-[64px] cursor-pointer list-none items-center justify-between gap-4 py-4 text-[16px] lg:text-[17px] font-semibold [&::-webkit-details-marker]:hidden"
                      style={{ color: INK }}
                    >
                      {f.q}
                      <ChevronDown className="h-5 w-5 flex-shrink-0 transition-transform group-open:rotate-180" aria-hidden="true" />
                    </summary>
                    <p className="pb-5 pr-8 text-[15px] leading-relaxed text-gray-600">{f.a}</p>
                  </details>
                ))}
              </div>
            </div>
          </section>
        </div>

        {/* 6. Final CTA band */}
        <section className="relative overflow-hidden text-center" style={{ background: 'radial-gradient(ellipse 90% 70% at 50% 75%, #FFCBD9 0%, #FFD8E4 22%, #FFE5EE 45%, #FFF0F6 100%)' }}>
          <div className={`${WRAP} py-20 lg:py-28`}>
            <h2 className="mx-auto max-w-[760px] font-bold leading-[1.05] text-[34px] sm:text-[48px] lg:text-[60px] [text-wrap:balance]" style={{ color: INK, letterSpacing: '-0.035em' }}>
              Your next client could already be following you.
            </h2>
            <p className="mx-auto mt-5 max-w-[480px] text-[16px] lg:text-lg leading-relaxed text-gray-600">
              Turn your bio into your{' '}
              <Link to="/features/link-in-bio" className={LINK}>link in bio</Link>{' '}
              booking page.
            </p>
            <div className="mt-8">
              <Link
                to="/onboarding"
                className={`${BTN} h-14 w-full sm:w-auto pl-6 pr-2 text-[17px] text-white`}
                style={{ background: PINK, boxShadow: '0 12px 32px -8px rgba(245,43,140,0.6)' }}
              >
                Start your {TRIAL_DAYS}-day free trial
                <span className="inline-flex h-10 w-10 items-center justify-center rounded-full bg-white/25" aria-hidden="true">
                  <ChevronRight className="h-5 w-5" />
                </span>
              </Link>
            </div>
            <p className="mt-4 text-[14px] text-gray-600">
              {money(0)} today · Cancel anytime · 0% Nelsy booking commission
            </p>
            <p className="mt-3 text-[14px] text-gray-600">
              Used by{' '}
              <Link to="/use-cases/nail-techs" className={LINK}>nail techs</Link>,{' '}
              <Link to="/use-cases/lash-techs" className={LINK}>lash techs</Link>,
              and beauty professionals of all kinds.
            </p>
          </div>
        </section>
      </main>

      <SiteFooter />
    </div>
  );
}
