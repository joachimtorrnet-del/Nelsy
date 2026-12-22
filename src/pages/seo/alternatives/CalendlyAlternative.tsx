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
const ROUTE = '/calendly-alternative-nail-techs';
const COMPETITOR = 'Calendly';

// Every Calendly figure on this page is quoted from the vendor's own page, checked 1 December 2026.
const SOURCE_URL = 'https://calendly.com/pricing';
const SOURCE_LABEL = 'calendly.com/pricing';
const CHECKED = '1 December 2026';

const TITLE = 'Calendly Alternative for Nail Techs: Nelsy vs Calendly (2026)';
const DESCRIPTION = `Nelsy vs Calendly for nail techs: Calendly Free has one event type and payments start at $10 a seat. Nelsy is $${PLANS.independent.monthly} a month with a menu and deposits.`;

const fadeUp = (delay = 0) => ({
  initial: { opacity: 0, y: 16 },
  whileInView: { opacity: 1, y: 0 },
  viewport: { once: true },
  transition: { duration: 0.45, delay },
} as const);

// One list for the visible FAQ and for the FAQPage structured data, so the two can never disagree.
const FAQ: { q: string; a: string }[] = [
  {
    q: 'Can I use Calendly for nail appointments?',
    a: 'You can. The Free plan gives you one event type and one calendar connection (calendly.com/pricing, checked 1 December 2026), which works if you offer a single service and take payment in person. A longer menu or deposits push you to a paid plan or to a tool built for appointments.',
  },
  {
    q: 'Is Calendly free for nail techs?',
    a: 'Calendly has a Free plan described as always free, limited to one event type. Collecting payments through Stripe or PayPal is listed under the Standard plan, shown at $10 per seat per month on the pricing page.',
  },
  {
    q: 'Can I take deposits with Calendly?',
    a: 'On Standard, the pricing page lists collecting payments at booking via Stripe and PayPal, and payment links for services, deposits or other one-off charges. No payment feature is listed on the Free plan.',
  },
  {
    q: 'Does Calendly send text reminders to clients?',
    a: 'Its pricing page says reminders are sent automatically before meetings and does not mention text messages or SMS. Check with Calendly if texts matter to you. Nelsy sends email only: a confirmation and a reminder 24 hours before.',
  },
  {
    q: 'Is Nelsy more expensive than Calendly?',
    a: `Yes. Nelsy is $${PLANS.independent.monthly} a month, or $${PLANS.independent.yearly} billed yearly, with a ${TRIAL_DAYS}-day free trial and no free plan. Calendly is free for one event type and $10 per seat per month for Standard as displayed. Nelsy is worth the difference only if you need a service menu, deposits and a page that shows your work.`,
  },
  {
    q: 'Does Calendly have a marketplace that brings new clients?',
    a: 'No, and neither does Nelsy. Both are links you share yourself. If you need a platform to send you new clients, look at a marketplace instead.',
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
      { '@type': 'ListItem', position: 2, name: 'Calendly Alternative for Nail Techs', item: `https://getnelsy.com${ROUTE}` },
    ],
  },
  {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    mainEntity: FAQ.map((f) => ({ '@type': 'Question', name: f.q, acceptedAnswer: { '@type': 'Answer', text: f.a } })),
  },
];

const TOC_ITEMS = [
  { id: 'what-calendly-does-well', label: 'What Calendly does well, and who it is built for' },
  { id: 'where-it-does-not-fit', label: 'Where Calendly does not fit a nail tech' },
  { id: 'comparison-table', label: 'Calendly vs Nelsy: comparison table' },
  { id: 'meeting-or-appointment', label: 'A meeting and a nail appointment are different things' },
  { id: 'what-nelsy-looks-like', label: 'What Nelsy looks like' },
  { id: 'stay-or-switch', label: 'Keep Calendly, or move to Nelsy?' },
  { id: 'how-to-move', label: 'How to move from Calendly to Nelsy' },
  { id: 'faq', label: 'FAQ' },
];

const SECTIONS: { id: string; title: string; paragraphs: string[] }[] = [
  {
    id: 'what-calendly-does-well',
    title: 'What Calendly does well, and who it is built for',
    paragraphs: [
      'Calendly is scheduling software for meetings. Its pricing page lists a Free plan described as always free, a Standard plan at $10 per seat per month and a Teams plan at $16 per seat per month, with Enterprise starting at $15,000 a year. The Standard and Teams prices appeared next to savings labels of 17% and 20% and a monthly or yearly billing switch, so treat them as the yearly-billing rates and check the month-to-month price on Calendly\'s site.',
      'The Free plan includes one event type, one calendar connection, one-on-one scheduling, a customizable booking page and a browser extension. Standard adds the things a paid service needs: it connects Stripe and PayPal to collect payments at booking, sends reminders automatically before meetings, and lets you remove Calendly branding.',
      'Its strength is the calendar itself: on paid plans the page lists unlimited event types and up to six connected calendars. For anyone whose work is mostly conversations, it is a natural fit, and a nail educator booking one-to-one mentoring calls could use it happily.',
    ],
  },
  {
    id: 'where-it-does-not-fit',
    title: 'Where Calendly does not fit a nail tech',
    paragraphs: [
      'Start with the menu. Calendly organises everything around event types, and the Free plan allows one. A nail tech rarely sells one thing. A gel manicure, a builder gel overlay, a full set of extensions, an infill and a removal each need their own length and price. With a single event type you either offer one of them online or you ask clients to explain what they want in a message, which is the back-and-forth a booking link was supposed to end.',
      'Then money. Payments are not in the Free plan\'s feature list: connecting Stripe or PayPal is listed under Standard. So the free version can hold a slot but cannot take a deposit for it, and a no-show costs you the whole appointment.',
      'Finally, the page. Calendly\'s booking page is a clean slot picker, which is correct for a meeting. It is not made to show a gallery of your sets, your price list and your studio rules. And the pricing page mentions automatic reminders without mentioning text messages, so do not assume SMS without checking.',
    ],
  },
  {
    id: 'meeting-or-appointment',
    title: 'A meeting and a nail appointment are different things',
    paragraphs: [
      'A meeting is usually free, has one format, and both sides can move it without much harm. A nail appointment costs you product and an hour or two you cannot resell at short notice. It needs a price shown up front, sometimes a deposit, a cancellation window and a gap afterwards to clean your station. Software built for meetings treats those as extras. Software built for appointments treats them as the starting point.',
      `Nelsy starts from the appointment. Every service has its own duration, price and payment rule, you set a buffer between clients and a cancellation window, and clients can reschedule or cancel from their email inside those rules. It costs $${PLANS.independent.monthly} a month, or $${PLANS.independent.yearly} billed yearly, with no free plan. That is more than Calendly at either level, and for a nail tech who offers one service and takes payment at the table, free Calendly remains a perfectly sensible answer.`,
    ],
  },
];

// Calendly cells: calendly.com/pricing, checked 1 December 2026. Nelsy cells: src/lib/plans.ts.
const COMPARISON_ROWS: { feature: string; competitor: string; nelsy: string }[] = [
  {
    feature: 'Price for one person',
    competitor: 'Free: $0. Standard: $10 per seat/month as displayed (appears to be the yearly-billing rate; monthly rate not shown to us)',
    nelsy: `$${PLANS.independent.monthly}/month, or $${PLANS.independent.yearly}/month billed yearly`,
  },
  {
    feature: 'Free plan or trial',
    competitor: 'Free plan with one event type and one calendar connection. Trial length for paid plans not stated on the page',
    nelsy: `No free plan. ${TRIAL_DAYS}-day free trial, card required to start`,
  },
  {
    feature: 'Deposits',
    competitor: 'No payments listed on Free. Standard: payments at booking via Stripe and PayPal, and payment links for deposits',
    nelsy: 'Deposit, full payment or pay on arrival for each service',
  },
  {
    feature: 'Fee on new clients',
    competitor: 'None, and no marketplace',
    nelsy: '0% Nelsy commission',
  },
  {
    feature: 'Own branded page',
    competitor: 'Customizable booking page. Removing Calendly branding is a paid feature',
    nelsy: 'Branded page with photos, colours and your service menu',
  },
  {
    feature: 'Marketplace',
    competitor: 'No',
    nelsy: 'No',
  },
  {
    feature: 'Reminders',
    competitor: 'Automatic reminders listed on Standard. Text messages not mentioned on the pricing page',
    nelsy: 'Email confirmation and email reminder 24 hours before. No text reminders',
  },
];

const STAY: string[] = [
  'You offer one service, or book only consultations, and take payment in person.',
  'You already pay for Calendly for other work and nails are a side activity.',
  'You teach or mentor online and mostly book calls.',
  'You need to connect several personal and work calendars.',
  'You prefer PayPal for payments.',
];

const SWITCH: string[] = [
  'You have a real service menu with different lengths and prices.',
  'You want a deposit at booking without building it from payment links.',
  'You want the link in your bio to show your work, not only a calendar.',
  'You want cancellation and reschedule rules made for appointments.',
];

const STEPS: { title: string; text: string }[] = [
  {
    title: 'Collect your client details',
    text: 'Calendly records who booked each event. Export what it lets you, or copy names and emails from your confirmation emails, and keep the list. Tell regulars you are changing links so the old one does not linger in their notes.',
  },
  {
    title: 'Turn one event type into a proper menu',
    text: 'In Nelsy, create a service for each thing you actually do, with its own duration and price. This is usually the moment you see how much you were handling by message.',
  },
  {
    title: 'Add the rules a meeting tool did not ask for',
    text: 'Choose which services need a deposit, set a buffer for cleaning between clients, a minimum notice and a cancellation window. Then enter the appointments already booked.',
  },
  {
    title: 'Replace the link in bio',
    text: 'Swap the Calendly link on Instagram and TikTok for your Nelsy page. Turn off the old event type instead of deleting it straight away, so that a saved link stops taking bookings.',
  },
];

const RELATED: { to: string; label: string }[] = [
  { to: '/use-cases/nail-techs', label: 'Nelsy for Nail Techs' },
  { to: '/instagram-booking-for-nail-techs', label: 'Instagram Booking for Nail Techs' },
  { to: '/nail-tech-deposits', label: 'How to Collect Deposits' },
  { to: '/best-booking-app-for-nail-techs', label: 'Best Booking Apps for Nail Techs' },
  { to: '/pricing', label: 'Nelsy Pricing' },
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

export default function CalendlyAlternative() {
  useEffect(() => {
    document.dispatchEvent(new Event('render-complete'));
  }, []);

  return (
    <div className="font-sans min-h-screen bg-white antialiased">
      <SEOMeta title={TITLE} description={DESCRIPTION} canonical={ROUTE} jsonLd={JSON_LD} />
      <SiteNav />
      <div style={{ paddingTop: 56 }}>
        <Breadcrumb items={[{ label: 'Home', href: '/' }, { label: 'Calendly Alternative for Nail Techs' }]} />

        {/* ── Disclosure ── */}
        <div className="bg-amber-50 border-b border-amber-200 px-4 py-3">
          <p className="max-w-6xl mx-auto text-xs text-amber-800 text-center">
            <strong>Transparency:</strong> Nelsy publishes this page. We quote Calendly from calendly.com/pricing as it read on 1 December 2026. Calendly is not a beauty product and does not claim to be, so we have tried to judge it for what it is.
          </p>
        </div>

        {/* ── Hero ── */}
        <section style={{ background: 'linear-gradient(135deg, #FFF7FA 0%, #FFFFFF 60%)' }} className="px-4 pt-10 pb-12">
          <div className="max-w-3xl mx-auto">
            <motion.p initial={{ opacity: 0 }} animate={{ opacity: 1 }}
              style={{ fontSize: 11, fontWeight: 700, letterSpacing: '0.14em', color: PINK, marginBottom: 12, textTransform: 'uppercase' }}>
              CALENDLY vs NELSY · CHECKED 1 DECEMBER 2026
            </motion.p>
            <motion.h1 initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.45 }}
              style={{ fontSize: 'clamp(1.9rem, 5.5vw, 3rem)', fontWeight: 900, color: '#0D0D0D', lineHeight: 1.08, letterSpacing: '-0.03em', marginBottom: 16 }}>
              Nelsy vs Calendly:{' '}
              <span style={{ color: PINK }}>A Calendly Alternative for Nail Techs.</span>
            </motion.h1>
            <motion.p initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.1 }}
              className="text-base sm:text-lg text-gray-500 leading-relaxed">
              Calendly is a superb way to book a meeting. Nail techs end up on it because it is free, familiar and takes five minutes. The trouble is that a nail appointment is not a meeting: it has a menu, a price and a deposit. This page shows where Calendly stretches and where it does not.
            </motion.p>
          </div>
        </section>

        {/* ── Main content ── */}
        <section className="py-10 px-4">
          <div className="max-w-3xl mx-auto space-y-14">

            <ShortAnswer>
              Nelsy is a Calendly alternative for nail techs who need a service menu, deposits and a page that shows their work. Calendly Free is limited to one event type, and collecting payments is listed under Standard, shown at $10 per seat per month ({SOURCE_LABEL}, checked {CHECKED}). Nelsy costs more, ${PLANS.independent.monthly} a month, or ${PLANS.independent.yearly} a month billed yearly, and includes a deposit or full payment for each service.
            </ShortAnswer>

            <TableOfContents items={TOC_ITEMS} />

            <ContentSection {...SECTIONS[0]} />
            <ContentSection {...SECTIONS[1]} />

            {/* Comparison table */}
            <div id="comparison-table" className="scroll-mt-20">
              <motion.div {...fadeUp()}>
                <h2 className="text-xl sm:text-2xl font-bold text-gray-900 mb-2">Calendly vs Nelsy: comparison table</h2>
                <p className="text-gray-500 text-sm mb-5">
                  Calendly column: quoted from{' '}
                  <a href={SOURCE_URL} target="_blank" rel="nofollow noopener noreferrer" className="underline underline-offset-2">{SOURCE_LABEL}</a>
                  , checked {CHECKED}. Nelsy column: see <Link to="/pricing" className="underline underline-offset-2">Nelsy pricing</Link>. Card processing fees apply on both.
                </p>
                <div className="overflow-x-auto -mx-4 sm:mx-0">
                  <div className="min-w-[540px] sm:min-w-0 px-4 sm:px-0">
                    <div className="rounded-2xl overflow-hidden border border-gray-200 shadow-sm">
                      {/* A real table, so search engines and screen readers read it as one */}
                      <table className="w-full border-collapse text-left">
                        <caption className="sr-only">Calendly Free and Standard compared with Nelsy for one independent nail tech</caption>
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
                <h2 className="text-xl sm:text-2xl font-bold text-gray-900 mb-5">Keep Calendly, or move to Nelsy?</h2>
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
                <h2 className="text-xl sm:text-2xl font-bold text-gray-900 mb-5">How to move from Calendly to Nelsy</h2>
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
              Built for appointments, not meetings.
            </motion.h2>
            <motion.p {...fadeUp(0.06)} className="text-base sm:text-lg text-white/80 mb-8 max-w-lg mx-auto">
              A menu with prices, a deposit where you need one and a buffer to clean your station, all behind one link.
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
