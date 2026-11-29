import { chromium } from '@playwright/test';
import fs from 'node:fs';
import path from 'node:path';

const BASE_URL = process.env.ALPHA2_URL || 'http://127.0.0.1:5178';
const OUT_DIR = path.resolve('docs/alpha-2-reset/screenshots-v2');
fs.mkdirSync(OUT_DIR, { recursive: true });

async function sleep(ms) {
  return new Promise((r) => setTimeout(r, ms));
}

async function pumpCompositor(page) {
  await sleep(160);
  await page.screenshot({ clip: { x: 0, y: 0, width: 2, height: 2 } });
  await sleep(80);
}

async function scrollToRatioAndSettle(page, ratio) {
  await page.evaluate((r) => {
    const maxScroll = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
    window.scrollTo({ top: maxScroll * r, behavior: 'auto' });
  }, ratio);
  await pumpCompositor(page);
}

async function scrollToChapterLocalU(page, stopIndex, localU) {
  const ratio = 0.055 + stopIndex * 0.175 + localU * 0.175;
  await scrollToRatioAndSettle(page, ratio);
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

  console.log(`Opening ${BASE_URL}/?quality=high ...`);
  await page.goto(`${BASE_URL}/?quality=high`, { waitUntil: 'domcontentloaded' });

  // 1. Stage 01: Centered Integrated Typography ("HEAR THE UNSEEN." + secondary line, NO navbar)
  await page.waitForSelector('[data-testid="opening-sequence"]');
  await sleep(2250);
  await page.screenshot({ path: path.join(OUT_DIR, 'v2-01-opening-typography.png') });
  console.log('Captured v2-01-opening-typography.png');

  // 2. Part 3: Unobstructed Mid-Assembly (exact parallel construction state at p = 0.45)
  await page.goto(`${BASE_URL}/?quality=high&freezeAssembly=0.45`, { waitUntil: 'domcontentloaded' });
  await page.waitForFunction(() => Boolean(window.__ALPHA2_ROOM_READY__), null, { timeout: 20000 });
  await sleep(650);
  await page.screenshot({ path: path.join(OUT_DIR, 'v2-02-parallel-assembly-live.png') });
  console.log('Captured v2-02-parallel-assembly-live.png');

  // 3. Phase B / Part 4: Completed Room Wide Composition + Subtle "SCROLL TO EXPLORE"
  await page.goto(`${BASE_URL}/?quality=high&skipIntro=1`, { waitUntil: 'domcontentloaded' });
  await page.waitForFunction(() => Boolean(window.__ALPHA2_ROOM_READY__), null, { timeout: 20000 });
  await sleep(700);
  await page.screenshot({ path: path.join(OUT_DIR, 'v2-03-completed-room-wide.png') });
  console.log('Captured v2-03-completed-room-wide.png');

  // 4. Phase D: Monolith 01 Mid-Choreography (360° spin + X/Z sculptural slant + detail zoom + gathering text)
  await scrollToChapterLocalU(page, 0, 0.48);
  await page.screenshot({ path: path.join(OUT_DIR, 'v2-04-monolith-mid-choreo.png') });
  console.log('Captured v2-04-monolith-mid-choreo.png');

  // 5. Phase A & D: Monolith 01 Settled Sculptural Three-Quarter View + Full Gathered Editorial Card
  await scrollToRatioAndSettle(page, 0.0);
  await scrollToChapterLocalU(page, 0, 0.76);
  await page.screenshot({ path: path.join(OUT_DIR, 'v2-05-monolith-3quarter-settled.png') });
  console.log('Captured v2-05-monolith-3quarter-settled.png');

  // 6. Phase E: Product 02 — Arc Cinema Bar (settled sculptural three-quarter view)
  await scrollToChapterLocalU(page, 1, 0.76);
  await page.screenshot({ path: path.join(OUT_DIR, 'v2-06-arc-cinema-bar.png') });
  console.log('Captured v2-06-arc-cinema-bar.png');

  // 7. Phase E: Product 03 — Terra Sub
  await scrollToChapterLocalU(page, 2, 0.76);
  await page.screenshot({ path: path.join(OUT_DIR, 'v2-07-terra-sub.png') });
  console.log('Captured v2-07-terra-sub.png');

  // 8. Phase E: Product 04 — Nomad Pro
  await scrollToChapterLocalU(page, 3, 0.76);
  await page.screenshot({ path: path.join(OUT_DIR, 'v2-08-nomad-pro.png') });
  console.log('Captured v2-08-nomad-pro.png');

  // 9. Phase E: Product 05 — Magnetic Iso-Dock & Strap
  await scrollToChapterLocalU(page, 4, 0.76);
  await page.screenshot({ path: path.join(OUT_DIR, 'v2-09-iso-dock.png') });
  console.log('Captured v2-09-iso-dock.png');

  // 10. Phase F / Part 11: Coherent Architectural Finale (no ecommerce grid)
  await scrollToRatioAndSettle(page, 0.995);
  await page.screenshot({ path: path.join(OUT_DIR, 'v2-10-closing-finale.png') });
  console.log('Captured v2-10-closing-finale.png');

  const renderInfo = await page.evaluate(() =>
    window.__ALPHA2_RENDER_INFO__ ? window.__ALPHA2_RENDER_INFO__() : null
  );
  console.log('WEBGL_RENDER_INFO:', JSON.stringify(renderInfo));

  await context.close();

  // 11. Mobile Portrait (390x844)
  const mobileCtx = await browser.newContext({
    viewport: { width: 390, height: 844 },
    isMobile: true,
    hasTouch: true,
  });
  const mobilePage = await mobileCtx.newPage();
  await mobilePage.bringToFront();
  await mobilePage.goto(`${BASE_URL}/?skipIntro=1`, { waitUntil: 'domcontentloaded' });
  await mobilePage.waitForFunction(() => Boolean(window.__ALPHA2_ROOM_READY__), null, {
    timeout: 25000,
  });
  await sleep(750);
  await mobilePage.screenshot({ path: path.join(OUT_DIR, 'v2-11-mobile-room-wide.png') });
  console.log('Captured v2-11-mobile-room-wide.png');

  await scrollToChapterLocalU(mobilePage, 0, 0.76);
  await mobilePage.screenshot({ path: path.join(OUT_DIR, 'v2-12-mobile-monolith.png') });
  console.log('Captured v2-12-mobile-monolith.png');

  await browser.close();

  if (consoleErrors.length > 0) {
    console.error('CONSOLE_ERRORS:', consoleErrors);
    process.exitCode = 1;
  } else {
    console.log('ZERO CONSOLE / RUNTIME ERRORS.');
  }
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
