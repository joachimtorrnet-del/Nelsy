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
const ROUTE = '/booking-app-for-nail-techs-ireland';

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

// Ireland facts come from the code: EUR (IE is in the EURO list) and Europe/Dublin in
// supabase/functions/_shared/region.ts, Stripe (verified group) in src/lib/stripe-countries.ts.
// Europe/Belfast is mapped to GB there, so Northern Ireland prices in pounds.
const SHORT_ANSWERS: { question: string; answer: string }[] = [
  { question: 'Which currency do my clients see?', answer: 'Euro. Your services and deposits are shown and charged in EUR.' },
  { question: 'Can I take a deposit online?', answer: 'Yes. Ireland is in the group of countries Nelsy has verified for Stripe, so you can connect your own Stripe account and take deposits or full payment by card.' },
  { question: 'Does Nelsy take a cut?', answer: 'No. 0% Nelsy commission. Payments go directly to you through Stripe and standard Stripe processing fees apply.' },
  { question: 'Whose clock does the diary use?', answer: 'Irish time (Europe/Dublin). Your opening hours follow it.' },
  { question: 'How are clients reminded?', answer: 'By email: a confirmation at booking and a reminder 24 hours before. There are no texts.' },
  { question: 'What does Nelsy cost me?', answer: `${MONTHLY} a month, or ${YEARLY} a month billed yearly (${YEARLY_TOTAL} a year), in US dollars. Your bank converts it to euro.` },
  { question: 'What about Northern Ireland?', answer: 'Nelsy treats Northern Ireland as part of the UK: prices in pounds sterling, with Stripe available there too.' },
];

const SETUP_STEPS: { title: string; detail: string }[] = [
  { title: 'Choose a template and make it yours', detail: 'Pick a template, add photos of your own work and set your colours so the page looks like your salon, not like a form.' },
  { title: 'Add your services with prices in euro', detail: 'Name each service, give it a duration and a price. Clients see all three before they choose a time.' },
  { title: 'Set your hours and your rules', detail: 'Opening hours, the buffer between appointments, how much notice you need, and how late a client can cancel or move.' },
  { title: 'Decide how each service is paid', detail: 'Pay on arrival, a deposit or full payment at booking. Connect Stripe if you want the last two.' },
  { title: 'Share the link', detail: 'Put it in your Instagram or TikTok bio and send it to clients who message you.' },
];

// One list for the page and for the structured data, so the two can never disagree.
const FAQ: { q: string; a: string }[] = [
  {
    q: 'Can I take booking deposits in euro with Nelsy?',
    a: 'Yes. In Ireland you can connect your own Stripe account to Nelsy and ask for a deposit, or full payment, on any service. Clients pay in euro by card when they book and the money goes directly to you. Nelsy takes 0% commission and standard Stripe processing fees apply.',
  },
  {
    q: 'Does Nelsy work in both Ireland and Northern Ireland?',
    a: 'Yes, with one difference. A nail technician in the Republic of Ireland has her prices shown in euro. Nelsy treats Northern Ireland as part of the UK, so prices there are shown in pounds sterling. Stripe can be connected in both.',
  },
  {
    q: 'How is the Nelsy subscription billed in Ireland?',
    a: `In US dollars. The single plan costs ${MONTHLY} a month, or ${YEARLY} a month billed yearly (${YEARLY_TOTAL} a year), after a ${TRIAL_DAYS}-day free trial with no card needed to start. Your bank converts the charge to euro at its own rate, so the euro amount can vary a little.`,
  },
  {
    q: 'How do I stop my Christmas diary filling with bookings that do not turn up?',
    a: 'Nelsy cannot promise that nobody will miss an appointment. What it gives you is control: you can require a deposit or full payment on the services you choose, set a cancellation window, and rely on the email reminder sent 24 hours before each appointment.',
  },
  {
    q: 'What if a client does not use Instagram?',
    a: 'Your booking page is an ordinary link, so you can send it any way you like. For clients who would rather ring or message you, add the booking yourself and it sits in the same diary as the online ones.',
  },
  {
    q: 'Can I keep notes on each client?',
    a: 'Yes. Nelsy keeps a client list with each client\'s visit history and private notes that only you can see, for example the shape she likes or a colour she asked you to remember.',
  },
];

const JSON_LD = [
  {
    '@context': 'https://schema.org',
    '@type': 'WebPage',
    name: 'Booking App for Nail Techs in Ireland',
    description: 'Nelsy for independent nail technicians in Ireland: a booking page with prices in euro, online deposits through Stripe, email reminders and a subscription billed in US dollars.',
    url: `https://getnelsy.com${ROUTE}`,
    inLanguage: 'en-IE',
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
      { '@type': 'ListItem', position: 2, name: 'Booking App for Nail Techs Ireland', item: `https://getnelsy.com${ROUTE}` },
    ],
  },
  {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    mainEntity: FAQ.map((f) => ({ '@type': 'Question', name: f.q, acceptedAnswer: { '@type': 'Answer', text: f.a } })),
  },
];

const TOC_ITEMS = [
  { id: 'busy-weeks', label: 'The weeks when everyone wants their nails done' },
  { id: 'short-answers', label: 'Nelsy in Ireland: the short answers' },
  { id: 'euro-example', label: 'A booking deposit in euro' },
  { id: 'regulars', label: 'Regulars, word of mouth and the clients who ring' },
  { id: 'setup', label: 'Setting up in an evening' },
  { id: 'cost', label: 'The cost, in plain terms' },
  { id: 'alternatives', label: 'When to choose a different kind of app' },
  { id: 'faq', label: 'FAQ' },
];

export default function BookingAppNailTechsIreland() {
  useEffect(() => {
    document.dispatchEvent(new Event('render-complete'));
  }, []);

  return (
    <div className="font-sans min-h-screen bg-white antialiased">
      <SEOMeta
        title="Booking App for Nail Techs Ireland: Euro Deposits | Nelsy"
        description="Booking app for nail techs in Ireland: one link for your bio, prices in euro, booking deposits by card through Stripe and email reminders. 0% commission."
        canonical={ROUTE}
        jsonLd={JSON_LD}
      />
      <SiteNav />
      <div style={{ paddingTop: 56 }}>
        <Breadcrumb items={[{ label: 'Home', href: '/' }, { label: 'Booking App for Nail Techs Ireland' }]} />

        {/* ── Disclosure ── */}
        <div className="bg-amber-50 border-b border-amber-200 px-4 py-3">
          <p className="max-w-6xl mx-auto text-xs text-amber-800 text-center">
            <strong>Transparency:</strong> This page is published by Nelsy, the product it describes. Where a marketplace or salon system would suit you better, we say so. Please do not read it as legal or tax advice.
          </p>
        </div>

        {/* ── Hero ── */}
        <section style={{ background: 'linear-gradient(135deg, #FFF7FA 0%, #FFFFFF 60%)' }} className="px-4 pt-10 pb-12">
          <div className="max-w-3xl mx-auto">
            <motion.p initial={{ opacity: 0 }} animate={{ opacity: 1 }}
              style={{ fontSize: 11, fontWeight: 700, letterSpacing: '0.14em', color: PINK, marginBottom: 12, textTransform: 'uppercase' }}>
              IRELAND · UPDATED 1 DECEMBER 2026
            </motion.p>
            <motion.h1 initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.45 }}
              style={{ fontSize: 'clamp(1.9rem, 5.5vw, 3rem)', fontWeight: 900, color: '#0D0D0D', lineHeight: 1.08, letterSpacing: '-0.03em', marginBottom: 16 }}>
              A booking app for nail techs in Ireland, with deposits in euro
            </motion.h1>
            <motion.p initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.1 }}
              className="text-base sm:text-lg text-gray-500 leading-relaxed mb-6">
              It is the first week of December and your phone will not stop. Christmas parties, a wedding on the 28th, three people asking for the same Friday evening. A nail technician working on her own cannot answer all of that and do nails at the same time. Nelsy gives you one link where clients book themselves, in euro, with a deposit if you want one. Here is how it works for a nail technician in Ireland.
            </motion.p>
            <SeoCTA position="hero" />
          </div>
        </section>

        {/* ── Main content ── */}
        <section className="py-10 px-4">
          <div className="max-w-3xl mx-auto space-y-14">

            <ShortAnswer>
              Nelsy is a booking app for nail technicians in Ireland who work alone: one link where clients book themselves, with prices and deposits in euro. You connect your own Stripe account to take a deposit or full payment by card, and clients get an email reminder 24 hours before. Nelsy takes 0% commission (standard Stripe processing fees apply) and costs {MONTHLY} a month, or {YEARLY} a month billed yearly.
            </ShortAnswer>

            <TableOfContents items={TOC_ITEMS} />

            <div id="busy-weeks" className="scroll-mt-20">
              <motion.div {...fadeUp()}>
                <h2 className={H2}>The weeks when everyone wants their nails done</h2>
                <p className={P}>
                  Every nail technician in Ireland knows the rhythm of the year. December is flat out. Then come the Debs, Communion and Confirmation weekends, wedding season, the week before a bank holiday and the days before people fly off on holidays. In those weeks the nails are the easy part. The hard part is the diary.
                </p>
                <p className={P}>
                  Requests arrive on Instagram, on WhatsApp, by text and from someone's sister at the school gate. You promise a slot in one place and forget to block it in another. A client who booked a month ago goes quiet, and you only find out she is not coming when the chair is empty.
                </p>
                <p className={P}>
                  A booking page fixes the part that can be fixed. Everyone is sent to the same link, they only see times that are really free, and the appointment is in your diary the moment they confirm. You still talk to your clients. You just stop being the switchboard.
                </p>
              </motion.div>
            </div>

            <div id="short-answers" className="scroll-mt-20">
              <motion.div {...fadeUp()}>
                <h2 className={H2}>Nelsy in Ireland: the short answers</h2>
                <div className="overflow-x-auto -mx-4 sm:mx-0">
                  <div className="px-4 sm:px-0">
                    <div className="rounded-2xl overflow-hidden border border-gray-200 shadow-sm">
                      <table className="w-full border-collapse text-left">
                        <caption className="sr-only">Short answers about Nelsy for nail technicians in Ireland: euro prices, Stripe deposits, commission, time zone, reminders, cost and Northern Ireland</caption>
                        <thead>
                          <tr className="bg-gray-50 border-b border-gray-200">
                            <th scope="col" className="w-2/5 px-4 py-3 text-xs font-bold text-gray-500 uppercase tracking-wide">You might ask</th>
                            <th scope="col" className="px-4 py-3 text-xs font-bold uppercase tracking-wide" style={{ color: PINK }}>The answer for Ireland</th>
                          </tr>
                        </thead>
                        <tbody>
                          {SHORT_ANSWERS.map((row, i) => (
                            <tr key={row.question} className={`border-b border-gray-100 last:border-0 align-top ${i % 2 === 0 ? 'bg-white' : 'bg-gray-50/30'}`}>
                              <th scope="row" className="px-4 py-3.5 text-xs sm:text-sm text-gray-700 font-medium leading-snug">{row.question}</th>
                              <td className="px-4 py-3.5 text-xs sm:text-sm text-gray-600 leading-snug">{row.answer}</td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  </div>
                </div>
              </motion.div>
            </div>

            <div id="euro-example" className="scroll-mt-20">
              <motion.div {...fadeUp()}>
                <h2 className={H2}>A booking deposit in euro</h2>
                <p className={P}>
                  Take a nail technician renting a room over a hair salon in a county town. The prices here are invented for the example and are not a guide to what you should charge.
                </p>
                <p className={P}>
                  Her most popular service is a builder gel overlay at €45, and her longest is a full set of acrylics with nail art at €65. For the fortnight before Christmas she decides that the acrylics need a €15 booking deposit, while the overlay stays on pay on arrival for her regulars.
                </p>
                <p className={P}>
                  A new client finds her through a friend's story, opens the link and books the acrylics for the 19th. She pays the €15 by card there and then, and an email confirms the time. The day before, a reminder email arrives. On the 19th she pays the remaining €50 in the salon, and the nail technician records it in Nelsy as cash or card, so the takings she sees in her dashboard are the real ones.
                </p>
                <p className={P}>
                  If that client needs to change the day, the link in her email lets her reschedule or cancel, as long as she is inside the cancellation window the nail technician set. Whether a deposit is kept or returned after a late cancellation is a matter for your own policy. Check the local rules on deposits and cancellations before you settle on yours, and make sure clients can read it before they pay. There is more on this in our guide to <Link to="/nail-tech-deposits" className={A}>nail tech deposits</Link>.
                </p>
              </motion.div>
            </div>

            <div id="regulars" className="scroll-mt-20">
              <motion.div {...fadeUp()}>
                <h2 className={H2}>Regulars, word of mouth and the clients who ring</h2>
                <p className={P}>
                  A lot of nail business in Ireland runs on word of mouth, and many clients have been coming to the same person for years. An online page should not push those people away. With Nelsy you can add a booking yourself for the client who rings, or who asks at the end of her appointment for the same time in three weeks.
                </p>
                <p className={P}>
                  Each client has an entry in your client list with her visit history and a place for private notes. That is where you keep the things you would otherwise have to remember: she prefers a short almond, she reacts to a particular product, her daughter's wedding is in June.
                </p>
                <p className={P}>
                  The analytics are modest and useful: how many people visited your page, how many booked, how much money you collected and which links sent them. If most of your visits come from Instagram, that tells you where to keep posting. Our <Link to="/instagram-booking-for-nail-techs" className={A}>Instagram booking guide</Link> shows how to set up the bio link.
                </p>
              </motion.div>
            </div>

            <div id="setup" className="scroll-mt-20">
              <motion.div {...fadeUp()}>
                <h2 className={H2}>Setting up in an evening</h2>
                <p className={P}>
                  You do not need a website or anyone technical. These are the steps, in the order most people do them.
                </p>
                <ol className="space-y-4">
                  {SETUP_STEPS.map((step, i) => (
                    <li key={step.title} className="flex gap-4 items-start">
                      <span className="flex-shrink-0 w-6 h-6 rounded-full text-white text-xs font-bold flex items-center justify-center mt-0.5" style={{ backgroundColor: PINK }}>{i + 1}</span>
                      <div>
                        <p className="font-semibold text-gray-900 text-sm">{step.title}</p>
                        <p className="text-sm text-gray-500 leading-relaxed mt-0.5">{step.detail}</p>
                      </div>
                    </li>
                  ))}
                </ol>
              </motion.div>
            </div>

            <div id="cost" className="scroll-mt-20">
              <motion.div {...fadeUp()}>
                <h2 className={H2}>The cost, in plain terms</h2>
                <p className={P}>
                  Nelsy has one plan and no commission. It is {MONTHLY} a month, or {YEARLY} a month if you pay for the year ({YEARLY_TOTAL} in total). You can try it free for {TRIAL_DAYS} days and you do not need a card to start.
                </p>
                <p className={P}>
                  Those prices are in US dollars, not euro. The subscription is billed in USD wherever you live, and your bank converts it, so the figure leaving your account in euro depends on the rate your bank uses that day. Your clients are never involved in that: everything on your booking page is in euro. When a client pays you online, the standard Stripe processing fee applies to that payment. The <Link to="/pricing" className={A}>pricing page</Link> has the current details.
                </p>
              </motion.div>
            </div>

            <div id="alternatives" className="scroll-mt-20">
              <motion.div {...fadeUp()}>
                <h2 className={H2}>When to choose a different kind of app</h2>
                <p className={P}>
                  Nelsy does one thing: it lets clients who already know about you book and pay on your own page. It has no marketplace. If you have just moved to a new town, or you are fresh out of training with no following, an app in the marketplace category, where people browse local salons and technicians, may bring you clients that Nelsy cannot. Plenty of people start there and move to their own page once the regulars are in place.
                </p>
                <p className={P}>
                  It is also built for one person. If you own a salon with several technicians and need a diary for each of them, look at salon software made for teams. And if your clients need a text the day before, be aware that Nelsy reminders are emails.
                </p>
                <p className={P}>
                  Compare the options in our guide to the <Link to="/best-booking-app-for-nail-techs" className={A}>best booking apps for nail techs</Link>.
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
              One link for the whole diary.
            </motion.h2>
            <motion.p {...fadeUp(0.06)} className="text-base sm:text-lg text-white/80 mb-8 max-w-lg mx-auto">
              Set up your page this evening, with your prices in euro, and let the next busy week book itself.
            </motion.p>
            <motion.div {...fadeUp(0.12)}>
              <SeoCTA label={`Start your ${TRIAL_DAYS}-day free trial →`} position="footer_cta" variant="primary-dark" />
            </motion.div>
            <motion.p {...fadeUp(0.18)} className="mt-5 text-xs text-white/60">
              No card needed to start · Billed in USD after the trial · 0% Nelsy commission
            </motion.p>
          </div>
        </section>

        {/* ── Related ── */}
        <section className="py-10 px-4 bg-white border-t border-gray-100">
          <div className="max-w-3xl mx-auto">
            <p className="text-xs font-bold tracking-widest text-gray-400 uppercase mb-4">READ NEXT</p>
            <div className="flex flex-wrap gap-3">
              {[
                { to: '/nail-tech-deposits', label: 'Nail Tech Deposits' },
                { to: '/pricing', label: 'Pricing' },
                { to: '/use-cases/nail-techs', label: 'Nelsy for Nail Techs' },
                { to: '/best-booking-app-for-nail-techs', label: 'Booking Apps Compared' },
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
