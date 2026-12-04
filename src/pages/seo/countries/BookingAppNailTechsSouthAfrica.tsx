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
const ROUTE = '/booking-app-for-nail-techs-south-africa';

const fadeUp = (delay = 0) => ({
  initial: { opacity: 0, y: 16 },
  whileInView: { opacity: 1, y: 0 },
  viewport: { once: true },
  transition: { duration: 0.45, delay },
} as const);

// The Nelsy subscription is priced in US dollars everywhere. Never hardcode it: it comes from PLANS.
const MONTHLY = `US$${PLANS.independent.monthly}`;
const YEARLY = `US$${PLANS.independent.yearly}`;
const YEARLY_TOTAL = `US$${PLANS.independent.yearlyTotal}`;

const H2 = 'text-xl sm:text-2xl font-bold text-gray-900 mb-4';
const P = 'text-gray-600 leading-relaxed mb-4';
const A = 'font-semibold underline underline-offset-2 text-gray-900';

// South Africa facts come from the code: ZAR and Africa/Johannesburg in supabase/functions/_shared/region.ts.
// ZA has NO entry in STRIPE_COUNTRIES (src/lib/stripe-countries.ts), so Stripe cannot be connected there:
// the dashboard tells her clients book online and pay at the studio (src/pages/dashboard/StripeSettings.tsx).
const AVAILABILITY: { feature: string; status: 'Yes' | 'Not yet'; detail: string }[] = [
  { feature: 'Your own booking page, open 24/7', status: 'Yes', detail: 'Templates, your photos, your colours, your services.' },
  { feature: 'Prices shown in rand', status: 'Yes', detail: 'Your services are priced and displayed in ZAR.' },
  { feature: 'Opening hours on South African time', status: 'Yes', detail: 'Your hours follow your own time zone.' },
  { feature: 'Email confirmation and 24 hour email reminder', status: 'Yes', detail: 'Sent to the client automatically. Nelsy does not send SMS.' },
  { feature: 'Reschedule or cancel link for clients', status: 'Yes', detail: 'Inside the cancellation window and notice you set.' },
  { feature: 'Client list, notes and analytics', status: 'Yes', detail: 'Visit history, private notes, page visits, bookings and traffic sources.' },
  { feature: 'Recording payments taken at the studio', status: 'Yes', detail: 'Mark a booking as paid in cash or by card so your totals are right.' },
  { feature: 'Online deposits at booking', status: 'Not yet', detail: 'Needs Stripe, which cannot be connected to Nelsy from South Africa today.' },
  { feature: 'Full online payment at booking', status: 'Not yet', detail: 'Same reason. Clients pay you at the studio.' },
];

// One list for the page and for the structured data, so the two can never disagree.
const FAQ: { q: string; a: string }[] = [
  {
    q: 'Can I take online deposits with Nelsy in South Africa?',
    a: 'No, not yet. Online deposits and payments in Nelsy run through Stripe, and South Africa is not one of the countries where a Stripe account can be connected to Nelsy today. Your clients can still book online on your page at any time, and they pay you at the studio.',
  },
  {
    q: 'How do my clients pay me if there are no online payments?',
    a: 'They pay you at the studio, in cash or by card, the way you already accept payment. In Nelsy the service is set to pay on arrival, and once the client has paid you can record the payment so the money collected in your dashboard is accurate.',
  },
  {
    q: 'Are the prices on my booking page shown in rand?',
    a: 'Yes. For a nail tech in South Africa, Nelsy shows the prices of her services in South African rand (ZAR).',
  },
  {
    q: 'Do I pay for Nelsy in rand?',
    a: `No. The Nelsy subscription is billed in US dollars in every country: ${MONTHLY} a month, or ${YEARLY} a month billed yearly (${YEARLY_TOTAL} a year). Your bank converts each charge to rand at its own rate, so the rand amount changes with the exchange rate. Work out what that comes to for you before the ${TRIAL_DAYS}-day free trial ends.`,
  },
  {
    q: 'Can clients book me through WhatsApp with Nelsy?',
    a: 'Nelsy is not connected to WhatsApp. What you can do is send your booking link in a WhatsApp chat or put it in your status, so the client taps it and books on your page. If a client would rather just message you, you can add her booking yourself.',
  },
  {
    q: 'When will online deposits be available in South Africa?',
    a: 'There is no date. It depends on Stripe becoming available for South African accounts in Nelsy. Until then, booking online and paying at the studio is what Nelsy offers there, and we would rather say that clearly than promise a date we cannot keep.',
  },
];

const JSON_LD = [
  {
    '@context': 'https://schema.org',
    '@type': 'WebPage',
    name: 'Booking App for Nail Techs in South Africa',
    description: 'An honest look at Nelsy for independent nail techs in South Africa: online booking with prices in rand and payment at the studio. Online deposits are not available there yet.',
    url: `https://getnelsy.com${ROUTE}`,
    inLanguage: 'en-ZA',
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
      { '@type': 'ListItem', position: 2, name: 'Booking App for Nail Techs South Africa', item: `https://getnelsy.com${ROUTE}` },
    ],
  },
  {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    mainEntity: FAQ.map((f) => ({ '@type': 'Question', name: f.q, acceptedAnswer: { '@type': 'Answer', text: f.a } })),
  },
];

const TOC_ITEMS = [
  { id: 'straight-answer', label: 'The straight answer on payments' },
  { id: 'what-works', label: 'What works in South Africa today, and what does not' },
  { id: 'whatsapp-diary', label: 'From a WhatsApp diary to a booking link' },
  { id: 'rand-example', label: 'A price list in rand, paid at the studio' },
  { id: 'without-deposits', label: 'Protecting your time without an online deposit' },
  { id: 'cost-in-dollars', label: 'A subscription in dollars: do the sum first' },
  { id: 'is-it-for-you', label: 'Is Nelsy right for you at this stage?' },
  { id: 'faq', label: 'FAQ' },
];

export default function BookingAppNailTechsSouthAfrica() {
  useEffect(() => {
    document.dispatchEvent(new Event('render-complete'));
  }, []);

  return (
    <div className="font-sans min-h-screen bg-white antialiased">
      <SEOMeta
        title="Booking App for Nail Techs South Africa | Nelsy"
        description="Booking app for nail techs in South Africa: clients book online, prices show in rand and they pay you at the studio. Online deposits are not available yet."
        canonical={ROUTE}
        jsonLd={JSON_LD}
      />
      <SiteNav />
      <div style={{ paddingTop: 56 }}>
        <Breadcrumb items={[{ label: 'Home', href: '/' }, { label: 'Booking App for Nail Techs South Africa' }]} />

        {/* ── Disclosure ── */}
        <div className="bg-amber-50 border-b border-amber-200 px-4 py-3">
          <p className="max-w-6xl mx-auto text-xs text-amber-800 text-center">
            <strong>Transparency:</strong> This page is published by Nelsy. Part of our product is not available in South Africa yet, and this page says exactly which part. It is not legal or tax advice.
          </p>
        </div>

        {/* ── Hero ── */}
        <section style={{ background: 'linear-gradient(135deg, #FFF7FA 0%, #FFFFFF 60%)' }} className="px-4 pt-10 pb-12">
          <div className="max-w-3xl mx-auto">
            <motion.p initial={{ opacity: 0 }} animate={{ opacity: 1 }}
              style={{ fontSize: 11, fontWeight: 700, letterSpacing: '0.14em', color: PINK, marginBottom: 12, textTransform: 'uppercase' }}>
              SOUTH AFRICA · UPDATED 1 DECEMBER 2026
            </motion.p>
            <motion.h1 initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.45 }}
              style={{ fontSize: 'clamp(1.9rem, 5.5vw, 3rem)', fontWeight: 900, color: '#0D0D0D', lineHeight: 1.08, letterSpacing: '-0.03em', marginBottom: 16 }}>
              Booking app for nail techs in South Africa: what Nelsy can and cannot do
            </motion.h1>
            <motion.p initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.1 }}
              className="text-base sm:text-lg text-gray-500 leading-relaxed mb-6">
              Most pages like this one tell you everything works everywhere. This one starts with the limit. In South Africa, Nelsy gives you an online booking page with your prices in rand, but it cannot take a deposit or a payment online yet: your clients book on your page and pay you at the studio. If that is enough for you, read on. If online deposits are the reason you are looking for an app, the section near the end is for you.
            </motion.p>
            <SeoCTA position="hero" />
          </div>
        </section>

        {/* ── Main content ── */}
        <section className="py-10 px-4">
          <div className="max-w-3xl mx-auto space-y-14">

            <ShortAnswer>
              For nail techs in South Africa, Nelsy is an online booking page with prices in rand, but it cannot take a deposit or a payment online yet, because Stripe cannot be connected to Nelsy from South Africa today. Clients book on your page, receive an email reminder 24 hours before, and pay you at the studio. The plan costs {MONTHLY} a month, or {YEARLY} a month billed yearly.
            </ShortAnswer>

            <TableOfContents items={TOC_ITEMS} />

            <div id="straight-answer" className="scroll-mt-20">
              <motion.div {...fadeUp()}>
                <h2 className={H2}>The straight answer on payments</h2>
                <p className={P}>
                  Nelsy handles online payments through Stripe. A nail tech connects her own Stripe account and the money goes directly to her. That connection is only possible in the countries on Nelsy's Stripe list, and South Africa is not on that list today.
                </p>
                <div className="rounded-2xl border border-amber-200 bg-amber-50 p-5 mb-4">
                  <p className="text-sm font-bold text-amber-900 mb-1">What this means for you</p>
                  <p className="text-sm text-amber-900 leading-relaxed">
                    Clients can book you online, day and night. They pay you at the studio, in cash or by card. Online deposits and online payment at booking are not available in South Africa yet.
                  </p>
                </div>
                <p className={P}>
                  Nothing else about the booking page depends on Stripe. The calendar, the emails, the client list and the analytics all work without it.
                </p>
              </motion.div>
            </div>

            <div id="what-works" className="scroll-mt-20">
              <motion.div {...fadeUp()}>
                <h2 className={H2}>What works in South Africa today, and what does not</h2>
                <div className="overflow-x-auto -mx-4 sm:mx-0">
                  <div className="min-w-[480px] sm:min-w-0 px-4 sm:px-0">
                    <div className="rounded-2xl overflow-hidden border border-gray-200 shadow-sm">
                      <table className="w-full border-collapse text-left">
                        <caption className="sr-only">Nelsy features available to nail techs in South Africa today, and the features that are not available yet</caption>
                        <thead>
                          <tr className="bg-gray-50 border-b border-gray-200">
                            <th scope="col" className="w-2/5 px-4 py-3 text-xs font-bold text-gray-500 uppercase tracking-wide">Feature</th>
                            <th scope="col" className="px-3 py-3 text-xs font-bold text-gray-500 uppercase tracking-wide">Available</th>
                            <th scope="col" className="px-3 py-3 text-xs font-bold text-gray-500 uppercase tracking-wide">Detail</th>
                          </tr>
                        </thead>
                        <tbody>
                          {AVAILABILITY.map((row, i) => (
                            <tr key={row.feature} className={`border-b border-gray-100 last:border-0 align-top ${i % 2 === 0 ? 'bg-white' : 'bg-gray-50/30'}`}>
                              <th scope="row" className="px-4 py-3.5 text-xs sm:text-sm text-gray-700 font-medium leading-snug">{row.feature}</th>
                              <td className="px-3 py-3.5 text-xs sm:text-sm font-bold whitespace-nowrap" style={{ color: row.status === 'Yes' ? PINK : '#92400E' }}>{row.status}</td>
                              <td className="px-3 py-3.5 text-xs sm:text-sm text-gray-600 leading-snug">{row.detail}</td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  </div>
                </div>
              </motion.div>
            </div>

            <div id="whatsapp-diary" className="scroll-mt-20">
              <motion.div {...fadeUp()}>
                <h2 className={H2}>From a WhatsApp diary to a booking link</h2>
                <p className={P}>
                  For many South African nail techs, the business runs on WhatsApp and Instagram. A client sees your work in a reel or a status, sends "Hi, do you have space this week?", and a long thread begins: which day, what time, what a full set costs now, where exactly you are based. Multiply that by every client and it becomes a second job done after hours.
                </p>
                <p className={P}>
                  A booking link shortens that thread to one message. You reply with the link, or you keep it in your Instagram bio and your WhatsApp status. The client sees your services with their prices in rand and the times you are really free, and she picks one. She gets an email confirming it and another email 24 hours before.
                </p>
                <p className={P}>
                  Some clients will always prefer to chat, and you do not have to change them. When a booking is agreed by message, you enter it yourself and it joins the same calendar, so you never hold two diaries. Our page on <Link to="/instagram-booking-for-nail-techs" className={A}>Instagram booking for nail techs</Link> explains the bio link in more detail.
                </p>
              </motion.div>
            </div>

            <div id="rand-example" className="scroll-mt-20">
              <motion.div {...fadeUp()}>
                <h2 className={H2}>A price list in rand, paid at the studio</h2>
                <p className={P}>
                  Here is how a simple menu could look. The amounts are examples in rand, chosen only to illustrate, and are not what you should charge.
                </p>
                <ul className="space-y-3 mb-5">
                  {[
                    'Full set of acrylics, 1 hour 45 minutes, R450',
                    'Gel overlay on natural nails, 1 hour, R320',
                    'Acrylic fill, 1 hour 15 minutes, R300',
                    'Soak off, 30 minutes, R100',
                  ].map((t) => (
                    <li key={t} className="flex gap-3 items-start text-sm text-gray-600 leading-relaxed">
                      <span className="flex-shrink-0 w-2 h-2 rounded-full mt-2" style={{ backgroundColor: PINK }} />
                      {t}
                    </li>
                  ))}
                </ul>
                <p className={P}>
                  A client books the full set for Saturday at 10:00. Nothing is charged online. On Saturday she pays you the R450 at your table, in cash or on your card machine, and you mark the booking as paid in Nelsy. At the end of the month your dashboard shows how many people visited your page, how many booked, and the money you recorded.
                </p>
              </motion.div>
            </div>

            <div id="without-deposits" className="scroll-mt-20">
              <motion.div {...fadeUp()}>
                <h2 className={H2}>Protecting your time without an online deposit</h2>
                <p className={P}>
                  An online deposit is the strongest protection against an empty chair, and in South Africa Nelsy cannot offer it yet. These are the tools you do have:
                </p>
                <div className="space-y-4 mb-5">
                  {[
                    { title: 'A reminder that goes out by itself', detail: 'Every client receives an email 24 hours before her appointment, so "I forgot" becomes less likely.' },
                    { title: 'An easy way to cancel properly', detail: 'The email carries a link to reschedule or cancel. A client who cancels in time gives you the chance to fill the slot, which is better than silence.' },
                    { title: 'A cancellation window and minimum notice', detail: 'You decide how late a change is allowed and how far ahead a new booking must be made.' },
                    { title: 'Notes on each client', detail: 'Private notes and visit history let you remember who has let you down before, and decide how to handle her next request.' },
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
                  If you already ask for a deposit by bank transfer before you confirm a booking, you can keep doing that on your side. It happens outside Nelsy: the app does not collect it or check it for you. Whatever your approach, check the local rules for deposits and cancellations, and tell clients your policy before they book. Our <Link to="/nail-tech-deposits" className={A}>deposit guide</Link> describes how deposits work in general.
                </p>
              </motion.div>
            </div>

            <div id="cost-in-dollars" className="scroll-mt-20">
              <motion.div {...fadeUp()}>
                <h2 className={H2}>A subscription in dollars: do the sum first</h2>
                <p className={P}>
                  Nelsy has one plan at one price worldwide: {MONTHLY} a month, or {YEARLY} a month billed yearly ({YEARLY_TOTAL} a year). It is billed in US dollars. Your bank converts each charge to rand, and because the rand moves against the dollar, the amount you pay in rand will not be the same every month.
                </p>
                <p className={P}>
                  Be practical about it. Convert the price at today's rate, compare it with what a few appointments bring you, and remember that in South Africa you are paying for the booking page, reminders, client list and analytics, without online payments. You add a card to start the {TRIAL_DAYS}-day free trial and nothing is charged during it, so you can test the page with real clients before any money leaves your account. Details are on the <Link to="/pricing" className={A}>pricing page</Link>.
                </p>
              </motion.div>
            </div>

            <div id="is-it-for-you" className="scroll-mt-20">
              <motion.div {...fadeUp()}>
                <h2 className={H2}>Is Nelsy right for you at this stage?</h2>
                <div className="grid sm:grid-cols-2 gap-4">
                  <div className="bg-gray-50 rounded-xl p-5 border border-gray-200">
                    <p className="text-xs font-bold tracking-widest text-gray-400 uppercase mb-3">It can suit you if</p>
                    <ul className="space-y-2">
                      {[
                        'You work alone and your clients already find you on Instagram, TikTok or WhatsApp',
                        'Your main problem is the time spent arranging appointments by message',
                        'You are happy to be paid at the studio',
                        'You want a page that looks like your own brand, not a listing',
                      ].map((s) => (
                        <li key={s} className="flex items-start gap-2 text-sm text-gray-600">
                          <span className="flex-shrink-0 w-4 h-4 rounded-full text-white text-xs font-bold flex items-center justify-center mt-0.5" style={{ backgroundColor: PINK }}>✓</span>
                          {s}
                        </li>
                      ))}
                    </ul>
                  </div>
                  <div className="bg-gray-50 rounded-xl p-5 border border-gray-200">
                    <p className="text-xs font-bold tracking-widest text-gray-400 uppercase mb-3">Look elsewhere if</p>
                    <ul className="space-y-2">
                      {[
                        'Taking a deposit online at booking is your first requirement: choose a tool that offers online payments in South Africa',
                        'You need new clients to discover you: marketplace apps exist for that, and Nelsy has none',
                        'You run a salon with several nail techs: Nelsy has no staff calendars',
                        'Your clients need SMS reminders: Nelsy sends email only',
                      ].map((c) => (
                        <li key={c} className="flex items-start gap-2 text-sm text-gray-600">
                          <span className="flex-shrink-0 text-gray-400 mt-0.5">→</span>
                          {c}
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>
                <p className="text-gray-600 leading-relaxed mt-5">
                  For a wider view of the tools available, see our comparison of the <Link to="/best-booking-app-for-nail-techs" className={A}>best booking apps for nail techs</Link>, and check with each provider what it supports in South Africa.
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
              Test the booking page with your own clients.
            </motion.h2>
            <motion.p {...fadeUp(0.06)} className="text-base sm:text-lg text-white/80 mb-8 max-w-lg mx-auto">
              Online booking with prices in rand and payment at the studio. Try it for {TRIAL_DAYS} days and see whether it saves you the evenings.
            </motion.p>
            <motion.div {...fadeUp(0.12)}>
              <SeoCTA label={`Start your ${TRIAL_DAYS}-day free trial →`} position="footer_cta" variant="primary-dark" />
            </motion.div>
            <motion.p {...fadeUp(0.18)} className="mt-5 text-xs text-white/60">
              $0 today · Online deposits not available in South Africa yet · Plan billed in USD
            </motion.p>
          </div>
        </section>

        {/* ── Related ── */}
        <section className="py-10 px-4 bg-white border-t border-gray-100">
          <div className="max-w-3xl mx-auto">
            <p className="text-xs font-bold tracking-widest text-gray-400 uppercase mb-4">USEFUL PAGES</p>
            <div className="flex flex-wrap gap-3">
              {[
                { to: '/instagram-booking-for-nail-techs', label: 'Instagram Booking for Nail Techs' },
                { to: '/pricing', label: 'Nelsy Pricing' },
                { to: '/demo', label: 'Try the Demo' },
                { to: '/best-booking-app-for-nail-techs', label: 'Compare Booking Apps' },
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
