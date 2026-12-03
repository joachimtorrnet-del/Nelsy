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
const ROUTE = '/nail-salon-booking-software';
const H2 = 'text-xl sm:text-2xl font-bold text-gray-900 mb-4';
const P = 'text-gray-600 leading-relaxed mb-4';

const fadeUp = (delay = 0) => ({
  initial: { opacity: 0, y: 16 },
  whileInView: { opacity: 1, y: 0 },
  viewport: { once: true },
  transition: { duration: 0.45, delay },
} as const);

// One list for the page and for the structured data, so the two can never disagree.
const FAQ: { q: string; a: string }[] = [
  {
    q: 'What is the best booking software for a one-person nail salon?',
    a: 'A tool built around a single calendar and a booking page you share yourself. A one-person nail salon needs a service menu with real durations, deposits, automatic confirmations and a client list. It does not need staff rotas or commission reports. Nelsy is built for that solo setup. If you want a marketplace to bring you new clients, look at a marketplace tool instead.',
  },
  {
    q: 'Can I use Nelsy if I have two or more nail technicians?',
    a: 'No, and we would rather say so here than after you sign up. Nelsy has one calendar per account and no staff calendars, so it cannot show a client which technician is free or split a day between several people. A salon with several technicians should choose salon software such as Fresha, Vagaro or Booksy.',
  },
  {
    q: 'I rent a chair inside a salon. Is that a salon or a solo business?',
    a: 'For booking purposes it is a solo business. You manage your own clients, your own prices and your own diary, even if the room is shared. A solo booking page works well for a chair renter, as long as the salon does not require every booking to go through its own system.',
  },
  {
    q: 'Does nail salon booking software take a commission on my bookings?',
    a: 'It depends on the product. Some marketplace tools charge a fee on new clients they send you, on top of the subscription. Nelsy charges 0% commission: you pay one flat subscription, and standard payment processing fees apply to online payments, which go through Stripe directly to you.',
  },
  {
    q: 'How much does Nelsy cost for a solo nail tech?',
    a: `There is one plan: $${PLANS.independent.monthly} a month, or $${PLANS.independent.yearly} a month billed yearly ($${PLANS.independent.yearlyTotal} a year). You can try it free for ${TRIAL_DAYS} days and no card is needed to start.`,
  },
  {
    q: 'What happens if my solo studio grows into a salon with staff?',
    a: 'Then you will have outgrown Nelsy, and moving to salon software is the right call. Before you switch, export your client list as a CSV file so your contacts and visit counts come with you. Until you actually hire, paying for staff features you do not use rarely makes sense.',
  },
];

const JSON_LD = [
  {
    '@context': 'https://schema.org',
    '@type': 'Article',
    headline: 'Nail Salon Booking Software for a One-Person Salon',
    description: 'Booking software for a nail salon run by one person: what it needs, how it differs from multi-staff salon software, and where Nelsy fits. Nelsy has no team scheduling.',
    url: `https://getnelsy.com${ROUTE}`,
    datePublished: '2026-12-01',
    dateModified: '2026-12-03',
    author: { '@type': 'Organization', name: 'Nelsy', url: 'https://getnelsy.com' },
    publisher: { '@type': 'Organization', name: 'Nelsy', url: 'https://getnelsy.com' },
    isPartOf: { '@type': 'WebSite', url: 'https://getnelsy.com' },
  },
  {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: [
      { '@type': 'ListItem', position: 1, name: 'Home', item: 'https://getnelsy.com/' },
      { '@type': 'ListItem', position: 2, name: 'Nail Salon Booking Software', item: `https://getnelsy.com${ROUTE}` },
    ],
  },
  {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    mainEntity: FAQ.map((f) => ({ '@type': 'Question', name: f.q, acceptedAnswer: { '@type': 'Answer', text: f.a } })),
  },
];

const TOC_ITEMS = [
  { id: 'solo-or-salon', label: 'Solo studio or salon: answer this first' },
  { id: 'what-solo-needs', label: 'What a one-chair nail business needs' },
  { id: 'comparison', label: 'Solo booking page vs salon software' },
  { id: 'working-day', label: 'A working day with a solo booking page' },
  { id: 'choose-salon-software', label: 'When salon software is the right choice' },
  { id: 'nelsy', label: 'Where Nelsy fits' },
  { id: 'faq', label: 'FAQ' },
];

const SOLO_NEEDS: { title: string; detail: string }[] = [
  {
    title: 'A menu that matches how long your hands actually take',
    detail: 'A Gel-X full set with nail art is not the same slot as a plain gel manicure. Each service needs its own duration and price, so a client cannot squeeze a two-hour set into a gap meant for a 45-minute infill.',
  },
  {
    title: 'One calendar, and only one',
    detail: 'You are the only person holding the brush. The software should know your opening hours, leave a buffer between clients for cleaning the desk, and never offer a time you cannot honour.',
  },
  {
    title: 'A payment rule per service',
    detail: 'A regular coming for a quick removal can pay on arrival. A new client asking for a long, detailed set is a different risk. You should be able to pick pay on arrival, a deposit or full payment at booking, service by service.',
  },
  {
    title: 'Messages that send themselves',
    detail: 'You cannot answer your phone with a file in one hand. Confirmation and reminder emails need to leave without you, and the client needs a way to move her own appointment inside the rules you set.',
  },
  {
    title: 'A page that looks like your studio',
    detail: 'Your photos, your colours, your name at the top. Clients who tap the link in your Instagram bio should land on something that feels like the feed they just left.',
  },
  {
    title: 'Clients that stay yours',
    detail: 'A list of who came, when, and what you noted about them. No directory next to your name suggesting another nail tech two streets away.',
  },
];

const COMPARISON: { need: string; solo: string; salon: string }[] = [
  { need: 'Calendars', solo: 'One calendar for one nail tech', salon: 'A calendar per staff member, often with rotas' },
  { need: 'Who the client picks', solo: 'A service and a time', salon: 'A service, a time and usually a technician' },
  { need: 'Where bookings come from', solo: 'Your own links: Instagram, TikTok, messages', salon: 'Your links, plus a marketplace on many products' },
  { need: 'Brand the client sees', solo: 'Your page, your photos and colours', salon: 'Often the platform\'s own app or directory' },
  { need: 'Team features', solo: 'None', salon: 'Staff permissions, shifts and reporting per person' },
  { need: 'Setup effort', solo: 'Services, hours and photos, done in an afternoon', salon: 'More to configure, because there is more to run' },
  { need: 'Best for', solo: 'A nail tech working alone or a one-chair studio', salon: 'A salon with several technicians or a front desk' },
];

const DAY: { time: string; text: string }[] = [
  { time: 'The night before', text: 'A client scrolling TikTok taps your link and books a builder gel infill for Thursday at 2pm. The page asks for the deposit you set for that service, and both of you get a confirmation email. You were asleep.' },
  { time: '9:00', text: 'Your first client arrives for a Gel-X full set. She received an email reminder 24 hours earlier, so nobody had to send a "still coming?" message.' },
  { time: '11:15', text: 'Your buffer gives you time to disinfect tools and reset the desk before the next booking, because the calendar did not sell that gap.' },
  { time: '13:00', text: 'A regular messages you directly to ask for a removal next week. You add the booking yourself in a few taps, so it sits in the same diary as everything else.' },
  { time: '16:30', text: 'Friday\'s client needs to move. She uses the link in her email and picks another free time, inside your cancellation window. Nothing for you to rearrange by hand.' },
  { time: 'End of day', text: 'One client paid cash, one paid the balance by card at the desk. You record both, so the money you see in your dashboard matches your day.' },
];

export default function NailSalonBookingSoftware() {
  useEffect(() => {
    document.dispatchEvent(new Event('render-complete'));
  }, []);

  return (
    <div className="font-sans min-h-screen bg-white antialiased">
      <SEOMeta
        title="Nail Salon Booking Software for a One-Person Salon | Nelsy"
        description="Nail salon booking software for a salon run by one person. Nelsy has one calendar and no team scheduling: salons with several nail techs need other tools."
        canonical={ROUTE}
        ogType="article"
        jsonLd={JSON_LD}
      />
      <SiteNav />
      <div style={{ paddingTop: 56 }}>
        <Breadcrumb items={[{ label: 'Home', href: '/' }, { label: 'Nail Salon Booking Software' }]} />

        {/* ── Disclosure ── */}
        <div className="bg-amber-50 border-b border-amber-200 px-4 py-3">
          <p className="max-w-6xl mx-auto text-xs text-amber-800 text-center">
            <strong>Transparency:</strong> This page is published by Nelsy. Nelsy is made for nail techs who work alone, so we point multi-staff salons to other software below. No competitor prices are quoted here: check each provider's own site.
          </p>
        </div>

        {/* ── Hero ── */}
        <section style={{ background: 'linear-gradient(135deg, #FFF7FA 0%, #FFFFFF 60%)' }} className="px-4 pt-10 pb-12">
          <div className="max-w-3xl mx-auto">
            <motion.p initial={{ opacity: 0 }} animate={{ opacity: 1 }}
              style={{ fontSize: 11, fontWeight: 700, letterSpacing: '0.14em', color: PINK, marginBottom: 12, textTransform: 'uppercase' }}>
              FOR ONE-PERSON NAIL SALONS · UPDATED 3 DECEMBER 2026
            </motion.p>
            <motion.h1 initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.45 }}
              style={{ fontSize: 'clamp(1.9rem, 5.5vw, 3rem)', fontWeight: 900, color: '#0D0D0D', lineHeight: 1.08, letterSpacing: '-0.03em', marginBottom: 16 }}>
              Nail Salon Booking Software for a One-Person Salon
            </motion.h1>
            <motion.p initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.1 }}
              className="text-base sm:text-lg text-gray-500 leading-relaxed mb-7">
              Most nail salon booking software is designed for a reception desk and a row of technicians. If your salon is one chair, one lamp and you, you need something smaller. Nelsy is built for that case only: an independent nail tech, or a salon run by one person. It has no team or multi-staff scheduling, and this guide tells you when a bigger system is the better buy.
            </motion.p>
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.2 }}>
              <SeoCTA label="Create my booking page →" position="hero" />
            </motion.div>
          </div>
        </section>

        {/* ── Main content ── */}
        <section className="py-10 px-4">
          <div className="max-w-3xl mx-auto space-y-14">

            <ShortAnswer>
              Nail salon booking software for a one-person salon needs a single calendar, a service menu with real durations, deposits, automatic confirmations and a client list, not staff rotas. Nelsy is built for that solo setup at ${PLANS.independent.monthly} a month, or ${PLANS.independent.yearly} a month billed yearly, with 0% commission (standard payment processing fees apply). It has no staff calendars, so a salon with two or more technicians should choose salon software.
            </ShortAnswer>

            <TableOfContents items={TOC_ITEMS} />

            <div id="solo-or-salon" className="scroll-mt-20">
              <motion.div {...fadeUp()}>
                <h2 className={H2}>Solo studio or salon: answer this first</h2>
                <p className={P}>
                  The words "nail salon" cover two very different businesses. One is a shop with four desks, a receptionist and a wall of polish. The other is a home studio, a rented room or a single chair inside someone else's salon, run by one nail tech who does everything herself.
                </p>
                <p className={P}>
                  Booking software treats those two businesses differently, and so should you. A quick test: when a client books, does she need to choose <em>who</em> does her nails? If the answer is yes, you run a salon and you need staff calendars. If the answer is "it is always me", you run a solo nail business, and most salon features will sit unused while you pay for them and click around them.
                </p>
                <p className="text-gray-600 leading-relaxed">
                  Nelsy sits firmly on the solo side. It is a booking page for a nail tech working alone, not a system for a team. The rest of this page is written for that reader, with a clear section further down for anyone who realises they need the other kind.
                </p>
              </motion.div>
            </div>

            <div id="what-solo-needs" className="scroll-mt-20">
              <motion.div {...fadeUp()}>
                <h2 className={H2}>What a one-chair nail business needs from booking software</h2>
                <p className={P}>
                  When you work alone, every minute spent on admin is a minute you are not earning. So the list of needs is short, but each item has to work without you touching it.
                </p>
                <div className="space-y-4">
                  {SOLO_NEEDS.map((item) => (
                    <div key={item.title} className="flex gap-4 items-start">
                      <span className="flex-shrink-0 w-2 h-2 rounded-full mt-2.5" style={{ backgroundColor: PINK }} />
                      <div>
                        <p className="font-semibold text-gray-900 text-sm">{item.title}</p>
                        <p className="text-sm text-gray-500 leading-relaxed mt-0.5">{item.detail}</p>
                      </div>
                    </div>
                  ))}
                </div>
              </motion.div>
            </div>

            <div id="comparison" className="scroll-mt-20">
              <motion.div {...fadeUp()}>
                <h2 className="text-xl sm:text-2xl font-bold text-gray-900 mb-2">Solo booking page vs salon software</h2>
                <p className="text-gray-500 text-sm mb-5">
                  A comparison of two categories, not of prices. The salon column describes what multi-staff products such as Fresha, Vagaro or Booksy are generally built to do: confirm the details on each provider's site.
                </p>
                <div className="overflow-x-auto -mx-4 sm:mx-0">
                  <div className="min-w-[520px] sm:min-w-0 px-4 sm:px-0">
                    <div className="rounded-2xl overflow-hidden border border-gray-200 shadow-sm">
                      <table className="w-full border-collapse text-left">
                        <caption className="sr-only">A solo booking page compared with multi-staff salon software for a nail business</caption>
                        <thead>
                          <tr className="bg-gray-50 border-b border-gray-200">
                            <th scope="col" className="w-1/4 px-4 py-3 text-xs font-bold text-gray-500 uppercase tracking-wide">Need</th>
                            <th scope="col" className="px-3 py-3 text-xs font-bold uppercase tracking-wide" style={{ backgroundColor: '#FFF0F8', color: PINK }}>Solo booking page (Nelsy)</th>
                            <th scope="col" className="px-3 py-3 text-xs font-bold text-gray-500 uppercase tracking-wide">Salon software</th>
                          </tr>
                        </thead>
                        <tbody>
                          {COMPARISON.map((row, i) => (
                            <tr key={row.need} className={`border-b border-gray-100 last:border-0 align-top ${i % 2 === 0 ? 'bg-white' : 'bg-gray-50/30'}`}>
                              <th scope="row" className="px-4 py-3.5 text-xs sm:text-sm text-gray-700 font-medium leading-snug">{row.need}</th>
                              <td className="px-3 py-3.5 text-xs sm:text-sm text-gray-600" style={{ backgroundColor: 'rgba(245,43,140,0.03)' }}>{row.solo}</td>
                              <td className="px-3 py-3.5 text-xs sm:text-sm text-gray-600">{row.salon}</td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  </div>
                </div>
              </motion.div>
            </div>

            <div id="working-day" className="scroll-mt-20">
              <motion.div {...fadeUp()}>
                <h2 className={H2}>A working day with a solo booking page</h2>
                <p className={P}>
                  Feature lists are abstract. Here is what the same features look like across one ordinary day in a one-chair studio. The times and services are an illustration, not a customer story.
                </p>
                <div className="space-y-4">
                  {DAY.map((d) => (
                    <div key={d.time} className="bg-gray-50 rounded-xl p-5 border border-gray-200">
                      <p className="text-xs font-bold tracking-widest uppercase mb-1.5" style={{ color: PINK }}>{d.time}</p>
                      <p className="text-sm text-gray-600 leading-relaxed">{d.text}</p>
                    </div>
                  ))}
                </div>
              </motion.div>
            </div>

            <div id="choose-salon-software" className="scroll-mt-20">
              <motion.div {...fadeUp()}>
                <h2 className={H2}>When salon software is the right choice</h2>
                <p className={P}>
                  A solo booking page is the wrong tool for some nail businesses, and it is better to find that out on this page than three weeks into a trial. Look at salon software instead if any of these describe you:
                </p>
                <ul className="space-y-2.5 mb-5">
                  {[
                    'You employ, or are about to employ, other nail technicians, and clients need to book a specific person.',
                    'You need each technician to see only her own diary, or you need shift planning and time off for a team.',
                    'You run a front desk that takes walk-ins and assigns them to whoever is free.',
                    'You have no audience of your own yet and want a marketplace where strangers can search for a nail appointment near them.',
                  ].map((t) => (
                    <li key={t} className="flex items-start gap-2.5 text-sm text-gray-600 leading-relaxed">
                      <span className="flex-shrink-0 text-gray-400 mt-0.5">→</span>
                      {t}
                    </li>
                  ))}
                </ul>
                <p className={P}>
                  Fresha, Vagaro and Booksy are well-known names in that category. They are built for salons with several staff, and that is a real strength when you have several staff. We do not quote their prices or plans here because those change: read their own pricing pages. If you want to see how the options look for a nail tech working alone, our{' '}
                  <Link to="/best-booking-app-for-nail-techs" className="underline underline-offset-2 text-gray-900 font-medium">comparison of booking apps for nail techs</Link>{' '}
                  lists figures with their sources.
                </p>
                <p className="text-gray-600 leading-relaxed">
                  One grey area is worth naming. Two friends sharing a studio, each with her own clients and her own prices, are not a salon in the software sense. They are two solo businesses under one roof, and each can run her own booking page.
                </p>
              </motion.div>
            </div>

            <div id="nelsy" className="scroll-mt-20">
              <motion.div {...fadeUp()}>
                <h2 className={H2}>Where Nelsy fits</h2>
                <p className={P}>
                  Nelsy is a booking page you put in your Instagram or TikTok bio. Clients book around the clock on a page with your photos and colours, and there is no marketplace: the people who book are people who came through your own links.
                </p>
                <p className={P}>
                  For each service you decide whether the client pays on arrival, leaves a deposit or pays in full when she books. Online payments go through Stripe, directly to you, with 0% Nelsy commission; standard payment processing fees apply. Stripe is not available in every country. Where it is not, clients can still book and pay you at the studio. Our guide to{' '}
                  <Link to="/nail-tech-deposits" className="underline underline-offset-2 text-gray-900 font-medium">nail tech deposits</Link>{' '}
                  covers how to choose an amount.
                </p>
                <p className={P}>
                  Clients receive a confirmation email and an email reminder 24 hours before the appointment. Nelsy does not send SMS. They can reschedule or cancel from a link in that email, within the cancellation window and minimum notice you choose. You get a client list with visit history and private notes, and simple analytics: page visits, bookings, money collected and where your traffic came from.
                </p>
                <p className="text-gray-600 leading-relaxed">
                  There is one plan: ${PLANS.independent.monthly} a month, or ${PLANS.independent.yearly} a month billed yearly, with a {TRIAL_DAYS}-day free trial and no card needed to start. Details are on the{' '}
                  <Link to="/pricing" className="underline underline-offset-2 text-gray-900 font-medium">pricing page</Link>, and you can click through a sample page in the{' '}
                  <Link to="/demo" className="underline underline-offset-2 text-gray-900 font-medium">demo</Link>.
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
              One chair. One calendar. One link.
            </motion.h2>
            <motion.p {...fadeUp(0.06)} className="text-base sm:text-lg text-white/80 mb-8 max-w-lg mx-auto">
              If you work alone, set up your services and hours and share your booking page today.
            </motion.p>
            <motion.div {...fadeUp(0.12)}>
              <SeoCTA label={`Start your ${TRIAL_DAYS}-day free trial →`} position="footer_cta" variant="primary-dark" />
            </motion.div>
            <motion.p {...fadeUp(0.18)} className="mt-5 text-xs text-white/60">
              No card needed to start · Cancel anytime · 0% Nelsy booking commission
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
                { to: '/use-cases/nail-techs', label: 'Nelsy for Nail Techs' },
                { to: '/fresha-alternative-nail-techs', label: 'Fresha vs Nelsy' },
                { to: '/booksy-alternative-nail-techs', label: 'Booksy vs Nelsy' },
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
