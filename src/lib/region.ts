import { supabase } from '@/lib/supabase';
import { deviceTimezone } from '@/lib/timezone';
import { countryOfTimezone, currencyOfCountry } from '../../supabase/functions/_shared/region.ts';

export { countryOfTimezone, currencyOfCountry };

/**
 * Where the pro is, and the currency her prices are in.
 * The device timezone says where she is far more reliably than the phone language (a nail tech
 * in Barbados or Canada often has an en-GB or en-US phone), so it is tried first.
 */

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
