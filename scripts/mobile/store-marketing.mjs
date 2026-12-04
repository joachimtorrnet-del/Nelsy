// App Store marketing screenshots. One system for the five slides: a calm vertical gradient, a big
// two-line title, a large thin-framed phone cut by the bottom edge, and ONE piece of the interface
// lifted out of the phone as a card wider than the phone. Screens come from the example studio
// (demo data, nothing real). Each screen is captured once, then composed in two colour variants.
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
const DPR = 4;                        // capture scale: the lifted card is never upscaled

const THEMES = {
  pink: { bg: 'linear-gradient(180deg, #FFFAFB 0%, #FFEDF3 34%, #FBD3E2 70%, #F7B5CF 100%)', ink: '#2D0A20', shadow: '74, 12, 48' },
  cool: { bg: 'linear-gradient(180deg, #F7FAFF 0%, #E9EEFF 34%, #D5D5FA 70%, #C3BDF3 100%)', ink: '#0F1440', shadow: '24, 22, 84' },
};

// lift: the element taken out of the phone. text = start of a text inside it, up = how many parents
// to climb from that text node, card = put it on a white card (for rows that have no background).
// click = a button to press first, top = the element scrolled to the top of the screen, noFloat = keep
// the app's floating button out of the picture when it would sit on a line of text.
const SLIDES = [
  { name: '1-store', collage: ['Inès Nails', 'Studio Nacre', 'Noir Nail Club', 'Glow Skin'], title: ['Your All-in-One', 'Nail Tech Store'] },
  { name: '2-bookings', route: '/bookings', title: ['Every Booking', 'in One Place'], click: 'List', lift: { text: 'Confirmed', up: 4 } },
  { name: '3-studio', route: '/studio', title: ['Keep Your Page', 'Up to Date'], noFloat: true, lift: { text: 'Minimal nail art', up: 2, card: true } },
  { name: '4-home', route: '/home', title: ['Watch Your', 'Bookings Grow'], lift: { text: 'Page visits', up: 2 } },
  { name: '5-analytics', route: '/analytics', title: ['Know What', 'Brings Clients'], top: { text: 'Money collected', up: 1 }, lift: { text: 'Where do my clients come from', up: 1 } },
];

const liftPad = (s) => (s.lift.card ? { x: 40, y: 24 } : { x: 0, y: 0 });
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
async function appPage(route, height) {
  const ctx = await browser.createBrowserContext();
  const p = await ctx.newPage();
  await p.setViewport({ width: 393, height, deviceScaleFactor: DPR, isMobile: true, hasTouch: true });
  const sep = route.includes('?') ? '&' : '?';
  // A slow image or a dev-server reload must not stop the run: wait for a quiet network when it
  // comes, otherwise for the app itself to be on screen.
  await p.goto(`${BASE}#${route}${sep}${Q}`, { waitUntil: 'networkidle0', timeout: 45000 }).catch(() => {});
  await p.waitForFunction(() => (document.querySelector('#root')?.innerText ?? '').trim().length > 20, { timeout: 30000 });
  await sleep(1500);
  return { p, ctx };
}

// Runs in the page: the element whose own text starts with `text`, climbed `up` parents.
const FIND = `(text, up) => {
  let el = [...document.querySelectorAll('body *')].find((e) => [...e.childNodes].some((n) => n.nodeType === 3 && n.textContent.trim().startsWith(text)));
  for (let i = 0; el && i < up; i++) el = el.parentElement;
  return el;
}`;

async function captureScreen(s) {
  // The viewport is as tall as what the phone shows plus the app's tab bar, so the tab bar falls
  // just below the bottom edge of the image and floating buttons stay in view.
  const { p, ctx } = await appPage(s.route, 900);
  const navH = await p.evaluate(() => Math.ceil(document.querySelector('nav.fixed')?.getBoundingClientRect().height ?? 0));
  await p.setViewport({ width: 393, height: VISIBLE_PT + navH + 2 + (s.noFloat ? 160 : 0), deviceScaleFactor: DPR, isMobile: true, hasTouch: true });
  await sleep(500);
  if (s.click) {
    await p.evaluate((label) => [...document.querySelectorAll('button')].find((x) => x.textContent.trim() === label)?.click(), s.click);
    await sleep(900);
  }
  if (s.top) {
    await p.evaluate(`(${FIND})(${JSON.stringify(s.top.text)}, ${s.top.up})?.scrollIntoView({ block: 'start' }); window.scrollBy(0, -14);`);
    await sleep(600);
  }
  const bar = await p.evaluate(() => {
    for (let e = document.elementFromPoint(6, 3); e; e = e.parentElement) {
      const c = getComputedStyle(e).backgroundColor;
      if (c && !/rgba\(.*, 0\)$/.test(c) && c !== 'transparent') return c;
    }
    return '#fff';
  });
  const handle = (await p.evaluateHandle(`(${FIND})(${JSON.stringify(s.lift.text)}, ${s.lift.up})`)).asElement();
  if (!handle) throw new Error(`${s.name}: nothing to lift ("${s.lift.text}")`);
  // Make room around the element for its magnified version, so the lifted card never slices the
  // text of its neighbours.
  const box = await handle.evaluate((n, K, LIFT_W, pad) => {
    const r0 = n.getBoundingClientRect();
    const g = (LIFT_W - pad.x * 2) / (r0.width * K);
    const extra = ((r0.height * K * g + pad.y * 2) / K - r0.height) / 2 + 5;
    for (const where of ['beforebegin', 'afterend']) {
      const spacer = document.createElement(n.tagName === 'LI' ? 'li' : 'div');
      spacer.style.cssText = `height:${extra}px;margin:0!important;padding:0;border:0;list-style:none`;
      n.insertAdjacentElement(where, spacer);
    }
    const r = n.getBoundingClientRect();
    return { x: r.x, y: r.y, w: r.width, h: r.height };
  }, K, LIFT_W, liftPad(s));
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
  // 2. the element alone on a transparent ground: no page colour in its rounded corners
  await handle.evaluate((n) => {
    n.style.visibility = '';
    for (let a = n.parentElement; a; a = a.parentElement) a.style.setProperty('background', 'transparent', 'important');
    for (const f of document.querySelectorAll('*')) if (getComputedStyle(f).position === 'fixed') f.style.visibility = 'hidden';
    if (getComputedStyle(n).backgroundColor === 'rgba(0, 0, 0, 0)') n.style.borderColor = 'transparent';
  });
  await sleep(150);
  const img = b64(await handle.screenshot({ omitBackground: true }));
  await ctx.close();
  return { shot, bar, box, img };
}

// Example studio pages from the template gallery.
async function captureCollage(names) {
  const { p, ctx } = await appPage('/studio/design', 1000);
  const count = await p.$$eval('button[role=option]', (els) => els.length);
  const found = {};
  for (let i = 0; i < count; i++) {
    // a page only renders once its card has been brought into view
    await (await p.$$('button[role=option]'))[i].click();
    await sleep(900);
    const label = await p.$$eval('button[role=option]', (els, n) => els[n].innerText, i);
    const name = names.find((n) => label.trim().startsWith(n));
    if (!name) continue;
    const radius = await p.evaluate((n) => {
      const el = document.querySelectorAll('button[role=option]')[n];
      el.style.transform = 'none'; el.style.opacity = '1'; el.style.boxShadow = 'none'; el.style.transition = 'none';
      // keep only the page itself: hide the "your template" badge and similar overlays
      [...el.children].slice(1).forEach((x) => { x.style.display = 'none'; });
      return parseFloat(getComputedStyle(el).borderTopLeftRadius) / el.getBoundingClientRect().width;
    }, i);
    await sleep(300);
    found[name] = { img: b64(await (await p.$$('button[role=option]'))[i].screenshot()), radius };
  }
  await ctx.close();
  const missing = names.filter((n) => !found[n]);
  if (missing.length) throw new Error(`Template gallery: no example named ${missing.join(', ')}`);
  return names.map((n) => found[n]);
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
  .grid { display: grid; grid-template-columns: 1fr 1fr; gap: 36px; padding: 8px 36px; }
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
  const pad = liftPad(s);
  const g = (LIFT_W - pad.x * 2) / (c.box.w * K);          // magnification of the lifted element
  const w = LIFT_W, h = c.box.h * K * g + pad.y * 2;
  const cy = SCREEN_Y + BAR + (c.box.y + c.box.h / 2) * K;  // same vertical position as in the screen
  const style = `left:${(W - w) / 2}px;top:${cy - h / 2}px;width:${w}px;` + (s.lift.card ? `padding:${pad.y}px ${pad.x}px;border-radius:52px;` : '');
  return {
    screenBg: c.bar,
    body: `<div class="bar">${STATUS}</div><img class="shot" src="${c.shot}">`,
    over: `<div class="lift${s.lift.card ? ' card' : ''}" style="${style}"><img src="${c.img}"></div>`,
  };
}

function composeCollage(cards) {
  const [a, lifted, c, d] = cards;
  const GAP = 36, RATIO = 469 / 244;
  const colW = (SCREEN_W - GAP * 3) / 2;
  const rowTop = SCREEN_Y + BAR + 8;
  // the lifted page: bigger, over the phone's right edge, starting level with the first row
  const liftW = 604, liftRight = 1252, liftTop = rowTop - 16;
  const liftBottom = liftTop + liftW * RATIO;
  // the page under it starts below it, so nothing is half hidden
  const drop = Math.max(0, liftBottom + GAP - (rowTop + colW * RATIO + GAP));
  const r = (card, w) => `border-radius:${Math.round(card.radius * w)}px`;
  return {
    screenBg: '#F4F4F7',
    body: `<div class="bar">${STATUS}</div><div class="grid"><img src="${a.img}" style="${r(a, colW)}"><span></span><img src="${c.img}" style="${r(c, colW)}"><img src="${d.img}" style="${r(d, colW)};margin-top:${drop}px"></div>`,
    over: `<div class="lift" style="left:${liftRight - liftW}px;top:${liftTop}px;width:${liftW}px"><img src="${lifted.img}" style="${r(lifted, liftW)}"></div>`,
  };
}

// ---------- run ----------
const size = await retry('title', titleSize);
for (const name of Object.keys(THEMES)) mkdirSync(`${out}/${name}`, { recursive: true });
for (const s of SLIDES) {
  const parts = await retry(s.name, async () => (s.collage ? composeCollage(await captureCollage(s.collage)) : composeScreen(await captureScreen(s), s)));
  for (const [name, theme] of Object.entries(THEMES)) {
    await retry(s.name, () => render(`${out}/${name}/${s.name}.png`, page(theme, s.title, size, parts.screenBg, parts.body, parts.over)));
  }
  console.log(`${s.name} done`);
}
await browser.close();
console.log(`Marketing screenshots written to ${out}/pink and ${out}/cool (title ${size}px)`);
