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
const ROUTE = '/nail-tech-scheduling-app';
const MONTHLY = `$${PLANS.independent.monthly}`;
const YEARLY = `$${PLANS.independent.yearly}`;

const fadeUp = (delay = 0) => ({
  initial: { opacity: 0, y: 16 },
  whileInView: { opacity: 1, y: 0 },
  viewport: { once: true },
  transition: { duration: 0.45, delay },
} as const);

// One list for the page and for the structured data, so the two can never disagree.
const FAQ: { q: string; a: string }[] = [
  {
    q: 'What is a nail tech scheduling app?',
    a: 'It is a tool that holds your working hours and your appointments in one place and lets clients choose a free time themselves. Instead of answering "are you free Thursday?" by message, you share a link. The app only offers times that fit your hours, the length of the service and the rules you have set.',
  },
  {
    q: 'What is buffer time and how long should mine be?',
    a: 'Buffer time is a gap the app keeps free after each appointment before the next one can start. You use it to clean your desk, disinfect tools, air the room and breathe. The right length is personal: time yourself resetting your station after a normal appointment and after a long one, then choose a gap that covers the longer of the two.',
  },
  {
    q: 'What does minimum notice mean?',
    a: 'Minimum notice is the shortest delay you accept between the moment a client books and the start of the appointment. With a minimum notice of a few hours, nobody can book a slot that starts in twenty minutes while you are out buying supplies. With a notice of a day, tomorrow is always known the evening before.',
  },
  {
    q: 'Can I add an appointment a client booked by message?',
    a: 'Yes. In Nelsy you can add a booking yourself, for the regular who texts you or the client who rebooks at your desk. The time is then taken on your page too, so nobody else can book it online.',
  },
  {
    q: 'Does Nelsy send reminders to clients?',
    a: 'Clients receive an email confirmation when they book and an email reminder 24 hours before the appointment. Nelsy does not send SMS or text message reminders.',
  },
  {
    q: 'Can I use Nelsy for a salon with several nail techs?',
    a: 'No. Nelsy is built for one independent nail tech with one diary. It has no staff calendars. If you manage a team, salon software with multi-staff scheduling will suit you better.',
  },
  {
    q: 'How much does Nelsy cost?',
    a: `One plan: $${PLANS.independent.monthly} a month, or $${PLANS.independent.yearly} a month billed yearly ($${PLANS.independent.yearlyTotal} a year), with 0% commission on bookings. There is a ${TRIAL_DAYS}-day free trial and you do not need a card to start it.`,
  },
];

const JSON_LD = [
  {
    '@context': 'https://schema.org',
    '@type': 'Article',
    headline: 'Nail Tech Scheduling App: Run Your Day Without the DMs',
    description: 'How a scheduling app handles a nail tech\'s day: opening hours, buffer time between clients, minimum notice, bookings taken by message and time zones.',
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
      { '@type': 'ListItem', position: 2, name: 'Nail Tech Scheduling App', item: `https://getnelsy.com${ROUTE}` },
    ],
  },
  {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    mainEntity: FAQ.map((f) => ({ '@type': 'Question', name: f.q, acceptedAnswer: { '@type': 'Answer', text: f.a } })),
  },
];

const TOC_ITEMS = [
  { id: 'the-day', label: 'What a scheduling app changes in your day' },
  { id: 'settings', label: 'The five settings that shape your diary' },
  { id: 'opening-hours', label: 'Opening hours' },
  { id: 'buffer', label: 'Buffer time between clients' },
  { id: 'minimum-notice', label: 'Minimum notice' },
  { id: 'manual-bookings', label: 'Bookings taken by message' },
  { id: 'time-zones', label: 'Time zones' },
  { id: 'changes', label: 'When a client needs to move or cancel' },
  { id: 'fit', label: 'Is Nelsy the right scheduling app for you?' },
  { id: 'faq', label: 'FAQ' },
];

const SETTINGS: { name: string; controls: string; example: string }[] = [
  {
    name: 'Opening hours',
    controls: 'The days and times clients can book',
    example: 'Tuesday to Saturday, 10:00 to 18:00',
  },
  {
    name: 'Service duration',
    controls: 'How much of your day one booking takes',
    example: 'Gel manicure 45 minutes, full set 2 hours',
  },
  {
    name: 'Buffer time',
    controls: 'The gap kept free after each appointment',
    example: '15 minutes to clean up and reset',
  },
  {
    name: 'Minimum notice',
    controls: 'How late a client can book before a slot starts',
    example: 'No bookings less than 3 hours ahead',
  },
  {
    name: 'Cancellation window',
    controls: 'Until when a client can cancel or move her booking herself',
    example: 'Up to 24 hours before the appointment',
  },
];

const H2 = 'text-xl sm:text-2xl font-bold text-gray-900 mb-4';
const P = 'text-gray-600 leading-relaxed mb-4';

export default function NailTechSchedulingApp() {
  useEffect(() => {
    document.dispatchEvent(new Event('render-complete'));
  }, []);

  return (
    <div className="font-sans min-h-screen bg-white antialiased">
      <SEOMeta
        title="Nail Tech Scheduling App: Run Your Day Calmly"
        description="A scheduling app for independent nail techs: opening hours, buffer time between clients, minimum notice, bookings taken by message and time zones explained."
        canonical={ROUTE}
        ogType="article"
        jsonLd={JSON_LD}
      />
      <SiteNav />
      <div style={{ paddingTop: 56 }}>
        <Breadcrumb items={[{ label: 'Home', href: '/' }, { label: 'Nail Tech Scheduling App' }]} />

        {/* ── Hero ── */}
        <section style={{ background: 'linear-gradient(135deg, #FFF7FA 0%, #FFFFFF 60%)' }} className="px-4 pt-10 pb-12">
          <div className="max-w-3xl mx-auto">
            <motion.p initial={{ opacity: 0 }} animate={{ opacity: 1 }}
              style={{ fontSize: 11, fontWeight: 700, letterSpacing: '0.14em', color: PINK, marginBottom: 12, textTransform: 'uppercase' }}>
              SCHEDULING · UPDATED 1 DECEMBER 2026
            </motion.p>
            <motion.h1 initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.45 }}
              style={{ fontSize: 'clamp(1.9rem, 5.5vw, 3rem)', fontWeight: 900, color: '#0D0D0D', lineHeight: 1.08, letterSpacing: '-0.03em', marginBottom: 16 }}>
              The Nail Tech Scheduling App That Guards Your Day
            </motion.h1>
            <motion.p initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.1 }}
              className="text-base sm:text-lg text-gray-500 leading-relaxed mb-7">
              A good diary is not the one with the most appointments squeezed in. It is the one where every appointment fits: enough time for the set, enough time to clean, no surprise booking while you are at lunch. Here is how the settings of a scheduling app get you there.
            </motion.p>
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.2 }}>
              <SeoCTA label="Set up my diary →" position="hero" />
            </motion.div>
            <p className="mt-4 text-sm text-gray-400">{TRIAL_DAYS}-day free trial · No card needed to start</p>
          </div>
        </section>

        {/* ── Main content ── */}
        <section className="py-10 px-4">
          <div className="max-w-3xl mx-auto space-y-14">

            <ShortAnswer>
              A nail tech scheduling app holds your working hours and appointments in one place and lets clients choose a free time themselves from a link. In Nelsy you set your opening hours, the duration of each service, a buffer after appointments and a minimum notice, and the page only offers times that fit those rules. It is built for one nail tech with one diary: there are no staff calendars.
            </ShortAnswer>

            <TableOfContents items={TOC_ITEMS} />

            <div id="the-day" className="scroll-mt-20">
              <motion.div {...fadeUp()}>
                <h2 className={H2}>What a scheduling app changes in your day</h2>
                <p className={P}>
                  Picture a Wednesday. You are halfway through an infill, gloves on, and your phone lights up three times. One person wants Friday at 4. One asks if you could "squeeze her in" tomorrow. One wants to move her Saturday. You cannot answer any of them for forty minutes, and by then Friday at 4 has been promised twice in your head.
                </p>
                <p className={P}>
                  A scheduling app takes that conversation off your hands. You describe your working week once. Each client then opens your link, sees the times that are truly free for the service she wants, and takes one. You find the booking in your diary when you take your gloves off.
                </p>
                <p className="text-gray-600 leading-relaxed">
                  The quality of that diary depends on a handful of settings. Get them right and the app says no for you, politely, at the moments you would have said yes and regretted it.
                </p>
              </motion.div>
            </div>

            <div id="settings" className="scroll-mt-20">
              <motion.div {...fadeUp()}>
                <h2 className={H2}>The five settings that shape your diary</h2>
                <p className="text-gray-500 text-sm mb-5">The examples in the last column are illustrations. Your own values depend on how you work.</p>
                <div className="overflow-x-auto -mx-4 sm:mx-0">
                  <div className="min-w-[560px] sm:min-w-0 px-4 sm:px-0">
                    <div className="rounded-2xl overflow-hidden border border-gray-200 shadow-sm">
                      <table className="w-full border-collapse text-left">
                        <caption className="sr-only">Scheduling settings for a nail tech: what each one controls, with an example</caption>
                        <thead>
                          <tr className="bg-gray-50 border-b border-gray-200">
                            {['Setting', 'What it controls', 'Example'].map((h) => (
                              <th key={h} scope="col" className="px-3 py-3 text-xs font-bold text-gray-500 uppercase tracking-wide">{h}</th>
                            ))}
                          </tr>
                        </thead>
                        <tbody>
                          {SETTINGS.map((s, i) => (
                            <tr key={s.name} className={`border-b border-gray-100 last:border-0 align-top ${i % 2 === 0 ? 'bg-white' : 'bg-gray-50/30'}`}>
                              <th scope="row" className="px-3 py-3.5 text-sm font-semibold text-gray-900">{s.name}</th>
                              <td className="px-3 py-3.5 text-xs sm:text-sm text-gray-600">{s.controls}</td>
                              <td className="px-3 py-3.5 text-xs sm:text-sm text-gray-600">{s.example}</td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  </div>
                </div>
              </motion.div>
            </div>

            <div id="opening-hours" className="scroll-mt-20">
              <motion.div {...fadeUp()}>
                <h2 className={H2}>Opening hours</h2>
                <p className={P}>
                  Your opening hours are the outer walls of your diary. Clients can only book inside them. That sounds obvious, but it is where most over-full weeks begin: when you answer messages yourself, "I close at 6" quietly becomes "I can do 6:30 for you".
                </p>
                <p className={P}>
                  Set the hours you actually want to work, not the hours you could survive. If you want Sundays and Mondays off, do not open them. If you have the school run on Wednesdays, close earlier that day. The app applies the same answer to everyone, which is easier than saying no to a client you like.
                </p>
                <p className="text-gray-600 leading-relaxed">
                  Remember that the last slot offered depends on the length of the service. A two-hour set cannot start one hour before you close, so the app will not offer it there. A short repair still can.
                </p>
              </motion.div>
            </div>

            <div id="buffer" className="scroll-mt-20">
              <motion.div {...fadeUp()}>
                <h2 className={H2}>Buffer time between clients</h2>
                <p className={P}>
                  Back-to-back bookings look efficient on a screen. In the room they mean dust still on the desk when the next client sits down, tools not yet disinfected, and you running ten minutes late by 11:00 and forty by 16:00.
                </p>
                <p className={P}>
                  A buffer is a gap the app keeps free after every appointment. With a 15-minute buffer, an appointment that ends at 11:00 is followed by a next possible start at 11:15. You do not have to remember to leave the gap. It is simply never offered.
                </p>
                <div className="rounded-2xl border border-gray-200 bg-gray-50 p-5">
                  <p className="text-sm font-bold text-gray-900 mb-2">What a buffer is for</p>
                  <ul className="space-y-1.5 text-sm text-gray-600 leading-relaxed list-disc pl-5">
                    <li>Wiping down the desk and lamp, changing the towel</li>
                    <li>Cleaning and disinfecting tools</li>
                    <li>A removal that took longer than planned</li>
                    <li>Taking the photo of the finished set for your feed</li>
                    <li>Water, a stretch, a look at your next client's notes</li>
                  </ul>
                </div>
              </motion.div>
            </div>

            <div id="minimum-notice" className="scroll-mt-20">
              <motion.div {...fadeUp()}>
                <h2 className={H2}>Minimum notice</h2>
                <p className={P}>
                  Online booking is open day and night, which is the point. The risk is the booking that arrives too late to be useful: someone books 14:00 at 13:40 while you have popped out, sure that the afternoon was free.
                </p>
                <p className={P}>
                  Minimum notice closes that door. You decide how far ahead a booking must be made. A notice of a few hours still lets you fill a gap on the same day. A notice of a full day means that when you go to bed, tomorrow is fixed and you can plan around it.
                </p>
                <p className="text-gray-600 leading-relaxed">
                  If you work from home, or travel to a rented desk, lean towards a longer notice. If you are in your studio all day anyway and like last-minute bookings, keep it short.
                </p>
              </motion.div>
            </div>

            <div id="manual-bookings" className="scroll-mt-20">
              <motion.div {...fadeUp()}>
                <h2 className={H2}>Bookings taken by message</h2>
                <p className={P}>
                  Not every client will use a link, and you do not have to force them. Your aunt will keep texting you. The regular in your chair will say "same again in three weeks?" while her top coat cures.
                </p>
                <p className={P}>
                  In Nelsy you add those bookings yourself. The appointment goes into the same diary as the online ones, and the time disappears from your booking page. That is what prevents the classic double booking: a slot promised by message on Monday and booked online by someone else on Tuesday.
                </p>
                <p className="text-gray-600 leading-relaxed">
                  One habit makes this work: add the booking the moment you agree to it, before you put your phone down. A diary is only reliable if everything is in it.
                </p>
              </motion.div>
            </div>

            <div id="time-zones" className="scroll-mt-20">
              <motion.div {...fadeUp()}>
                <h2 className={H2}>Time zones</h2>
                <p className={P}>
                  Time zones rarely matter to a nail tech until the day they do. A generic calendar tool set to the wrong zone will happily offer your 10:00 as 09:00 or 11:00, and a client arrives while you are still setting up, or after you have given up on her.
                </p>
                <p className="text-gray-600 leading-relaxed">
                  On Nelsy your opening hours follow your own time zone, the one where your studio is. If you open at 10:00, the first slot is 10:00 on your studio clock. It is one setting to check once, especially if you live near a border, have clients who book while travelling, or move your business to another city.
                </p>
              </motion.div>
            </div>

            <div id="changes" className="scroll-mt-20">
              <motion.div {...fadeUp()}>
                <h2 className={H2}>When a client needs to move or cancel</h2>
                <p className={P}>
                  Plans change, and a change handled early is a slot you can still fill. Each client receives an email confirmation with a link. From that link she can reschedule or cancel on her own, inside the rules you have set: your cancellation window, your minimum notice and your buffer still apply to the new time.
                </p>
                <p className="text-gray-600 leading-relaxed">
                  She also receives an email reminder 24 hours before the appointment. There are no SMS reminders on Nelsy. If your clients are the kind who forget, a deposit does more than any reminder: see{' '}
                  <Link to="/nail-tech-deposits" className="underline underline-offset-2 font-medium" style={{ color: PINK }}>how nail techs take deposits</Link>.
                </p>
              </motion.div>
            </div>

            <div id="fit" className="scroll-mt-20">
              <motion.div {...fadeUp()}>
                <h2 className={H2}>Is Nelsy the right scheduling app for you?</h2>
                <div className="grid sm:grid-cols-2 gap-4">
                  <div className="bg-gray-50 rounded-xl p-5 border border-gray-200">
                    <p className="text-xs font-bold tracking-widest text-gray-400 uppercase mb-3">A good fit if</p>
                    <ul className="space-y-2 text-sm text-gray-600 leading-relaxed">
                      <li>You work alone and keep one diary</li>
                      <li>Clients find you through Instagram, TikTok or word of mouth</li>
                      <li>You want a booking page that looks like your brand</li>
                      <li>You want a flat price: {MONTHLY} a month, or {YEARLY} a month billed yearly</li>
                    </ul>
                  </div>
                  <div className="bg-gray-50 rounded-xl p-5 border border-gray-200">
                    <p className="text-xs font-bold tracking-widest text-gray-400 uppercase mb-3">Look elsewhere if</p>
                    <ul className="space-y-2 text-sm text-gray-600 leading-relaxed">
                      <li>You run a team and need a calendar per staff member</li>
                      <li>You rely on SMS reminders</li>
                      <li>You need a marketplace to send you new clients</li>
                    </ul>
                  </div>
                </div>
                <p className="mt-5 text-sm text-gray-500 leading-relaxed">
                  Not sure which type of tool you need? Our{' '}
                  <Link to="/best-booking-app-for-nail-techs" className="underline underline-offset-2 font-medium" style={{ color: PINK }}>comparison of booking apps for nail techs</Link>{' '}
                  covers marketplaces and general calendars too. You can also see{' '}
                  <Link to="/use-cases/nail-techs" className="underline underline-offset-2 font-medium" style={{ color: PINK }}>how nail techs use Nelsy</Link>.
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
              Describe your week once. Let clients do the rest.
            </motion.h2>
            <motion.p {...fadeUp(0.06)} className="text-base sm:text-lg text-white/80 mb-8 max-w-lg mx-auto">
              Opening hours, buffers and minimum notice on a booking page you share from your bio.
            </motion.p>
            <motion.div {...fadeUp(0.12)}>
              <SeoCTA label={`Start your ${TRIAL_DAYS}-day free trial →`} position="footer_cta" variant="primary-dark" />
            </motion.div>
            <motion.p {...fadeUp(0.18)} className="mt-5 text-xs text-white/60">
              No card needed to start · Cancel anytime · Built for nail techs working alone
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
                { to: '/nail-tech-deposits', label: 'Deposits for Nail Techs' },
                { to: '/use-cases/nail-techs', label: 'Nelsy for Nail Techs' },
                { to: '/pricing', label: 'Pricing' },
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
