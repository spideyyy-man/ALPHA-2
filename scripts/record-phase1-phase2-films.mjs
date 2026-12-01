import { chromium } from '@playwright/test';
import { execSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';

const BASE_URL = process.env.ALPHA2_URL || 'http://127.0.0.1:5178';
const OUT_DIR = path.resolve('docs/alpha-2-reset/screenshots-v5');
fs.mkdirSync(OUT_DIR, { recursive: true });

async function sleep(ms) {
  return new Promise((r) => setTimeout(r, ms));
}

async function waitUntil(page, predicateStr, timeoutMs = 30000) {
  const start = Date.now();
  while (Date.now() - start < timeoutMs) {
    const done = await page.evaluate(predicateStr);
    if (done) return;
    await sleep(110);
  }
  throw new Error(`Timed out waiting for: ${predicateStr}`);
}

async function smoothScrollTo(page, targetRatio, durationMs = 1150) {
  const { startY, maxScroll } = await page.evaluate(() => ({
    startY: window.scrollY,
    maxScroll: Math.max(1, document.documentElement.scrollHeight - window.innerHeight),
  }));
  const targetY = maxScroll * targetRatio;
  const steps = Math.max(18, Math.round(durationMs / 35));
  for (let i = 1; i <= steps; i++) {
    const t = i / steps;
    const ease = t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2;
    await page.evaluate((y) => window.scrollTo(0, y), startY + (targetY - startY) * ease);
    await sleep(35);
  }
}

async function encodeWebmToMp4(rawWebm, outMp4) {
  execSync(
    `ffmpeg -y -loglevel error -i "${rawWebm}" -vcodec libx264 -crf 21 -preset fast -pix_fmt yuv420p -movflags +faststart "${outMp4}"`,
    { stdio: 'inherit' }
  );
}

async function recordPhase1Homepage(browser) {
  // Pre-warm HTTP cache in a non-recorded page so the recorded film starts directly on Stage A at 00:00!
  const warmCtx = await browser.newContext({ viewport: { width: 1280, height: 800 } });
  const warmPage = await warmCtx.newPage();
  await warmPage.goto(`${BASE_URL}/?quality=high&skipIntro=1`, { waitUntil: 'domcontentloaded' });
  await waitUntil(warmPage, 'Boolean(window.__ALPHA2_ROOM_READY__)');
  await warmCtx.close();

  const rawDir = path.join(OUT_DIR, 'raw-p1');
  fs.mkdirSync(rawDir, { recursive: true });

  const context = await browser.newContext({
    viewport: { width: 1280, height: 800 },
    deviceScaleFactor: 1,
    recordVideo: { dir: rawDir, size: { width: 1280, height: 800 } },
  });
  const page = await context.newPage();
  await page.bringToFront();
  const video = page.video();

  console.log('Recording Phase 1 Homepage (Stage A -> Stage B Exit -> Stage C 10-Stage Assembly -> 5 Products -> Closing -> Collections)...');
  // Start true unskipped Opening + Assembly
  await page.goto(`${BASE_URL}/?quality=high`, { waitUntil: 'domcontentloaded' });
  await waitUntil(page, "window.__ALPHA2_CINEMATIC_STATE__ === 'room-complete'", 32000);
  console.log(' -> Stage A, Stage B Exit & Stage C/D Room Assembly recorded.');
  await sleep(900);

  for (let idx = 0; idx < 5; idx++) {
    const stopRatio = 0.06 + idx * 0.172 + 0.54 * 0.172;
    await smoothScrollTo(page, stopRatio, 1100);
    await waitUntil(page, "window.__ALPHA2_PRODUCT_STAGE_PHASE__ === 'inspecting'", 15000);
    await sleep(550);
  }

  await smoothScrollTo(page, 0.985, 1200);
  await sleep(950);

  // Seamless transition from Homepage Closing -> Phase 2 Collections!
  await page.getByTestId('closing-collections-link').click();
  await page.waitForSelector('[data-testid="collections-hero"]');
  await sleep(1100);

  await page.goto('about:blank');
  await sleep(120);
  await context.close();

  const finalMp4 = path.join(OUT_DIR, 'alpha2-phase1-homepage-final.mp4');
  await encodeWebmToMp4(await video.path(), finalMp4);
  fs.rmSync(rawDir, { recursive: true, force: true });
  console.log(`Saved ${finalMp4}`);
}

async function recordPhase2Collections(browser) {
  const rawDir = path.join(OUT_DIR, 'raw-p2');
  fs.mkdirSync(rawDir, { recursive: true });

  const context = await browser.newContext({
    viewport: { width: 1280, height: 800 },
    deviceScaleFactor: 1,
    recordVideo: { dir: rawDir, size: { width: 1280, height: 800 } },
  });
  const page = await context.newPage();
  await page.bringToFront();
  const video = page.video();

  console.log('Recording Phase 2 Collections, Filters, Comparison & Product Destination...');
  await page.goto(`${BASE_URL}/collections`, { waitUntil: 'networkidle' });
  await sleep(1000);

  // Smooth scroll across all 8 catalogue products & demonstrate hover crossfade
  await smoothScrollTo(page, 0.24, 1100);
  await page.hover('[data-testid="catalog-item-alpha-monolith-01"]');
  await sleep(650);
  await page.hover('[data-testid="catalog-item-alpha-studio-duo"]');
  await sleep(650);

  await smoothScrollTo(page, 0.55, 1200);
  await page.hover('[data-testid="catalog-item-alpha-arc-atmos"]');
  await sleep(650);

  await smoothScrollTo(page, 0.85, 1200);
  await page.hover('[data-testid="catalog-item-alpha-titan-800"]');
  await sleep(650);

  // Scroll back to category & filter controls
  await smoothScrollTo(page, 0.18, 900);
  await page.getByTestId('category-tab-portable-event').click();
  await sleep(750);
  await page.getByTestId('category-tab-all').click();
  await sleep(550);

  // Compare Monolith 01 + Reference Duo + Iso-Dock
  await page.getByTestId('compare-toggle-alpha-monolith-01').click();
  await sleep(250);
  await page.getByTestId('compare-toggle-alpha-studio-duo').click();
  await sleep(250);
  await page.getByTestId('open-comparison-btn').click();
  await sleep(1400);
  await page.getByTestId('close-comparison-btn').click();
  await sleep(450);

  // Navigate into Reference Duo Product Destination & switch finish in 3D Studio
  await page.getByTestId('explore-product-alpha-studio-duo').click();
  await page.waitForSelector('[data-testid="product-destination-alpha-studio-duo"]');
  await sleep(1400);
  await page.getByTestId('dest-finish-carbon').click();
  await sleep(750);
  await page.getByTestId('dest-finish-titanium').click();
  await sleep(850);

  await page.goto('about:blank');
  await sleep(120);
  await context.close();

  const finalMp4 = path.join(OUT_DIR, 'alpha2-phase2-collections-discovery.mp4');
  await encodeWebmToMp4(await video.path(), finalMp4);
  fs.rmSync(rawDir, { recursive: true, force: true });
  console.log(`Saved ${finalMp4}`);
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

  await recordPhase1Homepage(browser);
  await recordPhase2Collections(browser);

  await browser.close();
  console.log('BOTH PHASE 1 & PHASE 2 WALKTHROUGH RECORDINGS SAVED.');
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
