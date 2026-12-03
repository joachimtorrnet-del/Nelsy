import { Link } from 'react-router-dom';
import { ArrowUpRight, BookOpen, CalendarCheck, CreditCard, ShoppingBag, Video } from 'lucide-react';
import type { LucideIcon } from 'lucide-react';

export interface StanShowcaseProps {
  title: string;
  sub: string;
  /** Bookings, Deposits, Digital products, Video sessions, Shop my kit (already translated, upper case). */
  bubbles: [string, string, string, string, string];
  demoHref: string;
  demoLabel: string;
  onDemoClick: () => void;
}

const PINK = '#F52B8C';

/*
 * Every size inside the stage is expressed in cqw (1cqw = 1% of the stage width),
 * so the whole composition scales as one picture. Below md the bubbles sit in a row
 * above and below the devices; from md they surround the laptop like the reference.
 */
const BUBBLES: { Icon: LucideIcon; pos: string; tilt: string }[] = [
  // Bookings: top left
  { Icon: CalendarCheck, tilt: '-rotate-3', pos: 'left-[1%] top-[3cqw] w-[27cqw] md:left-[5.2%] md:top-[2cqw] md:w-[19.4cqw]' },
  // Deposits: top centre, above the laptop
  { Icon: CreditCard, tilt: '', pos: 'left-[35.5%] top-0 w-[26cqw] md:left-[47.8%] md:top-0 md:w-[17.2cqw]' },
  // Digital products: right
  { Icon: BookOpen, tilt: 'rotate-3', pos: 'left-[70%] top-[4cqw] w-[28cqw] md:left-[82.5%] md:top-[8.5cqw] md:w-[16.5cqw]' },
  // Video sessions: lower left, the large one
  { Icon: Video, tilt: '-rotate-6', pos: 'left-[4%] top-[82.5cqw] w-[29cqw] md:left-0 md:top-[30.8cqw] md:w-[22.8cqw]' },
  // Shop my kit: lower right
  { Icon: ShoppingBag, tilt: 'rotate-6', pos: 'left-[38%] top-[85.5cqw] w-[25cqw] md:left-[86.5%] md:top-[38cqw] md:w-[14.5cqw]' },
];

export default function StanShowcase({ title, sub, bubbles, demoHref, demoLabel, onDemoClick }: StanShowcaseProps) {
  return (
    <section className="overflow-hidden bg-white px-4 py-[60px] text-center lg:py-[90px]">
      <h2 className="mx-auto max-w-[760px] text-[30px] font-bold leading-[1.15] text-[#1A1A1A] [text-wrap:balance] lg:text-[38px]">
        {title}
      </h2>
      <p className="mx-auto mt-3 max-w-[620px] text-[16px] leading-relaxed text-gray-500 [text-wrap:balance] lg:text-[18px]">
        {sub}
      </p>

      {/* Stage */}
      <div className="mx-auto mt-10 w-full max-w-[420px] [container-type:inline-size] md:max-w-[920px] lg:mt-14">
        <div className="relative h-[113cqw] md:h-[69cqw]">
          {BUBBLES.map(({ Icon, pos, tilt }, i) => (
            <div
              key={i}
              className={`absolute flex aspect-square items-center justify-center rounded-full border-2 border-[#FBD0E3] bg-[#FFE9F3] md:border-[3px] ${pos}`}
            >
              <div className={`flex w-full flex-col items-center ${tilt}`}>
                <span className="flex aspect-square w-[36%] items-center justify-center rounded-[26%] bg-white shadow-[0_3px_10px_rgba(245,43,140,0.14)]">
                  <Icon className="h-[56%] w-[56%]" color={PINK} strokeWidth={2} aria-hidden="true" />
                </span>
                <span className="mt-[6%] max-w-[76%] text-[max(8px,2.3cqw)] font-bold uppercase leading-[1.15] tracking-[0.01em] text-[#1A1A1A] [text-wrap:balance] md:text-[max(10px,1.42cqw)]">
                  {bubbles[i]}
                </span>
              </div>
            </div>
          ))}

          {/* Laptop */}
          <div className="absolute left-0 top-[31.5cqw] w-[88%] [container-type:inline-size] md:left-[13.9%] md:top-[16cqw] md:w-[78.3%]">
            <div className="mx-auto w-[81%] rounded-t-[2.2cqw] bg-[#17171B] px-[1.4cqw] pb-[1.8cqw] pt-[1.4cqw] shadow-[inset_0_0_0_1px_rgba(255,255,255,0.08)]">
              <img
                src="/landing/showcase-dashboard.webp"
                alt="Nelsy dashboard on a laptop: the My Studio page listing a nail artist's services with prices and a live preview"
                width={1600}
                height={1000}
                loading="lazy"
                decoding="async"
                className="block h-auto w-full rounded-[0.5cqw] bg-white"
              />
            </div>
            <div className="relative h-[2cqw] rounded-b-[1.6cqw] rounded-t-[0.3cqw] bg-gradient-to-b from-[#E3E4E8] via-[#B9BBC2] to-[#7E8088]">
              <span className="absolute left-1/2 top-0 h-[0.7cqw] w-[14%] -translate-x-1/2 rounded-b-[0.7cqw] bg-[#8E9098]" />
            </div>
            <div className="mx-auto mt-[0.6cqw] h-[2.2cqw] w-[88%] rounded-[50%] bg-black/20 blur-[1.6cqw]" />
          </div>

          {/* Phone, overlapping the right side of the laptop */}
          <div className="absolute left-[69.5%] top-[38cqw] w-[30cqw] [container-type:inline-size] md:left-[65.5%] md:top-[22.5cqw] md:w-[20.9cqw]">
            <div className="relative rounded-[16cqw] bg-[#0B0B0D] p-[3.4cqw] shadow-[0_0_0_1px_#3A3A40,0_18px_40px_-12px_rgba(26,26,26,0.45)]">
              <div className="flex aspect-[390/844] flex-col justify-end overflow-hidden rounded-[12.8cqw] bg-white">
                <img
                  src="/landing/showcase-phone.webp"
                  alt="Nelsy public booking page on a phone: a nail artist's profile and services with photos, prices and a Book now button"
                  width={640}
                  height={1284}
                  loading="lazy"
                  decoding="async"
                  className="block h-auto w-full"
                />
              </div>
              <span className="absolute left-1/2 top-[7cqw] h-[8.5cqw] w-[31cqw] -translate-x-1/2 rounded-full bg-[#0B0B0D]" />
            </div>
          </div>
        </div>
      </div>

      <Link
        to={demoHref}
        onClick={onDemoClick}
        className="mt-6 inline-flex items-center gap-1.5 text-[15px] font-semibold text-[#F52B8C] underline-offset-4 hover:underline lg:mt-8"
      >
        {demoLabel}
        <ArrowUpRight className="h-4 w-4" strokeWidth={2.4} aria-hidden="true" />
      </Link>
    </section>
  );
}
