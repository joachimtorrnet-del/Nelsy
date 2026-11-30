import { useEffect, useMemo, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Check, ChevronRight, Contact, Copy, Sparkles, Users, X } from 'lucide-react';
import { useMoney } from '@/lib/currency';
import { hasFeature } from '@/lib/plans';
import { useProData } from '../hooks/useProData';
import { useHomeMoney } from '../hooks/useHomeMoney';
import { Avatar, DemoBanner } from '../components/ui';
import { RevenueChart } from '../components/RevenueChart';
import { BookingRow } from '../components/BookingRow';
import { TimezoneBanner } from '../components/TimezoneBanner';
import { Logo } from '../components/Logo';
import { PINK, WEB, WEB_ORIGIN, pageUrl } from '../lib/constants';
import { copyText, openExternal, prefs } from '../lib/native';
import { dayKey, first28Label, fmtTime, last28Index } from '../lib/format';
import { planLinksAllowed } from '../lib/storePolicy';
import type { ProSnapshot } from '../lib/types';

const EARNING = new Set(['paid', 'confirmed', 'completed']);
const ACTIVE_SUBS = new Set(['active', 'trialing', 'trial', 'past_due']);

function last28(data: ProSnapshot) {
  const days = new Array(28).fill(0) as number[];
  let count = 0;
  const now = Date.now();
  for (const b of data.bookings) {
    if (new Date(b.datetime).getTime() > now) continue;
    const i = last28Index(b.datetime, data.timezone);
    if (i < 0) continue;
    if (b.status !== 'cancelled' && b.status !== 'expired') count++;
    if (EARNING.has(b.status)) days[i] += b.price;
  }
  const recent = data.bookings
    .filter((b) => new Date(b.datetime).getTime() <= now)
    .sort((a, b) => +new Date(b.datetime) - +new Date(a.datetime))
    .slice(0, 4);
  return { days, count, recent };
}

export default function Home() {
  const { data } = useProData();
  const navigate = useNavigate();
  const money = useMoney();
  const money$ = useHomeMoney(data);
  const [copied, setCopied] = useState(false);
  const [promoHidden, setPromoHidden] = useState(true);

  useEffect(() => {
    void prefs.get('home-promo-dismissed', false).then(setPromoHidden);
  }, []);

  const stats = useMemo(() => (data ? last28(data) : null), [data]);
  if (!data || !stats) return null;

  const link = pageUrl(data.slug);
  const subscribed = ACTIVE_SUBS.has(data.subscriptionStatus ?? '');
  const audience = hasFeature(data.plan, 'digital_products');
  const { recent } = stats;

  // Today at a glance: what is left of the day, and the very next client.
  const tz = data.timezone;
  const todayKey = dayKey(new Date(), tz);
  const LIVE = new Set(['pending', 'confirmed', 'paid']);
  const todays = data.bookings
    .filter((b) => LIVE.has(b.status) && dayKey(b.datetime, tz) === todayKey)
    .sort((a, b) => +new Date(a.datetime) - +new Date(b.datetime));
  const next = todays.find((b) => +new Date(b.datetime) + b.duration * 60_000 > Date.now()) ?? null;
  const leftToday = todays.filter((b) => +new Date(b.datetime) > Date.now()).length;

  const copy = async () => {
    if (await copyText(`https://${link}`)) {
      setCopied(true);
      setTimeout(() => setCopied(false), 1600);
    }
  };
  const dismissPromo = () => {
    setPromoHidden(true);
    void prefs.set('home-promo-dismissed', true);
  };

  return (
    <div className="pb-6">
      {/* Brand + page link */}
      <div className="flex items-center gap-3 px-4 pb-3 pt-2">
        <Logo size={30} wordmark={false} />
        <button
          type="button"
          onClick={copy}
          className="flex h-11 min-w-0 flex-1 items-center gap-2 rounded-full border border-gray-200 bg-white pl-4 pr-1.5"
          aria-label="Copy your page link"
        >
          <span className="min-w-0 flex-1 truncate text-left text-[14px] font-semibold text-[#1A1A1A]">{link}</span>
          <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-gray-100">
            {copied ? <Check size={16} className="text-[#11733F]" /> : <Copy size={15} />}
          </span>
        </button>
      </div>

      {data.mode === 'demo' && <DemoBanner />}
      <TimezoneBanner />

      {/* Collected: money actually received, online and at the studio */}
      <div className="flex items-center gap-3 px-4 pt-2">
        <Avatar src={data.avatarUrl} name={data.salonName} size={52} />
        <div className="min-w-0">
          <p className="text-[13px] font-medium text-gray-500">Total collected</p>
          {money$.loading ? (
            <div className="mt-1 h-9 w-32 animate-pulse rounded-lg bg-gray-100" />
          ) : (
            <p className="text-[32px] font-extrabold leading-tight tracking-tight">{money(money$.collectedTotal)}</p>
          )}
          {!money$.loading && (
            <p className="text-[12.5px] text-gray-400">
              {money(money$.collectedMonth)} this month{money$.collectedMonth > 0 ? ` · ${money(money$.onlineMonth)} online, ${money(money$.studioMonth)} at the studio` : ''}
            </p>
          )}
        </div>
      </div>

      {/* Balance: her Stripe balance when connected, the way to get paid online when not */}
      {data.stripeConnected ? (
        <div className="mx-4 mt-4 rounded-[22px] bg-[#1A1A1A] p-4 text-white">
          <div className="flex items-center justify-between gap-3">
            <div className="min-w-0">
              <p className="text-[12.5px] font-medium text-white/60">Balance</p>
              {money$.loading ? (
                <div className="mt-1 h-8 w-28 animate-pulse rounded-lg bg-white/10" />
              ) : (
                <p className="text-[28px] font-extrabold leading-tight tracking-tight">{money$.stripe ? money(money$.stripe.available) : '-'}</p>
              )}
            </div>
            <button type="button" onClick={() => navigate('/income')} className="flex h-11 shrink-0 items-center rounded-full bg-white px-5 text-[14px] font-bold text-[#1A1A1A] active:opacity-80">
              Cash out
            </button>
          </div>
          <p className="mt-2 text-[12px] text-white/55">
            {money$.loading
              ? 'Reading your Stripe balance'
              : !money$.stripe
                ? 'We could not read your Stripe balance right now. Open Cash out to see it.'
                : money$.stripe.pending > 0
                  ? `${money(money$.stripe.pending)} on its way: Stripe releases it a few days after each payment.`
                  : 'Online payments from your clients land here.'}
          </p>
        </div>
      ) : (
        <div className="mx-4 mt-4 rounded-[22px] bg-[#1A1A1A] p-4 text-white">
          <p className="text-[17px] font-extrabold leading-snug">Get paid when clients book</p>
          <p className="mt-1 text-[13px] leading-relaxed text-white/65">Connect Stripe to take deposits or full payments online. They go straight to you, with 0% Nelsy commission.</p>
          <div className="mt-3 flex items-center gap-2">
            <button type="button" onClick={() => openExternal(WEB.payouts)} className="flex h-11 items-center rounded-full bg-white px-5 text-[14px] font-bold text-[#1A1A1A] active:opacity-80">
              Connect Stripe
            </button>
            <button type="button" onClick={() => navigate('/income')} className="flex h-11 items-center px-3 text-[13.5px] font-semibold text-white/70">
              See my income
            </button>
          </div>
        </div>
      )}

      {/* Today: the next client first, because that is what she opens the app for */}
      <Link to="/bookings" className="mx-4 mt-3 flex min-h-[72px] items-center gap-3 rounded-2xl border border-gray-100 bg-white px-4 py-3 shadow-[0_2px_12px_rgba(0,0,0,0.04)]">
        <span className="flex h-11 w-11 shrink-0 flex-col items-center justify-center rounded-xl bg-[#FFF0F7] text-[#F52B8C]">
          <span className="text-[10px] font-bold uppercase leading-none">Today</span>
          <span className="text-[17px] font-extrabold leading-tight">{todays.length}</span>
        </span>
        <span className="min-w-0 flex-1">
          {next ? (
            <>
              <span className="block truncate text-[15px] font-bold">
                {+new Date(next.datetime) > Date.now() ? 'Next' : 'Now'}: {next.clientName}
              </span>
              <span className="block truncate text-[13px] text-gray-500">
                {fmtTime(next.datetime, tz)} · {next.serviceName}
                {leftToday > 1 ? ` · ${leftToday - 1} more after` : ''}
              </span>
            </>
          ) : (
            <>
              <span className="block text-[15px] font-bold">{todays.length ? 'All done for today' : 'No bookings today'}</span>
              <span className="block text-[13px] text-gray-500">Open your calendar</span>
            </>
          )}
        </span>
        <ChevronRight size={18} className="shrink-0 text-gray-300" />
      </Link>

      {/* Promo / page status */}
      {!subscribed ? (
        planLinksAllowed() ? (
          <div className="mx-4 mt-4 rounded-2xl p-4 text-white" style={{ backgroundColor: PINK }}>
            <p className="flex items-center gap-1.5 text-[15px] font-bold">
              <Sparkles size={16} /> Turn on your page
            </p>
            <p className="mt-1 text-[13px] text-white/85">Start your free trial on {WEB_ORIGIN.replace('https://', '')} so clients can book you.</p>
            <button
              type="button"
              onClick={() => openExternal(`${WEB.signup}?plan=independent_monthly&resume=1`)}
              className="mt-3 h-11 rounded-full bg-white px-4 text-[13px] font-bold"
              style={{ color: PINK }}
            >
              Start free trial
            </button>
          </div>
        ) : (
          // Store builds: status only, no call to action for a purchase (Guideline 3.1.3(f)).
          <div className="mx-4 mt-4 rounded-2xl bg-gray-50 p-4">
            <p className="text-[15px] font-bold">Your page is not live yet</p>
            <p className="mt-1 text-[13px] text-gray-500">Clients can book you once your plan is active. You can check its status in Settings.</p>
          </div>
        )
      ) : (
        !promoHidden && (
          <div className="relative mx-4 mt-4 rounded-2xl bg-[#FFF0F7] p-4 pr-12">
            <button type="button" onClick={dismissPromo} aria-label="Dismiss" className="absolute right-1 top-1 flex h-11 w-11 items-center justify-center text-gray-500">
              <X size={18} />
            </button>
            <p className="text-[15px] font-bold text-[#1A1A1A]">Put your link in your bio</p>
            <p className="mt-1 text-[13px] text-gray-600">Add {link} to Instagram and TikTok so followers can book in one tap.</p>
            <button type="button" onClick={copy} className="mt-3 h-11 rounded-full px-4 text-[13px] font-bold text-white" style={{ backgroundColor: PINK }}>
              {copied ? 'Copied' : 'Copy my link'}
            </button>
          </div>
        )
      )}

      {/* Stats */}
      <section className="mx-4 mt-6">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-[19px] font-extrabold">Stats</h2>
            <p className="text-[12px] text-gray-400">Last 28 days</p>
          </div>
          <button type="button" onClick={() => navigate('/analytics')} className="flex h-11 items-center gap-0.5 text-[14px] font-semibold" style={{ color: PINK }}>
            View all <ChevronRight size={16} />
          </button>
        </div>
        <div className="mt-3 grid grid-cols-2 gap-3">
          <div className="rounded-2xl border border-gray-100 p-3.5">
            <p className="text-[12px] text-gray-500">Bookings</p>
            <p className="text-[24px] font-extrabold">{stats.count}</p>
          </div>
          <div className="rounded-2xl border border-gray-100 p-3.5">
            <p className="text-[12px] text-gray-500">Page views</p>
            <p className="text-[24px] font-extrabold">{data.pageViews28 ?? '-'}</p>
          </div>
        </div>
        <div className="mt-3 rounded-2xl border border-gray-100 p-3.5">
          <p className="mb-2 text-[12px] text-gray-500">Revenue per day</p>
          <RevenueChart points={stats.days} labels={[first28Label(data.timezone), 'Today']} />
        </div>
      </section>

      {/* Clients: visits, contact details and private notes */}
      <Link to="/customers" state={{ from: '/home', fromLabel: 'Home' }} className="mx-4 mt-3 flex min-h-[56px] items-center gap-3 rounded-2xl border border-gray-100 px-3.5">
        <span className="flex h-9 w-9 items-center justify-center rounded-full bg-[#FFF0F7] text-[#F52B8C]">
          <Contact size={18} />
        </span>
        <span className="flex-1 text-[15px] font-bold">Clients</span>
        <span className="text-[13px] text-gray-400">Visits and notes</span>
        <ChevronRight size={18} className="text-gray-300" />
      </Link>

      {/* Audience shortcut (Creator plan) */}
      {audience && (
        <Link to="/audience" state={{ from: '/home', fromLabel: 'Home' }} className="mx-4 mt-3 flex min-h-[56px] items-center gap-3 rounded-2xl border border-gray-100 px-3.5">
          <span className="flex h-9 w-9 items-center justify-center rounded-full bg-[#FFF0F7] text-[#F52B8C]">
            <Users size={18} />
          </span>
          <span className="flex-1 text-[15px] font-bold">Audience</span>
          <span className="text-[13px] text-gray-400">Your contacts</span>
          <ChevronRight size={18} className="text-gray-300" />
        </Link>
      )}

      {/* Recent bookings */}
      <section className="mx-4 mt-6">
        <div className="flex items-center justify-between">
          <h2 className="text-[19px] font-extrabold">Recent bookings</h2>
          <Link to="/bookings" className="flex h-11 items-center gap-0.5 text-[14px] font-semibold" style={{ color: PINK }}>
            See all <ChevronRight size={16} />
          </Link>
        </div>
        {recent.length === 0 ? (
          <p className="mt-2 rounded-2xl bg-gray-50 p-4 text-[14px] text-gray-500">No bookings yet. Share your link to get your first one.</p>
        ) : (
          <div className="divide-y divide-gray-100">
            {recent.map((b) => (
              <BookingRow key={b.id} b={b} tz={data.timezone} showDate />
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
