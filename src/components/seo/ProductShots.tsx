import { Link } from 'react-router-dom';

/**
 * Real captures of Nelsy, shown on the commercial pages so a reader sees the product instead of
 * reading about it. The files live in public/product/ and are taken from the live site and app:
 * the example page of the live demo, the real booking window, and the iPhone app calendar.
 * Retake them when those screens change (the capture steps are in docs/seo/product-shots.md).
 */
const SHOTS = [
  {
    src: '/product/booking-page.webp',
    width: 720,
    height: 1476,
    alt: 'A Nelsy booking page on a phone: the nail tech\'s photo, a featured service at $55 with a Book now button, and her list of services with prices and durations',
    title: 'Your page, behind the link in your bio',
    caption: 'Photos, services, prices and durations. This one is the example page from the live demo.',
  },
  {
    src: '/product/booking-time.webp',
    width: 720,
    height: 1561,
    alt: 'The Nelsy booking window on a phone: a row of days, then the open times of Tuesday, December 22 grouped by morning, afternoon and evening, with 10:30 AM selected',
    title: 'Clients pick a day and a time',
    caption: 'Only your open times show. No account to create, no app to install.',
  },
  {
    src: '/product/app-calendar.webp',
    width: 720,
    height: 1565,
    alt: 'The Nelsy iPhone app calendar: seven bookings on one day, each with the client\'s name, the service and the time, and a waitlist of three clients',
    title: 'Your day, on your phone',
    caption: 'Bookings, no-shows and the waitlist in the Nelsy app for iPhone.',
  },
] as const;

interface Props {
  /** Section heading. Each page may word it for its own subject. */
  title?: string;
  className?: string;
}

export default function ProductShots({ title = 'What Nelsy looks like', className = '' }: Props) {
  return (
    <section id="what-nelsy-looks-like" className={`scroll-mt-20 ${className}`}>
      <h2 className="text-xl sm:text-2xl font-bold text-gray-900 mb-2">{title}</h2>
      <p className="text-gray-500 text-sm mb-6">
        Captures of the product as it is today. Try the page yourself on the{' '}
        <Link to="/demo" className="underline underline-offset-2">live demo</Link>.
      </p>
      <ul className="grid grid-cols-1 gap-8 sm:grid-cols-3 sm:gap-5">
        {SHOTS.map((s) => (
          <li key={s.src}>
            <figure>
              <div className="mx-auto max-w-[260px] overflow-hidden rounded-[28px] border border-gray-200 bg-white shadow-sm sm:max-w-none">
                <img
                  src={s.src}
                  alt={s.alt}
                  width={s.width}
                  height={s.height}
                  loading="lazy"
                  decoding="async"
                  className="block h-auto w-full"
                />
              </div>
              <figcaption className="mt-4 text-center sm:text-left">
                <span className="block text-sm font-bold text-gray-900">{s.title}</span>
                <span className="mt-1 block text-sm leading-relaxed text-gray-500">{s.caption}</span>
              </figcaption>
            </figure>
          </li>
        ))}
      </ul>
    </section>
  );
}
