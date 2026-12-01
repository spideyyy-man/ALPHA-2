import { chromium } from '@playwright/test';
import fs from 'node:fs';
import path from 'node:path';

const BASE_URL = process.env.ALPHA2_URL || 'http://127.0.0.1:5178';
const OUT_DIR = path.resolve('docs/alpha-2-reset/screenshots-v4');
fs.mkdirSync(OUT_DIR, { recursive: true });

async function sleep(ms) {
  return new Promise((r) => setTimeout(r, ms));
}

async function waitUntilCondition(page, predicateStr, timeoutMs = 25000) {
  const start = Date.now();
  while (Date.now() - start < timeoutMs) {
    const done = await page.evaluate(predicateStr);
    if (done) return;
    await sleep(100);
  }
  throw new Error(`Timed out waiting for: ${predicateStr}`);
}

async function pumpFrames(page, durationMs) {
  await sleep(durationMs);
}

async function capturePng(page, filePath) {
  const cdp = await page.context().newCDPSession(page);
  const { data } = await cdp.send('Page.captureScreenshot', { format: 'png' });
  await cdp.detach();
  fs.writeFileSync(filePath, Buffer.from(data, 'base64'));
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

  page.on('console', (msg) => {
    if (msg.type() === 'error') consoleErrors.push(msg.text());
  });
  page.on('pageerror', (err) => {
    consoleErrors.push(err.message);
  });

  // =========================================================================
  // GATE A — STATIC INTERIOR DESIGN (Empty Residence & Complete w/ Products)
  // =========================================================================
  await page.goto(`${BASE_URL}/?quality=high&skipIntro=1&roomOnly=1`, { waitUntil: 'domcontentloaded' });
  await waitUntilCondition(page, 'Boolean(window.__ALPHA2_ROOM_READY__)');
  await pumpFrames(page, 600);
  await capturePng(page, path.join(OUT_DIR, 'v4-02-gateA-room-empty.png'));
  console.log('Captured v4-02-gateA-room-empty.png');

  await page.goto(`${BASE_URL}/?quality=high&skipIntro=1`, { waitUntil: 'domcontentloaded' });
  await waitUntilCondition(page, 'Boolean(window.__ALPHA2_ROOM_READY__)');
  await pumpFrames(page, 600);
  await capturePng(page, path.join(OUT_DIR, 'v4-03-gateA-room-complete.png'));
  console.log('Captured v4-03-gateA-room-complete.png');

  // =========================================================================
  // OPENING TYPOGRAPHY (Section 3 — Monumental Centered "HEAR THE UNSEEN." over Warm Cache)
  // =========================================================================
  await page.goto(`${BASE_URL}/?quality=high`, { waitUntil: 'domcontentloaded' });
  await page.waitForSelector('[data-testid="opening-sequence"]');
  await sleep(2150);
  await capturePng(page, path.join(OUT_DIR, 'v4-01-opening-monumental.png'));
  console.log('Captured v4-01-opening-monumental.png');

  // =========================================================================
  // GATE C — MANDATORY ROOM REASSEMBLY (0% Structural Shell -> 44% Parallel)
  // =========================================================================
  await page.goto(`${BASE_URL}/?quality=high&freezeAssembly=0.00`, { waitUntil: 'domcontentloaded' });
  await waitUntilCondition(page, 'Boolean(window.__ALPHA2_ROOM_READY__)');
  await pumpFrames(page, 600);
  await capturePng(page, path.join(OUT_DIR, 'v4-04-gateC-assembly-00-shell.png'));
  console.log('Captured v4-04-gateC-assembly-00-shell.png');

  await page.goto(`${BASE_URL}/?quality=high&freezeAssembly=0.44`, { waitUntil: 'domcontentloaded' });
  await waitUntilCondition(page, 'Boolean(window.__ALPHA2_ROOM_READY__)');
  await pumpFrames(page, 600);
  await capturePng(page, path.join(OUT_DIR, 'v4-05-gateC-assembly-44-parallel.png'));
  console.log('Captured v4-05-gateC-assembly-44-parallel.png');

  // =========================================================================
  // GATE B & GATE D — MONOLITH 01 PRODUCT QUALITY & COMPLETE JOURNEY
  // =========================================================================
  await page.goto(`${BASE_URL}/?quality=high&skipIntro=1`, { waitUntil: 'domcontentloaded' });
  await waitUntilCondition(page, 'Boolean(window.__ALPHA2_ROOM_READY__)');
  await pumpFrames(page, 450);

  // D.1 Camera approach to Monolith 01 on Pietra hearth
  await scrollToChapterU(page, 0, 0.16);
  await pumpFrames(page, 450);
  await capturePng(page, path.join(OUT_DIR, 'v4-06-gateD-monolith-approach.png'));
  console.log('Captured v4-06-gateD-monolith-approach.png');

  // D.2 Trigger time-driven departure & capture mid-360° rotation + editorial emerging from Left
  await scrollToChapterU(page, 0, 0.52);
  await pumpFrames(page, 680);
  await capturePng(page, path.join(OUT_DIR, 'v4-07-gateD-monolith-midspin.png'));
  console.log('Captured v4-07-gateD-monolith-midspin.png');

  // D.3 Brief automated detail zoom (Gate B Material Quality Study!)
  await waitUntilCondition(
    page,
    "window.__ALPHA2_PRODUCT_STAGE_PHASE__ === 'zooming' || window.__ALPHA2_PRODUCT_STAGE_PHASE__ === 'inspecting'",
    15000
  );
  await pumpFrames(page, 280);
  await capturePng(page, path.join(OUT_DIR, 'v4-08-gateB-gateD-monolith-zoom.png'));
  console.log('Captured v4-08-gateB-gateD-monolith-zoom.png');

  // D.4 Settled Monolith Left + Monumental Non-Boxy Editorial Right
  await waitUntilCondition(page, "window.__ALPHA2_PRODUCT_STAGE_PHASE__ === 'inspecting'", 15000);
  await pumpFrames(page, 350);
  await capturePng(page, path.join(OUT_DIR, 'v4-09-gateD-monolith-settled.png'));
  console.log('Captured v4-09-gateD-monolith-settled.png');

  // =========================================================================
  // GATE E — REMAINING 4 PRODUCTS (ALTERNATING RIGHT/LEFT) + CLOSING + MOBILE
  // =========================================================================
  const remaining = [
    [1, 'v4-10-gateE-arc-cinema-bar.png'],
    [2, 'v4-11-gateE-terra-sub.png'],
    [3, 'v4-12-gateE-nomad-pro.png'],
    [4, 'v4-13-gateE-iso-dock.png'],
  ];

  for (const [stopIdx, fileName] of remaining) {
    await scrollToChapterU(page, stopIdx, 0.52);
    await waitUntilCondition(page, "window.__ALPHA2_PRODUCT_STAGE_PHASE__ === 'inspecting'", 18000);
    await pumpFrames(page, 350);
    await capturePng(page, path.join(OUT_DIR, fileName));
    console.log(`Captured ${fileName}`);
  }

  // Closing Experience (Section 11)
  await page.evaluate(() => {
    const maxScroll = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
    window.scrollTo({ top: maxScroll * 0.985, behavior: 'auto' });
  });
  await waitUntilCondition(page, "window.__ALPHA2_PRODUCT_STAGE_PHASE__ === 'idle'", 10000);
  await pumpFrames(page, 650);
  await capturePng(page, path.join(OUT_DIR, 'v4-14-gateE-closing-experience.png'));
  console.log('Captured v4-14-gateE-closing-experience.png');

  // Mobile Portrait (390x844)
  const mobCtx = await browser.newContext({
    viewport: { width: 390, height: 844 },
    deviceScaleFactor: 2,
    isMobile: true,
    hasTouch: true,
  });
  const mobPage = await mobCtx.newPage();
  await mobPage.bringToFront();
  await mobPage.goto(`${BASE_URL}/?quality=medium&skipIntro=1&instantChoreo=1`, {
    waitUntil: 'domcontentloaded',
  });
  await waitUntilCondition(mobPage, 'Boolean(window.__ALPHA2_ROOM_READY__)');
  await scrollToChapterU(mobPage, 0, 0.52);
  await pumpFrames(mobPage, 450);
  await capturePng(mobPage, path.join(OUT_DIR, 'v4-15-gateE-mobile-monolith.png'));
  console.log('Captured v4-15-gateE-mobile-monolith.png');

  await browser.close();

  if (consoleErrors.length > 0) {
    console.error('CONSOLE ERRORS DETECTED:', consoleErrors);
    process.exit(1);
  }
  console.log('ALL V4 MASTER GATES (A-E) CAPTURED WITH ZERO CONSOLE ERRORS.');
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
