// Last signup screen, card phase: the card is saved on Stripe (nothing is charged today) and the
// 14-day trial goes live once Stripe confirms it. Loaded lazily so Stripe.js only loads here.
import { useRef, useState } from 'react';
import { Elements, PaymentElement, ExpressCheckoutElement, useStripe, useElements } from '@stripe/react-stripe-js';
import type { StripeElementLocale, StripeError } from '@stripe/stripe-js';
import { getStripe } from '@/lib/stripe';
import { supabase } from '@/lib/supabase';
import { track } from '@/lib/analytics';

export interface TrialCardCopy {
  title: string;
  sub: string;
  dueToday: string;
  orCard: string;
  secured: string;
  processing: string;
  failed: string;
  loadFailed: string;
  incomplete: string;
  submit: string;
}

interface Props {
  clientSecret: string;
  intentType: 'setup' | 'payment';
  plan: 'monthly' | 'yearly';
  planName: string;
  planPrice: string;
  zero: string;
  locale: string;
  copy: TrialCardCopy;
  onSuccess: () => void;
}

// Same red as the invalid fields of the other signup screens (PhoneField in ./pieces.tsx)
const INVALID = '#D92D20';

const APPEARANCE = {
  theme: 'stripe' as const,
  variables: {
    colorPrimary: '#F52B8C',
    colorBackground: '#ffffff',
    colorText: '#1A1A1A',
    colorDanger: INVALID,
    fontFamily: 'Inter, ui-sans-serif, system-ui, sans-serif',
    borderRadius: '12px',
    spacingUnit: '4px',
  },
  rules: {
    '.Input': { border: '2px solid #E4E4E7', padding: '14px 16px', fontSize: '16px' },
    '.Input:focus': { border: '2px solid #F52B8C', boxShadow: 'none', outline: 'none' },
    '.Input--invalid': { border: `2px solid ${INVALID}`, boxShadow: 'none' },
    '.Error': { color: INVALID, fontSize: '13px', fontWeight: '600', marginTop: '6px' },
    '.Label': { fontWeight: '600', fontSize: '13px', marginBottom: '6px' },
    '.Tab': { border: '2px solid #E4E4E7', borderRadius: '10px' },
    '.Tab--selected': { border: '2px solid #F52B8C', color: '#F52B8C' },
    '.Tab:focus': { boxShadow: 'none' },
  },
};

const STRIPE_LOCALES: Record<string, StripeElementLocale> = { en: 'en', fr: 'fr', es: 'es', pt: 'pt-BR', de: 'de' };

function CardFields({ intentType, plan, planName, planPrice, zero, copy, onSuccess }: Omit<Props, 'clientSecret' | 'locale'>) {
  const stripe = useStripe();
  const elements = useElements();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [expressAvailable, setExpressAvailable] = useState(false);
  // What Stripe says about the card fields: all filled in and valid
  const [complete, setComplete] = useState(false);
  // Same as `loading`, readable at once: a double click must not confirm twice
  const confirming = useRef(false);
  const fieldsRef = useRef<HTMLDivElement>(null);

  // The message shows right under the card fields. `refocus` puts the cursor back in them
  // (not after a wallet sheet: she was not typing a card). `err` is null when Stripe.js threw.
  const fail = (err: StripeError | null, refocus: boolean) => {
    track('stripe_setup_failed', {
      plan,
      error_code: err ? err.code ?? 'unknown' : 'exception',
      error_type: err ? err.type ?? 'unknown' : 'exception',
      decline_code: err ? err.decline_code ?? null : null,
    });
    // A missing or invalid field: Stripe names it under the field itself, in red
    setError(err ? (err.type === 'validation_error' ? copy.incomplete : err.message ?? copy.failed) : copy.failed);
    confirming.current = false;
    setLoading(false);
    if (refocus) {
      fieldsRef.current?.scrollIntoView({ block: 'center', behavior: 'smooth' });
      elements?.getElement('payment')?.focus();
    }
  };

  const confirm = async (fromWallet = false) => {
    if (!stripe || !elements || confirming.current) return;
    confirming.current = true;
    setError('');
    track('card_submitted', { plan });

    // Card not finished: Stripe marks the fields, and the button never shows "Processing"
    // (nothing is sent). If Stripe finds nothing to fix after all, go on.
    if (!fromWallet && !complete) {
      try {
        const { error: invalid } = await elements.submit();
        if (invalid) return fail(invalid, true);
      } catch {
        return fail(null, true);
      }
    }

    setLoading(true);
    let result: { error?: StripeError };
    try {
      result = intentType === 'setup'
        ? await stripe.confirmSetup({ elements, redirect: 'if_required' })
        : await stripe.confirmPayment({ elements, redirect: 'if_required' });
    } catch {
      // Stripe.js could not answer (connection lost): the button comes back, nothing was saved
      return fail(null, !fromWallet);
    }

    if (result.error) return fail(result.error, !fromWallet);

    track('stripe_setup_succeeded', { plan });
    // subscription_status is written by the Stripe webhook only. Wait for it (usually under 3 s)
    // so the dashboard does not send her back here.
    // The card is saved whatever happens next: a failed read here must never keep her on this form.
    try {
      if (supabase) {
        const { data: { session } } = await supabase.auth.getSession();
        if (session) {
          const deadline = Date.now() + 8000;
          while (Date.now() < deadline) {
            await new Promise((r) => setTimeout(r, 1000));
            const { data: p } = await supabase.from('profiles').select('subscription_status').eq('id', session.user.id).maybeSingle();
            if (p?.subscription_status === 'trialing' || p?.subscription_status === 'active') break;
          }
        }
      }
    } catch { /* go on to the dashboard */ }
    onSuccess();
  };

  return (
    <>
      {/* Same title style as the other signup screens (src/mobile/components/onboardingUi.tsx) */}
      <h1 className="text-center text-[27px] font-extrabold leading-[1.3] tracking-[-0.02em] text-[#1A1A1A]">{copy.title}</h1>
      <p className="mt-[10px] text-center text-[16.5px] font-semibold leading-snug text-[#8E8A93]">{copy.sub}</p>

      <div className="mt-6 flex items-center justify-between rounded-[14px] bg-[#FDEAF3] px-4 py-3">
        <div>
          <p className="text-[15px] font-bold text-[#1A1A1A]">{planName}</p>
          <p className="text-[13px] text-gray-600">{planPrice}</p>
        </div>
        <div className="text-right">
          <p className="text-[12px] text-gray-600">{copy.dueToday}</p>
          <p className="text-[24px] font-extrabold leading-none text-[#1A1A1A]">{zero}</p>
        </div>
      </div>

      <div className="mt-5">
        <ExpressCheckoutElement
          onConfirm={() => void confirm(true)}
          // No wallet to offer (or it could not load): the card fields below are enough
          onLoadError={() => setExpressAvailable(false)}
          onReady={({ availablePaymentMethods }) => {
            setExpressAvailable(!!availablePaymentMethods && Object.values(availablePaymentMethods).some(Boolean));
          }}
          options={{ buttonHeight: 48, buttonType: { applePay: 'subscribe', googlePay: 'subscribe' } }}
        />
      </div>

      {expressAvailable && (
        <div className="my-4 flex items-center gap-3">
          <div className="h-px flex-1 bg-gray-200" />
          <span className="text-[12px] font-medium text-gray-500">{copy.orCard}</span>
          <div className="h-px flex-1 bg-gray-200" />
        </div>
      )}

      <div ref={fieldsRef} className="mt-4">
        <PaymentElement
          onReady={() => track('stripe_setup_started', { plan })}
          onChange={(e) => {
            setComplete(e.complete);
            // She is fixing it: the message goes away (not while Stripe is confirming)
            if (!confirming.current) setError('');
          }}
          // The card fields could not load (connection, expired form): say so instead of an empty screen.
          // Back, then "Start my free trial" again, asks for a fresh form.
          onLoadError={(e) => {
            track('stripe_setup_failed', { plan, error_code: e.error.code ?? 'load_error', error_type: e.error.type ?? 'load_error', decline_code: null });
            setError(copy.loadFailed);
          }}
          options={{ layout: 'tabs', wallets: { applePay: 'never', googlePay: 'never' } }}
        />
      </div>

      {/* Right under the card fields. Always in the page, so screen readers announce it when it fills. */}
      <p role="alert" className={error ? 'mt-2 flex items-start gap-1.5 text-[13.5px] font-semibold leading-snug' : 'sr-only'} style={{ color: INVALID }}>
        {error && (
          <>
            <svg aria-hidden="true" viewBox="0 0 20 20" className="mt-[1px] h-[17px] w-[17px] flex-none" fill="currentColor">
              <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm-.75-11.5a.75.75 0 011.5 0v4a.75.75 0 01-1.5 0v-4zM10 14.5a1 1 0 100-2 1 1 0 000 2z" clipRule="evenodd" />
            </svg>
            <span>{error}</span>
          </>
        )}
      </p>

      {/* Card not finished: the button is dimmed but still answers, a tap shows what is missing */}
      <button
        type="button"
        onClick={() => void confirm()}
        disabled={!stripe || !elements || loading}
        aria-busy={loading}
        className={`mt-6 flex h-[59px] w-full items-center justify-center gap-2.5 rounded-full bg-[#F52B8C] text-[19px] font-bold text-white transition active:scale-[0.98] disabled:cursor-not-allowed ${
          loading ? 'opacity-80' : complete ? 'hover:bg-[#E0167A] disabled:opacity-40' : 'opacity-40'
        }`}
      >
        {loading && <span aria-hidden="true" className="h-5 w-5 animate-spin rounded-full border-[2.5px] border-white border-t-transparent" />}
        {loading ? copy.processing : copy.submit}
      </button>
      <p className="mt-3 text-center text-[12px] text-gray-500">{copy.secured}</p>
    </>
  );
}

export default function TrialCardForm({ clientSecret, locale, ...rest }: Props) {
  return (
    <Elements stripe={getStripe()} options={{ clientSecret, appearance: APPEARANCE, locale: STRIPE_LOCALES[locale] ?? 'auto' }}>
      <CardFields {...rest} />
    </Elements>
  );
}
