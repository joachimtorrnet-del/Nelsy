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
const CARD_SHADOW = '0 0.6em 1.6em rgba(26,26,26,0.12)';

function Phone({ src, alt, className = '' }: { src: string; alt: string; className?: string }) {
  return (
    <div className={`absolute w-[11.5em] rounded-[2em] bg-[#111] p-[0.45em] shadow-[0_1.2em_2.4em_rgba(26,26,26,0.22)] ${className}`}>
      <div className="relative overflow-hidden rounded-[1.6em] bg-white pt-[1.9em]">
        <span className="absolute left-1/2 top-[0.5em] h-[1em] w-[3.4em] -translate-x-1/2 rounded-full bg-[#111]" aria-hidden="true" />
        <img src={src} alt={alt} width={585} height={1266} loading="lazy" decoding="async" className="block h-auto w-full" />
      </div>
    </div>
  );
}

function OfferCard({ name, price, className }: { name: string; price: string; className: string }) {
  return (
    <div className={`absolute z-10 flex items-center gap-[0.6em] rounded-[0.5em] bg-white px-[0.8em] py-[0.7em] ${className}`} style={{ boxShadow: CARD_SHADOW }}>
      <span className="h-[1.5em] w-[1.5em] shrink-0 rounded-[0.35em]" style={{ background: 'linear-gradient(135deg, #FFD1E6, #FF8FC4)' }} />
      <span className="whitespace-nowrap text-[0.75em] font-bold" style={{ color: INK }}>{name}</span>
      <span className="text-[0.72em] font-bold" style={{ color: PINK }}>{price}</span>
    </div>
  );
}

/** Row 1: phone standing on a pink band, offer cards popping out to its left. */
function PageVisual() {
  return (
    <div className="relative h-[26em] w-[28.75em]" style={STAGE} aria-hidden="true">
      <div className="absolute left-[-100vw] right-[5.5em] top-[3.6em] h-[18.75em] bg-[#FFE9F3]" />
      <Phone src="/landing/closing-page.webp" alt="A Nelsy booking page on a phone: profile, services and prices" className="right-0 top-0" />
      <div className="absolute left-[0.6em] top-[5em] z-10 w-[12.4em] rotate-[5deg] rounded-[0.6em] bg-white p-[0.9em]" style={{ boxShadow: CARD_SHADOW }}>
        <div className="flex items-start gap-[0.6em]">
          <span className="h-[1.9em] w-[1.9em] shrink-0 rounded-[0.4em]" style={{ background: 'linear-gradient(135deg, #FFD1E6, #FF6FB0)' }} />
          <div className="min-w-0">
            <p className="text-[0.8em] font-bold leading-tight" style={{ color: INK }}>Gel-X Full Set</p>
            <p className="mt-[0.3em] text-[0.6em] leading-snug text-gray-500">Soft gel extensions, shaped and finished in your colour.</p>
            <p className="mt-[0.4em] text-[0.72em] font-bold" style={{ color: PINK }}>$60</p>
          </div>
        </div>
        <div className="mt-[0.7em] rounded-[0.35em] px-[1em] py-[0.6em] text-[0.68em] font-bold text-white" style={{ backgroundColor: PINK }}>Book Now</div>
      </div>
      <span className="absolute left-[3.4em] top-[12em] z-20 leading-none"><span className="text-[2.6em] leading-none">👆</span></span>
      <OfferCard name="Builder Gel Infill" price="$45" className="left-[4.6em] top-[15.2em]" />
      <OfferCard name="Nail Art Add-on" price="$15" className="left-[7em] top-[18.6em]" />
    </div>
  );
}

/** Row 2: public page, chevron, booking step, on a cream band that bleeds to the right edge. */
function CheckoutVisual() {
  return (
    <div className="relative h-[26em] w-[28.75em]" style={STAGE}>
      <div className="absolute left-[10em] right-[-100vw] top-[3.6em] h-[18.75em] bg-[#FFF4DC]" aria-hidden="true" />
      <Phone src="/landing/closing-page.webp" alt="Nelsy public page with services, prices and a Book now button" className="left-0 top-0" />
      <ChevronsRight className="absolute left-[12.6em] top-[11em] h-[3.6em] w-[3.6em] text-[#8F8674]" strokeWidth={2.5} aria-hidden="true" />
      <Phone src="/landing/closing-booking.webp" alt="Nelsy booking screen where the client picks a date and a time" className="right-0 top-0" />
    </div>
  );
}

const TILES: { Icon: LucideIcon; pos: string; link: string }[] = [
  { Icon: Mail, pos: 'left-[0.6em] top-[1.6em]', link: 'left-[5.1em] top-[3.1em]' },
  { Icon: CalendarCheck, pos: 'left-[6.6em] top-[1.6em]', link: 'left-[11em] top-[3.1em]' },
  { Icon: Clock, pos: 'left-[-0.3em] top-[7.2em]', link: 'left-[4.2em] top-[8.7em]' },
  { Icon: User, pos: 'left-[5.6em] top-[7.2em]', link: 'left-[9.9em] top-[8.7em]' },
  { Icon: Check, pos: 'left-[2em] top-[12.8em]', link: 'left-[6.5em] top-[14.3em]' },
  { Icon: Send, pos: 'left-[7.8em] top-[12.8em]', link: 'left-[12.2em] top-[14.3em]' },
];

/** Row 3: big pink circle with a bell, six small icon tiles chained to it, on a lavender band. */
function RemindersVisual() {
  return (
    <div className="relative h-[18.75em] w-[28.75em]" style={STAGE} aria-hidden="true">
      <div className="absolute inset-y-0 left-[-100vw] right-[9em] bg-[#EFEAFF]" />
      {TILES.map(({ Icon, pos, link }) => (
        <div key={pos}>
          <Link2 className={`absolute h-[1.5em] w-[1.5em] text-[#CFC4F7] ${link}`} strokeWidth={2.5} />
          <span className={`absolute z-10 flex h-[4.2em] w-[4.2em] items-center justify-center rounded-full bg-white ${pos}`} style={{ boxShadow: CARD_SHADOW }}>
            <Icon className="h-[1.9em] w-[1.9em]" style={{ color: PINK }} strokeWidth={2.2} />
          </span>
        </div>
      ))}
      <div
        className="absolute right-0 top-0 z-10 flex h-[18.75em] w-[18.75em] items-center justify-center rounded-full"
        style={{ background: 'linear-gradient(160deg, #FF6FB0, #F52B8C)', boxShadow: '0 1.4em 2.8em rgba(245,43,140,0.28)' }}
      >
        <Bell className="h-[8.6em] w-[8.6em] text-white" strokeWidth={2} />
      </div>
    </div>
  );
}

function Row({ title, text, visual, flip = false }: { title: string; text: string; visual: ReactNode; flip?: boolean }) {
  return (
    <div className={`mx-auto max-w-[1200px] px-6 lg:grid lg:items-center lg:gap-14 ${flip ? 'lg:grid-cols-[minmax(0,1fr)_460px]' : 'lg:grid-cols-[460px_minmax(0,1fr)]'}`}>
      <div className={flip ? 'lg:order-2' : ''}>{visual}</div>
      <div className={`mt-10 lg:mt-0 ${flip ? 'lg:text-right' : ''}`}>
        <h3 className="text-[32px] font-extrabold leading-[1.15] [text-wrap:balance] lg:text-[44px]" style={HEADING}>{title}</h3>
        <p className={`mt-5 max-w-[560px] text-[16px] leading-[1.5] lg:mt-7 ${flip ? 'lg:ml-auto' : ''}`} style={{ color: INK }}>{text}</p>
      </div>
    </div>
  );
}

export default function StanClosing({ features, trialTitle, cta, onStart }: StanClosingProps) {
  return (
    <section className="overflow-hidden bg-white py-[60px] lg:py-[90px]">
      <div className="space-y-20 lg:space-y-12">
        <Row title={features[0].title} text={features[0].text} visual={<PageVisual />} />
        <Row title={features[1].title} text={features[1].text} visual={<CheckoutVisual />} flip />
        <Row title={features[2].title} text={features[2].text} visual={<RemindersVisual />} />
      </div>

      <div className="mx-auto mt-24 flex max-w-[1200px] flex-col items-center px-6 text-center lg:mt-36">
        <h2 className="text-[28px] font-extrabold leading-[1.2] [text-wrap:balance] lg:text-[36px]" style={HEADING}>{trialTitle}</h2>
        <Link
          to="/onboarding?plan=independent_monthly"
          onClick={onStart}
          className="mt-10 inline-flex h-[72px] w-full max-w-[320px] items-center justify-center gap-2.5 whitespace-nowrap rounded-full px-6 text-[19px] font-bold text-white shadow-[0_24px_40px_-16px_rgba(26,26,26,0.45)] transition-transform duration-200 hover:-translate-y-0.5 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#1A1A1A] lg:mt-14 lg:h-[84px] lg:text-[21px]"
          style={{ backgroundColor: INK }}
        >
          {cta}
          <ArrowRight className="h-6 w-6 shrink-0" strokeWidth={2.5} aria-hidden="true" />
        </Link>
      </div>
    </section>
  );
}
