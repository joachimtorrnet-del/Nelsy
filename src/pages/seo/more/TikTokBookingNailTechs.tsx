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
const ROUTE = '/tiktok-booking-link-for-nail-techs';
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
    q: 'How do I add a booking link to my TikTok bio?',
    a: 'Create your booking page, copy its address, then open "Edit profile" in the TikTok app and look for the field for a website or link. TikTok decides which accounts can add a tappable link and those rules change, so check TikTok\'s current rules for adding a link in its Help Center. If the field is not available to you yet, type your page address as plain text in your bio and say it in your videos.',
  },
  {
    q: 'Can I put a booking link in a TikTok caption?',
    a: 'You can type an address in a caption, but do not count on viewers being able to tap it. Treat the caption as the place to tell people where the link is ("book through the link in my bio") and keep the link itself on your profile.',
  },
  {
    q: 'What should I say in a TikTok video to get bookings?',
    a: 'Say three things, briefly: what the service is called on your booking page, where you are based, and where the link is. For example: "This is my builder gel overlay. I\'m in Leeds, and you can book it from the link in my bio." Keep it to one sentence near the end, once the viewer has seen the result.',
  },
  {
    q: 'My TikTok views come from everywhere. How do I reach local clients?',
    a: 'Say your town out loud, write it on screen and put it in the caption and in your bio. Viewers who live far away will scroll on, and the ones nearby will know immediately that you are an option. Your booking page should also show where you work.',
  },
  {
    q: 'Does Nelsy connect to TikTok or post for me?',
    a: 'No. Nelsy is not connected to your TikTok account and does not post, reply to comments or send messages. It gives you a booking page with its own address. You place that address on your TikTok profile yourself.',
  },
];

const JSON_LD = [
  {
    '@context': 'https://schema.org',
    '@type': 'Article',
    headline: 'TikTok Booking Link for Nail Techs: From a Video to a Booked Appointment',
    description: 'How a nail tech sends TikTok viewers from a video to a booking page: the link on her profile, what to say in the video and what to write in the caption.',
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
      { '@type': 'ListItem', position: 2, name: 'TikTok Booking Link for Nail Techs', item: `https://getnelsy.com${ROUTE}` },
    ],
  },
  {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    mainEntity: FAQ.map((f) => ({ '@type': 'Question', name: f.q, acceptedAnswer: { '@type': 'Answer', text: f.a } })),
  },
];

const TOC_ITEMS = [
  { id: 'viewer-path', label: 'The path from a video to a booking' },
  { id: 'bio-link', label: 'Putting the link on your TikTok profile' },
  { id: 'in-the-video', label: 'What to say in the video' },
  { id: 'caption', label: 'What to write in the caption' },
  { id: 'three-places', label: 'Video, caption, bio: who does what' },
  { id: 'local', label: 'Turning far-away views into local clients' },
  { id: 'landing', label: 'What the viewer should find when she taps' },
  { id: 'measure', label: 'Knowing whether it works' },
  { id: 'faq', label: 'FAQ' },
];

// Example wording only. Town names and services are placeholders to replace with your own.
const VIDEO_LINES: { type: string; line: string; note: string }[] = [
  {
    type: 'Before and after',
    line: '"Six weeks of growth to a fresh infill. This is my Infill with gel polish, bookable from the link in my bio."',
    note: 'Name the service with the exact words used on your booking page, so she recognises it in the menu.',
  },
  {
    type: 'Process video',
    line: '"Full set of almond extensions, start to finish. I\'m based in Cardiff. Link in my bio to book yours."',
    note: 'The town does the filtering for you. Nobody three hundred miles away will message to ask.',
  },
  {
    type: 'Design reveal',
    line: '"She asked for chrome with a French tip. If you want nail art like this, it is called Gel manicure with nail art on my booking page."',
    note: 'Tells the viewer what to choose, which avoids the "how do I book this exact design?" comment.',
  },
];

const PLACES: { place: string; job: string; example: string }[] = [
  {
    place: 'In the video',
    job: 'Create the wish and name the service',
    example: 'Spoken or as text on screen: "Builder gel overlay, Leeds. Link in bio."',
  },
  {
    place: 'In the caption',
    job: 'Repeat the service, the town and where the link is',
    example: '"Builder gel overlay on natural nails. Leeds city centre. Book through the link in my bio."',
  },
  {
    place: 'In your bio',
    job: 'Hold the link and say who you are in one line',
    example: '"Nail tech in Leeds. Gel, builder gel, nail art. Book below."',
  },
];

const H2 = 'text-xl sm:text-2xl font-bold text-gray-900 mb-4';
const P = 'text-gray-600 leading-relaxed mb-4';

export default function TikTokBookingNailTechs() {
  useEffect(() => {
    document.dispatchEvent(new Event('render-complete'));
  }, []);

  return (
    <div className="font-sans min-h-screen bg-white antialiased">
      <SEOMeta
        title="TikTok Booking Link for Nail Techs"
        description="How nail techs turn TikTok views into bookings: a booking link on your profile, what to say in the video, what to write in the caption, with example wording."
        canonical={ROUTE}
        ogType="article"
        jsonLd={JSON_LD}
      />
      <SiteNav />
      <div style={{ paddingTop: 56 }}>
        <Breadcrumb items={[{ label: 'Home', href: '/' }, { label: 'TikTok Booking Link for Nail Techs' }]} />

        {/* ── Hero ── */}
        <section style={{ background: 'linear-gradient(135deg, #FFF7FA 0%, #FFFFFF 60%)' }} className="px-4 pt-10 pb-12">
          <div className="max-w-3xl mx-auto">
            <motion.p initial={{ opacity: 0 }} animate={{ opacity: 1 }}
              style={{ fontSize: 11, fontWeight: 700, letterSpacing: '0.14em', color: PINK, marginBottom: 12, textTransform: 'uppercase' }}>
              TIKTOK → BOOKED APPOINTMENTS · UPDATED 1 DECEMBER 2026
            </motion.p>
            <motion.h1 initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.45 }}
              style={{ fontSize: 'clamp(1.9rem, 5.5vw, 3rem)', fontWeight: 900, color: '#0D0D0D', lineHeight: 1.08, letterSpacing: '-0.03em', marginBottom: 16 }}>
              A TikTok Booking Link for Nail Techs
            </motion.h1>
            <motion.p initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.1 }}
              className="text-base sm:text-lg text-gray-500 leading-relaxed mb-7">
              A video of a perfect set can be watched by thousands of people and book nobody, because the viewer had no idea where you work or how to get an appointment. This guide covers the missing steps: the link on your profile, the sentence in the video and the line in the caption.
            </motion.p>
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.2 }}>
              <SeoCTA label="Create my booking link →" position="hero" />
            </motion.div>
            <p className="mt-4 text-sm text-gray-400">{TRIAL_DAYS}-day free trial · No card needed to start</p>
          </div>
        </section>

        {/* ── Main content ── */}
        <section className="py-10 px-4">
          <div className="max-w-3xl mx-auto space-y-14">

            <ShortAnswer>
              A TikTok booking link for nail techs is a booking page address placed on your TikTok profile, so a viewer can go from a video to a booked appointment. Nelsy gives you that page: services with price and duration, a deposit or full payment at booking, and an email reminder 24 hours before. Nelsy is not connected to TikTok: you add the link yourself.
            </ShortAnswer>

            <TableOfContents items={TOC_ITEMS} />

            <div id="viewer-path" className="scroll-mt-20">
              <motion.div {...fadeUp()}>
                <h2 className={H2}>The path from a video to a booking</h2>
                <p className={P}>
                  Someone who watches your video on TikTok is usually not on your profile. She is in a feed of videos, yours appeared between two others, and she has never heard of you. To become a client she has to take four steps, and she can drop out at each one.
                </p>
                <ol className="space-y-3 mb-4">
                  {[
                    { t: 'She watches', d: 'The nails catch her eye and she stays to the end.' },
                    { t: 'She opens your profile', d: 'Only if something told her there was a reason to.' },
                    { t: 'She taps your link', d: 'Only if she can see one, and understands it is for booking.' },
                    { t: 'She books', d: 'Only if the page shows the service she just saw, a price and a free time.' },
                  ].map((s, i) => (
                    <li key={s.t} className="flex gap-4 items-start">
                      <span className="flex-shrink-0 w-7 h-7 rounded-full text-white text-xs font-bold flex items-center justify-center mt-0.5" style={{ backgroundColor: PINK }}>{i + 1}</span>
                      <p className="text-sm text-gray-600 leading-relaxed"><strong className="text-gray-900">{s.t}.</strong> {s.d}</p>
                    </li>
                  ))}
                </ol>
                <p className="text-gray-600 leading-relaxed">
                  Most nail techs put all their effort into step 1. The bookings are lost in steps 2 to 4. The good news is that those steps are fixed once and then work for every video you post afterwards.
                </p>
              </motion.div>
            </div>

            <div id="bio-link" className="scroll-mt-20">
              <motion.div {...fadeUp()}>
                <h2 className={H2}>Putting the link on your TikTok profile</h2>
                <p className={P}>
                  Your profile is the one place on TikTok where a viewer expects to find a way to reach you. When you create a Nelsy page you get your own page address. That address is what goes on your profile.
                </p>
                <div className="rounded-xl border border-amber-200 bg-amber-50 px-4 py-3 mb-4">
                  <p className="text-xs text-amber-800 leading-relaxed">
                    <strong>Check TikTok's current rules.</strong> TikTok decides which accounts can show a tappable link on their profile, and its conditions change over time. We do not restate them here because we could not confirm them on TikTok's own help pages on 1 December 2026. Look in the TikTok app under "Edit profile", and in TikTok's Help Center, for what applies to your account today.
                  </p>
                </div>
                <p className={P}>If the link field is there, paste your booking page address into it. If it is not available to you yet, you are not stuck:</p>
                <ul className="space-y-2 mb-4 list-disc pl-5 text-sm text-gray-600 leading-relaxed">
                  <li>Type the address as plain text in your bio. It will not be tappable, but a short address can be typed by hand.</li>
                  <li>Say the address, or show it as text on screen, at the end of your videos.</li>
                  <li>If your profile shows your Instagram account, put the booking link in your Instagram bio and tell viewers to book there.</li>
                  <li>Reply to "how do I book?" comments with one clear sentence telling people where the link is.</li>
                </ul>
                <p className="text-gray-600 leading-relaxed">
                  Whatever the route, write a bio line that says what the link is for. "Book your nails below" tells a stranger more than a bare address does.
                </p>
              </motion.div>
            </div>

            <div id="in-the-video" className="scroll-mt-20">
              <motion.div {...fadeUp()}>
                <h2 className={H2}>What to say in the video</h2>
                <p className={P}>
                  You do not need a sales pitch. You need one sentence that answers the three questions in a viewer's head: what is this called, where is this person, and how do I get it? Put it near the end, once she has seen the result and wants it.
                </p>
                <p className="text-gray-500 text-sm mb-4">The lines below are examples to adapt. Replace the towns and service names with your own.</p>
                <div className="space-y-4">
                  {VIDEO_LINES.map((v) => (
                    <div key={v.type} className="bg-white rounded-2xl border border-gray-200 p-5 shadow-sm">
                      <p className="text-xs font-bold tracking-widest text-gray-400 uppercase mb-2">Example · {v.type}</p>
                      <p className="text-sm text-gray-900 font-medium leading-relaxed">{v.line}</p>
                      <p className="text-sm text-gray-500 leading-relaxed mt-2">{v.note}</p>
                    </div>
                  ))}
                </div>
                <p className="mt-5 text-gray-600 leading-relaxed">
                  If you do not like speaking on camera, put the same sentence as text on screen for the last few seconds. Some people watch without sound, so on-screen text is worth adding even when you do speak.
                </p>
              </motion.div>
            </div>

            <div id="caption" className="scroll-mt-20">
              <motion.div {...fadeUp()}>
                <h2 className={H2}>What to write in the caption</h2>
                <p className={P}>
                  The caption is for the viewer who liked the video and is now looking for details. Give her the same three facts in writing: service, place, where the link is. An address typed into a caption may not be tappable, so point to your bio instead of pasting the link.
                </p>
                <div className="rounded-2xl border border-gray-200 bg-gray-50 p-5 mb-4">
                  <p className="text-xs font-bold tracking-widest text-gray-400 uppercase mb-3">Example captions</p>
                  <ul className="space-y-3 text-sm text-gray-700 leading-relaxed">
                    <li>"Short square gel manicure in milky pink. Cardiff. Book through the link in my bio."</li>
                    <li>"Removal and fresh full set, two hours start to finish. Based in Leeds, booking link on my profile."</li>
                    <li>"Chrome French on builder gel. On my booking page it is called Builder gel overlay with nail art. Link in bio."</li>
                  </ul>
                </div>
                <p className="text-gray-600 leading-relaxed">
                  Notice what is missing: "DM to book". Sending viewers to your messages turns one video into dozens of conversations about dates and prices. A link lets each of them see your free times and book in the time it would take you to reply.
                </p>
              </motion.div>
            </div>

            <div id="three-places" className="scroll-mt-20">
              <motion.div {...fadeUp()}>
                <h2 className={H2}>Video, caption, bio: who does what</h2>
                <div className="overflow-x-auto -mx-4 sm:mx-0">
                  <div className="min-w-[580px] sm:min-w-0 px-4 sm:px-0">
                    <div className="rounded-2xl overflow-hidden border border-gray-200 shadow-sm">
                      <table className="w-full border-collapse text-left">
                        <caption className="sr-only">The job of the video, the caption and the bio, with example wording</caption>
                        <thead>
                          <tr className="bg-gray-50 border-b border-gray-200">
                            {['Place', 'Its job', 'Example wording'].map((h) => (
                              <th key={h} scope="col" className="px-3 py-3 text-xs font-bold text-gray-500 uppercase tracking-wide">{h}</th>
                            ))}
                          </tr>
                        </thead>
                        <tbody>
                          {PLACES.map((p, i) => (
                            <tr key={p.place} className={`border-b border-gray-100 last:border-0 align-top ${i % 2 === 0 ? 'bg-white' : 'bg-gray-50/30'}`}>
                              <th scope="row" className="px-3 py-3.5 text-sm font-semibold text-gray-900">{p.place}</th>
                              <td className="px-3 py-3.5 text-xs sm:text-sm text-gray-600">{p.job}</td>
                              <td className="px-3 py-3.5 text-xs sm:text-sm text-gray-600">{p.example}</td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  </div>
                </div>
                <p className="mt-4 text-sm text-gray-500 leading-relaxed">
                  The thread running through all three, and your booking page, is the service name. If the video says "builder gel overlay" and the menu says "BIAB", the viewer has to guess. Use one name everywhere.
                </p>
              </motion.div>
            </div>

            <div id="local" className="scroll-mt-20">
              <motion.div {...fadeUp()}>
                <h2 className={H2}>Turning far-away views into local clients</h2>
                <p className={P}>
                  A video can travel a long way from your studio. That is flattering and, for a business that needs people to sit at your desk, mostly useless. A viewer in another country cannot book you however much she loves the set.
                </p>
                <p className="text-gray-600 leading-relaxed">
                  You cannot choose who sees a video, but you can make it obvious who it is for. Say your town. Write it on screen. Put it in the caption and in your bio. A local viewer then goes from "pretty" to "I could actually go there", which is the thought that leads to a booking.
                </p>
              </motion.div>
            </div>

            <div id="landing" className="scroll-mt-20">
              <motion.div {...fadeUp()}>
                <h2 className={H2}>What the viewer should find when she taps</h2>
                <p className={P}>
                  She arrives from a video, on her phone, with about ten seconds of patience. The page has to confirm she is in the right place and let her finish without asking you anything.
                </p>
                <ul className="space-y-3 mb-4">
                  {[
                    { t: 'Your photos and your name', d: 'The page should look like the account she just left. A Nelsy page uses your photos and colours, not a marketplace listing with other nail techs next to you.' },
                    { t: 'The service from the video, with its price', d: 'Named the same way, with its duration. Prices show in your own currency.' },
                    { t: 'Real free times', d: 'She picks a slot inside your opening hours, at 23:00 on a Sunday if that is when she saw the video.' },
                    { t: 'A deposit, if you want one', d: 'A stranger from a video has no history with you. Asking for a deposit or full payment at booking is a fair way to check she is serious.' },
                  ].map((item) => (
                    <li key={item.t} className="flex gap-3 items-start">
                      <span className="flex-shrink-0 w-2 h-2 rounded-full mt-2.5" style={{ backgroundColor: PINK }} />
                      <div>
                        <p className="font-semibold text-gray-900 text-sm">{item.t}</p>
                        <p className="text-sm text-gray-500 leading-relaxed mt-0.5">{item.d}</p>
                      </div>
                    </li>
                  ))}
                </ul>
                <p className="text-gray-600 leading-relaxed">
                  After booking she gets a confirmation by email and an email reminder 24 hours before. See what such a page looks like on the{' '}
                  <Link to="/demo" className="underline underline-offset-2 font-medium" style={{ color: PINK }}>demo booking page</Link>, and read more on deposits in our{' '}
                  <Link to="/nail-tech-deposits" className="underline underline-offset-2 font-medium" style={{ color: PINK }}>deposit guide for nail techs</Link>.
                </p>
              </motion.div>
            </div>

            <div id="measure" className="scroll-mt-20">
              <motion.div {...fadeUp()}>
                <h2 className={H2}>Knowing whether it works</h2>
                <p className={P}>
                  Views and likes tell you a video was enjoyed. They do not tell you whether it filled your diary. For that you need to look at the other end of the path.
                </p>
                <p className={P}>
                  Nelsy's analytics show your page visits, your bookings, the money collected and your traffic sources. After you post, compare: did visits to your page rise, and did bookings follow? A video with modest views that brings three bookings is doing a better job for your business than a popular one that brings none.
                </p>
                <p className="text-gray-600 leading-relaxed">
                  Keep a simple note of which kind of video came before each jump in visits. After a month you will know what to film more of. The same booking link works on Instagram, which we cover separately in{' '}
                  <Link to="/instagram-booking-for-nail-techs" className="underline underline-offset-2 font-medium" style={{ color: PINK }}>Instagram booking for nail techs</Link>.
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
              Give your next video somewhere to send people.
            </motion.h2>
            <motion.p {...fadeUp(0.06)} className="text-base sm:text-lg text-white/80 mb-8 max-w-lg mx-auto">
              One booking page for your TikTok and Instagram profiles: your services, your prices, your free times.
            </motion.p>
            <motion.div {...fadeUp(0.12)}>
              <SeoCTA label={`Start your ${TRIAL_DAYS}-day free trial →`} position="footer_cta" variant="primary-dark" />
            </motion.div>
            <motion.p {...fadeUp(0.18)} className="mt-5 text-xs text-white/60">
              No card needed to start · Then {MONTHLY} a month, or {YEARLY} a month billed yearly · 0% Nelsy commission
            </motion.p>
          </div>
        </section>

        {/* ── Related ── */}
        <section className="py-10 px-4 bg-white border-t border-gray-100">
          <div className="max-w-3xl mx-auto">
            <p className="text-xs font-bold tracking-widest text-gray-400 uppercase mb-4">KEEP READING</p>
            <div className="flex flex-wrap gap-3">
              {[
                { to: '/instagram-booking-for-nail-techs', label: 'Instagram Booking for Nail Techs' },
                { to: '/nail-tech-deposits', label: 'Deposits for Nail Techs' },
                { to: '/use-cases/nail-techs', label: 'Nelsy for Nail Techs' },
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
