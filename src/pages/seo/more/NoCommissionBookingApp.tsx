import { useEffect } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import SEOMeta from '@/components/SEOMeta';
import Breadcrumb from '@/components/Breadcrumb';
import TableOfContents from '@/components/TableOfContents';
import ShortAnswer from '@/components/seo/ShortAnswer';
import SeoCTA from '@/components/SeoCTA';
import SiteNav from '@/components/layout/SiteNav';
import SiteFooter from '@/components/layout/SiteFooter';
import { PLANS, TRIAL_DAYS } from '@/lib/plans';

const PINK = '#F52B8C';
const ROUTE = '/no-commission-booking-app-nail-techs';
const MONTHLY = `$${PLANS.independent.monthly}`;
const YEARLY = `$${PLANS.independent.yearly}`;
const YEARLY_TOTAL = `$${PLANS.independent.yearlyTotal}`;

const fadeUp = (delay = 0) => ({
  initial: { opacity: 0, y: 16 },
  whileInView: { opacity: 1, y: 0 },
  viewport: { once: true },
  transition: { duration: 0.45, delay },
} as const);

// One list for the page and for the structured data, so the two can never disagree.
const FAQ: { q: string; a: string }[] = [
  {
    q: 'What does "no commission" mean for a booking app?',
    a: 'It means the app does not take a share of what your clients pay you. You pay for the software in another way, usually a fixed subscription. Card processing fees are a separate thing: they are charged by the payment company on each card payment and exist on every app, including the ones with no commission.',
  },
  {
    q: 'Does Nelsy charge commission on bookings?',
    a: `No. Nelsy charges 0% commission. The price is one flat plan, ${MONTHLY} a month or ${YEARLY} a month billed yearly, whether you take ten bookings or two hundred. Online payments go through Stripe directly to you, and Stripe's standard processing fees apply.`,
  },
  {
    q: 'Is a flat subscription always cheaper than a per-booking fee?',
    a: 'No. In a quiet month, or when you are just starting, a small fee per booking can cost less than a subscription. The flat price wins once your bookings pass the break-even point, which you find by dividing the subscription by the fee per booking. Do the sum with your own numbers.',
  },
  {
    q: 'What is a marketplace fee on new clients?',
    a: 'Some booking platforms run a directory where people search for a nail tech near them. When a new client finds you there and books, the platform charges a fee, often a share of that first appointment. It is the price of being introduced to someone who did not know you. Clients you bring yourself are normally not charged this way, but read the terms of each platform.',
  },
  {
    q: 'Is a marketplace fee ever worth paying?',
    a: 'Yes. If you have just qualified, moved to a new town or have no following yet, a marketplace can bring you people you would not reach alone, and a one-time fee on a client who then comes back for years can be good value. It makes less sense when your clients already find you on Instagram or TikTok.',
  },
  {
    q: 'Are card processing fees a commission?',
    a: 'Not in the usual sense. A processing fee pays for moving money by card and goes to the payment company. A commission is a share the booking platform keeps for itself. When you compare apps, write the two on separate lines so you compare like with like.',
  },
];

const JSON_LD = [
  {
    '@context': 'https://schema.org',
    '@type': 'Article',
    headline: 'No Commission Booking App for Nail Techs: Three Pricing Models Explained',
    description: 'Flat subscription, per-booking fee or marketplace fee on new clients: how each model works and how a nail tech can work out which is cheaper with her own numbers.',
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
      { '@type': 'ListItem', position: 2, name: 'No Commission Booking App', item: `https://getnelsy.com${ROUTE}` },
    ],
  },
  {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    mainEntity: FAQ.map((f) => ({ '@type': 'Question', name: f.q, acceptedAnswer: { '@type': 'Answer', text: f.a } })),
  },
];

const TOC_ITEMS = [
  { id: 'three-models', label: 'Three ways a booking app gets paid' },
  { id: 'models-table', label: 'The three models side by side' },
  { id: 'not-commission', label: 'What is not a commission' },
  { id: 'worked-example', label: 'A worked example with made-up numbers' },
  { id: 'your-numbers', label: 'How to do the sum with your own numbers' },
  { id: 'marketplace-worth-it', label: 'When a marketplace fee is worth paying' },
  { id: 'nelsy', label: 'How Nelsy charges' },
  { id: 'faq', label: 'FAQ' },
];

const MODELS: { name: string; pay: string; grows: string; suits: string }[] = [
  {
    name: 'Flat subscription',
    pay: 'The same amount every month',
    grows: 'It does not grow with your bookings',
    suits: 'A nail tech with a steady diary who brings her own clients',
  },
  {
    name: 'Per-booking fee',
    pay: 'A small fee each time someone books or pays through the app',
    grows: 'With every appointment you take',
    suits: 'A nail tech with few bookings, or one testing the water',
  },
  {
    name: 'Marketplace fee on new clients',
    pay: 'A share of the first visit of a client the platform sent you, often on top of a subscription',
    grows: 'With the number of new clients the platform brings',
    suits: 'A nail tech who needs to be discovered',
  },
];

// Made-up round numbers, for illustration only. They are not the prices of any real product.
const EXAMPLE_ROWS: { model: string; rule: string; busy: string; quiet: string }[] = [
  {
    model: 'App A: flat subscription',
    rule: '$30 a month',
    busy: '$30',
    quiet: '$30',
  },
  {
    model: 'App B: per-booking fee',
    rule: '$1 per booking, no subscription',
    busy: '70 x $1 = $70',
    quiet: '20 x $1 = $20',
  },
  {
    model: 'App C: marketplace',
    rule: '$15 a month, plus 20% of the first visit of each new marketplace client',
    busy: '$15 + (5 x $40 x 20%) = $55',
    quiet: '$15 + (1 x $40 x 20%) = $23',
  },
];

const H2 = 'text-xl sm:text-2xl font-bold text-gray-900 mb-4';
const P = 'text-gray-600 leading-relaxed mb-4';

export default function NoCommissionBookingApp() {
  useEffect(() => {
    document.dispatchEvent(new Event('render-complete'));
  }, []);

  return (
    <div className="font-sans min-h-screen bg-white antialiased">
      <SEOMeta
        title="No Commission Booking App for Nail Techs"
        description="Flat subscription, per-booking fee or marketplace fee on new clients: how booking apps charge nail techs, and how to work out which is cheapest for you."
        canonical={ROUTE}
        ogType="article"
        jsonLd={JSON_LD}
      />
      <SiteNav />
      <div style={{ paddingTop: 56 }}>
        <Breadcrumb items={[{ label: 'Home', href: '/' }, { label: 'No Commission Booking App' }]} />

        {/* ── Disclosure ── */}
        <div className="bg-amber-50 border-b border-amber-200 px-4 py-3">
          <p className="max-w-6xl mx-auto text-xs text-amber-800 text-center">
            <strong>Transparency:</strong> This page is published by Nelsy, a booking app with a flat subscription and 0% commission. On this page we describe the other pricing models without quoting any other company's prices. Always read the current terms of any app before you sign up.
          </p>
        </div>

        {/* ── Hero ── */}
        <section style={{ background: 'linear-gradient(135deg, #FFF7FA 0%, #FFFFFF 60%)' }} className="px-4 pt-10 pb-12">
          <div className="max-w-3xl mx-auto">
            <motion.p initial={{ opacity: 0 }} animate={{ opacity: 1 }}
              style={{ fontSize: 11, fontWeight: 700, letterSpacing: '0.14em', color: PINK, marginBottom: 12, textTransform: 'uppercase' }}>
              PRICING MODELS · UPDATED 1 DECEMBER 2026
            </motion.p>
            <motion.h1 initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.45 }}
              style={{ fontSize: 'clamp(1.9rem, 5.5vw, 3rem)', fontWeight: 900, color: '#0D0D0D', lineHeight: 1.08, letterSpacing: '-0.03em', marginBottom: 16 }}>
              A Booking App With No Commission for Nail Techs
            </motion.h1>
            <motion.p initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.1 }}
              className="text-base sm:text-lg text-gray-500 leading-relaxed">
              "No commission" is only useful if you know what you pay instead. This page explains the three ways booking apps charge, shows a worked example, and gives you a five-minute sum to find the cheapest model for your own diary. Sometimes that is not the flat one.
            </motion.p>
          </div>
        </section>

        {/* ── Main content ── */}
        <section className="py-10 px-4">
          <div className="max-w-3xl mx-auto space-y-14">

            <ShortAnswer>
              A booking app with no commission for nail techs does not take a share of what clients pay: you pay a subscription instead. Nelsy charges 0% commission on one plan, {MONTHLY} a month or {YEARLY} a month billed yearly, and online payments go through Stripe directly to you at standard processing fees. A flat price is not always cheaper: in a quiet month, a fee per booking can cost less.
            </ShortAnswer>

            <TableOfContents items={TOC_ITEMS} />

            <div id="three-models" className="scroll-mt-20">
              <motion.div {...fadeUp()}>
                <h2 className={H2}>Three ways a booking app gets paid</h2>
                <p className={P}>
                  No booking app is free to build and run, so each one has to earn money somewhere. There are three common places.
                </p>
                <p className={P}>
                  <strong className="text-gray-900">A flat subscription.</strong> You pay a fixed amount each month, like rent on a desk. A full week and an empty week cost the same. Your bill is predictable, and the more you work, the smaller the software becomes as a share of your income.
                </p>
                <p className={P}>
                  <strong className="text-gray-900">A per-booking fee.</strong> The app is cheap or free to join, and takes a small amount each time a client books or pays through it. You pay nothing in a week off. In a busy month, the fees add up quietly, one appointment at a time.
                </p>
                <p className="text-gray-600 leading-relaxed">
                  <strong className="text-gray-900">A marketplace fee on new clients.</strong> The platform runs a directory where people search for nail services near them. When a stranger finds you there and books, the platform keeps a share of that first appointment. This is what most nail techs mean by "commission". It usually comes on top of a subscription.
                </p>
              </motion.div>
            </div>

            <div id="models-table" className="scroll-mt-20">
              <motion.div {...fadeUp()}>
                <h2 className={H2}>The three models side by side</h2>
                <div className="overflow-x-auto -mx-4 sm:mx-0">
                  <div className="min-w-[620px] sm:min-w-0 px-4 sm:px-0">
                    <div className="rounded-2xl overflow-hidden border border-gray-200 shadow-sm">
                      <table className="w-full border-collapse text-left">
                        <caption className="sr-only">Flat subscription, per-booking fee and marketplace fee compared for nail techs</caption>
                        <thead>
                          <tr className="bg-gray-50 border-b border-gray-200">
                            {['Model', 'What you pay', 'How the cost grows', 'Suits'].map((h) => (
                              <th key={h} scope="col" className="px-3 py-3 text-xs font-bold text-gray-500 uppercase tracking-wide">{h}</th>
                            ))}
                          </tr>
                        </thead>
                        <tbody>
                          {MODELS.map((m, i) => (
                            <tr key={m.name} className={`border-b border-gray-100 last:border-0 align-top ${i % 2 === 0 ? 'bg-white' : 'bg-gray-50/30'}`}>
                              <th scope="row" className="px-3 py-3.5 text-sm font-semibold text-gray-900">{m.name}</th>
                              <td className="px-3 py-3.5 text-xs sm:text-sm text-gray-600">{m.pay}</td>
                              <td className="px-3 py-3.5 text-xs sm:text-sm text-gray-600">{m.grows}</td>
                              <td className="px-3 py-3.5 text-xs sm:text-sm text-gray-600">{m.suits}</td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  </div>
                </div>
                <p className="mt-4 text-sm text-gray-500 leading-relaxed">
                  Real products often blend these: a subscription plus a marketplace fee, or a free plan plus a fee per payment. Read the pricing page line by line and sort each line into one of the three.
                </p>
              </motion.div>
            </div>

            <div id="not-commission" className="scroll-mt-20">
              <motion.div {...fadeUp()}>
                <h2 className={H2}>What is not a commission</h2>
                <p className={P}>
                  One cost appears on every app and confuses the comparison: the card processing fee. When a client pays by card, the payment company charges a fee for moving the money. That fee exists whether your app charges commission or not, and whether you use a booking app at all.
                </p>
                <p className={P}>
                  So "0% commission" never means "you keep every cent of a card payment". It means the booking app itself does not take a cut. On Nelsy, online payments go through Stripe directly to you, Nelsy takes 0%, and Stripe's standard processing fee applies. That fee depends on your country and the card used.
                </p>
              </motion.div>
            </div>

            <div id="worked-example" className="scroll-mt-20">
              <motion.div {...fadeUp()}>
                <h2 className={H2}>A worked example with made-up numbers</h2>
                <div className="rounded-xl border border-amber-200 bg-amber-50 px-4 py-3 mb-5">
                  <p className="text-xs text-amber-800 leading-relaxed">
                    <strong>This is an example.</strong> Apps A, B and C do not exist. Every number below is invented and rounded to keep the arithmetic easy. They are not the prices of any real product, and they are not typical figures for the industry.
                  </p>
                </div>
                <p className={P}>
                  Imagine a nail tech whose average appointment is $40. In a busy month she does 70 appointments, and 5 of them are first visits from new clients who found her on a marketplace. In a quiet month she does 20 appointments, with 1 new marketplace client.
                </p>
                <div className="overflow-x-auto -mx-4 sm:mx-0">
                  <div className="min-w-[640px] sm:min-w-0 px-4 sm:px-0">
                    <div className="rounded-2xl overflow-hidden border border-gray-200 shadow-sm">
                      <table className="w-full border-collapse text-left">
                        <caption className="sr-only">Example only, with invented numbers: monthly cost of three pricing models in a busy month and a quiet month</caption>
                        <thead>
                          <tr className="bg-gray-50 border-b border-gray-200">
                            {['Example app', 'How it charges', 'Busy month (70 bookings)', 'Quiet month (20 bookings)'].map((h) => (
                              <th key={h} scope="col" className="px-3 py-3 text-xs font-bold text-gray-500 uppercase tracking-wide">{h}</th>
                            ))}
                          </tr>
                        </thead>
                        <tbody>
                          {EXAMPLE_ROWS.map((r, i) => (
                            <tr key={r.model} className={`border-b border-gray-100 last:border-0 align-top ${i % 2 === 0 ? 'bg-white' : 'bg-gray-50/30'}`}>
                              <th scope="row" className="px-3 py-3.5 text-sm font-semibold text-gray-900">{r.model}</th>
                              <td className="px-3 py-3.5 text-xs sm:text-sm text-gray-600">{r.rule}</td>
                              <td className="px-3 py-3.5 text-xs sm:text-sm text-gray-600">{r.busy}</td>
                              <td className="px-3 py-3.5 text-xs sm:text-sm text-gray-600">{r.quiet}</td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  </div>
                </div>
                <p className="mt-5 text-gray-600 leading-relaxed mb-4">
                  Two things stand out. In the busy month the flat subscription is the cheapest and the per-booking fee the dearest. In the quiet month the order flips: the per-booking fee costs least. Neither model is cheaper by nature. It depends on how full the diary is.
                </p>
                <p className="text-gray-600 leading-relaxed">
                  The marketplace line needs a second look. App C cost more than App A in the busy month, but it also delivered five clients she did not have before. If three of them become regulars, that fee was money well spent. If all five would have found her on Instagram anyway, it was not. Card processing fees are left out of this example because they would apply to all three.
                </p>
              </motion.div>
            </div>

            <div id="your-numbers" className="scroll-mt-20">
              <motion.div {...fadeUp()}>
                <h2 className={H2}>How to do the sum with your own numbers</h2>
                <p className={P}>Open your diary for last month and write down three numbers.</p>
                <ol className="space-y-4 mb-5">
                  {[
                    { t: 'Your number of bookings', d: 'Count every appointment, including regulars who booked by message.' },
                    { t: 'Your average appointment price', d: 'Total taken in the month divided by the number of appointments. A rough figure is enough.' },
                    { t: 'Your new clients, and where they came from', d: 'Ask them. "How did you find me?" is a normal question. Separate the ones who came from your own posts or a friend from the ones a platform sent.' },
                  ].map((s, i) => (
                    <li key={s.t} className="flex gap-4 items-start">
                      <span className="flex-shrink-0 w-7 h-7 rounded-full text-white text-xs font-bold flex items-center justify-center mt-0.5" style={{ backgroundColor: PINK }}>{i + 1}</span>
                      <div>
                        <p className="font-semibold text-gray-900 text-sm">{s.t}</p>
                        <p className="text-sm text-gray-500 leading-relaxed mt-0.5">{s.d}</p>
                      </div>
                    </li>
                  ))}
                </ol>
                <p className={P}>Then, for each app you are considering, take the figures from its own pricing page and fill in this line:</p>
                <div className="rounded-2xl border border-gray-200 bg-gray-50 p-5 mb-4">
                  <p className="text-sm text-gray-700 leading-relaxed font-medium">
                    Monthly cost = subscription + (bookings x fee per booking) + (new platform clients x average price x marketplace share)
                  </p>
                </div>
                <p className={P}>
                  If a model does not apply, that part is zero. Run the sum for your best month and your worst month, as in the example, because your answer may change between the two.
                </p>
                <p className="text-gray-600 leading-relaxed">
                  A shortcut for flat price against per-booking fee: divide the subscription by the fee per booking. The result is your break-even number of bookings. In the made-up example, $30 divided by $1 gives 30. Above 30 bookings a month the flat price is cheaper, below it the fee is.
                </p>
              </motion.div>
            </div>

            <div id="marketplace-worth-it" className="scroll-mt-20">
              <motion.div {...fadeUp()}>
                <h2 className={H2}>When a marketplace fee is worth paying</h2>
                <p className={P}>
                  Commission has a bad name among nail techs, and sometimes unfairly. A marketplace fee is the price of an introduction. Whether it is a fair price depends on whether you needed the introduction.
                </p>
                <div className="grid sm:grid-cols-2 gap-4">
                  <div className="bg-gray-50 rounded-xl p-5 border border-gray-200">
                    <p className="text-xs font-bold tracking-widest text-gray-400 uppercase mb-3">Probably worth it</p>
                    <ul className="space-y-2 text-sm text-gray-600 leading-relaxed">
                      <li>You have just qualified and your diary has gaps every day</li>
                      <li>You have moved to a town where nobody knows you</li>
                      <li>You do not post on social media and do not want to</li>
                      <li>New clients tend to come back to you for years</li>
                    </ul>
                  </div>
                  <div className="bg-gray-50 rounded-xl p-5 border border-gray-200">
                    <p className="text-xs font-bold tracking-widest text-gray-400 uppercase mb-3">Probably not</p>
                    <ul className="space-y-2 text-sm text-gray-600 leading-relaxed">
                      <li>Your new clients say "I saw your nails on Instagram"</li>
                      <li>Your diary is full and you have a waiting list</li>
                      <li>Your regulars would be shown other nail techs on the same platform</li>
                      <li>You want clients to remember your name, not the platform's</li>
                    </ul>
                  </div>
                </div>
                <p className="mt-5 text-sm text-gray-500 leading-relaxed">
                  For figures taken from official pricing pages, see our comparisons of{' '}
                  <Link to="/fresha-alternative-nail-techs" className="underline underline-offset-2 font-medium" style={{ color: PINK }}>Fresha</Link>,{' '}
                  <Link to="/booksy-alternative-nail-techs" className="underline underline-offset-2 font-medium" style={{ color: PINK }}>Booksy</Link> and the{' '}
                  <Link to="/best-booking-app-for-nail-techs" className="underline underline-offset-2 font-medium" style={{ color: PINK }}>eight booking apps nail techs compare most</Link>.
                </p>
              </motion.div>
            </div>

            <div id="nelsy" className="scroll-mt-20">
              <motion.div {...fadeUp()}>
                <h2 className={H2}>How Nelsy charges</h2>
                <p className={P}>
                  Nelsy uses the first model only. There is one plan: {MONTHLY} a month, or {YEARLY} a month billed yearly ({YEARLY_TOTAL} a year). There is no fee per booking and no fee on new clients, because Nelsy has no marketplace. Your clients come from your own links: your Instagram bio, your TikTok bio, a message you send.
                </p>
                <p className={P}>
                  That is also the limit of the model, and it is fair to say so. Nelsy will not find clients for you. If your diary is empty and you have no audience yet, a flat subscription with no marketplace gives you a nice page that nobody visits. In that situation a marketplace may serve you better for now.
                </p>
                <p className="text-gray-600 leading-relaxed">
                  The trial lasts {TRIAL_DAYS} days and does not ask for a card, so you can set up your page and see whether your own followers book through it before you pay anything. Full details are on the{' '}
                  <Link to="/pricing" className="underline underline-offset-2 font-medium" style={{ color: PINK }}>pricing page</Link>.
                </p>
              </motion.div>
            </div>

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
              One flat price. 0% commission.
            </motion.h2>
            <motion.p {...fadeUp(0.06)} className="text-base sm:text-lg text-white/80 mb-8 max-w-lg mx-auto">
              If your clients already find you on social media, keep what they pay you. Try Nelsy with your own followers first.
            </motion.p>
            <motion.div {...fadeUp(0.12)}>
              <SeoCTA label={`Start your ${TRIAL_DAYS}-day free trial →`} position="footer_cta" variant="primary-dark" />
            </motion.div>
            <motion.p {...fadeUp(0.18)} className="mt-5 text-xs text-white/60">
              No card needed to start · Cancel anytime · Standard processing fees apply
            </motion.p>
          </div>
        </section>

        {/* ── Related ── */}
        <section className="py-10 px-4 bg-white border-t border-gray-100">
          <div className="max-w-3xl mx-auto">
            <p className="text-xs font-bold tracking-widest text-gray-400 uppercase mb-4">KEEP READING</p>
            <div className="flex flex-wrap gap-3">
              {[
                { to: '/pricing', label: 'Nelsy Pricing' },
                { to: '/best-booking-app-for-nail-techs', label: 'Best Booking Apps for Nail Techs' },
                { to: '/fresha-alternative-nail-techs', label: 'Fresha vs Nelsy' },
                { to: '/booksy-alternative-nail-techs', label: 'Booksy vs Nelsy' },
                { to: '/tools', label: 'Tools for Nail Techs' },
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
