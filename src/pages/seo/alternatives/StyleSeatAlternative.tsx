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
const ROUTE = '/styleseat-alternative-nail-techs';
const COMPETITOR = 'StyleSeat';

// Every StyleSeat figure on this page is quoted from the vendor's own page, checked 1 December 2026.
const SOURCE_URL = 'https://www.styleseat.com/pro';
const SOURCE_LABEL = 'styleseat.com/pro';
const CHECKED = '1 December 2026';

const TITLE = 'StyleSeat Alternative for Nail Techs: Nelsy vs StyleSeat';
const DESCRIPTION = `Nelsy vs StyleSeat for nail techs: StyleSeat lists $19 a month plus growth fees, Nelsy is $${PLANS.independent.monthly} flat with 0% commission. For pros with their own audience.`;

const fadeUp = (delay = 0) => ({
  initial: { opacity: 0, y: 16 },
  whileInView: { opacity: 1, y: 0 },
  viewport: { once: true },
  transition: { duration: 0.45, delay },
} as const);

// One list for the visible FAQ and for the FAQPage structured data, so the two can never disagree.
const FAQ: { q: string; a: string }[] = [
  {
    q: 'How much does StyleSeat cost a nail tech?',
    a: 'StyleSeat lists one flat subscription of $19 a month after a free trial, plus growth fees charged against revenue StyleSeat generates for you (styleseat.com/pro, checked 1 December 2026). It does not publish the growth fee rate. Its sample monthly bill shows $19, a $61 New Client Connection fee and an $18 Smart Pricing fee.',
  },
  {
    q: 'Does StyleSeat charge fees on my own Instagram clients?',
    a: 'The page says growth fees apply only to revenue StyleSeat generates for you, but it does not spell out how clients you bring yourself or import are treated. Ask StyleSeat directly and keep the answer. Nelsy charges 0% on every client because it has no marketplace.',
  },
  {
    q: 'Is Nelsy cheaper than StyleSeat?',
    a: `Not on the subscription: Nelsy is $${PLANS.independent.monthly} a month or $${PLANS.independent.yearly} billed yearly, against $19 for StyleSeat. Nelsy can cost less overall only if the growth fees on your StyleSeat bill are regularly higher than the difference. Check a few of your own past bills before deciding.`,
  },
  {
    q: 'Will Nelsy bring me new clients like StyleSeat does?',
    a: 'No. Nelsy has no marketplace, no ads and no directory. New clients come from your own Instagram, TikTok and word of mouth. If you need a platform to find clients for you, StyleSeat is the better choice.',
  },
  {
    q: 'Can I use StyleSeat and Nelsy at the same time?',
    a: 'Yes. Some pros keep a marketplace profile for discovery and give followers their own page. Add marketplace bookings to your Nelsy calendar by hand so you are never double booked.',
  },
  {
    q: 'How long is the StyleSeat free trial?',
    a: `The page says you can try it free with no credit card and that it costs $19 a month after the trial, but it does not state the trial length. Nelsy's trial is ${TRIAL_DAYS} days.`,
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
      { '@type': 'ListItem', position: 2, name: 'StyleSeat Alternative for Nail Techs', item: `https://getnelsy.com${ROUTE}` },
    ],
  },
  {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    mainEntity: FAQ.map((f) => ({ '@type': 'Question', name: f.q, acceptedAnswer: { '@type': 'Answer', text: f.a } })),
  },
];

const TOC_ITEMS = [
  { id: 'what-styleseat-does-well', label: 'What StyleSeat does well, and who it is built for' },
  { id: 'where-it-does-not-fit', label: 'Where StyleSeat does not fit a nail tech with her own following' },
  { id: 'comparison-table', label: 'StyleSeat vs Nelsy: comparison table' },
  { id: 'reading-the-bill', label: 'Reading a StyleSeat bill' },
  { id: 'what-nelsy-looks-like', label: 'What Nelsy looks like' },
  { id: 'stay-or-switch', label: 'Stay on StyleSeat, or go direct with Nelsy?' },
  { id: 'how-to-move', label: 'How to move from StyleSeat to Nelsy' },
  { id: 'faq', label: 'FAQ' },
];

const SECTIONS: { id: string; title: string; paragraphs: string[] }[] = [
  {
    id: 'what-styleseat-does-well',
    title: 'What StyleSeat does well, and who it is built for',
    paragraphs: [
      'StyleSeat describes itself as a marketplace with more than 2 million clients actively searching for personal service professionals, and it names nail artists alongside hairstylists, barbers, braiders and estheticians. For a pro, the offer is one flat subscription of $19 a month after a free trial, with no credit card to start and the option to cancel anytime. The page does not state how long the trial lasts.',
      'That subscription includes an online booking page and custom website, payments, deposits and no-show protection, automated reminders and follow-ups, and marketing tools such as email and text marketing, rebooking reminders, promotions and packages. Team seats are included at no extra cost. StyleSeat also says you can import your existing clients in a few taps.',
      'The part no direct-booking tool can copy is New Client Connection: StyleSeat invests in ads and marketplace placement so that people who have never booked you find your profile, your portfolio and your open slots. If you have just qualified, just moved city, or have forty followers, that is exactly the help you need, and a page in your bio would sit there unvisited.',
    ],
  },
  {
    id: 'where-it-does-not-fit',
    title: 'Where StyleSeat does not fit a nail tech with her own following',
    paragraphs: [
      'On top of the subscription, StyleSeat charges what it calls growth fees. Its page says these are charged only against revenue StyleSeat generates for you, and that a feature which brings in no money costs nothing. It does not publish a rate. What it does publish is a sample monthly bill, and it is the most useful thing on the page.',
      'The question for a nail tech with an audience is attribution. When a follower watches your Reel, taps your bio and books, you produced that client. When a stranger searches the marketplace and finds you, StyleSeat did. The page does not explain how it tells the two apart in every case, or how fees apply to clients you imported yourself. Before you rely on StyleSeat as your main booking link, ask them that in writing.',
      'There is also the simple matter of where the client lands. A marketplace is a product designed to help people browse professionals. Your follower came for you. On your own page there is nobody else to browse.',
    ],
  },
  {
    id: 'reading-the-bill',
    title: 'Reading a StyleSeat bill',
    paragraphs: [
      'StyleSeat\'s sample September bill shows a $19 flat subscription. New Client Connection: 4 new clients, $610 earned, a $61 fee. Smart Pricing: $180 extra on peak slots, an $18 fee. Smart Waitlists: $0. Added up, the pro in that example pays $98 for the month, and the same sample shows $2,140 as revenue generated for her.',
      'In StyleSeat\'s example that is clearly worth it: four clients she would not have met. Now run the same bill for yourself. Look at your last month and mark each new client as found by the marketplace or sent by your own content. If most came through the marketplace, stay: the fees are buying you something real. If most came from your own posts and would have booked on any link you gave them, you are in the group a flat tool serves better.',
      `Nelsy is a flat tool. It costs $${PLANS.independent.monthly} a month, or $${PLANS.independent.yearly} a month billed yearly, which is more than StyleSeat's $19 subscription, and it charges 0% on new clients because it never brings you any. There is no marketplace, no Smart Pricing and no waitlist.`,
    ],
  },
];

// StyleSeat cells: styleseat.com/pro, checked 1 December 2026. Nelsy cells: src/lib/plans.ts.
const COMPARISON_ROWS: { feature: string; competitor: string; nelsy: string }[] = [
  {
    feature: 'Price for one person',
    competitor: '$19/month after the free trial, plus growth fees',
    nelsy: `$${PLANS.independent.monthly}/month, or $${PLANS.independent.yearly}/month billed yearly. No other Nelsy fees`,
  },
  {
    feature: 'Free plan or trial',
    competitor: 'Free trial, no credit card (length not stated on the page)',
    nelsy: `${TRIAL_DAYS}-day free trial, card required to start`,
  },
  {
    feature: 'Deposits',
    competitor: 'Deposits and no-show protection included',
    nelsy: 'Deposit, full payment or pay on arrival, set per service',
  },
  {
    feature: 'Fee on new clients',
    competitor: 'Growth fees on revenue StyleSeat generates for you. Rate not published. The sample bill shows a $61 fee on $610 from 4 new clients',
    nelsy: '0%. Nelsy does not bring clients, so there is nothing to charge for',
  },
  {
    feature: 'Own branded page',
    competitor: 'Online booking page and custom website included',
    nelsy: 'Your own page, with no other professionals on it',
  },
  {
    feature: 'Marketplace',
    competitor: 'Yes: 2M+ clients searching, according to StyleSeat',
    nelsy: 'No',
  },
  {
    feature: 'Reminders',
    competitor: 'Automated reminders and follow-ups. Email and text marketing',
    nelsy: 'Email confirmation and a 24-hour email reminder. No texts',
  },
];

const STAY: string[] = [
  'You are new, or new to your area, and need strangers to find you.',
  'Most of your new clients last month came through the marketplace, not your own posts.',
  'You want the lowest flat subscription and accept fees on the clients it brings.',
  'You use Smart Pricing or waitlists and they earn more than they cost.',
  'You work with a team: seats are included.',
];

const SWITCH: string[] = [
  'Your content already fills your calendar and you want a link with no per-client fee.',
  'You want followers to land on a page that shows only you.',
  'You want a bill that is the same every month.',
  'You work alone and take deposits through your own Stripe account.',
];

const STEPS: { title: string; text: string }[] = [
  {
    title: 'Get your client list out',
    text: 'Ask StyleSeat support how to export your clients, and save names and contact details before you change anything. If you cannot export, copy your regulars by hand: they are the ones you cannot afford to lose.',
  },
  {
    title: 'Rebuild your menu on Nelsy',
    text: 'Add services, durations and prices, and choose a payment rule for each. If you relied on StyleSeat\'s no-show policy, the nearest equivalent is a deposit plus a cancellation window.',
  },
  {
    title: 'Tell your regulars directly',
    text: 'Message existing clients your new link. People who have booked you through an app for years will keep opening that app unless you tell them where to go.',
  },
  {
    title: 'Move the bio link, then decide about the profile',
    text: 'Put the Nelsy page in your Instagram and TikTok bio. You do not have to delete your StyleSeat profile the same day. Leaving it open for a month shows you how many bookings the marketplace sends when your own followers go elsewhere, which is the cleanest test of what it is worth.',
  },
];

const RELATED: { to: string; label: string }[] = [
  { to: '/booksy-alternative-nail-techs', label: 'Booksy Alternative for Nail Techs' },
  { to: '/fresha-alternative-nail-techs', label: 'Fresha Alternative for Nail Techs' },
  { to: '/pricing', label: 'Nelsy Pricing' },
  { to: '/instagram-booking-for-nail-techs', label: 'Instagram Booking for Nail Techs' },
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

export default function StyleSeatAlternative() {
  useEffect(() => {
    document.dispatchEvent(new Event('render-complete'));
  }, []);

  return (
    <div className="font-sans min-h-screen bg-white antialiased">
      <SEOMeta title={TITLE} description={DESCRIPTION} canonical={ROUTE} jsonLd={JSON_LD} />
      <SiteNav />
      <div style={{ paddingTop: 56 }}>
        <Breadcrumb items={[{ label: 'Home', href: '/' }, { label: 'StyleSeat Alternative for Nail Techs' }]} />

        {/* ── Disclosure ── */}
        <div className="bg-amber-50 border-b border-amber-200 px-4 py-3">
          <p className="max-w-6xl mx-auto text-xs text-amber-800 text-center">
            <strong>Transparency:</strong> Published by Nelsy, which competes with StyleSeat for some nail techs and not for others. StyleSeat&apos;s figures are quoted from styleseat.com/pro, checked 1 December 2026. Where its page gives no number, we say so and do not estimate.
          </p>
        </div>

        {/* ── Hero ── */}
        <section style={{ background: 'linear-gradient(135deg, #FFF7FA 0%, #FFFFFF 60%)' }} className="px-4 pt-10 pb-12">
          <div className="max-w-3xl mx-auto">
            <motion.p initial={{ opacity: 0 }} animate={{ opacity: 1 }}
              style={{ fontSize: 11, fontWeight: 700, letterSpacing: '0.14em', color: PINK, marginBottom: 12, textTransform: 'uppercase' }}>
              STYLESEAT vs NELSY · CHECKED 1 DECEMBER 2026
            </motion.p>
            <motion.h1 initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.45 }}
              style={{ fontSize: 'clamp(1.9rem, 5.5vw, 3rem)', fontWeight: 900, color: '#0D0D0D', lineHeight: 1.08, letterSpacing: '-0.03em', marginBottom: 16 }}>
              Nelsy vs StyleSeat:{' '}
              <span style={{ color: PINK }}>A StyleSeat Alternative for Nail Techs With Their Own Audience.</span>
            </motion.h1>
            <motion.p initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.1 }}
              className="text-base sm:text-lg text-gray-500 leading-relaxed">
              StyleSeat is a marketplace: it finds you clients and charges for the ones it finds. That is a fair deal when you need clients. Once your Instagram or TikTok fills your books, it is worth asking which bookings the marketplace really produced. This page helps you answer that.
            </motion.p>
          </div>
        </section>

        {/* ── Main content ── */}
        <section className="py-10 px-4">
          <div className="max-w-3xl mx-auto space-y-14">

            <ShortAnswer>
              Nelsy is a StyleSeat alternative for nail techs whose clients come from their own Instagram or TikTok. StyleSeat lists $19 a month after a free trial, plus growth fees on revenue StyleSeat generates for you, at a rate it does not publish ({SOURCE_LABEL}, checked {CHECKED}). Nelsy costs more, ${PLANS.independent.monthly} a month, or ${PLANS.independent.yearly} a month billed yearly, charges 0% commission (standard payment processing fees apply) and has no marketplace.
            </ShortAnswer>

            <TableOfContents items={TOC_ITEMS} />

            <ContentSection {...SECTIONS[0]} />
            <ContentSection {...SECTIONS[1]} />

            {/* Comparison table */}
            <div id="comparison-table" className="scroll-mt-20">
              <motion.div {...fadeUp()}>
                <h2 className="text-xl sm:text-2xl font-bold text-gray-900 mb-2">StyleSeat vs Nelsy: comparison table</h2>
                <p className="text-gray-500 text-sm mb-5">
                  StyleSeat column: quoted from{' '}
                  <a href={SOURCE_URL} target="_blank" rel="nofollow noopener noreferrer" className="underline underline-offset-2">{SOURCE_LABEL}</a>
                  , checked {CHECKED}. Nelsy column: see <Link to="/pricing" className="underline underline-offset-2">Nelsy pricing</Link>. Card processing fees apply on both.
                </p>
                <div className="overflow-x-auto -mx-4 sm:mx-0">
                  <div className="min-w-[540px] sm:min-w-0 px-4 sm:px-0">
                    <div className="rounded-2xl overflow-hidden border border-gray-200 shadow-sm">
                      {/* A real table, so search engines and screen readers read it as one */}
                      <table className="w-full border-collapse text-left">
                        <caption className="sr-only">StyleSeat compared with Nelsy for one independent nail tech</caption>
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
                <h2 className="text-xl sm:text-2xl font-bold text-gray-900 mb-5">Stay on StyleSeat, or go direct with Nelsy?</h2>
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
                <h2 className="text-xl sm:text-2xl font-bold text-gray-900 mb-5">How to move from StyleSeat to Nelsy</h2>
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
              Your followers, your page, 0% commission.
            </motion.h2>
            <motion.p {...fadeUp(0.06)} className="text-base sm:text-lg text-white/80 mb-8 max-w-lg mx-auto">
              If your own content brings the bookings, give it a link that costs the same every month.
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
