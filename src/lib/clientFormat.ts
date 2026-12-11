// How a client reads dates and times on a pro's page: in the habits of the pro's country, not of
// the client's phone and not in a fixed format. A studio in Fargo shows "9:00 AM" and
// "Monday, December 28"; a studio in Paris shows "09:00" and "Monday 28 December".
//
// Slots stay 'HH:mm' and days stay 'YYYY-MM-DD' everywhere in the code: this module only builds
// the text a client sees. Everything is built by hand from English month and weekday names, so
// the result is the same in every browser.
import { countryOfTimezone } from '../../supabase/functions/_shared/region.ts';

export interface ClientFormat {
  /** "9:00 AM" when true, "09:00" when false. */
  hour12: boolean;
  /** "December 28" when true, "28 December" when false. */
  monthFirst: boolean;
  /** First column of a month grid: 0 Sunday, 1 Monday. */
  weekStart: 0 | 1;
}

// Countries where people read the time on a 12-hour clock.
const HOUR12 = new Set([
  'US', 'PR', 'CA', 'AU', 'NZ', 'IN', 'PK', 'BD', 'LK', 'PH', 'MY', 'SG', 'HK',
  'EG', 'SA', 'AE', 'QA', 'KW', 'BH', 'OM', 'MX', 'CO', 'DO',
  'JM', 'BB', 'TT', 'BS', 'GY', 'BZ', 'KY', 'BM', 'GH',
]);
// Countries that write the month before the day.
const MONTH_FIRST = new Set(['US', 'PR', 'CA', 'PH', 'BZ', 'KY', 'BS']);
// Countries whose calendars start the week on Sunday.
const SUNDAY_FIRST = new Set([
  'US', 'PR', 'CA', 'MX', 'BR', 'CO', 'PE', 'DO', 'JM', 'BB', 'TT', 'BS', 'BZ', 'KY', 'BM',
  'IN', 'PK', 'BD', 'PH', 'JP', 'KR', 'HK', 'TW', 'IL', 'SA', 'ZA', 'KE', 'ZW',
]);
// When the time zone is unknown, the currency still tells the big 12-hour countries apart.
const COUNTRY_BY_CURRENCY: Record<string, string> = { USD: 'US', CAD: 'CA', AUD: 'AU', NZD: 'NZ' };

export const FORMAT_24H: ClientFormat = { hour12: false, monthFirst: false, weekStart: 1 };

interface ProPlace {
  timezone?: string | null;
  currency?: string | null;
  /** ISO country, when it is known directly. */
  country?: string | null;
}

/** The date and time habits of the pro's country (her time zone first, then her currency). */
export function clientFormat(pro: ProPlace): ClientFormat {
  const country = (pro.country || countryOfTimezone(pro.timezone) || COUNTRY_BY_CURRENCY[(pro.currency ?? '').toUpperCase()] || '').toUpperCase();
  if (!country) return FORMAT_24H;
  return { hour12: HOUR12.has(country), monthFirst: MONTH_FIRST.has(country), weekStart: SUNDAY_FIRST.has(country) ? 0 : 1 };
}

// ── Times ─────────────────────────────────────────────────────────────────────

/** 'HH:mm' as the client reads it: "9:00 AM" or "09:00". */
export function formatSlotTime(time: string, f: ClientFormat): string {
  const [h, m] = time.split(':').map(Number);
  if (!Number.isFinite(h) || !Number.isFinite(m)) return time;
  const mm = String(m).padStart(2, '0');
  if (!f.hour12) return `${String(h).padStart(2, '0')}:${mm}`;
  return `${h % 12 === 0 ? 12 : h % 12}:${mm} ${h < 12 ? 'AM' : 'PM'}`;
}

/** "9:00 AM to 10:00 AM" / "09:00 to 10:00" for a slot and a length in minutes. */
export function formatTimeRange(start: string, minutes: number, f: ClientFormat): string {
  const [h, m] = start.split(':').map(Number);
  const total = (((h * 60 + m + minutes) % 1440) + 1440) % 1440;
  const end = `${String(Math.floor(total / 60)).padStart(2, '0')}:${String(total % 60).padStart(2, '0')}`;
  return `${formatSlotTime(start, f)} to ${formatSlotTime(end, f)}`;
}

// ── Days ──────────────────────────────────────────────────────────────────────

const WEEKDAYS = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
const MONTHS = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];

function parts(dateStr: string) {
  const [y, mo, d] = dateStr.slice(0, 10).split('-').map(Number);
  const date = new Date(Date.UTC(y, mo - 1, d));
  return { weekday: WEEKDAYS[date.getUTCDay()], month: MONTHS[date.getUTCMonth()], day: date.getUTCDate() };
}

/** "Monday, December 28" / "Monday 28 December" for a 'YYYY-MM-DD' calendar day. */
export function formatLongDay(dateStr: string, f: ClientFormat): string {
  const p = parts(dateStr);
  if (!p.weekday) return dateStr;
  return f.monthFirst ? `${p.weekday}, ${p.month} ${p.day}` : `${p.weekday} ${p.day} ${p.month}`;
}

/** "Mon, Dec 28" / "Mon 28 Dec" for a 'YYYY-MM-DD' calendar day. */
export function formatShortDay(dateStr: string, f: ClientFormat): string {
  const p = parts(dateStr);
  if (!p.weekday) return dateStr;
  const wd = p.weekday.slice(0, 3);
  const mo = p.month.slice(0, 3);
  return f.monthFirst ? `${wd}, ${mo} ${p.day}` : `${wd} ${p.day} ${mo}`;
}

/** Weekday initials for a month grid, starting on the country's first day of the week. */
export function weekdayHeaders(f: ClientFormat): { short: string; long: string }[] {
  return Array.from({ length: 7 }, (_, i) => {
    const long = WEEKDAYS[(i + f.weekStart) % 7];
    return { short: long.slice(0, 1), long };
  });
}

// ── Instants (a stored booking) ───────────────────────────────────────────────

/** The calendar day ('YYYY-MM-DD') and time ('HH:mm') of an instant in a time zone. */
export function zonedDayAndTime(iso: string | Date, timeZone?: string | null): { day: string; time: string } {
  const at = typeof iso === 'string' ? new Date(iso) : iso;
  const read = (tz?: string) => Object.fromEntries(
    new Intl.DateTimeFormat('en-US', {
      timeZone: tz, year: 'numeric', month: '2-digit', day: '2-digit', hour: '2-digit', minute: '2-digit', hourCycle: 'h23',
    }).formatToParts(at).map((x) => [x.type, x.value]),
  );
  let p: Record<string, string>;
  try { p = read(timeZone ?? undefined); } catch { p = read(); }
  return { day: `${p.year}-${p.month}-${p.day}`, time: `${p.hour === '24' ? '00' : p.hour}:${p.minute}` };
}

/** Date and time of a stored booking, as the client reads them in the studio's time zone. */
export function formatInstant(iso: string | Date, timeZone: string | null | undefined, f: ClientFormat): { date: string; time: string } {
  const { day, time } = zonedDayAndTime(iso, timeZone);
  return { date: formatLongDay(day, f), time: formatSlotTime(time, f) };
}
