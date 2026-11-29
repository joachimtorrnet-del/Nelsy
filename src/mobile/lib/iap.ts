/**
 * Apple in-app subscription (the trial starts with the Apple payment sheet, Face ID).
 *
 * Status: the screen exists, the purchase is NOT wired yet. Wiring it needs the paid Apple
 * Developer membership, the subscription products in App Store Connect and a StoreKit plugin.
 * Until then store builds keep the no-card trial (start-trial), so nothing here can charge
 * anyone and no screen claims a charge that would not happen.
 *
 * `?iap=preview` (browser or demo URL) shows the Apple version of the trial screen so the
 * copy and layout can be reviewed. Prices in the preview come from PLANS; the real screen
 * must show the localized prices returned by StoreKit.
 */
import { PLANS } from '@/lib/plans';

export type IapInterval = 'monthly' | 'yearly';

export interface IapOffer {
  interval: IapInterval;
  /** What she is charged when the trial ends, e.g. "$29". */
  price: string;
  /** "month" or "year". */
  per: string;
}

/** True once a StoreKit purchase can really be made in this build. */
export function iapAvailable(): boolean {
  return false;
}

export function iapPreview(): boolean {
  try {
    const q = new URLSearchParams(window.location.hash.split('?')[1] ?? '');
    const s = new URLSearchParams(window.location.search);
    if (q.get('iap') === 'preview' || s.get('iap') === 'preview') sessionStorage.setItem('nelsy-app-iap-preview', '1');
    return sessionStorage.getItem('nelsy-app-iap-preview') === '1';
  } catch {
    return false;
  }
}

/** Preview offers only. The live screen replaces these with StoreKit's localized prices. */
export function previewOffers(): Record<IapInterval, IapOffer> {
  const p = PLANS.independent;
  return {
    monthly: { interval: 'monthly', price: `$${p.monthly}`, per: 'month' },
    yearly: { interval: 'yearly', price: `$${p.yearlyTotal}`, per: 'year' },
  };
}
