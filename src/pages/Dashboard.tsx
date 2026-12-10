import { useState, useEffect, useCallback } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import posthog from 'posthog-js';
import { supabase } from '../lib/supabase';
import { track } from '../lib/analytics';

import Home from './dashboard/Home';
import Calendar from './dashboard/Calendar';
import Preview from './dashboard/Preview';
import Analytics from './dashboard/Analytics';
import Settings from './dashboard/Settings';
import type { SettingsProfile } from './dashboard/Settings';
import StripeSettings from './dashboard/StripeSettings';
import Revenue from './dashboard/Revenue';
import Customers from './dashboard/Customers';
import Reviews from './dashboard/Reviews';
import Help from './dashboard/Help';
import Products from './dashboard/Products';
import Audience from './dashboard/Audience';
import Kit from './dashboard/Kit';
import Referrals from './dashboard/Referrals';
import DashboardLayout from '../components/dashboard/DashboardLayout';
import FirstRunSetup from '../components/dashboard/FirstRunSetup';
import { readSetupState, shouldShowSetup } from '../lib/setup';
import { ComingSoonPlaceholder } from '../components/dashboard/ComingSoonPlaceholder';
import { Megaphone, Globe } from 'lucide-react';

interface Profile {
  id: string;
  full_name?: string;
  slug?: string;
  instagram_url?: string;
  subscription_status?: string;
  timezone?: string;
  business_currency?: string;
  plan?: string | null;
  stripe_onboarding_complete?: boolean;
  /** jsonb; first-run setup progress lives under its `setup` key (src/lib/setup.ts). */
  onboarding_answers?: unknown;
}

const VALID_TABS = [
  'home', 'calendar', 'preview', 'analytics', 'revenue', 'stripe', 'settings',
  'products', 'audience', 'kit', 'orders', 'customers', 'reviews', 'marketing', 'community', 'referrals', 'help',
];

function tabFromPath(pathname: string): string {
  const seg = pathname.replace(/^\/dashboard\/?/, '') || 'home';
  return VALID_TABS.includes(seg) ? seg : 'home';
}

export default function Dashboard() {
  const location = useLocation();
  const navigate = useNavigate();

  const [activeTab, setActiveTab] = useState(() => tabFromPath(location.pathname));
  const [profile, setProfile] = useState<Profile | null>(null);
  const [pendingCount, setPendingCount] = useState(0);
  const [loading, setLoading] = useState(true);
  const [showSetup, setShowSetup] = useState(false);

  // Sync tab when user navigates back/forward
  useEffect(() => {
    setActiveTab(tabFromPath(location.pathname));
  }, [location.pathname]);

  const handleSetTab = (tab: string) => {
    navigate(tab === 'home' ? '/dashboard' : `/dashboard/${tab}`, { replace: false });
  };

  const checkUser = useCallback(async () => {
    try {
      if (!supabase) { navigate('/login'); return; }

      const { data: { user } } = await supabase.auth.getUser();
      if (!user) { navigate('/login'); return; }

      const { data: profileData } = await supabase
        .from('profiles')
        .select('*')
        .eq('id', user.id)
        .single();

      setProfile(profileData);

      if (!profileData?.subscription_status || profileData.subscription_status === 'incomplete') {
        navigate('/onboarding');
        return;
      }

      posthog.identify(user.id, {
        email: user.email,
        name: profileData?.full_name,
        slug: profileData?.slug,
      });

      const { count } = await supabase
        .from('bookings')
        .select('id', { count: 'exact', head: true })
        .eq('profile_id', user.id)
        .in('status', ['pending', 'confirmed']);
      setPendingCount(count ?? 0);

      // Brand-new pro (no service, setup never done): guided setup instead of the empty dashboard
      const { count: servicesCount, error: servicesError } = await supabase
        .from('services')
        .select('id', { count: 'exact', head: true })
        .eq('profile_id', user.id);
      if (!servicesError && servicesCount !== null) {
        setShowSetup(shouldShowSetup({
          servicesCount,
          setup: readSetupState(profileData),
          subscriptionStatus: profileData?.subscription_status,
        }));
      }

      if (sessionStorage.getItem('nelsy_onboarding_just_completed')) {
        sessionStorage.removeItem('nelsy_onboarding_just_completed');
        track('dashboard_first_view', { plan: profileData?.subscription_status });
      }

      setLoading(false);
    } catch {
      navigate('/login');
    }
  }, [navigate]);

  useEffect(() => { checkUser(); }, [checkUser]);

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-4 border-[#F52B8C] border-t-transparent" />
      </div>
    );
  }

  if (showSetup && profile) {
    return (
      <FirstRunSetup
        profile={profile}
        onDone={() => { setShowSetup(false); navigate('/dashboard'); }}
        onCurrencySaved={(code) => setProfile((p) => (p ? { ...p, business_currency: code.toLowerCase() } : p))}
      />
    );
  }

  return (
    <DashboardLayout
      profile={profile}
      activeTab={activeTab}
      setActiveTab={handleSetTab}
      pendingCount={pendingCount}
    >
      {activeTab === 'home'      && <Home onNavigate={handleSetTab} />}
      {activeTab === 'calendar'  && <Calendar profile={profile} />}
      {activeTab === 'preview'   && <Preview profile={profile} />}
      {activeTab === 'analytics' && <Analytics profile={profile} onNavigate={handleSetTab} />}
      {activeTab === 'revenue'   && (
        <div className="px-4 py-6 lg:px-8">
          <Revenue currency={profile?.business_currency} />
        </div>
      )}
      {activeTab === 'stripe'    && (
        <div className="px-4 py-6 lg:px-8">
          <StripeSettings />
        </div>
      )}
      {activeTab === 'settings'  && (
        <Settings profile={profile as SettingsProfile | null} onNavigate={handleSetTab} />
      )}
      {activeTab === 'products' && <Products profile={profile} onNavigate={handleSetTab} />}
      {activeTab === 'audience' && <Audience profile={profile} onNavigate={handleSetTab} />}
      {activeTab === 'kit' && <Kit profile={profile} />}
      {/* Orders: the same screen as Products, opened on its orders list. */}
      {activeTab === 'orders' && <Products key="orders" profile={profile} onNavigate={handleSetTab} initialTab="orders" />}
      {activeTab === 'customers' && <Customers profile={profile} />}
      {activeTab === 'reviews' && <Reviews profile={profile} />}
      {activeTab === 'marketing' && (
        <ComingSoonPlaceholder
          title="Marketing"
          description="Email campaigns, SMS, Auto DM, and discount codes to grow your bookings."
          icon={Megaphone}
        />
      )}
      {activeTab === 'community' && (
        <ComingSoonPlaceholder
          title="Community"
          description="Build and manage your community of clients and followers."
          icon={Globe}
        />
      )}
      {activeTab === 'referrals' && <Referrals profile={profile} />}
      {activeTab === 'help' && <Help onNavigate={handleSetTab} />}
    </DashboardLayout>
  );
}
