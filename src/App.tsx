import { BrowserRouter, Routes, Route, useLocation, Navigate, useParams, createRoutesFromElements, matchRoutes } from 'react-router-dom';
import CookieBanner from './components/CookieBanner';
import { Elements } from '@stripe/react-stripe-js';
import { getStripe } from '@/lib/stripe';
import { useEffect, useState, lazy, Suspense, isValidElement } from 'react';
import type { ReactNode } from 'react';
import posthog from 'posthog-js';
import SEOMeta from './components/SEOMeta';
import { trackSeoLandingView, trackSeoSignupStarted } from './lib/analytics';
import { captureReferral } from './lib/referrals';
import { lazyPage } from './lib/lazyPage';
import { SEO_PAGES } from './pages/seo/seoPages';

// Every page is its own chunk (lazyPage = React.lazy that can be preloaded). The page of the current URL is
// loaded before the first render (preloadRoute below, called from main.tsx), so nothing here weighs on
// another page: a client opening a booking page does not download the blog, the tools or the dashboard.
const LandingPremium = lazyPage(() => import('./pages/LandingPremium'));
const Terms = lazyPage(() => import('./pages/Terms'));
const Privacy = lazyPage(() => import('./pages/Privacy'));
const LegalNotice = lazyPage(() => import('./pages/LegalNotice'));
const Studio = lazyPage(() => import('./pages/Studio'));
const NailTechDeposits = lazyPage(() => import('./pages/seo/NailTechDeposits'));
const InstagramBooking = lazyPage(() => import('./pages/seo/InstagramBooking'));
const FreshaAlternative = lazyPage(() => import('./pages/seo/FreshaAlternative'));
const BookcyAlternative = lazyPage(() => import('./pages/seo/BookcyAlternative'));
const BestBookingApp = lazyPage(() => import('./pages/seo/BestBookingApp'));
const PricingCalculator = lazyPage(() => import('./pages/tools/PricingCalculator'));
const InstagramEngagementCalculator = lazyPage(() => import('./pages/tools/InstagramEngagementCalculator'));
const CreatorRateCalculator = lazyPage(() => import('./pages/tools/CreatorRateCalculator'));
const DepositCalculator = lazyPage(() => import('./pages/tools/DepositCalculator'));
const NoShowCostCalculator = lazyPage(() => import('./pages/tools/NoShowCostCalculator'));
const BookingAppFeeCalculator = lazyPage(() => import('./pages/tools/BookingAppFeeCalculator'));
const ProfitCalculator = lazyPage(() => import('./pages/tools/ProfitCalculator'));
const BusinessNameGenerator = lazyPage(() => import('./pages/tools/BusinessNameGenerator'));
const InstagramBioGenerator = lazyPage(() => import('./pages/tools/InstagramBioGenerator'));
const CaptionGenerator = lazyPage(() => import('./pages/tools/CaptionGenerator'));
const UsernameGenerator = lazyPage(() => import('./pages/tools/UsernameGenerator'));
const GlossaryIndex = lazyPage(() => import('./pages/glossary/GlossaryIndex'));
const GlossaryTermPage = lazyPage(() => import('./pages/glossary/GlossaryTermPage'));
const CancellationPolicyGenerator = lazyPage(() => import('./pages/tools/CancellationPolicyGenerator'));
const AppointmentReminderTemplates = lazyPage(() => import('./pages/tools/AppointmentReminderTemplates'));
const ConsultationFormGenerator = lazyPage(() => import('./pages/tools/ConsultationFormGenerator'));
const TravelFeeCalculator = lazyPage(() => import('./pages/tools/TravelFeeCalculator'));
const PriceIncreaseCalculator = lazyPage(() => import('./pages/tools/PriceIncreaseCalculator'));
const ClientMessageTemplates = lazyPage(() => import('./pages/tools/ClientMessageTemplates'));
const ToolsIndex = lazyPage(() => import('./pages/tools/ToolsIndex'));
const BlogIndex = lazyPage(() => import('./pages/blog/BlogIndex'));
const BlogArticlePage = lazyPage(() => import('./pages/blog/BlogArticlePage'));
const BookingsPage = lazyPage(() => import('./pages/features/Bookings'));
const DepositsPage = lazyPage(() => import('./pages/features/Deposits'));
const PaymentsPage = lazyPage(() => import('./pages/features/Payments'));
const LinkInBioPage = lazyPage(() => import('./pages/features/LinkInBio'));
const InstagramAutoDMPage = lazyPage(() => import('./pages/features/InstagramAutoDM'));
const EmailNewslettersPage = lazyPage(() => import('./pages/features/EmailNewsletters'));
const AudienceCapturePage = lazyPage(() => import('./pages/features/AudienceCapture'));
const CRMPage = lazyPage(() => import('./pages/features/CRM'));
const AnalyticsPage = lazyPage(() => import('./pages/features/Analytics'));
const CoursesPage = lazyPage(() => import('./pages/features/Courses'));
const DigitalProductsPage = lazyPage(() => import('./pages/features/DigitalProducts'));
const CoachingPage = lazyPage(() => import('./pages/features/Coaching'));
const MembershipsPage = lazyPage(() => import('./pages/features/Memberships'));
const GiftCardsPage = lazyPage(() => import('./pages/features/GiftCards'));
const PackagesPage = lazyPage(() => import('./pages/features/Packages'));
const CustomProductsPage = lazyPage(() => import('./pages/features/CustomProducts'));
const Pricing = lazyPage(() => import('./pages/Pricing'));
const Affiliates = lazyPage(() => import('./pages/Affiliates'));
const AffiliateTerms = lazyPage(() => import('./pages/Affiliates').then((m) => ({ default: m.AffiliateTerms })));
const Contact = lazyPage(() => import('./pages/Contact'));
const Demo = lazyPage(() => import('./pages/Demo'));
const NotFound = lazyPage(() => import('./pages/NotFound'));
const NailTechsPage = lazyPage(() => import('./pages/use-cases/NailTechs'));
const BeautyCreatorsPage = lazyPage(() => import('./pages/use-cases/BeautyCreators'));
const IndependentBeautyProsPage = lazyPage(() => import('./pages/use-cases/IndependentBeautyPros'));
const NailSalonsPage = lazyPage(() => import('./pages/use-cases/NailSalons'));
const LashTechsPage = lazyPage(() => import('./pages/use-cases/LashTechs'));
const ReduceNoShowsPage = lazyPage(() => import('./pages/use-cases/ReduceNoShows'));
const TurnFollowersPage = lazyPage(() => import('./pages/use-cases/TurnFollowersIntoBookings'));

// App routes
const OfferEditor = lazyPage(() => import('./pages/dashboard/OfferEditor'));
const CollectionEditor = lazyPage(() => import('./pages/dashboard/CollectionEditor'));
const Onboarding = lazyPage(() => import('./pages/Onboarding'));
const OnboardingSuccess = lazyPage(() => import('./pages/OnboardingSuccess'));
const Dashboard = lazyPage(() => import('./pages/Dashboard'));
const OnboardingStripe = lazyPage(() => import('./pages/OnboardingStripe'));
const StripeReturn = lazyPage(() => import('./pages/StripeReturn'));
const Login = lazyPage(() => import('./pages/Login'));
const BookingConfirmed = lazyPage(() => import('./pages/BookingConfirmed'));
const ProductDownload = lazyPage(() => import('./pages/ProductDownload'));
const ManageBooking = lazyPage(() => import('./pages/ManageBooking'));
const ReviewVisit = lazyPage(() => import('./pages/ReviewVisit'));
const WaitlistLeave = lazyPage(() => import('./pages/WaitlistLeave'));
const Unsubscribe = lazyPage(() => import('./pages/Unsubscribe'));
const UnsubscribeLifecycle = lazyPage(() => import('./pages/UnsubscribeLifecycle'));
// DEV-only sandboxes (digital products). import.meta.env.DEV is false in production builds.
const ProductsSandbox = import.meta.env.DEV ? lazy(() => import('./pages/dev/ProductsSandbox').then((m) => ({ default: m.ProductsSandbox }))) : null;
const KitSandbox = import.meta.env.DEV ? lazy(() => import('./pages/dev/ProductsSandbox').then((m) => ({ default: m.KitSandbox }))) : null;
const StudioSandbox = import.meta.env.DEV ? lazy(() => import('./pages/dev/ProductsSandbox').then((m) => ({ default: m.StudioSandbox }))) : null;
const AudienceSandbox = import.meta.env.DEV ? lazy(() => import('./pages/dev/ProductsSandbox').then((m) => ({ default: m.AudienceSandbox }))) : null;
const ReferralsSandbox = import.meta.env.DEV ? lazy(() => import('./pages/dev/ReferralsSandbox').then((m) => ({ default: m.ReferralsSandbox }))) : null;
const AnalyticsSandbox = import.meta.env.DEV ? lazy(() => import('./pages/dev/AnalyticsSandbox').then((m) => ({ default: m.AnalyticsSandbox }))) : null;
const CalendarSandbox = import.meta.env.DEV ? lazy(() => import('./pages/dev/CalendarSandbox').then((m) => ({ default: m.CalendarSandbox }))) : null;
const FollowupsSandbox = import.meta.env.DEV ? lazy(() => import('./pages/dev/FollowupsSandbox').then((m) => ({ default: m.FollowupsSandbox }))) : null;
const CoachingSandbox = import.meta.env.DEV ? lazy(() => import('./pages/dev/CoachingSandbox').then((m) => ({ default: m.CoachingSandbox }))) : null;
const ForgotPassword = lazyPage(() => import('./pages/ForgotPassword'));
const ResetPassword = lazyPage(() => import('./pages/ResetPassword'));

function ScrollToTop() {
  const { pathname } = useLocation();
  useEffect(() => {
    window.scrollTo({ top: 0, left: 0, behavior: 'instant' });
  }, [pathname]);
  return null;
}

function PageviewTracker() {
  const location = useLocation();

  useEffect(() => {
    const handleUnload = () => posthog.capture('$pageleave');
    window.addEventListener('beforeunload', handleUnload);
    return () => window.removeEventListener('beforeunload', handleUnload);
  }, []);

  useEffect(() => {
    return () => { posthog.capture('$pageleave'); };
  }, [location.pathname]);

  useEffect(() => {
    posthog.capture('$pageview');
    // SEO acquisition: record landing page in sessionStorage + fire landing event
    trackSeoLandingView(location.pathname);
    // SEO attribution: read sessionStorage source when user reaches /onboarding
    if (location.pathname === '/onboarding') {
      trackSeoSignupStarted();
    }
  }, [location.pathname]);

  return null;
}

// Referral program: remember ?ref=<code> from the landing URL for 60 days (last click wins).
// Runs once per page load, on whatever page the visitor lands (/?ref=, /onboarding?ref= from the studio badge).
function ReferralCapture() {
  useEffect(() => { captureReferral(); }, []);
  return null;
}

// Redirects /learn/:slug → /blog/:slug permanently
function LearnArticleRedirect() {
  const { slug = '' } = useParams<{ slug: string }>();
  return <Navigate to={`/blog/${slug}`} replace />;
}

// Minimal fallback — keeps layout stable during lazy load
function AppFallback() {
  return <div style={{ minHeight: '100vh', background: '#fff' }} aria-hidden="true" />;
}

// Stripe.js (~1 MB) is only needed where money moves (studio pages, onboarding, dashboard, checkout).
// Marketing pages skip it; Elements accepts going from null to a promise once, on first navigation
// to a page that needs it.
const NO_STRIPE_PREFIXES = ['/blog', '/tools', '/features', '/glossary', '/use-cases', '/pricing', '/affiliates', '/best-', '/contact', '/privacy', '/terms', '/legal'];
function needsStripe(pathname: string): boolean {
  if (pathname === '/') return false;
  if (/-alternative-|-for-nail-techs$/.test(pathname)) return false;
  return !NO_STRIPE_PREFIXES.some((p) => pathname === p || pathname.startsWith(`${p}/`) || (p.endsWith('-') && pathname.startsWith(p)));
}

function StripeProvider({ children }: { children: ReactNode }) {
  const { pathname } = useLocation();
  const [stripe, setStripe] = useState<ReturnType<typeof getStripe> | null>(() => (needsStripe(pathname) ? getStripe() : null));
  useEffect(() => {
    if (!stripe && needsStripe(pathname)) setStripe(getStripe());
  }, [pathname, stripe]);
  return <Elements stripe={stripe}>{children}</Elements>;
}

// The route table. Kept outside <App> so preloadRoute() can match a URL against it.
const ROUTES = (
  <>
    {/* ── Public indexable routes ────────────────────────────────── */}
    <Route path="/" element={<LandingPremium />} />
    {/* The same landing page in each language (src/i18n/locales.ts). Longer than a studio slug can be short: slugs need 3 characters. */}
    {['/fr', '/es', '/pt', '/de'].map((p) => <Route key={p} path={p} element={<LandingPremium />} />)}
    <Route path="/terms" element={<Terms />} />
    <Route path="/privacy" element={<Privacy />} />
    <Route path="/legal" element={<LegalNotice />} />
    <Route path="/studio/:slug" element={<Studio />} />

    {/* ── SEO content pages (Wave 1) ─────────────────────────────── */}
    <Route path="/nail-tech-deposits" element={<NailTechDeposits />} />
    <Route path="/instagram-booking-for-nail-techs" element={<InstagramBooking />} />
    <Route path="/fresha-alternative-nail-techs" element={<FreshaAlternative />} />
    <Route path="/booksy-alternative-nail-techs" element={<BookcyAlternative />} />

    {/* ── SEO content pages (Wave 2) ─────────────────────────────── */}
    <Route path="/best-booking-app-for-nail-techs" element={<BestBookingApp />} />
    {SEO_PAGES.map(({ path, Component }) => <Route key={path} path={path} element={<Component />} />)}
    <Route path="/tools" element={<ToolsIndex />} />
    <Route path="/tools/nail-tech-pricing-calculator" element={<PricingCalculator />} />
    <Route path="/tools/instagram-engagement-calculator" element={<InstagramEngagementCalculator />} />
    <Route path="/tools/creator-rate-calculator" element={<CreatorRateCalculator />} />
    <Route path="/tools/deposit-calculator" element={<DepositCalculator />} />
    <Route path="/tools/no-show-cost-calculator" element={<NoShowCostCalculator />} />
    <Route path="/tools/booking-app-fee-calculator" element={<BookingAppFeeCalculator />} />
    <Route path="/tools/profit-calculator" element={<ProfitCalculator />} />
    <Route path="/tools/beauty-business-name-generator" element={<BusinessNameGenerator />} />
    <Route path="/tools/instagram-bio-generator" element={<InstagramBioGenerator />} />
    <Route path="/tools/beauty-caption-generator" element={<CaptionGenerator />} />
    <Route path="/tools/username-generator" element={<UsernameGenerator />} />
    <Route path="/glossary" element={<GlossaryIndex />} />
    <Route path="/glossary/:term" element={<GlossaryTermPage />} />

    {/* ── Feature landing pages ──────────────────────────────────── */}
    <Route path="/features/bookings" element={<BookingsPage />} />
    <Route path="/features/deposits" element={<DepositsPage />} />
    <Route path="/features/payments" element={<PaymentsPage />} />
    <Route path="/features/link-in-bio" element={<LinkInBioPage />} />
    <Route path="/features/instagram-autodm" element={<InstagramAutoDMPage />} />
    <Route path="/features/email-newsletters" element={<EmailNewslettersPage />} />
    <Route path="/features/audience-capture" element={<AudienceCapturePage />} />
    <Route path="/features/crm" element={<CRMPage />} />
    <Route path="/features/analytics" element={<AnalyticsPage />} />
    <Route path="/features/courses" element={<CoursesPage />} />
    <Route path="/features/digital-products" element={<DigitalProductsPage />} />
    <Route path="/features/coaching" element={<CoachingPage />} />
    <Route path="/features/memberships" element={<MembershipsPage />} />
    <Route path="/features/gift-cards" element={<GiftCardsPage />} />
    <Route path="/features/packages" element={<PackagesPage />} />
    <Route path="/features/custom-products" element={<CustomProductsPage />} />

    {/* ── Use case pages ─────────────────────────────────────────── */}
    <Route path="/pricing" element={<Pricing />} />
    <Route path="/affiliates" element={<Affiliates />} />
    <Route path="/affiliates/terms" element={<AffiliateTerms />} />
    <Route path="/contact" element={<Contact />} />
    <Route path="/demo" element={<Demo />} />
    <Route path="/use-cases/nail-techs" element={<NailTechsPage />} />
    <Route path="/use-cases/beauty-creators" element={<BeautyCreatorsPage />} />
    <Route path="/use-cases/independent-beauty-pros" element={<IndependentBeautyProsPage />} />
    <Route path="/use-cases/nail-salons" element={<NailSalonsPage />} />
    <Route path="/use-cases/lash-techs" element={<LashTechsPage />} />
    <Route path="/use-cases/reduce-no-shows" element={<ReduceNoShowsPage />} />
    <Route path="/use-cases/turn-followers-into-bookings" element={<TurnFollowersPage />} />

    {/* ── Blog / editorial hub (/blog is canonical; /learn redirects) */}
    <Route path="/blog" element={<BlogIndex />} />
    <Route path="/blog/:slug" element={<BlogArticlePage />} />
    <Route path="/learn" element={<Navigate to="/blog" replace />} />
    <Route path="/learn/:slug" element={<LearnArticleRedirect />} />
    <Route path="/tools/nail-tech-cancellation-policy-generator" element={<CancellationPolicyGenerator />} />
    <Route path="/tools/nail-tech-appointment-reminder-templates" element={<AppointmentReminderTemplates />} />
    <Route path="/tools/nail-tech-client-consultation-form" element={<ConsultationFormGenerator />} />
    <Route path="/tools/mobile-nail-tech-travel-fee-calculator" element={<TravelFeeCalculator />} />
    <Route path="/tools/nail-tech-price-increase-calculator" element={<PriceIncreaseCalculator />} />
    <Route path="/tools/nail-tech-client-message-templates" element={<ClientMessageTemplates />} />



    {/* ── App routes — noindex ───────────────────────────────────── */}
    <Route
      path="/dashboard/offer/:serviceId"
      element={
        <>
          <SEOMeta title="Edit service" description="" noindex />
          <OfferEditor />
        </>
      }
    />
    <Route
      path="/dashboard/collection/:collectionId"
      element={
        <>
          <SEOMeta title="Edit collection" description="" noindex />
          <CollectionEditor />
        </>
      }
    />
    <Route
      path="/onboarding"
      element={
        <>
          <SEOMeta
            title="Create your nail tech booking page"
            description="Set up your Nelsy booking page in minutes."
            canonical="/onboarding"
            noindex
          />
          <Onboarding />
        </>
      }
    />
    <Route
      path="/onboarding/success"
      element={
        <>
          <SEOMeta title="Welcome to Nelsy" description="" noindex />
          <OnboardingSuccess />
        </>
      }
    />
    <Route
      path="/dashboard/*"
      element={
        <>
          <SEOMeta title="Dashboard" description="" noindex />
          <Dashboard />
        </>
      }
    />
    <Route
      path="/login"
      element={
        <>
          <SEOMeta title="Log in to Nelsy" description="" canonical="/login" noindex />
          <Login />
        </>
      }
    />
    <Route
      path="/forgot-password"
      element={
        <>
          <SEOMeta title="Reset password" description="" noindex />
          <ForgotPassword />
        </>
      }
    />
    <Route
      path="/reset-password"
      element={
        <>
          <SEOMeta title="Set new password" description="" noindex />
          <ResetPassword />
        </>
      }
    />
    <Route
      path="/onboarding-stripe"
      element={
        <>
          <SEOMeta title="Connect Stripe" description="" noindex />
          <OnboardingStripe />
        </>
      }
    />
    <Route
      path="/stripe/return"
      element={
        <>
          <SEOMeta title="Stripe setup" description="" noindex />
          <StripeReturn />
        </>
      }
    />
    <Route
      path="/booking-confirmed"
      element={
        <>
          <SEOMeta title="Booking confirmed" description="" noindex />
          <BookingConfirmed />
        </>
      }
    />

    <Route
      path="/manage/:token"
      element={
        <>
          <SEOMeta title="Your appointment" description="" noindex />
          <ManageBooking />
        </>
      }
    />
    <Route
      path="/review/:token"
      element={
        <>
          <SEOMeta title="Rate your visit" description="" noindex />
          <ReviewVisit />
        </>
      }
    />
    <Route
      path="/waitlist/:token"
      element={
        <>
          <SEOMeta title="Your waitlist" description="" noindex />
          <WaitlistLeave />
        </>
      }
    />
    <Route
      path="/d/:orderId"
      element={
        <>
          <SEOMeta title="Download your purchase" description="" noindex />
          <ProductDownload />
        </>
      }
    />
    <Route
      path="/r/:claimId"
      element={
        <>
          <SEOMeta title="Download your free resource" description="" noindex />
          <ProductDownload />
        </>
      }
    />
    <Route
      path="/u/:contactId"
      element={
        <>
          <SEOMeta title="Unsubscribe" description="" noindex />
          <Unsubscribe />
        </>
      }
    />
    <Route
      path="/u/emails/:profileId"
      element={
        <>
          <SEOMeta title="Unsubscribe" description="" noindex />
          <UnsubscribeLifecycle />
        </>
      }
    />
    {ProductsSandbox && <Route path="/dev/products" element={<ProductsSandbox />} />}
    {AudienceSandbox && <Route path="/dev/audience" element={<AudienceSandbox />} />}
    {StudioSandbox && <Route path="/dev/studio" element={<StudioSandbox />} />}
    {CoachingSandbox && <Route path="/dev/coaching" element={<CoachingSandbox />} />}
    {KitSandbox && <Route path="/dev/kit" element={<KitSandbox />} />}
    {ReferralsSandbox && <Route path="/dev/referrals" element={<ReferralsSandbox />} />}
    {AnalyticsSandbox && <Route path="/dev/analytics" element={<AnalyticsSandbox />} />}
    {CalendarSandbox && <Route path="/dev/calendar" element={<CalendarSandbox />} />}
    {FollowupsSandbox && <Route path="/dev/followups" element={<FollowupsSandbox />} />}

    {/* ── Catch-all studio slug (must stay last) ─────────────────── */}
    <Route path="/:slug" element={<Studio />} />
    {/* Unknown multi-segment URLs: real not-found page with noindex instead of a blank screen */}
    <Route path="*" element={<NotFound />} />
  </>
);

const ROUTE_OBJECTS = createRoutesFromElements(ROUTES);

type Preloadable = { preload: (params?: Record<string, string | undefined>) => Promise<unknown> };

/** Collects the lazy pages used by a route element such as <><SEOMeta /><Dashboard /></>. */
function pagesIn(node: ReactNode, found: Preloadable[] = []): Preloadable[] {
  if (Array.isArray(node)) node.forEach((n) => pagesIn(n, found));
  else if (isValidElement<{ children?: ReactNode }>(node)) {
    const type: unknown = node.type;
    if (typeof type === 'function' && 'preload' in type) found.push(type as Preloadable);
    pagesIn(node.props.children, found);
  }
  return found;
}

/**
 * Downloads the code of the page behind a URL (and, for a blog article, the article itself).
 * main.tsx waits for it before the first render: the prerendered HTML stays on screen until the real
 * page can replace it in one go. Never rejects: on failure the page loads through Suspense as usual.
 */
// eslint-disable-next-line react-refresh/only-export-components -- needs the route table of this file
export function preloadRoute(pathname: string): Promise<unknown> {
  const match = matchRoutes(ROUTE_OBJECTS, pathname)?.at(-1);
  if (!match) return Promise.resolve();
  return Promise.all(pagesIn(match.route.element).map((page) => page.preload(match.params))).catch(() => undefined);
}

export default function App() {
  return (
    <BrowserRouter>
      <StripeProvider>
        <ScrollToTop />
        <PageviewTracker />
        <ReferralCapture />
        <Suspense fallback={<AppFallback />}>
          <Routes>
            {ROUTES}
          </Routes>
        </Suspense>
        <CookieBanner />
      </StripeProvider>
    </BrowserRouter>
  );
}
