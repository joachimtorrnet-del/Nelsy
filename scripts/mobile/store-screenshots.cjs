// App Store screenshots from the app's demo mode, which shows an example
// studio with example data. Run the app dev server first:
//   npx vite --config vite.mobile.config.ts --port 5198 --strictPort
// then: node scripts/mobile/store-screenshots.cjs
// Output: docs/mobile/screenshots/*.png (overwrites the previous set).
// Size: SHOT_SIZE=6.3 gives 1206 x 2622 (the size App Store Connect asks for since late 2026),
// default 6.9 gives 1290 x 2796. The 6.3 set goes to docs/mobile/screenshots/6.3/.
const path = require('path');
const puppeteer = require('puppeteer');

const BASE = process.env.APP_URL || 'http://localhost:5198';
const SIZE = process.env.SHOT_SIZE === '6.3' ? '6.3' : '6.9';
const VIEWPORT = SIZE === '6.3' ? { width: 402, height: 874 } : { width: 430, height: 932 };
const OUT = path.resolve(__dirname, SIZE === '6.3' ? '../../docs/mobile/screenshots/6.3' : '../../docs/mobile/screenshots');
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

const SHOTS = [
  ['1-home', '#/home'],
  ['2-calendar', '#/bookings'],
  ['3-studio', '#/studio'],
  ['4-design', '#/studio?tab=design'],
  ['5-preview', '#/studio?tab=preview'],
  ['6-analytics', '#/analytics'],
];

(async () => {
  require('fs').mkdirSync(OUT, { recursive: true });
  const browser = await puppeteer.launch({ headless: 'new' });
  for (const [name, hash] of SHOTS) {
    const page = await browser.newPage();
    await page.setViewport({ ...VIEWPORT, deviceScaleFactor: 3, isMobile: true, hasTouch: true });
    // Example data without the "Demo mode" strip: the listing says the screens show an example studio.
    await page.evaluateOnNewDocument(() => { try { sessionStorage.setItem('nelsy-app-demo-clean', '1'); } catch { /* ignore */ } });
    await page.goto(`${BASE}/?demo=1&plan=creator${hash}`, { waitUntil: 'networkidle2' });
    await sleep(2200);
    await page.screenshot({ path: path.join(OUT, `${name}.png`) });
    console.log('saved', name);
    await page.close();
  }
  await browser.close();
})();
