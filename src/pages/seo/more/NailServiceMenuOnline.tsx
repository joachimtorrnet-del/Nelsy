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
const ROUTE = '/nail-service-menu-online';

const fadeUp = (delay = 0) => ({
  initial: { opacity: 0, y: 16 },
  whileInView: { opacity: 1, y: 0 },
  viewport: { once: true },
  transition: { duration: 0.45, delay },
} as const);

// One list for the page and for the structured data, so the two can never disagree.
const FAQ: { q: string; a: string }[] = [
  {
    q: 'What should a nail tech price list include?',
    a: 'For each service: a name a client understands, how long it takes, the price, and what she pays when she books (nothing, a deposit or the full amount). A one-line description helps when the name alone could be misread, for example to say whether removal is included.',
  },
  {
    q: 'Should I show my prices online?',
    a: 'Yes, if you want fewer "how much?" messages and clients who arrive knowing what they will pay. A visible price also filters: the people who book have already accepted it. If a price truly depends on the design, show a starting price and say what makes it go up.',
  },
  {
    q: 'How do I list add-ons like nail art, removal or French tips?',
    a: 'Give each add-on its own line in your menu with its own extra time and price, instead of hiding it in a note under another service. For the combinations clients ask for most, you can also create a ready-made service such as "Gel manicure with French tips" so the time booked is right.',
  },
  {
    q: 'How many services should my menu have?',
    a: 'Enough to cover what you actually do each week, and no more. If two lines differ only by a detail the client cannot judge herself, merge them. A menu a new client can read on her phone in under a minute gets more bookings than a complete catalogue.',
  },
  {
    q: 'How much should I charge for a gel manicure?',
    a: 'This page does not give price recommendations, and the prices in its examples are placeholders. Your price depends on your costs, the time the service takes you, your experience and what clients in your area pay. Work from your own numbers.',
  },
  {
    q: 'Can I put my service menu on Nelsy?',
    a: `Yes. On your Nelsy booking page each service has a name, a duration and a price shown in your own currency, and you choose for each one between pay on arrival, a deposit or full payment at booking. You can try it free for ${TRIAL_DAYS} days without a card.`,
  },
];

const JSON_LD = [
  {
    '@context': 'https://schema.org',
    '@type': 'Article',
    headline: 'Nail Service Menu Online: How to Write a Clear Price List',
    description: 'How a nail tech puts a clear service menu and price list online: names, durations, prices, deposits and add-ons, with example wording.',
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
      { '@type': 'ListItem', position: 2, name: 'Nail Service Menu Online', item: `https://getnelsy.com${ROUTE}` },
    ],
  },
  {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    mainEntity: FAQ.map((f) => ({ '@type': 'Question', name: f.q, acceptedAnswer: { '@type': 'Answer', text: f.a } })),
  },
];

const TOC_ITEMS = [
  { id: 'why', label: 'Why your price list belongs online' },
  { id: 'anatomy', label: 'The four parts of a service line' },
  { id: 'names', label: 'Names a new client understands' },
  { id: 'durations', label: 'Durations that match your real day' },
  { id: 'prices', label: 'Prices: fixed, or "from"' },
  { id: 'add-ons', label: 'Add-ons as their own services' },
  { id: 'example-menu', label: 'An example menu' },
  { id: 'mistakes', label: 'Four things that make a menu hard to book from' },
  { id: 'faq', label: 'FAQ' },
];

const NAME_PAIRS: { before: string; after: string; why: string }[] = [
  {
    before: 'BIAB O/L',
    after: 'Builder gel overlay on natural nails',
    why: 'Abbreviations are for people already in the trade. A first-time client searches for words she knows.',
  },
  {
    before: 'The Signature',
    after: 'Gel manicure with cuticle care',
    why: 'A brand name says nothing about what happens at the desk. Keep it as a subtitle if you love it.',
  },
  {
    before: 'Infills',
    after: 'Infill for extensions (2 to 3 weeks of growth)',
    why: 'The bracket tells her whether this is the right line for her nails, before she picks a time.',
  },
  {
    before: 'Extras',
    after: 'Removal of gel polish, French tips, Nail art',
    why: 'One vague line becomes three lines, each with its own time and price.',
  },
];

// Example menu only. Durations and prices are placeholders, not recommendations and not market data.
const EXAMPLE_MENU: { name: string; duration: string; price: string; atBooking: string; note: string }[] = [
  {
    name: 'Gel manicure',
    duration: '45 min',
    price: '$35',
    atBooking: 'Pay on arrival',
    note: 'Shape, cuticle care and gel polish in one colour.',
  },
  {
    name: 'Builder gel overlay on natural nails',
    duration: '1 h 15',
    price: '$50',
    atBooking: '$10 deposit',
    note: 'Strengthening layer and gel colour. Removal not included.',
  },
  {
    name: 'Full set of extensions',
    duration: '2 h',
    price: '$70',
    atBooking: '$20 deposit',
    note: 'Short to medium length, any shape, one colour.',
  },
  {
    name: 'Infill for extensions',
    duration: '1 h 30',
    price: '$50',
    atBooking: '$10 deposit',
    note: 'For sets done by me, 2 to 3 weeks of growth.',
  },
  {
    name: 'Add-on: removal of gel polish',
    duration: '+ 20 min',
    price: '$10',
    atBooking: 'Pay on arrival',
    note: 'Book this if you arrive with product on your nails.',
  },
  {
    name: 'Add-on: French tips',
    duration: '+ 15 min',
    price: '$10',
    atBooking: 'Pay on arrival',
    note: 'Classic or coloured, all ten nails.',
  },
  {
    name: 'Add-on: nail art',
    duration: '+ 30 min',
    price: 'From $15',
    atBooking: 'Pay on arrival',
    note: 'Simple designs on up to four nails. Send me your inspiration photo.',
  },
  {
    name: 'Single nail repair',
    duration: '15 min',
    price: '$5',
    atBooking: 'Pay on arrival',
    note: 'One broken or lifted nail between appointments.',
  },
];

const MISTAKES: { title: string; detail: string }[] = [
  {
    title: 'A photo of a printed price list',
    detail: 'It looks pretty in a highlight and is unreadable on a small screen. It also cannot be booked from, and you have to remake the image every time a price changes.',
  },
  {
    title: '"Prices on request"',
    detail: 'A client who has to ask will often not ask. If you cannot give a fixed price, give a starting price and the reason it varies.',
  },
  {
    title: 'Thirty near-identical lines',
    detail: 'Short, medium, long and extra-long versions of every service turn a menu into a spreadsheet. Group them, or handle length as one add-on.',
  },
  {
    title: 'Conditions hidden in a caption',
    detail: 'Your deposit and cancellation rules should be visible where the client books, not three scrolls down an old post.',
  },
];

const H2 = 'text-xl sm:text-2xl font-bold text-gray-900 mb-4';
const P = 'text-gray-600 leading-relaxed mb-4';

export default function NailServiceMenuOnline() {
  useEffect(() => {
    document.dispatchEvent(new Event('render-complete'));
  }, []);

  return (
    <div className="font-sans min-h-screen bg-white antialiased">
      <SEOMeta
        title="Nail Service Menu Online: Price List Guide"
        description="How to put your nail tech price list online: clear service names, durations, prices, deposits and add-ons as their own services, with example menu wording."
        canonical={ROUTE}
        ogType="article"
        jsonLd={JSON_LD}
      />
      <SiteNav />
      <div style={{ paddingTop: 56 }}>
        <Breadcrumb items={[{ label: 'Home', href: '/' }, { label: 'Nail Service Menu Online' }]} />

        {/* ── Hero ── */}
        <section style={{ background: 'linear-gradient(135deg, #FFF7FA 0%, #FFFFFF 60%)' }} className="px-4 pt-10 pb-12">
          <div className="max-w-3xl mx-auto">
            <motion.p initial={{ opacity: 0 }} animate={{ opacity: 1 }}
              style={{ fontSize: 11, fontWeight: 700, letterSpacing: '0.14em', color: PINK, marginBottom: 12, textTransform: 'uppercase' }}>
              SERVICE MENU GUIDE · UPDATED 1 DECEMBER 2026
            </motion.p>
            <motion.h1 initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.45 }}
              style={{ fontSize: 'clamp(1.9rem, 5.5vw, 3rem)', fontWeight: 900, color: '#0D0D0D', lineHeight: 1.08, letterSpacing: '-0.03em', marginBottom: 16 }}>
              Your Nail Service Menu and Price List, Online
            </motion.h1>
            <motion.p initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.1 }}
              className="text-base sm:text-lg text-gray-500 leading-relaxed">
              A good menu answers "what do you do, how long does it take and how much is it?" before anyone has to ask. This guide shows how to write each line: the name, the duration, the price, the deposit and the add-ons, with example wording you can adapt.
            </motion.p>
          </div>
        </section>

        {/* ── Main content ── */}
        <section className="py-10 px-4">
          <div className="max-w-3xl mx-auto space-y-14">

            <ShortAnswer>
              An online nail service menu should give, for each service, a name a client understands, how long it takes, the price, and what she pays when she books. On a Nelsy booking page each service has a name, a photo, a duration and a price in your own currency, and you choose for each one between pay on arrival, a deposit or full payment at booking.
            </ShortAnswer>

            <TableOfContents items={TOC_ITEMS} />

            <div id="why" className="scroll-mt-20">
              <motion.div {...fadeUp()}>
                <h2 className={H2}>Why your price list belongs online</h2>
                <p className={P}>
                  Count how many times this week someone has written "hi, how much for a full set?". Each of those messages is a person who was interested enough to ask and now has to wait for you to finish your client, find your phone and type the same answer again.
                </p>
                <p className={P}>
                  A menu that lives on a page solves three things at once. The question is answered at midnight as well as at midday. Every client reads the same price, so nobody feels she was quoted differently from her friend. And the person who goes on to book has already seen the cost and agreed to it, which makes the moment of paying at your desk much lighter.
                </p>
                <p className="text-gray-600 leading-relaxed">
                  The menu on your booking page is also the list clients choose from when they book. That is why wording matters: a line she misunderstands becomes an appointment of the wrong length.
                </p>
              </motion.div>
            </div>

            <div id="anatomy" className="scroll-mt-20">
              <motion.div {...fadeUp()}>
                <h2 className={H2}>The four parts of a service line</h2>
                <div className="grid sm:grid-cols-2 gap-4">
                  {[
                    { t: '1. The name', d: 'What the service is, in the words a client would use to describe it to a friend.' },
                    { t: '2. The duration', d: 'How long she will be in your chair. It also decides which times your page offers.' },
                    { t: '3. The price', d: 'One amount in your currency, or a starting amount when the work varies.' },
                    { t: '4. What she pays at booking', d: 'Nothing, a deposit or the full price. On Nelsy you set this service by service.' },
                  ].map((item) => (
                    <div key={item.t} className="rounded-2xl p-5 border border-gray-100 bg-gray-50">
                      <h3 className="font-bold text-gray-900 text-sm mb-1">{item.t}</h3>
                      <p className="text-sm text-gray-500 leading-relaxed">{item.d}</p>
                    </div>
                  ))}
                </div>
                <p className="mt-5 text-gray-600 leading-relaxed">
                  A short description is an optional fifth part. Use it to settle the one doubt the name leaves open: is removal included, how many nails of art, is this for natural nails or extensions.
                </p>
              </motion.div>
            </div>

            <div id="names" className="scroll-mt-20">
              <motion.div {...fadeUp()}>
                <h2 className={H2}>Names a new client understands</h2>
                <p className={P}>
                  You know your services by their trade names. A new client knows what she saw in a photo. Write the menu for her. The pairs below are examples of the same service named twice.
                </p>
                <div className="space-y-3">
                  {NAME_PAIRS.map((pair) => (
                    <div key={pair.before} className="bg-white rounded-xl border border-gray-200 p-4">
                      <p className="text-xs font-bold tracking-widest text-gray-400 uppercase mb-2">Example</p>
                      <p className="text-sm text-gray-400 line-through">{pair.before}</p>
                      <p className="text-sm font-semibold text-gray-900 mt-0.5">{pair.after}</p>
                      <p className="text-sm text-gray-500 leading-relaxed mt-1.5">{pair.why}</p>
                    </div>
                  ))}
                </div>
              </motion.div>
            </div>

            <div id="durations" className="scroll-mt-20">
              <motion.div {...fadeUp()}>
                <h2 className={H2}>Durations that match your real day</h2>
                <p className={P}>
                  The duration you type is a promise to two people. To the client, it is how long to tell her babysitter. To yourself, it is how much of your day the booking takes. Write the time the service takes on an ordinary day, with a client who chats, not your personal record.
                </p>
                <p className={P}>
                  Time yourself for a week if you are unsure. Note when the client sits down and when she stands up. You may find your "one hour" overlay is reliably an hour and twenty, which explains why your afternoons run late.
                </p>
                <p className="text-gray-600 leading-relaxed">
                  Cleaning between clients does not belong in the service duration. On Nelsy that is what the buffer between appointments is for: a gap kept free after each booking, set once for your whole diary.
                </p>
              </motion.div>
            </div>

            <div id="prices" className="scroll-mt-20">
              <motion.div {...fadeUp()}>
                <h2 className={H2}>Prices: fixed, or "from"</h2>
                <p className={P}>
                  A fixed price is the easiest thing to book. Use one wherever the work is predictable: a manicure in one colour, a standard infill, a removal.
                </p>
                <p className={P}>
                  Use "from" only where the work really varies, and say what moves the price. "Nail art, from [your price], depending on the number of nails and the detail" is clear. A bare "from" on every line reads as "I will tell you the real price when you are in the chair", and it brings back the messages you wanted to avoid.
                </p>
                <p className={P}>
                  If you ask for a deposit, state the amount on the line and say that it comes off the total. "Deposit [amount], deducted from the price on the day" removes the most common worry, which is paying twice. Our{' '}
                  <Link to="/nail-tech-deposits" className="underline underline-offset-2 font-medium" style={{ color: PINK }}>guide to deposits for nail techs</Link> covers how to choose the amount and word the policy.
                </p>
                <p className="text-gray-600 leading-relaxed">
                  What this page will not do is tell you what to charge. Your prices come from your own costs, the time each service takes you and your local clients. No table on the internet knows those better than you do.
                </p>
              </motion.div>
            </div>

            <div id="add-ons" className="scroll-mt-20">
              <motion.div {...fadeUp()}>
                <h2 className={H2}>Add-ons as their own services</h2>
                <p className={P}>
                  Add-ons are where menus usually go wrong. They sit in a footnote ("removal extra, art extra"), the client does not see it, and she turns up with another salon's acrylics to soak off in a slot that had no time for it.
                </p>
                <p className={P}>
                  The fix is to treat every add-on as a real line in your menu, with its own name, its own extra time and its own price. Typical candidates:
                </p>
                <ul className="space-y-2 mb-4 list-disc pl-5 text-sm text-gray-600 leading-relaxed">
                  <li>Removal of gel polish, and removal of extensions done elsewhere</li>
                  <li>French tips</li>
                  <li>Nail art, by level of detail or number of nails</li>
                  <li>Extra length</li>
                  <li>A single nail repair</li>
                </ul>
                <p className={P}>
                  Start the name with "Add-on:" so a client scanning the list sees at once that it goes with a main service. In the description, tell her when to choose it: "Book this if you arrive with product on your nails."
                </p>
                <p className="text-gray-600 leading-relaxed">
                  For the pairings you do every day, save your clients a decision and create the combined service as well: "Gel manicure with French tips", "Full set with removal". One line, one correct duration, one price.
                </p>
              </motion.div>
            </div>

            <div id="example-menu" className="scroll-mt-20">
              <motion.div {...fadeUp()}>
                <h2 className={H2}>An example menu</h2>
                <div className="rounded-xl border border-amber-200 bg-amber-50 px-4 py-3 mb-5">
                  <p className="text-xs text-amber-800 leading-relaxed">
                    <strong>Example only.</strong> This menu shows wording and layout. The durations and prices are placeholders chosen to be easy to read. They are not recommendations, not averages and not market data. Replace every number with your own.
                  </p>
                </div>
                <div className="overflow-x-auto -mx-4 sm:mx-0">
                  <div className="min-w-[680px] sm:min-w-0 px-4 sm:px-0">
                    <div className="rounded-2xl overflow-hidden border border-gray-200 shadow-sm">
                      <table className="w-full border-collapse text-left">
                        <caption className="sr-only">Example nail service menu with placeholder durations and prices, for illustration only</caption>
                        <thead>
                          <tr className="bg-gray-50 border-b border-gray-200">
                            {['Service (example)', 'Duration', 'Price', 'At booking', 'Description'].map((h) => (
                              <th key={h} scope="col" className="px-3 py-3 text-xs font-bold text-gray-500 uppercase tracking-wide">{h}</th>
                            ))}
                          </tr>
                        </thead>
                        <tbody>
                          {EXAMPLE_MENU.map((s, i) => (
                            <tr key={s.name} className={`border-b border-gray-100 last:border-0 align-top ${i % 2 === 0 ? 'bg-white' : 'bg-gray-50/30'}`}>
                              <th scope="row" className="px-3 py-3.5 text-sm font-semibold text-gray-900">{s.name}</th>
                              <td className="px-3 py-3.5 text-xs sm:text-sm text-gray-600 whitespace-nowrap">{s.duration}</td>
                              <td className="px-3 py-3.5 text-xs sm:text-sm text-gray-600 whitespace-nowrap">{s.price}</td>
                              <td className="px-3 py-3.5 text-xs sm:text-sm text-gray-600">{s.atBooking}</td>
                              <td className="px-3 py-3.5 text-xs sm:text-sm text-gray-600">{s.note}</td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  </div>
                </div>
                <p className="mt-4 text-sm text-gray-500 leading-relaxed">
                  Look at the order: the services most clients book come first, add-ons are grouped together, and the small repair sits last. A new client finds her line within the first three.
                </p>
              </motion.div>
            </div>

            <div id="mistakes" className="scroll-mt-20">
              <motion.div {...fadeUp()}>
                <h2 className={H2}>Four things that make a menu hard to book from</h2>
                <div className="space-y-4">
                  {MISTAKES.map((m) => (
                    <div key={m.title} className="flex gap-4 items-start">
                      <span className="flex-shrink-0 w-2 h-2 rounded-full mt-2.5" style={{ backgroundColor: PINK }} />
                      <div>
                        <h3 className="font-semibold text-gray-900 text-sm">{m.title}</h3>
                        <p className="text-sm text-gray-500 leading-relaxed mt-0.5">{m.detail}</p>
                      </div>
                    </div>
                  ))}
                </div>
                <p className="mt-5 text-gray-600 leading-relaxed">
                  When your menu is written, read it on your phone as if you had never met yourself. Better still, hand the phone to a friend who does not do nails and ask her to book a full set with French tips. Where she hesitates, rewrite. You can see a finished menu on the{' '}
                  <Link to="/demo" className="underline underline-offset-2 font-medium" style={{ color: PINK }}>demo booking page</Link>, and{' '}
                  <Link to="/use-cases/nail-techs" className="underline underline-offset-2 font-medium" style={{ color: PINK }}>how nail techs use Nelsy</Link> day to day.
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
              Put your menu where clients can book from it.
            </motion.h2>
            <motion.p {...fadeUp(0.06)} className="text-base sm:text-lg text-white/80 mb-8 max-w-lg mx-auto">
              Services, durations and prices in your own currency, on a booking page with your photos and colours.
            </motion.p>
            <motion.div {...fadeUp(0.12)}>
              <SeoCTA label={`Start your ${TRIAL_DAYS}-day free trial →`} position="footer_cta" variant="primary-dark" />
            </motion.div>
            <motion.p {...fadeUp(0.18)} className="mt-5 text-xs text-white/60">
              No card needed to start · Cancel anytime · 0% Nelsy commission
            </motion.p>
          </div>
        </section>

        {/* ── Related ── */}
        <section className="py-10 px-4 bg-white border-t border-gray-100">
          <div className="max-w-3xl mx-auto">
            <p className="text-xs font-bold tracking-widest text-gray-400 uppercase mb-4">KEEP READING</p>
            <div className="flex flex-wrap gap-3">
              {[
                { to: '/nail-tech-deposits', label: 'Deposits for Nail Techs' },
                { to: '/instagram-booking-for-nail-techs', label: 'Instagram Booking for Nail Techs' },
                { to: '/use-cases/nail-techs', label: 'Nelsy for Nail Techs' },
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
