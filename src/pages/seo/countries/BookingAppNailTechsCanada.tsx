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
const ROUTE = '/booking-app-for-nail-techs-canada';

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

// Canada facts come from the code: CAD and the Canadian time zones in supabase/functions/_shared/region.ts,
// Stripe (verified group) with America/Toronto as the default zone in src/lib/stripe-countries.ts.
const FACTS: { label: string; value: string }[] = [
  { label: 'Currency your clients see', value: 'Canadian dollars (CAD), on every service and every deposit.' },
  { label: 'Card payments at booking', value: 'Available. Canada is in the group of countries Nelsy has verified for Stripe, so you can connect your own Stripe account.' },
  { label: 'Nelsy commission', value: '0%. Payments go directly to you through Stripe, and standard Stripe processing fees apply.' },
  { label: 'Time zones', value: 'Your opening hours follow your own zone, from Pacific to Newfoundland time. The Stripe setup starts on Toronto time: change it if you are elsewhere.' },
  { label: 'What the client receives', value: 'An email confirmation and an email reminder 24 hours before. Nelsy does not send texts.' },
  { label: 'What you pay Nelsy', value: `${MONTHLY} a month, or ${YEARLY} a month billed yearly (${YEARLY_TOTAL} a year). These are US dollars, not Canadian: your bank converts.` },
  { label: 'Trial', value: `${TRIAL_DAYS} days free, no card needed to start.` },
];

// One list for the page and for the structured data, so the two can never disagree.
const FAQ: { q: string; a: string }[] = [
  {
    q: 'Does Nelsy work for nail techs in Canada?',
    a: 'Yes. Nail techs in Canada can create a Nelsy booking page, list their services in Canadian dollars and connect Stripe to take deposits and full payments by card. Canada is one of the countries Nelsy has verified for Stripe.',
  },
  {
    q: 'Is the Nelsy subscription charged in Canadian or US dollars?',
    a: `US dollars. Nelsy has one plan at ${MONTHLY} a month, or ${YEARLY} a month billed yearly (${YEARLY_TOTAL} a year). Your bank or card provider converts each charge to Canadian dollars at its own rate, so the amount on your statement will be different from the US figure and can change with the exchange rate.`,
  },
  {
    q: 'Are the prices on my booking page in Canadian dollars?',
    a: 'Yes. The prices of your own services, and any deposit a client pays, are shown and charged in Canadian dollars. Only your Nelsy subscription is in US dollars, and your clients never see it.',
  },
  {
    q: 'Can my clients still pay me by e-Transfer?',
    a: 'Nelsy does not process e-Transfers. Online, clients pay by card through Stripe. If you prefer to be paid in person, set the service to pay on arrival: the client books on your page and settles with you at the studio the way you agree between you.',
  },
  {
    q: 'I work in Vancouver. Will my hours show in Pacific time?',
    a: 'Yes, your opening hours follow your own time zone. One thing to check: when you connect Stripe and choose Canada, the time zone field starts on Toronto time by default. Change it to your own zone before you continue.',
  },
  {
    q: 'What happens when a client needs to move her appointment?',
    a: 'Her confirmation email contains a link to reschedule or cancel. She can use it inside the rules you set: your cancellation window and your minimum notice. Outside those rules she has to contact you, and you decide.',
  },
  {
    q: 'Do I need a website to use Nelsy?',
    a: 'No. Your Nelsy page is the link you put in your Instagram or TikTok bio. It shows your photos, your services, your prices and your open times, and clients book on it directly.',
  },
];

const JSON_LD = [
  {
    '@context': 'https://schema.org',
    '@type': 'WebPage',
    name: 'Booking App for Nail Techs in Canada',
    description: 'How Nelsy works for independent nail techs in Canada: prices and deposits in Canadian dollars through Stripe, Canadian time zones, and a subscription billed in US dollars.',
    url: `https://getnelsy.com${ROUTE}`,
    inLanguage: 'en-CA',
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
      { '@type': 'ListItem', position: 2, name: 'Booking App for Nail Techs Canada', item: `https://getnelsy.com${ROUTE}` },
    ],
  },
  {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    mainEntity: FAQ.map((f) => ({ '@type': 'Question', name: f.q, acceptedAnswer: { '@type': 'Answer', text: f.a } })),
  },
];

const TOC_ITEMS = [
  { id: 'two-dollars', label: 'Two kinds of dollars: read this first' },
  { id: 'at-a-glance', label: 'Nelsy in Canada at a glance' },
  { id: 'deposit-at-booking', label: 'From "send me the deposit" to a deposit at booking' },
  { id: 'time-zones', label: 'Six time zones, one page that follows yours' },
  { id: 'reschedules', label: 'Snow days, reschedules and your rules' },
  { id: 'other-options', label: 'Who should pick something else' },
  { id: 'faq', label: 'FAQ' },
];

export default function BookingAppNailTechsCanada() {
  useEffect(() => {
    document.dispatchEvent(new Event('render-complete'));
  }, []);

  return (
    <div className="font-sans min-h-screen bg-white antialiased">
      <SEOMeta
        title="Booking App for Nail Techs Canada: Prices in CAD | Nelsy"
        description="Booking app for nail techs in Canada: a page for your bio with prices in Canadian dollars, card deposits through Stripe and hours in your own time zone."
        canonical={ROUTE}
        jsonLd={JSON_LD}
      />
      <SiteNav />
      <div style={{ paddingTop: 56 }}>
        <Breadcrumb items={[{ label: 'Home', href: '/' }, { label: 'Booking App for Nail Techs Canada' }]} />

        {/* ── Disclosure ── */}
        <div className="bg-amber-50 border-b border-amber-200 px-4 py-3">
          <p className="max-w-6xl mx-auto text-xs text-amber-800 text-center">
            <strong>Transparency:</strong> This page is published by Nelsy and is about our own product. We say plainly where another type of booking app fits better. Nothing here is legal or tax advice.
          </p>
        </div>

        {/* ── Hero ── */}
        <section style={{ background: 'linear-gradient(135deg, #FFF7FA 0%, #FFFFFF 60%)' }} className="px-4 pt-10 pb-12">
          <div className="max-w-3xl mx-auto">
            <motion.p initial={{ opacity: 0 }} animate={{ opacity: 1 }}
              style={{ fontSize: 11, fontWeight: 700, letterSpacing: '0.14em', color: PINK, marginBottom: 12, textTransform: 'uppercase' }}>
              CANADA · UPDATED 1 DECEMBER 2026
            </motion.p>
            <motion.h1 initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.45 }}
              style={{ fontSize: 'clamp(1.9rem, 5.5vw, 3rem)', fontWeight: 900, color: '#0D0D0D', lineHeight: 1.08, letterSpacing: '-0.03em', marginBottom: 16 }}>
              A booking app for nail techs in Canada, priced in Canadian dollars for your clients
            </motion.h1>
            <motion.p initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.1 }}
              className="text-base sm:text-lg text-gray-500 leading-relaxed mb-6">
              Plenty of booking software is written with American users in mind, and a Canadian nail tech is left guessing: will my clients see the right dollars, will the clock be right in Alberta, can I take a deposit by card here? For Nelsy, the answers are yes, yes and yes. The details, including the one thing that is billed in US dollars, are below.
            </motion.p>
            <SeoCTA position="hero" />
          </div>
        </section>

        {/* ── Main content ── */}
        <section className="py-10 px-4">
          <div className="max-w-3xl mx-auto space-y-14">

            <ShortAnswer>
              Nelsy is a booking app for independent nail techs in Canada: a booking page for your link in bio, with services and deposits shown in Canadian dollars. You connect your own Stripe account to take a deposit or full payment at booking, and your hours follow your own time zone. Nelsy takes 0% commission (standard Stripe processing fees apply) and costs {MONTHLY} a month, or {YEARLY} a month billed yearly.
            </ShortAnswer>

            <TableOfContents items={TOC_ITEMS} />

            <div id="two-dollars" className="scroll-mt-20">
              <motion.div {...fadeUp()}>
                <h2 className={H2}>Two kinds of dollars: read this first</h2>
                <p className={P}>
                  The dollar sign causes more confusion for Canadians than any feature does, so let us deal with it before anything else. There are two separate sets of prices in Nelsy.
                </p>
                <p className={P}>
                  <strong className="text-gray-900">Your prices are in Canadian dollars.</strong> The services on your booking page, the deposits you ask for and the payments your clients make are all shown and charged in CAD. A client in Mississauga or Surrey sees the price she expects to pay.
                </p>
                <p className={P}>
                  <strong className="text-gray-900">Nelsy's price is in US dollars.</strong> The subscription is {MONTHLY} a month, or {YEARLY} a month billed yearly ({YEARLY_TOTAL} a year), and it is charged in USD in every country. Your bank or card provider converts it, so what you see on your statement in Canadian dollars will not match the US number and will shift with the exchange rate. Check whether your card adds a foreign currency charge. Current plan details are on the <Link to="/pricing" className={A}>pricing page</Link>.
                </p>
              </motion.div>
            </div>

            <div id="at-a-glance" className="scroll-mt-20">
              <motion.div {...fadeUp()}>
                <h2 className={H2}>Nelsy in Canada at a glance</h2>
                <p className={P}>
                  Nelsy gives an independent nail tech one link for her bio. Behind it is a branded page with her photos and services, where clients book around the clock without a message being exchanged.
                </p>
                <div className="overflow-x-auto -mx-4 sm:mx-0">
                  <div className="px-4 sm:px-0">
                    <div className="rounded-2xl overflow-hidden border border-gray-200 shadow-sm">
                      <table className="w-full border-collapse text-left">
                        <caption className="sr-only">Nelsy for nail techs in Canada: currency, card payments, commission, time zones, emails and subscription</caption>
                        <thead>
                          <tr className="bg-gray-50 border-b border-gray-200">
                            <th scope="col" className="w-2/5 px-4 py-3 text-xs font-bold text-gray-500 uppercase tracking-wide">Topic</th>
                            <th scope="col" className="px-4 py-3 text-xs font-bold uppercase tracking-wide" style={{ color: PINK }}>For a nail tech in Canada</th>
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
              </motion.div>
            </div>

            <div id="deposit-at-booking" className="scroll-mt-20">
              <motion.div {...fadeUp()}>
                <h2 className={H2}>From "send me the deposit" to a deposit at booking</h2>
                <p className={P}>
                  A common routine for Canadian nail techs goes like this. A client messages for a spot. You hold it and ask her to send a deposit. She says she will do it after work. You wait, you check your banking app, you nudge her the next day, and in the meantime you have turned away someone else who wanted the same Friday.
                </p>
                <p className={P}>
                  With a deposit built into the booking, the order is reversed: the payment comes first and the spot is confirmed after. Here is an example in Canadian dollars. The amounts are illustrations only, not suggested prices.
                </p>
                <ol className="space-y-3 mb-5">
                  {[
                    'You list a set of gel extensions at $75 and choose a $20 deposit for that service.',
                    'A client taps the link in your bio on Sunday evening, picks Thursday at 5:30 and pays the $20 by card.',
                    'She receives an email confirmation right away and an email reminder 24 hours before.',
                    'On Thursday she pays the remaining $55 at your table. You record it as cash or card so your numbers for the day are complete.',
                  ].map((step, i) => (
                    <li key={i} className="flex gap-3 items-start text-sm text-gray-600 leading-relaxed">
                      <span className="flex-shrink-0 w-6 h-6 rounded-full text-white text-xs font-bold flex items-center justify-center" style={{ backgroundColor: PINK }}>{i + 1}</span>
                      {step}
                    </li>
                  ))}
                </ol>
                <p className={P}>
                  You do not have to treat every service the same way. A $45 gel manicure for a client you have known for years can stay on pay on arrival, while a long appointment with a new client can require full payment at booking. More ideas in our guide to <Link to="/nail-tech-deposits" className={A}>deposits for nail techs</Link>.
                </p>
              </motion.div>
            </div>

            <div id="time-zones" className="scroll-mt-20">
              <motion.div {...fadeUp()}>
                <h2 className={H2}>Six time zones, one page that follows yours</h2>
                <p className={P}>
                  A booking tool that assumes everyone lives on Eastern time is no use in Kelowna. Your Nelsy opening hours follow your own time zone, whether you work on Pacific, Mountain, Central, Eastern, Atlantic or Newfoundland time. If you open Tuesday to Saturday from 10 to 6, those are your local hours.
                </p>
                <p className={P}>
                  There is one setting to look at. When you connect Stripe and choose Canada as your country, the time zone field is filled in with Toronto time by default. If your studio is in Winnipeg, Calgary, Halifax or anywhere else outside that zone, change the field before you carry on. It takes a few seconds and saves you from appointments that look an hour or three off.
                </p>
              </motion.div>
            </div>

            <div id="reschedules" className="scroll-mt-20">
              <motion.div {...fadeUp()}>
                <h2 className={H2}>Snow days, reschedules and your rules</h2>
                <p className={P}>
                  Every Canadian nail tech knows the January message: the roads are bad, can we move it? Nelsy does not stop the weather, but it takes the admin out of the change. Each confirmation email has a link the client can use to reschedule or cancel herself, and your calendar updates without a conversation.
                </p>
                <p className={P}>
                  That link only works inside the limits you choose: a cancellation window (how late she can still cancel or move), a minimum notice for new bookings, and a buffer between appointments so you can clean your table and reset. Past the window, she has to reach you directly and the decision is yours.
                </p>
                <p className={P}>
                  How you handle the deposit when someone cancels late is your policy to set. Rules can differ depending on where you work, so check the local rules for deposits and cancellations, and state your policy clearly wherever clients book.
                </p>
                <p className={P}>
                  Clients who prefer to message you are still welcome. Add their appointment yourself and it appears in the same calendar as the online ones.
                </p>
              </motion.div>
            </div>

            <div id="other-options" className="scroll-mt-20">
              <motion.div {...fadeUp()}>
                <h2 className={H2}>Who should pick something else</h2>
                <p className={P}>
                  Nelsy is deliberately narrow. It is for a nail tech who works alone and whose clients already find her through her own channels, usually Instagram or TikTok. That leaves some people better served elsewhere:
                </p>
                <ul className="space-y-3 mb-5">
                  {[
                    'You are new in your city and need strangers to find you. Marketplace apps, where clients search a directory of local pros, exist for exactly this. Nelsy has no directory and will not send you new clients.',
                    'You manage a salon with employees or several chairs. Nelsy has no staff calendars or team scheduling.',
                    'You want reminders sent by text. Nelsy uses email only.',
                  ].map((t) => (
                    <li key={t} className="flex gap-3 items-start text-sm text-gray-600 leading-relaxed">
                      <span className="flex-shrink-0 text-gray-400">→</span>
                      {t}
                    </li>
                  ))}
                </ul>
                <p className={P}>
                  If you are weighing several tools, our comparison of the <Link to="/best-booking-app-for-nail-techs" className={A}>best booking apps for nail techs</Link> covers marketplaces and general schedulers too, and <Link to="/use-cases/nail-techs" className={A}>Nelsy for nail techs</Link> shows the product in more depth.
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
              See your services in Canadian dollars.
            </motion.h2>
            <motion.p {...fadeUp(0.06)} className="text-base sm:text-lg text-white/80 mb-8 max-w-lg mx-auto">
              Build your page during the {TRIAL_DAYS}-day free trial and send the link to a few regulars before you commit.
            </motion.p>
            <motion.div {...fadeUp(0.12)}>
              <SeoCTA label={`Start your ${TRIAL_DAYS}-day free trial →`} position="footer_cta" variant="primary-dark" />
            </motion.div>
            <motion.p {...fadeUp(0.18)} className="mt-5 text-xs text-white/60">
              No card needed to start · Subscription billed in USD · 0% Nelsy commission
            </motion.p>
          </div>
        </section>

        {/* ── Related ── */}
        <section className="py-10 px-4 bg-white border-t border-gray-100">
          <div className="max-w-3xl mx-auto">
            <p className="text-xs font-bold tracking-widest text-gray-400 uppercase mb-4">RELATED GUIDES</p>
            <div className="flex flex-wrap gap-3">
              {[
                { to: '/pricing', label: 'Nelsy Pricing' },
                { to: '/nail-tech-deposits', label: 'Deposits for Nail Techs' },
                { to: '/best-booking-app-for-nail-techs', label: 'Best Booking Apps for Nail Techs' },
                { to: '/use-cases/nail-techs', label: 'Nelsy for Nail Techs' },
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
