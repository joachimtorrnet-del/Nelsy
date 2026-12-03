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
const ROUTE = '/appointment-reminders-for-nail-techs';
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
    q: 'Does Nelsy send appointment reminders automatically?',
    a: 'Yes, by email. Each client receives a confirmation email when she books and a reminder email 24 hours before her appointment. You do not need to press anything. Nelsy does not send SMS or text reminders.',
  },
  {
    q: 'Does Nelsy send SMS reminders?',
    a: 'No. Reminders are sent by email only. If text reminders sent by the software are essential to you, Nelsy is not the right fit today, and it is better to know that before you start. Many nail techs find the email reminder plus an occasional personal text covers their needs.',
  },
  {
    q: 'When is the best time to remind a nail client?',
    a: 'The day before works for most nail appointments. It is close enough that she will not forget again, and early enough that you can still try to fill the slot if she cannot come. Nelsy sends its reminder 24 hours before the appointment time.',
  },
  {
    q: 'Can the client cancel or reschedule from the email?',
    a: 'Yes. Her confirmation email includes a link to reschedule or cancel. It works inside the rules you set: your cancellation window and your minimum notice. Past that point, she needs to contact you directly.',
  },
  {
    q: 'What if a client says she never received the reminder?',
    a: 'Ask her to check her spam or promotions folder and to confirm the email address she booked with. For next time, tell new clients at booking that their confirmation arrives by email. If she is someone who never reads email, make a note on her client record and message her yourself the day before.',
  },
  {
    q: 'Should I text clients from my personal number?',
    a: 'Only clients who gave you their number for that purpose, and only about their appointment. Keep it short and personal. Rules on messaging customers vary by country, so do not use those numbers for promotions without clear consent.',
  },
];

const JSON_LD = [
  {
    '@context': 'https://schema.org',
    '@type': 'Article',
    headline: 'Appointment Reminder App for Nail Techs',
    description: 'What an appointment reminder should do for a nail tech, what Nelsy sends by email 24 hours before, and when it still makes sense to text a client yourself.',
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
      { '@type': 'ListItem', position: 2, name: 'Appointment Reminders for Nail Techs', item: `https://getnelsy.com${ROUTE}` },
    ],
  },
  {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    mainEntity: FAQ.map((f) => ({ '@type': 'Question', name: f.q, acceptedAnswer: { '@type': 'Answer', text: f.a } })),
  },
];

const TOC_ITEMS = [
  { id: 'three-jobs', label: 'The three jobs of a reminder' },
  { id: 'what-nelsy-sends', label: 'What Nelsy sends, and when' },
  { id: 'email-not-sms', label: 'Email, not SMS: the honest picture' },
  { id: 'when-to-text', label: 'When to text a client yourself' },
  { id: 'messages', label: 'Example messages to copy' },
  { id: 'get-emails-read', label: 'Helping your emails get read' },
  { id: 'faq', label: 'FAQ' },
];

const TIMELINE: { when: string; what: string; channel: string; sender: string }[] = [
  { when: 'At booking', what: 'Confirmation with the service, date and time, plus a link to reschedule or cancel', channel: 'Email', sender: 'Nelsy, automatically' },
  { when: '24 hours before', what: 'Reminder of the appointment', channel: 'Email', sender: 'Nelsy, automatically' },
  { when: 'The evening before (optional)', what: 'A personal note with prep advice or directions', channel: 'Text or DM', sender: 'You, if you choose to' },
  { when: 'On the day (optional)', what: 'A heads-up if you are running behind', channel: 'Text or DM', sender: 'You, if needed' },
];

const TEXT_CASES: { title: string; detail: string }[] = [
  {
    title: 'A first-time client booked into a long set',
    detail: 'She has never been to your studio. A two and a half hour sculpted set is a lot of your day to risk on an unread email. A two-line message the evening before is cheap insurance, and it lets you give the door code or parking tip.',
  },
  {
    title: 'A client with a history',
    detail: 'If someone has missed an appointment before, a personal check-in changes the tone. It is harder to ignore a message from a person than an automatic email.',
  },
  {
    title: 'Clients who live in their DMs',
    detail: 'Some people, often your youngest clients, open Instagram all day and their inbox almost never. If she booked after a DM conversation, reply in that same thread.',
  },
  {
    title: 'Anything that changed on your side',
    detail: 'You are ill, the lamp broke, you are running forty minutes late. That is not a reminder, it is news, and it should always come from you directly.',
  },
  {
    title: 'An appointment that needs preparation',
    detail: 'Removal of another salon\'s product, a nail that needs repair first, a design she must send a picture of. Use your message to ask for what you need before she arrives.',
  },
];

// Example wordings only: adapt names, times and details to your studio.
const MESSAGES: { label: string; text: string }[] = [
  { label: 'New client, the evening before', text: 'Hi Sam, looking forward to your Gel-X full set tomorrow at 10. Buzz flat 2 when you arrive. If you can, come with bare nails. See you then!' },
  { label: 'Prep request', text: 'Hi Jo, quick one before Thursday: could you send me a photo of the design you have in mind? It helps me plan the time.' },
  { label: 'You are running late', text: 'Hi Alex, I am running about 15 minutes behind today. So sorry. Your appointment is safe, I just did not want you waiting outside.' },
  { label: 'Told at booking, so the email is expected', text: 'You are booked! Your confirmation is in your email, and you will get a reminder there the day before. Check spam if you cannot see it.' },
];

export default function AppointmentRemindersNailTechs() {
  useEffect(() => {
    document.dispatchEvent(new Event('render-complete'));
  }, []);

  return (
    <div className="font-sans min-h-screen bg-white antialiased">
      <SEOMeta
        title="Appointment Reminder App for Nail Techs | Nelsy"
        description="Appointment reminders for nail techs: Nelsy emails each client 24 hours before, with no SMS. See what is sent, and when texting a client yourself still helps."
        canonical={ROUTE}
        ogType="article"
        jsonLd={JSON_LD}
      />
      <SiteNav />
      <div style={{ paddingTop: 56 }}>
        <Breadcrumb items={[{ label: 'Home', href: '/' }, { label: 'Appointment Reminders for Nail Techs' }]} />

        {/* ── Hero ── */}
        <section style={{ background: 'linear-gradient(135deg, #FFF7FA 0%, #FFFFFF 60%)' }} className="px-4 pt-10 pb-12">
          <div className="max-w-3xl mx-auto">
            <motion.p initial={{ opacity: 0 }} animate={{ opacity: 1 }}
              style={{ fontSize: 11, fontWeight: 700, letterSpacing: '0.14em', color: PINK, marginBottom: 12, textTransform: 'uppercase' }}>
              EMAIL REMINDERS · UPDATED 1 DECEMBER 2026
            </motion.p>
            <motion.h1 initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.45 }}
              style={{ fontSize: 'clamp(1.9rem, 5.5vw, 3rem)', fontWeight: 900, color: '#0D0D0D', lineHeight: 1.08, letterSpacing: '-0.03em', marginBottom: 16 }}>
              An Appointment Reminder App for Nail Techs, Without the Sunday Night Texting
            </motion.h1>
            <motion.p initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.1 }}
              className="text-base sm:text-lg text-gray-500 leading-relaxed mb-7">
              Copying "See you tomorrow at 2!" to six clients every evening is a job nobody pays you for. Nelsy sends each client an email reminder 24 hours before her appointment. It is email only, with no SMS, and this page is upfront about what that covers and where your own message still earns its place.
            </motion.p>
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.2 }}>
              <SeoCTA label="Automate my reminders →" position="hero" />
            </motion.div>
          </div>
        </section>

        {/* ── Main content ── */}
        <section className="py-10 px-4">
          <div className="max-w-3xl mx-auto space-y-14">

            <ShortAnswer>
              An appointment reminder app for nail techs sends each client a message before her appointment, so you do not have to write it by hand. Nelsy sends an email confirmation when the client books and an email reminder 24 hours before the appointment, automatically, on its single plan at ${PLANS.independent.monthly} a month, or ${PLANS.independent.yearly} a month billed yearly. It is email only: Nelsy does not send SMS or text reminders.
            </ShortAnswer>

            <TableOfContents items={TOC_ITEMS} />

            <div id="three-jobs" className="scroll-mt-20">
              <motion.div {...fadeUp()}>
                <h2 className={H2}>The three jobs of a reminder</h2>
                <p className={P}>
                  A reminder looks like one small message, but it does three separate things for a nail tech. Knowing them helps you judge any reminder app, including ours.
                </p>
                <div className="space-y-4">
                  {[
                    { n: '1', t: 'It jogs her memory', d: 'Infills are booked two or three weeks ahead. By the time the day comes, the appointment lives in a screenshot she cannot find. The reminder brings the date and time back to the top of her mind.' },
                    { n: '2', t: 'It gives her a last clean exit', d: 'If she cannot come, the reminder is the moment she realises it. You would much rather hear that a day ahead, with time to offer the slot on your story, than discover it at the door.' },
                    { n: '3', t: 'It removes a chore from your evening', d: 'The reminder that matters most is the one you do not have to remember to send. If it depends on you having energy after a ten-hour day, it will eventually be skipped.' },
                  ].map((j) => (
                    <div key={j.n} className="flex gap-4 items-start">
                      <span className="flex-shrink-0 w-8 h-8 rounded-full text-white font-black text-sm flex items-center justify-center" style={{ backgroundColor: PINK }}>{j.n}</span>
                      <div>
                        <p className="font-semibold text-gray-900 text-sm">{j.t}</p>
                        <p className="text-sm text-gray-500 leading-relaxed mt-0.5">{j.d}</p>
                      </div>
                    </div>
                  ))}
                </div>
              </motion.div>
            </div>

            <div id="what-nelsy-sends" className="scroll-mt-20">
              <motion.div {...fadeUp()}>
                <h2 className="text-xl sm:text-2xl font-bold text-gray-900 mb-2">What Nelsy sends, and when</h2>
                <p className="text-gray-500 text-sm mb-5">
                  The first two rows are automatic. The last two are optional messages from you, shown so you can see the whole picture.
                </p>
                <div className="overflow-x-auto -mx-4 sm:mx-0">
                  <div className="min-w-[560px] sm:min-w-0 px-4 sm:px-0">
                    <div className="rounded-2xl overflow-hidden border border-gray-200 shadow-sm">
                      <table className="w-full border-collapse text-left">
                        <caption className="sr-only">Timeline of the messages a nail client receives around her appointment, by channel and sender</caption>
                        <thead>
                          <tr className="bg-gray-50 border-b border-gray-200">
                            {['When', 'What the client receives', 'Channel', 'Sent by'].map((h) => (
                              <th key={h} scope="col" className="px-3 py-3 text-xs font-bold text-gray-500 uppercase tracking-wide">{h}</th>
                            ))}
                          </tr>
                        </thead>
                        <tbody>
                          {TIMELINE.map((row, i) => (
                            <tr key={row.when} className={`border-b border-gray-100 last:border-0 align-top ${i % 2 === 0 ? 'bg-white' : 'bg-gray-50/30'}`}>
                              <th scope="row" className="px-3 py-3.5 text-sm font-semibold text-gray-900">{row.when}</th>
                              <td className="px-3 py-3.5 text-xs sm:text-sm text-gray-600">{row.what}</td>
                              <td className="px-3 py-3.5 text-xs sm:text-sm text-gray-600">{row.channel}</td>
                              <td className="px-3 py-3.5 text-xs sm:text-sm text-gray-600">{row.sender}</td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  </div>
                </div>
                <p className="text-gray-600 leading-relaxed mt-5">
                  The reschedule and cancel link deserves a mention. It works inside the rules you set, meaning your cancellation window and your minimum notice. A client who sees the reminder and realises she has a clash can sort it out herself if she is still in time. Our guide to{' '}
                  <Link to="/nail-tech-deposits" className={LINK}>deposits</Link> explains how a deposit and a reminder support each other.
                </p>
              </motion.div>
            </div>

            <div id="email-not-sms" className="scroll-mt-20">
              <motion.div {...fadeUp()}>
                <h2 className={H2}>Email, not SMS: the honest picture</h2>
                <p className={P}>
                  Let us be plain, because the words "reminder app" make many people think of text messages. Nelsy does not send SMS. Not as an add-on, not on a higher plan. Reminders go out by email.
                </p>
                <p className={P}>
                  What does that mean in practice? Email has real advantages for an appointment. The client already has a thread from you containing her confirmation, so the reminder lands next to the details and the link to change her booking. It holds more than a text can: the full service name, the time, the way to reschedule. And it costs you nothing per message.
                </p>
                <p className={P}>
                  It also has a weakness, and you know it from your own phone. A text buzzes in a pocket. An email can wait unread until the evening, or slide into a promotions tab. For most clients, most of the time, the day-before email does the job. For some clients and some appointments, it is worth adding a message of your own.
                </p>
                <p className="text-gray-600 leading-relaxed">
                  If automatic text reminders are a firm requirement for you, compare other tools in our{' '}
                  <Link to="/best-booking-app-for-nail-techs" className={LINK}>guide to booking apps for nail techs</Link> and check each provider's site for what they include.
                </p>
              </motion.div>
            </div>

            <div id="when-to-text" className="scroll-mt-20">
              <motion.div {...fadeUp()}>
                <h2 className={H2}>When to text a client yourself</h2>
                <p className={P}>
                  The goal is not to go back to texting everyone. It is to save your personal messages for the handful of cases where they change the outcome. If a client gave a phone number when she booked, it sits with her contact details in your client list.
                </p>
                <div className="space-y-4">
                  {TEXT_CASES.map((c) => (
                    <div key={c.title} className="bg-gray-50 rounded-xl p-5 border border-gray-200">
                      <p className="font-bold text-gray-900 text-sm mb-1.5">{c.title}</p>
                      <p className="text-sm text-gray-500 leading-relaxed">{c.detail}</p>
                    </div>
                  ))}
                </div>
                <p className="text-gray-600 leading-relaxed mt-5">
                  For everyone else, such as the regular who has come every three weeks for two years, let the email do its work and keep your evening.
                </p>
              </motion.div>
            </div>

            <div id="messages" className="scroll-mt-20">
              <motion.div {...fadeUp()}>
                <h2 className={H2}>Example messages to copy</h2>
                <p className={P}>
                  These are sample wordings for the messages you send yourself. The names and details are invented. Keep yours as short as these: a reminder that needs scrolling gets skimmed.
                </p>
                <div className="space-y-4">
                  {MESSAGES.map((m) => (
                    <div key={m.label} className="rounded-xl border border-gray-200 bg-white p-5">
                      <p className="text-xs font-bold tracking-widest text-gray-400 uppercase mb-2">Example · {m.label}</p>
                      <blockquote className="text-sm text-gray-700 leading-relaxed border-l-2 pl-4" style={{ borderColor: PINK }}>
                        {m.text}
                      </blockquote>
                    </div>
                  ))}
                </div>
              </motion.div>
            </div>

            <div id="get-emails-read" className="scroll-mt-20">
              <motion.div {...fadeUp()}>
                <h2 className={H2}>Helping your emails get read</h2>
                <p className={P}>
                  An email reminder works best when the client expects it. A few habits make a clear difference, and none of them need software.
                </p>
                <ul className="space-y-2.5 mb-5">
                  {[
                    'Say it out loud at the end of an appointment when she rebooks: "You will get an email with the details, and a reminder the day before."',
                    'Mention it once in your booking highlight on Instagram, so new clients know where their confirmation goes.',
                    'Ask first-time clients to find the confirmation email straight away. If it landed in spam, moving it to the inbox usually keeps the reminder out of spam too.',
                    'When a client admits she never checks email, write that in her private notes. Next time you will know to message her.',
                  ].map((t) => (
                    <li key={t} className="flex items-start gap-2.5 text-sm text-gray-600 leading-relaxed">
                      <span className="flex-shrink-0 w-2 h-2 rounded-full mt-2" style={{ backgroundColor: PINK }} />
                      {t}
                    </li>
                  ))}
                </ul>
                <p className="text-gray-600 leading-relaxed">
                  Reminders are included in the single Nelsy plan, ${PLANS.independent.monthly} a month or ${PLANS.independent.yearly} a month billed yearly: see{' '}
                  <Link to="/pricing" className={LINK}>pricing</Link>. To watch the booking and confirmation flow from a client's point of view, open the{' '}
                  <Link to="/demo" className={LINK}>demo</Link>.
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
              Get your evenings back.
            </motion.h2>
            <motion.p {...fadeUp(0.06)} className="text-base sm:text-lg text-white/80 mb-8 max-w-lg mx-auto">
              Every booking gets a confirmation email and a reminder email 24 hours before. You only message the clients who need it.
            </motion.p>
            <motion.div {...fadeUp(0.12)}>
              <SeoCTA label={`Start your ${TRIAL_DAYS}-day free trial →`} position="footer_cta" variant="primary-dark" />
            </motion.div>
            <motion.p {...fadeUp(0.18)} className="mt-5 text-xs text-white/60">
              No card needed to start · Cancel anytime · Email reminders, no SMS
            </motion.p>
          </div>
        </section>

        {/* ── Related ── */}
        <section className="py-10 px-4 bg-white border-t border-gray-100">
          <div className="max-w-3xl mx-auto">
            <p className="text-xs font-bold tracking-widest text-gray-400 uppercase mb-4">MORE FOR NAIL TECHS</p>
            <div className="flex flex-wrap gap-3">
              {[
                { to: '/nail-tech-deposits', label: 'How to Collect Deposits' },
                { to: '/use-cases/nail-techs', label: 'Nelsy for Nail Techs' },
                { to: '/tools', label: 'Free Tools' },
                { to: '/best-booking-app-for-nail-techs', label: 'Best Booking Apps for Nail Techs' },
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
