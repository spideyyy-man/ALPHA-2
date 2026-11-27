import { chromium } from '@playwright/test';
import fs from 'node:fs';
import path from 'node:path';

const BASE_URL = process.env.ALPHA2_URL || 'http://127.0.0.1:5178';
const OUT_DIR = path.resolve('docs/alpha-2-reset/screenshots');
fs.mkdirSync(OUT_DIR, { recursive: true });

async function sleep(ms) {
  return new Promise((r) => setTimeout(r, ms));
}

async function scrollNormalized(page, ratio) {
  await page.evaluate((r) => {
    const maxScroll = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
    window.scrollTo({ top: maxScroll * r, behavior: 'auto' });
  }, ratio);
  await sleep(1100);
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
  page.on('console', (msg) => {
    if (msg.type() === 'error') consoleErrors.push(msg.text());
  });
  page.on('pageerror', (err) => {
    consoleErrors.push(err.message);
  });

  console.log(`Navigating to ${BASE_URL} ...`);
  await page.goto(`${BASE_URL}/?quality=high`, { waitUntil: 'domcontentloaded' });

  // 1. Opening Campaign Typography ("HEAR THE UNSEEN.")
  await page.waitForSelector('[data-testid="opening-sequence"]');
  await sleep(1350);
  await page.screenshot({ path: path.join(OUT_DIR, '01-opening-typography.png') });
  console.log('Captured 01-opening-typography.png');

  // Wait for 3D Listening Room assets to mount, then capture mid-assembly (Stages A + B + C overlapping)
  await page.waitForFunction(() => Boolean(window.__ALPHA2_ROOM_READY__), null, { timeout: 25000 });
  await sleep(2300);
  await page.screenshot({ path: path.join(OUT_DIR, '02-assembly-midway.png') });
  console.log('Captured 02-assembly-midway.png');

  // 3. Completed Master Wide Room + "SCROLL TO EXPLORE"
  await page.waitForSelector('[data-testid="opening-sequence"]', { state: 'hidden', timeout: 15000 });
  await sleep(600);
  await page.screenshot({ path: path.join(OUT_DIR, '03-room-wide-completed.png') });
  console.log('Captured 03-room-wide-completed.png');

  // 4. Stop 01: ALPHA Monolith 01 (dwell midpoint 0.17)
  await scrollNormalized(page, 0.17);
  await page.screenshot({ path: path.join(OUT_DIR, '04-stop01-monolith-01.png') });
  console.log('Captured 04-stop01-monolith-01.png');

  // 5. Stop 01: Live Finish Change (Champagne Brass) + 3/4 Craft Angle + Zoom In
  await page.getByTestId('finish-swatch-brass').click();
  await page.getByTestId('angle-craft').click();
  await sleep(900);
  await page.screenshot({ path: path.join(OUT_DIR, '05-stop01-monolith-rotated-brass.png') });
  console.log('Captured 05-stop01-monolith-rotated-brass.png');

  // Add Monolith 01 (Brass) to Bag, then close bag drawer so we inspect remaining stops cleanly
  await page.getByTestId('add-to-bag-btn').click();
  await sleep(500);
  await page.screenshot({ path: path.join(OUT_DIR, '11-residence-bag.png') });
  console.log('Captured 11-residence-bag.png');
  await page.getByTestId('close-bag-btn').click();
  await sleep(350);

  // 6. Stop 02: ALPHA Arc Cinema Bar (dwell midpoint 0.35)
  await scrollNormalized(page, 0.35);
  await page.screenshot({ path: path.join(OUT_DIR, '06-stop02-arc-cinema-bar.png') });
  console.log('Captured 06-stop02-arc-cinema-bar.png');

  // 7. Stop 03: ALPHA Terra Sub (dwell midpoint 0.53)
  await scrollNormalized(page, 0.53);
  await page.screenshot({ path: path.join(OUT_DIR, '07-stop03-terra-sub.png') });
  console.log('Captured 07-stop03-terra-sub.png');

  // 8. Stop 04: ALPHA Nomad Pro (dwell midpoint 0.70)
  await scrollNormalized(page, 0.70);
  await page.screenshot({ path: path.join(OUT_DIR, '08-stop04-nomad-pro.png') });
  console.log('Captured 08-stop04-nomad-pro.png');

  // 9. Stop 05: ALPHA Magnetic Iso-Dock & Strap (dwell midpoint 0.855)
  await scrollNormalized(page, 0.855);
  await page.screenshot({ path: path.join(OUT_DIR, '09-stop05-iso-dock.png') });
  console.log('Captured 09-stop05-iso-dock.png');

  // 10. Homepage Closing & Extended Catalog Discovery (0.98)
  await scrollNormalized(page, 0.98);
  await page.screenshot({ path: path.join(OUT_DIR, '10-closing-catalog.png') });
  console.log('Captured 10-closing-catalog.png');

  // Renderer telemetry check
  const renderInfo = await page.evaluate(() => {
    const fn = window.__ALPHA2_RENDER_INFO__;
    return fn ? fn() : null;
  });
  console.log('WEBGL_RENDER_INFO:', JSON.stringify(renderInfo));

  // Close desktop context first so Intel Iris Xe gives dedicated WebGL context to Mobile viewport
  await context.close();

  // 11. Mobile Responsive Viewport (390x844)
  const mobileCtx = await browser.newContext({
    viewport: { width: 390, height: 844 },
    isMobile: true,
    hasTouch: true,
  });
  const mobilePage = await mobileCtx.newPage();
  await mobilePage.goto(`${BASE_URL}/?skipIntro=1`, { waitUntil: 'domcontentloaded' });
  await mobilePage.waitForFunction(() => Boolean(window.__ALPHA2_ROOM_READY__), null, {
    timeout: 25000,
  });
  await sleep(700);
  await mobilePage.screenshot({ path: path.join(OUT_DIR, '12-mobile-room-wide.png') });
  console.log('Captured 12-mobile-room-wide.png');

  await scrollNormalized(mobilePage, 0.17);
  await mobilePage.screenshot({ path: path.join(OUT_DIR, '13-mobile-stop01-monolith.png') });
  console.log('Captured 13-mobile-stop01-monolith.png');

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
