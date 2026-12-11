import { useEffect } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import SEOMeta from '@/components/SEOMeta';
import Breadcrumb from '@/components/Breadcrumb';
import TableOfContents from '@/components/TableOfContents';
import ShortAnswer from '@/components/seo/ShortAnswer';
import ProductShots from '@/components/seo/ProductShots';
import SeoCTA from '@/components/SeoCTA';
import SiteNav from '@/components/layout/SiteNav';
import SiteFooter from '@/components/layout/SiteFooter';

const PINK = '#F52B8C';

const fadeUp = (delay = 0) => ({
  initial: { opacity: 0, y: 16 },
  whileInView: { opacity: 1, y: 0 },
  viewport: { once: true },
  transition: { duration: 0.45, delay },
} as const);

// One list for the page and for the structured data, so the two can never disagree.
// Prices: official pricing pages. Nelsy, Fresha, Booksy, GlossGenius checked 23 November 2026;
// Square Appointments, Acuity Scheduling, StyleSeat, Vagaro checked 1 December 2026 (see OTHER_APPS).
const FAQ: { q: string; a: string }[] = [
  {
    q: 'What is the best booking app for nail techs?',
    a: 'It depends on where your clients come from. If they find you on Instagram or TikTok, a direct booking page you put in your bio fits best: Nelsy is built for that, and GlossGenius and StyleSeat also serve independent beauty pros. If you need new clients to discover you, a marketplace such as Fresha or Booksy helps. If you only need a calendar, Acuity Scheduling and Square Appointments are general tools that work for any service business.',
  },
  {
    q: 'How much do nail tech booking apps cost?',
    a: 'On their official pricing pages: Nelsy costs $29.99/month or $25/month billed yearly with 0% commission; Fresha starts at €14.95/month plus a one-time fee on new marketplace clients; Booksy is $29.99/month in the US (£40 in the UK) plus 30% of a Boost client\'s first visit; GlossGenius starts at $24/month billed annually (all four checked 23 November 2026). Checked 1 December 2026: Acuity Scheduling is $20/month, or $16/month billed annually, for one calendar; StyleSeat is $19/month after its free trial, plus growth fees on the revenue it generates for you; Square Appointments has a $0 plan and a Plus plan at $49/month per location; Vagaro lists £30/month for one bookable calendar on its UK page. Card processing fees apply on all of them.',
  },
  {
    q: 'Which booking apps are free for nail techs?',
    a: 'Of the eight compared here, Square Appointments is the only one with a $0 plan (checked 1 December 2026). You still pay card fees on each payment: 2.6% + 15 cents in person and 3.3% + 30 cents online on that plan. The others are paid with a free trial: 7 days on Fresha and Acuity Scheduling, 14 days on Nelsy without a card, 30 days on Vagaro and on Square\'s paid plans.',
  },
  {
    q: 'Do nail tech booking apps charge commission?',
    a: 'Some do, on new clients they bring you. Nelsy charges 0% commission and has no marketplace. Booksy takes 30% of a new client\'s first visit when the client comes through Boost. Fresha charges a one-time fee on new marketplace clients. StyleSeat charges growth fees on the revenue it generates for you. Vagaro states that it takes $0 from online bookings and marketplace revenue. Always check the current terms on each provider\'s own site.',
  },
  {
    q: 'Can I take deposits with these booking apps?',
    a: 'Yes on all eight, in different ways. Nelsy, Fresha, Booksy and GlossGenius collect a deposit in the booking flow. Acuity Scheduling takes payments and deposits through Stripe, Square, PayPal or Venmo on every plan. StyleSeat includes deposits and no-show protection in its $19 plan. Square Appointments lists appointment deposits and prepayments among its features.',
  },
  {
    q: 'Do I need a booking app with a marketplace?',
    a: 'Only if marketplace discovery matters for your growth. If you already have a social media audience, a direct booking tool is more valuable, and avoids having clients associate your brand with another platform.',
  },
  {
    q: 'Does the booking app show on my clients\' side?',
    a: 'It depends on the platform. With a marketplace tool like Fresha or Booksy, clients are booking on that platform\'s website or app. With a direct-booking tool like Nelsy or GlossGenius, clients see your branded page and may not see the underlying tool at all.',
  },
  {
    q: 'Can I switch booking apps later?',
    a: 'Yes, though the transition involves moving your client list, re-uploading services and updating your booking links wherever you\'ve shared them. It\'s easier to choose the right tool at the start, but switching is manageable. Export your client data before you close your account anywhere.',
  },
  {
    q: 'How do I test a booking app before committing?',
    a: 'Use the free trial as a client would. Book yourself a test appointment on your phone from a link, take a test deposit and check you can refund it, then cancel inside and outside your notice window to see what happens to the deposit. Run the monthly cost formula on this page with your own numbers, and check you can export your client list.',
  },
  {
    q: 'Do I need scheduling software, or can I take bookings by DM?',
    a: 'You can start with DMs. They do not collect deposits, they keep no client history, they can be forgotten or double-booked, and they need you to reply at all hours. Scheduling software confirms the booking, takes the deposit and stores client notes without you typing a reply.',
  },
];

// Four more apps nail techs compare. Every figure is quoted from the vendor's own page, checked 1 December 2026.
const OTHER_APPS: { id: string; name: string; price: string; trial: string; deposits: string; newClientFee: string; source: string; sourceLabel: string; forWho: string; text: string }[] = [
  {
    id: 'square',
    name: 'Square Appointments',
    price: '$0 (Free), $49/month (Plus), per location',
    trial: '$0 plan; 30-day free trial on Plus',
    deposits: 'Appointment deposits and prepayments listed as features',
    newClientFee: 'Not stated on the pricing page',
    source: 'https://squareup.com/us/en/appointments/pricing',
    sourceLabel: 'squareup.com',
    forWho: 'Nail techs who want a free calendar and already take card payments with Square',
    text: 'Square Appointments is a general scheduling tool attached to Square\'s card readers and checkout. Its Free plan costs $0 a month per location, and you pay on each payment instead: 2.6% + 15 cents in person and 3.3% + 30 cents online. The Plus plan is $49 a month with online payments at 2.9% + 30 cents. It suits a nail tech who wants to start without a subscription. It is not built around a link-in-bio page or a nail-specific workflow.',
  },
  {
    id: 'acuity',
    name: 'Acuity Scheduling',
    price: '$20/month, or $16/month billed annually (Starter, 1 calendar)',
    trial: 'No free plan; 7-day trial, no credit card',
    deposits: 'Payments and deposits through Stripe, Square, PayPal or Venmo, on every plan',
    newClientFee: 'None: no marketplace',
    source: 'https://acuityscheduling.com/pricing',
    sourceLabel: 'acuityscheduling.com',
    forWho: 'Nail techs who want a flexible calendar and already have a website',
    text: 'Acuity Scheduling, part of Squarespace, is a calendar and scheduling tool used across many industries. The Starter plan covers one calendar at $20 a month, or $16 a month billed annually, and every plan accepts payments and deposits through Stripe, Square, PayPal or Venmo. There is no marketplace and no fee on new clients. You get a scheduling page rather than a full branded page for your nail business, so it works best next to a website you already have.',
  },
  {
    id: 'styleseat',
    name: 'StyleSeat',
    price: '$19/month after the free trial',
    trial: 'Free trial, no credit card (length not stated)',
    deposits: 'Deposits and no-show protection included',
    newClientFee: 'Growth fees on revenue StyleSeat generates for you (rate not published)',
    source: 'https://www.styleseat.com/pro',
    sourceLabel: 'styleseat.com',
    forWho: 'US beauty pros who want a marketplace to bring them new clients',
    text: 'StyleSeat is a marketplace for hair and beauty professionals. The subscription is $19 a month after a free trial, and it includes payments, deposits and no-show protection. On top of it, StyleSeat charges growth fees, which it describes as charged only against the revenue it generates for you; the rate is not published on its pricing page. It can help if you need new clients to find you. If your clients already come from Instagram, check how those fees apply to you before you commit.',
  },
  {
    id: 'vagaro',
    name: 'Vagaro',
    price: '£30/month for one bookable calendar (UK page; £20 for the first 6 months)',
    trial: 'No free plan; 30-day free trial',
    deposits: 'Not stated on the pricing page',
    newClientFee: 'States it takes $0 from online bookings and marketplace revenue',
    source: 'https://www.vagaro.com/pro/pricing',
    sourceLabel: 'vagaro.com',
    forWho: 'Salons and studios that want one system for booking, checkout and marketing',
    text: 'Vagaro is salon software with a marketplace, used by salons, spas and fitness studios. Its pricing depends on your country and on the number of bookable calendars: the UK page lists £30 a month for one calendar, with £20 a month for the first six months, and a 30-day free trial. Vagaro states that it takes $0 from your online bookings and that marketplace revenue is yours. It is a broad system with many add-ons, which is more than most independent nail techs need on day one.',
  },
];

const JSON_LD = [
  {
    '@context': 'https://schema.org',
    '@type': 'Article',
    headline: 'Best Booking Apps for Nail Techs in 2027: 8 Compared',
    description: 'The eight booking apps nail techs compare most, side by side: Nelsy, Fresha, Booksy, GlossGenius, Square Appointments, Acuity Scheduling, StyleSeat and Vagaro, with prices taken from each official pricing page.',
    url: 'https://getnelsy.com/best-booking-app-for-nail-techs',
    datePublished: '2026-10-20',
    dateModified: '2026-12-01',
    author: { '@type': 'Organization', name: 'Nelsy', url: 'https://getnelsy.com' },
    publisher: { '@type': 'Organization', name: 'Nelsy', url: 'https://getnelsy.com' },
    isPartOf: { '@type': 'WebSite', url: 'https://getnelsy.com' },
  },
  {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: [
      { '@type': 'ListItem', position: 1, name: 'Home', item: 'https://getnelsy.com/' },
      { '@type': 'ListItem', position: 2, name: 'Best Booking App for Nail Techs', item: 'https://getnelsy.com/best-booking-app-for-nail-techs' },
    ],
  },
  {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    mainEntity: FAQ.map((f) => ({ '@type': 'Question', name: f.q, acceptedAnswer: { '@type': 'Answer', text: f.a } })),
  },
];

const TOC_ITEMS = [
  { id: 'what-to-look-for', label: 'What nail techs should look for in a booking app' },
  { id: 'comparison-table', label: 'Quick comparison table' },
  { id: 'nelsy', label: 'Nelsy' },
  { id: 'fresha', label: 'Fresha' },
  { id: 'booksy', label: 'Booksy' },
  { id: 'glossgenius', label: 'GlossGenius' },
  { id: 'more-apps', label: 'Square Appointments, Acuity, StyleSeat and Vagaro' },
  { id: 'what-nelsy-looks-like', label: 'What a Nelsy booking page looks like' },
  { id: 'best-fit', label: 'Best fit by nail tech type' },
  { id: 'real-cost', label: 'Work out the real monthly cost' },
  { id: 'test-before-committing', label: 'How to test an app before you commit' },
  { id: 'faq', label: 'FAQ' },
];

type CellValue = boolean | string;

const COMPARISON_ROWS: {
  feature: string;
  nelsy: CellValue;
  fresha: CellValue;
  booksy: CellValue;
  glossgenius: CellValue;
  note?: string;
}[] = [
  {
    feature: 'Built for independent nail techs',
    nelsy: true, fresha: false, booksy: false, glossgenius: 'Partial',
    note: 'GlossGenius serves independent beauty pros broadly, not nail-tech-specific',
  },
  {
    feature: 'Own branded booking page',
    nelsy: true, fresha: false, booksy: 'Partial', glossgenius: true,
    note: 'Fresha bookings happen within the Fresha platform. Booksy offers a shareable profile link.',
  },
  {
    feature: 'Marketplace / client discovery',
    nelsy: false, fresha: true, booksy: true, glossgenius: 'Partial',
    note: 'Nelsy does not operate a marketplace: your clients come through your own links.',
  },
  {
    feature: 'Instagram / social media workflow',
    nelsy: true, fresha: 'Partial', booksy: 'Partial', glossgenius: true,
    note: 'Nelsy and GlossGenius are designed to work from a bio link. Fresha and Booksy have their own profile URLs.',
  },
  {
    feature: 'Deposit collection',
    nelsy: true, fresha: true, booksy: true, glossgenius: true,
    note: 'All four platforms support deposit collection. Verify current feature details on each provider\'s site.',
  },
  {
    feature: 'Online payments',
    nelsy: true, fresha: true, booksy: true, glossgenius: true,
  },
  {
    feature: 'Monthly price (solo)',
    nelsy: '$29.99 ($25 yearly)', fresha: '€14.95', booksy: '$29.99 US, £40 UK', glossgenius: 'From $24 yearly, $28 monthly',
    note: 'Official pricing pages, checked 23 November 2026, excluding tax.',
  },
  {
    feature: 'Fee on new clients',
    nelsy: '0%', fresha: 'One-time marketplace fee (rate not published)', booksy: '30% of first visit with Boost (max $100 US)', glossgenius: 'None mentioned',
    note: 'Fresha and Booksy only charge on new clients who find you through their marketplace.',
  },
  {
    feature: 'Online card fee',
    nelsy: 'Stripe standard', fresha: '1.29% + €0.15', booksy: '2.69% + $0.30 (US)', glossgenius: '3.4% + $0.15 (card on file / online)',
  },
];

// Worked example for the "real monthly cost" section. Subscriptions and online card fees are the ones in
// COMPARISON_ROWS above (official pricing pages, checked 23 November 2026); the rest is arithmetic.
const COST_EXAMPLE: { app: string; subscription: string; perPayment: string; cardFees: string; total: string }[] = [
  { app: 'Fresha (Independent)', subscription: '€14.95', perPayment: '1.29% × 60 + €0.15 = €0.92', cardFees: '€55.44', total: 'about €70.39' },
  { app: 'Booksy (US)', subscription: '$29.99', perPayment: '2.69% × 60 + $0.30 = $1.91', cardFees: '$114.84', total: 'about $144.83' },
  { app: 'GlossGenius (Standard, monthly)', subscription: '$28', perPayment: '3.4% × 60 + $0.15 = $2.19', cardFees: '$131.40', total: 'about $159.40' },
  { app: 'Nelsy', subscription: '$29.99', perPayment: 'Stripe\'s standard rate for your country', cardFees: 'Look up your Stripe rate', total: '$29.99 + Stripe fees' },
];

const TEST_STEPS: { title: string; text: string }[] = [
  { title: 'Book a test appointment on yourself', text: 'On your phone, from a link, the way a follower would. Count the taps from the link to a confirmed booking.' },
  { title: 'Take a test deposit', text: 'Check that the client sees the amount and your policy before paying, and that you can refund it.' },
  { title: 'Run the cost formula', text: 'Use your real number of appointments, your average price and the way your clients pay.' },
  { title: 'Check reminders and cancellations', text: 'Cancel your test booking inside and outside your notice window and see what happens to the deposit.' },
  { title: 'Check the data export', text: 'Make sure you can download your client list if you ever switch.' },
];

const RED_FLAGS: string[] = [
  'No deposit or cancellation fee support: you carry all the no-show risk.',
  'A client booking flow that is awkward on a phone.',
  'No client history or notes.',
  'Fees you cannot calculate in advance at your volume.',
  'No way to export your client list.',
];

function CompCell({ value }: { value: CellValue }) {
  if (value === true) return <span style={{ color: PINK }} className="font-bold text-base">✓</span>;
  if (value === false) return <span className="text-gray-300 text-base">✕</span>;
  return <span className="text-xs text-gray-600 font-medium leading-tight">{value}</span>;
}

function PlatformSection({ id, name, forWho, strengths, considerations, children }: {
  id: string; name: string; forWho: string;
  strengths: string[]; considerations: string[];
  children?: React.ReactNode;
}) {
  return (
    <div id={id} className="scroll-mt-20">
      <h2 className="text-xl sm:text-2xl font-bold text-gray-900 mb-2">{name}</h2>
      <p className="text-sm font-semibold text-gray-500 mb-4">Best for: {forWho}</p>
      {children}
      <div className="grid sm:grid-cols-2 gap-4 mt-5">
        <div className="bg-gray-50 rounded-xl p-5 border border-gray-200">
          <p className="text-xs font-bold tracking-widest text-gray-400 uppercase mb-3">Strengths</p>
          <ul className="space-y-2">
            {strengths.map((s, i) => (
              <li key={i} className="flex items-start gap-2 text-sm text-gray-600">
                <span className="flex-shrink-0 w-4 h-4 rounded-full text-white text-xs font-bold flex items-center justify-center mt-0.5" style={{ backgroundColor: PINK }}>✓</span>
                {s}
              </li>
            ))}
          </ul>
        </div>
        <div className="bg-gray-50 rounded-xl p-5 border border-gray-200">
          <p className="text-xs font-bold tracking-widest text-gray-400 uppercase mb-3">Considerations</p>
          <ul className="space-y-2">
            {considerations.map((c, i) => (
              <li key={i} className="flex items-start gap-2 text-sm text-gray-600">
                <span className="flex-shrink-0 text-gray-400 mt-0.5">→</span>
                {c}
              </li>
            ))}
          </ul>
        </div>
      </div>
    </div>
  );
}

export default function BestBookingApp() {
  useEffect(() => {
    document.dispatchEvent(new Event('render-complete'));
  }, []);

  return (
    <div className="font-sans min-h-screen bg-white antialiased">
      <SEOMeta
        title="Best Booking Apps for Nail Techs in 2027: 8 Compared | Nelsy"
        description="The 8 booking apps nail techs compare most: Nelsy, Fresha, Booksy, GlossGenius, Square, Acuity, StyleSeat and Vagaro. Prices from official pages."
        canonical="/best-booking-app-for-nail-techs"
        jsonLd={JSON_LD}
      />
      <SiteNav />
      <div style={{ paddingTop: 56 }}>
        <Breadcrumb items={[{ label: 'Home', href: '/' }, { label: 'Best Booking App for Nail Techs' }]} />

        {/* ── Disclosure ── */}
        <div className="bg-amber-50 border-b border-amber-200 px-4 py-3">
          <p className="max-w-6xl mx-auto text-xs text-amber-800 text-center">
            <strong>Transparency:</strong> This comparison is published by Nelsy. We've done our best to represent each platform fairly based on publicly available information as of December 2026. Features and pricing change, always verify with each provider before making a decision.
          </p>
        </div>

        {/* ── Hero ── */}
        <section style={{ background: 'linear-gradient(135deg, #FFF7FA 0%, #FFFFFF 60%)' }} className="px-4 pt-10 pb-12">
          <div className="max-w-3xl mx-auto">
            <motion.p initial={{ opacity: 0 }} animate={{ opacity: 1 }}
              style={{ fontSize: 11, fontWeight: 700, letterSpacing: '0.14em', color: PINK, marginBottom: 12, textTransform: 'uppercase' }}>
              2027 COMPARISON · UPDATED 1 DECEMBER 2026
            </motion.p>
            <motion.h1 initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.45 }}
              style={{ fontSize: 'clamp(1.9rem, 5.5vw, 3rem)', fontWeight: 900, color: '#0D0D0D', lineHeight: 1.08, letterSpacing: '-0.03em', marginBottom: 16 }}>
              Best Booking Apps for Nail Techs in 2027
            </motion.h1>
            <motion.p initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.1 }}
              className="text-base sm:text-lg text-gray-500 leading-relaxed">
              Choosing the right booking software changes how your business runs. This guide covers what to look for, how eight platforms compare on price, deposits and fees, and which is the best fit depending on how you work and where you find your clients.
            </motion.p>
          </div>
        </section>

        {/* ── Main content ── */}
        <section className="py-10 px-4">
          <div className="max-w-3xl mx-auto space-y-14">

            <ShortAnswer>
              The best booking app for a solo nail tech is one that takes a deposit at booking, works from an Instagram or TikTok bio and charges no commission. Nelsy does this on one plan at $29.99 a month, or $25 a month billed yearly, with 0% Nelsy commission (standard payment processing fees apply). Nail techs who need a marketplace or manage staff are better served by other apps compared here.
            </ShortAnswer>

            <TableOfContents items={TOC_ITEMS} />

            {/* What to look for */}
            <div id="what-to-look-for" className="scroll-mt-20">
              <motion.div {...fadeUp()}>
                <h2 className="text-xl sm:text-2xl font-bold text-gray-900 mb-4">
                  What nail techs should look for in a booking app
                </h2>
                <p className="text-gray-600 leading-relaxed mb-5">
                  Most booking software is built for general service businesses: salons, spas, fitness studios. Independent nail techs have a different workflow, and the right tool should fit it. Here are the factors that matter most:
                </p>
                <div className="space-y-4">
                  {[
                    { title: 'Where your clients come from', detail: 'If you build your audience on Instagram or TikTok, you need a booking page you can link from your bio, not a marketplace profile that keeps clients within another platform\'s ecosystem.' },
                    { title: 'Deposit collection', detail: 'No-shows are one of the most common problems for independent nail techs. A booking app that lets you require a deposit before confirming an appointment effectively eliminates most no-shows.' },
                    { title: 'Branded experience', detail: 'Your booking page should feel like your business: your name, your photos, your services. Not a generic form with another company\'s logo on it.' },
                    { title: 'Service and pricing clarity', detail: 'Clients should be able to see exactly what you offer, how long each service takes and what it costs, before they pick a time. Reduces DMs and sets expectations.' },
                    { title: 'Pricing model', detail: 'Booking apps charge in different ways: flat subscriptions, per-booking fees, marketplace commission. Understand what you\'re paying before you\'re fully set up.' },
                    { title: 'Ease of setup', detail: 'You shouldn\'t need a developer. Setting up your services, availability and booking page should take an afternoon at most.' },
                  ].map((item) => (
                    <div key={item.title} className="flex gap-4 items-start">
                      <span className="flex-shrink-0 w-2 h-2 rounded-full mt-2.5" style={{ backgroundColor: PINK }} />
                      <div>
                        <p className="font-semibold text-gray-900 text-sm">{item.title}</p>
                        <p className="text-sm text-gray-500 leading-relaxed mt-0.5">{item.detail}</p>
                      </div>
                    </div>
                  ))}
                </div>
              </motion.div>
            </div>

            {/* Comparison table */}
            <div id="comparison-table" className="scroll-mt-20">
              <motion.div {...fadeUp()}>
                <h2 className="text-xl sm:text-2xl font-bold text-gray-900 mb-2">Quick comparison table</h2>
                <p className="text-gray-500 text-sm mb-5">
                  Based on publicly available product information. Pricing and features change: verify with each provider.
                </p>
                <div className="overflow-x-auto -mx-4 sm:mx-0">
                  <div className="min-w-[560px] sm:min-w-0 px-4 sm:px-0">
                    <div className="rounded-2xl overflow-hidden border border-gray-200 shadow-sm">
                      {/* A real table, so search engines and screen readers read it as one */}
                      <table className="w-full border-collapse text-left">
                        <caption className="sr-only">Nelsy, Fresha, Booksy and GlossGenius compared for independent nail techs</caption>
                        <thead>
                          <tr className="bg-gray-50 border-b border-gray-200">
                            <th scope="col" className="w-2/5 px-4 py-3 text-xs font-bold text-gray-500 uppercase tracking-wide">Feature</th>
                            {['Nelsy', 'Fresha', 'Booksy', 'GlossGenius'].map((n, i) => (
                              <th key={n} scope="col" className="px-2 py-3 text-center text-xs font-bold uppercase tracking-wide"
                                style={i === 0 ? { backgroundColor: '#FFF0F8', color: PINK } : { color: '#6B7280' }}>
                                {n}
                              </th>
                            ))}
                          </tr>
                        </thead>
                        <tbody>
                          {COMPARISON_ROWS.map((row, i) => (
                            <tr key={row.feature} className={`border-b border-gray-100 last:border-0 align-top ${i % 2 === 0 ? 'bg-white' : 'bg-gray-50/30'}`}>
                              <th scope="row" className="px-4 py-3.5 text-xs sm:text-sm text-gray-700 font-medium leading-snug">
                                {row.feature}
                                {row.note && <span className="mt-1 block text-xs font-normal italic text-gray-400">{row.note}</span>}
                              </th>
                              {[row.nelsy, row.fresha, row.booksy, row.glossgenius].map((val, j) => (
                                <td key={j} className="px-2 py-3.5 text-center" style={j === 0 ? { backgroundColor: 'rgba(245,43,140,0.03)' } : {}}>
                                  <CompCell value={val} />
                                </td>
                              ))}
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  </div>
                </div>
              </motion.div>
            </div>

            {/* Platform sections */}
            <motion.div {...fadeUp()}>
              <PlatformSection
                id="nelsy"
                name="Nelsy"
                forWho="Independent nail techs with a social media audience"
                strengths={[
                  'Built specifically for independent nail techs, not adapted from a generic salon tool',
                  'Own branded booking page you link from Instagram bio, TikTok, anywhere',
                  'Deposit collection built into the booking flow: confirmed bookings only',
                  'Flat-rate monthly subscription with 0% booking commission',
                  'Clients book and pay on your page, not within a third-party marketplace',
                ]}
                considerations={[
                  'No marketplace for new client discovery: you drive your own traffic',
                  'Focused on independent nail techs; not designed for multi-staff studios',
                ]}
              >
                <p className="text-gray-600 text-sm leading-relaxed mb-4">
                  Nelsy is designed around a specific workflow: you build an audience on Instagram, you add your booking link to your bio, clients click through and book with a deposit. There's no marketplace discovery: your growth depends on your own audience. That's a tradeoff worth understanding before you sign up.
                </p>
              </PlatformSection>
            </motion.div>

            <motion.div {...fadeUp()}>
              <PlatformSection
                id="fresha"
                name="Fresha"
                forWho="Salons, studios and businesses that want marketplace discovery"
                strengths={[
                  'Marketplace exposure: clients can discover your business through Fresha\'s directory',
                  'Low entry price: €14.95/month for one person, 7-day trial',
                  'Widely used: clients may already be familiar with the platform',
                  'Broad feature set for salons with multiple staff and service categories',
                ]}
                considerations={[
                  'Booking experience is within the Fresha ecosystem, not your own branded page',
                  'Less suited for nail techs whose clients come primarily from Instagram',
                  'One-time fee on new marketplace clients; texts beyond 20/month and add-ons are paid',
                ]}
              >
                <p className="text-gray-600 text-sm leading-relaxed mb-4">
                  Fresha operates as a marketplace: clients can search for and discover nail services in their area, and book through Fresha's platform. This is valuable if you're a newer nail tech who needs the discoverability, but if your clients already find you on Instagram, you may not need a marketplace at all. The tradeoff is that bookings happen inside Fresha's ecosystem rather than on your own branded page.
                </p>
              </PlatformSection>
            </motion.div>

            <motion.div {...fadeUp()}>
              <PlatformSection
                id="booksy"
                name="Booksy"
                forWho="Beauty professionals who want both a marketplace and a shareable booking link"
                strengths={[
                  'Has both a marketplace directory and shareable booking profile links',
                  'Serves a wide range of beauty professionals: large user base',
                  'Clients can be discovered through Booksy\'s directory',
                  'Calendar management and client messaging features',
                ]}
                considerations={[
                  'Not specifically built for nail techs: serves hair, nails, spa and wellness broadly',
                  '$29.99/month in the US (£40 in the UK), plus 30% of a Boost client\'s first visit',
                  'Booking experience is partly within Booksy\'s platform',
                ]}
              >
                <p className="text-gray-600 text-sm leading-relaxed mb-4">
                  Booksy bridges the marketplace and direct-booking worlds. It has a client-facing directory where new clients can find you, and it also provides shareable profile links. For nail techs who want both exposure and a direct booking option, it's a reasonable middle ground. That said, it's a generalist platform: it doesn't have the specific nail-tech workflow focus that tools like Nelsy or GlossGenius provide.
                </p>
              </PlatformSection>
            </motion.div>

            <motion.div {...fadeUp()}>
              <PlatformSection
                id="glossgenius"
                name="GlossGenius"
                forWho="Independent beauty professionals focused on branding and client experience"
                strengths={[
                  'Strong branding and customization features: your page looks polished',
                  'Built for independent beauty professionals (hair, nails, esthetics)',
                  'Free same-business-day payouts (Monday to Thursday)',
                  'Integrated marketing tools including rebooking reminders and client messaging',
                ]}
                considerations={[
                  'From $24/month billed annually; Gold ($48 to $56) for Google Booking and text marketing',
                  'Not nail-tech-specific: serves a broad range of beauty professionals',
                  'Features are strong but the platform may include more than an independent nail tech needs',
                ]}
              >
                <p className="text-gray-600 text-sm leading-relaxed mb-4">
                  GlossGenius has a strong reputation for helping independent beauty professionals present their work professionally. Its branding tools and client management features are well-regarded. It's a credible option for nail techs who want a polished, all-in-one platform, with plans from $24/month billed annually up to $148 for large teams.
                </p>
              </PlatformSection>
            </motion.div>

            {/* Four more apps: general schedulers and marketplaces nail techs also compare */}
            <div id="more-apps" className="scroll-mt-20">
              <motion.div {...fadeUp()}>
                <h2 className="text-xl sm:text-2xl font-bold text-gray-900 mb-2">Square Appointments, Acuity, StyleSeat and Vagaro</h2>
                <p className="text-gray-500 text-sm mb-5">
                  Four more tools nail techs often weigh up. They are general schedulers or marketplaces, not built for nail techs specifically. Every figure below is quoted from the vendor's own page, checked 1 December 2026.
                </p>
                <div className="overflow-x-auto -mx-4 sm:mx-0">
                  <div className="min-w-[640px] sm:min-w-0 px-4 sm:px-0">
                    <div className="rounded-2xl overflow-hidden border border-gray-200 shadow-sm">
                      <table className="w-full border-collapse text-left">
                        <caption className="sr-only">Price, free trial, deposits and new client fees of Square Appointments, Acuity Scheduling, StyleSeat and Vagaro</caption>
                        <thead>
                          <tr className="bg-gray-50 border-b border-gray-200">
                            {['App', 'Price for one person', 'Free plan or trial', 'Deposits', 'Fee on new clients'].map((h) => (
                              <th key={h} scope="col" className="px-3 py-3 text-xs font-bold text-gray-500 uppercase tracking-wide">{h}</th>
                            ))}
                          </tr>
                        </thead>
                        <tbody>
                          {OTHER_APPS.map((app, i) => (
                            <tr key={app.id} className={`border-b border-gray-100 last:border-0 align-top ${i % 2 === 0 ? 'bg-white' : 'bg-gray-50/30'}`}>
                              <th scope="row" className="px-3 py-3.5 text-sm font-bold text-gray-900">
                                {app.name}
                                <a href={app.source} target="_blank" rel="nofollow noopener noreferrer" className="mt-1 block text-xs font-normal text-gray-400 underline underline-offset-2">Source: {app.sourceLabel}</a>
                              </th>
                              <td className="px-3 py-3.5 text-xs sm:text-sm text-gray-600">{app.price}</td>
                              <td className="px-3 py-3.5 text-xs sm:text-sm text-gray-600">{app.trial}</td>
                              <td className="px-3 py-3.5 text-xs sm:text-sm text-gray-600">{app.deposits}</td>
                              <td className="px-3 py-3.5 text-xs sm:text-sm text-gray-600">{app.newClientFee}</td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  </div>
                </div>
                <div className="mt-8 space-y-7">
                  {OTHER_APPS.map((app) => (
                    <div key={app.id} id={app.id} className="scroll-mt-20">
                      <h3 className="text-lg font-bold text-gray-900">{app.name}</h3>
                      <p className="mt-1 text-sm font-semibold text-gray-500">Best for: {app.forWho}</p>
                      <p className="mt-2 text-sm leading-relaxed text-gray-600">{app.text}</p>
                    </div>
                  ))}
                </div>
              </motion.div>
            </div>

            {/* Real captures of the product */}
            <motion.div {...fadeUp()}>
              <ProductShots title="What a Nelsy booking page looks like" />
            </motion.div>

            {/* Best fit */}
            <div id="best-fit" className="scroll-mt-20">
              <motion.div {...fadeUp()}>
                <h2 className="text-xl sm:text-2xl font-bold text-gray-900 mb-5">Best fit by nail tech type</h2>
                <div className="space-y-4">
                  {[
                    {
                      type: 'Instagram or TikTok nail tech with an existing following',
                      recommendation: 'Nelsy',
                      reason: 'You already have clients finding you through social. You need a booking page to link from your bio, deposit collection to stop no-shows, and a branded experience that matches your aesthetic. Nelsy is built exactly for this workflow.',
                    },
                    {
                      type: 'New nail tech without a built-in audience',
                      recommendation: 'Fresha or Booksy',
                      reason: 'Marketplace discovery helps when you can\'t yet drive your own traffic. Fresha\'s entry plan (€14.95/month, 7-day trial) is a low-risk starting point. As your Instagram grows, you may find you outgrow the need for a marketplace.',
                    },
                    {
                      type: 'Independent nail tech focused on premium client experience',
                      recommendation: 'GlossGenius or Nelsy',
                      reason: 'Both are built for independent professionals who care about how their brand looks. GlossGenius is stronger on marketing automation; Nelsy is stronger on the Instagram-to-booking-to-deposit pipeline.',
                    },
                    {
                      type: 'Nail tech who wants to start without a monthly subscription',
                      recommendation: 'Square Appointments',
                      reason: 'Its Free plan costs $0 a month and you pay per card payment instead (3.3% + 30 cents online on that plan). It is a general calendar rather than a page for your nail business, so many nail techs move to a dedicated tool once bookings are regular.',
                    },
                    {
                      type: 'Nail tech in a salon or shared studio with multiple staff',
                      recommendation: 'Fresha or Booksy',
                      reason: 'Multi-staff scheduling and the marketplace exposure these tools offer are more valuable for studio environments than tools designed for solo independent nail techs.',
                    },
                  ].map((item) => (
                    <div key={item.type} className="bg-white rounded-2xl border border-gray-200 p-5 shadow-sm">
                      <p className="text-sm font-bold text-gray-900 mb-1">{item.type}</p>
                      <p className="text-sm text-gray-500 leading-relaxed">
                        <span className="font-semibold" style={{ color: PINK }}>Best fit: {item.recommendation}</span>. {item.reason}
                      </p>
                    </div>
                  ))}
                </div>
              </motion.div>
            </div>

            {/* Real monthly cost */}
            <div id="real-cost" className="scroll-mt-20">
              <motion.div {...fadeUp()}>
                <h2 className="text-xl sm:text-2xl font-bold text-gray-900 mb-4">Work out the real monthly cost</h2>
                <p className="text-gray-600 leading-relaxed mb-4">
                  The subscription is only one part of the bill. A solo nail tech does not need staff rotas or multi-location reports, so compare apps on what they cost you at your own volume, card fees and new client fees included.
                </p>
                <div className="rounded-xl border border-gray-200 bg-gray-50 p-5 mb-5">
                  <p className="text-xs font-bold tracking-widest text-gray-400 uppercase mb-2">Formula</p>
                  <p className="text-sm font-semibold text-gray-900 leading-relaxed">
                    Monthly cost = subscription + (number of card payments × card fee per payment) + any fees on new marketplace clients
                  </p>
                </div>
                <p className="text-gray-600 leading-relaxed mb-5">
                  Example only: 60 appointments a month at 60 (dollars or euros), all paid online by card, no marketplace clients. Subscriptions and online card fees are the ones in the comparison table above (official pricing pages, checked 23 November 2026, excluding tax).
                </p>
                <div className="overflow-x-auto -mx-4 sm:mx-0">
                  <div className="min-w-[600px] sm:min-w-0 px-4 sm:px-0">
                    <div className="rounded-2xl overflow-hidden border border-gray-200 shadow-sm">
                      <table className="w-full border-collapse text-left">
                        <caption className="sr-only">Worked example of the monthly cost of four booking apps for 60 online card payments of 60</caption>
                        <thead>
                          <tr className="bg-gray-50 border-b border-gray-200">
                            {['App', 'Subscription', 'Card fee per payment of 60', 'Card fees × 60', 'Total'].map((h) => (
                              <th key={h} scope="col" className="px-3 py-3 text-xs font-bold text-gray-500 uppercase tracking-wide">{h}</th>
                            ))}
                          </tr>
                        </thead>
                        <tbody>
                          {COST_EXAMPLE.map((row, i) => (
                            <tr key={row.app} className={`border-b border-gray-100 last:border-0 align-top ${i % 2 === 0 ? 'bg-white' : 'bg-gray-50/30'}`}>
                              <th scope="row" className="px-3 py-3.5 text-sm font-bold text-gray-900">{row.app}</th>
                              <td className="px-3 py-3.5 text-xs sm:text-sm text-gray-600">{row.subscription}</td>
                              <td className="px-3 py-3.5 text-xs sm:text-sm text-gray-600">{row.perPayment}</td>
                              <td className="px-3 py-3.5 text-xs sm:text-sm text-gray-600">{row.cardFees}</td>
                              <td className="px-3 py-3.5 text-xs sm:text-sm text-gray-600">{row.total}</td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  </div>
                </div>
                <p className="text-gray-600 leading-relaxed mt-5 mb-4">
                  Change one input and the ranking can change. Marketplace clients add more: Booksy Boost takes 30% of a new client's first visit, up to $100 in the US, and Fresha charges a one-time fee on new marketplace clients whose rate is not published on its pricing page. Payments made in cash at your studio carry no card fee in any app, so if most of your clients pay cash, the subscription is the cost that matters most.
                </p>
                <p className="text-gray-600 leading-relaxed">
                  A marketplace is only worth its fees if clients in your area use it. A simple solo tool is only worth its subscription if it handles deposits and reminders reliably. Match the tool to where your clients come from.
                </p>
              </motion.div>
            </div>

            {/* Test before committing */}
            <div id="test-before-committing" className="scroll-mt-20">
              <motion.div {...fadeUp()}>
                <h2 className="text-xl sm:text-2xl font-bold text-gray-900 mb-5">How to test an app before you commit</h2>
                <ol className="space-y-4">
                  {TEST_STEPS.map((step, i) => (
                    <li key={step.title} className="flex gap-4 items-start">
                      <span className="flex-shrink-0 w-7 h-7 rounded-full text-white text-sm font-bold flex items-center justify-center" style={{ backgroundColor: PINK }}>{i + 1}</span>
                      <div>
                        <p className="font-semibold text-gray-900 text-sm">{step.title}</p>
                        <p className="text-sm text-gray-500 leading-relaxed mt-0.5">{step.text}</p>
                      </div>
                    </li>
                  ))}
                </ol>
                <div className="bg-amber-50 rounded-xl p-5 border border-amber-200 mt-6">
                  <p className="text-xs font-bold tracking-widest text-amber-800 uppercase mb-3">Red flags to watch for</p>
                  <ul className="space-y-2">
                    {RED_FLAGS.map((flag) => (
                      <li key={flag} className="flex items-start gap-2 text-sm text-amber-900">
                        <span className="flex-shrink-0 mt-0.5">→</span>
                        {flag}
                      </li>
                    ))}
                  </ul>
                </div>
              </motion.div>
            </div>

            {/* FAQ */}
            <div id="faq" className="scroll-mt-20">
              <motion.div {...fadeUp()}>
                <h2 className="text-xl sm:text-2xl font-bold text-gray-900 mb-5">FAQ</h2>
                <div className="space-y-4">
                  {FAQ.map((item) => (
                    <div key={item.q} className="bg-white rounded-xl p-5 border border-gray-200">
                      <p className="font-bold text-gray-900 mb-2 text-sm">{item.q}</p>
                      <p className="text-sm text-gray-500 leading-relaxed">{item.a}</p>
                    </div>
                  ))}
                </div>
              </motion.div>
            </div>

          </div>
        </section>

        {/* ── CTA ── */}
        <section className="py-14 sm:py-20 text-white px-4 text-center"
          style={{ background: `linear-gradient(to bottom right, ${PINK}, #9333EA)` }}>
          <div className="max-w-2xl mx-auto">
            <motion.h2 {...fadeUp()} className="text-3xl sm:text-4xl font-bold mb-4">
              Try Nelsy free for 14 days.
            </motion.h2>
            <motion.p {...fadeUp(0.06)} className="text-base sm:text-lg text-white/80 mb-8 max-w-lg mx-auto">
              If you build your client base on Instagram, Nelsy is built for you: booking, deposits and payments from your own branded page.
            </motion.p>
            <motion.div {...fadeUp(0.12)}>
              <SeoCTA label="Start your 14-day free trial →" position="footer_cta" variant="primary-dark" />
            </motion.div>
            <motion.p {...fadeUp(0.18)} className="mt-5 text-xs text-white/60">
              $0 today · Cancel anytime · 0% Nelsy booking commission
            </motion.p>
          </div>
        </section>

        {/* ── Related ── */}
        <section className="py-10 px-4 bg-white border-t border-gray-100">
          <div className="max-w-3xl mx-auto">
            <p className="text-xs font-bold tracking-widest text-gray-400 uppercase mb-4">DEEP DIVES</p>
            <div className="flex flex-wrap gap-3">
              {[
                { to: '/fresha-alternative-nail-techs', label: 'Fresha vs Nelsy: Full Comparison' },
                { to: '/booksy-alternative-nail-techs', label: 'Booksy vs Nelsy: Full Comparison' },
                { to: '/glossgenius-alternative-nail-techs', label: 'GlossGenius alternative' },
                { to: '/square-appointments-alternative-nail-techs', label: 'Square Appointments alternative' },
                { to: '/acuity-alternative-nail-techs', label: 'Acuity alternative' },
                { to: '/styleseat-alternative-nail-techs', label: 'StyleSeat alternative' },
                { to: '/vagaro-alternative-nail-techs', label: 'Vagaro alternative' },
                { to: '/free-booking-app-for-nail-techs', label: 'Free booking apps' },
                { to: '/nail-tech-deposits', label: 'How to Collect Deposits' },
                { to: '/instagram-booking-for-nail-techs', label: 'Instagram Booking for Nail Techs' },
              ].map((link) => (
                <Link key={link.to} to={link.to}
                  className="text-sm font-medium text-gray-600 hover:text-gray-900 underline underline-offset-2">
                  {link.label}
                </Link>
              )).reduce((acc: React.ReactNode[], el, i) => i === 0 ? [el] : [...acc, <span key={`dot-${i}`} className="text-gray-300">·</span>, el], [])}
            </div>
          </div>
        </section>
      </div>
      <SiteFooter />
    </div>
  );
}
