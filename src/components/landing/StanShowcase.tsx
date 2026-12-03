import { Link } from 'react-router-dom';
import { ArrowUpRight } from 'lucide-react';
import type { ReactNode } from 'react';

export interface StanShowcaseProps {
  title: string;
  sub: string;
  /** Bookings, Deposits, Digital products, Video sessions, Shop my kit (already translated, upper case). */
  bubbles: [string, string, string, string, string];
  demoHref: string;
  demoLabel: string;
  onDemoClick: () => void;
}

// Illustration palette: brand pink, deep pink, mid pink, pale pink, white.
const P = '#F52B8C';
const D = '#C8176C';
const M = '#FF8FC2';
const L = '#FFD0E4';
const W = '#FFFFFF';

/*
 * Every size inside the stage is expressed in cqw (1cqw = 1% of the stage width),
 * so the whole composition scales as one picture. Below md the bubbles sit in a row
 * above and below the devices; from md they surround the laptop like the reference.
 * Each bubble holds a small layered illustration drawn on a 64 x 64 grid.
 */
const BUBBLES: { art: ReactNode; pos: string; tilt: string }[] = [
  {
    // Bookings: top left, a calendar with a date
    tilt: '-rotate-3',
    pos: 'left-[1%] top-[4cqw] w-[27cqw] md:left-[4%] md:top-[1cqw] md:w-[19.4cqw]',
    art: (
      <>
        <rect x="9" y="11" width="46" height="43" rx="9" fill={W} />
        <path d="M9 20a9 9 0 0 1 9-9h28a9 9 0 0 1 9 9v6H9z" fill={P} />
        <rect x="19" y="5" width="5.5" height="12" rx="2.75" fill={D} />
        <rect x="39.5" y="5" width="5.5" height="12" rx="2.75" fill={D} />
        <text x="32" y="47" textAnchor="middle" fontSize="19" fontWeight="800" fill="#1A1A1A">14</text>
      </>
    ),
  },
  {
    // Deposits: top centre above the laptop, a card with a paid tag
    tilt: '',
    pos: 'left-[36.5%] top-0 w-[27cqw] md:left-[47.8%] md:top-0 md:w-[17.2cqw]',
    art: (
      <>
        <g transform="rotate(-8 32 32)">
          <rect x="5" y="14" width="48" height="33" rx="7" fill={P} />
          <rect x="5" y="21" width="48" height="7" fill={D} />
          <rect x="11" y="34" width="11" height="7" rx="2" fill={L} />
          <rect x="26" y="36" width="14" height="3" rx="1.5" fill={M} />
        </g>
        <circle cx="47" cy="45" r="12.5" fill={W} stroke={L} strokeWidth="2" />
        <path d="M41.5 45.5l4 4 7.5-8.5" fill="none" stroke={P} strokeWidth="3.4" strokeLinecap="round" strokeLinejoin="round" />
      </>
    ),
  },
  {
    // Digital products: right, a guide book
    tilt: 'rotate-3',
    pos: 'left-[72%] top-[4cqw] w-[27cqw] md:left-[82.5%] md:top-[8.5cqw] md:w-[16.5cqw]',
    art: (
      <>
        <path d="M13 13h31a6 6 0 0 1 6 6v38H18a5 5 0 0 1-5-5z" fill={D} />
        <path d="M18 47h30v8H18a4 4 0 0 1 0-8z" fill={W} />
        <path d="M21 51h27" stroke={L} strokeWidth="1.6" strokeLinecap="round" />
        <path d="M13 13a6 6 0 0 1 6-6h25a6 6 0 0 1 6 6v34H18a5 5 0 0 0-5 5z" fill={P} />
        <path d="M13 13a6 6 0 0 1 6-6h2v40h-3a5 5 0 0 0-5 5z" fill={M} />
        <rect x="27" y="16" width="17" height="4.5" rx="2.25" fill={W} />
        <rect x="27" y="24.5" width="11" height="3.5" rx="1.75" fill={L} />
        <path d="M37 47v11l3.5-3 3.5 3V47z" fill={M} />
      </>
    ),
  },
  {
    // Video sessions: lower left, the large one, a camera with a play button
    tilt: '-rotate-6',
    pos: 'left-[3%] top-[83cqw] w-[29cqw] md:left-0 md:top-[30.8cqw] md:w-[22.8cqw]',
    art: (
      <>
        <path d="M43 27l12-7.5a2 2 0 0 1 3 1.7v21.6a2 2 0 0 1-3 1.7L43 37z" fill={M} />
        <rect x="5" y="15" width="40" height="34" rx="10" fill={P} />
        <circle cx="25" cy="32" r="10.5" fill={W} />
        <path d="M22 26.6v10.8a1 1 0 0 0 1.5.9l8.8-5.4a1 1 0 0 0 0-1.8l-8.8-5.4a1 1 0 0 0-1.5.9z" fill={P} />
        <circle cx="12.5" cy="22" r="2" fill={L} />
      </>
    ),
  },
  {
    // Shop my kit: lower right, a shopping bag with a heart
    tilt: 'rotate-6',
    pos: 'left-[36.5%] top-[86cqw] w-[26cqw] md:left-[86.5%] md:top-[38cqw] md:w-[14.5cqw]',
    art: (
      <>
        <path d="M22 26v-7a10 10 0 0 1 20 0v7" fill="none" stroke={D} strokeWidth="4" strokeLinecap="round" />
        <path d="M12 22h40l3.2 29.4a6 6 0 0 1-6 6.6H14.800a6 6 0 0 1-6-6.600z" fill={P} />
        <path d="M12 22h40l.8 7H11.200z" fill={M} />
        <path d="M32 51s-9.500-5.600-9.500-11.800a5.200 5.200 0 0 1 9.500-3 5.200 5.200 0 0 1 9.500 3C41.500 45.400 32 51 32 51z" fill={W} />
      </>
    ),
  },
];

export default function StanShowcase({ title, sub, bubbles, demoHref, demoLabel, onDemoClick }: StanShowcaseProps) {
  return (
    <section className="overflow-hidden bg-white px-4 py-[60px] text-center lg:py-[90px]">
      <h2 className="mx-auto max-w-[820px] text-[30px] font-bold leading-[1.15] tracking-[-0.01em] text-[#1A1A1A] [text-wrap:balance] lg:text-[38px]">
        {title}
      </h2>
      <p className="mx-auto mt-3 max-w-[620px] text-[16px] leading-relaxed text-gray-500 [text-wrap:balance] lg:mt-4 lg:max-w-[900px] lg:text-[18px]">
        {sub}
      </p>

      {/* Stage */}
      <div className="mx-auto mt-10 w-full max-w-[420px] [container-type:inline-size] md:max-w-[920px] lg:mt-16">
        <div className="relative h-[115cqw] md:h-[69cqw]">
          {BUBBLES.map(({ art, pos, tilt }, i) => (
            <div
              key={i}
              className={`absolute flex aspect-square items-center justify-center rounded-full border border-[#FBD0E3] bg-[radial-gradient(circle_at_32%_22%,#FFF8FB_0%,#FFE9F3_52%,#FFDBEA_100%)] shadow-[inset_0_-0.8cqw_1.8cqw_rgba(245,43,140,0.10),inset_0_0.3cqw_0.4cqw_rgba(255,255,255,0.9),0_0_0_0.5cqw_rgba(255,233,243,0.75)] ${pos}`}
            >
              <div className={`flex w-full flex-col items-center ${tilt}`}>
                <svg
                  viewBox="0 0 64 64"
                  aria-hidden="true"
                  className="w-[45%] drop-shadow-[0_0.5cqw_0.7cqw_rgba(200,23,108,0.25)]"
                >
                  {art}
                </svg>
                <span className="mt-[5%] max-w-[76%] text-[max(8.5px,2.3cqw)] font-extrabold uppercase leading-[1.15] tracking-[0.01em] text-[#1A1A1A] [text-wrap:balance] md:text-[max(10px,1.42cqw)]">
                  {bubbles[i]}
                </span>
              </div>
            </div>
          ))}

          {/* Laptop: dark lid with camera dot, aluminium base with notch, soft floor shadow */}
          <div className="absolute left-0 top-[32cqw] w-[88%] [container-type:inline-size] md:left-[13.9%] md:top-[16cqw] md:w-[78.3%]">
            <div className="relative mx-auto w-[81%] rounded-t-[2cqw] bg-[#101013] px-[1.05cqw] pb-[1.3cqw] pt-[1.5cqw] shadow-[0_0_0_0.22cqw_#2E2F35,inset_0_0_0_1px_rgba(255,255,255,0.06)]">
              <span className="absolute left-1/2 top-[0.5cqw] h-[0.5cqw] w-[0.5cqw] -translate-x-1/2 rounded-full bg-[#30333D]" />
              <img
                src="/landing/showcase-dashboard.webp"
                alt="Nelsy dashboard on a laptop: the My Studio page listing a nail artist's services with prices and a live preview"
                width={1600}
                height={1000}
                loading="lazy"
                decoding="async"
                className="block h-auto w-full rounded-[0.35cqw] bg-white"
              />
            </div>
            <div className="relative h-[1.9cqw] rounded-b-[1.5cqw] rounded-t-[0.25cqw] bg-gradient-to-b from-[#F1F2F4] via-[#C5C7CD] to-[#83858D] shadow-[inset_0_1px_0_rgba(255,255,255,0.9)]">
              <span className="absolute left-1/2 top-0 h-[0.65cqw] w-[13%] -translate-x-1/2 rounded-b-[0.65cqw] bg-gradient-to-b from-[#9A9CA4] to-[#B4B6BD]" />
            </div>
            <div className="mx-auto mt-[0.5cqw] h-[2.4cqw] w-[90%] rounded-[50%] bg-black/20 blur-[1.6cqw]" />
          </div>

          {/* Phone, overlapping the lower right of the laptop */}
          <div className="absolute left-[69.5%] top-[39cqw] w-[30cqw] [container-type:inline-size] md:left-[65.5%] md:top-[22.5cqw] md:w-[20.9cqw]">
            <span className="absolute -left-[0.9cqw] top-[40cqw] h-[13cqw] w-[1.4cqw] rounded-l-[0.9cqw] bg-[#24252A]" />
            <span className="absolute -right-[0.9cqw] top-[52cqw] h-[20cqw] w-[1.4cqw] rounded-r-[0.9cqw] bg-[#24252A]" />
            <div className="relative rounded-[16.5cqw] bg-[#0B0B0D] p-[3.4cqw] shadow-[0_0_0_0.9cqw_#2B2C31,inset_0_0_0_0.5cqw_#3F4047,0_14cqw_22cqw_-10cqw_rgba(26,26,26,0.5)]">
              <div className="relative flex aspect-[390/844] flex-col justify-end overflow-hidden rounded-[13.2cqw] bg-white">
                <img
                  src="/landing/showcase-phone.webp"
                  alt="Nelsy public booking page on a phone: a nail artist's profile and services with photos, prices and a Book now button"
                  width={640}
                  height={1284}
                  loading="lazy"
                  decoding="async"
                  className="block h-auto w-full"
                />
                {/* Soft fade so the page never ends on a cut line, plus the home indicator */}
                <span className="absolute inset-x-0 bottom-0 h-[34cqw] bg-gradient-to-t from-white via-white to-white/0" />
                <span className="absolute bottom-[3cqw] left-1/2 h-[1.7cqw] w-[36cqw] -translate-x-1/2 rounded-full bg-[#1A1A1A]" />
              </div>
              <span className="absolute left-1/2 top-[7cqw] h-[8.5cqw] w-[30cqw] -translate-x-1/2 rounded-full bg-[#0B0B0D]" />
            </div>
          </div>
        </div>
      </div>

      <Link
        to={demoHref}
        onClick={onDemoClick}
        className="mt-6 inline-flex items-center gap-1.5 text-[15px] font-semibold text-[#F52B8C] underline-offset-4 hover:underline lg:mt-10 lg:text-[16px]"
      >
        {demoLabel}
        <ArrowUpRight className="h-4 w-4" strokeWidth={2.4} aria-hidden="true" />
      </Link>
    </section>
  );
}
