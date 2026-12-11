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
import { PLANS, TRIAL_DAYS } from '@/lib/plans';

const PINK = '#F52B8C';

const fadeUp = (delay = 0) => ({
  initial: { opacity: 0, y: 16 },
  whileInView: { opacity: 1, y: 0 },
  viewport: { once: true },
  transition: { duration: 0.45, delay },
} as const);

// Every Booksy figure on this page is quoted from Booksy's own US pricing page, checked 1 December 2026.
const BOOKSY_SOURCE = 'https://biz.booksy.com/en-us/pricing';
const CHECKED = 'checked 1 December 2026';

const NELSY_PRICE = `$${PLANS.independent.monthly}/month, or $${PLANS.independent.yearly}/month billed yearly`;

// One list for the page and for the structured data, so the two can never disagree.
const FAQ: { q: string; a: string }[] = [
  {
    q: 'How much does Booksy cost for one nail tech?',
    a: `Booksy's US pricing page lists $29.99 per month plus tax, with a 14 day trial, and $20 per month for each extra user (${BOOKSY_SOURCE}, ${CHECKED}). Card payments have their own fees, for example 2.69% + $0.30 per transaction for mobile payments. Prices can differ by country, so check the page for yours.`,
  },
  {
    q: 'What is the Booksy Boost fee?',
    a: `Booksy describes Boost as free to turn on, with no monthly fee, and a one-time 30% fee based on the total cost of a Boost client's first visit, up to a maximum of $100 (${BOOKSY_SOURCE}, ${CHECKED}). Boost is optional. If you do not turn it on, that fee does not apply.`,
  },
  {
    q: 'Is Nelsy cheaper than Booksy?',
    a: `The subscriptions are close: Nelsy is ${NELSY_PRICE}, and Booksy lists $29.99 per month plus tax in the US. The difference is in the model. Nelsy has no marketplace and charges 0% commission, so there is never a fee on a new client. Standard payment processing fees apply on both.`,
  },
  {
    q: 'Will I lose clients if I leave Booksy?',
    a: 'Clients who follow you on Instagram or TikTok, or who have your number, will follow your new link if you tell them clearly. What you give up is being found by strangers who search inside the Booksy marketplace. If a real share of your new clients come from that search, leaving has a cost, and you should weigh it before you switch.',
  },
  {
    q: 'Can I use Booksy and Nelsy at the same time?',
    a: 'Yes, for a short overlap. The safe way is to keep Booksy open only for appointments already booked there, block the same hours on both calendars by hand, and send all new bookings to your Nelsy link. The two calendars do not sync, so keep the overlap as short as you can.',
  },
  {
    q: 'Does Nelsy send text reminders?',
    a: 'No. Nelsy sends an email confirmation and an email reminder 24 hours before the appointment. There are no SMS or text reminders. If your clients rely on texts, take that into account before you move.',
  },
];

const JSON_LD = [
  {
    '@context': 'https://schema.org',
    '@type': 'WebPage',
    name: 'Booksy Alternative for Nail Techs',
    description: 'Comparing Booksy and Nelsy for independent nail techs: price, Boost fee, card fees, branding and how to move your booking link.',
    url: 'https://getnelsy.com/booksy-alternative-nail-techs',
    dateModified: '2026-12-01',
    isPartOf: { '@type': 'WebSite', url: 'https://getnelsy.com' },
  },
  {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: [
      { '@type': 'ListItem', position: 1, name: 'Home', item: 'https://getnelsy.com/' },
      { '@type': 'ListItem', position: 2, name: 'Booksy Alternative for Nail Techs', item: 'https://getnelsy.com/booksy-alternative-nail-techs' },
    ],
  },
  {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    mainEntity: FAQ.map((f) => ({ '@type': 'Question', name: f.q, acceptedAnswer: { '@type': 'Answer', text: f.a } })),
  },
];

const TOC_ITEMS = [
  { id: 'comparison', label: 'Booksy vs Nelsy comparison table' },
  { id: 'pricing', label: 'What Booksy costs, and what Nelsy costs' },
  { id: 'difference', label: 'Marketplace vs. your own brand' },
  { id: 'what-nelsy-looks-like', label: 'What Nelsy looks like' },
  { id: 'best-fit', label: 'When each platform is the better choice' },
  { id: 'stay', label: 'When to stay with Booksy' },
  { id: 'switch', label: 'How to move from Booksy to Nelsy' },
  { id: 'faq', label: 'FAQ' },
];

type CellValue = boolean | string | null;

const COMPARISON_ROWS: { feature: string; booksy: CellValue; nelsy: CellValue; note?: string }[] = [
  { feature: 'Built for',              booksy: 'Beauty and wellness professionals, solo or with staff', nelsy: 'Independent nail techs working alone' },
  { feature: 'Monthly price',          booksy: '$29.99 + tax (US)',               nelsy: NELSY_PRICE },
  { feature: 'Free trial',             booksy: '14 days',                         nelsy: `${TRIAL_DAYS} days, card required to start` },
  { feature: 'Extra staff',            booksy: '$20/month per extra user',        nelsy: 'Not available: one person only' },
  { feature: 'Fee on new clients',     booksy: '30% of a Boost client\'s first visit, max $100', nelsy: '0% commission', note: 'Boost is optional. Booksy says it is free to turn on, with no monthly fee.' },
  { feature: 'Card fee online',        booksy: '2.69% + $0.30 per transaction',   nelsy: 'Standard Stripe processing fees', note: 'Booksy figure is for mobile payments and keyed-in entry.' },
  { feature: 'Booking experience',     booksy: 'Booksy marketplace + own page',   nelsy: 'Your own branded booking page' },
  { feature: 'Instagram integration',  booksy: 'Link to Booksy profile',          nelsy: 'Own page, link anywhere' },
  { feature: 'Client discovery',       booksy: '✓ Marketplace directory',         nelsy: 'None: clients come from your own links' },
  { feature: 'Branded booking page',   booksy: 'Booksy-branded experience',       nelsy: 'Your photos, colours and template' },
  { feature: 'Deposit collection',     booksy: true,                              nelsy: true },
  { feature: 'Online payments',        booksy: true,                              nelsy: true },
];

const SWITCH_STEPS: { title: string; desc: string }[] = [
  {
    title: 'Start your Nelsy trial before you cancel anything',
    desc: `The trial lasts ${TRIAL_DAYS} days and nothing is charged during it, so you can build your page while Booksy keeps running. Do not close your Booksy account yet.`,
  },
  {
    title: 'Get your client list out of Booksy',
    desc: 'Look in your Booksy account for a client export, or ask Booksy support how to get one. We have not verified an export option on Booksy\'s pricing page, so do not assume it is there. If you cannot export, write down the names and emails of your regulars by hand. Do this while your account is still open.',
  },
  {
    title: 'Recreate your services',
    desc: 'Add each service with its name, duration and price. Then choose how each one is paid: on arrival, with a deposit, or in full at booking.',
  },
  {
    title: 'Set your hours and your rules',
    desc: 'Enter your opening hours, the buffer between appointments, the minimum notice for a booking and your cancellation window. Clients can then reschedule or cancel from the link in their email, inside those rules.',
  },
  {
    title: 'Copy over the appointments already booked',
    desc: 'Add your upcoming Booksy appointments to Nelsy yourself, one by one, so those times are blocked and nobody books over them. Clients appear in your Nelsy client list with their visit history as they book.',
  },
  {
    title: 'Swap the link in your bio',
    desc: 'Replace the Booksy link with your Nelsy link in your Instagram and TikTok bio, and anywhere else you shared it: highlights, pinned posts, saved replies. Post a story that says where to book from now on.',
  },
  {
    title: 'Close Booksy once the last appointment has passed',
    desc: 'Keep the old account until every appointment booked there is done, then cancel it following Booksy\'s own terms.',
  },
];

function ComparisonCell({ value }: { value: CellValue }) {
  if (value === true)  return <span style={{ color: PINK }} className="text-lg font-bold">✓</span>;
  if (value === false) return <span className="text-gray-300 text-lg">✕</span>;
  return <span className="text-xs sm:text-sm text-gray-700">{value}</span>;
}

function SourceLink() {
  return (
    <a href={BOOKSY_SOURCE} target="_blank" rel="nofollow noopener noreferrer" className="underline underline-offset-2 break-all">
      biz.booksy.com/en-us/pricing
    </a>
  );
}

const H2_STYLE = { fontSize: 'clamp(1.5rem, 3.5vw, 2.2rem)', fontWeight: 900, color: '#0D0D0D', letterSpacing: '-0.03em' } as const;

export default function BookcyAlternative() {
  useEffect(() => {
    document.dispatchEvent(new Event('render-complete'));
  }, []);

  return (
    <div className="font-sans min-h-screen bg-white antialiased">
      <SEOMeta
        title="Booksy Alternative for Nail Techs: Booksy vs Nelsy"
        description="Booksy vs Nelsy for independent nail techs: monthly price, Boost fee, card fees and branding, with figures from Booksy's own pricing page, and how to switch."
        canonical="/booksy-alternative-nail-techs"
        jsonLd={JSON_LD}
      />
      <SiteNav />
      <div style={{ paddingTop: 56 }}>
        <Breadcrumb items={[{ label: 'Home', href: '/' }, { label: 'Booksy Alternative for Nail Techs' }]} />

        {/* ── Disclosure ── */}
        <div className="bg-gray-50 border-b border-gray-200 px-4 py-3">
          <p className="max-w-6xl mx-auto text-xs text-gray-500 text-center">
            <strong>Transparency note:</strong> This page is published by Nelsy. We've done our best to represent both platforms fairly based on publicly available information. Booksy figures come from Booksy's own pricing page, {CHECKED}. Product details change: verify current features and pricing directly with each provider.
          </p>
        </div>

        {/* ── Hero ── */}
        <section style={{ background: 'linear-gradient(135deg, #FFF7FA 0%, #FFFFFF 60%)' }} className="px-4 pt-10 pb-14 sm:pt-14 sm:pb-18">
          <div className="max-w-3xl mx-auto text-center">
            <motion.p
              initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: 0.4 }}
              style={{ fontSize: 11, fontWeight: 700, letterSpacing: '0.14em', color: PINK, marginBottom: 12, textTransform: 'uppercase' }}
            >
              BOOKSY vs NELSY · UPDATED 1 DECEMBER 2026
            </motion.p>
            <motion.h1
              initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.45, delay: 0.05 }}
              style={{ fontSize: 'clamp(1.9rem, 5.5vw, 3rem)', fontWeight: 900, color: '#0D0D0D', lineHeight: 1.1, letterSpacing: '-0.03em', marginBottom: 16 }}
            >
              The Booksy Alternative<br />
              <span style={{ color: PINK }}>Built for Independent Nail Techs.</span>
            </motion.h1>
            <motion.p
              initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.45, delay: 0.1 }}
              className="text-base sm:text-lg text-gray-500 max-w-2xl mx-auto leading-relaxed"
            >
              Booksy serves a wide range of beauty and wellness professionals. Nelsy is built specifically for independent nail techs who grow their client base on social media and want a booking tool that works around their brand, not around a marketplace.
            </motion.p>
          </div>
        </section>

        <div className="max-w-3xl mx-auto px-4">
          <ShortAnswer className="mt-8">
            Nelsy is a Booksy alternative for independent nail techs whose clients come from Instagram or TikTok, not a marketplace. Booksy lists $29.99 per month plus tax in the US and, with optional Boost, a one-time 30% fee on the first visit of a Boost client, up to $100 ({BOOKSY_SOURCE}, {CHECKED}). Nelsy costs {NELSY_PRICE}, with 0% commission. Standard payment processing fees apply on both.
          </ShortAnswer>

          <TableOfContents items={TOC_ITEMS} />
        </div>

        {/* ── Comparison table ── */}
        <section id="comparison" className="scroll-mt-20 py-14 sm:py-20 bg-white px-4">
          <div className="max-w-3xl mx-auto">
            <motion.div {...fadeUp()} className="text-center mb-10">
              <h2 style={H2_STYLE}>
                Booksy vs Nelsy, How They Compare
              </h2>
              <p className="text-gray-400 text-sm mt-2">
                Booksy prices and fees: <SourceLink />, {CHECKED}. US page, before tax. Verify details directly with each provider.
              </p>
            </motion.div>

            <motion.div {...fadeUp(0.1)} className="overflow-x-auto -mx-4 sm:mx-0">
              <div className="min-w-[520px] sm:min-w-0 px-4 sm:px-0">
                <div className="bg-white rounded-2xl shadow-xl overflow-hidden border border-gray-100">
                  {/* A real table, so search engines and screen readers read it as one */}
                  <table className="w-full border-collapse text-left">
                    <caption className="sr-only">Booksy and Nelsy compared for independent nail techs: price, trial, fees and booking experience</caption>
                    <thead>
                      <tr className="border-b border-gray-100 text-xs sm:text-sm">
                        <th scope="col" className="w-1/3 py-4 px-5 text-left font-bold text-gray-400">Feature</th>
                        <th scope="col" className="w-1/3 py-4 px-2 text-center font-bold text-gray-500">Booksy</th>
                        <th scope="col" className="w-1/3 py-4 px-2 text-center font-bold text-white" style={{ backgroundColor: PINK }}>Nelsy</th>
                      </tr>
                    </thead>
                    <tbody>
                      {COMPARISON_ROWS.map((row, i) => (
                        <tr key={row.feature} className={`border-b border-gray-50 last:border-0 align-middle ${i % 2 === 0 ? 'bg-white' : 'bg-gray-50/40'}`}>
                          <th scope="row" className="py-4 px-5 text-left text-xs sm:text-sm font-medium text-gray-700">
                            {row.feature}
                            {row.note && <span className="mt-1 block text-xs font-normal italic text-gray-400">{row.note}</span>}
                          </th>
                          <td className="py-4 px-2 text-center"><ComparisonCell value={row.booksy} /></td>
                          <td className="py-4 px-2 text-center" style={{ backgroundColor: 'rgba(245,43,140,0.04)' }}>
                            <ComparisonCell value={row.nelsy} />
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            </motion.div>
          </div>
        </section>

        {/* ── Pricing facts ── */}
        <section id="pricing" className="scroll-mt-20 py-14 sm:py-20 px-4 bg-white border-t border-gray-100">
          <div className="max-w-3xl mx-auto">
            <motion.div {...fadeUp()}>
              <h2 style={H2_STYLE} className="mb-5">What Booksy Costs, and What Nelsy Costs</h2>
              <p className="text-gray-600 leading-relaxed mb-4">
                Here is what Booksy publishes on its US pricing page (<SourceLink />, {CHECKED}):
              </p>
              <ul className="space-y-2 mb-6 text-sm sm:text-base text-gray-600 list-disc pl-5">
                <li><strong>Subscription:</strong> $29.99 per month plus tax, with one all-inclusive offer and no named tiers.</li>
                <li><strong>Extra users:</strong> $20 per month each.</li>
                <li><strong>Trial:</strong> 14 days.</li>
                <li><strong>Boost:</strong> free to turn on, no monthly fee, then a one-time 30% fee based on the total cost of a Boost client's first visit, up to a maximum of $100.</li>
                <li><strong>Card fees:</strong> 2.69% + $0.30 per transaction for mobile payments and keyed-in entry, 2.49% + $0.10 with the Booksy card reader, 2.49% + $0.20 with Tap to Pay.</li>
              </ul>
              <p className="text-gray-600 leading-relaxed mb-4">
                Nelsy has one plan: {NELSY_PRICE} (${PLANS.independent.yearlyTotal} a year). The trial lasts {TRIAL_DAYS} days: you add a card to start and nothing is charged during the trial. Nelsy takes 0% commission on your bookings. Online payments go through Stripe, directly to you, and standard payment processing fees apply. The current details are on the <Link to="/pricing" className="font-semibold underline underline-offset-2" style={{ color: PINK }}>Nelsy pricing page</Link>.
              </p>
              <div className="rounded-2xl border border-gray-200 bg-gray-50 p-5">
                <p className="text-xs font-bold tracking-widest text-gray-400 uppercase mb-2">Worked example, not a statistic</p>
                <p className="text-sm text-gray-600 leading-relaxed">
                  Say a new client finds you through Boost and books an $80 set. Using Booksy's published rate, the one-time Boost fee on that first visit is 30% of $80, so $24. Her later visits carry no Boost fee. On Nelsy the same client would have had to find you through your own Instagram or TikTok, and there would be no fee on the visit. So the real question is who brings the client: the marketplace, or you.
                </p>
              </div>
              <p className="text-sm text-gray-500 leading-relaxed mt-4">
                Want to run your own numbers? Try the <Link to="/tools/booking-app-fee-calculator" className="underline underline-offset-2">booking app fee calculator</Link>, or see all eight apps side by side in our <Link to="/best-booking-app-for-nail-techs" className="underline underline-offset-2">best booking app for nail techs</Link> comparison.
              </p>
            </motion.div>
          </div>
        </section>

        {/* ── Key differences ── */}
        <section id="difference" className="scroll-mt-20 py-14 sm:py-20 px-4" style={{ background: '#F9FAFB' }}>
          <div className="max-w-4xl mx-auto">
            <motion.div {...fadeUp()} className="text-center mb-12">
              <h2 style={H2_STYLE}>
                Marketplace vs. Your Own Brand
              </h2>
            </motion.div>
            <div className="grid sm:grid-cols-2 gap-6">
              <motion.div {...fadeUp()} className="bg-white rounded-2xl p-6 border border-gray-200">
                <h3 className="font-bold text-gray-700 text-base mb-3">Booksy has a marketplace</h3>
                <p className="text-sm text-gray-500 leading-relaxed">
                  Booksy operates as both a booking platform and a client-facing marketplace. This means clients can discover your business through Booksy's directory: useful for reaching new clients who aren't already following you.
                </p>
                <p className="text-sm text-gray-500 leading-relaxed mt-3">
                  Booksy serves a broad range of professionals across hair, nails, beauty and wellness. The platform is generalist by design, which means it's not specifically optimised for the workflow of an independent nail tech building an Instagram audience.
                </p>
              </motion.div>
              <motion.div {...fadeUp(0.08)} className="rounded-2xl p-6 border-2" style={{ backgroundColor: '#FFF7FA', borderColor: PINK }}>
                <h3 className="font-bold text-base mb-3" style={{ color: PINK }}>Nelsy gives you your own booking brand</h3>
                <p className="text-sm text-gray-500 leading-relaxed">
                  Nelsy doesn't operate a client marketplace. Instead, your Nelsy booking page is built around your business: your name, your photos, your colours and the template you pick, linked from your Instagram bio.
                </p>
                <p className="text-sm text-gray-500 leading-relaxed mt-3">
                  Every client who books through Nelsy is booking directly with you. Nelsy is a scheduling, deposit and payment tool, not a middleman between you and your clients.
                </p>
              </motion.div>
            </div>
          </div>
        </section>

        {/* ── Real captures of the product ── */}
        <section className="py-14 sm:py-20 bg-white px-4 border-t border-gray-100">
          <div className="max-w-3xl mx-auto">
            <ProductShots />
          </div>
        </section>

        {/* ── When each is better ── */}
        <section id="best-fit" className="scroll-mt-20 py-14 sm:py-20 bg-white px-4">
          <div className="max-w-4xl mx-auto">
            <motion.div {...fadeUp()} className="text-center mb-12">
              <h2 style={H2_STYLE}>
                When Each Platform Is the Better Choice
              </h2>
            </motion.div>
            <div className="grid sm:grid-cols-2 gap-6">
              <motion.div {...fadeUp()} className="bg-gray-50 rounded-2xl p-6 border border-gray-200">
                <h3 className="font-bold text-gray-700 text-base mb-4">Booksy may be a better fit if…</h3>
                <ul className="space-y-3">
                  {[
                    'You want new clients to discover you through a booking marketplace',
                    'You serve multiple services across different beauty categories',
                    'You run a studio with a team and need multi-staff scheduling',
                    'You prefer a platform with a large existing client base to tap into',
                  ].map((item, i) => (
                    <li key={i} className="flex items-start gap-2 text-sm text-gray-600">
                      <span className="mt-0.5 text-gray-400 flex-shrink-0">→</span>
                      {item}
                    </li>
                  ))}
                </ul>
              </motion.div>
              <motion.div {...fadeUp(0.08)} className="rounded-2xl p-6 border-2" style={{ backgroundColor: '#FFF7FA', borderColor: PINK }}>
                <h3 className="font-bold text-base mb-4" style={{ color: PINK }}>Nelsy is a better fit if…</h3>
                <ul className="space-y-3">
                  {[
                    'You\'re an independent nail tech with a social media following',
                    'You want clients to book through your own branded page, not a marketplace',
                    'You want to require deposits so clients commit when they book',
                    'You get most of your clients through Instagram or TikTok',
                    'You want a nail-tech-first booking tool, not a generalist platform',
                  ].map((item, i) => (
                    <li key={i} className="flex items-start gap-2 text-sm text-gray-600">
                      <span className="flex-shrink-0 w-4 h-4 rounded-full text-white text-xs font-bold flex items-center justify-center mt-0.5" style={{ backgroundColor: PINK }}>✓</span>
                      {item}
                    </li>
                  ))}
                </ul>
              </motion.div>
            </div>
          </div>
        </section>

        {/* ── When to stay ── */}
        <section id="stay" className="scroll-mt-20 py-14 sm:py-20 px-4" style={{ background: '#F9FAFB' }}>
          <div className="max-w-3xl mx-auto">
            <motion.div {...fadeUp()}>
              <h2 style={H2_STYLE} className="mb-5">When to Stay with Booksy</h2>
              <p className="text-gray-600 leading-relaxed mb-4">
                Switching is not the right move for everyone. Stay where you are if one of these describes you:
              </p>
              <ul className="space-y-3 text-sm sm:text-base text-gray-600 list-disc pl-5">
                <li><strong>The marketplace fills your chair.</strong> Ask your next ten new clients how they found you. If most say "on Booksy", that directory is doing a job Nelsy cannot do, because Nelsy has no marketplace.</li>
                <li><strong>You have staff, or you plan to hire.</strong> Booksy sells extra users at $20 a month each. Nelsy is built for one person and has no staff calendars.</li>
                <li><strong>You have little or no audience yet.</strong> A link in bio only works if people visit your profile. With a new account and few followers, a marketplace can bring your first clients while you build your Instagram.</li>
                <li><strong>Your clients expect text reminders.</strong> Nelsy reminds clients by email only, 24 hours before the appointment.</li>
              </ul>
            </motion.div>
          </div>
        </section>

        {/* ── How to move ── */}
        <section id="switch" className="scroll-mt-20 py-14 sm:py-20 bg-white px-4">
          <div className="max-w-3xl mx-auto">
            <motion.div {...fadeUp()} className="mb-8">
              <h2 style={H2_STYLE} className="mb-4">How to Move from Booksy to Nelsy</h2>
              <p className="text-gray-600 leading-relaxed">
                Plan for an afternoon of setup and a few weeks of overlap. The order matters: get your data out first, change your link last.
              </p>
            </motion.div>
            <ol className="space-y-5">
              {SWITCH_STEPS.map((item, i) => (
                <motion.li key={item.title} {...fadeUp(i * 0.05)} className="flex gap-4 items-start">
                  <span
                    className="flex-shrink-0 w-8 h-8 rounded-full text-white font-black text-sm flex items-center justify-center"
                    style={{ backgroundColor: PINK }}
                  >
                    {i + 1}
                  </span>
                  <div>
                    <h3 className="font-bold text-gray-900 mb-1">{item.title}</h3>
                    <p className="text-sm text-gray-500 leading-relaxed">{item.desc}</p>
                  </div>
                </motion.li>
              ))}
            </ol>
            <motion.p {...fadeUp(0.1)} className="text-sm text-gray-500 leading-relaxed mt-6">
              Before you start, you can look at a finished page from the client's side in the <Link to="/demo" className="underline underline-offset-2">demo booking page</Link>.
            </motion.p>
          </div>
        </section>

        {/* ── FAQ ── */}
        <section id="faq" className="scroll-mt-20 py-14 sm:py-20 px-4" style={{ background: '#F9FAFB' }}>
          <div className="max-w-3xl mx-auto">
            <motion.div {...fadeUp()}>
              <h2 style={H2_STYLE} className="mb-6 text-center">Booksy vs Nelsy: FAQ</h2>
              <div className="space-y-4">
                {FAQ.map((item) => (
                  <div key={item.q} className="bg-white rounded-xl p-5 border border-gray-200">
                    <h3 className="font-bold text-gray-900 mb-2 text-sm sm:text-base">{item.q}</h3>
                    <p className="text-sm text-gray-500 leading-relaxed break-words">{item.a}</p>
                  </div>
                ))}
              </div>
            </motion.div>
          </div>
        </section>

        {/* ── CTA ── */}
        <section
          className="py-16 sm:py-24 text-white px-4 text-center"
          style={{ background: `linear-gradient(to bottom right, ${PINK}, #9333EA)` }}
        >
          <div className="max-w-2xl mx-auto">
            <motion.h2 {...fadeUp()} className="text-3xl sm:text-4xl font-bold mb-4">
              Built specifically for nail techs.
            </motion.h2>
            <motion.p {...fadeUp(0.06)} className="text-base sm:text-xl text-white/80 mb-8 max-w-lg mx-auto">
              Your own booking page, deposit collection, online payments, and a scheduling app designed around the way nail techs actually work.
            </motion.p>
            <motion.div {...fadeUp(0.12)}>
              <SeoCTA label="Start your 14-day free trial →" position="footer_cta" variant="primary-dark" />
            </motion.div>
            <motion.p {...fadeUp(0.18)} className="mt-5 text-xs text-white/60">
              $0 today · Cancel anytime · 0% Nelsy booking commission
            </motion.p>
          </div>
        </section>

        {/* ── Internal links ── */}
        <section className="py-10 px-4 bg-white border-t border-gray-100">
          <div className="max-w-3xl mx-auto">
            <p className="text-xs font-bold tracking-widest text-gray-400 uppercase mb-4">ALSO COMPARE</p>
            <div className="flex flex-wrap gap-3">
              <Link to="/" className="text-sm font-medium text-gray-600 hover:text-gray-900 underline underline-offset-2">
                Nelsy: Nail Tech Booking App
              </Link>
              <span className="text-gray-300">·</span>
              <Link to="/fresha-alternative-nail-techs" className="text-sm font-medium text-gray-600 hover:text-gray-900 underline underline-offset-2">
                Fresha Alternative for Nail Techs
              </Link>
              <span className="text-gray-300">·</span>
              <Link to="/best-booking-app-for-nail-techs" className="text-sm font-medium text-gray-600 hover:text-gray-900 underline underline-offset-2">
                Best Booking Apps for Nail Techs
              </Link>
              <span className="text-gray-300">·</span>
              <Link to="/nail-tech-deposits" className="text-sm font-medium text-gray-600 hover:text-gray-900 underline underline-offset-2">
                How to Collect Deposits
              </Link>
              <span className="text-gray-300">·</span>
              <Link to="/instagram-booking-for-nail-techs" className="text-sm font-medium text-gray-600 hover:text-gray-900 underline underline-offset-2">
                Instagram Booking for Nail Techs
              </Link>
            </div>
          </div>
        </section>
      </div>
      <SiteFooter />
    </div>
  );
}
