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
const ROUTE = '/booking-app-for-nail-techs-australia';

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

// DMs compared with a booking page. Only Nelsy features listed in the product brief appear here.
const BEFORE_AFTER: { step: string; dm: string; page: string }[] = [
  { step: 'Finding a time', dm: 'She asks, you check your calendar, you reply when your hands are free.', page: 'She sees your open times and picks one, at any hour.' },
  { step: 'Price and length', dm: 'Explained again in every chat.', page: 'Listed once on each service, in Australian dollars.' },
  { step: 'Deposit', dm: 'You send your details and chase the transfer.', page: 'Paid by card as she books, if you ask for one on that service.' },
  { step: 'Reminder', dm: 'You message her the day before, if you remember.', page: 'An email goes out 24 hours before the appointment.' },
  { step: 'Change of plans', dm: 'More messages, and a gap you fill by hand.', page: 'She reschedules or cancels from her email, inside your rules.' },
  { step: 'Your records', dm: 'Scattered across chats and screenshots.', page: 'Client list with visit history, private notes and money collected.' },
];

// Australia facts come from the code: AUD and the Australian time zones in supabase/functions/_shared/region.ts,
// Stripe (verified group) with Australia/Sydney as the default zone in src/lib/stripe-countries.ts.
const SPECIFICS: { title: string; detail: string }[] = [
  { title: 'Your prices show in AUD', detail: 'Services and deposits on your booking page are shown and charged in Australian dollars.' },
  { title: 'Stripe can be connected', detail: 'Australia is in the group of countries Nelsy has verified for Stripe. You connect your own Stripe account and online payments go directly to you.' },
  { title: '0% Nelsy commission', detail: 'Nelsy takes no cut of a booking. Standard Stripe processing fees apply to card payments made online.' },
  { title: 'Hours in your own time zone', detail: 'Your opening hours follow your local time. The Stripe setup starts on Sydney time by default and you can change it.' },
  { title: 'Email, not text', detail: 'Clients get an email confirmation and an email reminder 24 hours before. Nelsy does not send text messages.' },
  { title: 'Built for one', detail: 'Nelsy is for a nail tech working on her own. There are no staff calendars.' },
];

// One list for the page and for the structured data, so the two can never disagree.
const FAQ: { q: string; a: string }[] = [
  {
    q: 'Is there a booking app for Australian nail techs that is not a marketplace?',
    a: 'Yes, Nelsy is one. It gives you your own booking page to link from Instagram or TikTok, with no directory and no other businesses shown next to you. The trade-off is that it does not bring you new clients: people reach your page through your own links.',
  },
  {
    q: 'Does Nelsy take payments in Australian dollars?',
    a: 'Yes. Your service prices and deposits are in Australian dollars. Online payments are made by card through your own Stripe account, which you can connect from Australia, and the money goes directly to you. Standard Stripe processing fees apply and Nelsy takes 0% commission.',
  },
  {
    q: 'Is the Nelsy subscription priced in Australian dollars?',
    a: `No. The subscription is billed in US dollars: ${MONTHLY} a month, or ${YEARLY} a month billed yearly (${YEARLY_TOTAL} a year). Your bank converts each charge to Australian dollars at its own rate, so the amount you see will not be the same number and can vary.`,
  },
  {
    q: 'I am in Perth. Which time zone will my booking page use?',
    a: 'Your own. Opening hours follow your local time zone. When you connect Stripe and select Australia, the time zone field is set to Sydney by default, so change it to Perth, Brisbane, Adelaide, Darwin or Hobart if that is where you work.',
  },
  {
    q: 'Can a mobile nail tech use Nelsy?',
    a: 'Yes. You can set a buffer between appointments to cover packing up and travel, and a minimum notice so nobody books a slot that starts too soon. Nelsy does not plan routes or calculate travel time for you.',
  },
  {
    q: 'Does Nelsy charge a fee on each booking?',
    a: 'No. You pay the flat subscription and Nelsy takes 0% commission on bookings, whether the client pays online or at your studio. The only per-payment cost is the standard Stripe processing fee on online card payments.',
  },
];

const JSON_LD = [
  {
    '@context': 'https://schema.org',
    '@type': 'WebPage',
    name: 'Booking App for Nail Techs in Australia',
    description: 'Nelsy for independent nail techs in Australia: a booking page for your bio with prices in Australian dollars, card deposits through Stripe and hours in your local time zone.',
    url: `https://getnelsy.com${ROUTE}`,
    inLanguage: 'en-AU',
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
      { '@type': 'ListItem', position: 2, name: 'Booking App for Nail Techs Australia', item: `https://getnelsy.com${ROUTE}` },
    ],
  },
  {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    mainEntity: FAQ.map((f) => ({ '@type': 'Question', name: f.q, acceptedAnswer: { '@type': 'Answer', text: f.a } })),
  },
];

const TOC_ITEMS = [
  { id: 'dm-vs-page', label: 'Booking by DM compared with a booking page' },
  { id: 'australian-specifics', label: 'The Australian specifics' },
  { id: 'worked-example', label: 'Worked example: a $30 deposit on a full set' },
  { id: 'local-time', label: 'Perth is not Sydney: getting the clock right' },
  { id: 'aud-and-usd', label: 'Australian dollars for clients, US dollars for the plan' },
  { id: 'wrong-fit', label: 'Where Nelsy is the wrong fit' },
  { id: 'faq', label: 'FAQ' },
];

export default function BookingAppNailTechsAustralia() {
  useEffect(() => {
    document.dispatchEvent(new Event('render-complete'));
  }, []);

  return (
    <div className="font-sans min-h-screen bg-white antialiased">
      <SEOMeta
        title="Booking App for Nail Techs Australia: AUD Deposits | Nelsy"
        description="Booking app for nail techs in Australia: your own link with prices in AUD, card deposits through Stripe, email reminders and no commission on bookings."
        canonical={ROUTE}
        jsonLd={JSON_LD}
      />
      <SiteNav />
      <div style={{ paddingTop: 56 }}>
        <Breadcrumb items={[{ label: 'Home', href: '/' }, { label: 'Booking App for Nail Techs Australia' }]} />

        {/* ── Disclosure ── */}
        <div className="bg-amber-50 border-b border-amber-200 px-4 py-3">
          <p className="max-w-6xl mx-auto text-xs text-amber-800 text-center">
            <strong>Transparency:</strong> This page is published by Nelsy. It explains our own product for Australian nail techs and names the cases where another category of app is the better pick. It is general information, not legal or tax advice.
          </p>
        </div>

        {/* ── Hero ── */}
        <section style={{ background: 'linear-gradient(135deg, #FFF7FA 0%, #FFFFFF 60%)' }} className="px-4 pt-10 pb-12">
          <div className="max-w-3xl mx-auto">
            <motion.p initial={{ opacity: 0 }} animate={{ opacity: 1 }}
              style={{ fontSize: 11, fontWeight: 700, letterSpacing: '0.14em', color: PINK, marginBottom: 12, textTransform: 'uppercase' }}>
              AUSTRALIA · UPDATED 1 DECEMBER 2026
            </motion.p>
            <motion.h1 initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.45 }}
              style={{ fontSize: 'clamp(1.9rem, 5.5vw, 3rem)', fontWeight: 900, color: '#0D0D0D', lineHeight: 1.08, letterSpacing: '-0.03em', marginBottom: 16 }}>
              The booking app for Australian nail techs who are done with DM tennis
            </motion.h1>
            <motion.p initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.1 }}
              className="text-base sm:text-lg text-gray-500 leading-relaxed mb-6">
              You post a set, the messages roll in, and your evening disappears into "what times have you got?" Nelsy is a booking page for the link in your bio, made for a nail tech who works solo from a home salon, a studio room or the back of her car. Below: what it does in Australia, a worked example in Australian dollars, and the cases where you should look at something else.
            </motion.p>
            <SeoCTA position="hero" />
          </div>
        </section>

        {/* ── Main content ── */}
        <section className="py-10 px-4">
          <div className="max-w-3xl mx-auto space-y-14">

            <ShortAnswer>
              Nelsy is a booking app for Australian nail techs who work solo: a booking page for your link in bio, with prices and deposits in Australian dollars. You connect your own Stripe account, and clients pay a deposit at booking and get an email reminder 24 hours before. Nelsy takes 0% commission (standard Stripe processing fees apply) and costs {MONTHLY} a month, or {YEARLY} a month billed yearly.
            </ShortAnswer>

            <TableOfContents items={TOC_ITEMS} />

            <div id="dm-vs-page" className="scroll-mt-20">
              <motion.div {...fadeUp()}>
                <h2 className={H2}>Booking by DM compared with a booking page</h2>
                <p className={P}>
                  Instagram is where a lot of Australian nail techs find their clients, so it makes sense that bookings start there too. The trouble is that a DM thread is a conversation, not a calendar. This is what moves when the link takes over the routine parts.
                </p>
                <div className="overflow-x-auto -mx-4 sm:mx-0">
                  <div className="min-w-[520px] sm:min-w-0 px-4 sm:px-0">
                    <div className="rounded-2xl overflow-hidden border border-gray-200 shadow-sm">
                      <table className="w-full border-collapse text-left">
                        <caption className="sr-only">Taking nail bookings by Instagram DM compared with a Nelsy booking page, step by step</caption>
                        <thead>
                          <tr className="bg-gray-50 border-b border-gray-200">
                            <th scope="col" className="w-1/4 px-4 py-3 text-xs font-bold text-gray-500 uppercase tracking-wide">Step</th>
                            <th scope="col" className="px-3 py-3 text-xs font-bold text-gray-500 uppercase tracking-wide">By DM</th>
                            <th scope="col" className="px-3 py-3 text-xs font-bold uppercase tracking-wide" style={{ backgroundColor: '#FFF0F8', color: PINK }}>With a Nelsy page</th>
                          </tr>
                        </thead>
                        <tbody>
                          {BEFORE_AFTER.map((row, i) => (
                            <tr key={row.step} className={`border-b border-gray-100 last:border-0 align-top ${i % 2 === 0 ? 'bg-white' : 'bg-gray-50/30'}`}>
                              <th scope="row" className="px-4 py-3.5 text-xs sm:text-sm text-gray-700 font-medium leading-snug">{row.step}</th>
                              <td className="px-3 py-3.5 text-xs sm:text-sm text-gray-600 leading-snug">{row.dm}</td>
                              <td className="px-3 py-3.5 text-xs sm:text-sm text-gray-600 leading-snug" style={{ backgroundColor: 'rgba(245,43,140,0.03)' }}>{row.page}</td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  </div>
                </div>
                <p className="text-gray-600 leading-relaxed mt-5">
                  DMs do not go away, and they should not: they are where clients send inspo pics and ask about a chipped nail. The page simply takes the diary questions off your plate. More on setting up the bio link in <Link to="/instagram-booking-for-nail-techs" className={A}>Instagram booking for nail techs</Link>.
                </p>
              </motion.div>
            </div>

            <div id="australian-specifics" className="scroll-mt-20">
              <motion.div {...fadeUp()}>
                <h2 className={H2}>The Australian specifics</h2>
                <p className={P}>
                  Software built overseas often leaves Australians checking the fine print. Here is the fine print for Nelsy, stated plainly.
                </p>
                <div className="grid sm:grid-cols-2 gap-4">
                  {SPECIFICS.map((item) => (
                    <div key={item.title} className="bg-gray-50 rounded-xl p-5 border border-gray-200">
                      <p className="text-sm font-bold text-gray-900 mb-1">{item.title}</p>
                      <p className="text-sm text-gray-600 leading-relaxed">{item.detail}</p>
                    </div>
                  ))}
                </div>
              </motion.div>
            </div>

            <div id="worked-example" className="scroll-mt-20">
              <motion.div {...fadeUp()}>
                <h2 className={H2}>Worked example: a $30 deposit on a full set</h2>
                <p className={P}>
                  These numbers are made up to show the mechanics. They are in Australian dollars and they are not pricing advice.
                </p>
                <p className={P}>
                  Imagine a nail tech with a home salon on the Gold Coast. Her menu has a full set of acrylics at $95, a dip powder overlay at $70 and a gel polish removal at $20. In Nelsy she decides, service by service, how each one is paid:
                </p>
                <ul className="space-y-3 mb-5">
                  {[
                    'Full set of acrylics, $95: a $30 deposit by card at booking, with the other $65 paid at the appointment.',
                    'Dip powder overlay, $70: paid in full online when the client books, because it is her most requested Saturday slot.',
                    'Removal, $20: pay on arrival. It is short, and not worth a deposit to her.',
                  ].map((t) => (
                    <li key={t} className="flex gap-3 items-start text-sm text-gray-600 leading-relaxed">
                      <span className="flex-shrink-0 w-2 h-2 rounded-full mt-2" style={{ backgroundColor: PINK }} />
                      {t}
                    </li>
                  ))}
                </ul>
                <p className={P}>
                  When the acrylics client pays her $65 on the day, by cash or on a card reader, the nail tech records that payment in Nelsy. The money collected in her dashboard then includes it, alongside her page visits and where her traffic came from.
                </p>
                <p className={P}>
                  She also sets her own limits: how late a client can cancel or reschedule, how much notice she needs for a new booking, and a gap between clients. What happens to a deposit after a late cancellation is a policy for each nail tech to decide and communicate. Check the local rules for deposits and cancellations before you write yours. Our <Link to="/nail-tech-deposits" className={A}>deposit guide</Link> walks through the choices.
                </p>
              </motion.div>
            </div>

            <div id="local-time" className="scroll-mt-20">
              <motion.div {...fadeUp()}>
                <h2 className={H2}>Perth is not Sydney: getting the clock right</h2>
                <p className={P}>
                  Australia runs on several clocks at once, and they drift further apart in summer when some states change their clocks and others do not. A booking page that quietly assumes east coast time would be a mess for a nail tech in Western Australia or Queensland.
                </p>
                <p className={P}>
                  In Nelsy your opening hours follow your own time zone, so a 9 am start means 9 am where you are. The one place to double-check is the Stripe setup. When you select Australia as your country, the time zone field is filled with Sydney time by default. If you work in Perth, Brisbane, Adelaide, Darwin or Hobart, switch it to your own zone before you finish.
                </p>
                <p className={P}>
                  For mobile nail techs, the buffer between appointments is the setting that matters most. Give yourself enough room to pack the kit, drive and set up again, and add a minimum notice so a new booking never appears for a slot that starts in half an hour.
                </p>
              </motion.div>
            </div>

            <div id="aud-and-usd" className="scroll-mt-20">
              <motion.div {...fadeUp()}>
                <h2 className={H2}>Australian dollars for clients, US dollars for the plan</h2>
                <p className={P}>
                  Everything your client sees is in Australian dollars. The one item in a different currency is your own Nelsy subscription. There is a single plan: {MONTHLY} a month, or {YEARLY} a month when billed yearly ({YEARLY_TOTAL} a year). It is billed in US dollars, so your bank converts each charge and the amount in Australian dollars depends on the exchange rate that day. Some cards add an international transaction fee, which is worth checking with your bank.
                </p>
                <p className={P}>
                  The trial lasts {TRIAL_DAYS} days and needs no card to start, which is enough time to build your page and run a few real bookings through it. See the <Link to="/pricing" className={A}>pricing page</Link> for what is included.
                </p>
              </motion.div>
            </div>

            <div id="wrong-fit" className="scroll-mt-20">
              <motion.div {...fadeUp()}>
                <h2 className={H2}>Where Nelsy is the wrong fit</h2>
                <p className={P}>
                  We would rather you pick the right tool than sign up and leave. Nelsy is not the answer in these situations.
                </p>
                <div className="space-y-4">
                  {[
                    { type: 'You are starting from zero followers', reason: 'Marketplace apps list nail techs in a searchable directory, which can put you in front of people nearby who have never heard of you. Nelsy has no marketplace. Until your own audience exists, a marketplace is likely to do more for you.' },
                    { type: 'You have staff or sublet chairs', reason: 'Nelsy does not offer team scheduling. Look at salon software designed for multiple calendars.' },
                    { type: 'You rely on SMS reminders', reason: 'Nelsy reminds clients by email only, 24 hours before the appointment.' },
                  ].map((item) => (
                    <div key={item.type} className="bg-white rounded-2xl border border-gray-200 p-5 shadow-sm">
                      <p className="text-sm font-bold text-gray-900 mb-1">{item.type}</p>
                      <p className="text-sm text-gray-500 leading-relaxed">{item.reason}</p>
                    </div>
                  ))}
                </div>
                <p className="text-gray-600 leading-relaxed mt-5">
                  Our roundup of the <Link to="/best-booking-app-for-nail-techs" className={A}>best booking apps for nail techs</Link> looks at marketplaces and general calendars side by side.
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
              Swap the DM tennis for one link.
            </motion.h2>
            <motion.p {...fadeUp(0.06)} className="text-base sm:text-lg text-white/80 mb-8 max-w-lg mx-auto">
              Add your services in Australian dollars, choose which ones need a deposit and put the link in your bio.
            </motion.p>
            <motion.div {...fadeUp(0.12)}>
              <SeoCTA label={`Start your ${TRIAL_DAYS}-day free trial →`} position="footer_cta" variant="primary-dark" />
            </motion.div>
            <motion.p {...fadeUp(0.18)} className="mt-5 text-xs text-white/60">
              No card needed to start · Plan billed in USD · 0% Nelsy commission
            </motion.p>
          </div>
        </section>

        {/* ── Related ── */}
        <section className="py-10 px-4 bg-white border-t border-gray-100">
          <div className="max-w-3xl mx-auto">
            <p className="text-xs font-bold tracking-widest text-gray-400 uppercase mb-4">MORE FOR NAIL TECHS</p>
            <div className="flex flex-wrap gap-3">
              {[
                { to: '/instagram-booking-for-nail-techs', label: 'Instagram Booking for Nail Techs' },
                { to: '/nail-tech-deposits', label: 'Deposit Guide' },
                { to: '/tools', label: 'Tools for Nail Techs' },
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
