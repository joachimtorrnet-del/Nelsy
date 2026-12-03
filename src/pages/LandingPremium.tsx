import { useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import posthog from 'posthog-js';
import { ArrowRight, ArrowUpRight } from 'lucide-react';
import type { ReactNode } from 'react';
import SEOMeta from '@/components/SEOMeta';
import SiteNav from '@/components/layout/SiteNav';
import SiteFooter from '@/components/layout/SiteFooter';
import StanShowcase from '@/components/landing/StanShowcase';
import StanClosing from '@/components/landing/StanClosing';
import { PLANS, TRIAL_DAYS } from '@/lib/plans';
import { trackSeoCTAClicked, track } from '@/lib/analytics';
import { SITE_COPY } from '@/i18n/site';
import { DEFAULT_LOCALE, LOCALES, localizePath, useLocale } from '@/i18n/locales';
import type { Locale } from '@/i18n/locales';
import { hasChosenLocale, rememberLocale } from '@/i18n/preference';

/** The landing copy in the language of the address being shown. */
function useCopy() {
  const locale = useLocale();
  return { locale, t: SITE_COPY[locale].landing };
}

const PINK = '#F52B8C';
const INK = '#1A1A1A';

// Layout scale measured on stan.store (plans-first variant), see docs/landing-stan-measurements.md.
// Container: 1240px max with 48px gutters on desktop (1144px content), 24px gutters on mobile.
const WRAP = 'max-w-[1240px] mx-auto px-6 sm:px-8 lg:px-12';
// Section heading, shared by every section of the page: 28px on mobile, 40px from lg, extrabold, line-height 1.15.
const H2 = 'font-extrabold leading-[1.15] text-[28px] lg:text-[40px] [text-wrap:balance]';
const H2_STYLE = { color: INK, letterSpacing: '-0.02em' } as const;
// Section vertical padding: 64px on mobile, 96px from lg.
const SECTION_Y = 'py-16 lg:py-24';
// Section tint: the only background other than white.
const TINT = '#F7F3F5';
// Grey text: never lighter than this on white (4.8:1).
const GREY = '#71717A';
// One primary button for every call to action: pill, 60px high (64px from lg), 36px side padding,
// 17px label (18px from lg), arrow right after the label, full width on phones up to 360px.
const BTN = 'inline-flex items-center justify-center gap-3 rounded-full font-bold whitespace-nowrap h-[60px] lg:h-[64px] px-9 text-[17px] lg:text-[18px] w-full max-w-[360px] sm:w-auto text-white transition hover:opacity-90 active:scale-[0.98]';
const BTN_ARROW = 'h-5 w-5 shrink-0';
// Ink buttons (every section below the hero) carry the same soft shadow.
const BTN_INK = { background: INK, boxShadow: '0 14px 28px -14px rgba(26,26,26,0.5)' } as const;

// ─── Hero ────────────────────────────────────────────────────────────────────
// The title A/B test ended on 2026-12-03: one title for everyone ("A"). The value is still sent
// with the click events so older reports keep working, and it overwrites a stored "B" in PostHog.
type Variant = 'A';

function useHeroVariant(): Variant {
  useEffect(() => {
    try { posthog.register({ hero_variant: 'A' }); } catch { /* analytics off */ }
  }, []);
  return 'A';
}

// The hero title and its sub line live in src/i18n/site.ts (landing.hero.A), one per language.

/** The title with the given groups of words wrapped, so a line break never falls inside one of them ("all-in-one", "nail tech"). */
function keepTogether(title: string, phrases: string[]): ReactNode {
  const found = phrases.filter((p) => title.includes(p));
  if (!found.length) return title;
  const escaped = found.map((p) => p.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'));
  return title.split(new RegExp(`(${escaped.join('|')})`)).map((part, i) =>
    found.includes(part) ? <span key={i} className="whitespace-nowrap">{part}</span> : part,
  );
}

// ─── 1. Hero ─────────────────────────────────────────────────────────────────

function Hero({ variant }: { variant: Variant }) {
  const { t } = useCopy();
  const copy = t.hero[variant];
  return (
    <section
      className="relative overflow-hidden"
      // Same soft pink glow as the previous landing, centered behind the phone visual
      style={{ background: 'radial-gradient(ellipse 110% 85% at 70% 55%, #FFCBD9 0%, #FFD8E4 18%, #FFE5EE 36%, #FFF0F6 55%, #FFF7FA 74%, #FFFBFD 100%)' }}
    >
      {/* Stan layout: text block on the left, vertically centered in a viewport-high hero, mockup on the right. */}
      <div className={`relative ${WRAP} pt-24 lg:pt-16 pb-11 lg:pb-16 lg:min-h-[700px] grid lg:grid-cols-[fit-content(min(720px,60%))_minmax(0,1fr)] gap-10 lg:gap-x-6 lg:gap-y-0 items-center`}>
        {/* Sits a little above the middle, as on stan.store. */}
        <div className="lg:pb-6">
          <h1 className="font-extrabold tracking-tight leading-[1.06] mb-5 lg:mb-8 text-[clamp(26px,8.45vw,40px)] sm:text-[54px] lg:text-[clamp(56px,4.9vw,70px)] [text-wrap:balance]" style={{ color: INK, letterSpacing: '-0.035em' }}>
            {copy.title.includes('\n')
              ? copy.title.split('\n').map((line) => <span key={line} className="block whitespace-nowrap">{line}</span>)
              : keepTogether(copy.title, t.heroKeepTogether)}
          </h1>
          {/* Two sentences, the first on its own line from tablet up (as on stan.store). */}
          <p className="text-[16px] sm:text-[17px] lg:text-[18px] font-light text-gray-600 leading-[1.5] lg:leading-[1.45] mb-8 lg:mb-11 max-w-[448px]">
            {/* Each sentence is balanced on its own, so none leaves a word or two alone on a line. */}
            {copy.sub.split('\n').map((part, i) => (
              <span key={i} className="block [text-wrap:balance]">{part}</span>
            ))}
          </p>

          {/* Goes straight to signup (one click less than scrolling to pricing first) */}
          <Link
            to="/onboarding?plan=independent_monthly"
            onClick={() => track('landing_cta_clicked', { position: 'hero', variant, action: 'onboarding' })}
            className={BTN}
            style={{ background: PINK, boxShadow: '0 10px 30px -8px rgba(245,43,140,0.55)' }}
          >
            {t.continue} <ArrowRight className={BTN_ARROW} aria-hidden="true" />
          </Link>
        </div>

        {/* The mockup takes the room the title leaves and reaches into the gutter, never past the screen edge. */}
        <div className="flex justify-center lg:justify-end lg:-mr-8 xl:-mr-10 min-[1400px]:-mr-[100px]">
          <img
            src="/hero-mockup-540.webp"
            srcSet="/hero-mockup-540.webp 540w, /hero-mockup.webp 900w, /hero-mockup-1200.webp 1200w"
            sizes="(max-width: 639px) 100vw, (max-width: 1023px) 480px, 600px"
            width={900}
            height={962}
            fetchPriority="high"
            alt={t.heroAlt}
            className="w-[calc(100%+3rem)] max-w-none -mx-6 sm:mx-0 sm:w-full sm:max-w-[480px] lg:max-w-[600px] h-auto"
          />
        </div>
      </div>
    </section>
  );
}

// ─── 2. Skills into income: three personas ───────────────────────────────────
// Same composition as stan.store's "Turn what you know into what you earn." (1440: one tall card on
// the left, two stacked on the right; 390: swipe row). Illustrative personas, one per audience
// (nail tech, nail tech who sells a guide, nail salon): no names, numbers or quotes, and each card
// carries a discreet "Example" marker. Photos: Unsplash (Unsplash License), hotlinked.

const unsplash = (id: string, w: number, h?: number) =>
  `https://images.unsplash.com/photo-${id}?auto=format&fit=crop&w=${w}${h ? `&h=${h}` : ''}&q=70`;
const unsplashSet = (id: string, widths: number[]) => widths.map((w) => `${unsplash(id, w)} ${w}w`).join(', ');

interface Persona {
  key: 'pro' | 'creator' | 'salon';
  photo: string;
  photoSize: [number, number];
  /** object-position of the photo, so the face stays in frame at every card size. */
  focus: string;
  thumb: 'photo' | 'guide' | 'team';
  thumbPhoto?: string;
  href: string;
  /** Size and position of the card in the desktop collage, in % of its 648 x 556 frame, so it scales with its column. */
  desktop: string;
}

const PERSONAS: Persona[] = [
  {
    key: 'pro',
    photo: '1772442125263-c9dd28bbd938',
    photoSize: [1200, 1800],
    focus: '50% 15%',
    thumb: 'photo',
    thumbPhoto: '1610992015762-45dca7fa3a85',
    href: '/use-cases/nail-techs',
    desktop: 'md:left-0 md:top-[8.1%] md:w-[50%] md:h-[85.6%]',
  },
  {
    key: 'creator',
    photo: '1642449687759-afab6f0ebc1c',
    photoSize: [1200, 1500],
    focus: '50% 22%',
    thumb: 'guide',
    thumbPhoto: '1772322586785-3a34772cbc61',
    href: '/use-cases/beauty-creators',
    desktop: 'md:left-[52.5%] md:top-0 md:w-[45.7%] md:h-[48.6%]',
  },
  {
    key: 'salon',
    photo: '1666226398826-5b7ae0111e9a',
    photoSize: [1800, 1200],
    focus: '45% 30%',
    thumb: 'team',
    href: '/use-cases/nail-salons',
    desktop: 'md:left-[52.5%] md:top-[51.4%] md:w-[45.7%] md:h-[48.6%]',
  },
];

const TEAM = [
  { i: 'A', bg: '#F9C6DC', pos: 'left-[3px] top-[4px]' },
  { i: 'M', bg: '#FBD9B5', pos: 'right-[3px] top-[4px]' },
  { i: 'J', bg: '#CFE3F7', pos: 'left-1/2 -translate-x-1/2 bottom-[3px]' },
];

function PersonaThumb({ p }: { p: Persona }) {
  const { t } = useCopy();
  if (p.thumb === 'team') {
    return (
      <span className="relative h-[46px] w-[46px] shrink-0 rounded-xl" style={{ background: '#FDE8F3' }} aria-hidden="true">
        {TEAM.map((m) => (
          <span key={m.i} className={`absolute ${m.pos} flex h-[20px] w-[20px] items-center justify-center rounded-full text-[9px] font-bold ring-2 ring-white`} style={{ background: m.bg, color: INK }}>{m.i}</span>
        ))}
      </span>
    );
  }
  if (p.thumb === 'guide' && p.thumbPhoto) {
    // A small guide cover: nail photo on top, title band below.
    return (
      <span className="relative flex h-[46px] w-[46px] shrink-0 flex-col overflow-hidden rounded-xl shadow-[0_1px_3px_rgba(0,0,0,0.2)]" aria-hidden="true">
        <img
          src={unsplash(p.thumbPhoto, 100, 70)}
          srcSet={`${unsplash(p.thumbPhoto, 100, 70)} 100w, ${unsplash(p.thumbPhoto, 200, 140)} 200w`}
          sizes="46px"
          width={100}
          height={70}
          loading="lazy"
          decoding="async"
          alt={t.skills.guideCoverAlt}
          className="h-[30px] w-full object-cover"
        />
        <span className="flex flex-1 flex-col justify-center px-[3px] leading-none text-white" style={{ background: PINK }}>
          <span className="block text-[6px] font-black uppercase tracking-tight">{t.skills.guideCover[0]}</span>
          <span className="block text-[5px] font-bold uppercase">{t.skills.guideCover[1]}</span>
        </span>
      </span>
    );
  }
  return (
    <img
      src={unsplash(p.thumbPhoto ?? '', 100, 100)}
      srcSet={`${unsplash(p.thumbPhoto ?? '', 100, 100)} 100w, ${unsplash(p.thumbPhoto ?? '', 200, 200)} 200w`}
      sizes="46px"
      width={100}
      height={100}
      loading="lazy"
      decoding="async"
      alt={t.skills.thumbAlt}
      className="h-[46px] w-[46px] shrink-0 rounded-xl object-cover"
    />
  );
}

function PersonaCard({ p }: { p: Persona }) {
  const { locale, t } = useCopy();
  const words = t.skills.personas[p.key];
  return (
    <Link
      to={localizePath(p.href, locale)}
      onClick={() => track('landing_cta_clicked', { position: 'personas', persona: p.key, action: 'use_case' })}
      aria-label={`${words.label}: ${words.offer}. ${t.skills.seeHow}`}
      className={`group relative block shrink-0 snap-start overflow-hidden rounded-[24px] bg-gray-200 w-[282px] h-[380px] md:absolute ${p.desktop} transition duration-300 hover:-translate-y-1 hover:shadow-[0_24px_44px_-24px_rgba(26,26,26,0.55)]`}
    >
      <img
        src={unsplash(p.photo, 640)}
        srcSet={unsplashSet(p.photo, [400, 640, 900])}
        sizes="(max-width: 767px) 282px, 324px"
        width={p.photoSize[0]}
        height={p.photoSize[1]}
        loading="lazy"
        decoding="async"
        alt={words.photoAlt}
        className="absolute inset-0 h-full w-full object-cover transition duration-700 group-hover:scale-[1.03]"
        style={{ objectPosition: p.focus }}
      />
      <div className="absolute inset-0" style={{ background: 'linear-gradient(to top, rgba(20,14,22,0.88) 0%, rgba(20,14,22,0.72) 38%, rgba(20,14,22,0.4) 58%, rgba(20,14,22,0) 78%)' }} aria-hidden="true" />
      <span className="absolute left-3 top-3 rounded-full bg-black/45 px-2.5 py-0.5 text-[12px] font-semibold text-white">{t.skills.example}</span>

      <div className="absolute inset-x-3 bottom-4">
        <p className="mb-2 text-[12px] font-semibold text-white" style={{ textShadow: '0 1px 4px rgba(0,0,0,0.55)' }}>{words.label}</p>
        <div className="relative flex items-center gap-3 rounded-xl bg-white py-2.5 pl-2.5 pr-7 min-h-[84px]">
          {/* Between 1024 and 1280 the cards are too narrow for the thumbnail and the tag side by side. */}
          <span className="contents lg:max-xl:hidden"><PersonaThumb p={p} /></span>
          <div className="min-w-0">
            <span className="inline-block rounded-full px-2 py-0.5 text-[12px] font-bold leading-[1.35]" style={{ background: '#FDE8F3', color: '#C2186F' }}>{words.offerType}</span>
            <p className="mt-1.5 text-[13px] font-bold leading-[1.35]" style={{ color: INK }}>{words.offer}</p>
          </div>
          <ArrowUpRight className="absolute bottom-3 right-3 h-3.5 w-3.5 transition group-hover:-translate-y-0.5 group-hover:translate-x-0.5" style={{ color: PINK }} aria-hidden="true" />
        </div>
      </div>
    </Link>
  );
}

function SkillsSection({ variant }: { variant: Variant }) {
  const { t } = useCopy();
  return (
    <section className={`${SECTION_Y} bg-white overflow-hidden`}>
      {/* Side by side from 1024 (the collage scales with its column); from 768 the text is centered above the collage; a swipe row on phones. */}
      <div className={`${WRAP} grid lg:grid-cols-[minmax(0,1fr)_minmax(0,56%)] xl:grid-cols-[minmax(0,1fr)_648px] gap-10 lg:gap-8 xl:gap-12 items-center`}>
        <div className="max-w-[520px] md:max-lg:mx-auto md:max-lg:text-center lg:max-w-[440px]">
          <h2 className={`${H2} mb-5`} style={H2_STYLE}>
            {t.skills.title[0]}<br /> {t.skills.title[1]}
          </h2>
          <p className="text-[16px] lg:text-[18px] text-gray-500 leading-[1.6] mb-6 max-w-[340px] md:max-lg:mx-auto lg:max-w-[360px] [text-wrap:pretty]">{t.skills.sub}</p>
          <p className="text-[16px] lg:text-[17px] font-semibold leading-[1.5] mb-8 space-y-1.5" style={{ color: INK, letterSpacing: '-0.01em' }}>
            {t.skills.lines.map((line) => <span key={line} className="block [text-wrap:balance]">{line}</span>)}
          </p>
          <Link
            to="/onboarding?plan=independent_monthly"
            onClick={() => track('landing_cta_clicked', { position: 'skills', variant, action: 'onboarding' })}
            className={BTN}
            style={BTN_INK}
          >
            {t.skills.cta} <ArrowRight className={BTN_ARROW} aria-hidden="true" />
          </Link>
        </div>

        <div className="-mx-6 px-6 sm:-mx-8 sm:px-8 md:mx-auto md:px-0 flex gap-4 overflow-x-auto snap-x snap-mandatory scroll-px-6 sm:scroll-px-8 pb-4 md:block md:relative md:w-full md:max-w-[648px] md:aspect-[648/556] md:overflow-visible md:pb-0 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
          {PERSONAS.map((p) => <PersonaCard key={p.key} p={p} />)}
        </div>
      </div>
    </section>
  );
}

// ─── 3. 0% Nelsy commission ──────────────────────────────────────────────────

function ZeroSection() {
  const { t } = useCopy();
  return (
    <section className={`${SECTION_Y} bg-white`}>
      {/* The text never wraps inside one of its two parts: stacked under the ring on phones, two
          left-aligned lines beside it on tablets, one line from xl. Its box is then as wide as its
          words in every language, so the ring and the text stay together, centered as a group. */}
      <div className={`${WRAP} flex flex-col sm:flex-row items-center justify-center gap-x-6 gap-y-3`}>
        <span className="relative inline-flex h-[112px] w-[150px] lg:h-[150px] lg:w-[196px] shrink-0 items-center justify-center text-[50px] lg:text-[68px] font-black leading-none" style={{ color: INK, letterSpacing: '-0.03em' }}>
          {/* Hand-drawn ring: two loops that do not quite overlap, as on stan.store. */}
          <svg viewBox="0 0 196 150" className="absolute inset-0 h-full w-full" fill="none" stroke={PINK} strokeWidth="4.5" strokeLinecap="round" aria-hidden="true">
            <ellipse cx="98" cy="75" rx="90" ry="66" transform="rotate(-7 98 75)" />
            <path d="M118 16C70 6 16 30 12 74c-4 44 42 68 90 64 46-4 82-30 80-58" />
          </svg>
          <span className="relative">0%</span>
        </span>
        <h2 className={`${H2} min-w-0 text-center sm:text-left`} style={H2_STYLE}>
          <span className="sm:whitespace-nowrap">{t.commission}</span>{' '}
          <span className="sm:block sm:whitespace-nowrap xl:inline" style={{ color: PINK }}>{t.commissionAccent}</span>
        </h2>
      </div>
    </section>
  );
}

// ─── 5. A simpler solution ───────────────────────────────────────────────────
// Same form as stan.store's "A Simpler Solution": every row is one thing you would otherwise pay
// a separate app for, with that app's price, then the total, then Nelsy. Only parts of the $29 plan
// with a verified price get a row; nothing is shown without a price and no capability is counted
// twice (reminders and the client list are already inside the GlossGenius row). Prices are the
// lowest paid plan of each vendor, USD, monthly billing, read on the vendor's own site on 2026-12-03:
//   Beacons Creator $10       https://beacons.ai/i/pricing
//   GlossGenius Standard $28  https://www.glossgenius.com/pricing
//   Payhip Plus $29           https://payhip.com/pricing
//   Zoom Pro $16.99           https://zoom.us/pricing
// Update the date in the copy (simpler.note) when they are checked again.

const SIMPLER_ROWS: { emoji: string; vendor: string; price: number }[] = [
  { emoji: '📱', vendor: 'Beacons', price: 10 },
  { emoji: '📅', vendor: 'GlossGenius', price: 28 },
  { emoji: '📕', vendor: 'Payhip', price: 29 },
  { emoji: '🎥', vendor: 'Zoom', price: 16.99 },
];
const SIMPLER_TOTAL = SIMPLER_ROWS.reduce((sum, r) => sum + r.price, 0);

function SimplerSection({ variant }: { variant: Variant }) {
  const { locale, t } = useCopy();
  const money = SITE_COPY[locale].plans.money;
  return (
    <section className={SECTION_Y} style={{ background: TINT }}>
      <div className="max-w-[568px] mx-auto px-6">
        <div className="text-center">
          <h2 className={`${H2} mb-4`} style={H2_STYLE}>{t.simpler.title}</h2>
          <p className="mx-auto max-w-[520px] text-[16px] lg:text-[18px] text-gray-600 leading-relaxed [text-wrap:balance]">{t.simpler.sub}</p>
        </div>
        <div className="mt-9 lg:mt-12 rounded-[24px] bg-white px-5 py-7 sm:px-9 sm:py-9 shadow-[0_20px_50px_-24px_rgba(26,26,26,0.25)]">
          <ul className="space-y-5">
            {SIMPLER_ROWS.map((r, i) => (
              <li key={r.vendor} className="flex items-center gap-3 sm:gap-4">
                <span className="w-8 shrink-0 text-center text-[24px] leading-none" aria-hidden="true">{r.emoji}</span>
                <div className="min-w-0 flex-1">
                  <p className="text-[15px] sm:text-[16px] font-bold leading-snug" style={{ color: INK }}>{t.simpler.rows[i]}</p>
                  <p className="mt-0.5 text-[12px]" style={{ color: GREY }}>{t.simpler.replaces} <span className="font-bold text-gray-600">{r.vendor}</span></p>
                </div>
                <span className="shrink-0 text-[17px] sm:text-[18px] font-extrabold tabular-nums" style={{ color: INK }}>{money(r.price)}</span>
              </li>
            ))}
          </ul>
          <div className="mt-6 border-t border-gray-200 pt-5">
            <div className="flex items-center gap-3 sm:gap-4">
              <span className="w-8 shrink-0 text-center text-[20px] font-black text-red-600" aria-hidden="true">✕</span>
              <p className="min-w-0 flex-1 text-[14px] sm:text-[16px] font-semibold leading-snug line-through" style={{ color: GREY }}>{t.simpler.otherwise}</p>
              <span className="shrink-0 text-[15px] sm:text-[16px] font-extrabold tabular-nums text-red-600 line-through">{money(SIMPLER_TOTAL)}{t.simpler.perMonth}</span>
            </div>
            <div className="mt-4 flex items-center gap-3 sm:gap-4">
              <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-[14px] font-black text-white" style={{ background: PINK }} aria-hidden="true">N</span>
              <p className="min-w-0 flex-1 text-[17px] sm:text-[21px] font-extrabold leading-tight" style={{ color: INK }}>{t.simpler.join}{'\u00A0'}✨</p>
              <span className="shrink-0 text-[17px] sm:text-[21px] font-extrabold tabular-nums" style={{ color: INK }}>{money(PLANS.independent.monthly)}{t.simpler.perMonth}</span>
            </div>
          </div>
        </div>
        <div className="mt-10 lg:mt-12 text-center">
          <Link
            to="/onboarding?plan=independent_monthly"
            onClick={() => track('landing_cta_clicked', { position: 'simpler', variant, action: 'onboarding' })}
            className={BTN}
            style={BTN_INK}
          >
            {t.simpler.cta} <ArrowRight className={BTN_ARROW} aria-hidden="true" />
          </Link>
        </div>
        <p className="mx-auto mt-6 max-w-[460px] text-center text-[12px] leading-relaxed text-zinc-600">{t.simpler.note}</p>
      </div>
    </section>
  );
}

// ─── 7. FAQ ──────────────────────────────────────────────────────────────────

function FaqSection() {
  const { t } = useCopy();
  return (
    <section className={`${SECTION_Y} bg-white`}>
      {/* One centered column, heading on top (the same simple form as the section above). */}
      <div className="mx-auto max-w-[808px] px-6">
        <h2 className={`${H2} text-center mb-8 lg:mb-12`} style={H2_STYLE}>
          {t.faqTitle}
        </h2>
        <div className="divide-y divide-gray-200 border-y border-gray-200">
          {t.faq.map((f) => (
            <details key={f.q} className="group">
              <summary className="flex min-h-[72px] lg:min-h-[78px] items-center justify-between gap-5 py-4 cursor-pointer list-none [&::-webkit-details-marker]:hidden text-[16px] lg:text-[17px] font-bold leading-snug" style={{ color: INK }}>
                {f.q}
                <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full pb-[3px] text-[22px] font-light leading-none transition-transform group-open:rotate-45" style={{ background: TINT }} aria-hidden="true">+</span>
              </summary>
              <p className="pb-6 pr-10 lg:pr-14 text-[15px] lg:text-[16px] text-gray-600 leading-[1.65]">{f.a}</p>
            </details>
          ))}
        </div>
      </div>
    </section>
  );
}

// ─── Page ────────────────────────────────────────────────────────────────────

export default function LandingPremium() {
  const variant = useHeroVariant();
  const { locale, t } = useCopy();

  useEffect(() => {
    document.dispatchEvent(new Event('render-complete'));
  }, []);
  // Signup and the dashboard have one address: they open in the language of the page she came from.
  useEffect(() => {
    if (locale !== DEFAULT_LOCALE) rememberLocale(locale);
  }, [locale]);
  // First visit on the English address with a phone set to one of our other languages: open that
  // language instead. Never for search engines or the prerender (they must see English at "/"),
  // and never again once she has picked a language herself in the footer.
  const navigate = useNavigate();
  useEffect(() => {
    if (locale !== DEFAULT_LOCALE || navigator.webdriver || hasChosenLocale()) return;
    if (/bot|crawl|spider|slurp|preview|facebookexternalhit|lighthouse/i.test(navigator.userAgent)) return;
    const device = (navigator.languages?.[0] ?? navigator.language ?? '').slice(0, 2).toLowerCase() as Locale;
    if (device === DEFAULT_LOCALE || !(LOCALES as readonly string[]).includes(device)) return;
    rememberLocale(device);
    track('language_auto_selected', { to: device });
    navigate(`/${device}${window.location.search}`, { replace: true });
  }, [locale, navigate]);

  return (
    <div className="font-sans min-h-screen bg-white antialiased">
      <SEOMeta
        title={t.seo.title}
        description={t.seo.description}
        canonical="/"
        locale={locale}
        localized
        jsonLd={[
          {
            '@context': 'https://schema.org',
            '@type': 'Organization',
            name: 'Nelsy',
            url: 'https://getnelsy.com',
            logo: 'https://getnelsy.com/og-image.png',
            sameAs: ['https://www.instagram.com/nelsy.app'],
          },
          {
            '@context': 'https://schema.org',
            '@type': 'WebSite',
            name: 'Nelsy',
            url: 'https://getnelsy.com',
          },
          {
            '@context': 'https://schema.org',
            '@type': 'SoftwareApplication',
            name: 'Nelsy',
            url: 'https://getnelsy.com',
            applicationCategory: 'BusinessApplication',
            operatingSystem: 'Web',
            description: t.seo.appDescription,
            inLanguage: locale,
            offers: {
              '@type': 'Offer',
              price: String(PLANS.independent.monthly),
              priceCurrency: 'USD',
              priceSpecification: {
                '@type': 'UnitPriceSpecification',
                price: String(PLANS.independent.monthly),
                priceCurrency: 'USD',
                unitCode: 'MON',
              },
            },
          },
          {
            '@context': 'https://schema.org',
            '@type': 'FAQPage',
            mainEntity: t.faq.map((f) => ({ '@type': 'Question', name: f.q, acceptedAnswer: { '@type': 'Answer', text: f.a } })),
          },
        ]}
      />
      <SiteNav />
      <main>
        <Hero variant={variant} />
        <SkillsSection variant={variant} />
        <ZeroSection />
        <StanShowcase
          title={t.allInOne.title}
          sub={t.allInOne.sub}
          bubbles={t.allInOne.bubbles}
        />
        <SimplerSection variant={variant} />
        <FaqSection />
        <StanClosing
          features={t.closing.features}
          trialTitle={t.closing.title(TRIAL_DAYS)}
          cta={t.closing.cta}
          onStart={() => {
            track('landing_cta_clicked', { position: 'final', variant, action: 'start_trial' });
            trackSeoCTAClicked('/', 'footer_cta', 'Start my trial');
          }}
        />
      </main>
      <SiteFooter />
    </div>
  );
}
