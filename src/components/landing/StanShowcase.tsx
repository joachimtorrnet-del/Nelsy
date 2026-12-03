export interface StanShowcaseProps {
  title: string;
  sub: string;
  /** Bookings, Deposits, Digital products, Video sessions, Shop my kit (already translated, upper case). */
  bubbles: [string, string, string, string, string];
}

/*
 * Every size inside the stage is expressed in cqw (1cqw = 1% of the stage width), so the whole
 * composition scales as one picture. Below md the bubbles sit in a row above and below the
 * devices; from md they surround the laptop like the reference. Bubbles follow stan.store's:
 * a flat pale disc with a lighter rim, one large glossy icon and a bold label.
 */
const BUBBLES: { icon: string; pos: string; tilt: string }[] = [
  { icon: '📅', tilt: '-rotate-3', pos: 'left-0 top-[3cqw] w-[31cqw] md:left-[4%] md:top-[1cqw] md:w-[19.4cqw]' },
  { icon: '💳', tilt: '', pos: 'left-[34.5%] top-0 w-[31cqw] md:left-[47.8%] md:top-0 md:w-[17.2cqw]' },
  { icon: '📕', tilt: 'rotate-3', pos: 'left-[69%] top-[3cqw] w-[31cqw] md:left-[82.5%] md:top-[8.5cqw] md:w-[16.5cqw]' },
  { icon: '🎥', tilt: '-rotate-6', pos: 'left-[1%] top-[90cqw] w-[31cqw] md:left-0 md:top-[30.8cqw] md:w-[22.8cqw]' },
  { icon: '🛍️', tilt: 'rotate-6', pos: 'left-[35%] top-[93cqw] w-[31cqw] md:left-[84.5%] md:top-[38cqw] md:w-[15.5cqw]' },
];

export default function StanShowcase({ title, sub, bubbles }: StanShowcaseProps) {
  return (
    <section className="overflow-hidden bg-white px-4 py-16 text-center lg:px-12 lg:py-24">
      <h2 className="mx-auto max-w-[820px] text-[28px] font-extrabold leading-[1.15] tracking-[-0.02em] text-[#1A1A1A] [text-wrap:balance] lg:text-[40px]">
        {title}
      </h2>
      <p className="mx-auto mt-3 max-w-[620px] text-[16px] leading-relaxed text-gray-500 [text-wrap:balance] lg:mt-4 lg:max-w-[900px] lg:text-[18px]">
        {sub}
      </p>

      {/* Stage */}
      <div className="mx-auto mt-10 w-full max-w-[420px] [container-type:inline-size] md:max-w-[920px] lg:mt-16">
        <div className="relative h-[126cqw] md:h-[69cqw]">
          {BUBBLES.map(({ icon, pos, tilt }, i) => (
            <div
              key={icon}
              className={`absolute flex aspect-square items-center justify-center rounded-full bg-[#FFE9F3] shadow-[0_0_0_0.55cqw_#FFF4F8] [container-type:inline-size] ${pos}`}
            >
              <div className={`flex w-full flex-col items-center ${tilt}`}>
                <span aria-hidden="true" className="text-[30cqw] leading-none md:text-[36cqw] drop-shadow-[0_3cqw_3cqw_rgba(120,20,70,0.18)]">{icon}</span>
                <span className="mt-[4cqw] max-w-[86%] md:max-w-[72%] text-[max(11px,7.6cqw)] font-extrabold uppercase leading-[1.12] text-[#1A1A1A] [text-wrap:balance]">
                  {bubbles[i]}
                </span>
              </div>
            </div>
          ))}

          {/* Laptop: dark lid with camera dot, aluminium base with notch, soft floor shadow */}
          <div className="absolute left-0 top-[37cqw] w-[88%] [container-type:inline-size] md:left-[13.9%] md:top-[16cqw] md:w-[78.3%]">
            <div className="relative mx-auto w-[81%] rounded-t-[2cqw] bg-[#101013] px-[1.05cqw] pb-[1.3cqw] pt-[1.5cqw] shadow-[0_0_0_0.22cqw_#2E2F35,inset_0_0_0_1px_rgba(255,255,255,0.06)]">
              <span className="absolute left-1/2 top-[0.5cqw] h-[0.5cqw] w-[0.5cqw] -translate-x-1/2 rounded-full bg-[#30333D]" />
              <img
                src="/landing/showcase-dashboard.webp"
                alt="Nelsy dashboard on a laptop: the My Studio page listing a nail artist's services with photos and prices"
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
          <div className="absolute left-[69.5%] top-[44cqw] w-[30cqw] [container-type:inline-size] md:left-[65.5%] md:top-[22.5cqw] md:w-[20.9cqw]">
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

    </section>
  );
}
