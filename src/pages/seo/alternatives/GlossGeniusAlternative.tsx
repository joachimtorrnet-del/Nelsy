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
const ROUTE = '/glossgenius-alternative-nail-techs';
const COMPETITOR = 'GlossGenius';

// Every GlossGenius figure on this page is quoted from the vendor's own page, checked 1 December 2026.
const SOURCE_URL = 'https://glossgenius.com/pricing';
const SOURCE_LABEL = 'glossgenius.com/pricing';
const CHECKED = '1 December 2026';

const TITLE = 'GlossGenius Alternative for Nail Techs: Nelsy vs GlossGenius';
const DESCRIPTION = `Nelsy vs GlossGenius for solo nail techs: $${PLANS.independent.monthly} vs $28 a month, card fees, deposits, reminders and booking page. GlossGenius prices checked 1 Dec 2026.`;

const fadeUp = (delay = 0) => ({
  initial: { opacity: 0, y: 16 },
  whileInView: { opacity: 1, y: 0 },
  viewport: { once: true },
  transition: { duration: 0.45, delay },
} as const);

// One list for the visible FAQ and for the FAQPage structured data, so the two can never disagree.
const FAQ: { q: string; a: string }[] = [
  {
    q: 'Is Nelsy cheaper than GlossGenius?',
    a: `Barely, and it depends on billing. GlossGenius Standard is $28 a month or $24 a month billed annually (glossgenius.com/pricing, checked 1 December 2026). Nelsy is $${PLANS.independent.monthly} a month or $${PLANS.independent.yearly} a month billed yearly. The subscription is not a reason to switch. Card fees and the shape of the product are.`,
  },
  {
    q: 'Does GlossGenius charge a fee on new clients?',
    a: 'Its pricing page does not mention a marketplace or any fee on new clients. The fees listed are card processing, an extra 1.8% for instant payouts, and optional add-ons such as payroll and reception. Nelsy charges 0% commission and has no marketplace either.',
  },
  {
    q: 'Does GlossGenius have a free plan?',
    a: `No. Its own FAQ states that GlossGenius does not offer a free plan. It offers a 14-day free trial with no credit card required. Nelsy also has no free plan. Its ${TRIAL_DAYS}-day free trial needs a card to start, and nothing is charged during the trial.`,
  },
  {
    q: 'Can I send text reminders with Nelsy like I do with GlossGenius?',
    a: 'No. Nelsy sends an email confirmation and an email reminder 24 hours before the appointment, and nothing by text. If your clients rely on texts, that is a real reason to stay with GlossGenius.',
  },
  {
    q: 'I have one assistant. Should I move to Nelsy?',
    a: 'No. Nelsy is built for a nail tech working alone and has no staff calendars. GlossGenius Gold covers businesses with up to 9 staff, so it is the better fit as soon as a second person takes bookings.',
  },
  {
    q: 'What happens to my GlossGenius booking website if I leave?',
    a: 'It is part of your GlossGenius subscription, so plan for it to stop when you cancel, and ask GlossGenius what happens to the address. This is why the last step of a move is replacing the link everywhere you posted it before you cancel.',
  },
  {
    q: 'Is GlossGenius only available in the US?',
    a: 'Its pricing page shows prices in US dollars and does not say which countries its payment processing covers (glossgenius.com/pricing, checked 1 December 2026). If you work outside the United States, confirm with GlossGenius before you build your booking flow on it.',
  },
  {
    q: 'What are the other GlossGenius alternatives for nail techs?',
    a: 'Besides Nelsy, we have compared Fresha, Booksy, Vagaro, Square Appointments and Acuity Scheduling for nail techs, each on its own page with figures from the vendor\'s pricing page. A marketplace app suits you if you need new clients to find you. A direct booking page suits you if your clients already come from your own links.',
  },
];

const JSON_LD = [
  {
    '@context': 'https://schema.org',
    '@type': 'WebPage',
    name: TITLE,
    description: DESCRIPTION,
    url: `https://getnelsy.com${ROUTE}`,
    datePublished: '2026-12-01',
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
      { '@type': 'ListItem', position: 2, name: 'GlossGenius Alternative for Nail Techs', item: `https://getnelsy.com${ROUTE}` },
    ],
  },
  {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    mainEntity: FAQ.map((f) => ({ '@type': 'Question', name: f.q, acceptedAnswer: { '@type': 'Answer', text: f.a } })),
  },
];

const TOC_ITEMS = [
  { id: 'what-glossgenius-does-well', label: 'What GlossGenius does well, and who it is built for' },
  { id: 'where-it-does-not-fit', label: 'Where GlossGenius is more than a solo nail tech needs' },
  { id: 'comparison-table', label: 'GlossGenius vs Nelsy: comparison table' },
  { id: 'same-price-different-shape', label: 'Same price, different shape' },
  { id: 'what-nelsy-looks-like', label: 'What Nelsy looks like' },
  { id: 'stay-or-switch', label: 'Stay with GlossGenius, or move to Nelsy?' },
  { id: 'how-to-move', label: 'How to move from GlossGenius to Nelsy' },
  { id: 'other-alternatives', label: 'Other GlossGenius alternatives' },
  { id: 'faq', label: 'FAQ' },
];

const SECTIONS: { id: string; title: string; paragraphs: string[] }[] = [
  {
    id: 'what-glossgenius-does-well',
    title: 'What GlossGenius does well, and who it is built for',
    paragraphs: [
      'GlossGenius is a business suite for beauty and wellness professionals. Its pricing page lists three beauty plans: Standard at $28 a month ($24 a month billed annually), Gold at $56 ($48 billed annually) and Platinum at $168 ($148 billed annually). Standard is described as essential tools for businesses just starting out, Gold is aimed at businesses with up to 9 staff, and Platinum at teams of 10 or more.',
      'Even the Standard plan is broad. Its listed key features are a custom booking website, unlimited client notifications, email and text marketing, inventory and retail management, and packages and memberships. Gold adds forms and waivers, Google booking and reviews, an automated waitlist and time tracking. There are paid add-ons for payroll ($40 a month plus $6 per seat) and a reception service ($50 a month).',
      'That makes GlossGenius a strong choice for a beauty business that plans to grow into a team, sells retail products, or wants marketing texts and memberships under one login. It also offers a free data transfer service for people switching to it, and same-business-day payouts at no charge from Monday to Thursday.',
    ],
  },
  {
    id: 'where-it-does-not-fit',
    title: 'Where GlossGenius is more than a solo nail tech needs',
    paragraphs: [
      'If you work alone at one table, a good part of what you pay for on GlossGenius is there for somebody else. Inventory management, payroll, time tracking and room management solve problems that a one-person nail business does not have. None of it does harm, but each extra menu is one more thing between you and the two screens you use every day: your calendar and your client list.',
      'The second point is card fees. GlossGenius processes payments itself, and its pricing page lists 2.4% + $0.15 when a card is tapped, dipped or swiped, and 3.4% + $0.15 for card-on-file, online or keyed-in payments. A deposit taken at booking is an online payment, so it falls in the higher band. Nelsy does not process payments: deposits go through your own Stripe account at Stripe\'s standard rate for your country, and Nelsy adds 0% on top. Which one is cheaper for you depends on where you live and how much you take online, so compare the two rates yourself and do not rely on either company\'s summary.',
      'Third, the prices on the GlossGenius pricing page are in US dollars, and the page does not say which countries its payment processing covers. If you work outside the United States, confirm that with GlossGenius before you build your booking flow on it. Nelsy shows prices to clients in your own currency and follows your time zone. Where Stripe is not available, clients can still book and pay at your studio.',
    ],
  },
  {
    id: 'same-price-different-shape',
    title: 'Same price, different shape',
    paragraphs: [
      `Put side by side, the two subscriptions are within a few dollars: GlossGenius Standard is $28 a month or $24 billed annually, Nelsy is $${PLANS.independent.monthly} a month or $${PLANS.independent.yearly} billed yearly. Neither has a free plan, and both let you try the product for two weeks without a credit card. So do not switch to save money on the subscription. You will not.`,
      'Switch, or do not, because of shape. GlossGenius is a wide suite with one corner you use. Nelsy is a single page for your link in bio, with booking, deposits, an email reminder and a client list behind it, and nothing aimed at salons. Some nail techs find the wide suite reassuring. Others find they open four features out of forty. Knowing which one you are is most of the decision.',
    ],
  },
];

// GlossGenius cells: glossgenius.com/pricing, checked 1 December 2026. Nelsy cells: src/lib/plans.ts.
const COMPARISON_ROWS: { feature: string; competitor: string; nelsy: string }[] = [
  {
    feature: 'Price for one person',
    competitor: 'Standard: $28/month, or $24/month billed annually',
    nelsy: `$${PLANS.independent.monthly}/month, or $${PLANS.independent.yearly}/month billed yearly ($${PLANS.independent.yearlyTotal} a year)`,
  },
  {
    feature: 'Free plan or trial',
    competitor: 'No free plan. 14-day free trial, no credit card required',
    nelsy: `No free plan. ${TRIAL_DAYS}-day free trial, card required to start`,
  },
  {
    feature: 'Deposits',
    competitor: 'Built-in deposits listed among booking features',
    nelsy: 'Per service: pay on arrival, a deposit, or full payment at booking',
  },
  {
    feature: 'Fee on new clients',
    competitor: 'None mentioned on the pricing page',
    nelsy: '0% Nelsy commission',
  },
  {
    feature: 'Card fees',
    competitor: '2.4% + $0.15 in person. 3.4% + $0.15 online or card on file',
    nelsy: 'Stripe\'s standard processing fees, paid to Stripe',
  },
  {
    feature: 'Own branded page',
    competitor: 'Custom booking website listed on Standard',
    nelsy: 'Your own page with templates, photos and colours',
  },
  {
    feature: 'Marketplace',
    competitor: 'No marketplace described. Google booking is listed from Gold',
    nelsy: 'None. Clients arrive from your own links',
  },
  {
    feature: 'Reminders',
    competitor: 'Appointment reminders and confirmations, unlimited client notifications, email and text marketing',
    nelsy: 'Email confirmation and an email reminder 24 hours before. No text reminders',
  },
];

const STAY: string[] = [
  'You have, or plan to hire, staff. Nelsy has no staff calendars.',
  'You sell retail products and want inventory tracked in the same system.',
  'Text messages matter to you: GlossGenius includes text marketing, Nelsy sends email only.',
  'You want memberships, packages, forms or waivers.',
  'You like having checkout and booking handled by one provider.',
];

const SWITCH: string[] = [
  'You work alone and want one page in your Instagram or TikTok bio, not a suite.',
  'You want to choose pay on arrival, deposit or full payment service by service.',
  'You prefer money to land in your own Stripe account, with 0% taken by the booking tool.',
  'You work outside the US and want prices shown in your own currency.',
  'Email reminders are enough for your clients.',
];

const STEPS: { title: string; text: string }[] = [
  {
    title: 'Export your client list first',
    text: 'Before you change anything, download your clients from GlossGenius, or ask their support how to get the file. Keep it somewhere safe. It is your record whatever tool you use next. In Nelsy your client list fills up as people book, and you can add a booking yourself for anyone who arranges by message.',
  },
  {
    title: 'Recreate your services',
    text: 'Add each service to Nelsy with its duration and price, then pick its payment rule: pay on arrival, deposit or full payment. This is a good moment to drop the services nobody books.',
  },
  {
    title: 'Carry over the appointments already booked',
    text: 'Enter the appointments still ahead of you by hand so your calendar is complete, and set your cancellation window, minimum notice and buffer.',
  },
  {
    title: 'Replace the link in your bio',
    text: 'Swap the GlossGenius link for your Nelsy page on Instagram, TikTok and anywhere else it lives, such as highlights and pinned posts. Run both for a quiet week, then cancel the old plan once the last old booking has passed.',
  },
];

// Other tools a nail tech can weigh up. Each link goes to a page with its own dated source.
const OTHER_INTRO: string[] = [
  'Nelsy is one option, not the only one. If you are looking beyond GlossGenius, it is probably for one of three reasons: you want a marketplace that brings new clients, a different kind of bill, or a tool that covers your country. Which one it is decides where to look.',
  'Fresha lists plans from €14.95 a month plus a one-time fee on new marketplace clients, and Booksy lists $29.99 a month in the US plus 30% of a Boost client\'s first visit (official pricing pages, checked 23 November 2026). Each link goes to a page that quotes the vendor\'s own pricing page, with the date it was checked.',
];

const OTHER_ALTERNATIVES: { to: string; name: string; text: string }[] = [
  { to: '/fresha-alternative-nail-techs', name: 'Fresha', text: 'the Independent plan and the one-time fee on new marketplace clients.' },
  { to: '/booksy-alternative-nail-techs', name: 'Booksy', text: 'the monthly price and the optional Boost fee on a new client\'s first visit.' },
  { to: '/vagaro-alternative-nail-techs', name: 'Vagaro', text: 'the base price, the paid add-ons and the marketplace.' },
  { to: '/square-appointments-alternative-nail-techs', name: 'Square Appointments', text: 'the plans, the card fee on each payment and where deposits and no-show rules sit.' },
  { to: '/acuity-alternative-nail-techs', name: 'Acuity Scheduling', text: 'the plans by number of calendars, deposits and where text reminders start.' },
];

const OTHER_GUIDE = { to: '/blog/how-to-switch-nail-booking-software', label: 'how to switch nail booking software without losing clients' };

const RELATED: { to: string; label: string }[] = [
  { to: '/best-booking-app-for-nail-techs', label: 'Best Booking Apps for Nail Techs' },
  { to: '/pricing', label: 'Nelsy Pricing' },
  { to: '/nail-tech-deposits', label: 'How to Collect Deposits' },
  { to: '/instagram-booking-for-nail-techs', label: 'Instagram Booking for Nail Techs' },
];

function ContentSection({ id, title, paragraphs }: { id: string; title: string; paragraphs: string[] }) {
  return (
    <div id={id} className="scroll-mt-20">
      <motion.div {...fadeUp()}>
        <h2 className="text-xl sm:text-2xl font-bold text-gray-900 mb-4">{title}</h2>
        <div className="space-y-4">
          {paragraphs.map((text) => (
            <p key={text.slice(0, 40)} className="text-gray-600 leading-relaxed">{text}</p>
          ))}
        </div>
      </motion.div>
    </div>
  );
}

export default function GlossGeniusAlternative() {
  useEffect(() => {
    document.dispatchEvent(new Event('render-complete'));
  }, []);

  return (
    <div className="font-sans min-h-screen bg-white antialiased">
      <SEOMeta title={TITLE} description={DESCRIPTION} canonical={ROUTE} jsonLd={JSON_LD} />
      <SiteNav />
      <div style={{ paddingTop: 56 }}>
        <Breadcrumb items={[{ label: 'Home', href: '/' }, { label: 'GlossGenius Alternative for Nail Techs' }]} />

        {/* ── Disclosure ── */}
        <div className="bg-amber-50 border-b border-amber-200 px-4 py-3">
          <p className="max-w-6xl mx-auto text-xs text-amber-800 text-center">
            <strong>Transparency:</strong> This page is published by Nelsy, so read it knowing we have a side. GlossGenius figures come from glossgenius.com/pricing, checked 1 December 2026. Plans change: confirm on their site before you decide.
          </p>
        </div>

        {/* ── Hero ── */}
        <section style={{ background: 'linear-gradient(135deg, #FFF7FA 0%, #FFFFFF 60%)' }} className="px-4 pt-10 pb-12">
          <div className="max-w-3xl mx-auto">
            <motion.p initial={{ opacity: 0 }} animate={{ opacity: 1 }}
              style={{ fontSize: 11, fontWeight: 700, letterSpacing: '0.14em', color: PINK, marginBottom: 12, textTransform: 'uppercase' }}>
              GLOSSGENIUS vs NELSY · CHECKED 1 DECEMBER 2026
            </motion.p>
            <motion.h1 initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.45 }}
              style={{ fontSize: 'clamp(1.9rem, 5.5vw, 3rem)', fontWeight: 900, color: '#0D0D0D', lineHeight: 1.08, letterSpacing: '-0.03em', marginBottom: 16 }}>
              Nelsy vs GlossGenius:{' '}
              <span style={{ color: PINK }}>A GlossGenius Alternative for Solo Nail Techs.</span>
            </motion.h1>
            <motion.p initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.1 }}
              className="text-base sm:text-lg text-gray-500 leading-relaxed">
              GlossGenius and Nelsy cost almost the same for one person, so price is not the reason to choose between them. The real question is how much software you want around your bookings. This page lays out both, with GlossGenius figures quoted from its own pricing page.
            </motion.p>
          </div>
        </section>

        {/* ── Main content ── */}
        <section className="py-10 px-4">
          <div className="max-w-3xl mx-auto space-y-14">

            <ShortAnswer>
              Nelsy is a GlossGenius alternative for solo nail techs who want one booking page, not a full business suite. The price is almost the same: GlossGenius Standard is $28 a month, or $24 a month billed annually ({SOURCE_LABEL}, checked {CHECKED}), and Nelsy is ${PLANS.independent.monthly} a month, or ${PLANS.independent.yearly} a month billed yearly. Nelsy sends email reminders only and takes 0% commission (standard payment processing fees apply).
            </ShortAnswer>

            <TableOfContents items={TOC_ITEMS} />

            <ContentSection {...SECTIONS[0]} />
            <ContentSection {...SECTIONS[1]} />

            {/* Comparison table */}
            <div id="comparison-table" className="scroll-mt-20">
              <motion.div {...fadeUp()}>
                <h2 className="text-xl sm:text-2xl font-bold text-gray-900 mb-2">GlossGenius vs Nelsy: comparison table</h2>
                <p className="text-gray-500 text-sm mb-5">
                  GlossGenius column: quoted from{' '}
                  <a href={SOURCE_URL} target="_blank" rel="nofollow noopener noreferrer" className="underline underline-offset-2">{SOURCE_LABEL}</a>
                  , checked {CHECKED}. Nelsy column: see <Link to="/pricing" className="underline underline-offset-2">Nelsy pricing</Link>. Card processing fees apply on both.
                </p>
                <div className="overflow-x-auto -mx-4 sm:mx-0">
                  <div className="min-w-[540px] sm:min-w-0 px-4 sm:px-0">
                    <div className="rounded-2xl overflow-hidden border border-gray-200 shadow-sm">
                      {/* A real table, so search engines and screen readers read it as one */}
                      <table className="w-full border-collapse text-left">
                        <caption className="sr-only">GlossGenius Standard compared with Nelsy for one independent nail tech</caption>
                        <thead>
                          <tr className="bg-gray-50 border-b border-gray-200">
                            <th scope="col" className="w-1/4 px-4 py-3 text-xs font-bold text-gray-500 uppercase tracking-wide">Criteria</th>
                            <th scope="col" className="px-3 py-3 text-xs font-bold text-gray-500 uppercase tracking-wide">{COMPETITOR}</th>
                            <th scope="col" className="px-3 py-3 text-xs font-bold uppercase tracking-wide" style={{ backgroundColor: '#FFF0F8', color: PINK }}>Nelsy</th>
                          </tr>
                        </thead>
                        <tbody>
                          {COMPARISON_ROWS.map((row, i) => (
                            <tr key={row.feature} className={`border-b border-gray-100 last:border-0 align-top ${i % 2 === 0 ? 'bg-white' : 'bg-gray-50/30'}`}>
                              <th scope="row" className="px-4 py-3.5 text-xs sm:text-sm text-gray-900 font-semibold leading-snug">{row.feature}</th>
                              <td className="px-3 py-3.5 text-xs sm:text-sm text-gray-600 leading-snug">{row.competitor}</td>
                              <td className="px-3 py-3.5 text-xs sm:text-sm text-gray-600 leading-snug" style={{ backgroundColor: 'rgba(245,43,140,0.03)' }}>{row.nelsy}</td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  </div>
                </div>
              </motion.div>
            </div>

            <ContentSection {...SECTIONS[2]} />

            {/* Real captures of the product */}
            <motion.div {...fadeUp()}>
              <ProductShots />
            </motion.div>

            {/* Stay or switch */}
            <div id="stay-or-switch" className="scroll-mt-20">
              <motion.div {...fadeUp()}>
                <h2 className="text-xl sm:text-2xl font-bold text-gray-900 mb-5">Stay with GlossGenius, or move to Nelsy?</h2>
                <div className="grid sm:grid-cols-2 gap-4">
                  <div className="bg-gray-50 rounded-2xl p-5 border border-gray-200">
                    <h3 className="font-bold text-gray-700 text-base mb-4">When to stay with {COMPETITOR}</h3>
                    <ul className="space-y-3">
                      {STAY.map((item) => (
                        <li key={item} className="flex items-start gap-2 text-sm text-gray-600">
                          <span className="mt-0.5 text-gray-400 flex-shrink-0">→</span>
                          {item}
                        </li>
                      ))}
                    </ul>
                  </div>
                  <div className="rounded-2xl p-5 border-2" style={{ backgroundColor: '#FFF7FA', borderColor: PINK }}>
                    <h3 className="font-bold text-base mb-4" style={{ color: PINK }}>When Nelsy fits better</h3>
                    <ul className="space-y-3">
                      {SWITCH.map((item) => (
                        <li key={item} className="flex items-start gap-2 text-sm text-gray-600">
                          <span className="flex-shrink-0 w-4 h-4 rounded-full text-white text-xs font-bold flex items-center justify-center mt-0.5" style={{ backgroundColor: PINK }}>✓</span>
                          {item}
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>
              </motion.div>
            </div>

            {/* How to move */}
            <div id="how-to-move" className="scroll-mt-20">
              <motion.div {...fadeUp()}>
                <h2 className="text-xl sm:text-2xl font-bold text-gray-900 mb-5">How to move from GlossGenius to Nelsy</h2>
                <ol className="space-y-4">
                  {STEPS.map((step, i) => (
                    <li key={step.title} className="flex gap-4 items-start">
                      <span className="flex-shrink-0 w-7 h-7 rounded-full text-white text-sm font-bold flex items-center justify-center" style={{ backgroundColor: PINK }}>{i + 1}</span>
                      <div>
                        <h3 className="font-semibold text-gray-900 text-sm">{step.title}</h3>
                        <p className="text-sm text-gray-500 leading-relaxed mt-0.5">{step.text}</p>
                      </div>
                    </li>
                  ))}
                </ol>
              </motion.div>
            </div>

            {/* Other alternatives */}
            <div id="other-alternatives" className="scroll-mt-20">
              <motion.div {...fadeUp()}>
                <h2 className="text-xl sm:text-2xl font-bold text-gray-900 mb-4">Other {COMPETITOR} alternatives for nail techs</h2>
                <div className="space-y-4">
                  {OTHER_INTRO.map((text) => (
                    <p key={text.slice(0, 40)} className="text-gray-600 leading-relaxed">{text}</p>
                  ))}
                </div>
                <ul className="mt-5 space-y-3">
                  {OTHER_ALTERNATIVES.map((alt) => (
                    <li key={alt.to} className="flex items-start gap-2 text-sm text-gray-600 leading-relaxed">
                      <span className="mt-0.5 text-gray-400 flex-shrink-0">→</span>
                      <span>
                        <Link to={alt.to} className="font-semibold text-gray-900 underline underline-offset-2">{alt.name}</Link>: {alt.text}
                      </span>
                    </li>
                  ))}
                </ul>
                <p className="text-gray-600 leading-relaxed mt-5">
                  All of them sit side by side in our{' '}
                  <Link to="/best-booking-app-for-nail-techs" className="underline underline-offset-2 text-gray-900 font-medium">guide to the best booking apps for nail techs</Link>
                  . Before you decide, read{' '}
                  <Link to={OTHER_GUIDE.to} className="underline underline-offset-2 text-gray-900 font-medium">{OTHER_GUIDE.label}</Link>.
                </p>
              </motion.div>
            </div>

            {/* FAQ */}
            <div id="faq" className="scroll-mt-20">
              <motion.div {...fadeUp()}>
                <h2 className="text-xl sm:text-2xl font-bold text-gray-900 mb-5">FAQ</h2>
                <div className="space-y-4">
                  {FAQ.map((item) => (
                    <div key={item.q} className="bg-white rounded-xl p-5 border border-gray-200">
                      <h3 className="font-bold text-gray-900 mb-2 text-sm">{item.q}</h3>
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
              One page, one link, your nails.
            </motion.h2>
            <motion.p {...fadeUp(0.06)} className="text-base sm:text-lg text-white/80 mb-8 max-w-lg mx-auto">
              Set up your services, choose a deposit rule and put the link in your bio. If it is not for you, your GlossGenius account is still there.
            </motion.p>
            <motion.div {...fadeUp(0.12)}>
              <SeoCTA label={`Start your ${TRIAL_DAYS}-day free trial →`} position="footer_cta" variant="primary-dark" />
            </motion.div>
            <motion.p {...fadeUp(0.18)} className="mt-5 text-xs text-white/60">
              $0 today · Cancel anytime · 0% Nelsy commission
            </motion.p>
          </div>
        </section>

        {/* ── Related ── */}
        <section className="py-10 px-4 bg-white border-t border-gray-100">
          <div className="max-w-3xl mx-auto">
            <p className="text-xs font-bold tracking-widest text-gray-400 uppercase mb-4">KEEP READING</p>
            <ul className="flex flex-wrap gap-x-5 gap-y-2">
              {RELATED.map((link) => (
                <li key={link.to}>
                  <Link to={link.to} className="text-sm font-medium text-gray-600 hover:text-gray-900 underline underline-offset-2">
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        </section>
      </div>
      <SiteFooter />
    </div>
  );
}
