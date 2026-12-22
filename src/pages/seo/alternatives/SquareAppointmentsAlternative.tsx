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
const ROUTE = '/square-appointments-alternative-nail-techs';
const COMPETITOR = 'Square Appointments';

// Every Square Appointments figure on this page is quoted from the vendor's own page, checked 1 December 2026.
const SOURCE_URL = 'https://squareup.com/us/en/appointments/pricing';
const SOURCE_LABEL = 'squareup.com/us/en/appointments/pricing';
const CHECKED = '1 December 2026';

const TITLE = 'Square Appointments Alternative for Nail Techs: Nelsy vs Square';
const DESCRIPTION = `Nelsy vs Square Appointments for nail techs: Square Free is $0 a month, Nelsy is $${PLANS.independent.monthly} with 0% commission. Card fees, deposits and no-show rules compared.`;

const fadeUp = (delay = 0) => ({
  initial: { opacity: 0, y: 16 },
  whileInView: { opacity: 1, y: 0 },
  viewport: { once: true },
  transition: { duration: 0.45, delay },
} as const);

// One list for the visible FAQ and for the FAQPage structured data, so the two can never disagree.
const FAQ: { q: string; a: string }[] = [
  {
    q: 'Is Square Appointments really free for a solo nail tech?',
    a: 'The subscription is: Square Free is listed at $0 a month per location (squareup.com/us/en/appointments/pricing, checked 1 December 2026). You pay on each card payment instead, 2.6% + 15 cents in person and 3.3% + 30 cents online on that plan.',
  },
  {
    q: 'Can I take deposits on the free Square plan?',
    a: 'Square lists appointment deposits and prepayments as features, but the portion of the pricing page we could read does not assign them to a plan. Cancellation policy and no-show fees are listed under Square Plus at $49 a month. Ask Square to confirm what the Free plan includes before depending on it.',
  },
  {
    q: 'Is Nelsy cheaper than Square Appointments?',
    a: `Against Square Free, usually not: $0 a month is hard to beat when you take few online payments. Against Square Plus at $49 a month, Nelsy's subscription is lower at $${PLANS.independent.monthly} a month or $${PLANS.independent.yearly} billed yearly. Card fees apply on both, so compare Stripe's rate in your country with Square's.`,
  },
  {
    q: 'Can I keep my Square reader and use Nelsy for bookings?',
    a: 'Yes. Nelsy does not sell or need hardware. Clients book on your Nelsy page, any online deposit goes through Stripe, and you can record a card or cash payment taken at the studio on the booking afterwards. The two systems do not sync, so that note is manual.',
  },
  {
    q: 'Does Nelsy work for a salon with several staff?',
    a: 'No. Nelsy is for one nail tech working alone and has no staff calendars. Square Appointments, which lists unlimited staff calendars even on its Free plan, is the better choice for a team.',
  },
  {
    q: 'Does Square charge a fee on new clients?',
    a: 'The pricing page does not describe any commission or new client fee. Its costs are the plan price and the card processing rate. Nelsy also charges no commission.',
  },
  {
    q: 'What are the other Square Appointments alternatives for nail techs?',
    a: 'Besides Nelsy, we have compared Fresha, Booksy, GlossGenius, Vagaro and Acuity Scheduling for nail techs, each on its own page with figures from the vendor\'s pricing page. A marketplace app suits you if you need new clients to find you. A direct booking page suits you if your clients already come from your own links.',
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
      { '@type': 'ListItem', position: 2, name: 'Square Appointments Alternative for Nail Techs', item: `https://getnelsy.com${ROUTE}` },
    ],
  },
  {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    mainEntity: FAQ.map((f) => ({ '@type': 'Question', name: f.q, acceptedAnswer: { '@type': 'Answer', text: f.a } })),
  },
];

const TOC_ITEMS = [
  { id: 'what-square-does-well', label: 'What Square Appointments does well, and who it is built for' },
  { id: 'where-it-does-not-fit', label: 'Where Square does not fit a nail tech who books from Instagram' },
  { id: 'comparison-table', label: 'Square Appointments vs Nelsy: comparison table' },
  { id: 'the-free-plan', label: 'The $0 plan, honestly' },
  { id: 'what-nelsy-looks-like', label: 'What Nelsy looks like' },
  { id: 'stay-or-switch', label: 'Stay on Square, or switch to Nelsy?' },
  { id: 'how-to-move', label: 'How to move from Square Appointments to Nelsy' },
  { id: 'other-alternatives', label: 'Other Square Appointments alternatives' },
  { id: 'faq', label: 'FAQ' },
];

const SECTIONS: { id: string; title: string; paragraphs: string[] }[] = [
  {
    id: 'what-square-does-well',
    title: 'What Square Appointments does well, and who it is built for',
    paragraphs: [
      'Square started with card readers, and Appointments is the scheduling layer on top of that checkout. The US pricing page lists four plans, each priced per location: Square Free at $0 a month, Square Plus at $49 a month, Square Premium at $149 a month, and Square Pro with custom pricing. Plus and Premium can be tried free for 30 days.',
      'Square describes the Free plan as being for solo professionals taking payments and managing schedules. Its listed features include an online booking site and integrations, appointment reminders and unlimited staff calendars. You pay per transaction instead of per month: 2.6% + 15 cents when a card is tapped, dipped or swiped, and 3.3% + 30 cents online. On Plus those rates are 2.5% + 15 cents and 2.9% + 30 cents.',
      'If most of your income is taken in person on a reader at the end of the appointment, this is a tidy arrangement. One company handles the calendar, the tap and the payout. A nail tech who rents a table, takes walk-ins and has no interest in a bio link can stay on Square Free for years and be right to.',
    ],
  },
  {
    id: 'where-it-does-not-fit',
    title: 'Where Square does not fit a nail tech who books from Instagram',
    paragraphs: [
      'Square thinks about a business from the till outward. The booking site is there to feed the checkout. For a nail tech with a social following, the direction is reversed: the page comes first, because that is what a follower sees ten seconds after watching your Reel. She is not checking out yet. She is deciding whether your work, your prices and your free slots are worth a booking.',
      'The protection against no-shows is the other thing to read closely. On the pricing page, cancellation policy and no-show fees appear in the feature list of Square Plus, the $49 plan, and not in the list shown for Square Free. Appointment deposits and prepayments are described as features, but the part of the page we could read does not say which plan they belong to. If deposits are why you want booking software, confirm with Square whether the $0 plan covers what you need before you rely on it.',
      'Last, Square prices per location and scales toward teams: multi-staff booking on Plus, resource management and service cost tracking on Premium. Nothing wrong with that, but past the Free plan you are paying salon prices for salon features.',
    ],
  },
  {
    id: 'the-free-plan',
    title: 'The $0 plan, honestly',
    paragraphs: [
      'A free plan is not free of cost. It moves the cost into the card fee. On Square Free an online payment costs 3.3% + 30 cents. On a $30 deposit that is $1.29. On a $90 full set paid online it is $3.27. Whether that beats a subscription depends on how many payments you take online in a month and what the alternative charges.',
      `Nelsy costs $${PLANS.independent.monthly} a month, or $${PLANS.independent.yearly} a month billed yearly, and takes 0% of your payments. Online payments run through your own Stripe account at Stripe's standard rate for your country, which we do not quote here because it varies: look it up and compare it with Square's 3.3% + 30 cents. If you take only a handful of online payments a month, Square Free will very likely cost you less in total, and you should weigh the page and the deposit rules, not the price.`,
    ],
  },
];

// Square Appointments cells: squareup.com/us/en/appointments/pricing, checked 1 December 2026. Nelsy cells: src/lib/plans.ts.
const COMPARISON_ROWS: { feature: string; competitor: string; nelsy: string }[] = [
  {
    feature: 'Price for one person',
    competitor: 'Square Free: $0/month per location. Square Plus: $49/month per location',
    nelsy: `$${PLANS.independent.monthly}/month, or $${PLANS.independent.yearly}/month billed yearly`,
  },
  {
    feature: 'Free plan or trial',
    competitor: 'Free plan at $0. 30-day free trial on Plus and Premium',
    nelsy: `No free plan. ${TRIAL_DAYS}-day free trial, card required to start`,
  },
  {
    feature: 'Deposits',
    competitor: 'Appointment deposits and prepayments listed as features (plan not specified in what we could read). Cancellation policy and no-show fees listed under Plus',
    nelsy: 'Included: deposit, full payment or pay on arrival, chosen per service',
  },
  {
    feature: 'Fee on new clients',
    competitor: 'None stated on the pricing page',
    nelsy: '0% Nelsy commission',
  },
  {
    feature: 'Card fees',
    competitor: 'Free: 2.6% + 15¢ in person, 3.3% + 30¢ online. Plus: 2.5% + 15¢ and 2.9% + 30¢',
    nelsy: 'Stripe\'s standard fees for your country',
  },
  {
    feature: 'Own branded page',
    competitor: 'Online booking site. Square says you can create and customize a booking website',
    nelsy: 'A branded page made for a link in bio: templates, photos, colours',
  },
  {
    feature: 'Marketplace',
    competitor: 'No client marketplace or commission described on the pricing page',
    nelsy: 'No marketplace',
  },
  {
    feature: 'Reminders',
    competitor: 'Appointment reminders listed on Free (the page does not say text or email)',
    nelsy: 'Email confirmation and email reminder 24 hours before. No text messages',
  },
];

const STAY: string[] = [
  'You are just starting and $0 a month is what makes online booking possible at all.',
  'Most clients pay in person on a Square reader and you want calendar and till in one place.',
  'You work with other people: Square Free lists unlimited staff calendars.',
  'You need point-of-sale hardware. Nelsy has none.',
];

const SWITCH: string[] = [
  'Your bookings come from your bio link and the page is your shop window.',
  'You want deposits and cancellation rules without stepping up to a $49 plan.',
  'You would rather pay a flat subscription and 0% commission than a higher rate on every online payment.',
  'You work alone and want a tool with nothing in it for teams.',
];

const STEPS: { title: string; text: string }[] = [
  {
    title: 'Export your customers',
    text: 'Look for the customer export in your Square dashboard, or ask Square support how, and store the file. Your Square account can stay open on the $0 plan, so there is no deadline.',
  },
  {
    title: 'Recreate services with a payment rule each',
    text: 'List your services in Nelsy and decide, one by one, whether clients pay on arrival, leave a deposit or pay in full when they book. Long sets and new clients are the usual candidates for a deposit.',
  },
  {
    title: 'Decide what happens at the table',
    text: 'If you still like tapping a card on your Square reader after the appointment, keep doing it. In Nelsy you can record a cash or card payment taken at the studio so the booking shows as paid.',
  },
  {
    title: 'Point your bio at the new page',
    text: 'Replace the Square booking link in your Instagram and TikTok bio, story highlights and any printed code at your table. Add the appointments already booked to Nelsy by hand, and turn off online booking in Square so nobody books the old way.',
  },
];

// Other tools a nail tech can weigh up. Each link goes to a page with its own dated source.
const OTHER_INTRO: string[] = [
  'Nelsy is one option, not the only one. Square Appointments is a general tool for any business that takes appointments. If what you miss is a marketplace where new clients can find you, or software made for beauty work, other apps are closer to that than Nelsy is.',
  'Each link below goes to a page that quotes the vendor\'s own pricing page, with the date it was checked.',
];

const OTHER_ALTERNATIVES: { to: string; name: string; text: string }[] = [
  { to: '/fresha-alternative-nail-techs', name: 'Fresha', text: 'the Independent plan and the one-time fee on new marketplace clients.' },
  { to: '/booksy-alternative-nail-techs', name: 'Booksy', text: 'the monthly price and the optional Boost fee on a new client\'s first visit.' },
  { to: '/glossgenius-alternative-nail-techs', name: 'GlossGenius', text: 'the Standard plan, its card fees and what a full business suite adds for one person.' },
  { to: '/vagaro-alternative-nail-techs', name: 'Vagaro', text: 'the base price, the paid add-ons and the marketplace.' },
  { to: '/acuity-alternative-nail-techs', name: 'Acuity Scheduling', text: 'the plans by number of calendars, deposits and where text reminders start.' },
];

const OTHER_GUIDE = { to: '/blog/square-vs-fresha-nail-techs', label: 'Square Appointments vs Fresha for nail techs' };

const RELATED: { to: string; label: string }[] = [
  { to: '/nail-tech-deposits', label: 'How to Collect Deposits' },
  { to: '/pricing', label: 'Nelsy Pricing' },
  { to: '/best-booking-app-for-nail-techs', label: 'Best Booking Apps for Nail Techs' },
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

export default function SquareAppointmentsAlternative() {
  useEffect(() => {
    document.dispatchEvent(new Event('render-complete'));
  }, []);

  return (
    <div className="font-sans min-h-screen bg-white antialiased">
      <SEOMeta title={TITLE} description={DESCRIPTION} canonical={ROUTE} jsonLd={JSON_LD} />
      <SiteNav />
      <div style={{ paddingTop: 56 }}>
        <Breadcrumb items={[{ label: 'Home', href: '/' }, { label: 'Square Appointments Alternative for Nail Techs' }]} />

        {/* ── Disclosure ── */}
        <div className="bg-amber-50 border-b border-amber-200 px-4 py-3">
          <p className="max-w-6xl mx-auto text-xs text-amber-800 text-center">
            <strong>Transparency:</strong> Written and published by Nelsy. Square figures are quoted from squareup.com/us/en/appointments/pricing, the US pricing page, checked 1 December 2026. Parts of that page did not load in full for us, and we say so where it matters.
          </p>
        </div>

        {/* ── Hero ── */}
        <section style={{ background: 'linear-gradient(135deg, #FFF7FA 0%, #FFFFFF 60%)' }} className="px-4 pt-10 pb-12">
          <div className="max-w-3xl mx-auto">
            <motion.p initial={{ opacity: 0 }} animate={{ opacity: 1 }}
              style={{ fontSize: 11, fontWeight: 700, letterSpacing: '0.14em', color: PINK, marginBottom: 12, textTransform: 'uppercase' }}>
              SQUARE APPOINTMENTS vs NELSY · CHECKED 1 DECEMBER 2026
            </motion.p>
            <motion.h1 initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.45 }}
              style={{ fontSize: 'clamp(1.9rem, 5.5vw, 3rem)', fontWeight: 900, color: '#0D0D0D', lineHeight: 1.08, letterSpacing: '-0.03em', marginBottom: 16 }}>
              Nelsy vs Square Appointments:{' '}
              <span style={{ color: PINK }}>A Square Appointments Alternative for Nail Techs.</span>
            </motion.h1>
            <motion.p initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.1 }}
              className="text-base sm:text-lg text-gray-500 leading-relaxed">
              Square Appointments has a plan that costs $0 a month, and for many new nail techs that settles it. This page is about what happens after: when a free calendar tied to a card reader stops being the thing your Instagram followers should land on.
            </motion.p>
          </div>
        </section>

        {/* ── Main content ── */}
        <section className="py-10 px-4">
          <div className="max-w-3xl mx-auto space-y-14">

            <ShortAnswer>
              Nelsy is a Square Appointments alternative for solo nail techs who want a branded link-in-bio page. Square Free is listed at $0 a month per location, with card fees of 2.6% + 15 cents in person and 3.3% + 30 cents online ({SOURCE_LABEL}, checked {CHECKED}). Nelsy has no free plan and costs ${PLANS.independent.monthly} a month, or ${PLANS.independent.yearly} a month billed yearly, plus Stripe processing fees, with 0% Nelsy commission.
            </ShortAnswer>

            <TableOfContents items={TOC_ITEMS} />

            <ContentSection {...SECTIONS[0]} />
            <ContentSection {...SECTIONS[1]} />

            {/* Comparison table */}
            <div id="comparison-table" className="scroll-mt-20">
              <motion.div {...fadeUp()}>
                <h2 className="text-xl sm:text-2xl font-bold text-gray-900 mb-2">Square Appointments vs Nelsy: comparison table</h2>
                <p className="text-gray-500 text-sm mb-5">
                  Square column (US prices): quoted from{' '}
                  <a href={SOURCE_URL} target="_blank" rel="nofollow noopener noreferrer" className="underline underline-offset-2">{SOURCE_LABEL}</a>
                  , checked {CHECKED}. Nelsy column: see <Link to="/pricing" className="underline underline-offset-2">Nelsy pricing</Link>. Card processing fees apply on both.
                </p>
                <div className="overflow-x-auto -mx-4 sm:mx-0">
                  <div className="min-w-[540px] sm:min-w-0 px-4 sm:px-0">
                    <div className="rounded-2xl overflow-hidden border border-gray-200 shadow-sm">
                      {/* A real table, so search engines and screen readers read it as one */}
                      <table className="w-full border-collapse text-left">
                        <caption className="sr-only">Square Appointments (US pricing) compared with Nelsy for one independent nail tech</caption>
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
                <h2 className="text-xl sm:text-2xl font-bold text-gray-900 mb-5">Stay on Square, or switch to Nelsy?</h2>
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
                <h2 className="text-xl sm:text-2xl font-bold text-gray-900 mb-5">How to move from Square Appointments to Nelsy</h2>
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
              Make the page the first thing they see.
            </motion.h2>
            <motion.p {...fadeUp(0.06)} className="text-base sm:text-lg text-white/80 mb-8 max-w-lg mx-auto">
              Your sets, your prices and your open slots behind the link in your bio, with a deposit where you want one.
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
