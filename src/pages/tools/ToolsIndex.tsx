import { Link } from 'react-router-dom';
import { Calculator, ShieldCheck, BellRing, Heart, BadgeDollarSign, Wallet, CalendarX, Scale, PiggyBank, Store, UserRound, MessageSquareText, AtSign, ClipboardList, Car, TrendingUp, MessagesSquare } from 'lucide-react';
import SEOMeta from '@/components/SEOMeta';
import SiteNav from '@/components/layout/SiteNav';
import SiteFooter from '@/components/layout/SiteFooter';

const PINK = '#F52B8C';

const TOOLS = [
  {
    Icon: Calculator,
    title: 'Pricing Calculator',
    description: 'Calculate the right prices for your services based on your costs and target income.',
    href: '/tools/nail-tech-pricing-calculator',
  },
  {
    Icon: ShieldCheck,
    title: 'Cancellation Policy Generator',
    description: 'Generate a professional cancellation policy for your booking page in seconds.',
    href: '/tools/nail-tech-cancellation-policy-generator',
  },
  {
    Icon: BellRing,
    title: 'Appointment Reminder Templates',
    description: 'Copy-paste reminder messages that reduce no-shows and keep clients informed.',
    href: '/tools/nail-tech-appointment-reminder-templates',
  },
  {
    Icon: Heart,
    title: 'Instagram Engagement Rate Calculator',
    description: 'Check your engagement rate by followers and by reach before pitching brands.',
    href: '/tools/instagram-engagement-calculator',
  },
  {
    Icon: BadgeDollarSign,
    title: 'Creator Rate Calculator',
    description: 'Price sponsored posts and UGC from your views, CPM and production time.',
    href: '/tools/creator-rate-calculator',
  },
  {
    Icon: Wallet,
    title: 'Deposit Calculator',
    description: 'Work out the deposit, the balance due and what you receive after card fees.',
    href: '/tools/deposit-calculator',
  },
  {
    Icon: CalendarX,
    title: 'No-Show Cost Calculator',
    description: 'Estimate what no-shows and late cancellations cost you, and what a deposit recovers.',
    href: '/tools/no-show-cost-calculator',
  },
  {
    Icon: Scale,
    title: 'Booking App Fee Calculator',
    description: 'Compare the monthly cost of Fresha, Booksy, GlossGenius and Nelsy for your bookings.',
    href: '/tools/booking-app-fee-calculator',
  },
  {
    Icon: PiggyBank,
    title: 'Beauty Business Profit Calculator',
    description: 'See your monthly profit after products, rent, fees and taxes, your real hourly rate and break-even.',
    href: '/tools/profit-calculator',
  },
  {
    Icon: Store,
    title: 'Beauty Business Name Generator',
    description: 'Get dozens of name ideas for your nail, lash, brow, hair or skin business.',
    href: '/tools/beauty-business-name-generator',
  },
  {
    Icon: UserRound,
    title: 'Instagram Bio Generator',
    description: 'Write a bio that says what you do, where and how to book, in 150 characters.',
    href: '/tools/instagram-bio-generator',
  },
  {
    Icon: MessageSquareText,
    title: 'Beauty Caption Generator',
    description: 'Captions for sets, before and afters, open spots and tips, with hashtag sets.',
    href: '/tools/beauty-caption-generator',
  },
  {
    Icon: AtSign,
    title: 'Username Generator',
    description: 'Instagram and TikTok handle ideas from your name and craft that follow each app\'s rules.',
    href: '/tools/username-generator',
  },
  {
    Icon: ClipboardList,
    title: 'Client Consultation Form',
    description: 'Build a new client consultation form with the sections you need, then copy or print it.',
    href: '/tools/nail-tech-client-consultation-form',
  },
  {
    Icon: Car,
    title: 'Mobile Nail Tech Travel Fee Calculator',
    description: 'Turn your distance, travel time and parking into a travel fee per appointment.',
    href: '/tools/mobile-nail-tech-travel-fee-calculator',
  },
  {
    Icon: TrendingUp,
    title: 'Nail Tech Price Increase Calculator',
    description: 'See your new price, revenue before and after, your break-even point and a client message.',
    href: '/tools/nail-tech-price-increase-calculator',
  },
  {
    Icon: MessagesSquare,
    title: 'Nail Tech Client Message Templates',
    description: 'Replies for cancellations, no-shows, late clients, deposits, prices and boundaries, in three tones.',
    href: '/tools/nail-tech-client-message-templates',
  },
];

export default function ToolsIndex() {
  return (
    <>
      <SEOMeta
        title="Free Tools for Beauty Professionals | Nelsy"
        description="Free tools for beauty pros and creators: pricing, profit, deposit and no-show calculators, name, bio, caption and username generators, policy and reminder templates."
        canonical="/tools"
      />
      <SiteNav />
      <div className="bg-[#FFFBFB] min-h-screen pt-14">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 py-16 md:py-24">
          <p className="text-xs font-bold uppercase tracking-[0.18em] mb-3" style={{ color: PINK }}>
            Free tools
          </p>
          <h1 className="font-serif text-4xl md:text-5xl font-bold text-[#1A1A1A] mb-4">
            Tools to grow your business
          </h1>
          <p className="text-gray-500 text-lg mb-12 max-w-lg">
            Free calculators, generators and templates: no signup required.
          </p>

          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-5">
            {TOOLS.map((t) => (
              <Link
                key={t.href}
                to={t.href}
                className="group block bg-white rounded-2xl border border-[#F4C2C2]/40 p-6 hover:shadow-md transition-shadow"
              >
                <div className="w-9 h-9 rounded-xl bg-[#FFF5F9] flex items-center justify-center mb-4 group-hover:bg-[#FFE5F3] transition-colors">
                  <t.Icon size={16} strokeWidth={1.6} style={{ color: PINK }} />
                </div>
                <h2 className="font-semibold text-[#1A1A1A] text-base mb-1 group-hover:text-[#F52B8C] transition-colors">
                  {t.title}
                </h2>
                <p className="text-gray-500 text-sm leading-relaxed">{t.description}</p>
              </Link>
            ))}
          </div>
        </div>
      </div>
      <SiteFooter />
    </>
  );
}
