import { chromium } from '@playwright/test';
import fs from 'node:fs';
import path from 'node:path';

const BASE_URL = process.env.ALPHA2_URL || 'http://127.0.0.1:5178';
const OUT_DIR = path.resolve('docs/alpha-2-reset/screenshots-v5');
fs.mkdirSync(OUT_DIR, { recursive: true });

async function sleep(ms) {
  return new Promise((r) => setTimeout(r, ms));
}

async function waitUntil(page, fnStr, timeoutMs = 25000) {
  const start = Date.now();
  while (Date.now() - start < timeoutMs) {
    const ok = await page.evaluate(fnStr);
    if (ok) return;
    await sleep(90);
  }
  throw new Error(`Timeout waiting for: ${fnStr}`);
}

async function capturePng(page, fileName, fullPage = false) {
  const cdp = await page.context().newCDPSession(page);
  let clip;
  if (fullPage) {
    const metrics = await cdp.send('Page.getLayoutMetrics');
    const { width, height } = metrics.cssContentSize;
    clip = { x: 0, y: 0, width: Math.min(1440, width), height: Math.min(4200, height), scale: 1 };
  }
  const { data } = await cdp.send('Page.captureScreenshot', {
    format: 'png',
    ...(clip ? { clip, captureBeyondViewport: true } : {}),
  });
  await cdp.detach();
  fs.writeFileSync(path.join(OUT_DIR, fileName), Buffer.from(data, 'base64'));
  console.log(`Captured ${fileName}`);
}

async function scrollToChapterU(page, stopIndex, u) {
  const ratio = 0.06 + stopIndex * 0.172 + u * 0.172;
  await page.evaluate((r) => {
    const maxScroll = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
    window.scrollTo({ top: maxScroll * r, behavior: 'auto' });
  }, ratio);
  await sleep(240);
}

async function main() {
  const consoleErrors = [];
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
    viewport: { width: 1440, height: 900 },
    deviceScaleFactor: 1,
  });
  const page = await context.newPage();
  await page.bringToFront();

  page.on('console', (m) => {
    if (m.type() === 'error') consoleErrors.push(m.text());
  });
  page.on('pageerror', (e) => consoleErrors.push(e.message));

  // =========================================================================
  // 0. MULTI-ANGLE STATIC ROOM APPROVAL (Section 1.2)
  // =========================================================================
  await page.goto(`${BASE_URL}/?quality=high&skipIntro=1`, { waitUntil: 'domcontentloaded' });
  await waitUntil(page, 'Boolean(window.__ALPHA2_ROOM_READY__)');
  await sleep(600);
  await capturePng(page, 'demo-03-assembled-room-hero.png');

  await page.goto(`${BASE_URL}/?quality=high&skipIntro=1&camAngle=diagonal`, {
    waitUntil: 'domcontentloaded',
  });
  await waitUntil(page, 'Boolean(window.__ALPHA2_ROOM_READY__)');
  await sleep(500);
  await capturePng(page, 'demo-00b-room-static-diagonal.png');

  await page.goto(`${BASE_URL}/?quality=high&skipIntro=1&camAngle=lounge`, {
    waitUntil: 'domcontentloaded',
  });
  await waitUntil(page, 'Boolean(window.__ALPHA2_ROOM_READY__)');
  await sleep(500);
  await capturePng(page, 'demo-00c-room-static-lounge.png');

  // =========================================================================
  // 1 & 2. FOUR-STAGE NON-COMPETING OPENING & VISIBLE 10-STAGE ROOM ASSEMBLY
  // =========================================================================
  await page.goto(`${BASE_URL}/?quality=high`, { waitUntil: 'domcontentloaded' });
  await page.waitForSelector('[data-testid="opening-sequence"]');
  await sleep(2100);
  await capturePng(page, 'demo-01a-opening-stageA.png');

  // Wait for dedicated Stage B Typography Exit
  await waitUntil(page, "window.__ALPHA2_CINEMATIC_STATE__ === 'typography-exit'", 15000);
  await sleep(320);
  await capturePng(page, 'demo-01b-opening-stageB-exit.png');

  // Frozen 22% & 56% Room Construction checks (verifying unobstructed viewport & visible travel!)
  await page.goto(`${BASE_URL}/?quality=high&freezeAssembly=0.22`, { waitUntil: 'domcontentloaded' });
  await waitUntil(page, 'Boolean(window.__ALPHA2_ROOM_READY__)');
  await sleep(500);
  await capturePng(page, 'demo-02a-assembly-22pct.png');

  await page.goto(`${BASE_URL}/?quality=high&freezeAssembly=0.56`, { waitUntil: 'domcontentloaded' });
  await waitUntil(page, 'Boolean(window.__ALPHA2_ROOM_READY__)');
  await sleep(500);
  await capturePng(page, 'demo-02b-assembly-56pct.png');

  // =========================================================================
  // 4, 5 & 6. MONOLITH + REMAINING 4 PRODUCT JOURNEYS + HOMEPAGE CLOSING
  // =========================================================================
  await page.goto(`${BASE_URL}/?quality=high&skipIntro=1`, { waitUntil: 'domcontentloaded' });
  await waitUntil(page, 'Boolean(window.__ALPHA2_ROOM_READY__)');
  await sleep(450);

  await scrollToChapterU(page, 0, 0.52);
  await sleep(680);
  await capturePng(page, 'demo-04a-monolith-depart.png');

  await waitUntil(page, "window.__ALPHA2_PRODUCT_STAGE_PHASE__ === 'inspecting'", 15000);
  await sleep(320);
  await capturePng(page, 'demo-04b-monolith-settled.png');

  const stops = [
    [1, 'demo-05a-arc-bar.png'],
    [2, 'demo-05b-terra-sub.png'],
    [3, 'demo-05c-nomad-pro.png'],
    [4, 'demo-05d-iso-dock.png'],
  ];
  for (const [idx, fn] of stops) {
    await scrollToChapterU(page, idx, 0.52);
    await waitUntil(page, "window.__ALPHA2_PRODUCT_STAGE_PHASE__ === 'inspecting'", 18000);
    await sleep(320);
    await capturePng(page, fn);
  }

  await page.evaluate(() => {
    const maxScroll = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
    window.scrollTo({ top: maxScroll * 0.985, behavior: 'auto' });
  });
  await waitUntil(page, "window.__ALPHA2_PRODUCT_STAGE_PHASE__ === 'idle'", 10000);
  await sleep(600);
  await capturePng(page, 'demo-06-homepage-closing.png');

  // =========================================================================
  // 7, 8 & 9. PHASE 2 COLLECTIONS LANDING, 8-PRODUCT GRID, COMPARISON & PRODUCT ROUTE
  // =========================================================================
  await page.goto(`${BASE_URL}/collections`, { waitUntil: 'networkidle' });
  await sleep(500);
  await capturePng(page, 'demo-07-collections-landing.png');

  await page.evaluate(() => {
    const grid = document.getElementById('catalogue-grid');
    if (grid) grid.scrollIntoView({ behavior: 'auto' });
  });
  await sleep(550);
  await capturePng(page, 'demo-08-collections-catalogue-grid.png');

  // Select Monolith 01, Arc Cinema Bar & Iso-Dock to verify domain-smart comparison (transducer vs accessory!)
  await page.getByTestId('compare-toggle-alpha-monolith-01').click();
  await page.getByTestId('compare-toggle-alpha-arc-atmos').click();
  await page.getByTestId('compare-toggle-alpha-iso-dock').click();
  await page.getByTestId('open-comparison-btn').click();
  await page.waitForSelector('[data-testid="comparison-sheet"]');
  await sleep(450);
  await capturePng(page, 'demo-09a-collections-comparison.png');
  await page.getByTestId('close-comparison-btn').click();

  // Navigate to Reference Duo Product Destination Route (/products/alpha-studio-duo)
  await page.getByTestId('explore-product-alpha-studio-duo').click();
  await page.waitForSelector('[data-testid="product-destination-alpha-studio-duo"]');
  await sleep(1600);
  await capturePng(page, 'demo-09b-product-destination-route.png');

  // =========================================================================
  // 10. MOBILE COLLECTIONS EXPERIENCE (390x844)
  // =========================================================================
  const mobCtx = await browser.newContext({
    viewport: { width: 390, height: 844 },
    deviceScaleFactor: 2,
    isMobile: true,
    hasTouch: true,
  });
  const mobPage = await mobCtx.newPage();
  await mobPage.bringToFront();
  await mobPage.goto(`${BASE_URL}/collections`, { waitUntil: 'networkidle' });
  await mobPage.evaluate(() => window.scrollTo(0, 560));
  await sleep(550);
  await capturePng(mobPage, 'demo-10-collections-mobile.png');

  await browser.close();

  if (consoleErrors.length > 0) {
    console.error('CONSOLE ERRORS:', consoleErrors);
    process.exit(1);
  }
  console.log('ALL 10 REQUIRED DEMONSTRATIONS + MULTI-ANGLE ROOM APPROVAL CAPTURED CLEANLY.');
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
