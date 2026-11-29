import { chromium } from '@playwright/test';
import fs from 'node:fs';
import path from 'node:path';

const BASE_URL = process.env.ALPHA2_URL || 'http://127.0.0.1:5178';
const OUT_DIR = path.resolve('docs/alpha-2-reset/screenshots-v3');
fs.mkdirSync(OUT_DIR, { recursive: true });

async function sleep(ms) {
  return new Promise((r) => setTimeout(r, ms));
}

async function pumpFrames(page, durationMs, stepMs = 120) {
  const steps = Math.max(1, Math.ceil(durationMs / stepMs));
  for (let i = 0; i < steps; i++) {
    await sleep(stepMs);
    await page.screenshot({ clip: { x: 0, y: 0, width: 2, height: 2 } });
  }
}

async function scrollToChapterU(page, stopIndex, u) {
  const ratio = 0.06 + stopIndex * 0.172 + u * 0.172;
  await page.evaluate((r) => {
    const maxScroll = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
    window.scrollTo({ top: maxScroll * r, behavior: 'auto' });
  }, ratio);
  await pumpFrames(page, 240, 120);
}

async function main() {
  const consoleErrors = [];
  const browser = await chromium.launch({
    headless: false,
    args: ['--enable-gpu', '--ignore-gpu-blocklist'],
  });

  const context = await browser.newContext({
    viewport: { width: 1440, height: 900 },
    deviceScaleFactor: 1,
  });
  const page = await context.newPage();
  await page.bringToFront();

  page.on('console', (msg) => {
    if (msg.type() === 'error') consoleErrors.push(msg.text());
  });
  page.on('pageerror', (err) => {
    consoleErrors.push(err.message);
  });

  // =========================================================================
  // GATE 3A — OPENING SEQUENCE ("HEAR THE UNSEEN.")
  // =========================================================================
  await page.goto(`${BASE_URL}/?quality=high`, { waitUntil: 'domcontentloaded' });
  await page.waitForSelector('[data-testid="opening-sequence"]');

  // Mid-typewriter (~900ms real wall-clock)
  await sleep(900);
  await page.screenshot({ path: path.join(OUT_DIR, 'v3-01-opening-mid-typewriter.png') });
  console.log('Captured v3-01-opening-mid-typewriter.png');

  // Complete hold (~2250ms real wall-clock)
  await sleep(1300);
  await page.screenshot({ path: path.join(OUT_DIR, 'v3-02-opening-complete-hold.png') });
  console.log('Captured v3-02-opening-complete-hold.png');

  // =========================================================================
  // GATE 3B — VISIBLE PARALLEL ROOM & PRODUCT ASSEMBLY
  // =========================================================================
  await page.goto(`${BASE_URL}/?quality=high&freezeAssembly=0.25`, { waitUntil: 'domcontentloaded' });
  await page.waitForFunction(() => Boolean(window.__ALPHA2_ROOM_READY__), null, { timeout: 20000 });
  await pumpFrames(page, 800, 160);
  await page.screenshot({ path: path.join(OUT_DIR, 'v3-03-assembly-early-25pct.png') });
  console.log('Captured v3-03-assembly-early-25pct.png');

  await page.goto(`${BASE_URL}/?quality=high&freezeAssembly=0.55`, { waitUntil: 'domcontentloaded' });
  await page.waitForFunction(() => Boolean(window.__ALPHA2_ROOM_READY__), null, { timeout: 20000 });
  await pumpFrames(page, 800, 160);
  await page.screenshot({ path: path.join(OUT_DIR, 'v3-04-assembly-mid-55pct.png') });
  console.log('Captured v3-04-assembly-mid-55pct.png');

  await page.goto(`${BASE_URL}/?quality=high&skipIntro=1`, { waitUntil: 'domcontentloaded' });
  await page.waitForFunction(() => Boolean(window.__ALPHA2_ROOM_READY__), null, { timeout: 20000 });
  await pumpFrames(page, 900, 150);
  await page.screenshot({ path: path.join(OUT_DIR, 'v3-05-room-complete.png') });
  console.log('Captured v3-05-room-complete.png');

  // =========================================================================
  // GATE 4 — MONOLITH 01 COMPLETE TIME-DRIVEN CHOREOGRAPHY
  // =========================================================================
  // 4.1 Camera approach (u = 0.16, before time-driven launch at u = 0.20)
  await scrollToChapterU(page, 0, 0.16);
  await pumpFrames(page, 500, 120);
  await page.screenshot({ path: path.join(OUT_DIR, 'v3-06-monolith-approach.png') });
  console.log('Captured v3-06-monolith-approach.png');

  // 4.2 Trigger time-driven departure & capture mid-spin + cross-stage editorial entrance (~1.05s into 2.35s launch)
  await scrollToChapterU(page, 0, 0.50);
  await pumpFrames(page, 850, 110);
  await page.screenshot({ path: path.join(OUT_DIR, 'v3-07-monolith-depart-midspin.png') });
  console.log('Captured v3-07-monolith-depart-midspin.png');

  // 4.3 Capture brief automated detail zoom (~2.75s into timeline)
  await pumpFrames(page, 1750, 120);
  await page.screenshot({ path: path.join(OUT_DIR, 'v3-08-monolith-detail-zoom.png') });
  console.log('Captured v3-08-monolith-detail-zoom.png');

  // 4.4 Wait for full inspection settle (Product Left + Editorial Right)
  await page.waitForFunction(() => window.__ALPHA2_PRODUCT_STAGE_PHASE__ === 'inspecting', null, {
    timeout: 10000,
  });
  await pumpFrames(page, 400, 130);
  await page.screenshot({ path: path.join(OUT_DIR, 'v3-09-monolith-settled-left-right.png') });
  console.log('Captured v3-09-monolith-settled-left-right.png');

  // =========================================================================
  // GATE 5 — REMAINING 4 PRODUCTS (ALTERNATING RIGHT/LEFT CHOREOGRAPHY)
  // =========================================================================
  const remaining = [
    [1, 'v3-10-arc-settled-right-left.png'],
    [2, 'v3-11-terra-settled-left-right.png'],
    [3, 'v3-12-nomad-settled-right-left.png'],
    [4, 'v3-13-isodock-settled-left-right.png'],
  ];

  for (const [stopIdx, fileName] of remaining) {
    await scrollToChapterU(page, stopIdx, 0.52);
    await page.waitForFunction(
      () => window.__ALPHA2_PRODUCT_STAGE_PHASE__ === 'inspecting',
      null,
      { timeout: 12000 }
    );
    await pumpFrames(page, 450, 150);
    await page.screenshot({ path: path.join(OUT_DIR, fileName) });
    console.log(`Captured ${fileName}`);
  }

  // Closing Finale
  await page.evaluate(() => {
    const maxScroll = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
    window.scrollTo({ top: maxScroll * 0.985, behavior: 'auto' });
  });
  await pumpFrames(page, 950, 150);
  await page.screenshot({ path: path.join(OUT_DIR, 'v3-14-closing-finale.png') });
  console.log('Captured v3-14-closing-finale.png');

  // Mobile Portrait (390x844)
  const mobCtx = await browser.newContext({
    viewport: { width: 390, height: 844 },
    deviceScaleFactor: 2,
    isMobile: true,
    hasTouch: true,
  });
  const mobPage = await mobCtx.newPage();
  await mobPage.bringToFront();
  await mobPage.goto(`${BASE_URL}/?quality=medium&skipIntro=1`, { waitUntil: 'domcontentloaded' });
  await mobPage.waitForFunction(() => Boolean(window.__ALPHA2_ROOM_READY__), null, { timeout: 20000 });
  await scrollToChapterU(mobPage, 0, 0.52);
  await mobPage.waitForFunction(
    () => window.__ALPHA2_PRODUCT_STAGE_PHASE__ === 'inspecting',
    null,
    { timeout: 12000 }
  );
  await pumpFrames(mobPage, 450, 150);
  await mobPage.screenshot({ path: path.join(OUT_DIR, 'v3-15-mobile-monolith.png') });
  console.log('Captured v3-15-mobile-monolith.png');

  await browser.close();

  if (consoleErrors.length > 0) {
    console.error('CONSOLE ERRORS DETECTED:', consoleErrors);
    process.exit(1);
  }
  console.log('ALL V3 GATES CAPTURED WITH ZERO CONSOLE ERRORS.');
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
