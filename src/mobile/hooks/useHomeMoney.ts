import { useEffect, useState } from 'react';
import { supabase } from '@/lib/supabase';
import type { ProSnapshot } from '../lib/types';

/**
 * The money figures of the Home screen, each one a real amount:
 *  - collected: payments actually received (booking_payments), online or at the studio
 *  - Stripe balance: what the Stripe account holds (available to pay out, and pending)
 * Read only. Nothing here computes or changes a balance.
 */
export interface HomeMoney {
  loading: boolean;
  /** Everything received so far, online and at the studio. */
  collectedTotal: number;
  collectedMonth: number;
  onlineMonth: number;
  studioMonth: number;
  /** null while unknown (loading, or the balance could not be read). */
  stripe: { available: number; pending: number; currency: string } | null;
}

const ZERO_DECIMAL = new Set(['bif', 'clp', 'djf', 'gnf', 'jpy', 'kmf', 'krw', 'mga', 'pyg', 'rwf', 'ugx', 'vnd', 'vuv', 'xaf', 'xof', 'xpf']);
const major = (amount: number, currency: string) => (ZERO_DECIMAL.has(currency.toLowerCase()) ? amount : amount / 100);

interface BalanceEntry { amount: number; currency: string }

export function useHomeMoney(data: ProSnapshot | null): HomeMoney {
  const [state, setState] = useState<HomeMoney>({ loading: true, collectedTotal: 0, collectedMonth: 0, onlineMonth: 0, studioMonth: 0, stripe: null });
  const profileId = data?.profileId;
  const demo = data?.mode === 'demo';
  const connected = !!data?.stripeConnected;
  const currency = (data?.currency ?? 'EUR').toLowerCase();
  // Reload when the snapshot reloads (pull to refresh, coming back to the app).
  const stamp = data?.bookings.length ?? 0;
  const demoTotal = data?.totalRevenue ?? 0;
  const demoBalance = data?.balance ?? 0;

  useEffect(() => {
    if (!profileId) return;
    if (demo) {
      // Example figures of the demo studio, shown under the "Demo mode" strip.
      setState({ loading: false, collectedTotal: demoTotal, collectedMonth: Math.round(demoTotal * 0.6), onlineMonth: Math.round(demoTotal * 0.35), studioMonth: Math.round(demoTotal * 0.25), stripe: { available: demoBalance, pending: 90, currency } });
      return;
    }
    if (!supabase) {
      setState((s) => ({ ...s, loading: false }));
      return;
    }
    let cancelled = false;
    const client = supabase;
    (async () => {
      const monthStart = new Date();
      monthStart.setDate(1);
      monthStart.setHours(0, 0, 0, 0);
      const [payments, balance] = await Promise.all([
        client.from('booking_payments').select('amount, method, created_at').eq('profile_id', profileId),
        connected ? client.functions.invoke('get-stripe-balance') : Promise.resolve({ data: null, error: null }),
      ]);
      if (cancelled) return;
      let total = 0;
      let month = 0;
      let online = 0;
      let studio = 0;
      for (const p of (payments.data ?? []) as { amount: number; method: string; created_at: string }[]) {
        const amount = Number(p.amount) || 0;
        total += amount;
        if (new Date(p.created_at) >= monthStart) {
          month += amount;
          if (p.method === 'stripe') online += amount;
          else studio += amount;
        }
      }
      let stripe: HomeMoney['stripe'] = null;
      const b = balance.data as { connected?: boolean; available?: BalanceEntry[]; pending?: BalanceEntry[]; default_currency?: string } | null;
      if (b?.connected) {
        const cur = (b.default_currency ?? currency).toLowerCase();
        const sum = (entries: BalanceEntry[] | undefined) => (entries ?? []).filter((e) => e.currency.toLowerCase() === cur).reduce((n, e) => n + major(e.amount, cur), 0);
        stripe = { available: sum(b.available), pending: sum(b.pending), currency: cur };
      }
      setState({ loading: false, collectedTotal: total, collectedMonth: month, onlineMonth: online, studioMonth: studio, stripe });
    })().catch(() => {
      if (!cancelled) setState((s) => ({ ...s, loading: false }));
    });
    return () => {
      cancelled = true;
    };
  }, [profileId, demo, connected, currency, stamp, demoTotal, demoBalance]);

  return state;
}
