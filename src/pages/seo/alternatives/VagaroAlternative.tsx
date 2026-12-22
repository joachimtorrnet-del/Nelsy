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
const ROUTE = '/vagaro-alternative-nail-techs';
const COMPETITOR = 'Vagaro';

// Every Vagaro figure on this page is quoted from the vendor's own page, checked 1 December 2026.
const SOURCE_URL = 'https://www.vagaro.com/pro/pricing';
const SOURCE_LABEL = 'vagaro.com/pro/pricing';
const CHECKED = '1 December 2026';

const TITLE = 'Vagaro Alternative for Nail Techs: Nelsy vs Vagaro (2026)';
const DESCRIPTION = `Nelsy vs Vagaro for nail techs who work alone: $${PLANS.independent.monthly} a month with no add-ons, vs £30 a month before add-ons on Vagaro's UK pricing page (Dec 2026).`;

const fadeUp = (delay = 0) => ({
  initial: { opacity: 0, y: 16 },
  whileInView: { opacity: 1, y: 0 },
  viewport: { once: true },
  transition: { duration: 0.45, delay },
} as const);

// One list for the visible FAQ and for the FAQPage structured data, so the two can never disagree.
const FAQ: { q: string; a: string }[] = [
  {
    q: 'How much does Vagaro cost for one nail tech?',
    a: 'On the pricing page we were shown on 1 December 2026, which was the UK version, one location costs £30 a month, reduced to £20 a month for the first six months, before add-ons and card fees (vagaro.com/pro/pricing). We could not confirm a US dollar price on an official Vagaro page that day, so check the price for your country on Vagaro\'s site.',
  },
  {
    q: 'Does Vagaro take commission on marketplace bookings?',
    a: 'Vagaro\'s pricing page states that it takes $0 from your online booking and that revenue from the Vagaro Marketplace is yours. That is a real advantage over marketplaces that charge for each new client.',
  },
  {
    q: 'Is there a Vagaro free plan?',
    a: 'The pricing page lists a 30-day free trial, not a free plan, and says email marketing, text marketing and the branded app are excluded from the trial.',
  },
  {
    q: 'Can I use Nelsy and stay listed on Vagaro?',
    a: 'Yes, nothing stops you running both. Some nail techs keep a marketplace listing for discovery and send their own followers to their own page. Just keep one calendar as the source of truth and add outside bookings to it by hand.',
  },
  {
    q: 'Does Nelsy have a marketplace like Vagaro?',
    a: 'No. Nelsy has no directory and will not bring you strangers. It is a booking page for the audience you already have. If you need to be discovered, a marketplace is the right tool.',
  },
  {
    q: 'Does Nelsy send text reminders?',
    a: 'No. Clients get an email confirmation and an email reminder 24 hours before. Vagaro lists unlimited notifications and appointment reminders in its base plan and sells text marketing as an add-on.',
  },
  {
    q: 'What are the other Vagaro alternatives for nail techs?',
    a: 'Besides Nelsy, we have compared Fresha, Booksy, GlossGenius, Square Appointments and Acuity Scheduling for nail techs, each on its own page with figures from the vendor\'s pricing page. A marketplace app suits you if you need new clients to find you. A direct booking page suits you if your clients already come from your own links.',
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
      { '@type': 'ListItem', position: 2, name: 'Vagaro Alternative for Nail Techs', item: `https://getnelsy.com${ROUTE}` },
    ],
  },
  {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    mainEntity: FAQ.map((f) => ({ '@type': 'Question', name: f.q, acceptedAnswer: { '@type': 'Answer', text: f.a } })),
  },
];

const TOC_ITEMS = [
  { id: 'what-vagaro-does-well', label: 'What Vagaro does well, and who it is built for' },
  { id: 'where-it-does-not-fit', label: 'Where Vagaro does not fit an independent nail tech' },
  { id: 'comparison-table', label: 'Vagaro vs Nelsy: comparison table' },
  { id: 'add-ons', label: 'What the add-ons do to a small bill' },
  { id: 'what-nelsy-looks-like', label: 'What Nelsy looks like' },
  { id: 'stay-or-switch', label: 'Keep Vagaro, or change to Nelsy?' },
  { id: 'how-to-move', label: 'How to move from Vagaro to Nelsy' },
  { id: 'other-alternatives', label: 'Other Vagaro alternatives' },
  { id: 'faq', label: 'FAQ' },
];

const SECTIONS: { id: string; title: string; paragraphs: string[] }[] = [
  {
    id: 'what-vagaro-does-well',
    title: 'What Vagaro does well, and who it is built for',
    paragraphs: [
      'Vagaro runs salons, spas and fitness studios: booking, checkout, marketing and a consumer marketplace where people search for services near them. Its pricing page, which displayed the United Kingdom version when we checked, lists one location at £30 a month, discounted to £20 a month for the first six months, with a selector that goes from 1 to 7 or more bookable calendars. There is a 30-day free trial, and the page notes that email marketing, text marketing and the branded app are not part of it.',
      'The base plan includes unlimited notifications and appointment reminders, 1,000 free emails a month, a booking widget, and online booking through Vagaro itself as well as Instagram, Facebook and Apple Maps. On commission, Vagaro is clear: it states that it takes $0 from your online booking and that revenue from the Vagaro Marketplace is yours. A marketplace listing with no cut of new clients is worth a lot to someone who has no audience yet.',
      'So Vagaro is built for a business with several chairs, a front desk and a need to be found by strangers. If that describes where you are heading, it deserves a serious look.',
    ],
  },
  {
    id: 'where-it-does-not-fit',
    title: 'Where Vagaro does not fit an independent nail tech',
    paragraphs: [
      'Vagaro\'s model is a low base price and a menu of extras. That works when you need two or three of them and is less comfortable when the thing you want most is in the menu. A branded website is the clearest case: the base plan gives you online booking on Vagaro and a booking widget, while the Vagaro MySite website builder is a separate £15 a month and a branded app is £50 a month, on the UK page.',
      'For a nail tech whose clients arrive from a Reel or a TikTok, the page they land on is the product. They tap the link in your bio and want to see your work, your prices and a free slot. On a marketplace they also see the platform, and the platform exists to show people other businesses too. That is the cost of discovery, and it is a fair trade when you need discovery. It is a poor one when the client was already yours before she tapped.',
      'Two more things to check before committing. The pricing page does not state Vagaro\'s card processing rates, only that other Vagaro Merchant Services terms and fees apply, and it mentions that Merchant Services requires 12 months of processing or a £100 early cancellation fee. And deposits are not described on the pricing page at all, so confirm how they work and what they cost with Vagaro directly.',
    ],
  },
  {
    id: 'add-ons',
    title: 'What the add-ons do to a small bill',
    paragraphs: [
      'Here is the UK add-on list as published, per month: text marketing from £15, forms £10, Vagaro MySite £15, check-in app £10, branded app £50, QuickBooks integration £25. Email marketing is free to start. You will not need all of these. But a nail tech who wants her own site and marketing texts is looking at the base price plus at least £30 before card fees, and that is the number to compare, not the headline.',
      `Nelsy is priced the other way round: one plan at $${PLANS.independent.monthly} a month, or $${PLANS.independent.yearly} a month billed yearly, with the branded page, deposits and email reminders inside it and no add-on list. The trade is that Nelsy has far fewer features in total, no text messages and no marketplace. You pay for less and you get less, on purpose.`,
    ],
  },
];

// Vagaro cells: vagaro.com/pro/pricing, checked 1 December 2026. Nelsy cells: src/lib/plans.ts.
const COMPARISON_ROWS: { feature: string; competitor: string; nelsy: string }[] = [
  {
    feature: 'Price for one person',
    competitor: '£30/month for one location on the UK page (£20/month for the first 6 months), plus any add-ons',
    nelsy: `$${PLANS.independent.monthly}/month, or $${PLANS.independent.yearly}/month billed yearly. One plan, no add-ons`,
  },
  {
    feature: 'Free plan or trial',
    competitor: 'No free plan listed. 30-day free trial (marketing add-ons and branded app excluded)',
    nelsy: `No free plan. ${TRIAL_DAYS}-day free trial, card required to start`,
  },
  {
    feature: 'Deposits',
    competitor: 'Not stated on the pricing page',
    nelsy: 'Yes, set per service, alongside full payment or pay on arrival',
  },
  {
    feature: 'Fee on new clients',
    competitor: 'States it takes $0 from your online booking and that marketplace revenue is yours',
    nelsy: '0% Nelsy commission, and no marketplace',
  },
  {
    feature: 'Own branded page',
    competitor: 'Booking widget and online booking on Vagaro included. MySite website builder £15/month. Branded app £50/month',
    nelsy: 'Included: your own page with templates, photos and colours',
  },
  {
    feature: 'Marketplace',
    competitor: 'Yes, the Vagaro Marketplace',
    nelsy: 'No',
  },
  {
    feature: 'Reminders',
    competitor: 'Unlimited notifications and appointment reminders. Text marketing from £15/month',
    nelsy: 'Email confirmation plus an email reminder 24 hours ahead. No texts',
  },
];

const STAY: string[] = [
  'You have no following yet and want a marketplace that does not take a cut of new clients.',
  'You share a studio with other techs and need a calendar for each person.',
  'You want text marketing, forms or a check-in app, and are happy to pay for each.',
  'You plan to open a second location.',
];

const SWITCH: string[] = [
  'Your bookings already start on Instagram or TikTok and you do not need to be found in a directory.',
  'You want your own page included in the price, not sold as an add-on.',
  'You want one predictable subscription and Stripe payouts straight to you.',
  'You work alone and will stay that way for now.',
];

const STEPS: { title: string; text: string }[] = [
  {
    title: 'Download your customers',
    text: 'Get your client list out of Vagaro before you downgrade or cancel, and ask their support for the export if you cannot find it. Check what the Merchant Services terms say about leaving early, since the pricing page mentions a 12-month processing requirement.',
  },
  {
    title: 'Rebuild the service menu',
    text: 'Type your services into Nelsy with duration, price and a payment rule for each one. Add photos of real sets: the page is what your followers will judge.',
  },
  {
    title: 'Bring across what is already booked',
    text: 'Add upcoming appointments to Nelsy yourself so nothing is double booked. Clients found through the Vagaro Marketplace who rebook can simply use your new link.',
  },
  {
    title: 'Change the link, keep the listing for a while',
    text: 'Put your Nelsy link in your bio, stories and pinned posts. If the marketplace still sends you people, there is no rush to close the Vagaro account: let both run and see where bookings really come from.',
  },
];

// Other tools a nail tech can weigh up. Each link goes to a page with its own dated source.
const OTHER_INTRO: string[] = [
  'Nelsy is one option, not the only one. If you are leaving Vagaro because the suite is more than one person needs, a lighter tool will suit you. If you are leaving because of the bill but still need strangers to find you, look at another marketplace before a direct booking page.',
  'Each link below goes to a page that quotes the vendor\'s own pricing page, with the date it was checked.',
];

const OTHER_ALTERNATIVES: { to: string; name: string; text: string }[] = [
  { to: '/fresha-alternative-nail-techs', name: 'Fresha', text: 'the Independent plan and the one-time fee on new marketplace clients.' },
  { to: '/booksy-alternative-nail-techs', name: 'Booksy', text: 'the monthly price and the optional Boost fee on a new client\'s first visit.' },
  { to: '/glossgenius-alternative-nail-techs', name: 'GlossGenius', text: 'the Standard plan, its card fees and what a full business suite adds for one person.' },
  { to: '/square-appointments-alternative-nail-techs', name: 'Square Appointments', text: 'the plans, the card fee on each payment and where deposits and no-show rules sit.' },
  { to: '/acuity-alternative-nail-techs', name: 'Acuity Scheduling', text: 'the plans by number of calendars, deposits and where text reminders start.' },
];

const OTHER_GUIDE = { to: '/blog/how-to-switch-nail-booking-software', label: 'how to switch nail booking software without losing clients' };

const RELATED: { to: string; label: string }[] = [
  { to: '/best-booking-app-for-nail-techs', label: 'Best Booking Apps for Nail Techs' },
  { to: '/fresha-alternative-nail-techs', label: 'Fresha Alternative for Nail Techs' },
  { to: '/booksy-alternative-nail-techs', label: 'Booksy Alternative for Nail Techs' },
  { to: '/instagram-booking-for-nail-techs', label: 'Instagram Booking for Nail Techs' },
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

export default function VagaroAlternative() {
  useEffect(() => {
    document.dispatchEvent(new Event('render-complete'));
  }, []);

  return (
    <div className="font-sans min-h-screen bg-white antialiased">
      <SEOMeta title={TITLE} description={DESCRIPTION} canonical={ROUTE} jsonLd={JSON_LD} />
      <SiteNav />
      <div style={{ paddingTop: 56 }}>
        <Breadcrumb items={[{ label: 'Home', href: '/' }, { label: 'Vagaro Alternative for Nail Techs' }]} />

        {/* ── Disclosure ── */}
        <div className="bg-amber-50 border-b border-amber-200 px-4 py-3">
          <p className="max-w-6xl mx-auto text-xs text-amber-800 text-center">
            <strong>Transparency:</strong> Nelsy publishes this page and is one of the two products compared. Vagaro details are quoted from vagaro.com/pro/pricing as checked on 1 December 2026. That page showed UK prices in pounds when we read it: check your own country&apos;s price with Vagaro.
          </p>
        </div>

        {/* ── Hero ── */}
        <section style={{ background: 'linear-gradient(135deg, #FFF7FA 0%, #FFFFFF 60%)' }} className="px-4 pt-10 pb-12">
          <div className="max-w-3xl mx-auto">
            <motion.p initial={{ opacity: 0 }} animate={{ opacity: 1 }}
              style={{ fontSize: 11, fontWeight: 700, letterSpacing: '0.14em', color: PINK, marginBottom: 12, textTransform: 'uppercase' }}>
              VAGARO vs NELSY · CHECKED 1 DECEMBER 2026
            </motion.p>
            <motion.h1 initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.45 }}
              style={{ fontSize: 'clamp(1.9rem, 5.5vw, 3rem)', fontWeight: 900, color: '#0D0D0D', lineHeight: 1.08, letterSpacing: '-0.03em', marginBottom: 16 }}>
              Nelsy vs Vagaro:{' '}
              <span style={{ color: PINK }}>A Vagaro Alternative for Nail Techs Who Work Alone.</span>
            </motion.h1>
            <motion.p initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.1 }}
              className="text-base sm:text-lg text-gray-500 leading-relaxed">
              Vagaro is salon software with a marketplace attached, priced by the number of calendars you need plus the add-ons you pick. For a full salon that is flexible. For one nail tech with an Instagram following, it can be a lot of system. Here is an honest look at both.
            </motion.p>
          </div>
        </section>

        {/* ── Main content ── */}
        <section className="py-10 px-4">
          <div className="max-w-3xl mx-auto space-y-14">

            <ShortAnswer>
              Nelsy is a Vagaro alternative for nail techs who work alone. Vagaro is salon software with a marketplace: its UK pricing page lists £30 a month for one location, or £20 a month for the first six months, before add-ons and card fees ({SOURCE_LABEL}, checked {CHECKED}). Nelsy is one plan at ${PLANS.independent.monthly} a month, or ${PLANS.independent.yearly} a month billed yearly, with no add-ons and no marketplace.
            </ShortAnswer>

            <TableOfContents items={TOC_ITEMS} />

            <ContentSection {...SECTIONS[0]} />
            <ContentSection {...SECTIONS[1]} />

            {/* Comparison table */}
            <div id="comparison-table" className="scroll-mt-20">
              <motion.div {...fadeUp()}>
                <h2 className="text-xl sm:text-2xl font-bold text-gray-900 mb-2">Vagaro vs Nelsy: comparison table</h2>
                <p className="text-gray-500 text-sm mb-5">
                  Vagaro column (UK prices): quoted from{' '}
                  <a href={SOURCE_URL} target="_blank" rel="nofollow noopener noreferrer" className="underline underline-offset-2">{SOURCE_LABEL}</a>
                  , checked {CHECKED}. Nelsy column: see <Link to="/pricing" className="underline underline-offset-2">Nelsy pricing</Link>. Card processing fees apply on both.
                </p>
                <div className="overflow-x-auto -mx-4 sm:mx-0">
                  <div className="min-w-[540px] sm:min-w-0 px-4 sm:px-0">
                    <div className="rounded-2xl overflow-hidden border border-gray-200 shadow-sm">
                      {/* A real table, so search engines and screen readers read it as one */}
                      <table className="w-full border-collapse text-left">
                        <caption className="sr-only">Vagaro (UK pricing page) compared with Nelsy for one independent nail tech</caption>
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
                <h2 className="text-xl sm:text-2xl font-bold text-gray-900 mb-5">Keep Vagaro, or change to Nelsy?</h2>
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
                <h2 className="text-xl sm:text-2xl font-bold text-gray-900 mb-5">How to move from Vagaro to Nelsy</h2>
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
              Your page, included.
            </motion.h2>
            <motion.p {...fadeUp(0.06)} className="text-base sm:text-lg text-white/80 mb-8 max-w-lg mx-auto">
              Services, deposits and an email reminder on a page that carries your name and your photos. Try it alongside what you use today.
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
