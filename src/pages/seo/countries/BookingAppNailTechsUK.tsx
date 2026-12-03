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
const ROUTE = '/booking-app-for-nail-techs-uk';

const fadeUp = (delay = 0) => ({
  initial: { opacity: 0, y: 16 },
  whileInView: { opacity: 1, y: 0 },
  viewport: { once: true },
  transition: { duration: 0.45, delay },
} as const);

// The Nelsy subscription is priced in US dollars everywhere. Never hardcode it: it comes from PLANS.
const MONTHLY = `$${PLANS.independent.monthly}`;
const YEARLY = `$${PLANS.independent.yearly}`;
const YEARLY_TOTAL = `$${PLANS.independent.yearlyTotal}`;

const H2 = 'text-xl sm:text-2xl font-bold text-gray-900 mb-4';
const P = 'text-gray-600 leading-relaxed mb-4';
const A = 'font-semibold underline underline-offset-2 text-gray-900';

// UK facts come from the code: GBP in supabase/functions/_shared/region.ts, Stripe (verified group)
// and Europe/London in src/lib/stripe-countries.ts.
const FACTS: { label: string; value: string }[] = [
  { label: 'Prices on your booking page', value: 'Shown in pounds sterling (GBP).' },
  { label: 'Online deposits and payments', value: 'Yes. You connect your own Stripe account. The UK is in the group of countries Nelsy has verified for Stripe.' },
  { label: 'Where the money goes', value: 'Straight to you through Stripe. 0% Nelsy commission. Standard Stripe processing fees apply.' },
  { label: 'Time zone', value: 'UK time (Europe/London). Your opening hours follow it.' },
  { label: 'Client reminders', value: 'An email confirmation, then an email reminder 24 hours before. No text message reminders.' },
  { label: 'Nelsy subscription', value: `${MONTHLY} a month, or ${YEARLY} a month billed yearly (${YEARLY_TOTAL} a year). Billed in US dollars: your bank converts it to pounds.` },
  { label: 'Free trial', value: `${TRIAL_DAYS} days, no card needed to start.` },
];

// One list for the page and for the structured data, so the two can never disagree.
const FAQ: { q: string; a: string }[] = [
  {
    q: 'Can nail technicians in the UK use Nelsy?',
    a: 'Yes. A nail technician in the UK can set up a Nelsy booking page, show her prices in pounds and connect Stripe to take deposits and payments online. Opening hours follow UK time.',
  },
  {
    q: 'Can I take deposits in pounds with Nelsy?',
    a: 'Yes. Once your Stripe account is connected, you choose for each service whether the client pays on arrival, pays a deposit or pays in full when she books. The client pays in pounds by card and the money goes directly to you through Stripe. Nelsy takes 0% commission; standard Stripe processing fees apply.',
  },
  {
    q: 'Why is the Nelsy subscription in dollars if I work in the UK?',
    a: `Nelsy has one plan, priced in US dollars for every country: ${MONTHLY} a month, or ${YEARLY} a month billed yearly (${YEARLY_TOTAL} a year). Your card is charged in dollars and your bank converts it to pounds at its own rate, so the amount in pounds can vary slightly. Your clients never see dollars: your own prices and deposits are in pounds.`,
  },
  {
    q: 'Does Nelsy send text reminders to my clients?',
    a: 'No. Nelsy sends an email confirmation when the client books and an email reminder 24 hours before the appointment. There are no text message reminders, so if your clients rely on texts, take that into account before you choose.',
  },
  {
    q: 'I rent a desk in a salon. Can I use Nelsy just for my own clients?',
    a: 'Yes. Nelsy is built for one nail technician working for herself, whether that is at home, mobile or at a rented desk. Your page and your client list are yours. It is not designed to run a whole salon: there are no staff calendars.',
  },
  {
    q: 'Will Nelsy bring me new clients in my town?',
    a: 'No. Nelsy has no marketplace or directory. Clients reach your booking page from your own links, such as your Instagram or TikTok bio. If you need strangers to discover you, a marketplace app is the better tool for that job.',
  },
];

const JSON_LD = [
  {
    '@context': 'https://schema.org',
    '@type': 'WebPage',
    name: 'Booking App for Nail Techs in the UK',
    description: 'What Nelsy does for independent nail technicians in the UK: prices in pounds, online deposits through Stripe, email reminders and a subscription billed in US dollars.',
    url: `https://getnelsy.com${ROUTE}`,
    inLanguage: 'en-GB',
    datePublished: '2026-12-01',
    dateModified: '2026-12-01',
    publisher: { '@type': 'Organization', name: 'Nelsy', url: 'https://getnelsy.com' },
    isPartOf: { '@type': 'WebSite', url: 'https://getnelsy.com' },
  },
  {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: [
      { '@type': 'ListItem', position: 1, name: 'Home', item: 'https://getnelsy.com/' },
      { '@type': 'ListItem', position: 2, name: 'Booking App for Nail Techs UK', item: `https://getnelsy.com${ROUTE}` },
    ],
  },
  {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    mainEntity: FAQ.map((f) => ({ '@type': 'Question', name: f.q, acceptedAnswer: { '@type': 'Answer', text: f.a } })),
  },
];

const TOC_ITEMS = [
  { id: 'dm-diary', label: 'How bookings usually reach a UK nail technician' },
  { id: 'nelsy-in-the-uk', label: 'What Nelsy does in the UK' },
  { id: 'deposit-example', label: 'A deposit on a full set, in pounds' },
  { id: 'where-you-work', label: 'Home salon, rented desk or mobile' },
  { id: 'cost', label: 'What it costs, and why it is in dollars' },
  { id: 'not-for-you', label: 'When a different app is the better choice' },
  { id: 'faq', label: 'FAQ' },
];

export default function BookingAppNailTechsUK() {
  useEffect(() => {
    document.dispatchEvent(new Event('render-complete'));
  }, []);

  return (
    <div className="font-sans min-h-screen bg-white antialiased">
      <SEOMeta
        title="Booking App for Nail Techs UK: Your Own Page | Nelsy"
        description="Booking app for nail techs in the UK: your own booking page with prices in pounds, deposits by card through Stripe, email reminders and 0% Nelsy commission."
        canonical={ROUTE}
        jsonLd={JSON_LD}
      />
      <SiteNav />
      <div style={{ paddingTop: 56 }}>
        <Breadcrumb items={[{ label: 'Home', href: '/' }, { label: 'Booking App for Nail Techs UK' }]} />

        {/* ── Disclosure ── */}
        <div className="bg-amber-50 border-b border-amber-200 px-4 py-3">
          <p className="max-w-6xl mx-auto text-xs text-amber-800 text-center">
            <strong>Transparency:</strong> This page is published by Nelsy. It describes our own product and says where another kind of app would suit you better. It is not legal or tax advice.
          </p>
        </div>

        {/* ── Hero ── */}
        <section style={{ background: 'linear-gradient(135deg, #FFF7FA 0%, #FFFFFF 60%)' }} className="px-4 pt-10 pb-12">
          <div className="max-w-3xl mx-auto">
            <motion.p initial={{ opacity: 0 }} animate={{ opacity: 1 }}
              style={{ fontSize: 11, fontWeight: 700, letterSpacing: '0.14em', color: PINK, marginBottom: 12, textTransform: 'uppercase' }}>
              UNITED KINGDOM · UPDATED 1 DECEMBER 2026
            </motion.p>
            <motion.h1 initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.45 }}
              style={{ fontSize: 'clamp(1.9rem, 5.5vw, 3rem)', fontWeight: 900, color: '#0D0D0D', lineHeight: 1.08, letterSpacing: '-0.03em', marginBottom: 16 }}>
              Booking app for nail techs in the UK
            </motion.h1>
            <motion.p initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.1 }}
              className="text-base sm:text-lg text-gray-500 leading-relaxed mb-6">
              If you are a nail technician in the UK, your diary probably lives in three places: Instagram DMs, a notes app and your head. Nelsy turns that into one link in your bio. Clients see your prices in pounds, pick a slot and, if you ask for one, pay a deposit by card. This page sets out exactly what works in the UK, what it costs, and when a different kind of app would serve you better.
            </motion.p>
            <SeoCTA position="hero" />
          </div>
        </section>

        {/* ── Main content ── */}
        <section className="py-10 px-4">
          <div className="max-w-3xl mx-auto space-y-14">

            <ShortAnswer>
              Nelsy is a booking app for independent nail technicians in the UK: one booking page for your link in bio, with prices in pounds sterling. Clients pick a slot, can pay a deposit by card through your own Stripe account, and get an email reminder 24 hours before. Nelsy takes 0% commission (standard Stripe processing fees apply) and costs {MONTHLY} a month, or {YEARLY} a month billed yearly.
            </ShortAnswer>

            <TableOfContents items={TOC_ITEMS} />

            <div id="dm-diary" className="scroll-mt-20">
              <motion.div {...fadeUp()}>
                <h2 className={H2}>How bookings usually reach a UK nail technician</h2>
                <p className={P}>
                  A client sees a set you posted and replies to your story at eleven at night: "Hiya, any space Saturday?" You answer between clients the next morning. She replies at lunch, by which time Saturday has gone to somebody else. Then comes the back and forth about infills or a new set, the price, and how long she should allow.
                </p>
                <p className={P}>
                  None of this is difficult. It is slow, and it repeats with every client every few weeks. The deposit adds another round: you send your bank details, wait for the transfer, open your banking app to check it landed, then confirm the slot. On a full day you do all of that with gel on your gloves.
                </p>
                <p className={P}>
                  A booking app does not change your nails or your clients. It takes the questions that have the same answer every time (what do you offer, how long does it take, how much is it, when are you free) and puts the answers on a page that works while you are filing. Our guide to <Link to="/instagram-booking-for-nail-techs" className={A}>Instagram booking for nail techs</Link> covers the bio link side in more detail.
                </p>
              </motion.div>
            </div>

            <div id="nelsy-in-the-uk" className="scroll-mt-20">
              <motion.div {...fadeUp()}>
                <h2 className={H2}>What Nelsy does in the UK</h2>
                <p className={P}>
                  Nelsy is a booking page you put in your Instagram or TikTok bio. It carries your name, your photos, your colours and your services, and clients can book on it day or night. Here is what is true for a nail technician based in the UK today.
                </p>
                <div className="overflow-x-auto -mx-4 sm:mx-0">
                  <div className="px-4 sm:px-0">
                    <div className="rounded-2xl overflow-hidden border border-gray-200 shadow-sm">
                      <table className="w-full border-collapse text-left">
                        <caption className="sr-only">Nelsy for nail technicians in the United Kingdom: currency, online payments, time zone, reminders and subscription</caption>
                        <thead>
                          <tr className="bg-gray-50 border-b border-gray-200">
                            <th scope="col" className="w-2/5 px-4 py-3 text-xs font-bold text-gray-500 uppercase tracking-wide">Question</th>
                            <th scope="col" className="px-4 py-3 text-xs font-bold uppercase tracking-wide" style={{ color: PINK }}>In the UK</th>
                          </tr>
                        </thead>
                        <tbody>
                          {FACTS.map((row, i) => (
                            <tr key={row.label} className={`border-b border-gray-100 last:border-0 align-top ${i % 2 === 0 ? 'bg-white' : 'bg-gray-50/30'}`}>
                              <th scope="row" className="px-4 py-3.5 text-xs sm:text-sm text-gray-700 font-medium leading-snug">{row.label}</th>
                              <td className="px-4 py-3.5 text-xs sm:text-sm text-gray-600 leading-snug">{row.value}</td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  </div>
                </div>
                <p className="text-gray-600 leading-relaxed mt-5">
                  Around the booking page you get a client list with visit history and private notes (the client who is allergic to a certain brand, the one who always wants almond), and simple analytics: page visits, bookings, money collected and where your traffic came from.
                </p>
              </motion.div>
            </div>

            <div id="deposit-example" className="scroll-mt-20">
              <motion.div {...fadeUp()}>
                <h2 className={H2}>A deposit on a full set, in pounds</h2>
                <p className={P}>
                  The figures below are an example to show how the options work. They are not a recommendation and not a market price. Say you charge £40 for a full set of acrylics, £28 for infills and £55 for a long nail art appointment.
                </p>
                <div className="space-y-4 mb-5">
                  {[
                    { title: 'Infills for regulars: pay on arrival', detail: 'She books her slot on your page and pays the £28 at your desk, as she always has.' },
                    { title: 'Full set of acrylics: £10 deposit', detail: 'She pays £10 by card when she books. The slot is only hers once the deposit has gone through. The remaining £30 is paid on the day.' },
                    { title: 'Nail art appointment: full payment', detail: 'For the two hour slot you cannot easily refill, she pays the £55 when she books.' },
                  ].map((item) => (
                    <div key={item.title} className="flex gap-4 items-start">
                      <span className="flex-shrink-0 w-2 h-2 rounded-full mt-2.5" style={{ backgroundColor: PINK }} />
                      <div>
                        <p className="font-semibold text-gray-900 text-sm">{item.title}</p>
                        <p className="text-sm text-gray-500 leading-relaxed mt-0.5">{item.detail}</p>
                      </div>
                    </div>
                  ))}
                </div>
                <p className={P}>
                  You make that choice service by service. When the balance is paid at your desk, in cash or on your card reader, you can record it in Nelsy so the money collected in your dashboard matches your actual day.
                </p>
                <p className={P}>
                  You also set the rules: a cancellation window, a minimum notice before booking and a buffer between appointments. Clients can reschedule or cancel from a link in their email, inside those rules. What you may keep when a client cancels is not something this page can tell you: check the rules that apply to deposits and cancellations where you work, and make your policy clear to clients before they book. For the practical side, see <Link to="/nail-tech-deposits" className={A}>how nail techs collect deposits</Link>.
                </p>
              </motion.div>
            </div>

            <div id="where-you-work" className="scroll-mt-20">
              <motion.div {...fadeUp()}>
                <h2 className={H2}>Home salon, rented desk or mobile</h2>
                <p className={P}>
                  Nelsy is built for one person. That fits the way many UK nail technicians work: a room at home, a desk rented inside a hair or beauty salon, or a kit in the boot of the car.
                </p>
                <p className={P}>
                  If you rent a desk, your booking page belongs to you, not to the salon. Your link, your client list and your notes stay with you if you move to another salon or set up at home. If you are mobile, the buffer between appointments gives you time to pack up and drive. If you work from home, the minimum notice stops a booking landing for twenty minutes from now while you are doing the school run.
                </p>
                <p className={P}>
                  Not every client will use the link, and that is fine. For your nan's friend who rings, or the regular who still texts, you add the booking yourself and it sits in the same diary as the online ones.
                </p>
              </motion.div>
            </div>

            <div id="cost" className="scroll-mt-20">
              <motion.div {...fadeUp()}>
                <h2 className={H2}>What it costs, and why it is in dollars</h2>
                <p className={P}>
                  There is one plan. It costs {MONTHLY} a month, or {YEARLY} a month if you pay yearly ({YEARLY_TOTAL} a year), after a {TRIAL_DAYS}-day free trial that needs no card to start. Nelsy takes 0% commission on your bookings. When a client pays online, standard Stripe processing fees apply, as with any card payment.
                </p>
                <p className={P}>
                  The subscription is billed in US dollars for every country, the UK included. Your card is charged in dollars and your bank converts it to pounds at its own rate, so the figure on your statement can move a little from one month to the next. Ask your bank whether it adds a charge for payments in a foreign currency.
                </p>
                <p className={P}>
                  Your clients never see any of this. Their side is entirely in pounds: your price list, their deposit and their email confirmation. The full detail is on the <Link to="/pricing" className={A}>pricing page</Link>.
                </p>
              </motion.div>
            </div>

            <div id="not-for-you" className="scroll-mt-20">
              <motion.div {...fadeUp()}>
                <h2 className={H2}>When a different app is the better choice</h2>
                <div className="space-y-4">
                  {[
                    { type: 'You have just qualified and nobody follows you yet', reason: 'Marketplace apps exist for this: they list you in a directory where people search for nails near them. Nelsy has no marketplace, so it only works if clients already reach you through your own links. A marketplace can be the better start, and you can add your own page later.' },
                    { type: 'You run a salon with several technicians', reason: 'Nelsy has no staff calendars. Salon software built for teams will suit you better.' },
                    { type: 'Your clients only respond to texts', reason: 'Nelsy confirms and reminds by email. If text reminders are essential to you, choose a tool that sends them.' },
                  ].map((item) => (
                    <div key={item.type} className="bg-white rounded-2xl border border-gray-200 p-5 shadow-sm">
                      <p className="text-sm font-bold text-gray-900 mb-1">{item.type}</p>
                      <p className="text-sm text-gray-500 leading-relaxed">{item.reason}</p>
                    </div>
                  ))}
                </div>
                <p className="text-gray-600 leading-relaxed mt-5">
                  To see how the main options compare, read our guide to the <Link to="/best-booking-app-for-nail-techs" className={A}>best booking apps for nail techs</Link>.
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
              Put your diary in your bio.
            </motion.h2>
            <motion.p {...fadeUp(0.06)} className="text-base sm:text-lg text-white/80 mb-8 max-w-lg mx-auto">
              Set up your page, add your services in pounds and share the link. Try it for {TRIAL_DAYS} days before you decide.
            </motion.p>
            <motion.div {...fadeUp(0.12)}>
              <SeoCTA label={`Start your ${TRIAL_DAYS}-day free trial →`} position="footer_cta" variant="primary-dark" />
            </motion.div>
            <motion.p {...fadeUp(0.18)} className="mt-5 text-xs text-white/60">
              No card needed to start · Cancel anytime · 0% Nelsy commission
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
                { to: '/instagram-booking-for-nail-techs', label: 'Instagram Booking for Nail Techs' },
                { to: '/best-booking-app-for-nail-techs', label: 'Best Booking Apps Compared' },
                { to: '/demo', label: 'See a Demo Page' },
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
