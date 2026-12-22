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
const ROUTE = '/acuity-alternative-nail-techs';
const COMPETITOR = 'Acuity Scheduling';

// Every Acuity Scheduling figure on this page is quoted from the vendor's own page, checked 1 December 2026.
const SOURCE_URL = 'https://acuityscheduling.com/pricing';
const SOURCE_LABEL = 'acuityscheduling.com/pricing';
const CHECKED = '1 December 2026';

const TITLE = 'Acuity Scheduling Alternative for Nail Techs: Nelsy vs Acuity';
const DESCRIPTION = `Nelsy vs Acuity Scheduling for nail techs: Acuity starts at $20 a month, Nelsy is $${PLANS.independent.monthly}. Prices, deposits, reminders and when a branded page is worth it.`;

const fadeUp = (delay = 0) => ({
  initial: { opacity: 0, y: 16 },
  whileInView: { opacity: 1, y: 0 },
  viewport: { once: true },
  transition: { duration: 0.45, delay },
} as const);

// One list for the visible FAQ and for the FAQPage structured data, so the two can never disagree.
const FAQ: { q: string; a: string }[] = [
  {
    q: 'Is Acuity cheaper than Nelsy?',
    a: `Yes, at the entry level. Acuity Starter is $20 a month, or $16 a month paid annually (acuityscheduling.com/pricing, checked 1 December 2026). Nelsy is $${PLANS.independent.monthly} a month, or $${PLANS.independent.yearly} billed yearly. Acuity's Standard plan, where SMS reminders start, is $34 a month, and Premium, where the Powered by label can be removed, is $69.`,
  },
  {
    q: 'Does Acuity have a free plan for nail techs?',
    a: 'No. Acuity\'s pricing FAQ says it does not offer free appointment scheduling at this time. It has a 7-day trial with no credit card needed.',
  },
  {
    q: 'Can I take deposits on Acuity\'s cheapest plan?',
    a: 'Yes. Payments and deposits are listed on every Acuity plan, through Stripe, Square, PayPal or Venmo. Deposits alone are not a reason to leave Acuity.',
  },
  {
    q: 'Does Nelsy send SMS reminders like Acuity Standard?',
    a: 'No. Nelsy sends email only: a confirmation when the client books and a reminder 24 hours before. If text reminders are important to your clients, Acuity Standard or Premium covers that and Nelsy does not.',
  },
  {
    q: 'I use Acuity inside my own website. Should I switch?',
    a: 'Probably not. If your website already shows your work and prices and Acuity handles the booking, you have the storefront and the scheduler. Nelsy makes most sense when you have no website and your bio link is the only door.',
  },
  {
    q: 'Does Acuity charge commission on bookings?',
    a: 'No commission or new client fee appears on its pricing page, and it has no marketplace. You pay the plan and your payment processor\'s fees. Nelsy works the same way: a flat plan, 0% commission, Stripe\'s processing fees.',
  },
  {
    q: 'What are the other Acuity Scheduling alternatives for nail techs?',
    a: 'Besides Nelsy, we have compared Fresha, Booksy, GlossGenius, Vagaro and Square Appointments for nail techs, each on its own page with figures from the vendor\'s pricing page. A marketplace app suits you if you need new clients to find you. A direct booking page suits you if your clients already come from your own links.',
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
      { '@type': 'ListItem', position: 2, name: 'Acuity Scheduling Alternative for Nail Techs', item: `https://getnelsy.com${ROUTE}` },
    ],
  },
  {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    mainEntity: FAQ.map((f) => ({ '@type': 'Question', name: f.q, acceptedAnswer: { '@type': 'Answer', text: f.a } })),
  },
];

const TOC_ITEMS = [
  { id: 'what-acuity-does-well', label: 'What Acuity does well, and who it is built for' },
  { id: 'where-it-does-not-fit', label: 'Where Acuity does not fit a nail tech who lives on Instagram' },
  { id: 'comparison-table', label: 'Acuity Scheduling vs Nelsy: comparison table' },
  { id: 'scheduler-or-storefront', label: 'Scheduler or storefront: a quick test' },
  { id: 'what-nelsy-looks-like', label: 'What Nelsy looks like' },
  { id: 'stay-or-switch', label: 'Stay with Acuity, or pick Nelsy?' },
  { id: 'how-to-move', label: 'How to move from Acuity to Nelsy' },
  { id: 'other-alternatives', label: 'Other Acuity Scheduling alternatives' },
  { id: 'faq', label: 'FAQ' },
];

const SECTIONS: { id: string; title: string; paragraphs: string[] }[] = [
  {
    id: 'what-acuity-does-well',
    title: 'What Acuity does well, and who it is built for',
    paragraphs: [
      'Acuity is a general scheduling tool for anyone who sells time, beauty professionals among them. Its pricing page lists three plans. Starter is $20 a month, or $16 a month paid annually, with 1 calendar. Standard is $34 a month, or $27 paid annually, with up to 6 calendars. Premium is $69 a month, or $55 paid annually, with up to 36 calendars. Any plan can be tried free for 7 days with no credit card. There is no free plan: Acuity\'s own FAQ says it does not offer free appointment scheduling at this time.',
      'Payments are a real strength. Every plan, Starter included, accepts payments and deposits, and you can choose the processor: Stripe, Square, PayPal or Venmo. Email reminders are on every plan. From Standard up you also get automated SMS reminders, packages with bundled or recurring billing, and gift certificates.',
      'Acuity suits someone who already has a website and wants a dependable booking engine inside it, or who enjoys configuring things down to custom styling. If you like that kind of control, you will be happy there.',
    ],
  },
  {
    id: 'where-it-does-not-fit',
    title: 'Where Acuity does not fit a nail tech who lives on Instagram',
    paragraphs: [
      'Acuity gives you a scheduler. A scheduler answers one question, which is when. A follower arriving from your TikTok has other questions first: what does her work look like, what does a full set cost, does she do the shape I want. With a scheduler, the usual answer is that your website handles all that and the calendar sits inside it. If you do not have a website, your bio link opens a list of appointment types and dates, and the selling is left to your feed.',
      'Branding follows the plan ladder. On the pricing page, removing the Powered by label from your scheduler and styling it with CSS are listed under Premium, the $69 plan. Text reminders begin at Standard, the $34 plan. So the $20 entry price buys the calendar, payments and email reminders, and a nail tech who wants the scheduler to look fully her own is looking at the top tier and some CSS.',
      'None of this is a flaw. Acuity is built to serve many trades equally, and a tool like that cannot assume you are a nail tech, that your clients come from a bio link, or that a photo of last week\'s chrome set sells better than a list of time slots.',
    ],
  },
  {
    id: 'scheduler-or-storefront',
    title: 'Scheduler or storefront: a quick test',
    paragraphs: [
      'Open your current booking link on your phone, the way a stranger would after seeing one video of yours. Within one screen, can she see your work, a price, and a way to book? If yes, your setup is doing its job and you can close this tab. If she sees a month view and a dropdown, you have a scheduler where you need a storefront.',
      `Nelsy is the storefront kind: a page built with templates, your photos and your colours, with services, prices and booking on it. It is weaker than Acuity as a scheduler. There are no packages, no gift certificates, no text reminders and no choice of payment processor: online payments go through Stripe only. At $${PLANS.independent.monthly} a month, or $${PLANS.independent.yearly} billed yearly, it also costs more than Acuity Starter. You would be paying for the page.`,
    ],
  },
];

// Acuity Scheduling cells: acuityscheduling.com/pricing, checked 1 December 2026. Nelsy cells: src/lib/plans.ts.
const COMPARISON_ROWS: { feature: string; competitor: string; nelsy: string }[] = [
  {
    feature: 'Price for one person',
    competitor: 'Starter (1 calendar): $20/month, or $16/month paid annually',
    nelsy: `$${PLANS.independent.monthly}/month, or $${PLANS.independent.yearly}/month billed yearly ($${PLANS.independent.yearlyTotal} per year)`,
  },
  {
    feature: 'Free plan or trial',
    competitor: 'No free plan. 7-day trial, no credit card needed',
    nelsy: `No free plan. ${TRIAL_DAYS}-day trial, card required to start`,
  },
  {
    feature: 'Deposits',
    competitor: 'Payments and deposits on every plan, via Stripe, Square, PayPal or Venmo',
    nelsy: 'Deposit, full payment or pay on arrival per service, via Stripe',
  },
  {
    feature: 'Fee on new clients',
    competitor: 'None listed, and no marketplace',
    nelsy: '0% commission from Nelsy',
  },
  {
    feature: 'Own branded page',
    competitor: 'A scheduler. Removing the Powered by label and CSS styling are listed under Premium ($69/month)',
    nelsy: 'A full branded page with templates, photos and colours on the single plan',
  },
  {
    feature: 'Marketplace',
    competitor: 'No',
    nelsy: 'No',
  },
  {
    feature: 'Reminders',
    competitor: 'Email reminders on every plan. Automated SMS reminders from Standard ($34/month)',
    nelsy: 'Email confirmation and one email reminder 24 hours before. No SMS',
  },
];

const STAY: string[] = [
  'You already have a website you like and only need booking inside it.',
  'You want text reminders, packages or gift certificates.',
  'You prefer PayPal, Venmo or Square to Stripe for taking deposits.',
  'The lowest subscription matters most: Starter is cheaper than Nelsy.',
  'You need more than one calendar.',
];

const SWITCH: string[] = [
  'You have no website and do not want to build one. The booking page is the website.',
  'Clients come from your bio link and decide in a few seconds.',
  'You want your branding without moving to a higher tier or writing CSS.',
  'You are a solo nail tech and want software that assumes exactly that.',
];

const STEPS: { title: string; text: string }[] = [
  {
    title: 'Export clients from Acuity',
    text: 'Look for the client export in Acuity, or ask their support where it is, and keep the file. Note which clients hold unused packages or gift certificates: Nelsy has neither, so honour those by hand before you move.',
  },
  {
    title: 'Turn appointment types into services',
    text: 'Each Acuity appointment type becomes a Nelsy service with a duration and a price. Choose its payment rule and upload a photo or two, since the page will now do the persuading your website used to.',
  },
  {
    title: 'Copy your rules',
    text: 'Set your opening hours, the buffer between appointments, the minimum notice and the cancellation window in Nelsy so they match what clients are used to. Then enter the appointments that are already on your Acuity calendar.',
  },
  {
    title: 'Swap the link, or the embed',
    text: 'Change the link in your Instagram and TikTok bio. If Acuity was embedded in a website, replace the embed with a button that links to your Nelsy page. Cancel Acuity after the last appointment booked there has taken place.',
  },
];

// Other tools a nail tech can weigh up. Each link goes to a page with its own dated source.
const OTHER_INTRO: string[] = [
  'Nelsy is one option, not the only one. Acuity is a general scheduler with no marketplace, so you bring all your own traffic. If you want new clients to discover you, a marketplace app is the closer fit. If you want a suite made for beauty businesses, look at the beauty-specific tools.',
  'Switching has a cost: moving clients, sharing a new link and learning a new tool. If Acuity is working for you, that cost is a fair reason to stay. Each link below goes to a page that quotes the vendor\'s own pricing page, with the date it was checked.',
];

const OTHER_ALTERNATIVES: { to: string; name: string; text: string }[] = [
  { to: '/fresha-alternative-nail-techs', name: 'Fresha', text: 'the Independent plan and the one-time fee on new marketplace clients.' },
  { to: '/booksy-alternative-nail-techs', name: 'Booksy', text: 'the monthly price and the optional Boost fee on a new client\'s first visit.' },
  { to: '/glossgenius-alternative-nail-techs', name: 'GlossGenius', text: 'the Standard plan, its card fees and what a full business suite adds for one person.' },
  { to: '/vagaro-alternative-nail-techs', name: 'Vagaro', text: 'the base price, the paid add-ons and the marketplace.' },
  { to: '/square-appointments-alternative-nail-techs', name: 'Square Appointments', text: 'the plans, the card fee on each payment and where deposits and no-show rules sit.' },
];

const OTHER_GUIDE = { to: '/blog/how-to-choose-booking-app-nail-business', label: 'how to choose a booking app for your nail business' };

const RELATED: { to: string; label: string }[] = [
  { to: '/instagram-booking-for-nail-techs', label: 'Instagram Booking for Nail Techs' },
  { to: '/pricing', label: 'Nelsy Pricing' },
  { to: '/nail-tech-deposits', label: 'How to Collect Deposits' },
  { to: '/best-booking-app-for-nail-techs', label: 'Best Booking Apps for Nail Techs' },
  { to: '/demo', label: 'See a Demo Page' },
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

export default function AcuityAlternative() {
  useEffect(() => {
    document.dispatchEvent(new Event('render-complete'));
  }, []);

  return (
    <div className="font-sans min-h-screen bg-white antialiased">
      <SEOMeta title={TITLE} description={DESCRIPTION} canonical={ROUTE} jsonLd={JSON_LD} />
      <SiteNav />
      <div style={{ paddingTop: 56 }}>
        <Breadcrumb items={[{ label: 'Home', href: '/' }, { label: 'Acuity Scheduling Alternative for Nail Techs' }]} />

        {/* ── Disclosure ── */}
        <div className="bg-amber-50 border-b border-amber-200 px-4 py-3">
          <p className="max-w-6xl mx-auto text-xs text-amber-800 text-center">
            <strong>Transparency:</strong> Nelsy wrote this comparison and sells one of the two tools in it. Acuity prices and features are taken from acuityscheduling.com/pricing, checked 1 December 2026. If anything here differs from Acuity&apos;s site, Acuity&apos;s site is right.
          </p>
        </div>

        {/* ── Hero ── */}
        <section style={{ background: 'linear-gradient(135deg, #FFF7FA 0%, #FFFFFF 60%)' }} className="px-4 pt-10 pb-12">
          <div className="max-w-3xl mx-auto">
            <motion.p initial={{ opacity: 0 }} animate={{ opacity: 1 }}
              style={{ fontSize: 11, fontWeight: 700, letterSpacing: '0.14em', color: PINK, marginBottom: 12, textTransform: 'uppercase' }}>
              ACUITY SCHEDULING vs NELSY · CHECKED 1 DECEMBER 2026
            </motion.p>
            <motion.h1 initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.45 }}
              style={{ fontSize: 'clamp(1.9rem, 5.5vw, 3rem)', fontWeight: 900, color: '#0D0D0D', lineHeight: 1.08, letterSpacing: '-0.03em', marginBottom: 16 }}>
              Nelsy vs Acuity Scheduling:{' '}
              <span style={{ color: PINK }}>An Acuity Scheduling Alternative for Nail Techs.</span>
            </motion.h1>
            <motion.p initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.1 }}
              className="text-base sm:text-lg text-gray-500 leading-relaxed">
              Acuity Scheduling is one of the most capable calendars you can buy, and it costs less than Nelsy. So this is not a page that tells you Acuity is bad. It is about the gap between a scheduler and a storefront, and which one a nail tech with a following needs.
            </motion.p>
          </div>
        </section>

        {/* ── Main content ── */}
        <section className="py-10 px-4">
          <div className="max-w-3xl mx-auto space-y-14">

            <ShortAnswer>
              Nelsy is an Acuity Scheduling alternative for nail techs who need a branded booking page more than a scheduler. Acuity is cheaper at the entry level: Starter is $20 a month, or $16 a month paid annually, and automated SMS reminders start on Standard at $34 a month ({SOURCE_LABEL}, checked {CHECKED}). Nelsy is ${PLANS.independent.monthly} a month, or ${PLANS.independent.yearly} a month billed yearly, with per-service deposits and email reminders only.
            </ShortAnswer>

            <TableOfContents items={TOC_ITEMS} />

            <ContentSection {...SECTIONS[0]} />
            <ContentSection {...SECTIONS[1]} />

            {/* Comparison table */}
            <div id="comparison-table" className="scroll-mt-20">
              <motion.div {...fadeUp()}>
                <h2 className="text-xl sm:text-2xl font-bold text-gray-900 mb-2">Acuity Scheduling vs Nelsy: comparison table</h2>
                <p className="text-gray-500 text-sm mb-5">
                  Acuity column: quoted from{' '}
                  <a href={SOURCE_URL} target="_blank" rel="nofollow noopener noreferrer" className="underline underline-offset-2">{SOURCE_LABEL}</a>
                  , checked {CHECKED}. Nelsy column: see <Link to="/pricing" className="underline underline-offset-2">Nelsy pricing</Link>. Card processing fees apply on both.
                </p>
                <div className="overflow-x-auto -mx-4 sm:mx-0">
                  <div className="min-w-[540px] sm:min-w-0 px-4 sm:px-0">
                    <div className="rounded-2xl overflow-hidden border border-gray-200 shadow-sm">
                      {/* A real table, so search engines and screen readers read it as one */}
                      <table className="w-full border-collapse text-left">
                        <caption className="sr-only">Acuity Scheduling Starter compared with Nelsy for one independent nail tech</caption>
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
                <h2 className="text-xl sm:text-2xl font-bold text-gray-900 mb-5">Stay with Acuity, or pick Nelsy?</h2>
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
                <h2 className="text-xl sm:text-2xl font-bold text-gray-900 mb-5">How to move from Acuity to Nelsy</h2>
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
              A storefront for your link in bio.
            </motion.h2>
            <motion.p {...fadeUp(0.06)} className="text-base sm:text-lg text-white/80 mb-8 max-w-lg mx-auto">
              Photos, prices and booking on one page that looks like you, without building a website first.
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
