// Where a time zone is and the currency priced there. Pure tables and lookups: no Deno API, no
// network, no imports, so the website (src/lib/region.ts) and the edge functions share one copy.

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

/** ISO country of a time zone ("America/Barbados" → "BB"), or null when unknown. */
export function countryOfTimezone(tz: string | null | undefined): string | null {
  return (tz && COUNTRY_BY_ZONE[tz]) || null;
}

/** Currency of a country ("CA" → "CAD"), or null when unknown. */
export function currencyOfCountry(country: string | null | undefined): string | null {
  return (country && CURRENCY_BY_COUNTRY[country.toUpperCase()]) || null;
}
