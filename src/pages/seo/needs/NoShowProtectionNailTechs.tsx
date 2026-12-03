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
import { TRIAL_DAYS } from '@/lib/plans';

const PINK = '#F52B8C';
const ROUTE = '/no-show-protection-for-nail-techs';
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
    q: 'What is no-show protection for a nail tech?',
    a: 'It is a set of rules that work together, not one feature. A deposit gives the client a reason to turn up. A cancellation window tells her how late she can change her mind. A minimum notice rule blocks impulsive last-minute bookings. A reminder catches the clients who simply forgot. A written policy makes all of it fair, because she agreed to it before booking.',
  },
  {
    q: 'What is a reasonable cancellation window for nail appointments?',
    a: 'Many nail techs choose 24 or 48 hours, but the right answer is the time you realistically need to refill the slot. If a post on your story usually fills a gap within a day, 24 hours works. If your long sets are booked weeks ahead and hard to replace, 48 hours is easier to defend.',
  },
  {
    q: 'Should I charge regular clients a deposit too?',
    a: 'That is your decision, and both answers are defensible. Some nail techs apply one rule to everyone because it avoids awkward exceptions. Others set a deposit only on long services. On Nelsy the payment rule is set per service, so you can protect a full set with a deposit and leave a quick removal as pay on arrival.',
  },
  {
    q: 'What should I do when a client cancels the morning of her appointment?',
    a: 'Reply calmly, restate the policy she accepted, and offer the next step: "I am sorry you cannot make it. As this is inside my 24-hour window the deposit is not refundable, but I would love to rebook you." Then post the free slot on your story straight away. Decide in advance which situations you will make an exception for, so you are not deciding under pressure.',
  },
  {
    q: 'Does Nelsy send text message reminders to prevent no-shows?',
    a: 'No. Nelsy sends an email confirmation when the client books and an email reminder 24 hours before the appointment. It does not send SMS. If a client is known for missing emails, send her a personal message yourself the day before.',
  },
  {
    q: 'Can I keep a deposit if a client does not show up?',
    a: 'In general a deposit can be kept when the client was clearly told the conditions before she paid, but consumer rules differ from country to country. Write the policy in plain words, show it before booking, and check your local rules if you are unsure. This page is practical guidance, not legal advice.',
  },
];

const JSON_LD = [
  {
    '@context': 'https://schema.org',
    '@type': 'Article',
    headline: 'No-Show Protection for Nail Techs: The Full System',
    description: 'How deposits, a cancellation window, minimum notice, reminders and a clear written policy combine to protect a nail tech from no-shows and late cancellations.',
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
      { '@type': 'ListItem', position: 2, name: 'No-Show Protection for Nail Techs', item: `https://getnelsy.com${ROUTE}` },
    ],
  },
  {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    mainEntity: FAQ.map((f) => ({ '@type': 'Question', name: f.q, acceptedAnswer: { '@type': 'Answer', text: f.a } })),
  },
];

const TOC_ITEMS = [
  { id: 'three-no-shows', label: 'The three kinds of no-show' },
  { id: 'layers', label: 'Five layers of protection at a glance' },
  { id: 'deposit', label: 'Layer 1: a deposit' },
  { id: 'cancellation-window', label: 'Layer 2: a cancellation window' },
  { id: 'minimum-notice', label: 'Layer 3: minimum notice' },
  { id: 'reminders', label: 'Layer 4: reminders' },
  { id: 'policy-wording', label: 'Layer 5: how to word your policy' },
  { id: 'morning-of', label: 'The morning-of cancellation' },
  { id: 'faq', label: 'FAQ' },
];

const LAYERS: { layer: string; stops: string; misses: string }[] = [
  { layer: 'Deposit', stops: 'Bookings made without real intent', misses: 'A committed client who forgets the date' },
  { layer: 'Cancellation window', stops: 'Cancellations too late for you to refill the slot', misses: 'A client who never reads the rules' },
  { layer: 'Minimum notice', stops: 'Impulse bookings for the same day', misses: 'Anything booked well ahead' },
  { layer: 'Reminder', stops: 'Honest forgetting', misses: 'A client who has decided not to come' },
  { layer: 'Written policy', stops: 'Arguments about what was agreed', misses: 'Nothing on its own: it supports the other four' },
];

// Example wordings only. Adapt the amounts and hours to your own business and local rules.
const WORDINGS: { label: string; text: string }[] = [
  {
    label: 'Short version, for a bio highlight or a pinned post',
    text: 'Deposit required to book. 24 hours notice to cancel or move your appointment. Late cancellations and no-shows lose the deposit.',
  },
  {
    label: 'Full version, for your booking page',
    text: 'A deposit of $15 secures your appointment and comes off your total on the day. You can reschedule or cancel free of charge up to 24 hours before, using the link in your confirmation email. Inside 24 hours, or if you do not attend, the deposit is kept because I cannot offer the time to someone else. If you are more than 15 minutes late I may need to simplify your set or rebook you.',
  },
  {
    label: 'Kind but firm reply to a late cancellation',
    text: 'Thank you for letting me know, and I hope everything is okay. Because this is inside my 24-hour window, the deposit stays with the original appointment. I would be glad to find you a new time: here is my booking link.',
  },
];

export default function NoShowProtectionNailTechs() {
  useEffect(() => {
    document.dispatchEvent(new Event('render-complete'));
  }, []);

  return (
    <div className="font-sans min-h-screen bg-white antialiased">
      <SEOMeta
        title="No-Show Protection for Nail Techs: The Full System | Nelsy"
        description="No-show protection for nail techs: how deposits, a cancellation window, minimum notice, reminders and a clearly worded policy work together to protect your day."
        canonical={ROUTE}
        ogType="article"
        jsonLd={JSON_LD}
      />
      <SiteNav />
      <div style={{ paddingTop: 56 }}>
        <Breadcrumb items={[{ label: 'Home', href: '/' }, { label: 'No-Show Protection for Nail Techs' }]} />

        {/* ── Hero ── */}
        <section style={{ background: 'linear-gradient(135deg, #FFF7FA 0%, #FFFFFF 60%)' }} className="px-4 pt-10 pb-12">
          <div className="max-w-3xl mx-auto">
            <motion.p initial={{ opacity: 0 }} animate={{ opacity: 1 }}
              style={{ fontSize: 11, fontWeight: 700, letterSpacing: '0.14em', color: PINK, marginBottom: 12, textTransform: 'uppercase' }}>
              PROTECT YOUR DAY · UPDATED 1 DECEMBER 2026
            </motion.p>
            <motion.h1 initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.45 }}
              style={{ fontSize: 'clamp(1.9rem, 5.5vw, 3rem)', fontWeight: 900, color: '#0D0D0D', lineHeight: 1.08, letterSpacing: '-0.03em', marginBottom: 16 }}>
              No-Show Protection for Nail Techs: Build the Whole System, Not Just a Deposit
            </motion.h1>
            <motion.p initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.1 }}
              className="text-base sm:text-lg text-gray-500 leading-relaxed mb-7">
              You set the desk, laid out the tips, and the 10am Gel-X never came. One rule alone will not fix that, because clients miss appointments for different reasons. Real protection is five small layers, each covering what the others miss. Here is how to build them.
            </motion.p>
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.2 }}>
              <SeoCTA label="Set my booking rules →" position="hero" />
            </motion.div>
          </div>
        </section>

        {/* ── Main content ── */}
        <section className="py-10 px-4">
          <div className="max-w-3xl mx-auto space-y-14">

            <ShortAnswer>
              No-show protection for a nail tech is a set of rules that work together: a deposit, a cancellation window, a minimum notice rule, a reminder and a written policy. Nelsy covers the first four: you choose pay on arrival, a deposit or full payment for each service, set your cancellation window and minimum notice, and each client gets an email reminder 24 hours before, with no SMS.
            </ShortAnswer>

            <TableOfContents items={TOC_ITEMS} />

            <div id="three-no-shows" className="scroll-mt-20">
              <motion.div {...fadeUp()}>
                <h2 className={H2}>The three kinds of no-show</h2>
                <p className={P}>
                  Before choosing rules, it helps to name what you are protecting yourself from. Nail techs usually meet three different people behind the same empty chair.
                </p>
                <div className="grid sm:grid-cols-3 gap-4">
                  {[
                    { t: 'The one who forgot', d: 'She booked three weeks ago, fully meant to come, and the date slipped. She is mortified when you message her.' },
                    { t: 'The one who changed her mind', d: 'Something came up, or money is tight this week. She tells you at 8am, or she does not tell you at all.' },
                    { t: 'The one who was never serious', d: 'She asked for a slot on impulse after seeing a reel. Booking cost her nothing, so skipping it costs her nothing either.' },
                  ].map((c) => (
                    <div key={c.t} className="bg-gray-50 rounded-xl p-5 border border-gray-200">
                      <p className="font-bold text-gray-900 text-sm mb-1.5">{c.t}</p>
                      <p className="text-sm text-gray-500 leading-relaxed">{c.d}</p>
                    </div>
                  ))}
                </div>
                <p className="text-gray-600 leading-relaxed mt-5">
                  A reminder helps the first. A cancellation window shapes the behaviour of the second. A deposit filters out the third. That is why a single measure always leaves a gap.
                </p>
              </motion.div>
            </div>

            <div id="layers" className="scroll-mt-20">
              <motion.div {...fadeUp()}>
                <h2 className="text-xl sm:text-2xl font-bold text-gray-900 mb-2">Five layers of protection at a glance</h2>
                <p className="text-gray-500 text-sm mb-5">What each layer catches, and what slips past it.</p>
                <div className="overflow-x-auto -mx-4 sm:mx-0">
                  <div className="min-w-[520px] sm:min-w-0 px-4 sm:px-0">
                    <div className="rounded-2xl overflow-hidden border border-gray-200 shadow-sm">
                      <table className="w-full border-collapse text-left">
                        <caption className="sr-only">The five layers of no-show protection for a nail tech, what each one stops and what it does not</caption>
                        <thead>
                          <tr className="bg-gray-50 border-b border-gray-200">
                            <th scope="col" className="px-4 py-3 text-xs font-bold text-gray-500 uppercase tracking-wide">Layer</th>
                            <th scope="col" className="px-3 py-3 text-xs font-bold uppercase tracking-wide" style={{ color: PINK }}>What it stops</th>
                            <th scope="col" className="px-3 py-3 text-xs font-bold text-gray-500 uppercase tracking-wide">What it does not stop</th>
                          </tr>
                        </thead>
                        <tbody>
                          {LAYERS.map((row, i) => (
                            <tr key={row.layer} className={`border-b border-gray-100 last:border-0 align-top ${i % 2 === 0 ? 'bg-white' : 'bg-gray-50/30'}`}>
                              <th scope="row" className="px-4 py-3.5 text-sm font-semibold text-gray-900">{row.layer}</th>
                              <td className="px-3 py-3.5 text-xs sm:text-sm text-gray-600">{row.stops}</td>
                              <td className="px-3 py-3.5 text-xs sm:text-sm text-gray-600">{row.misses}</td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  </div>
                </div>
              </motion.div>
            </div>

            <div id="deposit" className="scroll-mt-20">
              <motion.div {...fadeUp()}>
                <h2 className={H2}>Layer 1: a deposit</h2>
                <p className={P}>
                  A deposit changes the booking from a wish into a commitment. The client who was never serious rarely gets as far as entering her card, and that is the point: you would rather lose her at the booking stage than at 10am on Saturday.
                </p>
                <p className={P}>
                  The practical choice is where to apply it. Long services deserve the most protection, because an empty two-hour slot hurts more than an empty half hour. On Nelsy you choose the payment rule for each service: pay on arrival, a deposit, or full payment at booking. Payments go through Stripe, directly to you.
                </p>
                <p className="text-gray-600 leading-relaxed">
                  We will not repeat the detail here. How much to ask, and how to introduce a deposit to existing clients, is covered in our dedicated guide to{' '}
                  <Link to="/nail-tech-deposits" className={LINK}>nail tech deposits</Link>. Read on for the four layers that page does not cover.
                </p>
              </motion.div>
            </div>

            <div id="cancellation-window" className="scroll-mt-20">
              <motion.div {...fadeUp()}>
                <h2 className={H2}>Layer 2: a cancellation window</h2>
                <p className={P}>
                  A deposit without a cancellation window is unfinished. The client has paid, but nobody has said when she can still change her plans without losing that money. The window answers the question.
                </p>
                <p className={P}>
                  Choose it by asking how long you need to resell a slot. Think about the last time someone cancelled: how quickly did a story saying "Thursday 2pm just opened" find a taker? If the answer was a few hours, a 24-hour window is generous to you. If it took two days, set 48.
                </p>
                <p className="text-gray-600 leading-relaxed">
                  The window should also work in the client's favour, and that matters for goodwill. In Nelsy, the confirmation email carries a link to reschedule or cancel. Outside the window she can use it on her own, at any hour, and the slot returns to your page. An easy early cancellation is far better for you than a silent no-show, so make the honest route the effortless one.
                </p>
              </motion.div>
            </div>

            <div id="minimum-notice" className="scroll-mt-20">
              <motion.div {...fadeUp()}>
                <h2 className={H2}>Layer 3: minimum notice</h2>
                <p className={P}>
                  Minimum notice is the mirror image of the cancellation window. It controls how late a booking can be <em>made</em>. It matters for no-shows because the most impulsive bookings are also the most fragile: the client who books at 11pm for 9am the next morning is the one most likely to sleep through it.
                </p>
                <p className="text-gray-600 leading-relaxed">
                  It also closes a loophole. If your cancellation window is 24 hours but someone can book three hours ahead, that booking is inside the window from the first second, and the client may not realise she can no longer cancel freely. Setting the minimum notice in line with the window keeps the rules coherent. If you like filling same-day gaps, keep the notice short on purpose and accept that trade.
                </p>
              </motion.div>
            </div>

            <div id="reminders" className="scroll-mt-20">
              <motion.div {...fadeUp()}>
                <h2 className={H2}>Layer 4: reminders</h2>
                <p className={P}>
                  The client who forgot is the easiest no-show to prevent and the most frustrating to lose, because she wanted to come. A reminder the day before solves it, and it has a second effect: it prompts the client who cannot make it to say so while you still have time to react.
                </p>
                <p className="text-gray-600 leading-relaxed">
                  Nelsy sends an email reminder 24 hours before each appointment, automatically. It does not send SMS. For a new client booked into a long set, many nail techs add a short personal message of their own the evening before, something like "See you tomorrow at 10, come with bare nails if you can". It doubles as a reminder and as preparation advice.
                </p>
              </motion.div>
            </div>

            <div id="policy-wording" className="scroll-mt-20">
              <motion.div {...fadeUp()}>
                <h2 className={H2}>Layer 5: how to word your policy</h2>
                <p className={P}>
                  Rules only protect you if the client met them before she booked. A good policy is short, written in the first person, and explains the reason once. "I cannot offer the time to someone else" lands better than a paragraph of capital letters. Avoid threats, and avoid vague words like "may be charged": say what happens.
                </p>
                <p className={P}>
                  Put it where she will see it before she commits: on your booking page, in a highlight, and in a pinned post. Below are three example wordings. The amounts and hours are placeholders, so replace them with your own.
                </p>
                <div className="space-y-4">
                  {WORDINGS.map((w) => (
                    <div key={w.label} className="rounded-xl border border-gray-200 bg-gray-50 p-5">
                      <p className="text-xs font-bold tracking-widest text-gray-400 uppercase mb-2">Example · {w.label}</p>
                      <blockquote className="text-sm text-gray-700 leading-relaxed border-l-2 pl-4" style={{ borderColor: PINK }}>
                        {w.text}
                      </blockquote>
                    </div>
                  ))}
                </div>
              </motion.div>
            </div>

            <div id="morning-of" className="scroll-mt-20">
              <motion.div {...fadeUp()}>
                <h2 className={H2}>The morning-of cancellation: what to do in the moment</h2>
                <p className={P}>
                  It is 7:40am and a message arrives: "So sorry, can't make it today." Having a system means you already know your answer, which takes the emotion out of it.
                </p>
                <ol className="space-y-3 mb-5">
                  {[
                    'Reply with the wording you prepared. Polite, short, and it names the policy.',
                    'Post the free slot on your story immediately, with your booking link. A last-minute opening is attractive to clients who could not find a time.',
                    'Add a private note on the client so you remember what happened next time she books.',
                    'Decide on exceptions by rule, not by mood. Many nail techs waive the policy once for a loyal regular, or for a genuine emergency, and say so: "I will move the deposit to your next appointment this once."',
                  ].map((t, i) => (
                    <li key={t} className="flex items-start gap-3 text-sm text-gray-600 leading-relaxed">
                      <span className="flex-shrink-0 w-6 h-6 rounded-full text-white text-xs font-bold flex items-center justify-center" style={{ backgroundColor: PINK }}>{i + 1}</span>
                      {t}
                    </li>
                  ))}
                </ol>
                <p className="text-gray-600 leading-relaxed">
                  Over time your client list tells you who needs a firmer hand. If one name keeps cancelling late, that is a good reason to require full payment in advance for her next long appointment. Our page for{' '}
                  <Link to="/use-cases/nail-techs" className={LINK}>independent nail techs</Link> shows how the pieces fit together in Nelsy, and the{' '}
                  <Link to="/tools" className={LINK}>free tools</Link> include calculators for deposits and for what an empty slot costs you.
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
              Set the rules once. Stop policing them.
            </motion.h2>
            <motion.p {...fadeUp(0.06)} className="text-base sm:text-lg text-white/80 mb-8 max-w-lg mx-auto">
              Deposits per service, a cancellation window, minimum notice and an email reminder, all on your own booking page.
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
            <p className="text-xs font-bold tracking-widest text-gray-400 uppercase mb-4">RELATED GUIDES</p>
            <div className="flex flex-wrap gap-3">
              {[
                { to: '/nail-tech-deposits', label: 'How to Collect Deposits' },
                { to: '/tools', label: 'Free Tools for Nail Techs' },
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
