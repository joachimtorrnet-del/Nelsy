import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Check } from 'lucide-react';
import { TRIAL_DAYS } from '@/lib/plans';
import { track } from '@/lib/analytics';
import { useProData } from '../hooks/useProData';
import { BackHeader, Spinner } from '../components/ui';
import { PINK, WEB } from '../lib/constants';
import { haptic, openExternal } from '../lib/native';
import { loadIapOffers, purchaseIap, restoreIap } from '../lib/iap';
import type { IapInterval, IapOffer, IapResult } from '../lib/iap';

const INCLUDED = ['Your booking page in your link in bio', 'Deposits and online payments', 'Email reminders for your clients', '0% Nelsy commission'];

/**
 * Plan screen for an account that is signed in but has no live plan (trial ended, or signup stopped
 * before the trial): subscribe with Apple, or restore a subscription already bought with this Apple ID.
 * Only reachable on an iPhone build where the App Store products loaded.
 */
export default function ApplePlan() {
  const { data, refresh } = useProData();
  const navigate = useNavigate();
  const [offers, setOffers] = useState<Record<IapInterval, IapOffer> | null | undefined>(undefined);
  const [interval, setIntervalChoice] = useState<IapInterval>('monthly');
  const [busy, setBusy] = useState(false);
  const [note, setNote] = useState('');

  useEffect(() => {
    let alive = true;
    void loadIapOffers().then((o) => { if (alive) setOffers(o); });
    return () => { alive = false; };
  }, []);

  if (!data) return null;
  const offer = offers?.[interval];

  const done = async (result: IapResult, source: 'purchase' | 'restore') => {
    if (result.ok) {
      haptic('success');
      track('app_iap_confirmed', { source, status: result.status, interval, screen: 'plan' });
      await refresh().catch(() => undefined);
      navigate('/home', { replace: true });
      return;
    }
    if (result.cancelled) return;
    track('app_iap_failed', { source, screen: 'plan' });
    setNote(result.message);
  };
  const run = async (source: 'purchase' | 'restore') => {
    if (busy) return;
    setBusy(true);
    setNote('');
    try {
      await done(source === 'purchase' ? await purchaseIap(interval, data.profileId) : await restoreIap(), source);
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="min-h-[100dvh] animate-screen-in bg-white pt-safe">
      <BackHeader to="/home" label="Home" />
      <div className="px-5 pb-10">
        <h1 className="mt-3 text-[28px] font-extrabold leading-tight tracking-tight">Put your page live</h1>
        <p className="mt-2 text-[16px] leading-snug text-gray-500">One plan, everything included. Cancel anytime in your Apple subscriptions.</p>

        {offers === undefined ? (
          <div className="mt-10 flex justify-center"><Spinner /></div>
        ) : offers === null ? (
          <p className="mt-8 rounded-2xl bg-gray-50 p-4 text-[14px] leading-relaxed text-gray-600">
            The App Store is not reachable right now. Check your connection and open this screen again.
          </p>
        ) : (
          <>
            <div className="mt-7 flex rounded-2xl bg-gray-100 p-1" role="tablist" aria-label="Billing">
              {(['monthly', 'yearly'] as const).map((i) => (
                <button
                  key={i}
                  type="button"
                  role="tab"
                  aria-selected={interval === i}
                  onClick={() => { haptic('tap'); setIntervalChoice(i); }}
                  className={`h-11 flex-1 rounded-xl text-[15px] font-bold capitalize ${interval === i ? 'text-white' : 'text-gray-500'}`}
                  style={interval === i ? { backgroundColor: PINK } : undefined}
                >
                  {i}
                </button>
              ))}
            </div>

            <div className="mt-4 rounded-3xl border-2 p-5" style={{ borderColor: PINK }}>
              <p className="text-[30px] font-extrabold leading-none tracking-tight">
                {offer?.price}
                <span className="text-[16px] font-semibold text-gray-500"> / {offer?.per}</span>
              </p>
              <p className="mt-2 text-[14px] text-gray-500">First {TRIAL_DAYS} days free for new subscribers.</p>
              <ul className="mt-4 space-y-2.5">
                {INCLUDED.map((line) => (
                  <li key={line} className="flex items-start gap-2.5 text-[15px]">
                    <Check size={18} className="mt-0.5 shrink-0" style={{ color: PINK }} strokeWidth={3} />
                    {line}
                  </li>
                ))}
              </ul>
            </div>

            {note && <p className="mt-4 rounded-2xl bg-[#FFF0F7] px-4 py-3 text-center text-[14px] leading-snug" role="status">{note}</p>}

            <button
              type="button"
              onClick={() => void run('purchase')}
              disabled={busy}
              className="mt-5 flex h-14 w-full items-center justify-center rounded-full text-[17px] font-bold text-white disabled:opacity-60"
              style={{ backgroundColor: PINK }}
            >
              {busy ? 'One moment...' : 'Continue with Apple'}
            </button>
            <p className="mt-3 text-center text-[12.5px] leading-relaxed text-gray-500">
              The plan renews automatically at {offer?.price} per {offer?.per} until you cancel. Manage or cancel it in your Apple subscriptions, at least a day before it renews.
            </p>
          </>
        )}

        <div className="mt-5 flex items-center justify-center gap-5 text-[13.5px] text-gray-500">
          <button type="button" className="h-11 underline underline-offset-2" onClick={() => openExternal(WEB.terms)}>Terms</button>
          <button type="button" className="h-11 underline underline-offset-2" onClick={() => openExternal(WEB.privacy)}>Privacy Policy</button>
          <button type="button" className="h-11 underline underline-offset-2" onClick={() => void run('restore')} disabled={busy}>Restore</button>
        </div>
      </div>
    </div>
  );
}
