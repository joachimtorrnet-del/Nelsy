import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import posthog from 'posthog-js';
import { ArrowDown, ArrowRight, ArrowUpRight, Bell, CalendarCheck, Check, CreditCard, Link2, Plus, Users } from 'lucide-react';
import type { LucideIcon } from 'lucide-react';
import type { ReactNode } from 'react';
import SEOMeta from '@/components/SEOMeta';
import SiteNav from '@/components/layout/SiteNav';
import SiteFooter from '@/components/layout/SiteFooter';
import PlanPicker from '@/components/landing/PlanPicker';
import { PublicStudioView } from '@/components/studio/PublicStudioView';
import { STUDIO_TEMPLATES, TEMPLATE_DEMOS } from '@/lib/templateDemos';
import { PLANS, TRIAL_DAYS, planKey } from '@/lib/plans';
import { trackSeoCTAClicked, track } from '@/lib/analytics';
import type { Merchant } from '@/types';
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
// Section heading: 34px on mobile, 48px on desktop, line-height 1.15.
const H2 = 'font-bold tracking-tight leading-[1.18] text-[30px] lg:text-[38px] [text-wrap:balance]';
const H2_STYLE = { color: INK, letterSpacing: '-0.02em' } as const;
// Pill buttons; each call site sets its height (60 to 69px), padding and font size.
const BTN = 'inline-flex items-center justify-center gap-3 rounded-full font-bold transition hover:opacity-90 active:scale-[0.98]';

// ─── Hero A/B test ───────────────────────────────────────────────────────────
// 50/50, sticky per browser. The variant is registered as a PostHog super property,
// so every later event (signup steps, account_created) can be broken down by variant.
// Prerender (headless Chrome) always gets A, so the indexed HTML stays stable.
type Variant = 'A' | 'B';
const VARIANT_KEY = 'nelsy_hero_variant';

function useHeroVariant(): Variant {
  const [variant] = useState<Variant>(() => {
    try {
      if (navigator.webdriver) return 'A';
      // Preview a given title without changing the test: getnelsy.com/?hero=A or ?hero=B
      const forced = new URLSearchParams(window.location.search).get('hero');
      if (forced === 'A' || forced === 'B') return forced;
      const saved = localStorage.getItem(VARIANT_KEY);
      if (saved === 'A' || saved === 'B') return saved;
      const picked: Variant = Math.random() < 0.5 ? 'A' : 'B';
      localStorage.setItem(VARIANT_KEY, picked);
      return picked;
    } catch {
      return 'A';
    }
  });
  useEffect(() => {
    try { posthog.register({ hero_variant: variant }); } catch { /* analytics off */ }
    track('hero_variant_viewed', { variant });
  }, [variant]);
  return variant;
}

// The two hero titles and their sub lines live in src/i18n/site.ts (landing.hero), one pair per language.

/** The title with the given groups of words wrapped, so a line break never falls inside one of them ("all-in-one", "nail tech"). */
function keepTogether(title: string, phrases: string[]): ReactNode {
  const found = phrases.filter((p) => title.includes(p));
  if (!found.length) return title;
  const escaped = found.map((p) => p.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'));
  return title.split(new RegExp(`(${escaped.join('|')})`)).map((part, i) =>
    found.includes(part) ? <span key={i} className="whitespace-nowrap">{part}</span> : part,
  );
}

function scrollToPricing(position: string, variant: Variant) {
  track('landing_cta_clicked', { position, variant, action: 'scroll_to_pricing' });
  document.getElementById('pricing')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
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
      <div className={`relative ${WRAP} pt-24 lg:pt-16 pb-11 lg:pb-16 lg:min-h-[700px] grid lg:grid-cols-[minmax(0,640px)_1fr] gap-10 lg:gap-4 items-center`}>
        <div>
          {variant === 'B' && <p className="text-sm lg:text-base font-bold mb-4" style={{ color: PINK }}>{t.eyebrow}</p>}
          <h1 className="font-extrabold tracking-tight leading-[1.06] mb-5 lg:mb-8 text-[clamp(30px,9.4vw,40px)] sm:text-[54px] lg:text-[70px] [text-wrap:balance]" style={{ color: INK, letterSpacing: '-0.035em' }}>
            {keepTogether(copy.title, t.heroKeepTogether)}
          </h1>
          {/* Two sentences, the first on its own line from tablet up (as on stan.store). */}
          <p className="text-[17px] lg:text-[18px] font-light text-gray-600 leading-[1.45] mb-8 lg:mb-11 max-w-[448px] [text-wrap:pretty]">
            {copy.sub.split('\n').map((part, i) => (
              <span key={i}>{i > 0 && <br />}{part}</span>
            ))}
          </p>

          {/* Goes straight to signup (one click less than scrolling to pricing first) */}
          <Link
            to="/onboarding?plan=independent_monthly"
            onClick={() => track('landing_cta_clicked', { position: 'hero', variant, action: 'onboarding' })}
            className={`${BTN} w-full sm:w-auto h-[62px] lg:h-[70px] px-9 text-[18px] lg:text-[22px] text-white`}
            style={{ background: PINK, boxShadow: '0 10px 30px -8px rgba(245,43,140,0.55)' }}
          >
            {t.continue} <ArrowRight className="w-5 h-5" aria-hidden="true" />
          </Link>
        </div>

        <div className="flex justify-center lg:justify-end lg:-mr-12">
          <img
            src="/hero-mockup-540.webp"
            srcSet="/hero-mockup-540.webp 540w, /hero-mockup.webp 900w"
            sizes="(max-width: 1024px) 100vw, 680px"
            width={900}
            height={962}
            fetchPriority="high"
            alt={t.heroAlt}
            className="w-[calc(100%+3rem)] max-w-none -mx-6 sm:mx-0 sm:w-full sm:max-w-[480px] lg:w-[min(680px,50vw)] lg:max-w-none h-auto"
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
  /** Size and position of the card in the desktop collage (measured on stan.store at 1440). */
  desktop: string;
}

const PERSONAS: Persona[] = [
  {
    key: 'pro',
    photo: '1666226399043-bbb245d216d0',
    photoSize: [1200, 1800],
    focus: '50% 18%',
    thumb: 'photo',
    thumbPhoto: '1610992015762-45dca7fa3a85',
    href: '/use-cases/nail-techs',
    desktop: 'xl:left-0 xl:top-[45px] xl:w-[324px] xl:h-[476px]',
  },
  {
    key: 'creator',
    photo: '1642449687759-afab6f0ebc1c',
    photoSize: [1200, 1500],
    focus: '50% 22%',
    thumb: 'guide',
    thumbPhoto: '1772322586785-3a34772cbc61',
    href: '/use-cases/beauty-creators',
    desktop: 'xl:left-[340px] xl:top-0 xl:w-[296px] xl:h-[270px]',
  },
  {
    key: 'salon',
    photo: '1666226398826-5b7ae0111e9a',
    photoSize: [1800, 1200],
    focus: '45% 30%',
    thumb: 'team',
    href: '/use-cases/nail-salons',
    desktop: 'xl:left-[352px] xl:top-[286px] xl:w-[296px] xl:h-[270px]',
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
      <span className="relative h-[46px] w-[46px] shrink-0 rounded-md" style={{ background: '#FDE8F3' }} aria-hidden="true">
        {TEAM.map((m) => (
          <span key={m.i} className={`absolute ${m.pos} flex h-[20px] w-[20px] items-center justify-center rounded-full text-[9px] font-bold ring-2 ring-white`} style={{ background: m.bg, color: INK }}>{m.i}</span>
        ))}
      </span>
    );
  }
  if (p.thumb === 'guide' && p.thumbPhoto) {
    // A small guide cover: nail photo on top, title band below.
    return (
      <span className="relative flex h-[46px] w-[46px] shrink-0 flex-col overflow-hidden rounded-md shadow-[0_1px_3px_rgba(0,0,0,0.2)]" aria-hidden="true">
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
      className="h-[46px] w-[46px] shrink-0 rounded-md object-cover"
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
      className={`group relative block shrink-0 snap-start overflow-hidden rounded-xl bg-gray-200 w-[282px] h-[380px] xl:absolute ${p.desktop} transition duration-300 hover:-translate-y-1 hover:shadow-[0_24px_44px_-24px_rgba(26,26,26,0.55)]`}
    >
      <img
        src={unsplash(p.photo, 640)}
        srcSet={unsplashSet(p.photo, [400, 640, 900])}
        sizes="(max-width: 1279px) 282px, 324px"
        width={p.photoSize[0]}
        height={p.photoSize[1]}
        loading="lazy"
        decoding="async"
        alt={words.photoAlt}
        className="absolute inset-0 h-full w-full object-cover transition duration-700 group-hover:scale-[1.03]"
        style={{ objectPosition: p.focus }}
      />
      <div className="absolute inset-0" style={{ background: 'linear-gradient(to top, rgba(20,14,22,0.78) 0%, rgba(20,14,22,0.35) 32%, rgba(20,14,22,0) 55%)' }} aria-hidden="true" />
      <span className="absolute left-2.5 top-2.5 rounded bg-black/20 px-1.5 py-0.5 text-[10px] font-medium text-white/70">{t.skills.example}</span>

      <div className="absolute inset-x-3 bottom-4">
        <p className="mb-2 text-[11px] font-semibold text-white" style={{ textShadow: '0 1px 4px rgba(0,0,0,0.4)' }}>{words.label}</p>
        <div className="relative flex items-center gap-3 rounded-lg bg-white py-2.5 pl-2.5 pr-8 min-h-[84px]">
          <PersonaThumb p={p} />
          <div className="min-w-0">
            <span className="inline-block rounded px-1.5 py-0.5 text-[10px] font-bold" style={{ background: '#FDE8F3', color: PINK }}>{words.offerType}</span>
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
    <section className="pt-[60px] pb-16 lg:py-[100px] bg-white overflow-hidden">
      <div className={`${WRAP} grid xl:grid-cols-[minmax(0,1fr)_648px] gap-10 xl:gap-12 items-center`}>
        <div className="max-w-[520px] xl:max-w-[440px]">
          <h2 className="font-bold tracking-tight leading-[1.08] mb-6 text-[36px] lg:text-[48px]" style={{ color: INK, letterSpacing: '-0.035em' }}>
            {t.skills.title[0]}<br /> {t.skills.title[1]}
          </h2>
          <p className="text-[17px] lg:text-lg text-gray-500 leading-[1.7] mb-6 max-w-[340px] lg:max-w-[360px]">{t.skills.sub}</p>
          <p className="text-[17px] font-semibold leading-[1.9] mb-8" style={{ color: INK }}>
            {t.skills.lines[0]}<br />{t.skills.lines[1]}<br />{t.skills.lines[2]}
          </p>
          <button
            type="button"
            onClick={() => scrollToPricing('skills', variant)}
            className={`${BTN} h-[62px] pl-7 pr-6 gap-8 text-base text-white`}
            style={{ background: INK }}
          >
            {t.skills.cta} <ArrowDown className="w-5 h-5" aria-hidden="true" />
          </button>
        </div>

        <div className="-mx-6 px-6 sm:-mx-8 sm:px-8 lg:-mx-12 lg:px-12 xl:mx-0 xl:px-0 flex gap-4 overflow-x-auto snap-x snap-mandatory scroll-px-6 sm:scroll-px-8 lg:scroll-px-12 pb-4 xl:pb-0 xl:block xl:relative xl:h-[556px] xl:overflow-visible [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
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
    <section className="py-14 lg:py-20 bg-white">
      <div className="mx-auto flex max-w-[760px] flex-wrap items-center justify-center gap-x-5 gap-y-2 px-6 text-center">
        <span className="relative inline-flex h-[86px] w-[118px] lg:h-[100px] lg:w-[140px] items-center justify-center text-[52px] lg:text-[62px] font-black" style={{ color: INK }}>
          <svg viewBox="0 0 100 70" className="absolute inset-0 h-full w-full" aria-hidden="true">
            <ellipse cx="50" cy="35" rx="46" ry="30" fill="none" stroke={PINK} strokeWidth="3.5" transform="rotate(-6 50 35)" />
          </svg>
          0%
        </span>
        <h2 className="font-bold tracking-tight text-[28px] lg:text-[40px]" style={H2_STYLE}>
          {t.commission} <span style={{ color: PINK }}>{t.commissionAccent}</span>
        </h2>
      </div>
    </section>
  );
}

// ─── 4. Not just another link in bio ─────────────────────────────────────────
// The live example page in a phone, with the four things Nelsy does around it (same layout idea as
// stan.store's "Not just another link-in-bio"). Only features of the current plan are named.

const BUBBLES: { icon: LucideIcon; pos: string }[] = [
  { icon: CalendarCheck, pos: '-left-3 top-[6%] lg:left-[6%] lg:top-[12%]' },
  { icon: CreditCard, pos: '-right-3 top-[30%] lg:right-[6%] lg:top-[20%]' },
  { icon: Bell, pos: '-left-3 bottom-[30%] lg:left-[8%] lg:bottom-[16%]' },
  { icon: Users, pos: '-right-3 bottom-[4%] lg:right-[8%] lg:bottom-[8%]' },
];


function PhoneMockup({ merchant }: { merchant: Merchant }) {
  return (
    // Frame 268x540 on mobile, 308x620 on desktop. The 390px wide page is scaled to the screen width
    // through --s (screen width / 390).
    <div
      className="relative transition-transform duration-300 group-hover:-translate-y-1.5 w-[268px] h-[540px] lg:w-[308px] lg:h-[620px] rounded-[46px] lg:rounded-[54px] p-[9px] lg:p-[11px] [--s:0.641] lg:[--s:0.7333] rotate-[5deg]"
      style={{
        background: 'linear-gradient(150deg, #55555a 0%, #1d1d1f 22%, #2b2b2e 60%, #6a6a70 100%)',
        boxShadow: 'inset 0 0 0 1.5px rgba(255,255,255,0.22), inset 0 0 0 4px #111, 0 60px 90px -40px rgba(120,10,60,0.55), 0 35px 60px -30px rgba(0,0,0,0.5)',
      }}
    >
      {/* Side buttons */}
      <span className="absolute -left-[3px] top-[96px] lg:top-[112px] h-7 w-[3px] rounded-l bg-[#3a3a3e]" aria-hidden="true" />
      <span className="absolute -left-[3px] top-[140px] lg:top-[160px] h-12 w-[3px] rounded-l bg-[#3a3a3e]" aria-hidden="true" />
      <span className="absolute -left-[3px] top-[198px] lg:top-[222px] h-12 w-[3px] rounded-l bg-[#3a3a3e]" aria-hidden="true" />
      <span className="absolute -right-[3px] top-[160px] lg:top-[180px] h-16 w-[3px] rounded-r bg-[#3a3a3e]" aria-hidden="true" />

      <div className="relative h-full w-full overflow-hidden rounded-[37px] lg:rounded-[43px] bg-white">
        {/* Status bar and island */}
        <div className="relative z-10 flex h-[34px] lg:h-[40px] items-center justify-between bg-white px-6 text-[11px] font-semibold" style={{ color: INK }} aria-hidden="true">
          <span>9:41</span>
          <span className="flex items-center gap-1">
            <span className="flex items-end gap-[1.5px]">
              {[4, 6, 8, 10].map((h) => <span key={h} className="w-[2.5px] rounded-sm bg-current" style={{ height: h }} />)}
            </span>
            <span className="ml-1 h-[10px] w-[20px] rounded-[3px] border border-current p-[1px]"><span className="block h-full w-3/4 rounded-[1px] bg-current" /></span>
          </span>
          <span className="absolute left-1/2 top-[8px] h-[22px] lg:h-[25px] w-[80px] lg:w-[92px] -translate-x-1/2 rounded-full bg-black" />
        </div>
        <div className="pointer-events-none select-none absolute left-0 top-[34px] lg:top-[40px]" style={{ width: 390, height: 900, transform: 'scale(var(--s))', transformOrigin: 'top left' }}>
          <PublicStudioView merchant={merchant} mode="preview" />
        </div>
        {/* Glass reflection */}
        <div className="pointer-events-none absolute inset-0" style={{ background: 'linear-gradient(115deg, rgba(255,255,255,0.18) 0%, rgba(255,255,255,0) 32%)' }} aria-hidden="true" />
      </div>
    </div>
  );
}

function AllInOneSection({ variant }: { variant: Variant }) {
  const { locale, t } = useCopy();
  const template = STUDIO_TEMPLATES.find((tpl) => tpl.id === 'classic') ?? STUDIO_TEMPLATES[0];
  const demo: Merchant = { ...TEMPLATE_DEMOS[template.id], theme_preset: template.themeId, color_accent: template.accentColor };
  return (
    <section className="py-[60px] lg:py-[90px] overflow-hidden bg-white">
      <div className={WRAP}>
        <div className="mx-auto max-w-[640px] text-center">
          <h2 className={`${H2} mb-4`} style={H2_STYLE}>{t.allInOne.title}</h2>
          <p className="mx-auto max-w-[460px] text-base lg:text-lg text-gray-500 leading-relaxed [text-wrap:balance]">{t.allInOne.sub}</p>
        </div>
        <Link
          to={localizePath('/demo', locale)}
          onClick={() => track('landing_cta_clicked', { position: 'all_in_one_phone', variant, action: 'demo' })}
          aria-label={t.sell.demoAria}
          className="group relative mx-auto mt-6 lg:mt-10 flex h-[600px] lg:h-[690px] w-full max-w-[400px] lg:max-w-[780px] items-center justify-center"
        >
          <div
            className="absolute left-1/2 top-[56%] h-[330px] w-[330px] lg:h-[460px] lg:w-[460px] -translate-x-1/2 -translate-y-1/2 rounded-full"
            style={{ background: 'radial-gradient(circle at 32% 28%, #FF8CC3 0%, #F52B8C 55%, #DD1477 100%)' }}
            aria-hidden="true"
          />
          <PhoneMockup merchant={demo} />
          {BUBBLES.map((b, i) => {
            const Icon = b.icon;
            return (
              <div
                key={b.pos}
                className={`absolute ${b.pos} z-10 flex h-[82px] w-[82px] lg:h-[150px] lg:w-[150px] flex-col items-center justify-center gap-1 lg:gap-2.5 rounded-full border-2 border-[#F9C6DD] bg-[#FFF0F7]`}
                aria-hidden="true"
              >
                <span className="flex h-8 w-8 lg:h-14 lg:w-14 items-center justify-center rounded-2xl bg-white">
                  <Icon className="h-[18px] w-[18px] lg:h-7 lg:w-7" style={{ color: PINK }} />
                </span>
                <span className="px-1 text-center text-[8px] lg:text-[12px] font-extrabold tracking-[0.04em]" style={{ color: INK }}>{t.allInOne.bubbles[i]}</span>
              </div>
            );
          })}
        </Link>
        <p className="mt-4 text-center">
          <Link
            to={localizePath('/demo', locale)}
            onClick={() => track('landing_cta_clicked', { position: 'all_in_one_demo', variant, action: 'demo' })}
            className="inline-flex items-center gap-1 text-[15px] font-semibold"
            style={{ color: PINK }}
          >
            {t.sell.seeDemo} <ArrowUpRight className="w-4 h-4" aria-hidden="true" />
          </Link>
        </p>
      </div>
    </section>
  );
}

// ─── 5. A simpler solution ───────────────────────────────────────────────────
// Same idea as stan.store's "A Simpler Solution", without a price total: checked on 2026-12-03,
// a single booking app already costs about the same as Nelsy (GlossGenius Standard $28/mo,
// Acuity Starter $20/mo, monthly billing), so a "you'd pay $X elsewhere" sum would not be true.

const SIMPLER_ICONS: LucideIcon[] = [Link2, CalendarCheck, CreditCard, Bell];

function SimplerSection({ variant }: { variant: Variant }) {
  const { locale, t } = useCopy();
  const money = SITE_COPY[locale].plans.money;
  return (
    <section className="py-[60px] lg:py-[90px]" style={{ background: '#F7F3F5' }}>
      <div className="max-w-[560px] mx-auto px-6">
        <div className="text-center">
          <h2 className={`${H2} mb-4`} style={H2_STYLE}>{t.simpler.title}</h2>
          <p className="mx-auto max-w-[520px] text-base lg:text-lg text-gray-500 leading-relaxed [text-wrap:balance]">{t.simpler.sub}</p>
        </div>
        <div className="mt-8 overflow-hidden rounded-3xl bg-white shadow-[0_14px_44px_-18px_rgba(26,26,26,0.22)]">
          {t.simpler.rows.map((r, i) => {
            const Icon = SIMPLER_ICONS[i];
            return (
              <div key={r.feature} className="flex items-center gap-3.5 px-5 py-4 border-b border-gray-100">
                <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl" style={{ background: '#FDE8F3' }}>
                  <Icon className="h-5 w-5" style={{ color: PINK }} aria-hidden="true" />
                </span>
                <div className="min-w-0 flex-1">
                  <p className="text-[15px] font-bold" style={{ color: INK }}>{r.feature}</p>
                  <p className="mt-0.5 text-[13px] text-gray-400">{r.instead}</p>
                </div>
                <Check className="h-5 w-5 shrink-0" style={{ color: PINK }} strokeWidth={3} aria-hidden="true" />
              </div>
            );
          })}
          <div className="flex items-center gap-3.5 px-5 py-4" style={{ background: '#FFF0F7' }}>
            <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl text-[15px] font-black text-white" style={{ background: PINK }}>N</span>
            <div className="min-w-0 flex-1">
              <p className="text-[16px] font-extrabold" style={{ color: INK }}>Nelsy</p>
              <p className="mt-0.5 text-[13px] text-gray-500">{t.simpler.nelsyLine}</p>
            </div>
            <p className="shrink-0 text-[22px] font-extrabold tabular-nums" style={{ color: PINK }}>
              {money(PLANS.independent.monthly)}<span className="text-[12px] font-semibold text-gray-400">{t.simpler.perMonth}</span>
            </p>
          </div>
        </div>
        <div className="mt-7 text-center">
        <Link
          to="/onboarding?plan=independent_monthly"
          onClick={() => track('landing_cta_clicked', { position: 'simpler', variant, action: 'onboarding' })}
          className={`${BTN} w-full sm:w-[330px] h-[68px] lg:h-[75px] text-[17px] lg:text-[19px] text-white`}
          style={{ background: PINK, boxShadow: '0 10px 30px -10px rgba(245,43,140,0.55)' }}
        >
          {t.simpler.cta} <ArrowRight className="w-5 h-5" aria-hidden="true" />
        </Link>
        </div>
      </div>
    </section>
  );
}


// ─── 6. Pricing ──────────────────────────────────────────────────────────────

function PricingSection({ variant }: { variant: Variant }) {
  const { t } = useCopy();
  return (
    <section id="pricing" className="py-[72px] lg:py-28 bg-white scroll-mt-20">
      <div className="max-w-[1180px] mx-auto px-6 sm:px-8 lg:px-12">
        <PlanPicker
          title={t.plansTitle}
          onStartTrial={(key) => {
            track('landing_cta_clicked', { position: 'pricing', variant, plan: key, action: 'trial' });
            trackSeoCTAClicked('/', 'inline', 'Continue with Independent');
          }}
          onWaitlist={(tier, interval) => {
            track('landing_cta_clicked', { position: 'pricing', variant, plan: planKey(tier, interval), action: 'waitlist' });
          }}
        />
      </div>
    </section>
  );
}

// ─── 7. FAQ ──────────────────────────────────────────────────────────────────

function FaqSection() {
  const { t } = useCopy();
  return (
    <section className="py-[60px] lg:py-[86px]" style={{ background: '#F7F3F5' }}>
      <div className={`${WRAP} grid lg:grid-cols-[minmax(0,1fr)_570px] gap-8 lg:gap-24`}>
        <h2 className="font-bold tracking-tight leading-[1.2] text-[32px] lg:text-[38px]" style={H2_STYLE}>
          {t.faqTitle}
        </h2>
        <div className="divide-y divide-gray-300 border-b border-gray-300">
          {t.faq.map((f) => (
            <details key={f.q} className="group">
              <summary className="flex min-h-[71px] lg:min-h-[75px] items-center justify-between gap-4 py-3 cursor-pointer list-none text-[15px] font-bold" style={{ color: INK }}>
                {f.q}
                <span className="text-2xl font-light transition-transform group-open:rotate-45" aria-hidden="true">+</span>
              </summary>
              <p className="pb-5 text-[15px] text-gray-600 leading-relaxed">{f.a}</p>
            </details>
          ))}
        </div>
      </div>
    </section>
  );
}

// ─── 8. Closing: three reasons, then the trial ───────────────────────────────
// Same layout as the end of stan.store: three large rows alternating illustration and text, then
// "Try for 14 days free" with a dark button. Illustrations carry no words, so they suit every language.

function Bar({ w, tone = '#EFE6EA' }: { w: string; tone?: string }) {
  return <span className="block h-2.5 rounded-full" style={{ width: w, background: tone }} />;
}

function ClosingArt({ i }: { i: number }) {
  const card = 'relative w-[260px] lg:w-[300px] rounded-3xl bg-white p-5 shadow-[0_24px_50px_-24px_rgba(26,26,26,0.35)]';
  if (i === 0) {
    // A page being built: three service rows and a publish switch.
    return (
      <div className={card}>
        <div className="flex items-center gap-3">
          <span className="h-11 w-11 rounded-full" style={{ background: 'linear-gradient(135deg,#FFC2DD,#F52B8C)' }} />
          <div className="flex-1 space-y-2"><Bar w="70%" tone="#1A1A1A" /><Bar w="45%" /></div>
        </div>
        <div className="mt-5 space-y-3">
          {[0, 1, 2].map((r) => (
            <div key={r} className="flex items-center gap-3 rounded-2xl p-3" style={{ background: '#FBF6F8' }}>
              <span className="h-9 w-9 rounded-xl" style={{ background: r === 0 ? '#FFD3E6' : '#F3E8ED' }} />
              <div className="flex-1 space-y-1.5"><Bar w="65%" tone="#CFC4C9" /><Bar w="35%" /></div>
              <Plus className="h-4 w-4 text-gray-300" aria-hidden="true" />
            </div>
          ))}
        </div>
        <div className="mt-5 flex items-center justify-between">
          <Bar w="35%" />
          <span className="flex h-7 w-12 items-center justify-end rounded-full p-1" style={{ background: PINK }}><span className="h-5 w-5 rounded-full bg-white" /></span>
        </div>
      </div>
    );
  }
  if (i === 1) {
    // Checkout: a slot, a deposit and one pink button.
    return (
      <div className={card}>
        <div className="flex gap-2">
          {['10:30', '13:00', '15:30'].map((h, k) => (
            <span key={h} className="flex-1 rounded-xl border py-2 text-center text-[13px] font-bold tabular-nums" style={k === 0 ? { borderColor: PINK, color: PINK, background: '#FFF0F7' } : { borderColor: '#EEE6EA', color: '#6B6468' }}>{h}</span>
          ))}
        </div>
        <div className="mt-5 flex items-center justify-between rounded-2xl p-4" style={{ background: '#FBF6F8' }}>
          <CreditCard className="h-6 w-6" style={{ color: INK }} aria-hidden="true" />
          <span className="text-[26px] font-extrabold tabular-nums" style={{ color: INK }}>$20</span>
        </div>
        <span className="mt-5 flex h-12 items-center justify-center gap-2 rounded-2xl text-white" style={{ background: PINK }}>
          <Check className="h-5 w-5" strokeWidth={3} aria-hidden="true" />
        </span>
      </div>
    );
  }
  // Reminder: a notification the day before.
  return (
    <div className="relative w-[260px] lg:w-[300px] space-y-3">
      {[1, 0].map((k) => (
        <div key={k} className={`flex items-center gap-3 rounded-2xl bg-white p-4 shadow-[0_18px_40px_-20px_rgba(26,26,26,0.35)] ${k ? 'opacity-60 scale-95' : ''}`}>
          <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl" style={{ background: k ? '#F3E8ED' : PINK }}>
            <Bell className="h-5 w-5" style={{ color: k ? '#B9AEB3' : '#FFFFFF' }} aria-hidden="true" />
          </span>
          <div className="flex-1 space-y-2"><Bar w="75%" tone={k ? '#E3D9DD' : '#1A1A1A'} /><Bar w="50%" /></div>
          <span className="text-[13px] font-bold tabular-nums" style={{ color: k ? '#B9AEB3' : PINK }}>24h</span>
        </div>
      ))}
    </div>
  );
}

const CLOSING_TINTS = ['#FFE3F0', '#FFF1D6', '#E7F0FF'];

function ClosingSection({ variant }: { variant: Variant }) {
  const navigate = useNavigate();
  const { t } = useCopy();
  return (
    <section className="py-[60px] lg:py-[90px] bg-white">
      <div className={`${WRAP} space-y-14 lg:space-y-20`}>
        {t.closing.features.map((f, i) => (
          <div key={f.title} className="grid items-center gap-8 lg:gap-16 md:grid-cols-2">
            <div className={`relative flex h-[360px] lg:h-[400px] items-center justify-center overflow-hidden rounded-[32px] ${i % 2 ? 'md:order-2' : ''}`} style={{ background: CLOSING_TINTS[i] }}>
              <span className="absolute inset-x-0 top-1/2 h-24 -translate-y-1/2 -rotate-6" style={{ background: 'rgba(255,255,255,0.55)' }} aria-hidden="true" />
              <ClosingArt i={i} />
            </div>
            <div className={i % 2 ? 'md:order-1' : ''}>
              <h3 className="font-bold tracking-tight leading-[1.1] text-[32px] lg:text-[44px] [text-wrap:balance]" style={H2_STYLE}>{f.title}</h3>
              <p className="mt-4 max-w-[440px] text-base lg:text-[17px] leading-relaxed text-gray-600">{f.text}</p>
            </div>
          </div>
        ))}
        <div className="pt-4 text-center">
          <h2 className="mb-7 font-bold tracking-tight text-[28px] lg:text-[36px] [text-wrap:balance]" style={H2_STYLE}>{t.closing.title(TRIAL_DAYS)}</h2>
          <button
            type="button"
            onClick={() => {
              track('landing_cta_clicked', { position: 'final', variant, action: 'start_trial' });
              trackSeoCTAClicked('/', 'footer_cta', 'Start my trial');
              navigate('/onboarding?plan=independent_monthly');
            }}
            className={`${BTN} w-full sm:w-[320px] h-[72px] lg:h-[84px] text-[18px] lg:text-[21px] text-white`}
            style={{ background: INK }}
          >
            {t.closing.cta} <ArrowRight className="w-5 h-5" aria-hidden="true" />
          </button>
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
        <AllInOneSection variant={variant} />
        <SimplerSection variant={variant} />
        <PricingSection variant={variant} />
        <FaqSection />
        <ClosingSection variant={variant} />
      </main>
      <SiteFooter />
    </div>
  );
}
