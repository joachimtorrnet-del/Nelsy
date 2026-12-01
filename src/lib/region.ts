import { supabase } from '@/lib/supabase';
import { deviceTimezone } from '@/lib/timezone';

/**
 * Where the pro is, and the currency her prices are in.
 * The device timezone says where she is far more reliably than the phone language (a nail tech
 * in Barbados or Canada often has an en-GB or en-US phone), so it is tried first.
 */

// Country → time zones, for the countries Nelsy sees signups from. Unknown zones fall back to the language region.
const ZONES_BY_COUNTRY: Record<string, string[]> = {
  US: ['America/New_York', 'America/Chicago', 'America/Denver', 'America/Los_Angeles', 'America/Phoenix', 'America/Anchorage', 'America/Detroit', 'America/Boise', 'America/Juneau', 'America/Adak', 'America/Menominee', 'America/Nome', 'America/Sitka', 'America/Yakutat', 'America/Metlakatla', 'Pacific/Honolulu', 'America/Indiana/Indianapolis', 'America/Indiana/Knox', 'America/Indiana/Marengo', 'America/Indiana/Petersburg', 'America/Indiana/Tell_City', 'America/Indiana/Vevay', 'America/Indiana/Vincennes', 'America/Indiana/Winamac', 'America/Kentucky/Louisville', 'America/Kentucky/Monticello', 'America/North_Dakota/Center', 'America/North_Dakota/New_Salem', 'America/North_Dakota/Beulah', 'America/Indianapolis', 'America/Louisville'],
  PR: ['America/Puerto_Rico'],
  CA: ['America/Toronto', 'America/Vancouver', 'America/Edmonton', 'America/Winnipeg', 'America/Halifax', 'America/St_Johns', 'America/Regina', 'America/Montreal', 'America/Moncton', 'America/Whitehorse', 'America/Yellowknife', 'America/Iqaluit', 'America/Goose_Bay', 'America/Glace_Bay', 'America/Thunder_Bay', 'America/Swift_Current', 'America/Dawson', 'America/Dawson_Creek', 'America/Fort_Nelson', 'America/Cambridge_Bay', 'America/Rankin_Inlet', 'America/Resolute', 'America/Inuvik', 'America/Nipigon', 'America/Rainy_River', 'America/Creston', 'America/Atikokan', 'America/Blanc-Sablon'],
  MX: ['America/Mexico_City', 'America/Cancun', 'America/Monterrey', 'America/Tijuana', 'America/Chihuahua', 'America/Mazatlan', 'America/Merida', 'America/Hermosillo', 'America/Matamoros', 'America/Ojinaga', 'America/Bahia_Banderas', 'America/Ciudad_Juarez'],
  GB: ['Europe/London', 'Europe/Belfast'], IE: ['Europe/Dublin'], JE: ['Europe/Jersey'], GG: ['Europe/Guernsey'], IM: ['Europe/Isle_of_Man'], GI: ['Europe/Gibraltar'],
  FR: ['Europe/Paris'], BE: ['Europe/Brussels'], NL: ['Europe/Amsterdam'], LU: ['Europe/Luxembourg'], DE: ['Europe/Berlin', 'Europe/Busingen'], AT: ['Europe/Vienna'],
  ES: ['Europe/Madrid', 'Atlantic/Canary', 'Africa/Ceuta'], PT: ['Europe/Lisbon', 'Atlantic/Madeira', 'Atlantic/Azores'], IT: ['Europe/Rome'], MT: ['Europe/Malta'], GR: ['Europe/Athens'], CY: ['Asia/Nicosia', 'Asia/Famagusta'],
  FI: ['Europe/Helsinki'], EE: ['Europe/Tallinn'], LV: ['Europe/Riga'], LT: ['Europe/Vilnius'], SK: ['Europe/Bratislava'], SI: ['Europe/Ljubljana'], HR: ['Europe/Zagreb'],
  CH: ['Europe/Zurich'], LI: ['Europe/Vaduz'], SE: ['Europe/Stockholm'], NO: ['Europe/Oslo'], DK: ['Europe/Copenhagen'], IS: ['Atlantic/Reykjavik'],
  PL: ['Europe/Warsaw'], CZ: ['Europe/Prague'], HU: ['Europe/Budapest'], RO: ['Europe/Bucharest'], BG: ['Europe/Sofia'], RS: ['Europe/Belgrade'], UA: ['Europe/Kyiv', 'Europe/Kiev'], TR: ['Europe/Istanbul'], AL: ['Europe/Tirane'],
  AU: ['Australia/Sydney', 'Australia/Melbourne', 'Australia/Brisbane', 'Australia/Perth', 'Australia/Adelaide', 'Australia/Hobart', 'Australia/Darwin', 'Australia/Canberra', 'Australia/Lindeman', 'Australia/Broken_Hill', 'Australia/Lord_Howe', 'Australia/Eucla'],
  NZ: ['Pacific/Auckland', 'Pacific/Chatham'],
  ZA: ['Africa/Johannesburg'], NG: ['Africa/Lagos'], GH: ['Africa/Accra'], KE: ['Africa/Nairobi'], ZW: ['Africa/Harare'], MZ: ['Africa/Maputo'], ZM: ['Africa/Lusaka'], BW: ['Africa/Gaborone'], NA: ['Africa/Windhoek'],
  UG: ['Africa/Kampala'], TZ: ['Africa/Dar_es_Salaam'], RW: ['Africa/Kigali'], ET: ['Africa/Addis_Ababa'], EG: ['Africa/Cairo'], MA: ['Africa/Casablanca'], DZ: ['Africa/Algiers'], TN: ['Africa/Tunis'],
  SN: ['Africa/Dakar'], CI: ['Africa/Abidjan'], CM: ['Africa/Douala'], MU: ['Indian/Mauritius'],
  BB: ['America/Barbados'], JM: ['America/Jamaica'], TT: ['America/Port_of_Spain'], BS: ['America/Nassau'], DO: ['America/Santo_Domingo'], GY: ['America/Guyana'], BZ: ['America/Belize'], KY: ['America/Cayman'], BM: ['Atlantic/Bermuda'],
  BR: ['America/Sao_Paulo', 'America/Bahia', 'America/Fortaleza', 'America/Recife', 'America/Manaus', 'America/Belem', 'America/Cuiaba', 'America/Campo_Grande', 'America/Maceio'],
  AR: ['America/Argentina/Buenos_Aires', 'America/Buenos_Aires', 'America/Argentina/Cordoba'], CL: ['America/Santiago'], CO: ['America/Bogota'], PE: ['America/Lima'],
  AE: ['Asia/Dubai'], SA: ['Asia/Riyadh'], QA: ['Asia/Qatar'], KW: ['Asia/Kuwait'], BH: ['Asia/Bahrain'], OM: ['Asia/Muscat'], IL: ['Asia/Jerusalem', 'Asia/Tel_Aviv'],
  IN: ['Asia/Kolkata', 'Asia/Calcutta'], PK: ['Asia/Karachi'], BD: ['Asia/Dhaka'], LK: ['Asia/Colombo'],
  SG: ['Asia/Singapore'], MY: ['Asia/Kuala_Lumpur', 'Asia/Kuching'], TH: ['Asia/Bangkok'], VN: ['Asia/Ho_Chi_Minh', 'Asia/Saigon'], PH: ['Asia/Manila'], ID: ['Asia/Jakarta', 'Asia/Makassar', 'Asia/Jayapura'],
  HK: ['Asia/Hong_Kong'], TW: ['Asia/Taipei'], JP: ['Asia/Tokyo'], KR: ['Asia/Seoul'], CN: ['Asia/Shanghai'],
};

const COUNTRY_BY_ZONE: Record<string, string> = Object.fromEntries(
  Object.entries(ZONES_BY_COUNTRY).flatMap(([country, zones]) => zones.map((z) => [z, country])),
);

const EURO = ['FR', 'BE', 'NL', 'LU', 'DE', 'AT', 'ES', 'PT', 'IT', 'MT', 'GR', 'CY', 'FI', 'EE', 'LV', 'LT', 'SK', 'SI', 'HR', 'IE'];

/** The currency people price their services in, per country. */
const CURRENCY_BY_COUNTRY: Record<string, string> = {
  ...Object.fromEntries(EURO.map((c) => [c, 'EUR'])),
  US: 'USD', PR: 'USD', CA: 'CAD', MX: 'MXN', GB: 'GBP', JE: 'GBP', GG: 'GBP', IM: 'GBP', GI: 'GBP',
  CH: 'CHF', LI: 'CHF', SE: 'SEK', NO: 'NOK', DK: 'DKK', IS: 'ISK', PL: 'PLN', CZ: 'CZK', HU: 'HUF', RO: 'RON', BG: 'BGN', RS: 'RSD', UA: 'UAH', TR: 'TRY', AL: 'ALL',
  AU: 'AUD', NZ: 'NZD',
  // Zimbabwe: prices are quoted in US dollars day to day
  ZA: 'ZAR', NG: 'NGN', GH: 'GHS', KE: 'KES', ZW: 'USD', MZ: 'MZN', ZM: 'ZMW', BW: 'BWP', NA: 'NAD', UG: 'UGX', TZ: 'TZS', RW: 'RWF', ET: 'ETB', EG: 'EGP', MA: 'MAD', DZ: 'DZD', TN: 'TND',
  SN: 'XOF', CI: 'XOF', CM: 'XAF', MU: 'MUR',
  BB: 'BBD', JM: 'JMD', TT: 'TTD', BS: 'BSD', DO: 'DOP', GY: 'GYD', BZ: 'BZD', KY: 'KYD', BM: 'BMD',
  BR: 'BRL', AR: 'ARS', CL: 'CLP', CO: 'COP', PE: 'PEN',
  AE: 'AED', SA: 'SAR', QA: 'QAR', KW: 'KWD', BH: 'BHD', OM: 'OMR', IL: 'ILS',
  IN: 'INR', PK: 'PKR', BD: 'BDT', LK: 'LKR', SG: 'SGD', MY: 'MYR', TH: 'THB', VN: 'VND', PH: 'PHP', ID: 'IDR', HK: 'HKD', TW: 'TWD', JP: 'JPY', KR: 'KRW', CN: 'CNY',
};

/** Currencies offered in the "prices in" picker, most common first. Any other code can still be stored. */
export const CURRENCY_CHOICES: { code: string; name: string }[] = [
  { code: 'USD', name: 'US dollar' }, { code: 'EUR', name: 'Euro' }, { code: 'GBP', name: 'British pound' }, { code: 'CAD', name: 'Canadian dollar' },
  { code: 'AUD', name: 'Australian dollar' }, { code: 'NZD', name: 'New Zealand dollar' }, { code: 'CHF', name: 'Swiss franc' },
  { code: 'SEK', name: 'Swedish krona' }, { code: 'NOK', name: 'Norwegian krone' }, { code: 'DKK', name: 'Danish krone' }, { code: 'PLN', name: 'Polish zloty' },
  { code: 'CZK', name: 'Czech koruna' }, { code: 'HUF', name: 'Hungarian forint' }, { code: 'RON', name: 'Romanian leu' }, { code: 'BGN', name: 'Bulgarian lev' },
  { code: 'TRY', name: 'Turkish lira' }, { code: 'AED', name: 'UAE dirham' }, { code: 'SAR', name: 'Saudi riyal' }, { code: 'ILS', name: 'Israeli shekel' },
  { code: 'ZAR', name: 'South African rand' }, { code: 'NGN', name: 'Nigerian naira' }, { code: 'GHS', name: 'Ghanaian cedi' }, { code: 'KES', name: 'Kenyan shilling' },
  { code: 'MZN', name: 'Mozambican metical' }, { code: 'ZMW', name: 'Zambian kwacha' }, { code: 'BWP', name: 'Botswana pula' }, { code: 'MAD', name: 'Moroccan dirham' },
  { code: 'EGP', name: 'Egyptian pound' }, { code: 'XOF', name: 'West African CFA franc' }, { code: 'XAF', name: 'Central African CFA franc' }, { code: 'MUR', name: 'Mauritian rupee' },
  { code: 'BBD', name: 'Barbadian dollar' }, { code: 'JMD', name: 'Jamaican dollar' }, { code: 'TTD', name: 'Trinidad and Tobago dollar' }, { code: 'BSD', name: 'Bahamian dollar' },
  { code: 'DOP', name: 'Dominican peso' }, { code: 'MXN', name: 'Mexican peso' }, { code: 'BRL', name: 'Brazilian real' }, { code: 'ARS', name: 'Argentine peso' },
  { code: 'CLP', name: 'Chilean peso' }, { code: 'COP', name: 'Colombian peso' }, { code: 'PEN', name: 'Peruvian sol' },
  { code: 'INR', name: 'Indian rupee' }, { code: 'PKR', name: 'Pakistani rupee' }, { code: 'SGD', name: 'Singapore dollar' }, { code: 'MYR', name: 'Malaysian ringgit' },
  { code: 'THB', name: 'Thai baht' }, { code: 'PHP', name: 'Philippine peso' }, { code: 'IDR', name: 'Indonesian rupiah' }, { code: 'HKD', name: 'Hong Kong dollar' },
  { code: 'JPY', name: 'Japanese yen' }, { code: 'KRW', name: 'South Korean won' },
];

/** ISO country of a time zone ("America/Barbados" → "BB"), or null when unknown. */
export function countryOfTimezone(tz: string | null | undefined): string | null {
  return (tz && COUNTRY_BY_ZONE[tz]) || null;
}

/** ISO country of this device: its time zone first, then the region of its language. */
export function deviceCountry(): string | null {
  const byZone = countryOfTimezone(deviceTimezone());
  if (byZone) return byZone;
  try {
    for (const lang of navigator.languages ?? [navigator.language]) {
      const region = lang.split('-')[1]?.toUpperCase();
      if (region && /^[A-Z]{2}$/.test(region)) return region;
    }
  } catch { /* SSR / prerender */ }
  return null;
}

/** Currency of a country ("CA" → "CAD"), or null when unknown. */
export function currencyOfCountry(country: string | null | undefined): string | null {
  return (country && CURRENCY_BY_COUNTRY[country.toUpperCase()]) || null;
}

/** The currency this device's country prices in, or null when it cannot be told. */
export function deviceCurrency(): string | null {
  return currencyOfCountry(deviceCountry());
}

/**
 * Saves the currency her prices are shown in. profiles.business_currency is protected from
 * direct writes, so this goes through the update-business-currency function. Never throws:
 * returns the saved code (upper case), or null when nothing was saved.
 */
export async function saveProfileCurrency(currency: string | null = deviceCurrency()): Promise<string | null> {
  if (!supabase || !currency) return null;
  try {
    const { data, error } = await supabase.functions.invoke('update-business-currency', { body: { currency: currency.toLowerCase() } });
    if (error) return null;
    const saved = (data as { business_currency?: string } | null)?.business_currency;
    return saved ? saved.toUpperCase() : null;
  } catch {
    return null;
  }
}
