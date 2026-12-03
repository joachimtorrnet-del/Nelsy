/**
 * Apple in-app subscription: the free trial starts with the Apple payment sheet (Face ID), and Apple
 * charges when it ends unless she cancels in her Apple subscriptions.
 *
 * On an iPhone build the two products are loaded from the App Store (StoreKit, through
 * @capgo/native-purchases). When they load, the trial screen shows their real localized prices and
 * "Start my free trial" opens the Apple sheet. When they do not load (products not created or not
 * approved yet, no network, not an iPhone), `loadIapOffers()` returns null and the app keeps the
 * free trial without a card, so no screen ever promises a charge that cannot happen.
 *
 * The purchase is tagged with her Nelsy account id (appAccountToken). The server then reads the
 * subscription back from Apple before putting her page live (edge function apple-subscription).
 *
 * `?iap=preview` (browser or demo URL) shows the Apple version of the screen with the prices of
 * src/lib/plans.ts, to review copy and layout without a device. Nothing can be bought in a preview.
 */
import { Capacitor } from '@capacitor/core';
import { NativePurchases, PURCHASE_TYPE } from '@capgo/native-purchases';
import { PLANS } from '@/lib/plans';
import { supabase } from '@/lib/supabase';

export type IapInterval = 'monthly' | 'yearly';

/** Product ids to create in App Store Connect, in one subscription group, each with a 14-day free introductory offer. */
export const IAP_PRODUCTS: Record<IapInterval, string> = {
  monthly: 'nelsy_independent_monthly',
  yearly: 'nelsy_independent_yearly',
};

export interface IapOffer {
  interval: IapInterval;
  /** What she is charged when the trial ends, e.g. "$29.99". On a device: Apple's localized price. */
  price: string;
  /** "month" or "year". */
  per: string;
}

export type IapResult =
  | { ok: true; status: string }
  /** She closed the Apple sheet: not an error, nothing to show. */
  | { ok: false; cancelled: true }
  | { ok: false; cancelled: false; message: string };

const onIphone = () => Capacitor.getPlatform() === 'ios';

/** The two offers with Apple's prices, or null when nothing can be bought in this build. */
export async function loadIapOffers(): Promise<Record<IapInterval, IapOffer> | null> {
  if (!onIphone()) return null;
  try {
    const { isBillingSupported } = await NativePurchases.isBillingSupported();
    if (!isBillingSupported) return null;
    const { products } = await NativePurchases.getProducts({
      productIdentifiers: [IAP_PRODUCTS.monthly, IAP_PRODUCTS.yearly],
      productType: PURCHASE_TYPE.SUBS,
    });
    const monthly = products.find((p) => p.identifier === IAP_PRODUCTS.monthly);
    const yearly = products.find((p) => p.identifier === IAP_PRODUCTS.yearly);
    if (!monthly || !yearly) return null;
    return {
      monthly: { interval: 'monthly', price: monthly.priceString, per: 'month' },
      yearly: { interval: 'yearly', price: yearly.priceString, per: 'year' },
    };
  } catch {
    return null;
  }
}

/** Tell the server which Apple transaction to read back, and wait for the profile to be updated. */
async function confirmWithServer(transactionId: string): Promise<IapResult> {
  if (!supabase) return { ok: false, cancelled: false, message: 'Not connected.' };
  const { data, error } = await supabase.functions.invoke('apple-subscription', { body: { transactionId } });
  if (error) {
    let message = 'We could not confirm your subscription. Tap Restore in a moment.';
    try {
      const ctx = (error as unknown as { context?: Response }).context;
      const body = ctx ? ((await ctx.clone().json()) as { error?: string }) : null;
      if (body?.error) message = body.error;
    } catch { /* keep the default message */ }
    return { ok: false, cancelled: false, message };
  }
  return { ok: true, status: (data as { status?: string } | null)?.status ?? 'trialing' };
}

const looksCancelled = (e: unknown) => /cancel/i.test(e instanceof Error ? e.message : String(e ?? ''));

/** Opens the Apple sheet for the chosen plan. `accountId` is her Nelsy account id (a UUID). */
export async function purchaseIap(interval: IapInterval, accountId: string): Promise<IapResult> {
  try {
    const tx = await NativePurchases.purchaseProduct({
      productIdentifier: IAP_PRODUCTS[interval],
      productType: PURCHASE_TYPE.SUBS,
      appAccountToken: accountId,
    });
    if (!tx?.transactionId) return { ok: false, cancelled: true };
    return await confirmWithServer(tx.transactionId);
  } catch (e) {
    if (looksCancelled(e)) return { ok: false, cancelled: true };
    return { ok: false, cancelled: false, message: 'The purchase did not go through. You have not been charged.' };
  }
}

/** Brings back a subscription already bought with this Apple ID (new phone, reinstall). */
export async function restoreIap(): Promise<IapResult> {
  try {
    await NativePurchases.restorePurchases();
    const { purchases } = await NativePurchases.getPurchases({ productType: PURCHASE_TYPE.SUBS, onlyCurrentEntitlements: true });
    const mine = purchases.find((p) => Object.values(IAP_PRODUCTS).includes((p as { productIdentifier?: string }).productIdentifier ?? ''));
    if (!mine?.transactionId) return { ok: false, cancelled: false, message: 'No Nelsy subscription was found on this Apple ID.' };
    return await confirmWithServer(mine.transactionId);
  } catch {
    return { ok: false, cancelled: false, message: 'We could not reach the App Store. Try again in a moment.' };
  }
}

/** Opens her Apple subscriptions, where a plan bought in the app is changed or cancelled. */
export async function manageIap(): Promise<boolean> {
  try {
    await NativePurchases.manageSubscriptions();
    return true;
  } catch {
    return false;
  }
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

/** Preview offers only. On a device the screen shows Apple's localized prices instead. */
export function previewOffers(): Record<IapInterval, IapOffer> {
  const p = PLANS.independent;
  return {
    monthly: { interval: 'monthly', price: `$${p.monthly}`, per: 'month' },
    yearly: { interval: 'yearly', price: `$${p.yearlyTotal}`, per: 'year' },
  };
}
