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
const ROUTE = '/setmore-alternative-nail-techs';
const COMPETITOR = 'Setmore';

// Every Setmore figure on this page is quoted from the vendor's own page, checked 1 December 2026.
const SOURCE_URL = 'https://www.setmore.com/pricing';
const SOURCE_LABEL = 'setmore.com/pricing';
const CHECKED = '1 December 2026';

const TITLE = 'Setmore Alternative for Nail Techs: Nelsy vs Setmore (2026)';
const DESCRIPTION = `Nelsy vs Setmore for nail techs: Setmore has a $0 plan but deposits are on Pro. Nelsy is $${PLANS.independent.monthly} a month, deposits included. Reminders and branding compared.`;

const fadeUp = (delay = 0) => ({
  initial: { opacity: 0, y: 16 },
  whileInView: { opacity: 1, y: 0 },
  viewport: { once: true },
  transition: { duration: 0.45, delay },
} as const);

// One list for the visible FAQ and for the FAQPage structured data, so the two can never disagree.
const FAQ: { q: string; a: string }[] = [
  {
    q: 'Is Setmore free for nail techs?',
    a: 'Yes, there is a Free plan at $0 per user per month for up to 4 users, with unlimited appointments, online payments and email reminders (setmore.com/pricing, checked 1 December 2026). Deposits, SMS reminders and removing Setmore branding are marked as Pro features.',
  },
  {
    q: 'How much is Setmore Pro?',
    a: 'We cannot give one reliable figure. On 1 December 2026 the pricing page showed $5 per user per month for annual billing, an unlabelled $12 next to it, and $125 per user per month in the comparison table. Check the current price on Setmore\'s own site.',
  },
  {
    q: 'Can I take a deposit on Setmore\'s free plan?',
    a: 'The pricing table marks deposits as not available on Free and available on Pro. Online payments are listed on both, so on Free you could charge a service in full, but not a partial deposit.',
  },
  {
    q: 'Is Nelsy more expensive than Setmore?',
    a: `Compared with Setmore Free, yes: Nelsy is $${PLANS.independent.monthly} a month, or $${PLANS.independent.yearly} billed yearly, and has no free plan. Compared with Setmore Pro, probably yes as well, though Setmore's displayed Pro price was inconsistent when we checked. Nelsy's case rests on the branded page and deposits being included, not on being cheapest.`,
  },
  {
    q: 'Does Nelsy send SMS reminders?',
    a: 'No. Nelsy sends an email confirmation and an email reminder 24 hours before the appointment. Setmore Pro includes SMS reminders, with availability that varies by country according to its page.',
  },
  {
    q: 'Can a small team use Nelsy instead of Setmore?',
    a: 'No. Nelsy has no staff calendars and is built for one nail tech. Setmore Free allows up to 4 users, which makes it the better pick for a shared studio.',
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
      { '@type': 'ListItem', position: 2, name: 'Setmore Alternative for Nail Techs', item: `https://getnelsy.com${ROUTE}` },
    ],
  },
  {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    mainEntity: FAQ.map((f) => ({ '@type': 'Question', name: f.q, acceptedAnswer: { '@type': 'Answer', text: f.a } })),
  },
];

const TOC_ITEMS = [
  { id: 'what-setmore-does-well', label: 'What Setmore does well, and who it is built for' },
  { id: 'where-it-does-not-fit', label: 'Where Setmore does not fit an independent nail tech' },
  { id: 'comparison-table', label: 'Setmore vs Nelsy: comparison table' },
  { id: 'setmore-price', label: 'What we could confirm about Setmore\'s Pro price' },
  { id: 'what-nelsy-looks-like', label: 'What Nelsy looks like' },
  { id: 'stay-or-switch', label: 'Stay with Setmore, or try Nelsy?' },
  { id: 'how-to-move', label: 'How to move from Setmore to Nelsy' },
  { id: 'faq', label: 'FAQ' },
];

const SECTIONS: { id: string; title: string; paragraphs: string[] }[] = [
  {
    id: 'what-setmore-does-well',
    title: 'What Setmore does well, and who it is built for',
    paragraphs: [
      'Setmore is appointment software for any business that takes bookings. It has two main plans, Free and Pro, plus an enterprise option on request. Free costs $0 per user per month for up to 4 users. According to its pricing page it includes unlimited appointments, online and in-person payments, a branded booking page with a custom URL and QR code, email reminders and confirmations, and mobile and desktop apps.',
      'That is a lot for nothing. Payments run through a processor you connect: the page lists Square, Stripe and PayPal, among others. Pro adds deposits, SMS reminders with 500 SMS credits a month per team member, recurring appointments, booking forms, two-way calendar sync, Google review requests and the removal of Setmore branding from your booking page. Setmore says you can try Pro risk-free for 30 days and ask for a refund if you are not satisfied, which is a refund window, not a free trial.',
      'Setmore is a sound choice for a small team that wants shared calendars at no cost, or for a solo pro who needs a calendar, a link and email reminders and nothing else.',
    ],
  },
  {
    id: 'where-it-does-not-fit',
    title: 'Where Setmore does not fit an independent nail tech',
    paragraphs: [
      'For a nail tech, the dividing line between Free and Pro falls in an awkward place. The pricing table marks deposits as not included on Free. Online payments are listed on both plans, but the partial deposit that most nail techs use to hold a slot is a Pro feature. So is removing Setmore\'s branding from the page your followers see.',
      'The booking page itself is a general one. It has to work as well for a consultant as for a nail artist, so it leads with services and time slots. A nail tech sells with pictures. If your sets are what convince people, you want the page they reach from your bio to show them, in your colours, before it asks for a date.',
      'And like any tool made for every trade, Setmore carries features that will never apply to you: video appointments, team collaboration, API access, integrations with sales and email software. They cost you nothing on the free plan. They do mean the product will keep growing in directions that have little to do with nails.',
    ],
  },
  {
    id: 'setmore-price',
    title: 'What we could confirm about Setmore\'s Pro price',
    paragraphs: [
      'We would normally quote the price and move on. Here we cannot do it cleanly. On 1 December 2026, Setmore\'s pricing page showed Pro as $5 per user per month with a note marking it as annual pricing. The Pro card also showed the figures $12 and $5 per user per month without saying which billing period $12 belongs to. And the plan comparison table lower on the same page displayed a subscription line of $125 per user per month for Pro, which matches neither.',
      `Our reading is that $5 is the annual-billing rate and that the other figures need explaining by Setmore, not by us. Please check the current Pro price on setmore.com before you compare. If Pro is in the range the page mostly suggests, it costs less than Nelsy, which is $${PLANS.independent.monthly} a month or $${PLANS.independent.yearly} a month billed yearly, and you should choose on fit, not on price.`,
    ],
  },
];

// Setmore cells: setmore.com/pricing, checked 1 December 2026. Nelsy cells: src/lib/plans.ts.
const COMPARISON_ROWS: { feature: string; competitor: string; nelsy: string }[] = [
  {
    feature: 'Price for one person',
    competitor: 'Free: $0 per user/month (up to 4 users). Pro: shown as $5 per user/month on annual billing, with conflicting figures elsewhere on the page. Check with Setmore',
    nelsy: `$${PLANS.independent.monthly}/month, or $${PLANS.independent.yearly}/month billed yearly`,
  },
  {
    feature: 'Free plan or trial',
    competitor: 'Free plan. Pro: 30-day refund window, not a free trial',
    nelsy: `No free plan. ${TRIAL_DAYS}-day free trial, card required to start`,
  },
  {
    feature: 'Deposits',
    competitor: 'Not on Free. Included on Pro',
    nelsy: 'Included: per service, deposit, full payment or pay on arrival',
  },
  {
    feature: 'Fee on new clients',
    competitor: 'None mentioned',
    nelsy: '0% Nelsy commission',
  },
  {
    feature: 'Own branded page',
    competitor: 'Branded booking page with custom URL on both plans. Removing Setmore branding is Pro only',
    nelsy: 'Branded page with templates, photos and colours',
  },
  {
    feature: 'Marketplace',
    competitor: 'None mentioned',
    nelsy: 'None',
  },
  {
    feature: 'Reminders',
    competitor: 'Email reminders on both plans. SMS reminders on Pro (500 credits a month)',
    nelsy: 'Email confirmation and an email reminder 24 hours before. No SMS',
  },
];

const STAY: string[] = [
  'You take no deposits and the free plan does everything you need.',
  'You share bookings with one to three other people: Free covers up to 4 users.',
  'You want SMS reminders: Pro includes them and Nelsy has none.',
  'You need recurring appointments or two-way calendar sync.',
  'You want to connect PayPal or Square instead of Stripe.',
];

const SWITCH: string[] = [
  'Deposits are the reason you want booking software in the first place.',
  'You want a page that shows your nail work, not a general booking form.',
  'You are one person and want a single plan with no free-versus-paid line to manage.',
  'Your clients come from Instagram or TikTok and book from the link in your bio.',
];

const STEPS: { title: string; text: string }[] = [
  {
    title: 'Save your customer list',
    text: 'Find the customer export in Setmore, or ask their support. Keep the file even if you stay on Setmore Free as a backup calendar.',
  },
  {
    title: 'Set up services and deposit rules',
    text: 'Recreate each service in Nelsy with its length and price. Then do the thing you could not do on Setmore Free: attach a deposit to the services where a no-show hurts most.',
  },
  {
    title: 'Move the booked appointments',
    text: 'Add upcoming appointments to Nelsy yourself and match your opening hours, buffer and notice period. Clients with a booking already in Setmore do not need to do anything.',
  },
  {
    title: 'Replace the link and the QR code',
    text: 'Update the link in your Instagram and TikTok bio. If you printed Setmore\'s QR code on a card or a mirror sticker, replace that too, since it will keep sending people to the old page.',
  },
];

const RELATED: { to: string; label: string }[] = [
  { to: '/nail-tech-deposits', label: 'How to Collect Deposits' },
  { to: '/pricing', label: 'Nelsy Pricing' },
  { to: '/tools', label: 'Free Tools for Nail Techs' },
  { to: '/best-booking-app-for-nail-techs', label: 'Best Booking Apps for Nail Techs' },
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

export default function SetmoreAlternative() {
  useEffect(() => {
    document.dispatchEvent(new Event('render-complete'));
  }, []);

  return (
    <div className="font-sans min-h-screen bg-white antialiased">
      <SEOMeta title={TITLE} description={DESCRIPTION} canonical={ROUTE} jsonLd={JSON_LD} />
      <SiteNav />
      <div style={{ paddingTop: 56 }}>
        <Breadcrumb items={[{ label: 'Home', href: '/' }, { label: 'Setmore Alternative for Nail Techs' }]} />

        {/* ── Disclosure ── */}
        <div className="bg-amber-50 border-b border-amber-200 px-4 py-3">
          <p className="max-w-6xl mx-auto text-xs text-amber-800 text-center">
            <strong>Transparency:</strong> This page is published by Nelsy. Setmore details come from setmore.com/pricing, checked 1 December 2026. That page showed the Pro price in more than one way when we read it, so we report what it said and ask you to confirm the price with Setmore.
          </p>
        </div>

        {/* ── Hero ── */}
        <section style={{ background: 'linear-gradient(135deg, #FFF7FA 0%, #FFFFFF 60%)' }} className="px-4 pt-10 pb-12">
          <div className="max-w-3xl mx-auto">
            <motion.p initial={{ opacity: 0 }} animate={{ opacity: 1 }}
              style={{ fontSize: 11, fontWeight: 700, letterSpacing: '0.14em', color: PINK, marginBottom: 12, textTransform: 'uppercase' }}>
              SETMORE vs NELSY · CHECKED 1 DECEMBER 2026
            </motion.p>
            <motion.h1 initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.45 }}
              style={{ fontSize: 'clamp(1.9rem, 5.5vw, 3rem)', fontWeight: 900, color: '#0D0D0D', lineHeight: 1.08, letterSpacing: '-0.03em', marginBottom: 16 }}>
              Nelsy vs Setmore:{' '}
              <span style={{ color: PINK }}>A Setmore Alternative for Nail Techs Who Take Deposits.</span>
            </motion.h1>
            <motion.p initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.1 }}
              className="text-base sm:text-lg text-gray-500 leading-relaxed">
              Setmore&apos;s free plan is generous, and plenty of nail techs run on it. The catch appears the day a client does not show up: deposits sit on the paid plan. Here is what Setmore gives you at each level, what we could and could not confirm about its price, and where Nelsy is the better or worse choice.
            </motion.p>
          </div>
        </section>

        {/* ── Main content ── */}
        <section className="py-10 px-4">
          <div className="max-w-3xl mx-auto space-y-14">

            <ShortAnswer>
              Nelsy is a Setmore alternative for nail techs who want deposits included in their plan. Setmore has a Free plan at $0 per user per month for up to 4 users, but its pricing table marks deposits, SMS reminders and removing Setmore branding as Pro features ({SOURCE_LABEL}, checked {CHECKED}). Nelsy has no free plan: it costs ${PLANS.independent.monthly} a month, or ${PLANS.independent.yearly} a month billed yearly, with deposits set per service.
            </ShortAnswer>

            <TableOfContents items={TOC_ITEMS} />

            <ContentSection {...SECTIONS[0]} />
            <ContentSection {...SECTIONS[1]} />

            {/* Comparison table */}
            <div id="comparison-table" className="scroll-mt-20">
              <motion.div {...fadeUp()}>
                <h2 className="text-xl sm:text-2xl font-bold text-gray-900 mb-2">Setmore vs Nelsy: comparison table</h2>
                <p className="text-gray-500 text-sm mb-5">
                  Setmore column: quoted from{' '}
                  <a href={SOURCE_URL} target="_blank" rel="nofollow noopener noreferrer" className="underline underline-offset-2">{SOURCE_LABEL}</a>
                  , checked {CHECKED}. Nelsy column: see <Link to="/pricing" className="underline underline-offset-2">Nelsy pricing</Link>. Card processing fees apply on both.
                </p>
                <div className="overflow-x-auto -mx-4 sm:mx-0">
                  <div className="min-w-[540px] sm:min-w-0 px-4 sm:px-0">
                    <div className="rounded-2xl overflow-hidden border border-gray-200 shadow-sm">
                      {/* A real table, so search engines and screen readers read it as one */}
                      <table className="w-full border-collapse text-left">
                        <caption className="sr-only">Setmore Free and Pro compared with Nelsy for one independent nail tech</caption>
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
                <h2 className="text-xl sm:text-2xl font-bold text-gray-900 mb-5">Stay with Setmore, or try Nelsy?</h2>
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
                <h2 className="text-xl sm:text-2xl font-bold text-gray-900 mb-5">How to move from Setmore to Nelsy</h2>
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
              Deposits included, not an upgrade.
            </motion.h2>
            <motion.p {...fadeUp(0.06)} className="text-base sm:text-lg text-white/80 mb-8 max-w-lg mx-auto">
              Pick the services that need a deposit, set the amount and let the booking page ask for it.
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
