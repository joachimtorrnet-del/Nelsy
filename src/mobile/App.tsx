import { useEffect, useMemo, useState } from 'react';
import { noteFirstOpen } from './lib/review';
import type { ReactElement } from 'react';
import { HashRouter, Navigate, Outlet, Route, Routes, useLocation, useNavigate } from 'react-router-dom';
import { useSession } from './hooks/useSession';
import { ProDataProvider } from './hooks/ProDataProvider';
import { useProData } from './hooks/useProData';
import { MobileTabBar } from './components/MobileTabBar';
import { Spinner } from './components/ui';
import { initNativeShell } from './lib/native';
import { readDemoFlag } from './lib/demo';
import { PINK } from './lib/constants';
import Welcome from './screens/Welcome';
import Login from './screens/Login';
import Onboarding from './screens/Onboarding';
import Home from './screens/Home';
import Bookings from './screens/Bookings';
import Studio from './screens/Studio';
import Analytics from './screens/Analytics';
import ApplePlan from './screens/ApplePlan';
import Settings from './screens/Settings';
import DeleteAccount from './screens/DeleteAccount';
import { track } from '@/lib/analytics';
import ServiceEditor from './screens/ServiceEditor';
import Design from './screens/Design';
import { OfflineBanner, PullToRefresh } from './components/AppChrome';
import { CustomersScreen, HoursScreen, IncomeScreen, KitScreen, ProductsScreen, ReferralsScreen, ReviewsScreen, StripeSetupScreen } from './screens/WebScreens';
import Audience from './screens/Audience';

function TabShell() {
  const { loading, error, data, refresh, signOut } = useProData();
  const { pathname } = useLocation();
  useEffect(() => {
    window.scrollTo(0, 0);
  }, [pathname]);
  // The App Store rating prompt waits a few days after the first launch (lib/review.ts).
  useEffect(() => { void noteFirstOpen(); }, []);

  return (
    <div className="min-h-[100dvh] bg-[var(--m-bg)]">
      <main className="pt-safe" style={{ paddingBottom: 'calc(60px + env(safe-area-inset-bottom, 0px))' }}>
        {loading && !data ? (
          <Spinner />
        ) : error && !data ? (
          <div className="px-6 pt-24 text-center">
            <p className="text-[17px] font-bold">We could not load your studio</p>
            <p className="mt-1 text-[15px] text-gray-500">{error}</p>
            <button type="button" onClick={() => void refresh()} className="mt-5 h-12 rounded-full px-6 font-bold text-white" style={{ backgroundColor: PINK }}>
              Try again
            </button>
            <button type="button" onClick={() => void signOut()} className="mt-2 block h-11 w-full text-[14px] font-semibold text-gray-500">
              Log out
            </button>
          </div>
        ) : (
          // A short fade on every tab change, so screens do not snap.
          <PullToRefresh onRefresh={refresh} disabled={pathname === '/bookings'}>
            <div key={pathname} className="animate-screen-in">
              <Outlet />
            </div>
          </PullToRefresh>
        )}
      </main>
      <MobileTabBar />
    </div>
  );
}

function Routed() {
  const navigate = useNavigate();
  const { session, ready } = useSession();
  const [demo, setDemo] = useState(() => readDemoFlag());
  const authed = demo || !!session;

  useEffect(() => {
    void initNativeShell(() => navigate(-1), (route) => navigate(route));
  }, [navigate]);

  // One PostHog event per screen, so usage of each part of the app can be measured.
  // Ids are removed from the path (/studio/service/<id> becomes /studio/service/:id).
  const { pathname: screenPath } = useLocation();
  useEffect(() => {
    const screen = screenPath.replace(/\/service\/(?!new$)[^/]+$/, '/service/:id');
    track('app_screen_viewed', { screen, demo });
  }, [screenPath, demo]);

  const onSignedOut = useMemo(
    () => () => {
      setDemo(false);
      navigate('/welcome', { replace: true });
    },
    [navigate],
  );

  if (!ready) return <Spinner />;

  const gate = (el: ReactElement) => (authed ? el : <Navigate to="/welcome" replace />);

  return (
    <ProDataProvider demo={demo} userId={session?.user.id ?? null} email={session?.user.email ?? ''} onSignedOut={onSignedOut}>
      <Routes>
        {/* Demo previews can still open the welcome carousel; a real session skips it. */}
        <Route path="/welcome" element={session ? <Navigate to="/home" replace /> : <Welcome />} />
        <Route path="/login" element={authed ? <Navigate to="/home" replace /> : <Login />} />
        <Route path="/signup" element={<Onboarding />} />
        <Route path="/settings/delete" element={gate(<DeleteAccount />)} />
        <Route path="/studio/service/:serviceId" element={gate(<ServiceEditor />)} />
        <Route path="/studio/design" element={gate(<Design />)} />
        <Route path="/studio/products" element={gate(<ProductsScreen />)} />
        <Route path="/studio/kit" element={gate(<KitScreen />)} />
        <Route path="/customers" element={gate(<CustomersScreen />)} />
        <Route path="/settings/hours" element={gate(<HoursScreen />)} />
        {/* The old Stats page is the Analytics tab now */}
        <Route path="/stats" element={<Navigate to="/analytics" replace />} />
        <Route path="/income" element={gate(<IncomeScreen />)} />
        <Route path="/plan" element={gate(<ApplePlan />)} />
        <Route path="/stripe-setup" element={gate(<StripeSetupScreen />)} />
        <Route path="/referrals" element={gate(<ReferralsScreen />)} />
        <Route path="/reviews" element={gate(<ReviewsScreen />)} />
        <Route element={gate(<TabShell />)}>
          <Route path="/home" element={<Home />} />
          <Route path="/bookings" element={<Bookings />} />
          <Route path="/studio" element={<Studio />} />
          <Route path="/analytics" element={<Analytics />} />
          {/* Preview is a tab of My Studio now; old links and deep links still land on it */}
          <Route path="/preview" element={<Navigate to="/studio?tab=preview" replace />} />
          <Route path="/settings" element={<Settings />} />
          <Route path="/audience" element={<Audience />} />
        </Route>
        <Route path="*" element={<Navigate to={authed ? '/home' : '/welcome'} replace />} />
      </Routes>
    </ProDataProvider>
  );
}

export default function App() {
  return (
    <HashRouter>
      <OfflineBanner />
      <Routed />
    </HashRouter>
  );
}
