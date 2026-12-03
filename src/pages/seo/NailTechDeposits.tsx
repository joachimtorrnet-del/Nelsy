import { useEffect } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Ghost, Clock3, BriefcaseBusiness } from 'lucide-react';
import SEOMeta from '@/components/SEOMeta';
import Breadcrumb from '@/components/Breadcrumb';
import TableOfContents from '@/components/TableOfContents';
import ShortAnswer from '@/components/seo/ShortAnswer';
import SeoCTA from '@/components/SeoCTA';
import SiteNav from '@/components/layout/SiteNav';
import SiteFooter from '@/components/layout/SiteFooter';
import { TRIAL_DAYS } from '@/lib/plans';

const PINK = '#F52B8C';

const fadeUp = (delay = 0) => ({
  initial: { opacity: 0, y: 16 },
  whileInView: { opacity: 1, y: 0 },
  viewport: { once: true },
  transition: { duration: 0.45, delay },
} as const);

// One list for the page and for the structured data, so the two can never disagree.
const FAQ: { q: string; a: string }[] = [
  {
    q: 'How much deposit should a nail tech ask for?',
    a: 'There is no single correct amount. A simple method is to pick a fixed sum per service that covers what an empty slot costs you: your products and part of the time you blocked. Keep it low for short services and higher for long sets. Start low if unsure, then adjust.',
  },
  {
    q: 'Is a nail deposit refundable?',
    a: 'That is your policy to set, within the rules that apply where you work. One common approach is to keep the deposit on a late cancellation or a no-show, and to move it to the new date when the client reschedules in time. Consumer rules on deposits differ by country and region, so check your local rules before you call a deposit non-refundable.',
  },
  {
    q: 'Does the deposit come off the final price?',
    a: 'Yes, that is what makes it a deposit and not a booking fee. On a Nelsy booking page the client sees the service total, the deposit due today and the amount left to pay at the appointment, so the sums are clear before she pays.',
  },
  {
    q: 'What happens to the deposit if I have to cancel?',
    a: 'If you are the one who cancels, give the deposit back or carry it over to a new date the client is happy with. Say this in your policy too. A policy that only protects you reads as unfair, and clients notice.',
  },
  {
    q: 'Does Nelsy take a cut of my deposits?',
    a: 'No. Nelsy charges 0% commission. Deposits are paid online through Stripe and go directly to you. Standard payment processing fees apply, as with any card payment.',
  },
];

const JSON_LD = [
  {
    '@context': 'https://schema.org',
    '@type': 'WebPage',
    name: 'How to Collect Deposits as a Nail Tech',
    description: 'How to choose a deposit amount, word a deposit and cancellation policy, handle refund requests and collect deposits at booking as a nail tech.',
    url: 'https://getnelsy.com/nail-tech-deposits',
    dateModified: '2026-12-01',
    isPartOf: { '@type': 'WebSite', url: 'https://getnelsy.com' },
  },
  {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: [
      { '@type': 'ListItem', position: 1, name: 'Home', item: 'https://getnelsy.com/' },
      { '@type': 'ListItem', position: 2, name: 'Nail Tech Deposits', item: 'https://getnelsy.com/nail-tech-deposits' },
    ],
  },
  {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    mainEntity: FAQ.map((f) => ({ '@type': 'Question', name: f.q, acceptedAnswer: { '@type': 'Answer', text: f.a } })),
  },
];

const TOC_ITEMS = [
  { id: 'why', label: 'Why nail techs require deposits' },
  { id: 'how-much', label: 'How to choose a deposit amount' },
  { id: 'wording', label: 'Deposit and cancellation policy wording you can copy' },
  { id: 'nelsy', label: 'How the deposit shows to your client in Nelsy' },
  { id: 'refunds', label: 'When a client asks for the deposit back, or disputes it' },
  { id: 'communicate', label: 'Communicating your deposit policy' },
  { id: 'faq', label: 'FAQ' },
];

const WHY_DEPOSITS = [
  {
    Icon: Ghost,
    title: 'No-Show Protection',
    desc: 'A client who has paid a deposit has skin in the game. She is far more likely to turn up, or to tell you in time, when money is already on the line.',
  },
  {
    Icon: Clock3,
    title: 'Your Time Has Value',
    desc: 'An empty appointment slot is lost income. With a deposit, a last-minute cancellation still pays you something for the time you blocked.',
  },
  {
    Icon: BriefcaseBusiness,
    title: 'Professionalism',
    desc: 'Requiring a deposit signals that you run a real business. It attracts clients who plan ahead and respect your schedule.',
  },
];

// Illustrative amounts only. They are examples to reason from, not market data.
const HOW_MUCH: { label: string; service: string; use: string }[] = [
  { label: '$10', service: 'Example: a $40 classic manicure', use: 'A small fixed amount. Low barrier for the client, and it still makes the booking a commitment.' },
  { label: '$25', service: 'Example: a $75 full set',         use: 'Roughly a third of the price. Enough to cover your products and part of the time if the chair stays empty.' },
  { label: 'Full', service: 'Example: a $30 nail repair',     use: 'For short, cheap services, full payment at booking is simpler than a tiny deposit plus a balance.' },
];

const POLICY_EXAMPLES: { title: string; text: string }[] = [
  {
    title: 'Example 1: short version for a service description',
    text: 'A $20 deposit is required to book this service. It comes off your total on the day. Cancel or reschedule at least 48 hours before and your deposit moves to your new date.',
  },
  {
    title: 'Example 2: full deposit policy',
    text: 'All appointments are secured with a deposit, paid online when you book. The deposit is deducted from the price of your service. If you need to change your appointment, please use the link in your confirmation email at least 48 hours before. Your deposit will be carried over to your new date. Cancellations with less than 48 hours notice and missed appointments lose the deposit, because I cannot offer that time to someone else.',
  },
  {
    title: 'Example 3: reply to "why do I have to pay a deposit?"',
    text: 'Hi! I work alone and by appointment only, so every booking holds a slot just for you. The deposit secures it and comes off your total on the day. You can book and pay it here: [your booking link].',
  },
];

const H2_STYLE = { fontSize: 'clamp(1.6rem, 4vw, 2.5rem)', fontWeight: 900, color: '#0D0D0D', letterSpacing: '-0.03em', lineHeight: 1.1 } as const;

export default function NailTechDeposits() {
  useEffect(() => {
    document.dispatchEvent(new Event('render-complete'));
  }, []);

  return (
    <div className="font-sans min-h-screen bg-white antialiased">
      <SEOMeta
        title="How to Collect Deposits as a Nail Tech | Nelsy"
        description="How to choose a nail deposit amount, word your deposit and cancellation policy, handle refund requests and collect deposits at booking. Examples to copy."
        canonical="/nail-tech-deposits"
        jsonLd={JSON_LD}
      />
      <SiteNav />
      <div style={{ paddingTop: 56 }}>
        <Breadcrumb items={[{ label: 'Home', href: '/' }, { label: 'Nail Tech Deposits' }]} />

        {/* ── Hero ── */}
        <section style={{ background: 'linear-gradient(135deg, #FFF7FA 0%, #FFFFFF 60%)' }} className="px-4 pt-10 pb-16 sm:pt-14 sm:pb-20">
          <div className="max-w-3xl mx-auto text-center">
            <motion.p
              initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: 0.4 }}
              style={{ fontSize: 11, fontWeight: 700, letterSpacing: '0.14em', color: PINK, marginBottom: 12, textTransform: 'uppercase' }}
            >
              STOP NO-SHOWS · UPDATED 1 DECEMBER 2026
            </motion.p>
            <motion.h1
              initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.45, delay: 0.05 }}
              style={{ fontSize: 'clamp(2rem, 6vw, 3.25rem)', fontWeight: 900, color: '#0D0D0D', lineHeight: 1.08, letterSpacing: '-0.03em', marginBottom: 16 }}
            >
              How to Collect Deposits as a Nail Tech<br />
              <span style={{ color: PINK }}>And Protect Your Time from No-Shows.</span>
            </motion.h1>
            <motion.p
              initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.45, delay: 0.1 }}
              className="text-lg sm:text-xl text-gray-500 max-w-2xl mx-auto leading-relaxed mb-8"
            >
              A no-show costs you the price of the service and an hour you cannot sell twice. Asking for a deposit when the client books is the most direct way to protect your schedule and your income. This guide covers the amount, the wording and the awkward moments.
            </motion.p>
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: 0.4, delay: 0.2 }}>
              <SeoCTA label="Create my booking page →" position="hero" />
            </motion.div>
          </div>
        </section>

        <div className="max-w-3xl mx-auto px-4">
          <ShortAnswer className="mt-8">
            A nail tech collects a deposit by having the client pay part of the price by card when she books, not by chasing a transfer afterwards. With Nelsy you choose for each service between pay on arrival, a deposit or full payment, and the booking summary shows the deposit due today and the balance left to pay at the appointment. Nelsy takes 0% commission (standard payment processing fees apply).
          </ShortAnswer>

          <TableOfContents items={TOC_ITEMS} />
        </div>

        {/* ── Why deposits matter ── */}
        <section id="why" className="scroll-mt-20 py-14 sm:py-20 bg-white px-4">
          <div className="max-w-5xl mx-auto">
            <motion.div {...fadeUp()} className="text-center mb-12">
              <h2 style={H2_STYLE}>
                Why Nail Techs Require Deposits
              </h2>
              <p className="text-gray-500 mt-4 text-base sm:text-lg max-w-xl mx-auto">
                A deposit policy isn't just about money: it's about protecting your time, your income and your energy.
              </p>
            </motion.div>
            <div className="grid gap-6 sm:grid-cols-3">
              {WHY_DEPOSITS.map((item, i) => (
                <motion.div
                  key={item.title}
                  {...fadeUp(i * 0.1)}
                  className="bg-gray-50 rounded-2xl p-6 border border-gray-100"
                >
                  <div className="w-9 h-9 rounded-xl bg-gray-100 flex items-center justify-center mb-4">
                    <item.Icon size={18} strokeWidth={1.6} className="text-gray-500" />
                  </div>
                  <h3 className="text-base font-bold text-gray-900 mb-2">{item.title}</h3>
                  <p className="text-sm text-gray-500 leading-relaxed">{item.desc}</p>
                </motion.div>
              ))}
            </div>
          </div>
        </section>

        {/* ── How much to charge ── */}
        <section id="how-much" className="scroll-mt-20 py-14 sm:py-20 px-4" style={{ background: 'radial-gradient(ellipse 120% 65% at 50% 10%, #FFE4F0 0%, #FFF3F8 45%, #FFFFFF 80%)' }}>
          <div className="max-w-3xl mx-auto">
            <motion.div {...fadeUp()} className="text-center mb-10">
              <h2 style={H2_STYLE}>
                How Much Deposit Should You Charge?
              </h2>
              <p className="text-gray-500 mt-4 text-base max-w-lg mx-auto">
                There's no single right answer: it depends on your prices, your services and how much an empty slot hurts. These three questions get you to a number.
              </p>
            </motion.div>
            <motion.ol {...fadeUp()} className="space-y-3 mb-8 text-sm sm:text-base text-gray-600 list-decimal pl-5">
              <li><strong>What does an empty slot cost you?</strong> Count the products you prepared and the time you cannot resell. The longer the service, the bigger the loss.</li>
              <li><strong>What will your clients pay without hesitating?</strong> A deposit that feels heavy makes people stop at the payment step. If you are unsure, start low: a small deposit is still a commitment.</li>
              <li><strong>How easily can you refill the slot?</strong> If your slots are hard to refill at short notice, ask for more.</li>
            </motion.ol>
            <p className="text-xs font-bold tracking-widest text-gray-400 uppercase mb-4 text-center">Illustrative examples, not market data</p>
            <div className="space-y-4">
              {HOW_MUCH.map((row, i) => (
                <motion.div
                  key={row.label}
                  {...fadeUp(i * 0.08)}
                  className="bg-white rounded-2xl px-5 py-5 flex items-start gap-4 border-2 border-gray-100 shadow-sm"
                >
                  <div
                    className="flex-shrink-0 rounded-xl px-3 py-2 font-black text-white text-lg"
                    style={{ backgroundColor: PINK, minWidth: 68, textAlign: 'center' }}
                  >
                    {row.label}
                  </div>
                  <div className="pt-0.5">
                    <p className="font-semibold text-gray-900 text-sm sm:text-base">{row.service}</p>
                    <p className="text-gray-600 text-sm leading-relaxed mt-1">{row.use}</p>
                  </div>
                </motion.div>
              ))}
            </div>
            <motion.p {...fadeUp(0.3)} className="mt-6 text-sm text-gray-500 text-center leading-relaxed">
              In Nelsy the deposit is a fixed amount you set on each service, in your own currency, and you can change it at any time. To test amounts against your own prices, use the <Link to="/tools/deposit-calculator" className="underline underline-offset-2">deposit calculator</Link> or the <Link to="/tools/no-show-cost-calculator" className="underline underline-offset-2">no-show cost calculator</Link>.
            </motion.p>
          </div>
        </section>

        {/* ── Policy wording ── */}
        <section id="wording" className="scroll-mt-20 py-14 sm:py-20 bg-white px-4">
          <div className="max-w-3xl mx-auto">
            <motion.div {...fadeUp()} className="mb-8">
              <h2 style={H2_STYLE} className="mb-4">
                Deposit and Cancellation Policy Wording You Can Copy
              </h2>
              <p className="text-gray-600 leading-relaxed">
                A good policy answers four questions in plain words: how much, whether it comes off the total, what happens if the client cancels or is late, and what happens if you cancel. The texts below are examples. Change the amounts and the notice period to your own, and check that the terms are allowed where you work.
              </p>
            </motion.div>
            <div className="space-y-4">
              {POLICY_EXAMPLES.map((ex, i) => (
                <motion.div key={ex.title} {...fadeUp(i * 0.05)} className="rounded-2xl border border-gray-200 bg-gray-50 p-5">
                  <p className="text-xs font-bold tracking-widest text-gray-400 uppercase mb-2">{ex.title}</p>
                  <blockquote className="text-sm sm:text-base text-gray-700 leading-relaxed border-l-4 pl-4" style={{ borderColor: PINK }}>
                    {ex.text}
                  </blockquote>
                </motion.div>
              ))}
            </div>
            <motion.p {...fadeUp(0.1)} className="mt-6 text-sm text-gray-500 leading-relaxed">
              Prefer to fill in a form? The <Link to="/tools/nail-tech-cancellation-policy-generator" className="underline underline-offset-2">cancellation policy generator</Link> builds a policy from your own notice period and amounts.
            </motion.p>
          </div>
        </section>

        {/* ── How Nelsy handles it ── */}
        <section id="nelsy" className="scroll-mt-20 py-14 sm:py-20 px-4 bg-gray-50">
          <div className="max-w-3xl mx-auto">
            <motion.div {...fadeUp()} className="text-center mb-10">
              <h2 style={{ ...H2_STYLE, marginBottom: 12 }}>
                How Nelsy Automates Your Deposit Collection
              </h2>
              <p className="text-gray-500 text-base sm:text-lg max-w-xl mx-auto">
                You set it once per service. The booking page asks for it every time, so you do not have to chase anyone by message.
              </p>
            </motion.div>
            <div className="space-y-5">
              {[
                { step: '1', title: 'Set the payment rule for each service', desc: 'For every service you choose one of three options: pay on arrival, a deposit of a fixed amount, or full payment at booking.' },
                { step: '2', title: 'Client books and pays the deposit', desc: 'The client picks a service, a day and a time on your page. Before she pays, the summary shows three lines: the service total, the deposit due today, and the amount left to pay at the appointment.' },
                { step: '3', title: 'You get a booking with the deposit paid', desc: 'The deposit is paid by card through Stripe and goes directly to you. Nelsy takes 0% commission, and standard payment processing fees apply. The client receives a confirmation email.' },
                { step: '4', title: 'Remaining balance at appointment', desc: 'Clients know exactly what they owe on the day. You can record the cash or card payment you take at the studio, so the booking shows as fully paid.' },
                { step: '5', title: 'Changes stay inside your rules', desc: 'The client gets an email reminder 24 hours before. She can reschedule or cancel from a link in her email, within the cancellation window and minimum notice you set. A deposit is never refunded automatically: you decide.' },
              ].map((item, i) => (
                <motion.div
                  key={item.step}
                  {...fadeUp(i * 0.08)}
                  className="flex gap-5 items-start"
                >
                  <div
                    className="flex-shrink-0 w-9 h-9 rounded-full text-white font-black text-sm flex items-center justify-center shadow-md"
                    style={{ backgroundColor: PINK, boxShadow: '0 4px 12px rgba(245,43,140,0.3)' }}
                  >
                    {item.step}
                  </div>
                  <div>
                    <h3 className="font-bold text-gray-900 mb-1">{item.title}</h3>
                    <p className="text-sm text-gray-500 leading-relaxed">{item.desc}</p>
                  </div>
                </motion.div>
              ))}
            </div>
            <motion.p {...fadeUp(0.2)} className="mt-8 text-sm text-gray-500 leading-relaxed">
              Stripe is not available in every country. Where it is not, clients still book on your page and pay at the studio. You can see the client's side of the flow on the <Link to="/demo" className="underline underline-offset-2">demo booking page</Link>, and what the plan costs on the <Link to="/pricing" className="underline underline-offset-2">pricing page</Link>. The trial is {TRIAL_DAYS} days, with no card needed to start.
            </motion.p>
          </div>
        </section>

        {/* ── Refund requests and disputes ── */}
        <section id="refunds" className="scroll-mt-20 py-14 sm:py-20 bg-white px-4">
          <div className="max-w-3xl mx-auto">
            <motion.div {...fadeUp()}>
              <h2 style={H2_STYLE} className="mb-5">
                When a Client Asks for the Deposit Back, or Disputes It
              </h2>
              <p className="text-gray-600 leading-relaxed mb-6">
                These are two different situations. A refund request is a conversation between you and your client. A dispute is when she asks her bank to reverse the card payment.
              </p>

              <h3 className="font-bold text-gray-900 text-lg mb-3">If she asks you for a refund</h3>
              <ol className="space-y-3 mb-8 text-sm sm:text-base text-gray-600 list-decimal pl-5">
                <li><strong>Reply quickly and calmly.</strong> Thank her for telling you.</li>
                <li><strong>Check the facts against your policy.</strong> When did she book, when did she cancel, and what did the policy say at that moment? Apply the same rule you would apply to anyone.</li>
                <li><strong>Offer the option your policy allows.</strong> Often that is moving the deposit to a new date. If you cancelled, or you made a mistake, refund it without discussion.</li>
                <li><strong>Put the outcome in writing.</strong> One short message that states what you agreed. Keep it with the booking, for example in the private notes on her client record.</li>
              </ol>
              <div className="rounded-2xl border border-gray-200 bg-gray-50 p-5 mb-8">
                <p className="text-xs font-bold tracking-widest text-gray-400 uppercase mb-2">Example reply, late cancellation</p>
                <blockquote className="text-sm sm:text-base text-gray-700 leading-relaxed border-l-4 pl-4" style={{ borderColor: PINK }}>
                  Hi [name], thank you for letting me know. Because the appointment was cancelled less than 48 hours before, the deposit stays with that booking, as set out in my policy when you booked. I would love to see you soon, and you can pick a new time here: [your booking link].
                </blockquote>
              </div>

              <h3 className="font-bold text-gray-900 text-lg mb-3">If she disputes the payment with her bank</h3>
              <p className="text-gray-600 leading-relaxed mb-4">
                Card disputes are handled by the payment provider, not by your booking page. With Nelsy, online payments run through your Stripe account, so that is where a dispute shows up and where you answer it. Follow the steps Stripe gives you and answer within the time it sets. What usually helps:
              </p>
              <ul className="space-y-2 mb-6 text-sm sm:text-base text-gray-600 list-disc pl-5">
                <li>The booking confirmation, with the service, the date and the deposit amount.</li>
                <li>Your deposit and cancellation policy as it was shown when she booked.</li>
                <li>Your messages with the client, including any reminder and her cancellation.</li>
                <li>A short, factual timeline. No emotion, no accusations.</li>
              </ul>
              <p className="text-sm text-gray-500 leading-relaxed rounded-xl border border-amber-200 bg-amber-50 p-4">
                <strong>This is not legal advice.</strong> Rules about deposits, refunds, cancellation rights and what counts as a fair term differ from one country, state or region to another. Check the consumer rules that apply where you work, or ask a local adviser, before you publish your policy.
              </p>
            </motion.div>
          </div>
        </section>

        {/* ── Deposit policy tip ── */}
        <section id="communicate" className="scroll-mt-20 py-12 px-4 bg-gray-50">
          <div className="max-w-2xl mx-auto">
            <motion.div {...fadeUp()} className="bg-white rounded-2xl p-6 sm:p-8 border border-gray-100 shadow-sm">
              <h2 className="text-lg sm:text-xl font-bold text-gray-900 mb-3">
                Communicating Your Deposit Policy
              </h2>
              <p className="text-gray-500 text-sm sm:text-base leading-relaxed mb-4">
                Be upfront. Mention your deposit in your Instagram bio or a story highlight, in your service descriptions and in the messages you send to new clients. Most clients respect a clear policy when they see it before they book, not after.
              </p>
              <p className="text-gray-500 text-sm sm:text-base leading-relaxed">
                With Nelsy, the deposit amount is shown in the booking summary before the client pays, next to the total and the balance due at the appointment. Add your cancellation terms to your service descriptions.
              </p>
            </motion.div>
          </div>
        </section>

        {/* ── FAQ ── */}
        <section id="faq" className="scroll-mt-20 py-14 sm:py-20 bg-white px-4">
          <div className="max-w-3xl mx-auto">
            <motion.div {...fadeUp()}>
              <h2 style={H2_STYLE} className="mb-6 text-center">Nail Tech Deposits: FAQ</h2>
              <div className="space-y-4">
                {FAQ.map((item) => (
                  <div key={item.q} className="bg-white rounded-xl p-5 border border-gray-200">
                    <h3 className="font-bold text-gray-900 mb-2 text-sm sm:text-base">{item.q}</h3>
                    <p className="text-sm text-gray-500 leading-relaxed">{item.a}</p>
                  </div>
                ))}
              </div>
            </motion.div>
          </div>
        </section>

        {/* ── CTA ── */}
        <section
          className="py-16 sm:py-24 text-white px-4 text-center"
          style={{ background: `linear-gradient(to bottom right, ${PINK}, #9333EA)` }}
        >
          <div className="max-w-2xl mx-auto">
            <motion.h2 {...fadeUp()} className="text-3xl sm:text-5xl font-bold mb-4">
              Ready to stop no-shows?
            </motion.h2>
            <motion.p {...fadeUp(0.06)} className="text-lg sm:text-xl text-white/80 mb-8 max-w-lg mx-auto">
              Set a deposit on each service in minutes. Your Nelsy booking page asks for it at every booking.
            </motion.p>
            <motion.div {...fadeUp(0.12)}>
              <SeoCTA label="Start your 14-day free trial →" position="footer_cta" variant="primary-dark" />
            </motion.div>
            <motion.p {...fadeUp(0.18)} className="mt-5 text-xs text-white/60">
              $0 today · Cancel anytime · 0% Nelsy booking commission
            </motion.p>
          </div>
        </section>

        {/* ── Internal links ── */}
        <section className="py-10 px-4 bg-white border-t border-gray-100">
          <div className="max-w-3xl mx-auto">
            <p className="text-xs font-bold tracking-widest text-gray-400 uppercase mb-4">ALSO ON NELSY</p>
            <div className="flex flex-wrap gap-3">
              <Link to="/" className="text-sm font-medium text-gray-600 hover:text-gray-900 underline underline-offset-2">
                Nelsy: Nail Tech Booking App
              </Link>
              <span className="text-gray-300">·</span>
              <Link to="/instagram-booking-for-nail-techs" className="text-sm font-medium text-gray-600 hover:text-gray-900 underline underline-offset-2">
                Instagram Booking for Nail Techs
              </Link>
              <span className="text-gray-300">·</span>
              <Link to="/best-booking-app-for-nail-techs" className="text-sm font-medium text-gray-600 hover:text-gray-900 underline underline-offset-2">
                Best Booking Apps for Nail Techs
              </Link>
              <span className="text-gray-300">·</span>
              <Link to="/onboarding" className="text-sm font-medium text-gray-600 hover:text-gray-900 underline underline-offset-2">
                Create your booking page
              </Link>
              <span className="text-gray-300">·</span>
              <Link to="/tools/nail-tech-appointment-reminder-templates" className="text-sm font-medium text-gray-600 hover:text-gray-900 underline underline-offset-2">
                Appointment Reminder Templates
              </Link>
            </div>
          </div>
        </section>
      </div>
      <SiteFooter />
    </div>
  );
}
