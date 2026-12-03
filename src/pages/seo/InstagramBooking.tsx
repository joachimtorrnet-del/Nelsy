import { useEffect } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { MessageCircleWarning, Ghost, Hourglass, Smartphone, Sparkles, Wallet, CalendarCheck2 } from 'lucide-react';
import SEOMeta from '@/components/SEOMeta';
import Breadcrumb from '@/components/Breadcrumb';
import TableOfContents from '@/components/TableOfContents';
import ShortAnswer from '@/components/seo/ShortAnswer';
import SeoCTA from '@/components/SeoCTA';
import SiteNav from '@/components/layout/SiteNav';
import SiteFooter from '@/components/layout/SiteFooter';
import { PLANS, TRIAL_DAYS } from '@/lib/plans';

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
    q: 'Can clients book a nail appointment directly from Instagram?',
    a: 'They can book from your Instagram profile in two taps: they open the link in your bio, which leads to your booking page, then choose a service and a time there. The booking itself happens on your page, not inside the Instagram app.',
  },
  {
    q: 'Where do I put my booking link on Instagram?',
    a: 'In the link field of your profile, the clickable line shown under your bio text. That is the one place every visitor sees. Then repeat it where people already look: a story highlight, your pinned posts and your replies to booking messages. Menu names in the app change over time, so check Instagram\'s own help centre if you cannot find the field.',
  },
  {
    q: 'What if a client still wants to book by DM?',
    a: 'Let her, especially at the start. Agree the time by message, then add the booking yourself in Nelsy so it sits in the same calendar as the others. She gets the email confirmation and reminder like everyone else, and next time you can send her the link.',
  },
  {
    q: 'Does the same link work on TikTok?',
    a: 'Yes. Your Nelsy page is a normal web address, so you can use it in a TikTok bio, in a message or anywhere else you can share a link. Nelsy analytics show page visits, bookings and traffic sources, so you can see where your clients come from.',
  },
  {
    q: 'Will Nelsy bring me new followers or clients?',
    a: 'No. Nelsy has no marketplace and does not promote you. It turns the attention you already earn on Instagram or TikTok into bookings. If you have no audience yet and need to be discovered, a marketplace app may suit you better for now.',
  },
  {
    q: 'How much does a Nelsy booking page cost?',
    a: `There is one plan: $${PLANS.independent.monthly} per month, or $${PLANS.independent.yearly} per month billed yearly, with a ${TRIAL_DAYS}-day free trial and no card needed to start. Nelsy takes 0% commission on bookings. Standard payment processing fees apply to online payments.`,
  },
];

const JSON_LD = [
  {
    '@context': 'https://schema.org',
    '@type': 'WebPage',
    name: 'Instagram Booking for Nail Techs',
    description: 'How nail techs turn Instagram followers into booked appointments: where the booking link goes, how to mention it in stories and captions, and how to move DM regulars to the link.',
    url: 'https://getnelsy.com/instagram-booking-for-nail-techs',
    dateModified: '2026-12-01',
    isPartOf: { '@type': 'WebSite', url: 'https://getnelsy.com' },
  },
  {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: [
      { '@type': 'ListItem', position: 1, name: 'Home', item: 'https://getnelsy.com/' },
      { '@type': 'ListItem', position: 2, name: 'Instagram Booking for Nail Techs', item: 'https://getnelsy.com/instagram-booking-for-nail-techs' },
    ],
  },
  {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    mainEntity: FAQ.map((f) => ({ '@type': 'Question', name: f.q, acceptedAnswer: { '@type': 'Answer', text: f.a } })),
  },
];

const TOC_ITEMS = [
  { id: 'problem', label: 'Why DMs are a broken booking system' },
  { id: 'steps', label: 'From follower to paid appointment in 4 steps' },
  { id: 'where', label: 'Where the booking link goes on your profile' },
  { id: 'bio-examples', label: 'Example bio lines' },
  { id: 'stories-captions', label: 'How to mention the link in stories and captions' },
  { id: 'dm-regulars', label: 'Moving your DM regulars to the link' },
  { id: 'page', label: 'What your booking page includes' },
  { id: 'faq', label: 'FAQ' },
];

const PROBLEMS = [
  {
    Icon: MessageCircleWarning,
    title: 'DMs don\'t confirm appointments',
    desc: 'A message saying "I want to book Saturday" isn\'t a booking. It\'s the start of a back-and-forth that often leads nowhere.',
  },
  {
    Icon: Ghost,
    title: 'Followers ghost after agreeing to book',
    desc: 'Without upfront payment or deposit, clients can disappear between "let\'s do it" and the day of the appointment.',
  },
  {
    Icon: Hourglass,
    title: 'Managing DMs eats your time',
    desc: 'Every DM booking is a manual process: confirming availability, sending prices, collecting details. That\'s time not spent doing nails.',
  },
];

const STEPS = [
  {
    Icon: Smartphone,
    title: 'Add your Nelsy link to your Instagram bio',
    desc: 'One link replaces most of your DM booking process. Anyone who visits your profile can book directly, at any hour, without waiting for your reply.',
  },
  {
    Icon: Sparkles,
    title: 'Followers browse your services and prices',
    desc: 'Your Nelsy booking page shows your full service menu, pricing and available times. Clients know exactly what they\'re booking before they commit.',
  },
  {
    Icon: Wallet,
    title: 'They leave a deposit to confirm',
    desc: 'For each service you choose: pay on arrival, a deposit, or full payment at booking. A client who has paid a deposit has a reason to show up.',
  },
  {
    Icon: CalendarCheck2,
    title: 'The booking appears in your calendar',
    desc: 'Confirmed and in your schedule, with an email confirmation sent to the client. You didn\'t send a single DM.',
  },
];

const LINK_PLACES: { title: string; desc: string }[] = [
  {
    title: 'The link field of your profile',
    desc: 'This is the clickable line under your bio text, and it is the main door. You set it where you edit your profile.',
  },
  {
    title: 'The last line of your bio text',
    desc: 'Text in the bio is not the link itself, but it tells people what the link does. Finish with a call to action that points down to it, such as "Book below". Without that line, a visitor may not realise the link is for booking.',
  },
  {
    title: 'A story highlight named "Book"',
    desc: 'If you use story highlights, save one story that explains how to book and what the deposit is, and give it a name nobody can misread.',
  },
  {
    title: 'Your pinned posts',
    desc: 'If you pin posts on your profile, make one of them a post that shows your price list or your best set, and say in the caption that booking is through the link in your bio. It works like a permanent sign for anyone who scrolls your grid.',
  },
  {
    title: 'Your replies to booking messages',
    desc: 'Keep a ready-made reply with your link and paste it whenever someone asks "are you free on Friday?".',
  },
];

// Example lines to adapt. The names, cities and details are invented for illustration.
const BIO_EXAMPLES: string[] = [
  'Gel & nail art in Leeds · By appointment only · Book below',
  'Structured manicures, Brooklyn · New clients welcome · Deposit to book · Tap the link',
  'Home studio in Lyon · Tue to Sat · Prices and booking in the link',
  'Hand-painted sets · DM for collabs only · Appointments: link in bio',
];

const STORY_EXAMPLES: { label: string; text: string }[] = [
  { label: 'Example story, free slot', text: 'One slot just opened this Thursday at 2pm. First to book gets it: link in my bio.' },
  { label: 'Example story, new month', text: 'January books are open. Pick your time and pay your deposit through the link in my bio. No need to message me.' },
  { label: 'Example caption, after a set', text: 'Chrome french on short almond. Want this for your next appointment? Booking is in my bio, choose "Nail art set".' },
  { label: 'Example caption, policy reminder', text: 'A quick reminder: all appointments are booked through the link in my bio, with a small deposit that comes off your total.' },
];

const DM_STEPS: { title: string; desc: string }[] = [
  {
    title: 'Tell them before you change anything',
    desc: 'Send your regulars a short personal message a week or two ahead. Explain what is in it for them: they see your real availability, book at any hour and get an email reminder.',
  },
  {
    title: 'Answer every booking DM with the link, kindly',
    desc: 'Do not ignore messages and do not lecture. Reply, then hand over the link. Example: "Hi love! I have moved my bookings online so you can see all my free times. Here is the link: [your link]. Tell me if anything is unclear."',
  },
  {
    title: 'Book the reluctant ones yourself',
    desc: 'Some clients will not use a link, and that is fine. In Nelsy you can add a booking yourself for a client who books by message, so she stays in your calendar and your client list with her visit history.',
  },
  {
    title: 'Keep DMs for what they are good at',
    desc: 'Inspiration photos, questions about a design, a quick "running five minutes late". Say so in your bio or highlight, so nobody feels shut out.',
  },
];

const H2_STYLE = { fontSize: 'clamp(1.6rem, 4vw, 2.5rem)', fontWeight: 900, color: '#0D0D0D', letterSpacing: '-0.03em', lineHeight: 1.1 } as const;

export default function InstagramBooking() {
  useEffect(() => {
    document.dispatchEvent(new Event('render-complete'));
  }, []);

  return (
    <div className="font-sans min-h-screen bg-white antialiased">
      <SEOMeta
        title="Instagram Booking for Nail Techs: Link in Bio Guide"
        description="Where to put your booking link on Instagram, how to mention it in stories and captions, and how to move DM regulars to it. A practical guide for nail techs."
        canonical="/instagram-booking-for-nail-techs"
        jsonLd={JSON_LD}
      />
      <SiteNav />
      <div style={{ paddingTop: 56 }}>
        <Breadcrumb items={[{ label: 'Home', href: '/' }, { label: 'Instagram Booking for Nail Techs' }]} />

        {/* ── Hero ── */}
        <section style={{ background: 'linear-gradient(135deg, #FFF7FA 0%, #FFFFFF 60%)' }} className="px-4 pt-10 pb-16 sm:pt-14 sm:pb-20">
          <div className="max-w-3xl mx-auto text-center">
            <motion.p
              initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: 0.4 }}
              style={{ fontSize: 11, fontWeight: 700, letterSpacing: '0.14em', color: PINK, marginBottom: 12, textTransform: 'uppercase' }}
            >
              INSTAGRAM → PAID APPOINTMENTS
            </motion.p>
            <motion.h1
              initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.45, delay: 0.05 }}
              style={{ fontSize: 'clamp(2rem, 6vw, 3.25rem)', fontWeight: 900, color: '#0D0D0D', lineHeight: 1.08, letterSpacing: '-0.03em', marginBottom: 16 }}
            >
              Turn Your Instagram Followers<br />
              <span style={{ color: PINK }}>into Booked Nail Appointments.</span>
            </motion.h1>
            <motion.p
              initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.45, delay: 0.1 }}
              className="text-lg sm:text-xl text-gray-500 max-w-2xl mx-auto leading-relaxed mb-8"
            >
              Your Instagram is already bringing you clients. Nelsy gives you a booking page you can link from your bio, so followers can browse your services, pick a time and pay a deposit, without you being there.
            </motion.p>
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: 0.4, delay: 0.2 }}>
              <SeoCTA label="Create my booking page →" position="hero" />
            </motion.div>
            <p className="mt-4 text-sm text-gray-400">14-day free trial · No credit card required</p>
          </div>
        </section>

        <div className="max-w-3xl mx-auto px-4">
          <ShortAnswer className="mt-8">
            Instagram booking for nail techs means putting a booking page in the link in your bio, so a follower can book without sending a DM. With Nelsy, that page lists each service with its photo, price and duration, takes a deposit or full payment at booking, and sends an email reminder 24 hours before. Nelsy takes 0% commission (standard payment processing fees apply).
          </ShortAnswer>

          <TableOfContents items={TOC_ITEMS} />
        </div>

        {/* ── The problem ── */}
        <section id="problem" className="scroll-mt-20 py-14 sm:py-20 bg-white px-4">
          <div className="max-w-5xl mx-auto">
            <motion.div {...fadeUp()} className="text-center mb-12">
              <h2 style={H2_STYLE}>
                Why DMs Are a Broken Booking System
              </h2>
              <p className="text-gray-500 mt-4 text-base sm:text-lg max-w-xl mx-auto">
                Instagram gives you reach. But DMs were never designed for appointment scheduling.
              </p>
            </motion.div>
            <div className="grid gap-6 sm:grid-cols-3">
              {PROBLEMS.map((item, i) => (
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

        {/* ── How it works ── */}
        <section id="steps" className="scroll-mt-20 py-14 sm:py-20 px-4" style={{ background: 'radial-gradient(ellipse 120% 65% at 50% 10%, #FFE4F0 0%, #FFF3F8 45%, #FFFFFF 80%)' }}>
          <div className="max-w-3xl mx-auto">
            <motion.div {...fadeUp()} className="text-center mb-12">
              <h2 style={H2_STYLE}>
                From Instagram Follower to Paid Appointment in 4 Steps
              </h2>
            </motion.div>
            <div className="space-y-6">
              {STEPS.map((step, i) => (
                <motion.div
                  key={step.title}
                  {...fadeUp(i * 0.08)}
                  className="bg-white rounded-2xl p-6 border-2 border-gray-100 flex gap-5 items-start shadow-sm hover:shadow-md transition-shadow"
                  onMouseEnter={(e) => { e.currentTarget.style.borderColor = PINK; }}
                  onMouseLeave={(e) => { e.currentTarget.style.borderColor = '#F3F4F6'; }}
                >
                  <div
                    className="flex-shrink-0 w-10 h-10 rounded-full text-white flex items-center justify-center"
                    style={{ backgroundColor: PINK, boxShadow: '0 4px 12px rgba(245,43,140,0.3)' }}
                  >
                    <step.Icon size={16} strokeWidth={1.6} className="text-white" />
                  </div>
                  <div>
                    <h3 className="font-bold text-gray-900 mb-1">{step.title}</h3>
                    <p className="text-sm sm:text-base text-gray-500 leading-relaxed">{step.desc}</p>
                  </div>
                </motion.div>
              ))}
            </div>
          </div>
        </section>

        {/* ── Where the link goes ── */}
        <section id="where" className="scroll-mt-20 py-14 sm:py-20 bg-white px-4">
          <div className="max-w-3xl mx-auto">
            <motion.div {...fadeUp()} className="mb-8">
              <h2 style={H2_STYLE} className="mb-4">
                Where the Booking Link Goes on Your Profile
              </h2>
              <p className="text-gray-600 leading-relaxed">
                A booking link only works if people meet it at the moment they want an appointment. Put the link, or a pointer to it, in these five places.
              </p>
            </motion.div>
            <ol className="space-y-5">
              {LINK_PLACES.map((item, i) => (
                <motion.li key={item.title} {...fadeUp(i * 0.05)} className="flex gap-4 items-start">
                  <span
                    className="flex-shrink-0 w-8 h-8 rounded-full text-white font-black text-sm flex items-center justify-center"
                    style={{ backgroundColor: PINK }}
                  >
                    {i + 1}
                  </span>
                  <div>
                    <h3 className="font-bold text-gray-900 mb-1">{item.title}</h3>
                    <p className="text-sm text-gray-500 leading-relaxed">{item.desc}</p>
                  </div>
                </motion.li>
              ))}
            </ol>
            <motion.p {...fadeUp(0.1)} className="mt-6 text-sm text-gray-500 leading-relaxed">
              Button names, link options and account requirements change, so we do not state Instagram's rules here. For the current steps, use Instagram's own help centre.
            </motion.p>
          </div>
        </section>

        {/* ── Example bios ── */}
        <section id="bio-examples" className="scroll-mt-20 py-14 sm:py-20 px-4 bg-gray-50">
          <div className="max-w-3xl mx-auto">
            <motion.div {...fadeUp()} className="mb-8">
              <h2 style={H2_STYLE} className="mb-4">
                Example Bio Lines
              </h2>
              <p className="text-gray-600 leading-relaxed">
                A bio that books has three parts: what you do, where you are, and how to book. The lines below are examples with invented details. Swap in your own city, services and rules.
              </p>
            </motion.div>
            <ul className="space-y-3">
              {BIO_EXAMPLES.map((line, i) => (
                <motion.li key={line} {...fadeUp(i * 0.04)} className="rounded-xl border border-gray-200 bg-white px-4 py-3">
                  <span className="block text-xs font-bold tracking-widest text-gray-400 uppercase mb-1">Example {i + 1}</span>
                  <span className="text-sm sm:text-base text-gray-700">{line}</span>
                </motion.li>
              ))}
            </ul>
            <motion.p {...fadeUp(0.1)} className="mt-6 text-sm text-gray-500 leading-relaxed">
              Need more ideas? The <Link to="/tools/instagram-bio-generator" className="underline underline-offset-2">Instagram bio generator</Link> writes variations from your own details.
            </motion.p>
          </div>
        </section>

        {/* ── Stories and captions ── */}
        <section id="stories-captions" className="scroll-mt-20 py-14 sm:py-20 bg-white px-4">
          <div className="max-w-3xl mx-auto">
            <motion.div {...fadeUp()} className="mb-8">
              <h2 style={H2_STYLE} className="mb-4">
                How to Mention the Link in Stories and Captions
              </h2>
              <p className="text-gray-600 leading-relaxed mb-4">
                The link in your bio is silent. Stories and captions are where you say it out loud. Three habits make the difference:
              </p>
              <ul className="space-y-3 text-sm sm:text-base text-gray-600 list-disc pl-5">
                <li><strong>Give one instruction, not three.</strong> "Book through the link in my bio" is enough. Offer three ways to book and people pick the one that costs you the most time.</li>
                <li><strong>Attach it to something concrete.</strong> A freed-up slot, the opening of next month's calendar, a set people keep asking about.</li>
                <li><strong>Name the service.</strong> When you post a set, say which service to choose on your booking page.</li>
              </ul>
              <p className="text-gray-600 leading-relaxed mt-4">
                If your account lets you add a clickable link to a story, use your booking link there. If not, pointing to the bio does the job.
              </p>
            </motion.div>
            <div className="grid gap-4 sm:grid-cols-2">
              {STORY_EXAMPLES.map((ex, i) => (
                <motion.div key={ex.label} {...fadeUp(i * 0.05)} className="rounded-2xl border border-gray-200 bg-gray-50 p-5">
                  <p className="text-xs font-bold tracking-widest text-gray-400 uppercase mb-2">{ex.label}</p>
                  <p className="text-sm text-gray-700 leading-relaxed">{ex.text}</p>
                </motion.div>
              ))}
            </div>
          </div>
        </section>

        {/* ── DM regulars ── */}
        <section id="dm-regulars" className="scroll-mt-20 py-14 sm:py-20 px-4 bg-gray-50">
          <div className="max-w-3xl mx-auto">
            <motion.div {...fadeUp()} className="mb-8">
              <h2 style={H2_STYLE} className="mb-4">
                Moving Your DM Regulars to the Link
              </h2>
              <p className="text-gray-600 leading-relaxed">
                Your regulars are used to messaging you, and some of them like it that way. The goal is not to cut them off overnight. It is to make the link the easy option while nobody feels pushed away.
              </p>
            </motion.div>
            <ol className="space-y-5">
              {DM_STEPS.map((item, i) => (
                <motion.li key={item.title} {...fadeUp(i * 0.05)} className="flex gap-4 items-start">
                  <span
                    className="flex-shrink-0 w-8 h-8 rounded-full text-white font-black text-sm flex items-center justify-center"
                    style={{ backgroundColor: PINK }}
                  >
                    {i + 1}
                  </span>
                  <div>
                    <h3 className="font-bold text-gray-900 mb-1">{item.title}</h3>
                    <p className="text-sm text-gray-500 leading-relaxed">{item.desc}</p>
                  </div>
                </motion.li>
              ))}
            </ol>
            <motion.p {...fadeUp(0.1)} className="mt-6 text-sm text-gray-500 leading-relaxed">
              One thing to say clearly to regulars: Nelsy confirms and reminds by email, 24 hours before the appointment, and not by text message.
            </motion.p>
          </div>
        </section>

        {/* ── What your booking page includes ── */}
        <section id="page" className="scroll-mt-20 py-14 sm:py-20 bg-white px-4">
          <div className="max-w-3xl mx-auto">
            <motion.div {...fadeUp()} className="text-center mb-10">
              <h2 style={H2_STYLE}>
                Your Nelsy Booking Page, Always On, Always Branded
              </h2>
              <p className="text-gray-500 mt-4 text-base sm:text-lg max-w-xl mx-auto">
                Your booking page lives at your own Nelsy URL. Share it anywhere: Instagram bio, TikTok, stories, or direct message.
              </p>
            </motion.div>
            <motion.div {...fadeUp(0.1)} className="grid gap-4 sm:grid-cols-2">
              {[
                { title: 'Your services and prices', desc: 'Every service, duration and price: visible before a client selects anything, in your own currency.' },
                { title: 'Your real availability', desc: 'Clients only see times inside your opening hours, with the buffer you set between appointments.' },
                { title: 'Online deposit collection', desc: 'Set a deposit on a service and clients pay it when they book. Payments go through Stripe, directly to you.' },
                { title: 'Branded to your style', desc: 'Your name, your photos, your colors, the template you choose. Not a generic marketplace page.' },
                { title: 'Email confirmation and reminder', desc: 'Each client gets a confirmation, then a reminder 24 hours before, with a link to reschedule or cancel inside your rules.' },
              ].map((item, i) => (
                <motion.div
                  key={item.title}
                  {...fadeUp(i * 0.07)}
                  className="rounded-2xl p-5 border border-gray-100 bg-gray-50"
                >
                  <div className="flex items-center gap-2 mb-2">
                    <span className="w-5 h-5 rounded-full flex items-center justify-center text-white text-xs font-bold flex-shrink-0" style={{ backgroundColor: PINK }}>✓</span>
                    <h3 className="font-bold text-gray-900 text-sm sm:text-base">{item.title}</h3>
                  </div>
                  <p className="text-sm text-gray-500 leading-relaxed pl-7">{item.desc}</p>
                </motion.div>
              ))}
            </motion.div>
            <motion.p {...fadeUp(0.15)} className="mt-6 text-sm text-gray-500 leading-relaxed text-center">
              Nelsy is built for independent nail techs working alone. It has no marketplace and no staff calendars. If you are weighing it against other tools, see the <Link to="/best-booking-app-for-nail-techs" className="underline underline-offset-2">best booking apps for nail techs</Link> and the <Link to="/pricing" className="underline underline-offset-2">pricing page</Link>.
            </motion.p>
          </div>
        </section>

        {/* ── Demo link ── */}
        <section className="py-10 px-4 bg-gray-50 border-y border-gray-100">
          <div className="max-w-2xl mx-auto text-center">
            <motion.p {...fadeUp()} className="text-gray-600 text-base mb-3">
              Want to see what a Nelsy booking page looks like to your clients?
            </motion.p>
            <Link to="/demo" className="text-base font-bold underline underline-offset-2" style={{ color: PINK }}>
              View the demo booking page →
            </Link>
          </div>
        </section>

        {/* ── FAQ ── */}
        <section id="faq" className="scroll-mt-20 py-14 sm:py-20 bg-white px-4">
          <div className="max-w-3xl mx-auto">
            <motion.div {...fadeUp()}>
              <h2 style={H2_STYLE} className="mb-6 text-center">Instagram Booking: FAQ</h2>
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
              Your Instagram is already working.<br />Make your bookings work too.
            </motion.h2>
            <motion.p {...fadeUp(0.06)} className="text-lg sm:text-xl text-white/80 mb-8 max-w-lg mx-auto">
              Set up your Nelsy booking page in minutes. Add the link to your bio. Start converting followers into paying clients.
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
              <Link to="/nail-tech-deposits" className="text-sm font-medium text-gray-600 hover:text-gray-900 underline underline-offset-2">
                How to Collect Deposits as a Nail Tech
              </Link>
              <span className="text-gray-300">·</span>
              <Link to="/use-cases/nail-techs" className="text-sm font-medium text-gray-600 hover:text-gray-900 underline underline-offset-2">
                Nelsy for Nail Techs
              </Link>
              <span className="text-gray-300">·</span>
              <Link to="/demo" className="text-sm font-medium text-gray-600 hover:text-gray-900 underline underline-offset-2">
                View demo booking page
              </Link>
            </div>
          </div>
        </section>
      </div>
      <SiteFooter />
    </div>
  );
}
