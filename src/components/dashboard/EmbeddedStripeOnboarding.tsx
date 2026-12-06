// Stripe's embedded onboarding form, shown inside Nelsy on the website (not in the iPhone app:
// Stripe does not support embedded components in app web views). Loaded lazily from
// StripeSettings, so Connect.js is only downloaded on this screen.
// Docs: https://docs.stripe.com/connect/supported-embedded-components/account-onboarding
import { useState } from 'react';
import { loadConnectAndInitialize } from '@stripe/connect-js';
import { ConnectAccountOnboarding, ConnectComponentsProvider } from '@stripe/react-connect-js';
import {
  NELSY_COLLECTION_OPTIONS,
  NELSY_CONNECT_APPEARANCE,
  NELSY_CONNECT_FONTS,
  stripeLocaleFor,
} from '@/lib/stripe-connect-embedded';

const publishableKey = import.meta.env.VITE_STRIPE_PUBLISHABLE_KEY as string | undefined;

interface Props {
  /** Must create a new Account Session on every call (Connect.js calls it again when a session expires). */
  fetchClientSecret: () => Promise<string>;
  /** She closed or finished the form: reload her status. */
  onExit: () => void;
  /** The form could not load. */
  onLoadError: (message: string) => void;
  /** Stripe's own UI (including its loading state) is now visible. */
  onLoaderStart?: () => void;
  onStepChange?: (step: string) => void;
}

export default function EmbeddedStripeOnboarding({ fetchClientSecret, onExit, onLoadError, onLoaderStart, onStepChange }: Props) {
  // One Connect instance per mount, as Stripe recommends.
  const [instance] = useState(() => (publishableKey
    ? loadConnectAndInitialize({
        publishableKey,
        fetchClientSecret,
        appearance: { ...NELSY_CONNECT_APPEARANCE, variables: { ...NELSY_CONNECT_APPEARANCE.variables } },
        fonts: NELSY_CONNECT_FONTS,
        locale: stripeLocaleFor(document.documentElement.lang),
      })
    : null));

  // StripeSettings only opens this when the key is set (isEmbeddedOnboardingConfigured).
  if (!instance) return null;

  return (
    <ConnectComponentsProvider connectInstance={instance}>
      <ConnectAccountOnboarding
        onExit={onExit}
        collectionOptions={NELSY_COLLECTION_OPTIONS}
        onLoadError={({ error }) => onLoadError(`${error.type}: ${error.message ?? ''}`)}
        onLoaderStart={() => onLoaderStart?.()}
        onStepChange={({ step }) => onStepChange?.(step)}
      />
    </ConnectComponentsProvider>
  );
}
