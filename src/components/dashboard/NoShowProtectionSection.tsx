import { useEffect, useMemo, useState } from 'react';
import { AlertTriangle, CheckCircle2, ShieldCheck } from 'lucide-react';
import { supabase } from '../../lib/supabase';
import { formatMoney } from '../../lib/currency';
import {
  computeFee, disputeSummary, validateFeeSettings, DISPUTE_LIMIT, DISPUTE_WINDOW_DAYS, MAX_FEE_MAJOR,
} from '../../lib/noShow';
import type { FeeType, SettingsError } from '../../lib/noShow';

const ERRORS: Record<SettingsError, string> = {
  value_required: 'Enter a fee above zero.',
  percent_range: 'A percentage is a whole number from 1 to 100.',
  fixed_range: `A fixed fee is at most ${MAX_FEE_MAJOR}.`,
  no_fee_selected: 'Turn on at least one of the two fees.',
};

const FIELD = 'w-full h-11 text-base border border-gray-200 rounded-xl px-3 bg-white text-gray-900 focus:outline-none focus:border-[#F52B8C]';

function Switch({ on, onChange, label }: { on: boolean; onChange: (v: boolean) => void; label: string }) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={on}
      aria-label={label}
      onClick={() => onChange(!on)}
      className={`relative w-10 h-6 rounded-full transition-colors flex-shrink-0 ${on ? 'bg-[#F52B8C]' : 'bg-gray-200'}`}
    >
      <span className={`absolute top-0.5 w-5 h-5 bg-white rounded-full shadow transition-all ${on ? 'left-4' : 'left-0.5'}`} />
    </button>
  );
}

/**
 * No-show protection: clients save a card when they book a pay-on-arrival or deposit offer, and the pro
 * can charge a no-show or late-cancellation fee from the booking. Same block on the website (Settings)
 * and in the app (Hours and booking rules). Hidden until the database has the settings.
 */
export default function NoShowProtectionSection({ profileId, windowHours }: { profileId: string; windowHours?: number }) {
  const [ready, setReady] = useState(false);
  const [enabled, setEnabled] = useState(false);
  const [feeType, setFeeType] = useState<FeeType>('percent');
  const [feeValue, setFeeValue] = useState('50');
  const [noShowFee, setNoShowFee] = useState(true);
  const [lateCancelFee, setLateCancelFee] = useState(true);
  const [storedWindow, setStoredWindow] = useState(24);
  const [currency, setCurrency] = useState('EUR');
  const [stripeReady, setStripeReady] = useState(false);
  const [disputes, setDisputes] = useState({ count: 0, blocked: false });
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!supabase) return;
    const db = supabase;
    void (async () => {
      const { data, error: loadError } = await db
        .from('profiles')
        .select('noshow_protection_enabled, noshow_fee_type, noshow_fee_value, noshow_fee_enabled, late_cancel_fee_enabled, cancellation_hours, business_currency, stripe_onboarding_complete, stripe_account_id')
        .eq('id', profileId)
        .maybeSingle();
      if (loadError || !data) return;
      setEnabled(data.noshow_protection_enabled === true);
      setFeeType(data.noshow_fee_type === 'fixed' ? 'fixed' : 'percent');
      setFeeValue(String(Number(data.noshow_fee_value) || 50));
      setNoShowFee(data.noshow_fee_enabled !== false);
      setLateCancelFee(data.late_cancel_fee_enabled !== false);
      setStoredWindow(Number(data.cancellation_hours) || 24);
      setCurrency(String(data.business_currency || 'EUR').toUpperCase());
      setStripeReady(!!data.stripe_onboarding_complete && !!data.stripe_account_id);
      const since = new Date(Date.now() - DISPUTE_WINDOW_DAYS * 86_400_000).toISOString();
      const { data: rows } = await db
        .from('booking_guarantees')
        .select('dispute_status, disputed_at')
        .eq('profile_id', profileId)
        .not('dispute_id', 'is', null)
        .gte('disputed_at', since);
      setDisputes(disputeSummary(((rows ?? []) as { dispute_status: string | null; disputed_at: string | null }[])
        .map((r) => ({ status: r.dispute_status, disputedAt: r.disputed_at })), new Date()));
      setReady(true);
    })();
  }, [profileId]);

  const value = Number(feeValue.replace(',', '.'));
  const settings = { enabled, feeType, feeValue: value, noShowFee, lateCancelFee };
  const invalid = validateFeeSettings(settings);
  const lateWindow = windowHours ?? storedWindow;
  const example = useMemo(() => computeFee({ feeType, feeValue: value }, { price: 60, currency }), [feeType, value, currency]);

  if (!ready) return null;

  const change = (fn: () => void) => { setSaved(false); setError(null); fn(); };

  const save = async () => {
    if (!supabase) return;
    if (invalid) { setError(ERRORS[invalid]); return; }
    setSaving(true);
    setError(null);
    const { error: saveError } = await supabase
      .from('profiles')
      .update({
        noshow_protection_enabled: enabled,
        noshow_fee_type: feeType,
        noshow_fee_value: feeType === 'percent' ? Math.round(value) : Math.round(value * 100) / 100,
        noshow_fee_enabled: noShowFee,
        late_cancel_fee_enabled: lateCancelFee,
      })
      .eq('id', profileId);
    setSaving(false);
    if (saveError) { setError('Not saved. Check the fee and try again.'); return; }
    setSaved(true);
  };

  return (
    <div className="pt-4 mt-2 border-t border-gray-200 space-y-4" data-testid="noshow-protection">
      <div className="flex items-start gap-3">
        <ShieldCheck className="w-5 h-5 text-gray-500 mt-0.5 flex-shrink-0" aria-hidden="true" />
        <div className="min-w-0 flex-1">
          <p className="text-sm font-semibold text-gray-900">Protect against no-shows</p>
          <p className="text-xs text-gray-500 mt-0.5">
            Clients save a card when they book an offer paid at the studio or with a deposit. Nothing is charged unless you charge a fee yourself, from the booking.
          </p>
        </div>
        <Switch on={enabled} onChange={(v) => change(() => setEnabled(v))} label="Protect against no-shows" />
      </div>

      {!stripeReady && (
        <p className="text-xs text-gray-600 bg-gray-50 rounded-xl px-3 py-2.5">
          Connect Stripe in Settings first. Until then, clients are not asked for a card.
        </p>
      )}

      {disputes.blocked && (
        <div role="status" className="flex items-start gap-2 bg-amber-50 border border-amber-200 rounded-xl px-3 py-2.5">
          <AlertTriangle className="w-4 h-4 text-amber-600 flex-shrink-0 mt-0.5" aria-hidden="true" />
          <p className="text-xs text-amber-800">
            Charging fees is paused: {disputes.count} of your fee charges were disputed in the last {DISPUTE_WINDOW_DAYS} days (the limit is {DISPUTE_LIMIT}). Cards are still saved. Write to us if you think this is a mistake.
          </p>
        </div>
      )}

      {enabled && (
        <div className="space-y-4">
          <div className="grid grid-cols-2 gap-3">
            <div className="min-w-0">
              <label htmlFor="noshow-type" className="block text-sm font-medium text-gray-700 mb-1">Fee</label>
              <select
                id="noshow-type"
                value={feeType}
                onChange={(e) => change(() => {
                  const t = e.target.value === 'fixed' ? 'fixed' : 'percent';
                  setFeeType(t);
                  setFeeValue(t === 'percent' ? '50' : '20');
                })}
                className={FIELD}
              >
                <option value="percent">% of the price</option>
                <option value="fixed">Fixed amount</option>
              </select>
            </div>
            <div className="min-w-0">
              <label htmlFor="noshow-value" className="block text-sm font-medium text-gray-700 mb-1">
                {feeType === 'percent' ? 'Percent' : `Amount (${currency})`}
              </label>
              <input
                id="noshow-value"
                type="text"
                inputMode="decimal"
                value={feeValue}
                onChange={(e) => change(() => setFeeValue(e.target.value.slice(0, 8)))}
                aria-invalid={!!invalid}
                className={FIELD}
              />
            </div>
          </div>
          <p className="text-xs text-gray-500">
            {invalid && invalid !== 'no_fee_selected'
              ? ERRORS[invalid]
              : `On a ${formatMoney(60, currency)} booking, the fee would be ${formatMoney(example.fee, currency)}. A fee is never more than the price of the booking, nor more than ${formatMoney(MAX_FEE_MAJOR, currency)}. With a deposit, the deposit counts toward it.`}
          </p>

          <div className="flex items-center gap-3">
            <div className="min-w-0 flex-1">
              <p className="text-sm font-medium text-gray-900">No-show fee</p>
              <p className="text-xs text-gray-500">The client did not come and did not cancel.</p>
            </div>
            <Switch on={noShowFee} onChange={(v) => change(() => setNoShowFee(v))} label="No-show fee" />
          </div>
          <div className="flex items-center gap-3">
            <div className="min-w-0 flex-1">
              <p className="text-sm font-medium text-gray-900">Late cancellation fee</p>
              <p className="text-xs text-gray-500">
                The client cancelled less than {lateWindow} hours before. This is the same limit as "Clients can cancel or move a booking" above.
              </p>
            </div>
            <Switch on={lateCancelFee} onChange={(v) => change(() => setLateCancelFee(v))} label="Late cancellation fee" />
          </div>

          <p className="text-xs text-gray-500">
            Clients see your policy with the fee in money and must tick a box to accept it. You decide each charge, and you are responsible for it: a client can dispute a charge with her bank, and a lost dispute and its fees come out of your payouts.
          </p>
        </div>
      )}

      {error && <p role="alert" className="text-xs text-red-500 px-1">{error}</p>}
      {saved && (
        <div className="flex items-center gap-2 bg-green-50 border border-green-200 rounded-xl px-4 py-3">
          <CheckCircle2 className="w-4 h-4 text-green-500 flex-shrink-0" aria-hidden="true" />
          <p className="text-sm font-semibold text-green-700">{enabled ? 'Protection saved' : 'Protection is off'}</p>
        </div>
      )}

      <button
        type="button"
        onClick={() => void save()}
        disabled={saving}
        className="w-full py-2.5 rounded-xl border border-gray-200 bg-white text-sm font-bold text-gray-900 disabled:opacity-60 transition hover:bg-gray-50"
      >
        {saving ? 'Saving…' : 'Save protection'}
      </button>
    </div>
  );
}
