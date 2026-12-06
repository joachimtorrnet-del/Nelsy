import { useState } from 'react';
import {
  PaymentElement,
  ExpressCheckoutElement,
  useStripe,
  useElements,
} from '@stripe/react-stripe-js';
import type { FormEvent } from 'react';
import type { StripeExpressCheckoutElementConfirmEvent } from '@stripe/stripe-js';
import { Loader2 } from 'lucide-react';
import { useMoney } from '@/lib/currency';
import { PolicyConsent } from './booking/PolicyConsent';
import type { PublicPolicy } from '@/lib/noShow';

interface PaymentFormProps {
  amount: number;
  accent?: string;
  /** Text colour on the pay button (templates with a light accent). */
  accentText?: string;
  bookingId: string | null;
  onSuccess: () => void;
  /**
   * No-show protection on a deposit offer: the policy is shown with a required checkbox, and her consent
   * is recorded server-side (onConsent) before the payment is confirmed.
   */
  consent?: { policy: PublicPolicy; onConsent: () => Promise<void> };
}

export default function PaymentForm({ amount, accent = '#F52B8C', accentText = '#FFFFFF', bookingId, onSuccess, consent }: PaymentFormProps) {
  const formatCurrency = useMoney();
  const stripe = useStripe();
  const elements = useElements();
  const [isProcessing, setIsProcessing] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [expressAvailable, setExpressAvailable] = useState(false);
  const [agreed, setAgreed] = useState(false);
  const [showTick, setShowTick] = useState(false);
  const needsConsent = !!consent && !agreed;

  /** Records her consent once, before any confirmation. False when it could not be saved. */
  const giveConsent = async (): Promise<boolean> => {
    if (!consent) return true;
    try {
      await consent.onConsent();
      return true;
    } catch {
      setErrorMessage('Something went wrong. Please try again.');
      return false;
    }
  };

  const confirmPayment = async () => {
    if (!stripe || !elements) return;
    if (needsConsent) { setShowTick(true); return; }
    setIsProcessing(true);
    setErrorMessage(null);
    try {
      if (consent) {
        const { error: invalid } = await elements.submit();
        if (invalid) { setErrorMessage(invalid.message ?? 'Payment failed'); return; }
        if (!(await giveConsent())) return;
      }
      const { error, paymentIntent } = await stripe.confirmPayment({
        elements,
        confirmParams: { return_url: `${window.location.origin}/booking-confirmed${bookingId ? `?booking_id=${bookingId}` : ''}` },
        redirect: 'if_required',
      });
      if (error) {
        setErrorMessage(error.message ?? 'Payment failed');
      } else if (paymentIntent?.status === 'succeeded') {
        // The payment_intent.succeeded webhook is the sole authority for marking bookings paid.
        // We call onSuccess() immediately so the UI reflects payment accepted by Stripe.
        onSuccess();
      }
    } catch {
      setErrorMessage('Payment error. Please try again.');
    } finally {
      setIsProcessing(false);
    }
  };

  const handleExpressConfirm = async (event: StripeExpressCheckoutElementConfirmEvent) => {
    if (!stripe || !elements) { event.paymentFailed({ reason: 'fail' }); return; }
    setIsProcessing(true);
    setErrorMessage(null);
    try {
      if (!(await giveConsent())) { event.paymentFailed({ reason: 'fail' }); return; }
      const { error, paymentIntent } = await stripe.confirmPayment({
        elements,
        confirmParams: { return_url: `${window.location.origin}/booking-confirmed${bookingId ? `?booking_id=${bookingId}` : ''}` },
        redirect: 'if_required',
      });
      if (error) {
        event.paymentFailed({ reason: 'fail' });
        setErrorMessage(error.message ?? 'Payment failed');
      } else if (paymentIntent?.status === 'succeeded') {
        onSuccess();
      }
    } catch {
      event.paymentFailed({ reason: 'fail' });
      setErrorMessage('Payment error. Please try again.');
    } finally {
      setIsProcessing(false);
    }
  };

  const handleCardSubmit = (e: FormEvent) => {
    e.preventDefault();
    void confirmPayment();
  };

  return (
    <div className="space-y-4">
      {consent && (
        <PolicyConsent
          policy={consent.policy}
          agreed={agreed}
          onChange={(v) => { setAgreed(v); if (v) setShowTick(false); }}
          showError={showTick}
        />
      )}

      {/* Apple Pay / Google Pay (only once the policy is accepted, when there is one) */}
      {!needsConsent && <ExpressCheckoutElement
        onConfirm={handleExpressConfirm}
        onReady={({ availablePaymentMethods }) => {
          setExpressAvailable(
            !!(
              availablePaymentMethods?.applePay ||
              availablePaymentMethods?.googlePay ||
              availablePaymentMethods?.link
            )
          );
        }}
        options={{
          buttonType: { applePay: 'buy', googlePay: 'buy' },
          buttonTheme: { applePay: 'black', googlePay: 'black' },
          buttonHeight: 48,
          layout: { maxColumns: 1, maxRows: 2, overflow: 'auto' },
        }}
      />}

      {/* Separator — only shown when express methods are available */}
      {expressAvailable && !needsConsent && (
        <div className="flex items-center gap-3">
          <div className="flex-1 h-px bg-gray-200" />
          <span className="text-xs text-gray-400 font-medium">or by card</span>
          <div className="flex-1 h-px bg-gray-200" />
        </div>
      )}

      {/* Card form */}
      <form onSubmit={handleCardSubmit} className="space-y-4">
        <PaymentElement />

        {errorMessage && (
          <div className="bg-red-50 border border-red-200 rounded-xl p-4">
            <p className="text-sm text-red-800">{errorMessage}</p>
          </div>
        )}

        <button
          type="submit"
          disabled={!stripe || isProcessing}
          className="w-full py-4 rounded-2xl font-bold text-base hover:opacity-90 transition-opacity disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
          style={{ backgroundColor: accent, color: accentText }}
        >
          {isProcessing ? (
            <>
              <Loader2 className="w-5 h-5 animate-spin" />
              Processing…
            </>
          ) : (
            `Pay ${formatCurrency(amount)}`
          )}
        </button>
      </form>

      <p className="text-xs text-gray-500 text-center">
        Secured by Stripe
      </p>
    </div>
  );
}
