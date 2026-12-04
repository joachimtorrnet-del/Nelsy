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
const ROUTE = '/card-payments-for-nail-techs';
const MONTHLY = `$${PLANS.independent.monthly}`;
const YEARLY = `$${PLANS.independent.yearly}`;
const STRIPE_PRICING = 'https://stripe.com/pricing';

const fadeUp = (delay = 0) => ({
  initial: { opacity: 0, y: 16 },
  whileInView: { opacity: 1, y: 0 },
  viewport: { once: true },
  transition: { duration: 0.45, delay },
} as const);

// One list for the page and for the structured data, so the two can never disagree.
const FAQ: { q: string; a: string }[] = [
  {
    q: 'How do I take card payments as a nail tech?',
    a: 'You have two options, and you can use both. Online: a booking page with a payment form, so the client pays a deposit or the full price by card when she books. In person: a card reader or a tap to pay service from a payment provider, used at the end of the appointment. Online payment protects the slot before the client arrives. In-person payment does not.',
  },
  {
    q: 'What is Stripe and do I need my own account?',
    a: 'Stripe is a payment company that processes card payments made on websites and sends the money to the business. With Nelsy you connect your own Stripe account during setup, so payments from your clients go directly to you. Your clients do not need a Stripe account. They only enter their card details.',
  },
  {
    q: 'How much does it cost to take a card payment?',
    a: 'Every card payment carries a processing fee charged by the payment company. Stripe\'s fee depends on your country and on the card your client uses, so check the current rate for your country on stripe.com/pricing. Nelsy adds 0% commission on top: you pay a flat subscription and the standard processing fee, nothing per booking.',
  },
  {
    q: 'Should I ask for a deposit or the full price online?',
    a: 'A deposit suits most services: it is a small commitment for the client and it covers part of your time if she does not come. Full payment suits long or made-to-order appointments where you prepare in advance. Short, low-priced services can stay pay on arrival. With Nelsy you choose one of the three for each service.',
  },
  {
    q: 'Can clients still pay me in cash?',
    a: 'Yes. Set a service to pay on arrival and the client pays at your studio however you agree. In Nelsy you can record a payment taken at the studio, in cash or by card, so your figures for money collected are not missing the appointments paid in person.',
  },
  {
    q: 'What if Stripe is not available in my country?',
    a: 'Stripe does not operate in every country. Where it is not available, your Nelsy page still works: clients see your services, book a time and pay you at the studio. You can check the list of supported countries on Stripe\'s own website before you start.',
  },
];

const JSON_LD = [
  {
    '@context': 'https://schema.org',
    '@type': 'Article',
    headline: 'How to Take Card Payments as a Nail Tech',
    description: 'Paying online at booking or paying at the studio, what Stripe is, where the money goes and which fees apply, explained for independent nail techs.',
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
      { '@type': 'ListItem', position: 2, name: 'Card Payments for Nail Techs', item: `https://getnelsy.com${ROUTE}` },
    ],
  },
  {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    mainEntity: FAQ.map((f) => ({ '@type': 'Question', name: f.q, acceptedAnswer: { '@type': 'Answer', text: f.a } })),
  },
];

const TOC_ITEMS = [
  { id: 'two-moments', label: 'The two moments a client can pay by card' },
  { id: 'compare', label: 'Deposit, full payment or pay at the studio: side by side' },
  { id: 'stripe', label: 'What Stripe is, in plain words' },
  { id: 'where-money-goes', label: 'Where the money goes' },
  { id: 'fees', label: 'What a card payment costs you' },
  { id: 'per-service', label: 'Choosing a payment rule for each service' },
  { id: 'at-the-studio', label: 'Taking cards at the studio' },
  { id: 'setup', label: 'Setting it up, step by step' },
  { id: 'faq', label: 'FAQ' },
];

const COMPARE_ROWS: { label: string; deposit: string; full: string; studio: string }[] = [
  {
    label: 'When the client pays',
    deposit: 'Part of the price when she books, the rest at the appointment',
    full: 'The whole price when she books',
    studio: 'Everything at the end of the appointment',
  },
  {
    label: 'What you need',
    deposit: 'A booking page with online payment',
    full: 'A booking page with online payment',
    studio: 'Cash, or your own card reader',
  },
  {
    label: 'If she does not show up',
    deposit: 'You have already received the deposit',
    full: 'You have already received the full price',
    studio: 'You have received nothing',
  },
  {
    label: 'Effort for the client',
    deposit: 'Low: a small amount to confirm',
    full: 'Higher: she pays before she has met you',
    studio: 'None at booking',
  },
  {
    label: 'Fits best',
    deposit: 'Most services, especially long ones',
    full: 'Long, custom or prepared-in-advance appointments',
    studio: 'Short services and long-standing regulars',
  },
];

const SERVICE_EXAMPLES: { service: string; rule: string; why: string }[] = [
  {
    service: 'Single nail repair, 15 minutes',
    rule: 'Pay on arrival',
    why: 'The amount is small and the client is usually a regular. Asking for a card payment for one nail adds a step that protects very little.',
  },
  {
    service: 'Gel manicure, 45 minutes',
    rule: 'Pay on arrival or a small deposit',
    why: 'If your regulars always turn up, leave it on arrival. If this is the service new followers book first, a small deposit filters out the ones who were only curious.',
  },
  {
    service: 'Full set of extensions, 2 hours',
    rule: 'Deposit',
    why: 'An empty two-hour slot is hard to refill on the same day. A deposit means the client has made a real decision before you block the time.',
  },
  {
    service: 'Hand-painted nail art set, 3 hours',
    rule: 'Full payment at booking',
    why: 'You may sketch the design or order charms before she arrives. When work starts before the appointment, being paid before the appointment is reasonable.',
  },
];

const SETUP_STEPS: { title: string; detail: string }[] = [
  {
    title: 'Create your booking page',
    detail: `Start the ${TRIAL_DAYS}-day Nelsy trial. You add a card to begin and nothing is charged during the trial. Pick a template, add your photos and colours.`,
  },
  {
    title: 'Add your services',
    detail: 'Give each one a name, a duration and a price. Prices show in your own currency.',
  },
  {
    title: 'Connect Stripe',
    detail: 'Create or connect your own Stripe account from your dashboard. Stripe will ask for details about you and the bank account that receives your payouts.',
  },
  {
    title: 'Choose a payment rule for each service',
    detail: 'Pay on arrival, a deposit, or full payment at booking. You can mix the three across your menu.',
  },
  {
    title: 'Do a test booking',
    detail: 'Open your page on your phone and go through it as a client would, as far as the payment screen. Check that the service names and amounts read clearly.',
  },
  {
    title: 'Share the link',
    detail: 'Put it in your Instagram and TikTok bio and send it to anyone who messages you to book.',
  },
];

const H2 = 'text-xl sm:text-2xl font-bold text-gray-900 mb-4';
const P = 'text-gray-600 leading-relaxed mb-4';

export default function CardPaymentsNailTechs() {
  useEffect(() => {
    document.dispatchEvent(new Event('render-complete'));
  }, []);

  return (
    <div className="font-sans min-h-screen bg-white antialiased">
      <SEOMeta
        title="How to Take Card Payments as a Nail Tech"
        description="How nail techs take card payments: a deposit or full price online at booking, or card at the studio. What Stripe is, where the money goes, which fees apply."
        canonical={ROUTE}
        ogType="article"
        jsonLd={JSON_LD}
      />
      <SiteNav />
      <div style={{ paddingTop: 56 }}>
        <Breadcrumb items={[{ label: 'Home', href: '/' }, { label: 'Card Payments for Nail Techs' }]} />

        {/* ── Hero ── */}
        <section style={{ background: 'linear-gradient(135deg, #FFF7FA 0%, #FFFFFF 60%)' }} className="px-4 pt-10 pb-12">
          <div className="max-w-3xl mx-auto">
            <motion.p initial={{ opacity: 0 }} animate={{ opacity: 1 }}
              style={{ fontSize: 11, fontWeight: 700, letterSpacing: '0.14em', color: PINK, marginBottom: 12, textTransform: 'uppercase' }}>
              PAYMENTS GUIDE · UPDATED 1 DECEMBER 2026
            </motion.p>
            <motion.h1 initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.45 }}
              style={{ fontSize: 'clamp(1.9rem, 5.5vw, 3rem)', fontWeight: 900, color: '#0D0D0D', lineHeight: 1.08, letterSpacing: '-0.03em', marginBottom: 16 }}>
              How to Take Card Payments as a Nail Tech
            </motion.h1>
            <motion.p initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.1 }}
              className="text-base sm:text-lg text-gray-500 leading-relaxed">
              A client can pay you by card at two moments: online when she books, or in person when her nails are done. This guide explains both, what Stripe actually is, where the money lands and what it costs, without the jargon.
            </motion.p>
          </div>
        </section>

        {/* ── Main content ── */}
        <section className="py-10 px-4">
          <div className="max-w-3xl mx-auto space-y-14">

            <ShortAnswer>
              A nail tech can take card payments at two moments: online when the client books, or in person with a card reader when the appointment ends. Nelsy handles the online part: you connect your own Stripe account, and the client pays a deposit or the full price at booking, directly to you. Nelsy adds 0% commission on top of the standard processing fee.
            </ShortAnswer>

            <TableOfContents items={TOC_ITEMS} />

            <div id="two-moments" className="scroll-mt-20">
              <motion.div {...fadeUp()}>
                <h2 className={H2}>The two moments a client can pay by card</h2>
                <p className={P}>
                  Most nail techs start with cash and bank transfers. It works until a client says she forgot to stop at the cash machine, or a transfer is "on its way" for a week. Card payments solve that, and they come in two forms that behave very differently.
                </p>
                <p className={P}>
                  <strong className="text-gray-900">Paying online at booking.</strong> The client enters her card on your booking page before the appointment exists in your diary. You can ask for a deposit, which is part of the price, or for the full price. The slot is only taken once the payment has gone through, so a booked slot is a paid slot.
                </p>
                <p className={P}>
                  <strong className="text-gray-900">Paying at the studio.</strong> The client pays when the appointment is over, in cash or on a card reader you own. It is familiar and friendly, but nothing has been collected in advance. If she cancels an hour before, or simply does not come, the chair is empty and so is the till.
                </p>
              </motion.div>
            </div>

            <div id="compare" className="scroll-mt-20">
              <motion.div {...fadeUp()}>
                <h2 className={H2}>Deposit, full payment or pay at the studio: side by side</h2>
                <div className="overflow-x-auto -mx-4 sm:mx-0">
                  <div className="min-w-[600px] sm:min-w-0 px-4 sm:px-0">
                    <div className="rounded-2xl overflow-hidden border border-gray-200 shadow-sm">
                      <table className="w-full border-collapse text-left">
                        <caption className="sr-only">Deposit online, full payment online and payment at the studio compared for nail techs</caption>
                        <thead>
                          <tr className="bg-gray-50 border-b border-gray-200">
                            <th scope="col" className="px-3 py-3 text-xs font-bold text-gray-500 uppercase tracking-wide">&nbsp;</th>
                            {['Deposit online', 'Full price online', 'Pay at the studio'].map((h) => (
                              <th key={h} scope="col" className="px-3 py-3 text-xs font-bold text-gray-500 uppercase tracking-wide">{h}</th>
                            ))}
                          </tr>
                        </thead>
                        <tbody>
                          {COMPARE_ROWS.map((row, i) => (
                            <tr key={row.label} className={`border-b border-gray-100 last:border-0 align-top ${i % 2 === 0 ? 'bg-white' : 'bg-gray-50/30'}`}>
                              <th scope="row" className="px-3 py-3.5 text-sm font-semibold text-gray-900">{row.label}</th>
                              <td className="px-3 py-3.5 text-xs sm:text-sm text-gray-600">{row.deposit}</td>
                              <td className="px-3 py-3.5 text-xs sm:text-sm text-gray-600">{row.full}</td>
                              <td className="px-3 py-3.5 text-xs sm:text-sm text-gray-600">{row.studio}</td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  </div>
                </div>
                <p className="mt-4 text-sm text-gray-500 leading-relaxed">
                  For how much to ask and how to word a deposit policy, see our guide to{' '}
                  <Link to="/nail-tech-deposits" className="underline underline-offset-2 font-medium" style={{ color: PINK }}>deposits for nail techs</Link>.
                </p>
              </motion.div>
            </div>

            <div id="stripe" className="scroll-mt-20">
              <motion.div {...fadeUp()}>
                <h2 className={H2}>What Stripe is, in plain words</h2>
                <p className={P}>
                  Stripe is a payment company. Its job is to accept a card payment made on a website and move the money to the bank account of the business that was paid. Many online shops and apps use it behind their checkout. When a booking tool says "payments by Stripe", it means the tool shows the payment step and Stripe does the card processing.
                </p>
                <p className={P}>
                  To use it you open your own Stripe account. Stripe asks who you are and which bank account should receive your money. That can feel like a lot of questions, but it is the company moving the money, so it has to know who it is paying.
                </p>
                <p className="text-gray-600 leading-relaxed">
                  Your client needs none of this. She does not create a Stripe account and may never notice the name. She chooses her service and time, enters her card details in a secure payment form, and gets her confirmation by email.
                </p>
              </motion.div>
            </div>

            <div id="where-money-goes" className="scroll-mt-20">
              <motion.div {...fadeUp()}>
                <h2 className={H2}>Where the money goes</h2>
                <p className={P}>
                  With Nelsy, online payments go through Stripe directly to you. The Stripe account is yours, in your name, and Stripe pays what you have collected out to your bank account. Nelsy takes 0% commission on it.
                </p>
                <p className={P}>
                  How quickly a payout reaches your bank depends on your country and your Stripe account. Your Stripe dashboard shows the schedule and every payout, so you can match each one against your bank statement.
                </p>
                <div className="rounded-2xl border border-gray-200 bg-gray-50 p-5">
                  <p className="text-sm font-bold text-gray-900 mb-2">A simple way to picture it</p>
                  <ol className="space-y-2 text-sm text-gray-600 leading-relaxed list-decimal pl-5">
                    <li>Your client pays a deposit on your booking page.</li>
                    <li>Stripe processes the card and keeps its processing fee.</li>
                    <li>The rest sits in your Stripe balance.</li>
                    <li>Stripe sends your balance to your bank account on its payout schedule.</li>
                  </ol>
                </div>
              </motion.div>
            </div>

            <div id="fees" className="scroll-mt-20">
              <motion.div {...fadeUp()}>
                <h2 className={H2}>What a card payment costs you</h2>
                <p className={P}>
                  Every card payment has a processing fee, whichever company you use. It pays for the card networks and the payment company. Stripe's fee depends on your country and on the kind of card your client pays with, so we do not quote a number here. Check the current rate for your country on{' '}
                  <a href={STRIPE_PRICING} target="_blank" rel="nofollow noopener noreferrer" className="underline underline-offset-2 font-medium" style={{ color: PINK }}>stripe.com/pricing</a>.
                </p>
                <p className={P}>Two different costs are easy to mix up:</p>
                <ul className="space-y-3 mb-4">
                  <li className="flex gap-3 items-start">
                    <span className="flex-shrink-0 w-2 h-2 rounded-full mt-2.5" style={{ backgroundColor: PINK }} />
                    <p className="text-sm text-gray-600 leading-relaxed"><strong className="text-gray-900">The processing fee.</strong> Charged by Stripe on each card payment. It applies to online payments on Nelsy as it does anywhere else.</p>
                  </li>
                  <li className="flex gap-3 items-start">
                    <span className="flex-shrink-0 w-2 h-2 rounded-full mt-2.5" style={{ backgroundColor: PINK }} />
                    <p className="text-sm text-gray-600 leading-relaxed"><strong className="text-gray-900">The price of the booking software.</strong> Nelsy is one flat plan: {MONTHLY} a month, or {YEARLY} a month billed yearly, with 0% commission on your bookings. See the <Link to="/pricing" className="underline underline-offset-2 font-medium" style={{ color: PINK }}>pricing page</Link>.</p>
                  </li>
                </ul>
                <p className="text-gray-600 leading-relaxed">
                  Should you raise your prices to cover the fee? That is your call. Many nail techs treat it as a cost of running the business, like gel and files. Rules about adding a surcharge for card payments differ from country to country, so check yours before you add one.
                </p>
              </motion.div>
            </div>

            <div id="per-service" className="scroll-mt-20">
              <motion.div {...fadeUp()}>
                <h2 className={H2}>Choosing a payment rule for each service</h2>
                <p className={P}>
                  On Nelsy each service has its own rule: pay on arrival, a deposit, or full payment at booking. Here is how that could look on a typical menu. These are illustrations to help you think, not rules.
                </p>
                <div className="space-y-4">
                  {SERVICE_EXAMPLES.map((ex) => (
                    <div key={ex.service} className="bg-white rounded-2xl border border-gray-200 p-5 shadow-sm">
                      <p className="text-sm font-bold text-gray-900">{ex.service}</p>
                      <p className="text-sm font-semibold mt-1" style={{ color: PINK }}>{ex.rule}</p>
                      <p className="text-sm text-gray-500 leading-relaxed mt-1">{ex.why}</p>
                    </div>
                  ))}
                </div>
              </motion.div>
            </div>

            <div id="at-the-studio" className="scroll-mt-20">
              <motion.div {...fadeUp()}>
                <h2 className={H2}>Taking cards at the studio</h2>
                <p className={P}>
                  To take a card in person you need a card reader, or a tap to pay service on your phone, from a payment provider. Nelsy does not sell or supply card readers, so this part is separate from your booking page and you are free to choose the provider you like.
                </p>
                <p className={P}>
                  What Nelsy does is keep the record complete. When a client pays the balance in cash or on your reader, you record that payment on her booking. Your money collected then includes the appointments paid in person, next to the deposits and full payments taken online.
                </p>
                <p className="text-gray-600 leading-relaxed">
                  A common setup looks like this: deposit online at booking, balance at the studio in cash or by card. The client has committed, you are covered for the slot, and the larger part of the price is still paid face to face.
                </p>
              </motion.div>
            </div>

            <div id="setup" className="scroll-mt-20">
              <motion.div {...fadeUp()}>
                <h2 className={H2}>Setting it up, step by step</h2>
                <ol className="space-y-4">
                  {SETUP_STEPS.map((step, i) => (
                    <li key={step.title} className="flex gap-4 items-start">
                      <span className="flex-shrink-0 w-7 h-7 rounded-full text-white text-xs font-bold flex items-center justify-center mt-0.5" style={{ backgroundColor: PINK }}>{i + 1}</span>
                      <div>
                        <p className="font-semibold text-gray-900 text-sm">{step.title}</p>
                        <p className="text-sm text-gray-500 leading-relaxed mt-0.5">{step.detail}</p>
                      </div>
                    </li>
                  ))}
                </ol>
                <p className="mt-5 text-sm text-gray-500 leading-relaxed">
                  Stripe is not available in every country. Where it is not, skip step 3: clients still book on your page and pay you at the studio. You can look at a finished page first on the{' '}
                  <Link to="/demo" className="underline underline-offset-2 font-medium" style={{ color: PINK }}>demo booking page</Link>.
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
              Get paid when they book, not when they remember.
            </motion.h2>
            <motion.p {...fadeUp(0.06)} className="text-base sm:text-lg text-white/80 mb-8 max-w-lg mx-auto">
              Deposits and full payments by card on your own booking page, sent directly to you through Stripe.
            </motion.p>
            <motion.div {...fadeUp(0.12)}>
              <SeoCTA label={`Start your ${TRIAL_DAYS}-day free trial →`} position="footer_cta" variant="primary-dark" />
            </motion.div>
            <motion.p {...fadeUp(0.18)} className="mt-5 text-xs text-white/60">
              $0 today · 0% Nelsy commission · Standard processing fees apply
            </motion.p>
          </div>
        </section>

        {/* ── Related ── */}
        <section className="py-10 px-4 bg-white border-t border-gray-100">
          <div className="max-w-3xl mx-auto">
            <p className="text-xs font-bold tracking-widest text-gray-400 uppercase mb-4">KEEP READING</p>
            <div className="flex flex-wrap gap-3">
              {[
                { to: '/nail-tech-deposits', label: 'How to Collect Deposits' },
                { to: '/pricing', label: 'Nelsy Pricing' },
                { to: '/best-booking-app-for-nail-techs', label: 'Best Booking Apps for Nail Techs' },
                { to: '/demo', label: 'Demo Booking Page' },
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
