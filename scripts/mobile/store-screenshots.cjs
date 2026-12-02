// App Store screenshots (iPhone 6.9", 1290 x 2796) from the app's demo mode, which shows an example
// studio with example data. Run the app dev server first:
//   npx vite --config vite.mobile.config.ts --port 5198 --strictPort
// then: node scripts/mobile/store-screenshots.cjs
// Output: docs/mobile/screenshots/*.png (overwrites the previous set).
const path = require('path');
const puppeteer = require('puppeteer');

const BASE = process.env.APP_URL || 'http://localhost:5198';
const OUT = path.resolve(__dirname, '../../docs/mobile/screenshots');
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
  const browser = await puppeteer.launch({ headless: 'new' });
  for (const [name, hash] of SHOTS) {
    const page = await browser.newPage();
    await page.setViewport({ width: 430, height: 932, deviceScaleFactor: 3, isMobile: true, hasTouch: true });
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
