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
const ROUTE = '/link-in-bio-for-nail-techs';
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
    q: 'What should a nail tech put in her link in bio?',
    a: 'A page where a client can book. That means your services with prices and durations, photos of your work, your real availability and a way to confirm a time, with a deposit if you ask for one. Anything that does not help someone book, or decide to book, belongs lower down or somewhere else.',
  },
  {
    q: 'Is a generic link-in-bio page enough for a nail tech?',
    a: 'It is enough to list links. It is not enough to take a booking. A list of buttons still sends the client somewhere else to do the real thing, and "DM to book" sends her back into your inbox. If booking is the main action you want, the link should open the booking itself.',
  },
  {
    q: 'Can I use the same link on Instagram and TikTok?',
    a: 'Yes. A Nelsy page has one link that you can put in your Instagram bio, your TikTok bio, story link stickers, WhatsApp replies or a QR code on your desk. Nelsy analytics show page visits, bookings and traffic sources, so you can see which places actually send clients.',
  },
  {
    q: 'Do clients find me through Nelsy?',
    a: 'No. Nelsy is not a marketplace and has no directory. Every client who books arrived from a link you shared. That keeps your clients yours, but it also means Nelsy will not bring you strangers. If you are starting with no audience, a marketplace app may help at first.',
  },
  {
    q: 'What should my Instagram bio say next to the link?',
    a: 'Tell people what the link does and what to expect. For example: "Gel-X and builder gel, Leeds. Book below, deposit required." A direct instruction such as "Book below" works better than a bare link because it removes the guesswork.',
  },
  {
    q: 'How much does a Nelsy link cost?',
    a: `One plan at $${PLANS.independent.monthly} a month, or $${PLANS.independent.yearly} a month billed yearly, with a ${TRIAL_DAYS}-day free trial and no card needed to start. Nelsy takes 0% commission on bookings; standard payment processing fees apply to online payments.`,
  },
];

const JSON_LD = [
  {
    '@context': 'https://schema.org',
    '@type': 'Article',
    headline: 'Link in Bio for Nail Techs: Book in One Tap',
    description: 'Why a generic list of links is not enough for a nail tech, and what the single link in her bio should let a client do: see services, prices and photos, and book.',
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
      { '@type': 'ListItem', position: 2, name: 'Link in Bio for Nail Techs', item: `https://getnelsy.com${ROUTE}` },
    ],
  },
  {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    mainEntity: FAQ.map((f) => ({ '@type': 'Question', name: f.q, acceptedAnswer: { '@type': 'Answer', text: f.a } })),
  },
];

const TOC_ITEMS = [
  { id: 'one-link', label: 'You get one link. Spend it well' },
  { id: 'link-list-problem', label: 'Where a generic link list falls short' },
  { id: 'one-tap', label: 'What your link should let a client do' },
  { id: 'comparison', label: 'Link list vs booking link' },
  { id: 'bio-wording', label: 'What to write around the link' },
  { id: 'where-else', label: 'Other places the link works' },
  { id: 'when-list-is-fine', label: 'When a link list is still the right tool' },
  { id: 'faq', label: 'FAQ' },
];

const ONE_TAP: { title: string; detail: string }[] = [
  { title: 'See what you do', detail: 'Your photos at the top, in your colours. She should recognise the nails she just liked on your feed.' },
  { title: 'Read the menu', detail: 'Gel-X full set, builder gel infill, gel manicure, removal: each with a price and a duration. No "prices in highlights", no PDF to pinch and zoom.' },
  { title: 'See real availability', detail: 'The free times for the service she picked, today, without asking you. If Saturday is full she finds that out herself and picks Tuesday.' },
  { title: 'Confirm the time', detail: 'She enters her details and the slot is hers. Both of you get an email confirmation.' },
  { title: 'Pay what you ask', detail: 'Nothing, a deposit, or the full amount, depending on the rule you set for that service. Online payments go through Stripe, directly to you.' },
  { title: 'Change it later without messaging you', detail: 'Her confirmation email contains a link to reschedule or cancel, within the window you choose.' },
];

const COMPARISON: { row: string; list: string; booking: string }[] = [
  { row: 'What the client sees first', list: 'A stack of buttons', booking: 'Your work, your services and prices' },
  { row: 'How she books', list: 'Taps through to another site, or sends a DM', booking: 'On the same page' },
  { row: 'Availability', list: 'Not shown: she has to ask', booking: 'Live free times for the chosen service' },
  { row: 'Deposit', list: 'Requested by message, paid separately', booking: 'Taken as part of booking, if you require one' },
  { row: 'After booking', list: 'Depends on you remembering', booking: 'Email confirmation, and an email reminder 24 hours before' },
  { row: 'Good for', list: 'Pointing to several unrelated destinations', booking: 'Turning a profile visit into an appointment' },
];

// Example bios only. Places and services are illustrations.
const BIOS: string[] = [
  'Gel-X + builder gel · Leeds city centre · Book below, deposit secures your slot',
  'Natural nail specialist · Home studio in Austin · New clients welcome · Tap to book',
  'Hand-painted sets · Tue to Sat · January diary open · Booking link below',
];

export default function LinkInBioNailTechs() {
  useEffect(() => {
    document.dispatchEvent(new Event('render-complete'));
  }, []);

  return (
    <div className="font-sans min-h-screen bg-white antialiased">
      <SEOMeta
        title="Link in Bio for Nail Techs: Book in One Tap | Nelsy"
        description="Link in bio for nail techs: why a generic list of links loses bookings, and what your one link should let a client do, from prices and photos to a booked slot."
        canonical={ROUTE}
        ogType="article"
        jsonLd={JSON_LD}
      />
      <SiteNav />
      <div style={{ paddingTop: 56 }}>
        <Breadcrumb items={[{ label: 'Home', href: '/' }, { label: 'Link in Bio for Nail Techs' }]} />

        {/* ── Disclosure ── */}
        <div className="bg-amber-50 border-b border-amber-200 px-4 py-3">
          <p className="max-w-6xl mx-auto text-xs text-amber-800 text-center">
            <strong>Transparency:</strong> This page is published by Nelsy, which makes a booking link for nail techs. It compares a booking link with generic link-list tools as a category and names no specific product or price.
          </p>
        </div>

        {/* ── Hero ── */}
        <section style={{ background: 'linear-gradient(135deg, #FFF7FA 0%, #FFFFFF 60%)' }} className="px-4 pt-10 pb-12">
          <div className="max-w-3xl mx-auto">
            <motion.p initial={{ opacity: 0 }} animate={{ opacity: 1 }}
              style={{ fontSize: 11, fontWeight: 700, letterSpacing: '0.14em', color: PINK, marginBottom: 12, textTransform: 'uppercase' }}>
              INSTAGRAM AND TIKTOK · UPDATED 1 DECEMBER 2026
            </motion.p>
            <motion.h1 initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.45 }}
              style={{ fontSize: 'clamp(1.9rem, 5.5vw, 3rem)', fontWeight: 900, color: '#0D0D0D', lineHeight: 1.08, letterSpacing: '-0.03em', marginBottom: 16 }}>
              Link in Bio for Nail Techs: Make the One Link a Booking
            </motion.h1>
            <motion.p initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.1 }}
              className="text-base sm:text-lg text-gray-500 leading-relaxed mb-7">
              Someone just watched your chrome French reel twice and tapped through to your profile. She is as interested as she will ever be. What happens when she taps the link in your bio decides whether she becomes Thursday's 2pm or scrolls on.
            </motion.p>
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.2 }}>
              <SeoCTA label="Create my booking link →" position="hero" />
            </motion.div>
          </div>
        </section>

        {/* ── Main content ── */}
        <section className="py-10 px-4">
          <div className="max-w-3xl mx-auto space-y-14">

            <ShortAnswer>
              A link in bio for a nail tech works best when it opens a booking page, not a list of buttons that sends her back to your DMs. Nelsy gives you one link for Instagram and TikTok that shows your services with prices, your real availability and a deposit if you ask for one. Nelsy is not a marketplace and takes 0% commission (standard payment processing fees apply).
            </ShortAnswer>

            <TableOfContents items={TOC_ITEMS} />

            <div id="one-link" className="scroll-mt-20">
              <motion.div {...fadeUp()}>
                <h2 className={H2}>You get one link. Spend it well</h2>
                <p className={P}>
                  Captions on Instagram and TikTok are not clickable, which is why every post ends with "link in bio". That link is the single door between your content and your diary. Everything you film, edit and post is, commercially speaking, an advert for that one tap.
                </p>
                <p className={P}>
                  So ask what you want a new visitor to do. A blogger wants her to read. A shop wants her to buy. A nail tech wants her in the chair. If the tap does not lead towards an appointment, the best nail video in the world has nowhere to send its viewer.
                </p>
                <p className="text-gray-600 leading-relaxed">
                  Nelsy calls itself an all-in-one link for nail techs for that reason. It is a link in bio whose main job is a booking.
                </p>
              </motion.div>
            </div>

            <div id="link-list-problem" className="scroll-mt-20">
              <motion.div {...fadeUp()}>
                <h2 className={H2}>Where a generic link list falls short</h2>
                <p className={P}>
                  Link-list tools were made for creators who need to point at many places at once: a new video, a podcast, a shop, a newsletter. They do that well. A nail tech who adopts one usually ends up with something like this:
                </p>
                <div className="rounded-2xl border border-gray-200 bg-gray-50 p-5 mb-5 max-w-sm">
                  <p className="text-xs font-bold tracking-widest text-gray-400 uppercase mb-3">A typical link list</p>
                  <ul className="space-y-2">
                    {['Price list', 'DM to book', 'Policies (please read!)', 'Aftercare', 'My TikTok'].map((b) => (
                      <li key={b} className="rounded-lg bg-white border border-gray-200 px-4 py-2.5 text-sm text-center text-gray-700">{b}</li>
                    ))}
                  </ul>
                </div>
                <p className={P}>
                  Look at it as a client would. To book, she has to open the price list, come back, open the policies, come back, then tap "DM to book" and write a message. She is now waiting for you to reply, and you are with a client until six. The link list did not take a booking. It gave her homework and then returned her to your inbox.
                </p>
                <p className="text-gray-600 leading-relaxed">
                  Three things are missing, and no amount of buttons adds them: your availability, a way to commit to a time, and a way to pay a deposit as part of the same step. Without those, the page is a signpost and the real work still happens in messages.
                </p>
              </motion.div>
            </div>

            <div id="one-tap" className="scroll-mt-20">
              <motion.div {...fadeUp()}>
                <h2 className={H2}>What your link should let a client do</h2>
                <p className={P}>
                  One tap on your bio should open a page where all of the following is possible without leaving it and without writing to you.
                </p>
                <div className="grid sm:grid-cols-2 gap-4">
                  {ONE_TAP.map((item, i) => (
                    <div key={item.title} className="bg-white rounded-xl p-5 border border-gray-200 shadow-sm">
                      <p className="text-xs font-black mb-1.5" style={{ color: PINK }}>{String(i + 1).padStart(2, '0')}</p>
                      <p className="font-bold text-gray-900 text-sm mb-1">{item.title}</p>
                      <p className="text-sm text-gray-500 leading-relaxed">{item.detail}</p>
                    </div>
                  ))}
                </div>
                <p className="text-gray-600 leading-relaxed mt-5">
                  That is the page Nelsy builds. You pick a template, add your photos and colours, list your services, and the link is ready to paste. You can click through an example in the{' '}
                  <Link to="/demo" className={LINK}>demo</Link>.
                </p>
              </motion.div>
            </div>

            <div id="comparison" className="scroll-mt-20">
              <motion.div {...fadeUp()}>
                <h2 className="text-xl sm:text-2xl font-bold text-gray-900 mb-2">Link list vs booking link</h2>
                <p className="text-gray-500 text-sm mb-5">
                  A comparison of two kinds of page. "Link list" describes generic link-in-bio tools in general, not one product.
                </p>
                <div className="overflow-x-auto -mx-4 sm:mx-0">
                  <div className="min-w-[520px] sm:min-w-0 px-4 sm:px-0">
                    <div className="rounded-2xl overflow-hidden border border-gray-200 shadow-sm">
                      <table className="w-full border-collapse text-left">
                        <caption className="sr-only">A generic link list compared with a booking link in a nail tech's bio</caption>
                        <thead>
                          <tr className="bg-gray-50 border-b border-gray-200">
                            <th scope="col" className="w-1/4 px-4 py-3 text-xs font-bold text-gray-500 uppercase tracking-wide">Aspect</th>
                            <th scope="col" className="px-3 py-3 text-xs font-bold text-gray-500 uppercase tracking-wide">Generic link list</th>
                            <th scope="col" className="px-3 py-3 text-xs font-bold uppercase tracking-wide" style={{ backgroundColor: '#FFF0F8', color: PINK }}>Booking link (Nelsy)</th>
                          </tr>
                        </thead>
                        <tbody>
                          {COMPARISON.map((r, i) => (
                            <tr key={r.row} className={`border-b border-gray-100 last:border-0 align-top ${i % 2 === 0 ? 'bg-white' : 'bg-gray-50/30'}`}>
                              <th scope="row" className="px-4 py-3.5 text-xs sm:text-sm text-gray-700 font-medium leading-snug">{r.row}</th>
                              <td className="px-3 py-3.5 text-xs sm:text-sm text-gray-600">{r.list}</td>
                              <td className="px-3 py-3.5 text-xs sm:text-sm text-gray-600" style={{ backgroundColor: 'rgba(245,43,140,0.03)' }}>{r.booking}</td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  </div>
                </div>
              </motion.div>
            </div>

            <div id="bio-wording" className="scroll-mt-20">
              <motion.div {...fadeUp()}>
                <h2 className={H2}>What to write around the link</h2>
                <p className={P}>
                  The link is half of it. The lines above it tell a stranger whether tapping is worth her time. A useful bio answers three questions in a glance: what you do, where you are, and how to book. Here are three example bios. The places and details are made up.
                </p>
                <div className="space-y-3 mb-5">
                  {BIOS.map((b) => (
                    <div key={b} className="rounded-xl border border-gray-200 bg-gray-50 px-5 py-4">
                      <p className="text-xs font-bold tracking-widest text-gray-400 uppercase mb-1">Example bio</p>
                      <p className="text-sm text-gray-700">{b}</p>
                    </div>
                  ))}
                </div>
                <p className="text-gray-600 leading-relaxed">
                  If you mention a deposit in the bio, nobody is surprised by it on the page. And once the link books for you, you can retire "DM to book" from your captions and replace it with "Book through the link in my bio". For more on turning followers into appointments, see{' '}
                  <Link to="/instagram-booking-for-nail-techs" className={LINK}>Instagram booking for nail techs</Link>. If you are still choosing a handle or writing your bio from scratch, the{' '}
                  <Link to="/tools" className={LINK}>free tools</Link> include a bio generator.
                </p>
              </motion.div>
            </div>

            <div id="where-else" className="scroll-mt-20">
              <motion.div {...fadeUp()}>
                <h2 className={H2}>Other places the link works</h2>
                <p className={P}>
                  "Link in bio" is the name, but the same link earns its keep anywhere a client might ask "how do I book?".
                </p>
                <ul className="space-y-2.5 mb-5">
                  {[
                    'A link sticker on a story announcing "two slots left this Friday".',
                    'Your TikTok bio, so a video that travels further than usual has somewhere to land.',
                    'A saved reply in your DMs: "Thanks for asking! You can see prices and book here."',
                    'Your WhatsApp profile, for clients who found you through a friend.',
                    'A printed QR code by the mirror, so a client can rebook her infill before she leaves.',
                  ].map((t) => (
                    <li key={t} className="flex items-start gap-2.5 text-sm text-gray-600 leading-relaxed">
                      <span className="flex-shrink-0 w-2 h-2 rounded-full mt-2" style={{ backgroundColor: PINK }} />
                      {t}
                    </li>
                  ))}
                </ul>
                <p className="text-gray-600 leading-relaxed">
                  Nelsy's analytics show page visits, bookings, money collected and traffic sources. After a few weeks you can see whether Instagram or TikTok sends the visitors who actually book, and put your effort there.
                </p>
              </motion.div>
            </div>

            <div id="when-list-is-fine" className="scroll-mt-20">
              <motion.div {...fadeUp()}>
                <h2 className={H2}>When a link list is still the right tool</h2>
                <p className={P}>
                  A booking link is not the answer for everyone, and it would be dishonest to pretend otherwise.
                </p>
                <p className={P}>
                  If appointments are a small part of what you do, and most of your income comes from brand deals, a YouTube channel or a shop hosted elsewhere, a link list that points to all of those may suit you better. The same goes if you work inside a salon that insists every booking goes through its own system: your link should simply point there.
                </p>
                <p className="text-gray-600 leading-relaxed">
                  And remember what Nelsy is not. It is not a marketplace, so it does not send you clients you have not reached yourself. It is built for a nail tech working alone, not for a salon team. If filling your own chair from your own audience is the goal, that narrow focus is the advantage. Our{' '}
                  <Link to="/best-booking-app-for-nail-techs" className={LINK}>comparison of booking apps for nail techs</Link> covers the alternatives.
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
              Turn "link in bio" into "booked".
            </motion.h2>
            <motion.p {...fadeUp(0.06)} className="text-base sm:text-lg text-white/80 mb-8 max-w-lg mx-auto">
              Build your page, paste one link into Instagram and TikTok, and let your content fill your diary.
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
            <p className="text-xs font-bold tracking-widest text-gray-400 uppercase mb-4">ALSO ON NELSY</p>
            <div className="flex flex-wrap gap-3">
              {[
                { to: '/instagram-booking-for-nail-techs', label: 'Instagram Booking for Nail Techs' },
                { to: '/demo', label: 'See a Demo Page' },
                { to: '/pricing', label: 'Pricing' },
                { to: '/use-cases/nail-techs', label: 'Nelsy for Nail Techs' },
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
