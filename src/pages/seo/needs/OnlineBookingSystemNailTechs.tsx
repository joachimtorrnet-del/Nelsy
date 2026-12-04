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
const ROUTE = '/online-booking-system-for-nail-techs';
const H2 = 'text-xl sm:text-2xl font-bold text-gray-900 mb-4';
const P = 'text-gray-600 leading-relaxed mb-4';
const LINK = 'underline underline-offset-2 text-gray-900 font-medium';

const fadeUp = (delay = 0) => ({
  initial: { opacity: 0, y: 16 },
  whileInView: { opacity: 1, y: 0 },
  viewport: { once: true },
  transition: { duration: 0.45, delay },
} as const);

// One list for the page and for the structured data, so the two can never disagree.
const FAQ: { q: string; a: string }[] = [
  {
    q: 'How does an online booking system work for a nail tech?',
    a: 'You enter your services with a duration and a price, then your opening hours. The system works out which times are free and shows them on a page you share. A client picks a service and a time, pays if you ask for payment, and both of you receive a confirmation. With Nelsy she also gets an email reminder 24 hours before, and a link to reschedule or cancel inside your rules.',
  },
  {
    q: 'How long does it take to set up online booking?',
    a: 'Plan for one sitting. The slow part is not the software, it is deciding your menu: which services you list, how long each one really takes and what you charge. If you already have a price list saved as an Instagram highlight, you are mostly copying it across.',
  },
  {
    q: 'Can clients still book me by DM or WhatsApp?',
    a: 'Yes. Some regulars will always message you, and that is fine. With Nelsy you add those bookings yourself, so the time is blocked on your page and the appointment sits in the same diary as the ones made online.',
  },
  {
    q: 'What stops a client booking a full set one hour from now?',
    a: 'A minimum notice rule. You decide how far ahead a booking must be made, and the page stops offering times that are too close. It protects you from a surprise appointment while you are out buying supplies.',
  },
  {
    q: 'Do I have to take payment online?',
    a: 'No. On Nelsy you choose for each service: pay on arrival, a deposit, or full payment at booking. Online payments go through Stripe, directly to you. Stripe is not available in every country; where it is not, clients still book online and pay you at the studio.',
  },
  {
    q: 'How does a deposit work with online booking?',
    a: 'You set the deposit on the service. The client pays it by card while she books, before the appointment is confirmed, and the rest is paid at the appointment. If she cancels, your cancellation policy decides whether the deposit is refunded, so state that policy before she pays. On Nelsy the deposit goes through Stripe, directly to you.',
  },
  {
    q: 'Will times show correctly if a client is in another time zone?',
    a: 'Your opening hours follow your own time zone, so the times you set are the times you work. Prices are shown in your own currency.',
  },
  {
    q: 'How much does Nelsy cost?',
    a: `One plan: $${PLANS.independent.monthly} a month, or $${PLANS.independent.yearly} a month billed yearly. The free trial lasts ${TRIAL_DAYS} days: you add a card to start and nothing is charged during the trial. Nelsy takes 0% commission; standard payment processing fees apply to online payments.`,
  },
];

const JSON_LD = [
  {
    '@context': 'https://schema.org',
    '@type': 'Article',
    headline: 'Online Booking System for Nail Techs: How It Works',
    description: 'A step by step walk through online booking for a nail tech: service menu, availability, the client choosing a time, confirmation, reminder and changes.',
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
      { '@type': 'ListItem', position: 2, name: 'Online Booking System for Nail Techs', item: `https://getnelsy.com${ROUTE}` },
    ],
  },
  {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    mainEntity: FAQ.map((f) => ({ '@type': 'Question', name: f.q, acceptedAnswer: { '@type': 'Answer', text: f.a } })),
  },
];

const TOC_ITEMS = [
  { id: 'before-and-after', label: 'What online booking replaces' },
  { id: 'service-menu', label: 'Step 1: your service menu' },
  { id: 'availability', label: 'Step 2: your availability' },
  { id: 'client-books', label: 'Step 3: the client picks a time' },
  { id: 'confirmation', label: 'Step 4: confirmation and reminder' },
  { id: 'changes', label: 'Step 5: changes and cancellations' },
  { id: 'your-side', label: 'What you see on your side' },
  { id: 'limits', label: 'What Nelsy does not do' },
  { id: 'faq', label: 'FAQ' },
];

// Example menu only: the amounts are illustrations, not recommendations.
const MENU: { service: string; duration: string; price: string; payment: string }[] = [
  { service: 'Gel-X full set', duration: '1 h 45', price: '$70', payment: 'Deposit at booking' },
  { service: 'Builder gel infill', duration: '1 h 15', price: '$45', payment: 'Deposit at booking' },
  { service: 'Gel manicure, natural nails', duration: '50 min', price: '$35', payment: 'Pay on arrival' },
  { service: 'Soak-off removal only', duration: '25 min', price: '$12', payment: 'Pay on arrival' },
  { service: 'Full set with hand-painted art', duration: '2 h 30', price: '$95', payment: 'Full payment at booking' },
];

function Step({ id, n, title, children }: { id: string; n: number; title: string; children: React.ReactNode }) {
  return (
    <div id={id} className="scroll-mt-20">
      <motion.div {...fadeUp()}>
        <div className="flex items-center gap-3 mb-4">
          <span className="flex-shrink-0 w-9 h-9 rounded-full text-white font-black text-sm flex items-center justify-center"
            style={{ backgroundColor: PINK, boxShadow: '0 4px 12px rgba(245,43,140,0.3)' }}>
            {n}
          </span>
          <h2 className="text-xl sm:text-2xl font-bold text-gray-900">{title}</h2>
        </div>
        {children}
      </motion.div>
    </div>
  );
}

export default function OnlineBookingSystemNailTechs() {
  useEffect(() => {
    document.dispatchEvent(new Event('render-complete'));
  }, []);

  return (
    <div className="font-sans min-h-screen bg-white antialiased">
      <SEOMeta
        title="Online Booking System for Nail Techs: How It Works | Nelsy"
        description="How an online booking system works for a nail tech, step by step: service menu, availability, the client picking a time, confirmation, reminder and changes."
        canonical={ROUTE}
        ogType="article"
        jsonLd={JSON_LD}
      />
      <SiteNav />
      <div style={{ paddingTop: 56 }}>
        <Breadcrumb items={[{ label: 'Home', href: '/' }, { label: 'Online Booking System for Nail Techs' }]} />

        {/* ── Hero ── */}
        <section style={{ background: 'linear-gradient(135deg, #FFF7FA 0%, #FFFFFF 60%)' }} className="px-4 pt-10 pb-12">
          <div className="max-w-3xl mx-auto">
            <motion.p initial={{ opacity: 0 }} animate={{ opacity: 1 }}
              style={{ fontSize: 11, fontWeight: 700, letterSpacing: '0.14em', color: PINK, marginBottom: 12, textTransform: 'uppercase' }}>
              STEP BY STEP · UPDATED 1 DECEMBER 2026
            </motion.p>
            <motion.h1 initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.45 }}
              style={{ fontSize: 'clamp(1.9rem, 5.5vw, 3rem)', fontWeight: 900, color: '#0D0D0D', lineHeight: 1.08, letterSpacing: '-0.03em', marginBottom: 16 }}>
              Online Booking System for Nail Techs: From First Tap to Finished Set
            </motion.h1>
            <motion.p initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.1 }}
              className="text-base sm:text-lg text-gray-500 leading-relaxed mb-7">
              If you have never used one, an online booking system can sound like more to manage. It is the opposite. This page follows a single appointment from the moment you list the service to the moment the client sits down, so you can see exactly what you set up once and what then runs on its own.
            </motion.p>
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.2 }}>
              <SeoCTA label="Set up my online booking →" position="hero" />
            </motion.div>
          </div>
        </section>

        {/* ── Main content ── */}
        <section className="py-10 px-4">
          <div className="max-w-3xl mx-auto space-y-14">

            <ShortAnswer>
              An online booking system for nail techs is a page where clients choose a service and a free time without messaging you. With Nelsy you list each service with its price and duration, and clients book, pay a deposit if asked and get an email reminder 24 hours before. It costs ${PLANS.independent.monthly} a month, or ${PLANS.independent.yearly} a month billed yearly, with 0% Nelsy commission (standard payment processing fees apply).
            </ShortAnswer>

            <TableOfContents items={TOC_ITEMS} />

            <div id="before-and-after" className="scroll-mt-20">
              <motion.div {...fadeUp()}>
                <h2 className={H2}>What online booking replaces</h2>
                <p className={P}>
                  You know the conversation. "Hi, do you have anything Saturday?" You reply two hours later, between clients. "Morning or afternoon?" She answers that evening. By the time you agree on 11am, you have exchanged eight messages, and you still need to tell her the price, ask what she wants and hope she remembers.
                </p>
                <p className={P}>
                  An online booking system turns that conversation into a page. Everything you would have typed, your services, how long they take, what they cost and when you are free, is already there. The client answers her own questions and commits to a time without waiting for you.
                </p>
                <div className="grid sm:grid-cols-2 gap-4">
                  <div className="bg-gray-50 rounded-xl p-5 border border-gray-200">
                    <p className="text-xs font-bold tracking-widest text-gray-400 uppercase mb-3">You do once</p>
                    <ul className="space-y-2 text-sm text-gray-600">
                      <li>List services, durations and prices</li>
                      <li>Set opening hours and rules</li>
                      <li>Add photos and choose a look</li>
                      <li>Put the link in your bio</li>
                    </ul>
                  </div>
                  <div className="bg-gray-50 rounded-xl p-5 border border-gray-200">
                    <p className="text-xs font-bold tracking-widest uppercase mb-3" style={{ color: PINK }}>Then it runs itself</p>
                    <ul className="space-y-2 text-sm text-gray-600">
                      <li>Shows only the times that are truly free</li>
                      <li>Takes the deposit or payment you asked for</li>
                      <li>Emails the confirmation and the reminder</li>
                      <li>Lets the client move her own appointment</li>
                    </ul>
                  </div>
                </div>
              </motion.div>
            </div>

            <Step id="service-menu" n={1} title="Your service menu">
              <p className={P}>
                The menu is the foundation, because the system uses each service's duration to decide which times it can offer. Be honest about your speed. If a Gel-X full set takes you an hour and forty-five minutes on a normal day, do not list it at ninety minutes because that is what you manage on a good one. You will run late all afternoon.
              </p>
              <p className={P}>
                Split services where the time differs. "Infill" and "infill with one broken nail repair" may deserve separate entries. So does removal: a client who needs another tech's product soaked off before a new set should be able to book that time, not surprise you with it. Here is what a small menu can look like. The prices are examples only.
              </p>
              <div className="overflow-x-auto -mx-4 sm:mx-0">
                <div className="min-w-[520px] sm:min-w-0 px-4 sm:px-0">
                  <div className="rounded-2xl overflow-hidden border border-gray-200 shadow-sm">
                    <table className="w-full border-collapse text-left">
                      <caption className="sr-only">Example nail service menu with duration, example price and payment rule for each service</caption>
                      <thead>
                        <tr className="bg-gray-50 border-b border-gray-200">
                          {['Service', 'Duration', 'Example price', 'Payment rule'].map((h) => (
                            <th key={h} scope="col" className="px-3 py-3 text-xs font-bold text-gray-500 uppercase tracking-wide">{h}</th>
                          ))}
                        </tr>
                      </thead>
                      <tbody>
                        {MENU.map((row, i) => (
                          <tr key={row.service} className={`border-b border-gray-100 last:border-0 align-top ${i % 2 === 0 ? 'bg-white' : 'bg-gray-50/30'}`}>
                            <th scope="row" className="px-3 py-3.5 text-sm font-semibold text-gray-900">{row.service}</th>
                            <td className="px-3 py-3.5 text-xs sm:text-sm text-gray-600">{row.duration}</td>
                            <td className="px-3 py-3.5 text-xs sm:text-sm text-gray-600">{row.price}</td>
                            <td className="px-3 py-3.5 text-xs sm:text-sm text-gray-600">{row.payment}</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>
              </div>
              <p className="text-gray-600 leading-relaxed mt-5">
                Notice the last column. On Nelsy the payment rule belongs to the service, not to your whole page. A removal is low risk, so it can be paid on arrival. A two and a half hour art set blocks most of a morning, so asking for payment up front is reasonable. If you are unsure what to charge, the free calculators in our{' '}
                <Link to="/tools" className={LINK}>tools section</Link> can help you work out prices and deposits.
              </p>
            </Step>

            <Step id="availability" n={2} title="Your availability">
              <p className={P}>
                Next you tell the system when you work. Opening hours come first: perhaps Tuesday to Friday from 9 to 6, Saturday until 2, closed Sunday and Monday. They follow your own time zone. Then three smaller rules do a lot of quiet work.
              </p>
              <ul className="space-y-3">
                {[
                  { t: 'Buffer between appointments', d: 'Ten or fifteen minutes to wipe down, sterilise tools, sweep dust and drink some water. Without a buffer, the page will happily book clients back to back.' },
                  { t: 'Minimum notice', d: 'How late someone can book. If you set it to the day before, nobody can grab a slot at 8am for 9am while you are still asleep.' },
                  { t: 'Cancellation window', d: 'How close to the appointment a client may still cancel or move it herself. More on this in step 5.' },
                ].map((r) => (
                  <li key={r.t} className="flex gap-4 items-start">
                    <span className="flex-shrink-0 w-2 h-2 rounded-full mt-2.5" style={{ backgroundColor: PINK }} />
                    <div>
                      <p className="font-semibold text-gray-900 text-sm">{r.t}</p>
                      <p className="text-sm text-gray-500 leading-relaxed mt-0.5">{r.d}</p>
                    </div>
                  </li>
                ))}
              </ul>
            </Step>

            <Step id="client-books" n={3} title="The client picks a time">
              <p className={P}>
                Now switch chairs and look at it from her side. She watches your latest reel, taps the link in your bio and lands on your page: your name, your photos, your colours. She scrolls the menu and taps "Builder gel infill". The page shows her the days and times that can fit an hour and fifteen minutes plus your buffer. A gap of forty minutes between two other clients simply does not appear.
              </p>
              <p className={P}>
                She chooses Thursday at 2pm and enters her details. Because you set a deposit on that service, she pays it there and then, by card, through Stripe. The money goes directly to you. If you had chosen pay on arrival, she would skip that screen and settle at your desk.
              </p>
              <p className="text-gray-600 leading-relaxed">
                The whole thing can happen at midnight, on a bus, or while you are mid-set with someone else. That is the real gain of booking online: the client decides while she is still excited about the nails she just saw. Our page on{' '}
                <Link to="/instagram-booking-for-nail-techs" className={LINK}>Instagram booking for nail techs</Link> goes deeper on where to place the link.
              </p>
            </Step>

            <Step id="confirmation" n={4} title="Confirmation and reminder">
              <p className={P}>
                The moment she books, the slot disappears from your page so nobody else can take it, and the appointment appears in your diary. She receives a confirmation email with the details. That email is her receipt and her reference: date, time, service.
              </p>
              <p className="text-gray-600 leading-relaxed">
                Twenty-four hours before the appointment, Nelsy sends her an email reminder. It is an email, not a text message: Nelsy does not send SMS. For most clients an email the day before is enough. If you know a particular client never opens her inbox, a quick personal message from you still works alongside it.
              </p>
            </Step>

            <Step id="changes" n={5} title="Changes and cancellations">
              <p className={P}>
                Plans change. Her confirmation email contains a link to reschedule or cancel. If she is still outside your cancellation window, she can pick a new time from what is free, or cancel, without messaging you. The old slot goes back on your page for someone else.
              </p>
              <p className={P}>
                Inside the window, the link no longer lets her do it alone. That is deliberate. A cancellation the morning of a Gel-X appointment is a conversation you want to have yourself, with your policy in hand. How to write that policy, and how deposits fit into it, is covered in our guide to{' '}
                <Link to="/nail-tech-deposits" className={LINK}>collecting deposits</Link>.
              </p>
              <p className="text-gray-600 leading-relaxed">
                And when a long-standing regular texts "same time in three weeks?", you add that booking yourself. It lands in the same calendar, blocks the same slot and joins her visit history.
              </p>
            </Step>

            <div id="your-side" className="scroll-mt-20">
              <motion.div {...fadeUp()}>
                <h2 className={H2}>What you see on your side</h2>
                <p className={P}>
                  The five steps above are mostly the client's view. Here is what the same booking looks like from your chair, without you sending a message.
                </p>
                <ul className="space-y-2.5">
                  {[
                    'An email tells you a new booking has been made.',
                    'The appointment is already in your diary, and the slot is gone from your page.',
                    'The booking shows who is coming, for which service, and how to reach her.',
                    'If you asked for a deposit or full payment, it was paid at booking. A cash or card payment taken at the studio can be recorded on the booking afterwards.',
                    'Your client list fills up as people book, so her visit history starts with this appointment.',
                  ].map((t) => (
                    <li key={t} className="flex items-start gap-2.5 text-sm text-gray-600 leading-relaxed">
                      <span className="flex-shrink-0 w-4 h-4 rounded-full text-white text-xs font-bold flex items-center justify-center mt-0.5" style={{ backgroundColor: PINK }}>✓</span>
                      {t}
                    </li>
                  ))}
                </ul>
                <p className="text-gray-600 leading-relaxed mt-5">
                  Ready to set it up? Follow our guide on{' '}
                  <Link to="/blog/how-to-set-up-online-booking-nail-business" className={LINK}>how to set up online booking for your nail business</Link>, and write your rules first with the guide to a{' '}
                  <Link to="/blog/nail-tech-deposit-policy" className={LINK}>nail tech deposit policy</Link>.
                </p>
              </motion.div>
            </div>

            <div id="limits" className="scroll-mt-20">
              <motion.div {...fadeUp()}>
                <h2 className={H2}>What Nelsy does not do</h2>
                <p className={P}>
                  It is easier to choose a system when you know its edges. Nelsy is narrow on purpose.
                </p>
                <ul className="space-y-2.5">
                  {[
                    'No SMS or text reminders. Confirmations and reminders are sent by email.',
                    'No marketplace. Nobody discovers you by browsing Nelsy: clients arrive from your own links. If you have no audience yet, a marketplace app may serve you better at first.',
                    'No staff calendars. It is built for one nail tech with one diary, not for a team.',
                    'Online card payments depend on Stripe, which is not available in every country. Booking itself still works, with payment at the studio.',
                  ].map((t) => (
                    <li key={t} className="flex items-start gap-2.5 text-sm text-gray-600 leading-relaxed">
                      <span className="flex-shrink-0 text-gray-400 mt-0.5">→</span>
                      {t}
                    </li>
                  ))}
                </ul>
                <p className="text-gray-600 leading-relaxed mt-5">
                  If those edges suit the way you work, you can try the full flow as a client would in the{' '}
                  <Link to="/demo" className={LINK}>demo</Link>, or read how it compares with other options in our{' '}
                  <Link to="/best-booking-app-for-nail-techs" className={LINK}>guide to booking apps for nail techs</Link>.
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
              Let clients book while you work.
            </motion.h2>
            <motion.p {...fadeUp(0.06)} className="text-base sm:text-lg text-white/80 mb-8 max-w-lg mx-auto">
              Enter your menu and your hours, share the link, and take your next booking without typing a single reply.
            </motion.p>
            <motion.div {...fadeUp(0.12)}>
              <SeoCTA label={`Start your ${TRIAL_DAYS}-day free trial →`} position="footer_cta" variant="primary-dark" />
            </motion.div>
            <motion.p {...fadeUp(0.18)} className="mt-5 text-xs text-white/60">
              $0 today · Cancel anytime · 0% Nelsy booking commission
            </motion.p>
          </div>
        </section>

        {/* ── Related ── */}
        <section className="py-10 px-4 bg-white border-t border-gray-100">
          <div className="max-w-3xl mx-auto">
            <p className="text-xs font-bold tracking-widest text-gray-400 uppercase mb-4">NEXT STEPS</p>
            <div className="flex flex-wrap gap-3">
              {[
                { to: '/demo', label: 'Try the Demo' },
                { to: '/pricing', label: 'Pricing' },
                { to: '/nail-tech-deposits', label: 'How to Collect Deposits' },
                { to: '/instagram-booking-for-nail-techs', label: 'Instagram Booking for Nail Techs' },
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
