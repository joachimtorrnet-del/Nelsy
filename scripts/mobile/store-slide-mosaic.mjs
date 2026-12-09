// App Store opener, photo mosaic style: a title, real photos of beauty pros at work in staggered
// columns that run off both sides, and one short line at the bottom. No interface on this slide:
// the next slides show the app.
//
//   node scripts/mobile/store-slide-mosaic.mjs <outDir>
//
// Photos: Unsplash (free for commercial use), the same ones the website and the demo pages use.
// Output: <outDir>/mosaic-<variant>.png at 1290 x 2796.
import puppeteer from 'puppeteer';
import { mkdirSync, readFileSync } from 'fs';
import { resolve } from 'path';

const out = resolve(process.argv[2] ?? 'docs/mobile/store-marketing/v1.1/options-slide1');
mkdirSync(out, { recursive: true });
const W = 1290, H = 2796;
const u = (id, w = 700, h = 1000) => `https://images.unsplash.com/photo-${id}?auto=format&fit=crop&w=${w}&h=${h}&q=80`;
// photos the website already ships (public/mockup)
const local = (file) => `data:image/jpeg;base64,${readFileSync(resolve('public/mockup', file)).toString('base64')}`;

// Pros at work first (they carry the slide), close-ups of their work between them.
const P = {
  techStudio: u('1772442125263-c9dd28bbd938'),   // nail tech in her studio
  techSmile: u('1642449687759-afab6f0ebc1c'),    // nail tech showing her nail art
  salon: u('1666226398826-5b7ae0111e9a', 900, 1000), // pink nail salon, a client smiling
  minimal: u('1769687209448-025548dfca8b'),      // minimal nail art
  builder: u('1607779097040-26e80aa78e66'),      // builder gel
  nails1: local('nails-1.jpg'),
  nails2: local('nails-2.jpg'),
  nails3: local('nails-3.jpg'),
};

// Four columns, two of them cut by the edges; each column starts at its own height.
const COLW = 420, GAP = 30;
const columns = [
  { x: -250, y: 980, photos: [[P.nails1, 520], [P.nails2, 520]] },
  { x: -250 + COLW + GAP, y: 860, photos: [[P.techStudio, 560], [P.minimal, 520]] },
  { x: -250 + (COLW + GAP) * 2, y: 1000, photos: [[P.techSmile, 560], [P.salon, 500]] },
  { x: -250 + (COLW + GAP) * 3, y: 900, photos: [[P.builder, 520], [P.nails3, 520]] },
];

const VARIANTS = {
  audience: { title: ['Clients Book', 'From Your Bio'], line: ['Made for', 'nail techs & creators'] },
};

const html = (v) => `<!doctype html><html><head><meta charset="utf-8">
<link href="https://fonts.googleapis.com/css2?family=Plus+Jakarta+Sans:wght@700;800&display=swap" rel="stylesheet">
<style>
  * { margin: 0; box-sizing: border-box; }
  body { position: relative; width: ${W}px; height: ${H}px; overflow: hidden; background: #FBF6F8; font-family: 'Plus Jakarta Sans', sans-serif; color: #1A1A1A; }
  h1 { position: absolute; top: 300px; left: 0; right: 0; text-align: center; font-weight: 800; font-size: 136px; line-height: 1.12; letter-spacing: -0.035em; }
  .ph { position: absolute; width: ${COLW}px; border-radius: 44px; overflow: hidden; background: #eee; box-shadow: 0 24px 60px rgba(60, 10, 40, .10); }
  .ph img { display: block; width: 100%; height: 100%; object-fit: cover; }
  .line { position: absolute; bottom: 230px; left: 0; right: 0; text-align: center; font-weight: 700; font-size: 70px; line-height: 1.18; letter-spacing: -0.02em; }
  .line b { color: #F52B8C; font-weight: 800; }
</style></head><body>
<h1>${v.title[0]}<br>${v.title[1]}</h1>
${columns.map((c) => {
  let y = c.y;
  return c.photos.map(([src, h]) => { const el = `<div class="ph" style="left:${c.x}px;top:${y}px;height:${h}px"><img src="${src}"></div>`; y += h + GAP; return el; }).join('');
}).join('')}
<div class="line">${v.line[0] ? `${v.line[0]}<br>` : ''}<b>${v.line[1]}</b></div>
</body></html>`;

const browser = await puppeteer.launch({ headless: 'new' });
for (const [name, v] of Object.entries(VARIANTS)) {
  const p = await browser.newPage();
  await p.setViewport({ width: W, height: H, deviceScaleFactor: 1 });
  await p.setContent(html(v), { waitUntil: 'networkidle0', timeout: 60000 });
  await p.evaluate(async () => {
    await document.fonts.ready;
    await Promise.all([...document.images].map((i) => i.decode()));
  });
  const broken = await p.evaluate(() => [...document.images].filter((i) => !i.naturalWidth).map((i) => i.src));
  if (broken.length) throw new Error(`photos did not load: ${broken.join(', ')}`);
  await p.screenshot({ path: `${out}/E-mosaique-${name}.png` });
  await p.close();
  console.log(`${name} done`);
}
await browser.close();
