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
const ROUTE = '/nail-tech-website';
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
    q: 'Do I need a website as a nail tech?',
    a: 'You need one place online where a client can see your services, prices and work, and book. For most independent nail techs a booking page covers that. A full multi-page website becomes worth it when you want things a single page cannot do, such as a blog, long text about your training, or pages written to rank in search engines.',
  },
  {
    q: 'Is a Nelsy booking page a real website?',
    a: 'It is a real web page with its own link that anyone can open in a browser, with your photos, colours, services and booking. It is not a multi-page website. There is no blog, no separate About or Gallery pages and no page builder for free-form layouts. We would rather be clear about that than oversell it.',
  },
  {
    q: 'What should a nail tech website include?',
    a: 'Your name and area, photos of recent work, a service menu with prices and durations, your opening hours, your booking and cancellation rules, and a way to book. If a visitor has to message you to learn any of those, the site is not finished.',
  },
  {
    q: 'Can I have a full website and a booking page together?',
    a: 'Yes, and it is a common setup. The website carries your story, gallery and articles, and its "Book now" button links to your booking page. Your Instagram bio can then point straight to the booking page, since social visitors mostly want to book.',
  },
  {
    q: 'How long does it take to set up a booking page?',
    a: 'Usually a single sitting, if you have your price list and a few good photos ready. You choose a template, add photos and colours, enter each service with its duration and price, and set your opening hours. There is no domain to buy and no hosting to configure.',
  },
  {
    q: 'What does a Nelsy booking page cost?',
    a: `One plan: $${PLANS.independent.monthly} a month, or $${PLANS.independent.yearly} a month billed yearly ($${PLANS.independent.yearlyTotal} a year). There is a ${TRIAL_DAYS}-day free trial with no card needed to start, and Nelsy takes 0% commission on bookings. Standard payment processing fees apply to online payments.`,
  },
];

const JSON_LD = [
  {
    '@context': 'https://schema.org',
    '@type': 'Article',
    headline: 'Nail Tech Website: Booking Page or Full Site?',
    description: 'What clients look for on a nail tech website, when a booking page with services, prices, photos and booking is enough, and when a full multi-page site is worth building.',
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
      { '@type': 'ListItem', position: 2, name: 'Nail Tech Website', item: `https://getnelsy.com${ROUTE}` },
    ],
  },
  {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    mainEntity: FAQ.map((f) => ({ '@type': 'Question', name: f.q, acceptedAnswer: { '@type': 'Answer', text: f.a } })),
  },
];

const TOC_ITEMS = [
  { id: 'five-questions', label: 'The five questions a visitor wants answered' },
  { id: 'full-website', label: 'Route A: building a full website' },
  { id: 'booking-page', label: 'Route B: a booking page as your website' },
  { id: 'comparison', label: 'Booking page vs full website' },
  { id: 'honest-limits', label: 'What a booking page is not' },
  { id: 'checklist', label: 'Checklist: what to put on your page' },
  { id: 'both', label: 'Using both together' },
  { id: 'faq', label: 'FAQ' },
];

const QUESTIONS: { q: string; a: string }[] = [
  { q: 'Is her work the style I want?', a: 'Answered by photos. Recent, well lit, your own hands and your own sets.' },
  { q: 'Does she do the service I need?', a: 'Answered by a menu. "Gel-X full set", "builder gel infill", "removal" are searched for by name.' },
  { q: 'What will it cost and how long will I be there?', a: 'Answered by a price and a duration next to each service.' },
  { q: 'When can she fit me in?', a: 'Answered by live availability, not by "message for appointments".' },
  { q: 'How do I book, and what are the rules?', a: 'Answered by a booking step, with your deposit and cancellation terms shown before she commits.' },
];

const COMPARISON: { row: string; page: string; site: string }[] = [
  { row: 'Structure', page: 'One page with its own link', site: 'Several pages under your own domain' },
  { row: 'Services, prices, photos', page: 'Yes, built in', site: 'Yes, if you build the pages' },
  { row: 'Online booking', page: 'Built in', site: 'Needs a booking tool added or linked' },
  { row: 'Deposits and payments', page: 'Per service, through Stripe', site: 'Depends on the booking tool you connect' },
  { row: 'Blog and long articles', page: 'No', site: 'Yes' },
  { row: 'Free-form design', page: 'Templates, your photos and colours', site: 'As flexible as the builder or developer allows' },
  { row: 'Upkeep', page: 'Update a price or photo in a minute', site: 'Domain, hosting or builder plan, and content to maintain' },
  { row: 'Best when', page: 'Clients come from Instagram, TikTok or word of mouth', site: 'You want to publish content and be found through search' },
];

const CHECKLIST: { item: string; why: string }[] = [
  { item: 'A clear name and area', why: '"Nails by Dani, Manchester Northern Quarter" tells a visitor in two seconds whether you are near enough.' },
  { item: 'Six to ten strong photos', why: 'Show range: a short natural set, a long Gel-X set, some art, a clean infill. Skip anything older than your current standard.' },
  { item: 'Every service, named the way clients say it', why: 'Write "Gel-X full set", not "Extensions A". Add the duration so nobody books a lunch break for a two-hour appointment.' },
  { item: 'Prices in full', why: 'Hidden prices produce DMs, not bookings. If art is extra, say from how much.' },
  { item: 'Opening hours that are true', why: 'They follow your time zone. Update them before a holiday, not after someone books into it.' },
  { item: 'Your payment rule for each service', why: 'Pay on arrival, a deposit or full payment at booking. An example: a $15 deposit on a full set, nothing on a removal.' },
  { item: 'Your cancellation terms', why: 'One or two plain sentences. Clients respect rules they saw before booking.' },
];

export default function NailTechWebsite() {
  useEffect(() => {
    document.dispatchEvent(new Event('render-complete'));
  }, []);

  return (
    <div className="font-sans min-h-screen bg-white antialiased">
      <SEOMeta
        title="Nail Tech Website: Booking Page or Full Site? | Nelsy"
        description="Do you need a full nail tech website? See when a booking page with services, prices, photos and online booking is enough, and when a full site is worth it."
        canonical={ROUTE}
        ogType="article"
        jsonLd={JSON_LD}
      />
      <SiteNav />
      <div style={{ paddingTop: 56 }}>
        <Breadcrumb items={[{ label: 'Home', href: '/' }, { label: 'Nail Tech Website' }]} />

        {/* ── Disclosure ── */}
        <div className="bg-amber-50 border-b border-amber-200 px-4 py-3">
          <p className="max-w-6xl mx-auto text-xs text-amber-800 text-center">
            <strong>Transparency:</strong> This page is published by Nelsy, a booking page tool. We compare a booking page with a full website as two approaches, quote no other company's prices, and say below where a full website is the better choice.
          </p>
        </div>

        {/* ── Hero ── */}
        <section style={{ background: 'linear-gradient(135deg, #FFF7FA 0%, #FFFFFF 60%)' }} className="px-4 pt-10 pb-12">
          <div className="max-w-3xl mx-auto">
            <motion.p initial={{ opacity: 0 }} animate={{ opacity: 1 }}
              style={{ fontSize: 11, fontWeight: 700, letterSpacing: '0.14em', color: PINK, marginBottom: 12, textTransform: 'uppercase' }}>
              YOUR ONLINE HOME · UPDATED 1 DECEMBER 2026
            </motion.p>
            <motion.h1 initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.45 }}
              style={{ fontSize: 'clamp(1.9rem, 5.5vw, 3rem)', fontWeight: 900, color: '#0D0D0D', lineHeight: 1.08, letterSpacing: '-0.03em', marginBottom: 16 }}>
              Nail Tech Website: The Page You Actually Need
            </motion.h1>
            <motion.p initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.1 }}
              className="text-base sm:text-lg text-gray-500 leading-relaxed mb-7">
              "I should really get a website" sits on a lot of nail techs' to-do lists for a year. Often the thing they need is smaller: one good page that shows the work, lists the prices and takes the booking. Here is how to tell which one you need, with the limits of each stated plainly.
            </motion.p>
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.2 }}>
              <SeoCTA label="Build my booking page →" position="hero" />
            </motion.div>
          </div>
        </section>

        {/* ── Main content ── */}
        <section className="py-10 px-4">
          <div className="max-w-3xl mx-auto space-y-14">

            <ShortAnswer>
              Most independent nail techs do not need a full website: they need one page online where a client can see the work, the services and the prices, and book. A Nelsy booking page is that page, with your photos, colours, service menu and booking under its own link, and no domain to buy. It is not a multi-page website: there is no blog and no separate About or Gallery pages.
            </ShortAnswer>

            <TableOfContents items={TOC_ITEMS} />

            <div id="five-questions" className="scroll-mt-20">
              <motion.div {...fadeUp()}>
                <h2 className={H2}>The five questions a visitor wants answered</h2>
                <p className={P}>
                  Forget templates and domain names for a moment. Whoever lands on a nail tech's website has come with a short list of questions. A site is good if it answers them quickly, and bad if it does not, however pretty it looks.
                </p>
                <ol className="space-y-3">
                  {QUESTIONS.map((item, i) => (
                    <li key={item.q} className="flex gap-4 items-start">
                      <span className="flex-shrink-0 w-7 h-7 rounded-full text-white font-black text-xs flex items-center justify-center mt-0.5" style={{ backgroundColor: PINK }}>{i + 1}</span>
                      <div>
                        <p className="font-semibold text-gray-900 text-sm">{item.q}</p>
                        <p className="text-sm text-gray-500 leading-relaxed mt-0.5">{item.a}</p>
                      </div>
                    </li>
                  ))}
                </ol>
                <p className="text-gray-600 leading-relaxed mt-5">
                  Notice what is not on the list: an "Our Story" page, a mission statement, a news section. Those are nice to have. The five above are the ones that fill a chair.
                </p>
              </motion.div>
            </div>

            <div id="full-website" className="scroll-mt-20">
              <motion.div {...fadeUp()}>
                <h2 className={H2}>Route A: building a full website</h2>
                <p className={P}>
                  A full website means your own domain name and several pages: Home, Services, Gallery, About, Contact, perhaps a blog. You build it with a website builder or pay someone to build it. It gives you complete freedom over layout and as much room for words as you like.
                </p>
                <p className={P}>
                  It also gives you a project. You choose a builder, buy the domain, write the text for each page, resize photos, check how everything looks on a phone, and come back to it whenever a price changes. And at the end, the site still cannot take a booking on its own. You have to add a booking tool to it or link out to one, so the question of which booking page to use does not go away.
                </p>
                <p className="text-gray-600 leading-relaxed">
                  None of that makes a website a bad idea. It makes it a second step. Many nail techs get more from finishing the booking page first and adding a site later, once they know what they want it to say.
                </p>
              </motion.div>
            </div>

            <div id="booking-page" className="scroll-mt-20">
              <motion.div {...fadeUp()}>
                <h2 className={H2}>Route B: a booking page as your website</h2>
                <p className={P}>
                  The alternative is to treat your booking page as your website. With Nelsy you pick a template, add your photos and colours, and list your services with prices and durations. Clients see your free times and book around the clock. The page has its own link, which goes in your Instagram or TikTok bio and anywhere else that accepts a link.
                </p>
                <p className={P}>
                  Because booking is built in, the page answers all five questions in one scroll. For each service you choose pay on arrival, a deposit or full payment at booking; online payments go through Stripe, directly to you. Stripe is not available in every country, and where it is not, clients still book and pay at the studio. Prices are shown in your own currency.
                </p>
                <p className="text-gray-600 leading-relaxed">
                  Behind the page you get the working parts a website alone would not give you: email confirmations, an email reminder 24 hours before each appointment, a client list with visit history and notes, and analytics on visits and bookings. See how it looks from the client side in the{' '}
                  <Link to="/demo" className={LINK}>demo</Link>.
                </p>
              </motion.div>
            </div>

            <div id="comparison" className="scroll-mt-20">
              <motion.div {...fadeUp()}>
                <h2 className="text-xl sm:text-2xl font-bold text-gray-900 mb-2">Booking page vs full website</h2>
                <p className="text-gray-500 text-sm mb-5">
                  Two approaches side by side. The website column describes websites in general, whichever builder you use.
                </p>
                <div className="overflow-x-auto -mx-4 sm:mx-0">
                  <div className="min-w-[520px] sm:min-w-0 px-4 sm:px-0">
                    <div className="rounded-2xl overflow-hidden border border-gray-200 shadow-sm">
                      <table className="w-full border-collapse text-left">
                        <caption className="sr-only">A Nelsy booking page compared with a full multi-page website for a nail tech</caption>
                        <thead>
                          <tr className="bg-gray-50 border-b border-gray-200">
                            <th scope="col" className="w-1/4 px-4 py-3 text-xs font-bold text-gray-500 uppercase tracking-wide">Aspect</th>
                            <th scope="col" className="px-3 py-3 text-xs font-bold uppercase tracking-wide" style={{ backgroundColor: '#FFF0F8', color: PINK }}>Booking page (Nelsy)</th>
                            <th scope="col" className="px-3 py-3 text-xs font-bold text-gray-500 uppercase tracking-wide">Full website</th>
                          </tr>
                        </thead>
                        <tbody>
                          {COMPARISON.map((r, i) => (
                            <tr key={r.row} className={`border-b border-gray-100 last:border-0 align-top ${i % 2 === 0 ? 'bg-white' : 'bg-gray-50/30'}`}>
                              <th scope="row" className="px-4 py-3.5 text-xs sm:text-sm text-gray-700 font-medium leading-snug">{r.row}</th>
                              <td className="px-3 py-3.5 text-xs sm:text-sm text-gray-600" style={{ backgroundColor: 'rgba(245,43,140,0.03)' }}>{r.page}</td>
                              <td className="px-3 py-3.5 text-xs sm:text-sm text-gray-600">{r.site}</td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  </div>
                </div>
              </motion.div>
            </div>

            <div id="honest-limits" className="scroll-mt-20">
              <motion.div {...fadeUp()}>
                <h2 className={H2}>What a booking page is not</h2>
                <p className={P}>
                  A booking page is not a multi-page website with a blog, and calling it one would mislead you. Here is where the difference bites.
                </p>
                <ul className="space-y-2.5 mb-5">
                  {[
                    'You cannot publish articles. If you want to write "How to make Gel-X last four weeks" and have people find it in a search engine, you need a website with a blog.',
                    'You do not get separate pages for training, press or a long biography.',
                    'You work within templates. You choose photos and colours, but you cannot drag blocks anywhere you like.',
                    'People do not discover the page by browsing Nelsy, because Nelsy is not a marketplace. Visitors arrive from links you share.',
                  ].map((t) => (
                    <li key={t} className="flex items-start gap-2.5 text-sm text-gray-600 leading-relaxed">
                      <span className="flex-shrink-0 text-gray-400 mt-0.5">→</span>
                      {t}
                    </li>
                  ))}
                </ul>
                <p className="text-gray-600 leading-relaxed">
                  So if your plan for growth is to be found by strangers typing a search, through articles and location pages, build the full website. If your clients already come from your social accounts and recommendations, which is the case for many independent nail techs, those limits may never touch you.
                </p>
              </motion.div>
            </div>

            <div id="checklist" className="scroll-mt-20">
              <motion.div {...fadeUp()}>
                <h2 className={H2}>Checklist: what to put on your page</h2>
                <p className={P}>
                  Whichever route you take, the content is the same. Gather these before you start and setup becomes a matter of typing. Names, places and amounts below are examples.
                </p>
                <div className="space-y-3">
                  {CHECKLIST.map((c) => (
                    <div key={c.item} className="flex items-start gap-3 bg-gray-50 rounded-xl p-4 border border-gray-200">
                      <span className="flex-shrink-0 w-5 h-5 rounded-full text-white text-xs font-bold flex items-center justify-center mt-0.5" style={{ backgroundColor: PINK }}>✓</span>
                      <div>
                        <p className="font-semibold text-gray-900 text-sm">{c.item}</p>
                        <p className="text-sm text-gray-500 leading-relaxed mt-0.5">{c.why}</p>
                      </div>
                    </div>
                  ))}
                </div>
                <p className="text-gray-600 leading-relaxed mt-5">
                  Not sure about your prices yet? The{' '}
                  <Link to="/tools" className={LINK}>free tools</Link> include a pricing calculator for nail services.
                </p>
              </motion.div>
            </div>

            <div id="both" className="scroll-mt-20">
              <motion.div {...fadeUp()}>
                <h2 className={H2}>Using both together</h2>
                <p className={P}>
                  The two routes are not rivals. If you already own a website, or build one later, keep it for what it is good at: your story, a large gallery, articles. Make its "Book now" button point to your booking page, so the site never has to handle appointments itself.
                </p>
                <p className="text-gray-600 leading-relaxed">
                  Then give each visitor the shorter path. Someone arriving from a reel wants to book, so your bio links straight to the booking page. Our guide to{' '}
                  <Link to="/instagram-booking-for-nail-techs" className={LINK}>Instagram booking</Link> covers that side, and the{' '}
                  <Link to="/pricing" className={LINK}>pricing page</Link> has the details of the single Nelsy plan.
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
              Cross "get a website" off the list.
            </motion.h2>
            <motion.p {...fadeUp(0.06)} className="text-base sm:text-lg text-white/80 mb-8 max-w-lg mx-auto">
              Services, prices, photos and booking on one page with your name on it. No domain, no hosting, no builder.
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
            <p className="text-xs font-bold tracking-widest text-gray-400 uppercase mb-4">READ NEXT</p>
            <div className="flex flex-wrap gap-3">
              {[
                { to: '/demo', label: 'See a Demo Page' },
                { to: '/instagram-booking-for-nail-techs', label: 'Instagram Booking for Nail Techs' },
                { to: '/tools', label: 'Free Tools' },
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
