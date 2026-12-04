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
const ROUTE = '/free-booking-app-for-nail-techs';
const MONTHLY = `$${PLANS.independent.monthly}`;
const YEARLY = `$${PLANS.independent.yearly}`;
const SQUARE_URL = 'https://squareup.com/us/en/appointments/pricing';
const SETMORE_URL = 'https://www.setmore.com/pricing';

const fadeUp = (delay = 0) => ({
  initial: { opacity: 0, y: 16 },
  whileInView: { opacity: 1, y: 0 },
  viewport: { once: true },
  transition: { duration: 0.45, delay },
} as const);

// One list for the page and for the structured data, so the two can never disagree.
// Square and Setmore facts: each vendor's own pricing page, checked 1 December 2026 (see FREE_PLANS).
const FAQ: { q: string; a: string }[] = [
  {
    q: 'Is Nelsy a free booking app?',
    a: `No. Nelsy is a paid app: ${MONTHLY} a month, or ${YEARLY} a month billed yearly. What is free is the trial: ${TRIAL_DAYS} days,. If you need a tool that stays at $0 a month, a free plan from another provider is the honest answer, and this page lists two.`,
  },
  {
    q: 'Is there a truly free booking app for nail techs?',
    a: 'There are booking tools with a $0 monthly plan. Square Appointments lists a Square Free plan at $0 a month per location, and Setmore lists a Free plan at $0 for up to 4 users (both checked 1 December 2026 on their official pricing pages). Neither is built specifically for nail techs, and card payments still carry processing fees.',
  },
  {
    q: 'If the plan is free, how does the company make money?',
    a: 'Usually in one of three ways: a fee on each card payment you take through it, paid plans that unlock features the free plan leaves out, or a fee on new clients sent by its marketplace. None of these is hidden or unfair. You just need to know which one applies before your clients are on the system.',
  },
  {
    q: 'What do I pay on Square\'s free plan?',
    a: 'According to Square\'s pricing page (checked 1 December 2026), Square Free costs $0 a month per location, and processing fees are 2.6% + 15 cents for in-person payments and 3.3% + 30 cents for online payments. On a $50 deposit paid online, that is $1.95.',
  },
  {
    q: 'Is a free trial the same as a free plan?',
    a: 'No. A free plan has no end date but usually has limits or per-payment fees. A free trial gives you the full product for a short time, then you pay or stop. Check whether a trial asks for your card up front, because that decides what happens if you forget to cancel.',
  },
  {
    q: 'When is a paid booking app worth it?',
    a: 'When what it gives you is worth more than its monthly price. One no-show prevented by a deposit, or an hour of messages saved each week, can already cover a subscription. If you take only a few bookings a month, a free plan is a sensible place to start.',
  },
];

// Every fact is quoted from the vendor's own pricing page, checked 1 December 2026.
const FREE_PLANS: { name: string; plan: string; price: string; includes: string; fees: string; source: string; sourceLabel: string }[] = [
  {
    name: 'Square Appointments',
    plan: 'Square Free',
    price: '$0 a month, per location',
    includes: 'Online booking site, appointment reminders, staff calendars',
    fees: '2.6% + 15 cents in person, 3.3% + 30 cents online',
    source: SQUARE_URL,
    sourceLabel: 'squareup.com',
  },
  {
    name: 'Setmore',
    plan: 'Free',
    price: '$0, up to 4 users',
    includes: 'Unlimited appointments, accepting payments, a booking page, email reminders and confirmations',
    fees: 'Not published on the pricing page',
    source: SETMORE_URL,
    sourceLabel: 'setmore.com',
  },
];

const JSON_LD = [
  {
    '@context': 'https://schema.org',
    '@type': 'Article',
    headline: 'Free Booking App for Nail Techs: What "Free" Really Means',
    description: `What free means in booking apps, two real $0 plans with sources, and an honest note: Nelsy is not free, it has a ${TRIAL_DAYS}-day free trial, card required to start.`,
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
      { '@type': 'ListItem', position: 2, name: 'Free Booking App for Nail Techs', item: `https://getnelsy.com${ROUTE}` },
    ],
  },
  {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    mainEntity: FAQ.map((f) => ({ '@type': 'Question', name: f.q, acceptedAnswer: { '@type': 'Answer', text: f.a } })),
  },
];

const TOC_ITEMS = [
  { id: 'straight-answer', label: 'The straight answer first' },
  { id: 'kinds-of-free', label: 'Four things "free" can mean' },
  { id: 'real-free-plans', label: 'Two real $0 plans, with sources' },
  { id: 'cost-of-free', label: 'What a free plan costs on a normal day' },
  { id: 'questions', label: 'Seven questions to ask before you choose' },
  { id: 'decide', label: 'Free plan or paid app: how to decide' },
  { id: 'nelsy-trial', label: 'What the Nelsy trial includes' },
  { id: 'faq', label: 'FAQ' },
];

const KINDS: { title: string; detail: string }[] = [
  {
    title: 'A free plan with a fee on each payment',
    detail: 'The subscription is $0 and the company earns on every card payment you take through it. You pay nothing in a week without clients. The cost appears as a slightly smaller payout on each appointment, which is easy to overlook.',
  },
  {
    title: 'A free plan with limits',
    detail: 'The basic calendar is free, and something you will want later sits in a paid plan: taking deposits, text reminders, removing the company\'s logo from your page, more than a set number of bookings. The free plan is real, but it may not be the product shown in the advert.',
  },
  {
    title: 'A free trial',
    detail: 'The whole product, free for a fixed number of days, then paid. This is what Nelsy offers. It is a way to test, not a way to stay at $0.',
  },
  {
    title: 'Free to join, with a fee on new clients',
    detail: 'Some marketplaces let you list yourself at little or no cost and charge when they send you a new client. You pay for results, which can be a fair deal if you need to be discovered.',
  },
];

const QUESTIONS: string[] = [
  'Can I take a deposit on the free plan, or is that a paid feature?',
  'What is the processing fee for an online payment, and for a payment in person?',
  'Is there a limit on bookings, services or clients?',
  'Does my booking page carry the company\'s branding, and can I remove it?',
  'Which reminders are included, and by which channel?',
  'Can I export my client list if I leave?',
  'What would the next plan up cost, and what would push me onto it?',
];

const H2 = 'text-xl sm:text-2xl font-bold text-gray-900 mb-4';
const P = 'text-gray-600 leading-relaxed mb-4';

export default function FreeBookingAppNailTechs() {
  useEffect(() => {
    document.dispatchEvent(new Event('render-complete'));
  }, []);

  return (
    <div className="font-sans min-h-screen bg-white antialiased">
      <SEOMeta
        title="Free Booking App for Nail Techs: What Free Means"
        description="Looking for a free booking app as a nail tech? What free really means, two real $0 plans with sources, and the truth: Nelsy is paid, with a 14-day free trial."
        canonical={ROUTE}
        ogType="article"
        jsonLd={JSON_LD}
      />
      <SiteNav />
      <div style={{ paddingTop: 56 }}>
        <Breadcrumb items={[{ label: 'Home', href: '/' }, { label: 'Free Booking App for Nail Techs' }]} />

        {/* ── Disclosure ── */}
        <div className="bg-amber-50 border-b border-amber-200 px-4 py-3">
          <p className="max-w-6xl mx-auto text-xs text-amber-800 text-center">
            <strong>Transparency:</strong> This page is published by Nelsy, which is a paid booking app, not a free one. Facts about other products come from their own official pricing pages, checked 1 December 2026. Plans change, so verify with each provider before you decide.
          </p>
        </div>

        {/* ── Hero ── */}
        <section style={{ background: 'linear-gradient(135deg, #FFF7FA 0%, #FFFFFF 60%)' }} className="px-4 pt-10 pb-12">
          <div className="max-w-3xl mx-auto">
            <motion.p initial={{ opacity: 0 }} animate={{ opacity: 1 }}
              style={{ fontSize: 11, fontWeight: 700, letterSpacing: '0.14em', color: PINK, marginBottom: 12, textTransform: 'uppercase' }}>
              HONEST GUIDE · UPDATED 1 DECEMBER 2026
            </motion.p>
            <motion.h1 initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.45 }}
              style={{ fontSize: 'clamp(1.9rem, 5.5vw, 3rem)', fontWeight: 900, color: '#0D0D0D', lineHeight: 1.08, letterSpacing: '-0.03em', marginBottom: 16 }}>
              Free Booking App for Nail Techs: What "Free" Really Means
            </motion.h1>
            <motion.p initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.1 }}
              className="text-base sm:text-lg text-gray-500 leading-relaxed">
              You searched for a free booking app, so here is the honest version. Nelsy is not free. Some booking tools do have a $0 plan, and for some nail techs they are the right choice. This page explains how "free" works, where the costs sit, and how to decide.
            </motion.p>
          </div>
        </section>

        {/* ── Main content ── */}
        <section className="py-10 px-4">
          <div className="max-w-3xl mx-auto space-y-14">

            <ShortAnswer>
              Nelsy is not a free booking app for nail techs: it costs {MONTHLY} a month, or {YEARLY} a month billed yearly, after a {TRIAL_DAYS}-day free trial. Booking tools with a $0 monthly plan usually earn money through a fee on each card payment, paid plans that unlock features, or a fee on new marketplace clients. A free plan is a sensible start if you take few bookings.
            </ShortAnswer>

            <TableOfContents items={TOC_ITEMS} />

            <div id="straight-answer" className="scroll-mt-20">
              <motion.div {...fadeUp()}>
                <h2 className={H2}>The straight answer first</h2>
                <div className="rounded-2xl border-2 p-5 mb-5" style={{ borderColor: PINK, backgroundColor: '#FFF7FA' }}>
                  <p className="text-sm sm:text-base text-gray-800 leading-relaxed">
                    <strong>Nelsy costs {MONTHLY} a month, or {YEARLY} a month billed yearly.</strong> It has a {TRIAL_DAYS}-day free trial. You add a card to start it and nothing is charged during the trial. After the trial you pay, or you cancel before it ends. There is no free plan.
                  </p>
                </div>
                <p className={P}>
                  If your budget for software this year is zero, that is a perfectly reasonable position when you are starting out, and you should not be talked out of it by a booking company. Skip to the{' '}
                  <a href="#real-free-plans" className="underline underline-offset-2 font-medium" style={{ color: PINK }}>two real $0 plans</a> below.
                </p>
                <p className="text-gray-600 leading-relaxed">
                  If you are open to paying once a tool earns its keep, read on. The word "free" covers several different deals, and the cheapest one on paper is not always the cheapest one in your bank account.
                </p>
              </motion.div>
            </div>

            <div id="kinds-of-free" className="scroll-mt-20">
              <motion.div {...fadeUp()}>
                <h2 className={H2}>Four things "free" can mean</h2>
                <div className="space-y-4">
                  {KINDS.map((k, i) => (
                    <div key={k.title} className="flex gap-4 items-start">
                      <span className="flex-shrink-0 w-7 h-7 rounded-full text-white text-xs font-bold flex items-center justify-center mt-0.5" style={{ backgroundColor: PINK }}>{i + 1}</span>
                      <div>
                        <h3 className="font-semibold text-gray-900 text-sm">{k.title}</h3>
                        <p className="text-sm text-gray-500 leading-relaxed mt-0.5">{k.detail}</p>
                      </div>
                    </div>
                  ))}
                </div>
              </motion.div>
            </div>

            <div id="real-free-plans" className="scroll-mt-20">
              <motion.div {...fadeUp()}>
                <h2 className={H2}>Two real $0 plans, with sources</h2>
                <p className="text-gray-500 text-sm mb-5">
                  Both are general scheduling tools used by many kinds of business, not tools made for nail techs. We only list what each company states on its own pricing page, checked 1 December 2026. Where a detail is not on that page, we say so.
                </p>
                <div className="overflow-x-auto -mx-4 sm:mx-0">
                  <div className="min-w-[640px] sm:min-w-0 px-4 sm:px-0">
                    <div className="rounded-2xl overflow-hidden border border-gray-200 shadow-sm">
                      <table className="w-full border-collapse text-left">
                        <caption className="sr-only">Free plans of Square Appointments and Setmore compared with Nelsy, which has no free plan</caption>
                        <thead>
                          <tr className="bg-gray-50 border-b border-gray-200">
                            {['App', 'Plan', 'Price', 'Listed as included', 'Card processing fees'].map((h) => (
                              <th key={h} scope="col" className="px-3 py-3 text-xs font-bold text-gray-500 uppercase tracking-wide">{h}</th>
                            ))}
                          </tr>
                        </thead>
                        <tbody>
                          {FREE_PLANS.map((p, i) => (
                            <tr key={p.name} className={`border-b border-gray-100 align-top ${i % 2 === 0 ? 'bg-white' : 'bg-gray-50/30'}`}>
                              <th scope="row" className="px-3 py-3.5 text-sm font-bold text-gray-900">
                                {p.name}
                                <a href={p.source} target="_blank" rel="nofollow noopener noreferrer" className="mt-1 block text-xs font-normal text-gray-400 underline underline-offset-2">Source: {p.sourceLabel}, checked 1 December 2026</a>
                              </th>
                              <td className="px-3 py-3.5 text-xs sm:text-sm text-gray-600">{p.plan}</td>
                              <td className="px-3 py-3.5 text-xs sm:text-sm text-gray-600">{p.price}</td>
                              <td className="px-3 py-3.5 text-xs sm:text-sm text-gray-600">{p.includes}</td>
                              <td className="px-3 py-3.5 text-xs sm:text-sm text-gray-600">{p.fees}</td>
                            </tr>
                          ))}
                          <tr className="align-top" style={{ backgroundColor: 'rgba(245,43,140,0.03)' }}>
                            <th scope="row" className="px-3 py-3.5 text-sm font-bold" style={{ color: PINK }}>
                              Nelsy
                              <Link to="/pricing" className="mt-1 block text-xs font-normal text-gray-400 underline underline-offset-2">Source: our pricing page</Link>
                            </th>
                            <td className="px-3 py-3.5 text-xs sm:text-sm text-gray-600">No free plan. One paid plan with a {TRIAL_DAYS}-day free trial, card required to start</td>
                            <td className="px-3 py-3.5 text-xs sm:text-sm text-gray-600">{MONTHLY} a month, or {YEARLY} a month billed yearly</td>
                            <td className="px-3 py-3.5 text-xs sm:text-sm text-gray-600">Branded booking page, deposits or full payment online, email confirmations and reminders, client list</td>
                            <td className="px-3 py-3.5 text-xs sm:text-sm text-gray-600">Stripe's standard fees, which depend on country and card. 0% Nelsy commission</td>
                          </tr>
                        </tbody>
                      </table>
                    </div>
                  </div>
                </div>
                <p className="mt-4 text-sm text-gray-500 leading-relaxed">
                  Sources:{' '}
                  <a href={SQUARE_URL} target="_blank" rel="nofollow noopener noreferrer" className="underline underline-offset-2 break-all">{SQUARE_URL}</a> and{' '}
                  <a href={SETMORE_URL} target="_blank" rel="nofollow noopener noreferrer" className="underline underline-offset-2 break-all">{SETMORE_URL}</a>, both checked 1 December 2026. Setmore's pricing page says the Free plan can accept payments but does not publish a processing fee there, so ask before you rely on it. On both tools, check on the vendor's page whether the features you need, deposits in particular, are part of the free plan.
                </p>
              </motion.div>
            </div>

            <div id="cost-of-free" className="scroll-mt-20">
              <motion.div {...fadeUp()}>
                <h2 className={H2}>What a free plan costs on a normal day</h2>
                <p className={P}>
                  Take the one free plan above that publishes its rates. On Square Free, an online payment costs 3.3% + 30 cents (source: Square's pricing page, checked 1 December 2026). If a client pays a $50 deposit online, the fee is $1.65 plus $0.30, so $1.95, and $48.05 reaches you. Pay in person with a tap of the card and the published rate is 2.6% + 15 cents, which is $1.45 on the same $50.
                </p>
                <p className={P}>
                  That is not a trick. Card payments cost money to process on every app, paid ones included. On Nelsy the processing is done by Stripe and its standard fee applies too. The honest comparison is therefore not "free against paid". It is: subscription plus processing fees on one side, processing fees alone on the other, at the rates each company publishes for your country.
                </p>
                <p className="text-gray-600 leading-relaxed">
                  For a nail tech with a handful of card payments a month, a $0 plan will almost certainly cost less overall. As card payments grow, small differences in the rate start to matter, and so does what the paid tool does that the free one does not. For the published prices of more apps, see our page about{' '}
                  <Link to="/best-booking-app-for-nail-techs" className="underline underline-offset-2 font-medium" style={{ color: PINK }}>the booking apps nail techs compare most</Link>.
                </p>
              </motion.div>
            </div>

            <div id="questions" className="scroll-mt-20">
              <motion.div {...fadeUp()}>
                <h2 className={H2}>Seven questions to ask before you choose</h2>
                <p className={P}>
                  Moving your clients from one booking system to another is tiring, so it pays to read the small print once. Put these to any free plan, and to any paid one.
                </p>
                <ol className="space-y-3">
                  {QUESTIONS.map((q, i) => (
                    <li key={q} className="flex gap-3 items-start">
                      <span className="flex-shrink-0 w-6 h-6 rounded-full bg-white border border-gray-200 text-xs font-bold text-gray-500 flex items-center justify-center mt-0.5">{i + 1}</span>
                      <p className="text-sm text-gray-600 leading-relaxed">{q}</p>
                    </li>
                  ))}
                </ol>
              </motion.div>
            </div>

            <div id="decide" className="scroll-mt-20">
              <motion.div {...fadeUp()}>
                <h2 className={H2}>Free plan or paid app: how to decide</h2>
                <div className="space-y-4">
                  {[
                    {
                      who: 'You are training or have just started, with a few clients a month',
                      pick: 'A free plan',
                      why: 'Your priority is practice and word of mouth, not software. A $0 calendar that stops double bookings is enough. Revisit the question when your weeks fill up.',
                    },
                    {
                      who: 'You do nails on the side, a few evenings a week',
                      pick: 'A free plan, or a paid one if no-shows hurt',
                      why: 'With few slots, each no-show is a large share of your week. If the free plan you choose lets you take deposits, stay on it. If it does not, that one feature may justify paying.',
                    },
                    {
                      who: 'You work full time and your clients come from Instagram or TikTok',
                      pick: 'A paid app built around your link in bio',
                      why: 'Your booking page is your shop window. A page with your photos, colours and menu, with deposits at booking, is worth a subscription once it saves you one missed appointment a month.',
                    },
                    {
                      who: 'You need new clients more than you need features',
                      pick: 'A marketplace',
                      why: 'Neither a free calendar nor Nelsy will bring strangers to your door. A marketplace can, for a fee on the clients it sends.',
                    },
                  ].map((item) => (
                    <div key={item.who} className="bg-white rounded-2xl border border-gray-200 p-5 shadow-sm">
                      <p className="text-sm font-bold text-gray-900 mb-1">{item.who}</p>
                      <p className="text-sm text-gray-500 leading-relaxed">
                        <span className="font-semibold" style={{ color: PINK }}>Sensible choice: {item.pick}</span>. {item.why}
                      </p>
                    </div>
                  ))}
                </div>
              </motion.div>
            </div>

            <div id="nelsy-trial" className="scroll-mt-20">
              <motion.div {...fadeUp()}>
                <h2 className={H2}>What the Nelsy trial includes</h2>
                <p className={P}>
                  The trial is the full product for {TRIAL_DAYS} days. You build your booking page, add your services with prices in your own currency, choose for each one between pay on arrival, a deposit or full payment, and share the link. You do not enter a card to begin, so nothing is charged if you simply walk away.
                </p>
                <p className={P}>
                  A good way to use those days: put the link in your bio at the start of a normal fortnight and count. How many people booked without messaging you? How many deposits arrived? Did anyone fail to show? At the end you will have your own numbers to set against {MONTHLY} a month, which is better evidence than anything on this page.
                </p>
                <p className="text-gray-600 leading-relaxed">
                  Nelsy is built for independent nail techs working alone. It has no team calendars, no marketplace and no SMS reminders. If any of those is essential to you, it is not your tool. You can look at a finished page on the{' '}
                  <Link to="/demo" className="underline underline-offset-2 font-medium" style={{ color: PINK }}>demo booking page</Link> without signing up.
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
              Not free. Free to try.
            </motion.h2>
            <motion.p {...fadeUp(0.06)} className="text-base sm:text-lg text-white/80 mb-8 max-w-lg mx-auto">
              {TRIAL_DAYS} days with the full product and nothing charged. Judge it on your own bookings, then decide.
            </motion.p>
            <motion.div {...fadeUp(0.12)}>
              <SeoCTA label={`Start your ${TRIAL_DAYS}-day free trial →`} position="footer_cta" variant="primary-dark" />
            </motion.div>
            <motion.p {...fadeUp(0.18)} className="mt-5 text-xs text-white/60">
              Then {MONTHLY} a month, or {YEARLY} a month billed yearly · 0% Nelsy commission
            </motion.p>
          </div>
        </section>

        {/* ── Related ── */}
        <section className="py-10 px-4 bg-white border-t border-gray-100">
          <div className="max-w-3xl mx-auto">
            <p className="text-xs font-bold tracking-widest text-gray-400 uppercase mb-4">KEEP READING</p>
            <div className="flex flex-wrap gap-3">
              {[
                { to: '/best-booking-app-for-nail-techs', label: 'Best Booking Apps for Nail Techs' },
                { to: '/pricing', label: 'Nelsy Pricing' },
                { to: '/nail-tech-deposits', label: 'Deposits for Nail Techs' },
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
