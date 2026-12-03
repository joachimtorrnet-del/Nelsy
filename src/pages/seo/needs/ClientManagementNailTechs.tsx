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
const ROUTE = '/client-management-for-nail-techs';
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
    q: 'What is a client management app for a nail tech?',
    a: 'It is the place where you keep who your clients are, when they came and what you need to remember about them. For a nail tech that means a searchable client list, a visit history for each person, and private notes for things like allergies, preferred shape and favourite colours. In Nelsy it is part of the booking tool, so the list fills itself as clients book.',
  },
  {
    q: 'Do I have to type my clients in one by one?',
    a: 'No. Every client who books through your page appears in your list automatically with her contact details. When a regular books by message, you add the booking yourself and it counts towards her history in the same way.',
  },
  {
    q: 'Can clients see the notes I write about them?',
    a: 'No. Notes are private to you. Even so, write them as if the client could read them one day: factual, kind and useful. "Prefers quiet appointments" is a good note. A complaint about her is not.',
  },
  {
    q: 'Can I export my client list from Nelsy?',
    a: 'Yes. You can export your clients as a CSV file, which opens in Excel, Google Sheets or Numbers. The file includes name, email, phone, number of visits, no-shows, cancellations, total booked and the dates of the first and last visit.',
  },
  {
    q: 'Should I record allergies in my client notes?',
    a: 'It is sensible to note anything that changes how you work safely, such as a known reaction to a product. Keep it to what the client told you and what you need for the service. Health details are sensitive personal information, and data protection rules vary by country, so check what applies where you work.',
  },
  {
    q: 'Does Nelsy send marketing emails or run a loyalty programme?',
    a: 'No. Nelsy sends appointment emails only: a confirmation at booking and a reminder 24 hours before. It has no SMS, no loyalty programme and no memberships. The client list is there to help you know your clients, not to run campaigns.',
  },
  {
    q: 'Is client management included in the price?',
    a: `Yes. There is one plan, $${PLANS.independent.monthly} a month or $${PLANS.independent.yearly} a month billed yearly, and the client list, visit history, notes and export are part of it. The free trial lasts ${TRIAL_DAYS} days with no card needed to start.`,
  },
];

const JSON_LD = [
  {
    '@context': 'https://schema.org',
    '@type': 'Article',
    headline: 'Nail Tech Client Management App: Notes, History, Export',
    description: 'How a nail tech can keep a client list with visit history and private notes on allergies, shape and colours, and export her contacts whenever she wants.',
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
      { '@type': 'ListItem', position: 2, name: 'Client Management for Nail Techs', item: `https://getnelsy.com${ROUTE}` },
    ],
  },
  {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    mainEntity: FAQ.map((f) => ({ '@type': 'Question', name: f.q, acceptedAnswer: { '@type': 'Answer', text: f.a } })),
  },
];

const TOC_ITEMS = [
  { id: 'scattered', label: 'Where your client knowledge lives today' },
  { id: 'client-list', label: 'A client list that fills itself' },
  { id: 'visit-history', label: 'Visit history: what it tells you' },
  { id: 'private-notes', label: 'Private notes: allergies, shape, colours' },
  { id: 'export', label: 'Exporting your contacts' },
  { id: 'care', label: 'Looking after client information' },
  { id: 'not-included', label: 'What Nelsy does not do' },
  { id: 'faq', label: 'FAQ' },
];

// What a good private note covers. Every example is invented for illustration.
const NOTE_TYPES: { kind: string; example: string; why: string }[] = [
  { kind: 'Allergies and sensitivities', example: 'Reacted to a previous gel brand, use the HEMA-free range. Patch tested in March.', why: 'You pick up the right bottle without asking her to explain again.' },
  { kind: 'Shape and length', example: 'Medium almond. Went coffin once and found it too long for typing.', why: 'You can prep the right tips before she sits down.' },
  { kind: 'Colours and style', example: 'Loves milky pinks and chrome. Never red. Asks for one accent nail.', why: 'You can suggest something she will like instead of starting from zero.' },
  { kind: 'Nail condition', example: 'Left ring finger lifts at the sidewall. Extra prep there.', why: 'The repair you did last time becomes a habit, not a memory test.' },
  { kind: 'Practical details', example: 'Usually ten minutes late on weekdays. Prefers a quiet appointment.', why: 'You plan the day around the real client, not the ideal one.' },
  { kind: 'Per appointment', example: 'Today: Gel-X, shade mix of two nudes, charm on both thumbs.', why: 'When she says "same as last time", you know what that was.' },
];

const EXPORT_COLUMNS = ['Name', 'Email', 'Phone', 'Visits', 'No-shows', 'Cancellations', 'Total booked', 'First visit', 'Last visit'];

export default function ClientManagementNailTechs() {
  useEffect(() => {
    document.dispatchEvent(new Event('render-complete'));
  }, []);

  return (
    <div className="font-sans min-h-screen bg-white antialiased">
      <SEOMeta
        title="Nail Tech Client Management App: Notes, History | Nelsy"
        description="Client management for nail techs: a client list that fills itself, visit history, private notes on allergies, shape and colours, and a contact export you own."
        canonical={ROUTE}
        ogType="article"
        jsonLd={JSON_LD}
      />
      <SiteNav />
      <div style={{ paddingTop: 56 }}>
        <Breadcrumb items={[{ label: 'Home', href: '/' }, { label: 'Client Management for Nail Techs' }]} />

        {/* ── Hero ── */}
        <section style={{ background: 'linear-gradient(135deg, #FFF7FA 0%, #FFFFFF 60%)' }} className="px-4 pt-10 pb-12">
          <div className="max-w-3xl mx-auto">
            <motion.p initial={{ opacity: 0 }} animate={{ opacity: 1 }}
              style={{ fontSize: 11, fontWeight: 700, letterSpacing: '0.14em', color: PINK, marginBottom: 12, textTransform: 'uppercase' }}>
              KNOW YOUR CLIENTS · UPDATED 1 DECEMBER 2026
            </motion.p>
            <motion.h1 initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.45 }}
              style={{ fontSize: 'clamp(1.9rem, 5.5vw, 3rem)', fontWeight: 900, color: '#0D0D0D', lineHeight: 1.08, letterSpacing: '-0.03em', marginBottom: 16 }}>
              A Client Management App for Nail Techs Who Remember Everything (or Want To)
            </motion.h1>
            <motion.p initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.1 }}
              className="text-base sm:text-lg text-gray-500 leading-relaxed mb-7">
              "Same as last time, please." Four words that are easy when you have ten clients and stressful when you have eighty. Good client management is simply being able to answer them: who she is, when she last came, what you did, and what you must not forget.
            </motion.p>
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.2 }}>
              <SeoCTA label="Start my client list →" position="hero" />
            </motion.div>
          </div>
        </section>

        {/* ── Main content ── */}
        <section className="py-10 px-4">
          <div className="max-w-3xl mx-auto space-y-14">

            <ShortAnswer>
              A client management app for nail techs keeps who your clients are, when they came and what you need to remember about them. In Nelsy the client list fills itself as clients book, with a visit history and private notes for each person, and you can export it as a CSV file. It is part of the single plan at ${PLANS.independent.monthly} a month, or ${PLANS.independent.yearly} a month billed yearly.
            </ShortAnswer>

            <TableOfContents items={TOC_ITEMS} />

            <div id="scattered" className="scroll-mt-20">
              <motion.div {...fadeUp()}>
                <h2 className={H2}>Where your client knowledge lives today</h2>
                <p className={P}>
                  Most nail techs already manage clients. They just do it in five places. Phone numbers are in the contacts app under "Becky nails" and "Becky nails 2". The shade she had in October is somewhere in a camera roll of four thousand photos. Her allergy is in a DM thread from the spring. Her habit of cancelling is in your head.
                </p>
                <p className={P}>
                  That works until it does not. The camera roll gets too deep, a phone is lost, or two clients share a first name and you greet one with the other's favourite colour. The information existed. It was simply not attached to the person.
                </p>
                <p className="text-gray-600 leading-relaxed">
                  A client management app does one unglamorous thing: it puts everything about one client on one screen, next to her appointments. Nelsy does this as part of its booking tool, and the sections below go through each piece.
                </p>
              </motion.div>
            </div>

            <div id="client-list" className="scroll-mt-20">
              <motion.div {...fadeUp()}>
                <h2 className={H2}>A client list that fills itself</h2>
                <p className={P}>
                  The reason paper client cards get abandoned is the data entry. So the first rule of a usable system is that you should almost never type a client in.
                </p>
                <p className={P}>
                  In Nelsy, every person who books through your page lands in your client list on her own, with the contact details she entered. The regular who still books by text is covered too: you add her booking yourself and she joins the same list, with the visit counted.
                </p>
                <div className="grid sm:grid-cols-3 gap-4">
                  {[
                    { t: 'Search', d: 'Find someone by name, email or phone number while she is still saying hello.' },
                    { t: 'Sort', d: 'Order the list by most recent visit, number of visits, total booked or name.' },
                    { t: 'Spot your regulars', d: 'Clients who have come back are marked, so loyalty is visible at a glance.' },
                  ].map((c) => (
                    <div key={c.t} className="bg-gray-50 rounded-xl p-5 border border-gray-200">
                      <p className="font-bold text-gray-900 text-sm mb-1.5">{c.t}</p>
                      <p className="text-sm text-gray-500 leading-relaxed">{c.d}</p>
                    </div>
                  ))}
                </div>
              </motion.div>
            </div>

            <div id="visit-history" className="scroll-mt-20">
              <motion.div {...fadeUp()}>
                <h2 className={H2}>Visit history: what it tells you</h2>
                <p className={P}>
                  Open a client and you see her appointments: past visits, the next one if she has booked, and how much she has booked with you in total. On its own that is a record. Read with a nail tech's eye, it answers practical questions.
                </p>
                <ul className="space-y-3 mb-5">
                  {[
                    { t: 'Is her infill overdue?', d: 'If she normally returns every three weeks and her last visit was five weeks ago, she may have lifting, or she may have drifted. Either way, a friendly message is worth sending.' },
                    { t: 'Who has gone quiet?', d: 'Sort by most recent visit and scroll to the bottom. Those are the people a "January diary is open" note is for.' },
                    { t: 'Who deserves a thank you?', d: 'Sort by number of visits. The names at the top are the ones holding up your business. A thank-you goes a long way.' },
                    { t: 'Is there a pattern of late changes?', d: 'Cancellations and no-shows are counted per client. A one-off is life. A pattern is a reason to ask for full payment at booking next time.' },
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
                <p className="text-gray-600 leading-relaxed">
                  On that last point, a history is evidence, and evidence makes rules easier to apply fairly. Our guide to{' '}
                  <Link to="/nail-tech-deposits" className={LINK}>nail tech deposits</Link> explains how to set a payment rule for each service.
                </p>
              </motion.div>
            </div>

            <div id="private-notes" className="scroll-mt-20">
              <motion.div {...fadeUp()}>
                <h2 className="text-xl sm:text-2xl font-bold text-gray-900 mb-2">Private notes: allergies, shape, colours</h2>
                <p className="text-gray-500 text-sm mb-5">
                  Nelsy keeps one lasting note per client and a note per appointment. Only you can see them. The table shows what is worth writing; every example is invented.
                </p>
                <div className="overflow-x-auto -mx-4 sm:mx-0">
                  <div className="min-w-[560px] sm:min-w-0 px-4 sm:px-0">
                    <div className="rounded-2xl overflow-hidden border border-gray-200 shadow-sm">
                      <table className="w-full border-collapse text-left">
                        <caption className="sr-only">Types of private client note a nail tech can keep, with an example and the reason each is useful</caption>
                        <thead>
                          <tr className="bg-gray-50 border-b border-gray-200">
                            <th scope="col" className="w-1/4 px-4 py-3 text-xs font-bold text-gray-500 uppercase tracking-wide">What to note</th>
                            <th scope="col" className="px-3 py-3 text-xs font-bold uppercase tracking-wide" style={{ color: PINK }}>Example note</th>
                            <th scope="col" className="px-3 py-3 text-xs font-bold text-gray-500 uppercase tracking-wide">Why it helps</th>
                          </tr>
                        </thead>
                        <tbody>
                          {NOTE_TYPES.map((n, i) => (
                            <tr key={n.kind} className={`border-b border-gray-100 last:border-0 align-top ${i % 2 === 0 ? 'bg-white' : 'bg-gray-50/30'}`}>
                              <th scope="row" className="px-4 py-3.5 text-xs sm:text-sm text-gray-900 font-semibold leading-snug">{n.kind}</th>
                              <td className="px-3 py-3.5 text-xs sm:text-sm text-gray-700 italic">{n.example}</td>
                              <td className="px-3 py-3.5 text-xs sm:text-sm text-gray-600">{n.why}</td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  </div>
                </div>
                <p className="text-gray-600 leading-relaxed mt-5">
                  The habit matters more than the tool. Take thirty seconds after each appointment, while the lamp is still warm, and write down the shades and anything unusual. Three weeks later you will read it in five seconds and look like you have a perfect memory.
                </p>
              </motion.div>
            </div>

            <div id="export" className="scroll-mt-20">
              <motion.div {...fadeUp()}>
                <h2 className={H2}>Exporting your contacts</h2>
                <p className={P}>
                  Your client list is the most valuable thing your business owns. More than the lamp, more than the chair. It should never be locked inside one company's software, ours included.
                </p>
                <p className={P}>
                  In Nelsy you can export your clients as a CSV file at any time. A CSV is a plain spreadsheet file that opens in Excel, Google Sheets or Numbers. The export contains these columns:
                </p>
                <div className="flex flex-wrap gap-2 mb-5">
                  {EXPORT_COLUMNS.map((c) => (
                    <span key={c} className="rounded-full border border-gray-200 bg-gray-50 px-3 py-1 text-xs font-medium text-gray-700">{c}</span>
                  ))}
                </div>
                <p className={P}>
                  Three good reasons to use it. First, as a backup you keep yourself. Second, if you ever move to different software, for instance because you hire staff and need salon tools, your contacts come with you. Third, for your own bookkeeping at the end of the year.
                </p>
                <p className="text-gray-600 leading-relaxed">
                  One caution. Having someone's email because she booked a manicure is not the same as having her permission to send promotions. Rules on marketing messages differ by country, so check yours before you paste the list into a newsletter tool.
                </p>
              </motion.div>
            </div>

            <div id="care" className="scroll-mt-20">
              <motion.div {...fadeUp()}>
                <h2 className={H2}>Looking after client information</h2>
                <p className={P}>
                  Clients tell their nail tech a great deal over two hours at the desk. Not all of it belongs in a note. A simple test: would this help me give her a better or safer service next time? An allergy passes. So does "bites her nails when stressed, be gentle on the cuticles". Her divorce does not.
                </p>
                <p className="text-gray-600 leading-relaxed">
                  Keep notes factual, lock your phone, and do not share a client's details with anyone else. If a client asks what you hold about her or asks you to remove it, take the request seriously. Privacy law differs between countries, and this page is practical guidance, not legal advice.
                </p>
              </motion.div>
            </div>

            <div id="not-included" className="scroll-mt-20">
              <motion.div {...fadeUp()}>
                <h2 className={H2}>What Nelsy does not do</h2>
                <p className={P}>
                  "Client management" can mean a lot in software. To set expectations, here is what you will not find in Nelsy.
                </p>
                <ul className="space-y-2.5 mb-5">
                  {[
                    'No marketing campaigns. Nelsy emails clients about their appointments only.',
                    'No SMS. Confirmations and the 24-hour reminder are emails.',
                    'No loyalty points, memberships or gift cards.',
                    'No staff accounts. The client list belongs to one nail tech, working alone.',
                  ].map((t) => (
                    <li key={t} className="flex items-start gap-2.5 text-sm text-gray-600 leading-relaxed">
                      <span className="flex-shrink-0 text-gray-400 mt-0.5">→</span>
                      {t}
                    </li>
                  ))}
                </ul>
                <p className="text-gray-600 leading-relaxed">
                  If you need those, a larger system will suit you better, and our{' '}
                  <Link to="/best-booking-app-for-nail-techs" className={LINK}>comparison of booking apps for nail techs</Link> is a fair place to start. If what you want is to know your clients and never lose their details, see how Nelsy works for{' '}
                  <Link to="/use-cases/nail-techs" className={LINK}>independent nail techs</Link> or check the{' '}
                  <Link to="/pricing" className={LINK}>pricing</Link>.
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
              Every client, on one screen.
            </motion.h2>
            <motion.p {...fadeUp(0.06)} className="text-base sm:text-lg text-white/80 mb-8 max-w-lg mx-auto">
              Take bookings through your page and your client list, visit history and notes build up as you work.
            </motion.p>
            <motion.div {...fadeUp(0.12)}>
              <SeoCTA label={`Start your ${TRIAL_DAYS}-day free trial →`} position="footer_cta" variant="primary-dark" />
            </motion.div>
            <motion.p {...fadeUp(0.18)} className="mt-5 text-xs text-white/60">
              No card needed to start · Cancel anytime · Export your clients whenever you like
            </motion.p>
          </div>
        </section>

        {/* ── Related ── */}
        <section className="py-10 px-4 bg-white border-t border-gray-100">
          <div className="max-w-3xl mx-auto">
            <p className="text-xs font-bold tracking-widest text-gray-400 uppercase mb-4">EXPLORE NELSY</p>
            <div className="flex flex-wrap gap-3">
              {[
                { to: '/use-cases/nail-techs', label: 'Nelsy for Nail Techs' },
                { to: '/nail-tech-deposits', label: 'How to Collect Deposits' },
                { to: '/best-booking-app-for-nail-techs', label: 'Best Booking Apps for Nail Techs' },
                { to: '/pricing', label: 'Pricing' },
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
