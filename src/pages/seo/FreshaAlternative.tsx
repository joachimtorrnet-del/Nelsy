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

// Every Fresha figure on this page is quoted from Fresha's own pricing page (euro version), checked 1 December 2026.
const FRESHA_SOURCE = 'https://www.fresha.com/pricing';
const CHECKED = 'checked 1 December 2026';

const NELSY_PRICE = `$${PLANS.independent.monthly}/month, or $${PLANS.independent.yearly}/month billed yearly`;

// One list for the page and for the structured data, so the two can never disagree.
const FAQ: { q: string; a: string }[] = [
  {
    q: 'Is Fresha free for nail techs?',
    a: `Not on the pricing page we read. Fresha lists an Independent plan at €14.95 per month for one bookable team member, with a 7 day trial and no credit card needed for the trial (${FRESHA_SOURCE}, ${CHECKED}). Rates are shown before sales tax and can differ by country, so open the page from where you work.`,
  },
  {
    q: 'What is the Fresha fee on new clients?',
    a: `Fresha describes it as a one-time fee applied to brand new clients who discover your business via the Fresha marketplace, and says no fee ever applies to your returning clients. The amount of that fee is not published on the pricing page (${FRESHA_SOURCE}, ${CHECKED}). Ask Fresha for the rate in your country before you rely on the marketplace.`,
  },
  {
    q: 'Is Nelsy cheaper than Fresha?',
    a: `No, not on the subscription. Fresha's Independent plan is €14.95 per month and Nelsy is ${NELSY_PRICE}. Nelsy costs more per month and charges nothing per new client, because it has no marketplace and takes 0% commission. Which one costs you less in a year depends on how many new clients would reach you through Fresha's marketplace and on what that one-time fee is.`,
  },
  {
    q: 'Does Nelsy send text messages like Fresha?',
    a: `No. Fresha lists 20 free text messages a month on the Independent plan, then €0.10 per text (${FRESHA_SOURCE}, ${CHECKED}). Nelsy sends an email confirmation and an email reminder 24 hours before the appointment, and no SMS at all.`,
  },
  {
    q: 'Can I keep my Fresha profile for discovery and use Nelsy for my followers?',
    a: 'You can, but the two calendars do not talk to each other. Every booking made on one has to be blocked by hand on the other, or you will get double bookings. With a full week that becomes a daily chore, and one tool is safer.',
  },
  {
    q: 'Does Nelsy work for a nail salon with several techs?',
    a: 'No. Nelsy is built for an independent nail tech working alone and has no staff calendars. Fresha has a Team plan priced per team member, which is the better fit for a salon.',
  },
];

const JSON_LD = [
  {
    '@context': 'https://schema.org',
    '@type': 'WebPage',
    name: 'Fresha Alternative for Nail Techs',
    description: 'Comparing Fresha and Nelsy for independent nail techs: plan price, marketplace fee, card fees, reminders, branding and how to switch.',
    url: 'https://getnelsy.com/fresha-alternative-nail-techs',
    dateModified: '2026-12-01',
    isPartOf: { '@type': 'WebSite', url: 'https://getnelsy.com' },
  },
  {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: [
      { '@type': 'ListItem', position: 1, name: 'Home', item: 'https://getnelsy.com/' },
      { '@type': 'ListItem', position: 2, name: 'Fresha Alternative for Nail Techs', item: 'https://getnelsy.com/fresha-alternative-nail-techs' },
    ],
  },
  {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    mainEntity: FAQ.map((f) => ({ '@type': 'Question', name: f.q, acceptedAnswer: { '@type': 'Answer', text: f.a } })),
  },
];

const TOC_ITEMS = [
  { id: 'comparison', label: 'Fresha vs Nelsy comparison table' },
  { id: 'pricing', label: 'Fresha prices and fees, from Fresha\'s own page' },
  { id: 'difference', label: 'The fundamental difference' },
  { id: 'what-nelsy-looks-like', label: 'What Nelsy looks like' },
  { id: 'best-fit', label: 'When each platform is the better choice' },
  { id: 'stay', label: 'When to stay with Fresha' },
  { id: 'switch', label: 'How to move from Fresha to Nelsy' },
  { id: 'faq', label: 'FAQ' },
];

type CellValue = boolean | string | null;

const COMPARISON_ROWS: { feature: string; fresha: CellValue; nelsy: CellValue; note?: string }[] = [
  { feature: 'Target user',            fresha: 'Salons & studios of all sizes', nelsy: 'Independent nail techs working alone' },
  { feature: 'Price for one person',   fresha: '€14.95/month (Independent)',    nelsy: NELSY_PRICE, note: 'Fresha rates are shown before sales tax.' },
  { feature: 'Free trial',             fresha: '7 days, no credit card',        nelsy: `${TRIAL_DAYS} days, card required to start` },
  { feature: 'Team plan',              fresha: '€9.95/month per team member',   nelsy: 'Not available: one person only' },
  { feature: 'Fee on new clients',     fresha: 'One-time fee on new marketplace clients (amount not published)', nelsy: '0% commission' },
  { feature: 'Online card fee',        fresha: '1.29% + €0.15 per transaction', nelsy: 'Standard Stripe processing fees' },
  { feature: 'Reminders',              fresha: '20 free texts a month, then €0.10 per text', nelsy: 'Email, 24 hours before. No text reminders' },
  { feature: 'Booking experience',     fresha: 'Within the Fresha marketplace', nelsy: 'Your own branded booking page' },
  { feature: 'Instagram integration',  fresha: 'Link to Fresha profile page',   nelsy: 'Own booking page, link anywhere' },
  { feature: 'Client discovery',       fresha: '✓ Marketplace exposure',        nelsy: 'None: clients come from your own links' },
  { feature: 'Deposit collection',     fresha: true,                            nelsy: true },
  { feature: 'Online payments',        fresha: true,                            nelsy: true },
];

const SWITCH_STEPS: { title: string; desc: string }[] = [
  {
    title: 'Pick a switch date and work back from it',
    desc: 'Look at how far ahead your Fresha calendar is booked. Everything booked before then stays on Fresha, everything new goes to Nelsy.',
  },
  {
    title: 'Save your client list while the Fresha account is open',
    desc: 'Check your Fresha account or Fresha\'s help centre for a way to export clients. We did not find export terms on the pricing page, so confirm it with Fresha. As a fallback, copy the names and emails of your regulars yourself.',
  },
  {
    title: 'Rebuild your service menu on Nelsy',
    desc: 'Type in each service with its duration and price, add photos, then set the payment rule service by service: pay on arrival, a deposit, or full payment at booking. Prices show in your own currency.',
  },
  {
    title: 'Match your availability and policies',
    desc: 'Set opening hours in your time zone, a buffer between clients, the minimum notice and the cancellation window. Then add the appointments still to come from Fresha as bookings you create yourself, so the slots are taken.',
  },
  {
    title: 'Tell clients what changes for them',
    desc: 'Two things are different on their side: the link, and the reminder. If they were used to a text from Fresha, say plainly that confirmations and reminders now arrive by email, and ask them to check the address they book with.',
  },
  {
    title: 'Replace the link everywhere',
    desc: 'Bio first, then story highlights, pinned posts, your TikTok profile and any message template where the Fresha link is saved.',
  },
  {
    title: 'End the Fresha subscription',
    desc: 'Once the last Fresha appointment is done and paid out, cancel under Fresha\'s terms.',
  },
];

function ComparisonCell({ value }: { value: CellValue }) {
  if (value === true)  return <span style={{ color: PINK }} className="text-lg font-bold">✓</span>;
  if (value === false) return <span className="text-gray-300 text-lg">✕</span>;
  return <span className="text-xs sm:text-sm text-gray-700">{value}</span>;
}

function SourceLink() {
  return (
    <a href={FRESHA_SOURCE} target="_blank" rel="nofollow noopener noreferrer" className="underline underline-offset-2 break-all">
      fresha.com/pricing
    </a>
  );
}

const H2_STYLE = { fontSize: 'clamp(1.5rem, 3.5vw, 2.2rem)', fontWeight: 900, color: '#0D0D0D', letterSpacing: '-0.03em' } as const;

export default function FreshaAlternative() {
  useEffect(() => {
    document.dispatchEvent(new Event('render-complete'));
  }, []);

  return (
    <div className="font-sans min-h-screen bg-white antialiased">
      <SEOMeta
        title="Fresha Alternative for Nail Techs: Fresha vs Nelsy"
        description="Fresha vs Nelsy for independent nail techs: plan price, marketplace fee, card fees and reminders, quoted from Fresha's own pricing page, plus how to switch."
        canonical="/fresha-alternative-nail-techs"
        jsonLd={JSON_LD}
      />
      <SiteNav />
      <div style={{ paddingTop: 56 }}>
        <Breadcrumb items={[{ label: 'Home', href: '/' }, { label: 'Fresha Alternative for Nail Techs' }]} />

        {/* ── Disclosure ── */}
        <div className="bg-gray-50 border-b border-gray-200 px-4 py-3">
          <p className="max-w-6xl mx-auto text-xs text-gray-500 text-center">
            <strong>Transparency note:</strong> This page is published by Nelsy. We've done our best to represent both platforms fairly based on publicly available information. Fresha figures come from Fresha's own pricing page, {CHECKED}. Product details change: verify current features and pricing directly with each provider.
          </p>
        </div>

        {/* ── Hero ── */}
        <section style={{ background: 'linear-gradient(135deg, #FFF7FA 0%, #FFFFFF 60%)' }} className="px-4 pt-10 pb-14 sm:pt-14 sm:pb-18">
          <div className="max-w-3xl mx-auto text-center">
            <motion.p
              initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: 0.4 }}
              style={{ fontSize: 11, fontWeight: 700, letterSpacing: '0.14em', color: PINK, marginBottom: 12, textTransform: 'uppercase' }}
            >
              FRESHA vs NELSY · UPDATED 1 DECEMBER 2026
            </motion.p>
            <motion.h1
              initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.45, delay: 0.05 }}
              style={{ fontSize: 'clamp(1.9rem, 5.5vw, 3rem)', fontWeight: 900, color: '#0D0D0D', lineHeight: 1.1, letterSpacing: '-0.03em', marginBottom: 16 }}
            >
              Looking for a Fresha Alternative?<br />
              <span style={{ color: PINK }}>Here's Why Nail Techs Switch to Nelsy.</span>
            </motion.h1>
            <motion.p
              initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.45, delay: 0.1 }}
              className="text-base sm:text-lg text-gray-500 max-w-2xl mx-auto leading-relaxed"
            >
              Fresha is a strong platform for salons and studios. But independent nail techs who build their audience on Instagram often find they need something different: a booking tool that works around their social presence, not a marketplace that sits between them and their clients.
            </motion.p>
          </div>
        </section>

        <div className="max-w-3xl mx-auto px-4">
          <ShortAnswer className="mt-8">
            Nelsy is a Fresha alternative for independent nail techs who book from social media, not a marketplace. Fresha lists an Independent plan at €14.95 per month and a one-time fee on new clients who discover you via its marketplace, an amount its pricing page does not publish ({FRESHA_SOURCE}, {CHECKED}). Nelsy costs more, {NELSY_PRICE}, and takes 0% commission (standard payment processing fees apply).
          </ShortAnswer>

          <TableOfContents items={TOC_ITEMS} />
        </div>

        {/* ── Comparison table ── */}
        <section id="comparison" className="scroll-mt-20 py-14 sm:py-20 bg-white px-4">
          <div className="max-w-3xl mx-auto">
            <motion.div {...fadeUp()} className="text-center mb-10">
              <h2 style={H2_STYLE}>
                Fresha vs Nelsy, How They Compare
              </h2>
              <p className="text-gray-400 text-sm mt-2">
                Fresha prices and fees: <SourceLink />, {CHECKED}. Euro pricing, before sales tax. Verify details directly with each provider.
              </p>
            </motion.div>

            <motion.div {...fadeUp(0.1)} className="overflow-x-auto -mx-4 sm:mx-0">
              <div className="min-w-[520px] sm:min-w-0 px-4 sm:px-0">
                <div className="bg-white rounded-2xl shadow-xl overflow-hidden border border-gray-100">
                  {/* A real table, so search engines and screen readers read it as one */}
                  <table className="w-full border-collapse text-left">
                    <caption className="sr-only">Fresha and Nelsy compared for independent nail techs: price, trial, fees, reminders and booking experience</caption>
                    <thead>
                      <tr className="border-b border-gray-100 text-xs sm:text-sm">
                        <th scope="col" className="w-1/3 py-4 px-5 text-left font-bold text-gray-400">Feature</th>
                        <th scope="col" className="w-1/3 py-4 px-2 text-center font-bold text-gray-500">Fresha</th>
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
                          <td className="py-4 px-2 text-center"><ComparisonCell value={row.fresha} /></td>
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
              <h2 style={H2_STYLE} className="mb-5">Fresha Prices and Fees, from Fresha's Own Page</h2>
              <p className="text-gray-600 leading-relaxed mb-4">
                We read Fresha's pricing page in its euro version (<SourceLink />, {CHECKED}). This is what it states:
              </p>
              <ul className="space-y-2 mb-6 text-sm sm:text-base text-gray-600 list-disc pl-5">
                <li><strong>Independent plan:</strong> €14.95 per month, for one bookable team member.</li>
                <li><strong>Team plan:</strong> €9.95 per team member per month.</li>
                <li><strong>Trial:</strong> 7 days on Independent and Team, with no credit card.</li>
                <li><strong>New client fee:</strong> a one-time fee applied to brand new clients who discover your business via the Fresha marketplace. The amount is not published on the page. No fee ever applies to returning clients.</li>
                <li><strong>Card fees:</strong> 1.29% + €0.15 per transaction online, 0.59% + €0.15 in person.</li>
                <li><strong>Messages:</strong> 20 free texts a month on Independent, then €0.10 per text. Marketing texts are €0.14 each.</li>
                <li><strong>Tax:</strong> rates are shown exclusive of sales tax.</li>
              </ul>
              <p className="text-gray-600 leading-relaxed mb-4">
                Nelsy has a single plan at {NELSY_PRICE} (${PLANS.independent.yearlyTotal} a year), with a {TRIAL_DAYS}-day free trial. So on the monthly subscription alone, Fresha's Independent plan is the lower price. See the <Link to="/pricing" className="font-semibold underline underline-offset-2" style={{ color: PINK }}>Nelsy pricing page</Link> for what the plan includes.
              </p>
              <p className="text-gray-600 leading-relaxed mb-4">
                What Nelsy does differently is the fee structure around the subscription. There is no marketplace, so there is no fee on a new client, ever: Nelsy takes 0% commission. Online payments go through Stripe straight to you, at Stripe's standard processing fees.
              </p>
              <div className="rounded-2xl border border-gray-200 bg-gray-50 p-5">
                <p className="text-xs font-bold tracking-widest text-gray-400 uppercase mb-2">A question to ask before you compare totals</p>
                <p className="text-sm text-gray-600 leading-relaxed">
                  Because Fresha does not publish the amount of its new client fee on the pricing page, nobody can compare a full year of costs from the outside. Ask Fresha for the rate that applies to you, count how many of your new clients last month came from the Fresha marketplace rather than from your own profile, and multiply. That number, added to the subscription, is your real Fresha cost. You can model it in the <Link to="/tools/booking-app-fee-calculator" className="underline underline-offset-2">booking app fee calculator</Link>.
                </p>
              </div>
            </motion.div>
          </div>
        </section>

        {/* ── Key differences ── */}
        <section id="difference" className="scroll-mt-20 py-14 sm:py-20 px-4" style={{ background: '#F9FAFB' }}>
          <div className="max-w-4xl mx-auto">
            <motion.div {...fadeUp()} className="text-center mb-12">
              <h2 style={H2_STYLE}>
                The Fundamental Difference
              </h2>
            </motion.div>
            <div className="grid sm:grid-cols-2 gap-6">
              <motion.div {...fadeUp()} className="bg-white rounded-2xl p-6 border border-gray-200">
                <h3 className="font-bold text-gray-900 text-base mb-3">Fresha is a marketplace</h3>
                <p className="text-sm text-gray-500 leading-relaxed">
                  Fresha works by listing your business on the Fresha platform. Clients can discover you through Fresha's directory and book through Fresha's interface. This is powerful for client discovery, especially if you're a new business without an existing following.
                </p>
                <p className="text-sm text-gray-500 leading-relaxed mt-3">
                  The tradeoff: the booking experience lives within Fresha's ecosystem. Your clients are booking on Fresha, not exclusively on your own branded page.
                </p>
              </motion.div>
              <motion.div {...fadeUp(0.08)} className="bg-white rounded-2xl p-6 border-2" style={{ borderColor: PINK }}>
                <h3 className="font-bold text-gray-900 text-base mb-3" style={{ color: PINK }}>Nelsy is your own branded booking tool</h3>
                <p className="text-sm text-gray-500 leading-relaxed">
                  Nelsy gives you a booking page that belongs to your business, not to a marketplace. When clients book through your Nelsy link, they're booking with you directly. Your brand, your link, your client relationships.
                </p>
                <p className="text-sm text-gray-500 leading-relaxed mt-3">
                  This is especially valuable for nail techs who already have an Instagram audience. Your followers know you: they don't need a marketplace to find you. They need a simple way to book and pay.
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
                <h3 className="font-bold text-gray-700 text-base mb-4">Fresha may be a better fit if…</h3>
                <ul className="space-y-3">
                  {[
                    'You\'re a new nail tech without an existing social audience and want marketplace discovery',
                    'You run a salon or studio with multiple team members',
                    'You want clients to be able to find you through a booking directory',
                    'Your clients aren\'t coming primarily from Instagram or TikTok',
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
                    'You\'re an independent nail tech with an Instagram or TikTok following',
                    'You want clients to book directly through your own branded page',
                    'You want to require deposits so a booking is a real commitment',
                    'You want a booking experience that feels like you, not a third-party platform',
                    'You want a flat-rate subscription with no booking commissions',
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
              <h2 style={H2_STYLE} className="mb-5">When to Stay with Fresha</h2>
              <p className="text-gray-600 leading-relaxed mb-4">
                Fresha is the right tool for a lot of nail businesses. We would tell you to stay in these cases:
              </p>
              <ul className="space-y-3 text-sm sm:text-base text-gray-600 list-disc pl-5">
                <li><strong>Price is your first criterion.</strong> At €14.95 a month, the Independent plan costs less than Nelsy. If you take few marketplace clients and the lowest subscription matters most, Fresha wins on that point.</li>
                <li><strong>Your clients answer texts, not emails.</strong> Fresha includes 20 free texts a month on the Independent plan. Nelsy has no SMS. If your clients tend to miss emails, this alone can decide it.</li>
                <li><strong>You work with other techs.</strong> Fresha's Team plan is priced per team member. Nelsy has no staff calendars and is not built for salons.</li>
                <li><strong>You are just starting out.</strong> With no following yet, a directory where people search for nail services near them can bring first bookings that a link in bio cannot.</li>
              </ul>
            </motion.div>
          </div>
        </section>

        {/* ── How to move ── */}
        <section id="switch" className="scroll-mt-20 py-14 sm:py-20 bg-white px-4">
          <div className="max-w-3xl mx-auto">
            <motion.div {...fadeUp()} className="mb-8">
              <h2 style={H2_STYLE} className="mb-4">How to Move from Fresha to Nelsy</h2>
              <p className="text-gray-600 leading-relaxed">
                If the comparison points you towards Nelsy, here is a calm way to change without dropping a single appointment. You can try a client's view first on the <Link to="/demo" className="underline underline-offset-2">demo booking page</Link>.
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
          </div>
        </section>

        {/* ── FAQ ── */}
        <section id="faq" className="scroll-mt-20 py-14 sm:py-20 px-4" style={{ background: '#F9FAFB' }}>
          <div className="max-w-3xl mx-auto">
            <motion.div {...fadeUp()}>
              <h2 style={H2_STYLE} className="mb-6 text-center">Fresha vs Nelsy: FAQ</h2>
              <div className="space-y-4">
                {FAQ.map((item) => (
                  <div key={item.q} className="bg-white rounded-xl p-5 border border-gray-200">
                    <h3 className="font-bold text-gray-900 mb-2 text-sm sm:text-base">{item.q}</h3>
                    <p className="text-sm text-gray-500 leading-relaxed break-words">{item.a}</p>
                  </div>
                ))}
              </div>
              <p className="text-sm text-gray-500 leading-relaxed mt-6 text-center">
                Comparing more than two tools? Our <Link to="/best-booking-app-for-nail-techs" className="underline underline-offset-2">best booking app for nail techs</Link> guide puts eight of them side by side.
              </p>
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
              Try Nelsy free for 14 days.
            </motion.h2>
            <motion.p {...fadeUp(0.06)} className="text-base sm:text-xl text-white/80 mb-8 max-w-lg mx-auto">
              Set up your branded booking page, add it to your Instagram bio and start collecting deposits, without leaving your clients to a marketplace.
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
              <Link to="/booksy-alternative-nail-techs" className="text-sm font-medium text-gray-600 hover:text-gray-900 underline underline-offset-2">
                Booksy Alternative for Nail Techs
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
