import { useEffect, useMemo } from 'react';
import type { ReactNode } from 'react';
import { useLocation, useNavigate, useSearchParams } from 'react-router-dom';
import { ArrowLeft, UserRound } from 'lucide-react';
import Customers from '@/pages/dashboard/Customers';
import AvailabilitySection from '@/components/dashboard/AvailabilitySection';
import Products from '@/pages/dashboard/Products';
import Kit from '@/pages/dashboard/Kit';
import Revenue from '@/pages/dashboard/Revenue';
import Referrals from '@/pages/dashboard/Referrals';
import StripeSettings from '@/pages/dashboard/StripeSettings';
import Reviews from '@/pages/dashboard/Reviews';
import { createDemoFollowupsApi } from '@/lib/followups';
import { openExternal, openExternalAfterWait } from '../lib/native';
import { WEB_ORIGIN } from '../lib/constants';
import { useProData } from '../hooks/useProData';
import { DemoBanner, EmptyState } from '../components/ui';

/**
 * Screens that reuse a website dashboard page as is, inside the app's pushed-screen shell
 * (back button, safe areas). One source of truth: what works on getnelsy.com works here.
 */
function Shell({ title, back, backLabel, children }: { title?: string; back: string; backLabel: string; children: ReactNode }) {
  const navigate = useNavigate();
  const { state } = useLocation();
  const from = (state as { from?: string; fromLabel?: string } | null) ?? null;
  return (
    <div className="web-screen min-h-[100dvh] animate-screen-in bg-[var(--m-bg)] pb-safe pt-safe">
      <div className="m-gutter">
        <button
          type="button"
          onClick={() => navigate(from?.from ?? back)}
          className="-ml-2 mt-2 inline-flex h-11 items-center gap-1.5 px-2 text-[17px] font-medium text-gray-600"
        >
          <ArrowLeft size={20} /> {from?.fromLabel ?? backLabel}
        </button>
        {title && <h1 className="mt-2">{title}</h1>}
      </div>
      {children}
    </div>
  );
}

/** Demo mode has no account behind it, so the live pages have nothing to load. */
function DemoOnly({ what }: { what: string }) {
  return (
    <div className="pt-4">
      <DemoBanner />
      <EmptyState icon={<UserRound size={24} />} title="Not in the demo" sub={`${what} with your own account.`} />
    </div>
  );
}

export function CustomersScreen() {
  const { data } = useProData();
  const [params] = useSearchParams();
  if (!data) return null;
  return (
    <Shell title="Clients" back="/home" backLabel="Home">
      {data.mode === 'demo' ? (
        <DemoOnly what="Your clients, their visits and your private notes show here" />
      ) : (
        <Customers profile={{ id: data.profileId, business_currency: data.currency, timezone: data.timezone }} initialQuery={params.get('q') ?? ''} />
      )}
    </Shell>
  );
}

export function HoursScreen() {
  const { data } = useProData();
  if (!data) return null;
  return (
    <Shell title="Hours and booking rules" back="/settings" backLabel="Settings">
      {data.mode === 'demo' ? (
        <DemoOnly what="Set your opening hours and booking rules" />
      ) : (
        <div className="m-gutter pb-10 pt-5">
          <AvailabilitySection profileId={data.profileId} />
        </div>
      )}
    </Shell>
  );
}

/** Reload the app's own lists when she leaves a page that may have changed them. */
function useRefreshOnLeave() {
  const { refresh } = useProData();
  useEffect(() => () => void refresh(), [refresh]);
}

export function ProductsScreen() {
  const { data } = useProData();
  const navigate = useNavigate();
  const [params] = useSearchParams();
  const wanted = params.get('new');
  useRefreshOnLeave();
  if (!data) return null;
  return (
    <Shell back="/studio" backLabel="My Studio">
      {data.mode === 'demo' ? (
        <DemoOnly what="Add and edit your digital products and free resources" />
      ) : (
        <Products
          initialNew={wanted === 'digital' || wanted === 'free' ? wanted : undefined}
          profile={{ id: data.profileId, slug: data.slug, plan: data.plan, business_currency: data.currency, stripe_onboarding_complete: data.stripeConnected }}
          // Connecting Stripe has its own screen in the app.
          onNavigate={(tab) => { if (tab === 'stripe') navigate('/stripe-setup', { state: { from: '/studio/products', fromLabel: 'Products' } }); }}
        />
      )}
    </Shell>
  );
}

export function KitScreen() {
  const { data } = useProData();
  const [params] = useSearchParams();
  useRefreshOnLeave();
  if (!data) return null;
  return (
    <Shell back="/studio" backLabel="My Studio">
      {data.mode === 'demo' ? (
        <DemoOnly what="Add the products you use, with your links and promo codes" />
      ) : (
        <Kit profile={{ id: data.profileId, slug: data.slug, plan: data.plan }} startAdding={params.get('new') === '1'} />
      )}
    </Shell>
  );
}

export function IncomeScreen() {
  const { data } = useProData();
  const navigate = useNavigate();
  if (!data) return null;
  return (
    <Shell back="/home" backLabel="Home">
      {data.mode === 'demo' ? (
        <DemoOnly what="See what you collected, your Stripe balance and your payouts" />
      ) : (
        <div className="m-gutter pb-10 pt-3">
          {/* Stripe setup has its own screen; Stripe's hosted form opens in the phone's browser from there. */}
          <Revenue currency={data.currency} openInBrowser={openExternalAfterWait} onSetupPayments={() => navigate('/stripe-setup', { state: { from: '/income', fromLabel: 'Income' } })} />
        </div>
      )}
    </Shell>
  );
}

export function ReferralsScreen() {
  const { data } = useProData();
  if (!data) return null;
  return (
    <Shell back="/settings" backLabel="Settings">
      {data.mode === 'demo' ? (
        <DemoOnly what="Share your link and follow your referrals" />
      ) : (
        <Referrals profile={{ id: data.profileId, slug: data.slug }} onOpenTerms={() => openExternal(`${WEB_ORIGIN}/affiliates/terms`)} />
      )}
    </Shell>
  );
}

/** Connect or finish Stripe from the app: same screen as the website, Stripe's form opens in the browser. */
export function StripeSetupScreen() {
  const { data } = useProData();
  useRefreshOnLeave();
  if (!data) return null;
  return (
    <Shell back="/settings" backLabel="Settings">
      {data.mode === 'demo' ? (
        <DemoOnly what="Connect Stripe to take deposits and online payments" />
      ) : (
        <div className="m-gutter pb-10 pt-3">
          <StripeSettings inApp openInBrowser={openExternalAfterWait} />
        </div>
      )}
    </Shell>
  );
}

/** Reviews clients left after a visit: same screen as the website. Demo mode shows example reviews. */
export function ReviewsScreen() {
  const { data } = useProData();
  const demoApi = useMemo(() => createDemoFollowupsApi(), []);
  if (!data) return null;
  return (
    <Shell title="Reviews" back="/settings" backLabel="Settings">
      {data.mode === 'demo' && <div className="pt-3"><DemoBanner /></div>}
      <Reviews profile={{ id: data.profileId }} api={data.mode === 'demo' ? demoApi : undefined} hideTitle />
    </Shell>
  );
}
