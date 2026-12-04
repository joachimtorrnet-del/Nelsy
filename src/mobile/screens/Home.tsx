import { useEffect, useMemo, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ArrowRight, Check, ChevronRight, Copy, Plus, Sparkles, X } from 'lucide-react';
import { useMoney } from '@/lib/currency';
import { useProData } from '../hooks/useProData';
import { useHomeMoney } from '../hooks/useHomeMoney';
import { useAnalytics } from '../hooks/useAnalytics';
import { Avatar, DemoBanner, StatusChip } from '../components/ui';
import { Trend } from '../components/Trend';
import { RevenueChart } from '../components/RevenueChart';
import { TimezoneBanner } from '../components/TimezoneBanner';
import { Logo } from '../components/Logo';
import { PINK, WEB, WEB_ORIGIN, pageUrl } from '../lib/constants';
import { copyText, openExternal, platform, prefs } from '../lib/native';
import { dayKey, fmtDay, fmtTime } from '../lib/format';
import { planLinksAllowed } from '../lib/storePolicy';
import type { ProSnapshot } from '../lib/types';

// Brand pink is for buttons and large marks; small text links use the deeper shade, which stays readable.
const LINK_PINK = '#E0167A';
const ACTIVE_SUBS = new Set(['active', 'trialing', 'trial', 'past_due']);

/** The four latest appointments that already took place or started. */
function latest(data: ProSnapshot) {
  const now = Date.now();
  return data.bookings
    .filter((b) => new Date(b.datetime).getTime() <= now)
    .sort((a, b) => +new Date(b.datetime) - +new Date(a.datetime))
    .slice(0, 4);
}

export default function Home() {
  const { data } = useProData();
  const navigate = useNavigate();
  const money = useMoney();
  const money$ = useHomeMoney(data);
  const a = useAnalytics(data, 28);
  const [copied, setCopied] = useState(false);
  const [promoHidden, setPromoHidden] = useState(true);

  useEffect(() => {
    void prefs.get('home-promo-dismissed', false).then(setPromoHidden);
  }, []);

  const recent = useMemo(() => (data ? latest(data) : []), [data]);
  if (!data) return null;

  const link = pageUrl(data.slug);
  const subscribed = ACTIVE_SUBS.has(data.subscriptionStatus ?? '');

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

  const card = 'rounded-3xl bg-white shadow-[0_2px_18px_rgba(24,24,40,0.06)]';
  const PAID = new Set(['paid', 'completed']);

  return (
    <div className="min-h-full bg-[#F7F7F9] pb-8">
      {/* Brand on the left, her link on the right: one tap copies it */}
      <div className="flex items-center justify-between gap-3 px-4 pb-2 pt-2">
        <Logo size={34} textSize={24} />
        <button type="button" onClick={copy} className="flex h-11 min-w-0 items-center gap-2" aria-label="Copy your page link">
          <span className="min-w-0 truncate text-[14px] font-semibold" style={{ color: LINK_PINK }}>{copied ? 'Link copied' : link}</span>
          {copied ? <Check size={18} className="shrink-0 text-[#11733F]" /> : <Copy size={18} className="shrink-0" style={{ color: LINK_PINK }} />}
        </button>
      </div>

      {data.mode === 'demo' && <DemoBanner />}
      <TimezoneBanner />

      {/* Collected: money actually received, online and at the studio */}
      <div className="flex items-center gap-4 px-4 pb-1 pt-3">
        <Avatar src={data.avatarUrl} name={data.salonName} size={68} />
        <div className="min-w-0">
          <p className="text-[14px] font-medium text-gray-500">Total collected</p>
          {money$.loading ? (
            <div className="mt-1 h-10 w-36 animate-pulse rounded-lg bg-gray-200/70" />
          ) : (
            <p className="text-[38px] font-extrabold leading-[1.05] tracking-tight">{money(money$.collectedTotal)}</p>
          )}
        </div>
      </div>

      {/* Balance: her Stripe balance when connected, the way to get paid online when not */}
      {data.stripeConnected ? (
        <div className={`mx-4 mt-4 p-5 ${card}`}>
          <div className="flex items-start justify-between gap-3">
            <div className="min-w-0">
              <p className="text-[14px] text-gray-500">Account balance</p>
              {money$.loading ? (
                <div className="mt-1 h-8 w-28 animate-pulse rounded-lg bg-gray-100" />
              ) : (
                <p className="mt-0.5 text-[28px] font-extrabold leading-tight tracking-tight">{money$.stripe ? money(money$.stripe.available) : '-'}</p>
              )}
            </div>
            {!money$.loading && (
              <div className="space-y-1 pt-0.5 text-right text-[13px] text-gray-500">
                <p>
                  This month: <span className="font-bold text-[#1A1A1A]">{money(money$.collectedMonth)}</span>
                </p>
                {money$.stripe && (
                  <p>
                    Pending: <span className="font-bold text-[#1A1A1A]">{money(money$.stripe.pending)}</span>
                  </p>
                )}
              </div>
            )}
          </div>
          {!money$.loading && !money$.stripe && <p className="mt-1 text-[12.5px] text-gray-400">We could not read your Stripe balance right now. Open Cash out to see it.</p>}
          <button type="button" onClick={() => navigate('/income')} className="mt-4 flex h-[52px] w-full items-center justify-center gap-1.5 rounded-2xl text-[16px] font-bold text-white active:opacity-85" style={{ backgroundColor: PINK }}>
            <Plus size={18} strokeWidth={2.6} /> Cash out
          </button>
        </div>
      ) : (
        <div className={`mx-4 mt-4 p-5 ${card}`}>
          <p className="text-[18px] font-extrabold leading-snug">Get paid when clients book</p>
          <p className="mt-1 text-[13.5px] leading-relaxed text-gray-500">Connect Stripe to take deposits or full payments online. They go straight to you, with 0% Nelsy commission.</p>
          <button type="button" onClick={() => navigate('/stripe-setup', { state: { from: '/home', fromLabel: 'Home' } })} className="mt-4 flex h-[52px] w-full items-center justify-center rounded-2xl text-[16px] font-bold text-white active:opacity-85" style={{ backgroundColor: PINK }}>
            Connect Stripe
          </button>
          <button type="button" onClick={() => navigate('/income')} className="mt-1 flex h-11 w-full items-center justify-center text-[14px] font-semibold text-gray-500">
            See my income
          </button>
        </div>
      )}

      {/* Page status, only when her page is not live */}
      {!subscribed &&
        (planLinksAllowed() ? (
          <div className="mx-4 mt-3 rounded-3xl p-5 text-white" style={{ backgroundColor: PINK }}>
            <p className="flex items-center gap-1.5 text-[16px] font-bold">
              <Sparkles size={16} /> Turn on your page
            </p>
            <p className="mt-1 text-[13.5px] text-white/85">Start your free trial on {WEB_ORIGIN.replace('https://', '')} so clients can book you.</p>
            <button
              type="button"
              onClick={() => openExternal(`${WEB.signup}?plan=independent_monthly&resume=1`)}
              className="mt-3 h-11 rounded-full bg-white px-5 text-[14px] font-bold"
              style={{ color: PINK }}
            >
              Start free trial
            </button>
          </div>
        ) : (
          // Store builds: status only, no call to action for a purchase (Guideline 3.1.3(f)).
          <div className={`mx-4 mt-3 p-5 ${card}`}>
            <p className="text-[15px] font-bold">Your page is not live yet</p>
            <p className="mt-1 text-[13px] text-gray-500">Clients can book you once your plan is active. You can check its status in Settings.</p>
            {platform() === 'ios' && (
              <Link to="/plan" className="mt-3 inline-flex h-11 items-center rounded-full px-5 text-[14px] font-bold text-white" style={{ backgroundColor: PINK }}>
                See my plan
              </Link>
            )}
          </div>
        ))}

      {/* Stats */}
      <section className="mx-4 mt-7">
        <div className="flex items-end justify-between">
          <h2 className="text-[22px] font-extrabold tracking-tight">
            Stats <span className="text-[13px] font-medium tracking-normal text-gray-400">(Last 28 days)</span>
          </h2>
          <button type="button" onClick={() => navigate('/analytics')} className="-mb-2 flex h-11 items-center gap-0.5 text-[15px] font-semibold" style={{ color: LINK_PINK }}>
            View all <ArrowRight size={16} />
          </button>
        </div>
        <div className="mt-3 grid grid-cols-2 gap-3">
          {([['Bookings', a.totals.bookings, a.previous.bookings], ['Page visits', a.totals.visits, a.previous.visits]] as const).map(([label, now, before]) => (
            <button key={label} type="button" onClick={() => navigate('/analytics')} className={`flex min-h-[92px] flex-col items-center justify-center px-3 py-4 ${card}`}>
              <span className="text-[14px] text-gray-500">{label}</span>
              <span className="mt-1 flex items-center gap-2">
                <span className={`text-[26px] font-extrabold leading-none ${a.loading ? 'text-gray-300' : ''}`}>{a.loading ? '...' : now}</span>
                <Trend now={now} before={before} />
              </span>
            </button>
          ))}
        </div>
        <div className={`mt-3 p-5 ${card}`}>
          <p className="text-[13px] text-gray-500">Collected</p>
          <p className={`text-[26px] font-extrabold leading-tight tracking-tight ${a.loading ? 'text-gray-300' : ''}`}>{a.loading ? '...' : money(a.totals.collected)}</p>
          <div className="mt-3">
            <RevenueChart points={a.series.collected} labels={[0, 7, 14, 21, 27].map((i) => new Date(`${a.days[i]}T12:00:00Z`).toLocaleDateString('en-US', { month: 'short', day: 'numeric', timeZone: 'UTC' }))} format={money} />
          </div>
          {!a.loading && a.totals.collected === 0 && <p className="mt-2 text-[12.5px] text-gray-400">No payment in the last 28 days yet.</p>}
        </div>
      </section>

      {/* Link reminder, until she dismisses it */}
      {subscribed && !promoHidden && (
        <div className="relative mx-4 mt-3 rounded-3xl bg-[#FFF0F7] p-5 pr-12">
          <button type="button" onClick={dismissPromo} aria-label="Dismiss" className="absolute right-1 top-1 flex h-11 w-11 items-center justify-center text-gray-500">
            <X size={18} />
          </button>
          <p className="text-[15px] font-bold text-[#1A1A1A]">Put your link in your bio</p>
          <p className="mt-1 text-[13px] text-gray-600">Add {link} to Instagram and TikTok so followers can book in one tap.</p>
          <button type="button" onClick={copy} className="mt-3 h-11 rounded-full px-5 text-[13.5px] font-bold text-white" style={{ backgroundColor: PINK }}>
            {copied ? 'Copied' : 'Copy my link'}
          </button>
        </div>
      )}

      {/* Latest bookings, one card each */}
      <section className="mx-4 mt-7">
        <div className="flex items-end justify-between">
          <h2 className="text-[22px] font-extrabold tracking-tight">My bookings</h2>
          <Link to="/bookings" className="-mb-2 flex h-11 items-center gap-0.5 text-[15px] font-semibold" style={{ color: LINK_PINK }}>
            View all <ArrowRight size={16} />
          </Link>
        </div>
        {/* Today first: the next client is what she opens the app for */}
        <Link to="/bookings" className={`mt-3 flex min-h-[76px] items-center gap-3 px-4 py-3 ${card}`}>
          <span className="flex h-12 w-12 shrink-0 flex-col items-center justify-center rounded-2xl bg-[#FFF0F7] text-[#F52B8C]">
            <span className="text-[10px] font-bold uppercase leading-none">Today</span>
            <span className="text-[18px] font-extrabold leading-tight">{todays.length}</span>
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
        {recent.length === 0 ? (
          <p className={`mt-3 p-5 text-[14px] text-gray-500 ${card}`}>No bookings yet. Share your link to get your first one.</p>
        ) : (
          <div className="mt-3 space-y-3">
            {recent.map((b) => (
              <Link key={b.id} to="/bookings" className={`block px-5 py-4 ${card}`}>
                <span className="flex items-baseline justify-between gap-3">
                  <span className="min-w-0 truncate text-[16px] font-bold">{b.clientName}</span>
                  <span className="shrink-0 text-[13px] text-gray-400">
                    {fmtDay(b.datetime, tz)} · {fmtTime(b.datetime, tz)}
                  </span>
                </span>
                <span className="mt-2.5 flex items-center justify-between gap-3">
                  <span className="min-w-0 truncate rounded-lg bg-[#F4F4F7] px-2.5 py-1.5 text-[13px] text-gray-600">{b.serviceName}</span>
                  {PAID.has(b.status) || b.status === 'confirmed' || b.status === 'pending' ? (
                    <span className={`shrink-0 text-[17px] font-extrabold ${PAID.has(b.status) ? 'text-emerald-600' : 'text-[#1A1A1A]'}`}>{money(b.price)}</span>
                  ) : (
                    <StatusChip status={b.status} />
                  )}
                </span>
              </Link>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
