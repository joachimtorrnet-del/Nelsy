// App Store marketing screenshots. One system for the five slides: a calm vertical gradient, a big
// two-line title, a large thin-framed phone cut by the bottom edge, and ONE piece of the interface
// lifted out of the phone as a card wider than the phone. Screens come from the example studio
// (demo data, nothing real); the two money screens need an account, so they run on a mocked
// backend with example figures. Each screen is captured once, then composed in two colour variants.
//
//   npx vite --config vite.mobile.config.ts --port 5198 --strictPort     (in another terminal)
//   node scripts/mobile/store-marketing.mjs [outDir]
//
// Output: 6.7" iPhone size, 1290 x 2796, in <outDir>/pink and <outDir>/cool.
import puppeteer from 'puppeteer';
import { mkdirSync } from 'fs';
import { dirname, resolve } from 'path';
import { fileURLToPath } from 'url';

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '../..');
const out = resolve(process.argv[2] ?? `${ROOT}/docs/mobile/store-marketing`);
const BASE = process.env.APP_URL ?? 'http://localhost:5198/';
const Q = 'demo=1&plan=creator&store=1&clean=1';

// ---------- geometry (image pixels) ----------
const W = 1290, H = 2796;
const PHONE_W = 1122;                 // 87% of the width
const PHONE_X = (W - PHONE_W) / 2;
const PHONE_Y = 700;                  // 25% of the height
const FRAME = 16;                     // 1.2% of the width
const SCREEN_W = PHONE_W - FRAME * 2;
const K = SCREEN_W / 393;             // app points to image pixels
const BAR = Math.round(54 * K);       // status bar height
const SCREEN_X = PHONE_X + FRAME, SCREEN_Y = PHONE_Y + FRAME;
const VISIBLE_PT = Math.ceil((H - SCREEN_Y - BAR) / K); // app points visible under the status bar
const LIFT_W = 1200;                  // lifted card: 93% of the width
const TITLE_W = 0.8 * W;              // widest title line
const WHOLE_MARGIN_PT = 26;          // a whole-screen slide ends this far above the bottom edge
const DPR = 4;                        // capture scale: the lifted card is never upscaled

const THEMES = {
  pink: { bg: 'linear-gradient(180deg, #FFF8FA 0%, #FFE6EE 32%, #FCC7DA 68%, #F6A6C5 100%)', ink: '#2B0719', shadow: '96, 14, 60' },
  cool: { bg: 'linear-gradient(180deg, #F7FAFF 0%, #E9EEFF 34%, #D5D5FA 70%, #C3BDF3 100%)', ink: '#0F1440', shadow: '24, 22, 84' },
};

// One reference slide = one real screen of the app, in the same order as the reference set.
// lift: the element taken out of the phone. text = start of a text inside it, up = how many parents
// to climb from that text node, card = put it on a white card (for rows that have no background),
// overlay = a sheet that floats over the screen (it is placed by its bottom edge, not in the flow),
// inPlace = an element the app positions itself (lifted where it stands, no room made around it).
// steps, in order: click = press the button with this label, wait = until this text is on screen,
// top = scroll this element to the top of the screen, pause = milliseconds to let an animation end,
// whole = no lifted element, the screen stops a little above the bottom edge. clearFloat = keep the app's floating button
// off the lines of text around it. live = the screen needs an account: it runs on a signed-in
// session with a mocked backend (see MOCK below), since the demo studio has no money screens.
const SLIDES = [
  {
    // The opener: what a client sees after tapping the link in the pro's bio. One booking page,
    // full width in the phone; its featured service is lifted with its Book button, and the bio
    // link floats above the phone as a chip.
    name: '1-store', title: ['Clients Book', 'From Your Bio'],
    hero: { page: 'Inès Nails', lift: 'Book now', link: 'getnelsy.com/inesnails', others: ['Studio Nacre', 'Noir Nail Club'] },
  },
  // Bookings in List view: its rows say everything about a booking (time, client, service, status,
  // amount), where a block of the Day agenda is mostly an empty tint once lifted. A paid booking is
  // preferred; which ones are still to come depends on the time of day.
  { name: '2-bookings', route: '/bookings', title: ['Get Booked', 'While You Work'], steps: [{ click: 'List' }], lift: { text: ['· Paid', 'Confirmed'], up: 4 } },
  { name: '3-studio', route: '/studio', title: ['Build Your Page', 'in Minutes'], steps: [{ top: { text: 'My page', up: 1, gap: 2 } }], clearFloat: true, lift: { text: 'Signature set', up: 2, card: true } },
  { name: '4-home', route: '/home', title: ['Watch Your', 'Bookings Grow'], lift: { text: 'Page visits', up: 2 } },
  {
    // The closer: the celebration screen shown right after a cash out. The whole screen is the
    // visual: nothing is lifted, and the screen ends above the bottom edge so its button stays in view.
    name: '5-payout', route: '/income', live: true, whole: true, title: ['Get Paid', 'When You Want'],
    steps: [{ wait: 'Withdraw my funds' }, { click: 'Withdraw my funds' }, { wait: 'Confirm withdrawal' }, { click: 'Confirm' }, { wait: 'You just cashed out' }, { pause: 3000 }, { freeze: 1650 }],
  },
];

// ---------- mocked backend for the "live" screens ----------
// Nothing leaves the machine: every request to the backend is answered here, and analytics hosts
// are blocked. The figures are the example studio's (same balance as its Home screen), in USD.
const MOCK = (() => {
  const now = Math.floor(Date.now() / 1000);
  const user = { id: '00000000-0000-4000-8000-000000000001', aud: 'authenticated', role: 'authenticated', email: 'ines@example.com', app_metadata: { provider: 'email' }, user_metadata: {}, created_at: '2026-01-01T00:00:00Z' };
  const part = (o) => Buffer.from(JSON.stringify(o)).toString('base64url');
  const token = `${part({ alg: 'HS256', typ: 'JWT' })}.${part({ sub: user.id, role: 'authenticated', aud: 'authenticated', exp: now + 86400 })}.example`;
  const session = { access_token: token, token_type: 'bearer', expires_in: 86400, expires_at: now + 86400, refresh_token: 'example', user };
  const profile = {
    id: user.id, email: user.email, full_name: 'Inès', salon_name: 'Inès Nails', slug: 'inesnails', bio: null, logo_url: null, plan: 'creator',
    business_country: 'US', business_currency: 'usd', timezone: 'America/New_York', stripe_account_id: 'acct_example', stripe_onboarding_complete: true,
    subscription_status: 'active', notification_preferences: null, created_at: '2026-01-01T00:00:00Z', updated_at: '2026-01-01T00:00:00Z',
  };
  const at = (daysAgo, hour) => now - (now % 86400) - daysAgo * 86400 + hour * 3600;
  // a card payment: Stripe's usual 2.9% + 30 cents
  const charge = (n, cents, daysAgo, hour) => {
    const fee = Math.round(cents * 0.029 + 30);
    return { id: `txn_${n}`, type: 'charge', amount: cents, fee, net: cents - fee, currency: 'usd', status: 'available', description: null, created: at(daysAgo, hour), available_on: at(daysAgo - 2, hour), source: null };
  };
  const transactions = [
    charge(1, 6500, 0, 15),  // Minimal nail art
    charge(2, 4500, 1, 16),  // Gel manicure
    charge(3, 900, 1, 14),   // Aftercare guide (PDF)
    charge(4, 6000, 2, 17),  // 1:1 nail art coaching
    { id: 'txn_5', type: 'payout', amount: -12000, fee: 0, net: -12000, currency: 'usd', status: 'available', description: null, created: at(3, 13), available_on: at(3, 13), source: null },
    charge(6, 5500, 4, 15),  // Signature set
    charge(7, 1500, 5, 18),  // Price list template (PDF)
    charge(8, 2000, 7, 16),  // deposit
    charge(9, 4500, 8, 15),  // Gel manicure
  ];
  const balance = { connected: true, charges_enabled: true, payouts_enabled: true, available: [{ amount: 45000, currency: 'usd' }], pending: [{ amount: 9000, currency: 'usd' }], default_currency: 'usd', payout_schedule: { interval: 'daily' } };
  const payouts = [{ id: 'payout-1', stripe_payout_id: 'po_example', amount: 120, currency: 'usd', status: 'paid', estimated_arrival: null, paid_at: new Date(at(1, 12) * 1000).toISOString(), failure_message: null, created_at: new Date(at(3, 13) * 1000).toISOString() }];
  return { session, user, profile, transactions, balance, payouts };
})();

const CORS = { 'access-control-allow-origin': '*', 'access-control-allow-headers': '*', 'access-control-allow-methods': '*', 'access-control-expose-headers': '*' };

async function mockBackend(p) {
  await p.setRequestInterception(true);
  p.on('request', (req) => {
    const u = new URL(req.url());
    const local = u.hostname === new URL(BASE).hostname;
    if (/posthog|sentry|google-analytics|googletagmanager/.test(u.hostname)) return req.abort();
    if (local || !/supabase/.test(u.hostname)) return req.continue();
    if (req.method() === 'OPTIONS') return req.respond({ status: 204, headers: CORS });
    const json = (body) => req.respond({ status: 200, headers: { ...CORS, 'content-type': 'application/json', 'content-range': '0-0/*' }, body: JSON.stringify(body) });
    const path = u.pathname;
    if (path.startsWith('/auth/v1/user')) return json(MOCK.user);
    if (path.startsWith('/auth/v1/')) return json(MOCK.session);
    if (path === '/functions/v1/get-stripe-balance') return json(MOCK.balance);
    if (path === '/functions/v1/get-stripe-transactions') return json({ transactions: MOCK.transactions, has_more: false, last_id: null });
    if (path === '/functions/v1/create-payout') return json({ success: true });
    if (path.startsWith('/functions/v1/')) return json({});
    if (path === '/rest/v1/profiles') return json((req.headers().accept ?? '').includes('vnd.pgrst.object') ? MOCK.profile : [MOCK.profile]);
    if (path === '/rest/v1/payouts') return json(MOCK.payouts);
    return json([]);
  });
  // the session the app finds on start (same storage key as src/lib/supabase.ts)
  await p.evaluateOnNewDocument((value) => localStorage.setItem('nelsy-auth-token', value), JSON.stringify(MOCK.session));
}

const liftPad = (s) => (s.lift?.card ? { x: 40, y: 24 } : { x: 0, y: 0 });
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
// Google Fonts or the dev server can stall once in a while: every step is tried up to three times.
const retry = async (label, fn) => {
  for (let i = 1; ; i++) {
    try { return await fn(); } catch (e) {
      if (i === 3) throw e;
      console.warn(`${label}: ${e.message}, trying again`);
      await sleep(2000);
    }
  }
};
const b64 = (buf) => `data:image/png;base64,${Buffer.from(buf).toString('base64')}`;

const browser = await puppeteer.launch({ headless: true });

// ---------- capture ----------
async function appPage(route, height, live = false) {
  const ctx = await browser.createBrowserContext();
  const p = await ctx.newPage();
  await p.setViewport({ width: 393, height, deviceScaleFactor: DPR, isMobile: true, hasTouch: true });
  if (live) await mockBackend(p);
  const sep = route.includes('?') ? '&' : '?';
  const url = live ? `${BASE}#${route}` : `${BASE}#${route}${sep}${Q}`;
  // A slow image or a dev-server reload must not stop the run: wait for a quiet network when it
  // comes, otherwise for the app itself to be on screen.
  await p.goto(url, { waitUntil: 'networkidle0', timeout: 45000 }).catch(() => {});
  await p.waitForFunction(() => (document.querySelector('#root')?.innerText ?? '').trim().length > 20, { timeout: 30000 });
  await sleep(1500);
  return { p, ctx };
}

// Runs in the page: the element whose own text starts with `text`, climbed `up` parents.
// `text` may be a list: the first one found wins. `closest` climbs instead to the nearest ancestor
// with that CSS position.
const FIND = `(text, up, closest) => {
  let el = null;
  for (const t of [].concat(text)) {
    el = [...document.querySelectorAll('body *')].find((e) => [...e.childNodes].some((n) => n.nodeType === 3 && n.textContent.trim().startsWith(t)));
    if (el) break;
  }
  if (closest) while (el && getComputedStyle(el).position !== closest) el = el.parentElement;
  else for (let i = 0; el && i < up; i++) el = el.parentElement;
  return el;
}`;

async function captureScreen(s) {
  // The viewport is as tall as what the phone shows plus the app's tab bar, so the tab bar falls
  // just below the bottom edge of the image and floating buttons stay in view.
  const { p, ctx } = await appPage(s.route, 900, s.live);
  const navH = await p.evaluate(() => Math.ceil(document.querySelector('nav.fixed')?.getBoundingClientRect().height ?? 0));
  await p.setViewport({ width: 393, height: s.whole ? VISIBLE_PT - WHOLE_MARGIN_PT : VISIBLE_PT + navH + 2, deviceScaleFactor: DPR, isMobile: true, hasTouch: true });
  await sleep(500);
  for (const step of s.steps ?? []) {
    if (step.wait) {
      await p.waitForFunction((t) => document.body.innerText.includes(t), { timeout: 20000 }, step.wait);
      await sleep(400);
    }
    if (step.click) {
      await p.evaluate((label) => [...document.querySelectorAll('button')].find((x) => x.textContent.trim() === label)?.click(), step.click);
      await sleep(900);
    }
    if (step.pause) await sleep(step.pause);
    // freeze = ms: rewinds the celebration's CSS keyframes (pc-*) to that moment and holds them there
    if (step.freeze) {
      await p.evaluate((ms) => document.getAnimations().forEach((a) => {
        if (String(a.animationName ?? '').startsWith('pc-')) { a.pause(); a.currentTime = ms; }
      }), step.freeze);
      await sleep(200);
    }
    if (step.top) {
      // room to scroll that far even when the page is short
      await p.evaluate(`document.body.style.paddingBottom = '700px'; (${FIND})(${JSON.stringify(step.top.text)}, ${step.top.up})?.scrollIntoView({ block: 'start' }); window.scrollBy(0, -${step.top.gap ?? 14});`);
      await sleep(600);
    }
  }
  // The app's own error screen must never end up in a store image.
  if (await p.evaluate(() => /something went wrong/i.test(document.body.innerText))) throw new Error(`${s.name}: the app shows its error screen`);
  if (!s.lift) {
    await p.evaluate(() => document.activeElement?.blur()); // no keyboard focus ring on the button
    await sleep(200);
    // The confetti keeps falling: of five frames, the one where it is best spread over the screen
    // and least on top of the words is kept (cells of a 4 x 6 grid holding a piece, minus the
    // pieces that sit on a line of text).
    let best = null;
    for (let f = 0; f < 5; f++) {
      const score = await p.evaluate(() => {
        const dialog = document.querySelector('[role=dialog]');
        if (!dialog) return 0;
        const lines = [...dialog.querySelectorAll('h1, h2, h3, p')].filter((e) => e.innerText.trim() && !e.closest('[aria-hidden=true]')).map((e) => {
          const range = document.createRange();
          range.selectNodeContents(e);
          return range.getBoundingClientRect();
        });
        const cells = new Set();
        let onText = 0;
        for (const e of dialog.querySelectorAll('[aria-hidden=true] *')) {
          const r = e.getBoundingClientRect();
          const x = r.left + r.width / 2, y = r.top + r.height / 2;
          if (r.width === 0 || r.width > 60 || x < 0 || y < 0 || x >= innerWidth || y >= innerHeight || Number(getComputedStyle(e).opacity) < 0.5) continue;
          cells.add(`${Math.floor((x / innerWidth) * 4)}-${Math.floor((y / innerHeight) * 6)}`);
          if (lines.some((l) => x > l.left - 4 && x < l.right + 4 && y > l.top - 4 && y < l.bottom + 4)) onText++;
        }
        return cells.size - onText * 1.5;
      });
      const shot = b64(await p.screenshot());
      if (!best || score > best.score) best = { score, shot };
      await sleep(700);
    }
    await ctx.close();
    return { shot: best.shot };
  }
  const handle = (await p.evaluateHandle(`(${FIND})(${JSON.stringify(s.lift.text)}, ${s.lift.up ?? 0}, ${JSON.stringify(s.lift.closest ?? null)})`)).asElement();
  if (!handle) throw new Error(`${s.name}: nothing to lift ("${s.lift.text}")`);
  // Make room around the element for its magnified version, so the lifted card never slices the
  // text of its neighbours. An overlay floats over the screen: nothing to push apart.
  let box = await handle.evaluate((n, K, LIFT_W, pad, overlay, clearFloat) => {
    const rect = () => { const r = n.getBoundingClientRect(); return { x: r.x, y: r.y, w: r.width, h: r.height }; };
    if (overlay) return rect();
    const r0 = n.getBoundingClientRect();
    const g = (LIFT_W - pad.x * 2) / (r0.width * K);
    const extra = ((r0.height * K * g + pad.y * 2) / K - r0.height) / 2 + 5;
    const spacers = ['beforebegin', 'afterend'].map((where) => {
      const spacer = document.createElement(n.tagName === 'LI' ? 'li' : 'div');
      spacer.style.cssText = `height:${extra}px;margin:0!important;padding:0;border:0;list-style:none`;
      n.insertAdjacentElement(where, spacer);
      return spacer;
    });
    let lower = 0;
    if (clearFloat) {
      // The app's floating button must not sit on a line of text. Two small moves are tried, the
      // smallest that works wins: a little more air around the lifted card (the rows under it go
      // down), and a slightly taller screen (the button goes down, it hangs from the bottom).
      const textRects = (root, skip) => {
        const out = [];
        const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT);
        for (let t = walker.nextNode(); t; t = walker.nextNode()) {
          if (!t.textContent.trim() || skip.some((e) => e.contains(t))) continue;
          const range = document.createRange();
          range.selectNodeContents(t);
          for (const r of range.getClientRects()) if (r.width > 0) out.push(r);
        }
        return out;
      };
      const floats = [...document.querySelectorAll('body *')].filter((e) => getComputedStyle(e).position === 'fixed' && e.tagName !== 'NAV' && e.innerText?.trim());
      const pills = floats.map((f) => (f.tagName === 'BUTTON' ? f : f.querySelector('button') ?? f).getBoundingClientRect());
      const hit = (down) => {
        const texts = textRects(document.body, floats);
        return pills.some((b) => texts.some((r) => r.left < b.right + 2 && r.right > b.left - 2 && r.top < b.bottom + down + 3 && r.bottom > b.top + down - 3));
      };
      let best = null;
      for (let more = 0; more <= 14; more++) {
        for (const sp of spacers) sp.style.height = `${extra + more}px`;
        for (let down = 0; down <= 16; down += 2) {
          if (!hit(down) && (!best || more * 2 + down < best.more * 2 + best.down)) best = { more, down };
        }
      }
      for (const sp of spacers) sp.style.height = `${extra + (best?.more ?? 0)}px`;
      lower = best?.down ?? 0;
    }
    return { ...rect(), lower };
  }, K, LIFT_W, liftPad(s), !!(s.lift.overlay || s.lift.inPlace), !!s.clearFloat);
  if (box.lower) {
    await p.setViewport({ width: 393, height: VISIBLE_PT + navH + 2 + box.lower, deviceScaleFactor: DPR, isMobile: true, hasTouch: true });
    await sleep(300);
    box = await handle.evaluate((n) => { const r = n.getBoundingClientRect(); return { x: r.x, y: r.y, w: r.width, h: r.height }; });
  }
  await sleep(200);
  // 1. the screen, with a hole where the lifted element was
  await handle.evaluate((n, bare) => {
    n.style.visibility = 'hidden';
    // a bare list row: no divider line left above or below the lifted card
    if (bare) {
      n.style.borderColor = 'transparent';
      const after = n.nextElementSibling?.nextElementSibling; // the row after the spacer
      if (after) after.style.borderColor = 'transparent';
    }
  }, !!s.lift.card);
  const shot = b64(await p.screenshot());
  // 2. the element alone on a transparent ground: no page colour in its rounded corners, nothing
  //    of the screen behind it
  await handle.evaluate((n) => {
    document.body.style.visibility = 'hidden';
    n.style.visibility = 'visible';
    n.style.boxShadow = 'none';
    // a tinted, see-through block keeps the colour it has on the white screen
    const m = getComputedStyle(n).backgroundColor.match(/rgba\((\d+), (\d+), (\d+), ([\d.]+)\)/);
    if (m && Number(m[4]) > 0 && Number(m[4]) < 1) n.style.backgroundColor = `rgb(${[1, 2, 3].map((k) => Math.round(Number(m[k]) * m[4] + 255 * (1 - m[4]))).join(', ')})`;
    for (let a = n.parentElement; a; a = a.parentElement) a.style.setProperty('background', 'transparent', 'important');
    if (getComputedStyle(n).backgroundColor === 'rgba(0, 0, 0, 0)') n.style.borderColor = 'transparent';
  });
  await sleep(150);
  const img = b64(await handle.screenshot({ omitBackground: true }));
  await ctx.close();
  return { shot, box, img };
}

// Example studio pages from the template gallery.
async function captureCollage(names) {
  const { p, ctx } = await appPage('/studio/design', 1000);
  const count = await p.$$eval('[role=option]', (els) => els.length);
  const found = {};
  for (let i = 0; i < count; i++) {
    // a page only renders once its card has been brought into view
    await (await p.$$('[role=option]'))[i].click();
    await sleep(900);
    const label = await p.$$eval('[role=option]', (els, n) => els[n].innerText, i);
    const name = names.find((n) => label.trim().startsWith(n));
    if (!name) continue;
    const shape = await p.evaluate((n) => {
      const el = document.querySelectorAll('[role=option]')[n];
      el.style.transform = 'none'; el.style.opacity = '1'; el.style.boxShadow = 'none'; el.style.transition = 'none';
      // keep only the page itself: hide the "your template" badge and similar overlays
      [...el.children].slice(1).forEach((x) => { x.style.display = 'none'; });
      const box = el.getBoundingClientRect();
      return { radius: parseFloat(getComputedStyle(el).borderTopLeftRadius) / box.width, ratio: box.height / box.width };
    }, i);
    await sleep(300);
    found[name] = { img: b64(await (await p.$$('[role=option]'))[i].screenshot()), ...shape };
  }
  await ctx.close();
  const missing = names.filter((n) => !found[n]);
  if (missing.length) throw new Error(`Template gallery: no example named ${missing.join(', ')}`);
  return names.map((n) => found[n]);
}

// The opener: one page of the template gallery, re-laid out at phone width, plus its featured
// service card (the block around its Book button).
async function captureHero(h) {
  const { p, ctx } = await appPage('/studio/design', 1000);
  // a page only renders once its card has been brought into view: open them in turn until found
  const count = await p.$$eval('[role=option]', (els) => els.length);
  let i = -1;
  for (let k = 0; k < count && i < 0; k++) {
    await (await p.$$('[role=option]'))[k].click();
    await sleep(900);
    const label = await p.$$eval('[role=option]', (els, n) => els[n].innerText.trim(), k);
    if (label.startsWith(h.page)) i = k;
  }
  if (i < 0) throw new Error(`Template gallery: no example named ${h.page}`);
  await p.evaluate((n, height) => {
    const el = document.querySelectorAll('[role=option]')[n];
    [...el.children].slice(1).forEach((x) => { x.style.display = 'none'; });
    Object.assign(el.style, { transform: 'none', opacity: '1', boxShadow: 'none', transition: 'none', borderRadius: '0', width: '393px', height: `${height}px`, position: 'fixed', left: '0', top: '0', zIndex: '9999' });
    // the gallery shows each page at phone size, scaled down: undo the scale, full phone width
    Object.assign(el.children[0].style, { transform: 'none', width: '393px', height: `${height}px` });
  }, i, h.height ?? VISIBLE_PT);
  await sleep(700);
  const pageImg = b64(await (await p.$$('[role=option]'))[i].screenshot());
  const box = await p.evaluate((n, label) => {
    const el = document.querySelectorAll('[role=option]')[n];
    const btn = [...el.querySelectorAll('*')].find((e) => e.textContent.trim().startsWith(label) && e.children.length <= 1);
    const card = btn?.parentElement;
    if (!card) return null;
    card.setAttribute('data-hero-lift', '1');
    const r = card.getBoundingClientRect(), er = el.getBoundingClientRect();
    return { x: r.x - er.x, y: r.y - er.y, w: r.width, h: r.height };
  }, i, h.lift);
  if (!box && !h.liftOptional) throw new Error(`${h.page}: no "${h.lift}" button to lift`);
  const liftImg = box ? b64(await (await p.$('[data-hero-lift]')).screenshot()) : null;
  await ctx.close();
  return { pageImg, liftImg, box };
}

// ---------- compose ----------
const FONTS = '<link href="https://fonts.googleapis.com/css2?family=Plus+Jakarta+Sans:wght@800&family=Inter:wght@600&display=swap" rel="stylesheet">';

const STATUS = `<div class="time">9:41</div><div class="island"></div>
<svg class="sys" viewBox="0 0 150 34" fill="#111114"><rect x="0" y="21" width="6.500" height="11" rx="2"/><rect x="10" y="15" width="6.500" height="17" rx="2"/><rect x="20" y="9" width="6.500" height="23" rx="2"/><rect x="30" y="3" width="6.500" height="29" rx="2"/>
<g fill="none" stroke="#111114" stroke-width="4.200" stroke-linecap="round"><path d="M52 13.500a22 22 0 0 1 31 0"/><path d="M58 20a13.500 13.500 0 0 1 19 0"/></g><circle cx="67.500" cy="27" r="3.600"/>
<rect x="97" y="5" width="45" height="24" rx="7.500" fill="none" stroke="#111114" stroke-width="2.200" opacity=".4"/><rect x="100.500" y="8.500" width="38" height="17" rx="4.500"/><rect x="144.500" y="12" width="3.500" height="10" rx="1.700" opacity=".4"/></svg>`;

const R_OUT = 152; // outer corner radius of the phone

const page = (theme, title, size, screenBg, body, over) => `<!doctype html><html><head><meta charset="utf-8">${FONTS}
<style>
  * { margin: 0; box-sizing: border-box; }
  body { position: relative; width: ${W}px; height: ${H}px; overflow: hidden; background: ${theme.bg}; }
  h1 { position: absolute; left: 0; right: 0; top: ${Math.round(H * 0.06)}px; height: ${Math.round(H * 0.11)}px;
       display: flex; flex-direction: column; justify-content: center; text-align: center; white-space: nowrap;
       font: 800 ${size}px/1.16 'Plus Jakarta Sans', sans-serif; letter-spacing: -0.035em; color: ${theme.ink}; }
  .phone { position: absolute; left: ${PHONE_X}px; top: ${PHONE_Y}px; width: ${PHONE_W}px; height: 2500px;
           border-radius: ${R_OUT}px; padding: 2px;
           background: linear-gradient(105deg, #8E9099 0%, #55575F 14%, #3A3B42 50%, #55575F 86%, #9A9CA6 100%);
           box-shadow: 0 60px 120px rgba(${theme.shadow}, .22), 0 18px 40px rgba(${theme.shadow}, .12); }
  .body { height: 100%; border-radius: ${R_OUT - 2}px; padding: 4px; background: linear-gradient(180deg, #2C2D33, #1D1E23); }
  .bezel { height: 100%; border-radius: ${R_OUT - 6}px; padding: ${FRAME - 6}px; background: #050506; }
  .screen { position: relative; height: 100%; overflow: hidden; border-radius: ${R_OUT - FRAME}px; background: ${screenBg}; }
  .btn { position: absolute; width: 7px; background: linear-gradient(180deg, #4A4C54, #2A2B31); }
  .btn.l { left: -5px; border-radius: 4px 0 0 4px; } .btn.r { right: -5px; border-radius: 0 4px 4px 0; }
  .bar { position: relative; height: ${BAR}px; background: ${screenBg}; }
  .time { position: absolute; left: 0; width: ${(SCREEN_W - 350) / 2 + 26}px; top: 52px; text-align: center;
          font: 600 47px/1 -apple-system, 'SF Pro Text', Inter, sans-serif; letter-spacing: -0.01em; color: #111114; }
  .island { position: absolute; left: 50%; top: 31px; width: 350px; height: 102px; transform: translateX(-50%); border-radius: 51px; background: #050506; }
  .sys { position: absolute; right: 78px; top: 56px; width: 196px; }
  .shot { display: block; width: 100%; }
  .lift { position: absolute; filter: drop-shadow(0 44px 70px rgba(${theme.shadow}, .20)) drop-shadow(0 8px 18px rgba(${theme.shadow}, .08)); }
  .lift img { display: block; width: 100%; }
  .lift.card { background: #fff; filter: none; box-shadow: 0 44px 90px rgba(${theme.shadow}, .22), 0 8px 22px rgba(${theme.shadow}, .08); }
  .chip { position: absolute; display: flex; align-items: center; gap: 20px; padding: 30px 46px 30px 36px; border-radius: 999px; background: #fff;
          box-shadow: 0 30px 70px rgba(${theme.shadow}, .20), 0 6px 16px rgba(${theme.shadow}, .08); font: 600 50px/1 Inter, sans-serif; color: #1A1A1A; white-space: nowrap; }
  .chip svg { width: 58px; height: 58px; flex: none; }
  .grid { display: grid; }
  .grid img, .grid span { display: block; width: 100%; box-shadow: 0 14px 34px rgba(${theme.shadow}, .13); }
  .grid span { box-shadow: none; }
</style></head><body>
<h1><span>${title[0]}</span><span>${title[1]}</span></h1>
<div class="phone">
  <i class="btn l" style="top:330px;height:64px"></i><i class="btn l" style="top:452px;height:118px"></i><i class="btn l" style="top:600px;height:118px"></i>
  <i class="btn r" style="top:500px;height:190px"></i>
  <div class="body"><div class="bezel"><div class="screen">${body}</div></div></div>
</div>
${over}
</body></html>`;

// One font size for the whole family: the widest line of all titles takes 80% of the width.
async function titleSize() {
  const m = await browser.newPage();
  const lines = SLIDES.flatMap((s) => s.title);
  await m.setContent(`<!doctype html><html><head>${FONTS}</head><body>${lines
    .map((l) => `<span style="font:800 100px 'Plus Jakarta Sans';letter-spacing:-0.035em;white-space:nowrap;position:absolute">${l}</span>`)
    .join('')}</body></html>`, { waitUntil: 'networkidle0' });
  await m.evaluate(() => document.fonts.ready);
  const ok = await m.evaluate(() => document.fonts.check("800 100px 'Plus Jakarta Sans'"));
  if (!ok) throw new Error('Plus Jakarta Sans did not load (Google Fonts unreachable?)');
  const widest = await m.evaluate(() => Math.max(...[...document.querySelectorAll('span')].map((e) => e.getBoundingClientRect().width)));
  await m.close();
  return Math.floor((TITLE_W / widest) * 100);
}

async function render(file, html) {
  const comp = await browser.newPage();
  await comp.setViewport({ width: W, height: H, deviceScaleFactor: 1 });
  await comp.setContent(html, { waitUntil: 'networkidle0' });
  await comp.evaluate(async () => {
    await document.fonts.ready;
    await Promise.all([...document.images].map((i) => i.decode().catch(() => {})));
    // the status bar takes the exact colour of the top of the screen
    const shot = document.querySelector('.shot');
    if (shot) {
      const c = document.createElement('canvas');
      c.width = c.height = 1;
      const g = c.getContext('2d');
      g.drawImage(shot, 12, 4, 1, 1, 0, 0, 1, 1);
      const [r, gr, b] = g.getImageData(0, 0, 1, 1).data;
      document.querySelector('.bar').style.background = document.querySelector('.screen').style.background = `rgb(${r}, ${gr}, ${b})`;
    }
  });
  await comp.screenshot({ path: file });
  await comp.close();
}

function composeScreen(c, s) {
  const body = `<div class="bar">${STATUS}</div><img class="shot" src="${c.shot}">`;
  if (!s.lift) return { screenBg: '#fff', body, over: '' };
  const pad = liftPad(s);
  const g = (LIFT_W - pad.x * 2) / (c.box.w * K);          // magnification of the lifted element
  const w = LIFT_W, h = c.box.h * K * g + pad.y * 2;
  const cy = SCREEN_Y + BAR + (c.box.y + c.box.h / 2) * K;  // same vertical position as in the screen
  // a sheet sits at the bottom of the real screen, which the image cuts off: it is shown whole,
  // just above the bottom edge
  const top = s.lift.overlay ? H - 110 - h : cy - h / 2;
  const style = `left:${(W - w) / 2}px;top:${top}px;width:${w}px;` + (s.lift.card ? `padding:${pad.y}px ${pad.x}px;border-radius:52px;` : '');
  return {
    screenBg: '#fff',
    body,
    over: `<div class="lift${s.lift.card ? ' card' : ''}" style="${style}"><img src="${c.img}"></div>`,
  };
}

// Slide 1: example studio pages in two columns inside the phone, and one of them lifted: bigger,
// over the phone's top right corner and right edge, to the right of the dynamic island.
function composeCollage(cards) {
  const [first, lifted, under, ...rest] = cards;
  const GAP = 48, COL = 384;
  const padX = (SCREEN_W - COL * 2 - GAP) / 2;
  const islandRight = SCREEN_X + (SCREEN_W + 350) / 2;
  const liftLeft = islandRight + 14, liftW = 1280 - liftLeft, liftTop = PHONE_Y - 12;
  const r = (card, w) => `border-radius:${Math.round(card.radius * w)}px`;
  const cell = (card) => `<img src="${card.img}" style="${r(card, COL)}">`;
  return {
    screenBg: '#F4F4F7',
    body: `<div class="bar">${STATUS}</div><div class="grid" style="grid-template-columns:${COL}px ${COL}px;gap:${GAP}px;padding:8px ${padX}px">${[first, under, ...rest].map(cell).join('')}</div>`,
    over: `<div class="lift" style="left:${liftLeft}px;top:${liftTop}px;width:${liftW}px"><img src="${lifted.img}" style="${r(lifted, liftW)}"></div>`,
  };
}

function composeHero(c, h) {
  const body = `<div class="bar">${STATUS}</div><img class="shot" src="${c.pageImg}">`;
  const g = LIFT_W / (c.box.w * K);                          // magnification of the service card
  const w = LIFT_W, hgt = c.box.h * K * g;
  const cy = SCREEN_Y + BAR + (c.box.y + c.box.h / 2) * K;
  const icon = '<svg viewBox="0 0 24 24" fill="none" stroke="#F52B8C" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="M10 13a5 5 0 0 0 7.5.5l3-3a5 5 0 0 0-7-7l-1.7 1.7"/><path d="M14 11a5 5 0 0 0-7.5-.5l-3 3a5 5 0 0 0 7 7l1.7-1.7"/></svg>';
  const chip = `<div class="chip" style="left:${PHONE_X - 34}px;top:${PHONE_Y - 66}px">${icon}<span>${h.link}</span></div>`;
  return {
    screenBg: '#fff',
    body,
    over: `<div class="lift card" style="left:${(W - w) / 2}px;top:${cy - hgt / 2}px;width:${w}px;padding:0;border-radius:44px;overflow:hidden"><img src="${c.liftImg}"></div>${chip}`,
  };
}

// ---------- opener variants (HERO_VARIANTS=fan,notify,duo,hero) ----------
// Each one keeps the opener's title and is written as 1-store-<variant>.png, to compare.

const LINK_ICON = '<svg viewBox="0 0 24 24" fill="none" stroke="#F52B8C" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="M10 13a5 5 0 0 0 7.5.5l3-3a5 5 0 0 0-7-7l-1.7 1.7"/><path d="M14 11a5 5 0 0 0-7.5-.5l-3 3a5 5 0 0 0 7 7l1.7-1.7"/></svg>';
const chipAt = (link, left, top) => `<div class="chip" style="left:${left}px;top:${top}px;z-index:5">${LINK_ICON}<span>${link}</span></div>`;
const NO_PHONE = '<style>.phone { display: none; }</style>';

// A. Three example pages fanned out, no phone frame: the middle one in front.
function composeFan(pages, h) {
  const frame = (img, w, left, top, rot, z) => `<div style="position:absolute;left:${left}px;top:${top}px;width:${w}px;height:${H}px;transform:rotate(${rot}deg);transform-origin:50% 0;z-index:${z};
    border-radius:${Math.round(w * 0.11)}px;overflow:hidden;background:#fff;border:10px solid #fff;box-shadow:0 50px 110px rgba(60,10,40,.22),0 10px 26px rgba(60,10,40,.10)"><img src="${img}" style="display:block;width:100%"></div>`;
  const mid = 760, side = 600;
  return {
    screenBg: '#fff', body: '',
    over: NO_PHONE
      + frame(pages[1], side, -70, 900, -10, 1)
      + frame(pages[2], side, W - side + 70, 900, 10, 1)
      + frame(pages[0], mid, (W - mid) / 2, 740, 0, 2)
      + chipAt(h.link, (W - 860) / 2, 650),
  };
}

// B. The page in the phone, and over it the push the pro gets when a client books and pays.
function composeNotify(c, h) {
  const n = `<div style="position:absolute;left:${(W - 1200) / 2}px;top:${PHONE_Y + 230}px;width:1200px;z-index:5;display:flex;gap:34px;align-items:center;
      padding:40px 46px;border-radius:64px;background:rgba(255,255,255,.96);box-shadow:0 44px 100px rgba(60,10,40,.24),0 8px 22px rgba(60,10,40,.10);font-family:Inter,sans-serif">
    <div style="flex:none;width:128px;height:128px;border-radius:30px;background:#F52B8C;color:#fff;display:flex;align-items:center;justify-content:center;font:800 80px/1 'Plus Jakarta Sans',sans-serif">N</div>
    <div style="flex:1;min-width:0">
      <div style="display:flex;justify-content:space-between;font:600 40px/1.2 Inter;color:#6B7280"><span style="color:#1A1A1A">Nelsy</span><span>now</span></div>
      <div style="margin-top:10px;font:700 52px/1.2 Inter;color:#1A1A1A">💰 You just earned $55.00</div>
      <div style="margin-top:8px;font:500 42px/1.25 Inter;color:#4B5563;white-space:nowrap;overflow:hidden;text-overflow:ellipsis">Jade M. · Signature set · Fri at 10:00 AM</div>
    </div></div>`;
  return {
    screenBg: '#fff',
    body: `<div class="bar">${STATUS}</div><img class="shot" src="${c.pageImg}">`,
    over: n + chipAt(h.link, PHONE_X - 34, PHONE_Y - 66),
  };
}

// C. Two pages side by side in the phone, big enough to read.
function composeDuo(pages, h) {
  const COLW = Math.round((SCREEN_W - 3 * 40) / 2);
  const cell = (img, dy) => `<img src="${img}" style="display:block;width:${COLW}px;margin-top:${dy}px;border-radius:44px;box-shadow:0 16px 40px rgba(60,10,40,.14)">`;
  return {
    screenBg: '#F4F4F7',
    body: `<div class="bar">${STATUS}</div><div style="display:flex;gap:40px;padding:10px 40px 0">${cell(pages[0], 0)}${cell(pages[1], 120)}</div>`,
    over: chipAt(h.link, PHONE_X - 34, PHONE_Y - 66),
  };
}

async function heroVariants(s, size) {
  const variants = (process.env.HERO_VARIANTS ?? '').split(',').filter(Boolean);
  const main = await retry('hero', () => captureHero(s.hero));
  // fan and duo show pages outside the phone or smaller: they need taller captures
  const TALL = 1150;
  const mainTall = (await retry('hero tall', () => captureHero({ ...s.hero, height: TALL }))).pageImg;
  const extra = [];
  for (const name of s.hero.others ?? []) extra.push((await retry(name, () => captureHero({ page: name, lift: 'Book now', liftOptional: true, height: TALL }))).pageImg);
  for (const v of variants) {
    const parts = v === 'fan' ? composeFan([mainTall, ...extra], s.hero)
      : v === 'notify' ? composeNotify(main, s.hero)
        : v === 'duo' ? composeDuo([mainTall, extra[0]], s.hero)
          : composeHero(main, s.hero);
    for (const [name, theme] of Object.entries(THEMES)) {
      await retry(v, () => render(`${out}/${name}/${s.name}-${v}.png`, page(theme, s.title, size, parts.screenBg, parts.body, parts.over)));
    }
    console.log(`${s.name}-${v} done`);
  }
}

// ---------- run ----------
const size = await retry('title', titleSize);
for (const name of Object.keys(THEMES)) mkdirSync(`${out}/${name}`, { recursive: true });
const only = (process.env.ONLY ?? '').split(',').filter(Boolean); // ONLY=2-bookings,5-payout redoes just those
for (const s of SLIDES) {
  if (only.length && !only.includes(s.name)) continue;
  if (s.hero && process.env.HERO_VARIANTS) { await heroVariants(s, size); continue; }
  const parts = await retry(s.name, async () => (s.hero ? composeHero(await captureHero(s.hero), s.hero) : s.collage ? composeCollage(await captureCollage(s.collage)) : composeScreen(await captureScreen(s), s)));
  for (const [name, theme] of Object.entries(THEMES)) {
    await retry(s.name, () => render(`${out}/${name}/${s.name}.png`, page(theme, s.title, size, parts.screenBg, parts.body, parts.over)));
  }
  console.log(`${s.name} done`);
}
await browser.close();
console.log(`Marketing screenshots written to ${out}/pink and ${out}/cool (title ${size}px)`);
