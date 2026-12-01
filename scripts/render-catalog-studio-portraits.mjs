import { chromium } from '@playwright/test';
import fs from 'node:fs';
import path from 'node:path';

const BASE_URL = process.env.ALPHA2_URL || 'http://127.0.0.1:5178';
const PUBLIC_OUT = path.resolve('public/images/catalog');
const DIST_OUT = path.resolve('dist/images/catalog');
fs.mkdirSync(PUBLIC_OUT, { recursive: true });
fs.mkdirSync(DIST_OUT, { recursive: true });

const PRODUCT_IDS = [
  'alpha-monolith-01',
  'alpha-studio-duo',
  'alpha-arc-atmos',
  'alpha-terra-sub',
  'alpha-nomad-pro',
  'alpha-pulse-mini',
  'alpha-titan-800',
  'alpha-iso-dock',
];

async function sleep(ms) {
  return new Promise((r) => setTimeout(r, ms));
}

async function waitForBoothReady(page, timeoutMs = 25000) {
  const start = Date.now();
  while (Date.now() - start < timeoutMs) {
    const ready = await page.evaluate(() => Boolean(window.__ALPHA2_BOOTH_READY__));
    if (ready) return;
    await sleep(90);
  }
  throw new Error('Timed out waiting for __ALPHA2_BOOTH_READY__');
}

async function main() {
  const browser = await chromium.launch({
    channel: 'chromium',
    headless: true,
    args: [
      '--use-gl=angle',
      '--use-angle=d3d11',
      '--enable-gpu',
      '--ignore-gpu-blocklist',
      '--disable-background-timer-throttling',
      '--disable-renderer-backgrounding',
      '--disable-backgrounding-occluded-windows',
    ],
  });

  const context = await browser.newContext({
    viewport: { width: 1280, height: 920 },
    deviceScaleFactor: 1,
  });
  const page = await context.newPage();
  await page.bringToFront();
  const cdp = await context.newCDPSession(page);

  for (const id of PRODUCT_IDS) {
    for (const angle of ['primary', 'alternate']) {
      await page.goto(`${BASE_URL}/?studioBooth=${id}&angle=${angle}`, {
        waitUntil: 'domcontentloaded',
      });
      await waitForBoothReady(page);
      await sleep(220);

      const { data } = await cdp.send('Page.captureScreenshot', {
        format: 'webp',
        quality: 90,
      });
      const buf = Buffer.from(data, 'base64');
      const fileName = `${id}-${angle}.webp`;
      fs.writeFileSync(path.join(PUBLIC_OUT, fileName), buf);
      fs.writeFileSync(path.join(DIST_OUT, fileName), buf);
      console.log(`Rendered ${fileName} (${Math.round(buf.length / 1024)} KB)`);
    }
  }

  await cdp.detach();
  await browser.close();
  console.log('ALL 16 STUDIO GLB PORTRAITS RENDERED SUCCESSFULLY.');
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
