import { useState } from 'react';
import type { FormEvent } from 'react';
import { PaymentElement, useElements, useStripe } from '@stripe/react-stripe-js';
import { Loader2 } from 'lucide-react';
import { cardStepCopy, confirmCardBooking, recordCardConsent } from '@/lib/noShow';
import type { PublicPolicy } from '@/lib/noShow';
import { PolicyConsent } from './PolicyConsent';

interface Props {
  policy: PublicPolicy;
  bookingId: string;
  sessionToken: string;
  accent: string;
  accentText: string;
  onSuccess: () => void;
}

/**
 * Card step of a pay-on-arrival booking with no-show protection: the card is saved (SetupIntent on the
 * pro's Stripe account), nothing is charged. Her consent is recorded server-side before the card is
 * confirmed, then the server checks the card and confirms the booking.
 */
export function CardOnFileForm({ policy, bookingId, sessionToken, accent, accentText, onSuccess }: Props) {
  const stripe = useStripe();
  const elements = useElements();
  const copy = cardStepCopy(policy.language);
  const [agreed, setAgreed] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [showTick, setShowTick] = useState(false);

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    if (!stripe || !elements) return;
    if (!agreed) { setShowTick(true); return; }
    setBusy(true);
    setError(null);
    try {
      const { error: invalid } = await elements.submit();
      if (invalid) { setError(invalid.message ?? copy.failed); return; }
      await recordCardConsent(bookingId, sessionToken);
      const { error: setupError, setupIntent } = await stripe.confirmSetup({
        elements,
        confirmParams: { return_url: `${window.location.origin}/booking-confirmed?booking_id=${bookingId}` },
        redirect: 'if_required',
      });
      if (setupError) { setError(setupError.message ?? copy.failed); return; }
      if (setupIntent?.status !== 'succeeded') { setError(copy.failed); return; }
      await confirmCardBooking(bookingId, sessionToken);
      onSuccess();
    } catch {
      setError(copy.failed);
    } finally {
      setBusy(false);
    }
  };

  return (
    <form onSubmit={(e) => void submit(e)} className="space-y-4" lang={policy.language} data-testid="card-on-file-form">
      <div>
        <p className="font-semibold text-gray-900">{copy.title}</p>
        <p className="text-sm text-gray-600 mt-0.5">{copy.intro}</p>
      </div>

      <PolicyConsent
        policy={policy}
        agreed={agreed}
        onChange={(v) => { setAgreed(v); if (v) setShowTick(false); }}
        showError={showTick}
      />

      <PaymentElement options={{ wallets: { applePay: 'auto', googlePay: 'auto' } }} />

      {error && (
        <div role="alert" className="bg-red-50 border border-red-200 rounded-xl p-4">
          <p className="text-sm text-red-800">{error}</p>
        </div>
      )}

      <button
        type="submit"
        disabled={!stripe || busy}
        aria-disabled={!agreed}
        className={`w-full py-4 rounded-2xl font-bold text-base transition-opacity disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2 ${agreed ? 'hover:opacity-90' : 'opacity-60'}`}
        style={{ backgroundColor: accent, color: accentText }}
      >
        {busy ? <><Loader2 className="w-5 h-5 animate-spin" aria-hidden="true" /> {copy.saving}</> : copy.save}
      </button>

      <p className="text-xs text-gray-500 text-center">{copy.secured}</p>
    </form>
  );
}
