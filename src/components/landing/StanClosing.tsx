import type { CSSProperties, ReactNode } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, Bell, CalendarCheck, Check, ChevronsRight, Clock, Link2, Mail, Send, User } from 'lucide-react';
import type { LucideIcon } from 'lucide-react';

export interface StanClosingProps {
  /** No Coding Required, Easy Checkout, Reminders Sent for You (already translated). */
  features: [{ title: string; text: string }, { title: string; text: string }, { title: string; text: string }];
  trialTitle: string;
  cta: string;
  /** Tracking only; the button itself links to /onboarding?plan=independent_monthly. */
  onStart: () => void;
}

const INK = '#1A1A1A';
const PINK = '#F52B8C';
const HEADING: CSSProperties = { color: INK, letterSpacing: '-0.02em' };
// Every visual is drawn in em on a 28.75em wide stage (460px on desktop) that shrinks with the viewport.
const STAGE: CSSProperties = { fontSize: 'min(16px, calc((100vw - 48px) / 28.75))' };
const CARD_SHADOW = '0 0.5em 1.5em rgba(26,26,26,0.10), 0 0.1em 0.3em rgba(26,26,26,0.06)';

function Phone({ src, alt, className = '' }: { src: string; alt: string; className?: string }) {
  return (
    <div className={`absolute w-[10.75em] rounded-[1.9em] bg-[#111] p-[0.45em] shadow-[0_1.2em_2.2em_rgba(26,26,26,0.2)] ${className}`}>
      <div className="relative overflow-hidden rounded-[1.5em] bg-white pt-[1.7em]">
        <span className="absolute left-1/2 top-[0.45em] h-[0.9em] w-[3.1em] -translate-x-1/2 rounded-full bg-[#111]" aria-hidden="true" />
        <img src={src} alt={alt} width={585} height={1164} loading="lazy" decoding="async" className="block h-auto w-full" />
      </div>
    </div>
  );
}

function Thumb({ n, className }: { n: 1 | 2 | 3; className: string }) {
  return <img src={`/landing/closing-thumb-${n}.webp`} alt="" width={96} height={96} loading="lazy" decoding="async" className={`shrink-0 object-cover ${className}`} />;
}

function OfferCard({ n, name, price, className }: { n: 1 | 2 | 3; name: string; price: string; className: string }) {
  return (
    <div className={`absolute z-10 flex items-center gap-[0.6em] rounded-[0.5em] bg-white py-[0.55em] pl-[0.6em] pr-[0.9em] ${className}`} style={{ boxShadow: CARD_SHADOW }}>
      <Thumb n={n} className="h-[1.8em] w-[1.8em] rounded-[0.35em]" />
      <span className="whitespace-nowrap text-[0.75em] font-bold" style={{ color: INK }}>{name}</span>
      <span className="text-[0.72em] font-bold" style={{ color: PINK }}>{price}</span>
    </div>
  );
}

/** Row 1: phone standing on a pink band, offer cards popping out to its left. */
function PageVisual() {
  return (
    <div className="relative h-[22.2em] w-[28.75em]" style={STAGE} aria-hidden="true">
      <div className="absolute left-[-100vw] right-[5em] top-[1.6em] h-[18.1em] bg-[#FFE9F3]" />
      <Phone src="/landing/closing-page.webp" alt="A Nelsy booking page on a phone: profile, services and prices" className="right-0 top-0" />
      <div className="absolute left-[1.4em] top-[3.4em] z-10 w-[12.4em] rotate-[5deg] rounded-[0.6em] bg-white p-[0.8em]" style={{ boxShadow: CARD_SHADOW }}>
        <div className="flex items-start gap-[0.6em]">
          <Thumb n={2} className="h-[2.4em] w-[2.4em] rounded-[0.4em]" />
          <div className="min-w-0">
            <p className="text-[0.8em] font-bold leading-tight" style={{ color: INK }}>Signature set</p>
            <p className="mt-[0.3em] text-[0.58em] leading-snug text-gray-500">Long-lasting gel with your choice of soft colours.</p>
            <p className="mt-[0.4em] text-[0.72em] font-bold" style={{ color: PINK }}>$55</p>
          </div>
        </div>
        <div className="mt-[0.7em] rounded-[0.35em] px-[1em] py-[0.6em] text-center text-[0.68em] font-bold text-white" style={{ backgroundColor: PINK }}>Book Now</div>
      </div>
      <span className="absolute left-[3em] top-[9.5em] z-20 leading-none"><span className="text-[2.5em] leading-none">👆</span></span>
      <OfferCard n={1} name="Gel manicure" price="$45" className="left-[6.4em] top-[12.9em]" />
      <OfferCard n={3} name="Minimal nail art" price="$65" className="left-[8.6em] top-[16em]" />
    </div>
  );
}

/** Row 2: public page, chevron, booking step, on a cream band that bleeds to the right edge. */
function CheckoutVisual() {
  return (
    <div className="relative h-[22.2em] w-[28.75em]" style={STAGE}>
      <div className="absolute left-[10em] right-[-100vw] top-[2.3em] h-[17.6em] bg-[#FFF4DC]" aria-hidden="true" />
      <Phone src="/landing/closing-page.webp" alt="Nelsy public page with services, prices and a Book now button" className="left-0 top-0" />
      <ChevronsRight className="absolute left-[12.5em] top-[9.2em] h-[3.8em] w-[3.8em] text-[#8F8674]" strokeWidth={2.5} aria-hidden="true" />
      <Phone src="/landing/closing-booking.webp" alt="Nelsy booking screen where the client picks a date and a time" className="right-0 top-0" />
    </div>
  );
}

// Two tiles per line; x is the left edge of each tile, y the top of the line (all in em).
const TILE_ROWS: { y: number; x: [number, number]; icons: [LucideIcon, LucideIcon]; tints: [string, string] }[] = [
  { y: 1.8, x: [0.2, 6.1], icons: [Mail, CalendarCheck], tints: ['#FFFFFF', '#FFF4DC'] },
  { y: 7.2, x: [-0.9, 4.7], icons: [Clock, User], tints: [PINK, '#FFFFFF'] },
  { y: 12.6, x: [0.9, 6.4], icons: [Check, Send], tints: ['#FFFFFF', INK] },
];
const isDark = (tint: string) => tint === PINK || tint === INK;

/** Row 3: big pink circle with a bell, six small icon tiles chained to it, on a lavender band. */
function RemindersVisual() {
  return (
    <div className="relative h-[18.6em] w-[28.75em]" style={STAGE} aria-hidden="true">
      <div className="absolute inset-y-0 left-[-100vw] right-[8em] bg-[#EFEAFF]" />
      {TILE_ROWS.map(({ y, x, icons, tints }) => (
        <div key={y}>
          {[x[0] + 4.2 + (x[1] - x[0] - 4.2 - 1.5) / 2, x[1] + 4.2 + 0.2, x[1] + 4.2 + 1.9].map((left) => (
            <Link2 key={left} className="absolute h-[1.5em] w-[1.5em] text-[#B7A8F0]" strokeWidth={2.4} style={{ left: `${left}em`, top: `${y + 1.35}em` }} />
          ))}
          {icons.map((Icon, i) => (
            <span
              key={x[i]}
              className="absolute z-10 flex h-[4.2em] w-[4.2em] items-center justify-center rounded-full"
              style={{ left: `${x[i]}em`, top: `${y}em`, backgroundColor: tints[i], boxShadow: '0 0.5em 1.2em rgba(74,52,160,0.16), 0 0.1em 0.3em rgba(26,26,26,0.06)' }}
            >
              <Icon className="h-[1.9em] w-[1.9em]" style={{ color: isDark(tints[i]) ? '#FFFFFF' : PINK }} strokeWidth={2.2} />
            </span>
          ))}
        </div>
      ))}
      <div
        className="absolute right-0 top-0 z-10 flex h-[18.6em] w-[18.6em] items-center justify-center rounded-full"
        style={{ background: 'linear-gradient(160deg, #FF6FB0, #F52B8C)', boxShadow: '0 1.6em 2.6em -0.6em rgba(245,43,140,0.38)' }}
      >
        <Bell className="h-[8.6em] w-[8.6em] text-white" strokeWidth={2} />
      </div>
    </div>
  );
}

function Row({ title, text, visual, flip = false }: { title: string; text: string; visual: ReactNode; flip?: boolean }) {
  return (
    <div className={`mx-auto max-w-[1360px] px-6 lg:grid lg:items-center lg:gap-[60px] ${flip ? 'lg:grid-cols-[minmax(0,1fr)_460px]' : 'lg:grid-cols-[460px_minmax(0,1fr)]'}`}>
      <div className={flip ? 'lg:order-2' : ''}>{visual}</div>
      <div className={`mt-9 lg:mt-0 ${flip ? 'lg:text-right' : ''}`}>
        <h3 className="text-[32px] font-extrabold leading-[1.15] [text-wrap:balance] lg:text-[44px]" style={HEADING}>{title}</h3>
        <p className={`mt-5 max-w-[570px] text-[16px] leading-[1.45] lg:mt-9 ${flip ? 'lg:ml-auto' : ''}`} style={{ color: INK }}>{text}</p>
      </div>
    </div>
  );
}

export default function StanClosing({ features, trialTitle, cta, onStart }: StanClosingProps) {
  // Longer labels (French, German) get a smaller size so they stay on one line inside the 320px pill.
  const ctaSize = cta.length <= 15 ? 'text-[21px] lg:text-[24px]' : cta.length <= 20 ? 'text-[19px] lg:text-[21px]' : 'text-[16px] lg:text-[18px]';
  return (
    <section className="overflow-hidden bg-white pb-[72px] pt-[60px] lg:pb-[110px] lg:pt-[90px]">
      <div className="space-y-[72px] lg:space-y-14">
        <Row title={features[0].title} text={features[0].text} visual={<PageVisual />} />
        <Row title={features[1].title} text={features[1].text} visual={<CheckoutVisual />} flip />
        <Row title={features[2].title} text={features[2].text} visual={<RemindersVisual />} />
      </div>

      <div className="mx-auto mt-24 flex max-w-[1200px] flex-col items-center px-6 text-center lg:mt-[150px]">
        <h2 className="text-[28px] font-extrabold leading-[1.2] [text-wrap:balance] lg:text-[36px]" style={HEADING}>{trialTitle}</h2>
        <Link
          to="/onboarding?plan=independent_monthly"
          onClick={onStart}
          className={`mt-9 inline-flex h-[72px] w-full max-w-[320px] items-center justify-center gap-2.5 whitespace-nowrap rounded-full px-6 font-bold text-white shadow-[0_26px_44px_-18px_rgba(26,26,26,0.5)] transition-transform duration-200 hover:-translate-y-0.5 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#1A1A1A] lg:mt-[56px] lg:h-[84px] ${ctaSize}`}
          style={{ backgroundColor: INK }}
        >
          {cta}
          <ArrowRight className="h-6 w-6 shrink-0" strokeWidth={2.5} aria-hidden="true" />
        </Link>
      </div>
    </section>
  );
}
