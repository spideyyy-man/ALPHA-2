import { chromium } from '@playwright/test';
import { execSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';

const BASE_URL = process.env.ALPHA2_URL || 'http://127.0.0.1:5178';
const OUT_DIR = path.resolve('docs/alpha-2-reset/screenshots-v4');
const RAW_DIR = path.join(OUT_DIR, 'raw-video');
fs.mkdirSync(RAW_DIR, { recursive: true });

async function sleep(ms) {
  return new Promise((r) => setTimeout(r, ms));
}

async function waitUntilCondition(page, predicateStr, timeoutMs = 30000) {
  const start = Date.now();
  while (Date.now() - start < timeoutMs) {
    const done = await page.evaluate(predicateStr);
    if (done) return;
    await sleep(120);
  }
  throw new Error(`Timed out waiting for: ${predicateStr}`);
}

async function smoothScrollTo(page, targetRatio, durationMs = 1250) {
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

async function main() {
  // Pass --disable-background-timer-throttling & --disable-renderer-backgrounding so rAF runs at full 60fps
  // WITHOUT needing clip screenshots that corrupt Playwright's recordVideo screencast!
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
    viewport: { width: 1280, height: 800 },
    deviceScaleFactor: 1,
    recordVideo: {
      dir: RAW_DIR,
      size: { width: 1280, height: 800 },
    },
  });

  const page = await context.newPage();
  await page.bringToFront();
  const video = page.video();

  console.log('Recording clean full start-to-finish ALPHA 2.0 V2 Homepage film...');
  await page.goto(`${BASE_URL}/?quality=high`, { waitUntil: 'domcontentloaded' });

  // 1. Complete Opening ("HEAR THE UNSEEN.") + full 5.4s Parallel Room & Product Assembly
  await waitUntilCondition(
    page,
    "window.__ALPHA2_CINEMATIC_STATE__ === 'room-complete'",
    28000
  );
  console.log(' -> Opening & parallel room assembly recorded.');
  await sleep(950);

  // 2. All 5 products: approach -> time-driven foreground departure -> 360° spin -> cross-stage editorial -> detail zoom -> settle
  for (let idx = 0; idx < 5; idx++) {
    const stopRatio = 0.06 + idx * 0.172 + 0.54 * 0.172;
    await smoothScrollTo(page, stopRatio, 1200);
    await waitUntilCondition(
      page,
      "window.__ALPHA2_PRODUCT_STAGE_PHASE__ === 'inspecting'",
      15000
    );
    console.log(` -> Product chapter ${idx + 1}/5 settled.`);
    await sleep(650);
  }

  // 3. Return to wide architectural closing composition
  await smoothScrollTo(page, 0.985, 1300);
  await sleep(1250);
  console.log(' -> Closing composition recorded. Finalizing video...');

  await page.goto('about:blank');
  await sleep(150);
  await context.close();
  await browser.close();

  const rawWebm = await video.path();
  const finalMp4 = path.join(OUT_DIR, 'alpha2-master-walkthrough.mp4');
  execSync(
    `ffmpeg -y -loglevel error -i "${rawWebm}" -vcodec libx264 -crf 21 -preset fast -pix_fmt yuv420p -movflags +faststart "${finalMp4}"`,
    { stdio: 'inherit' }
  );
  fs.rmSync(RAW_DIR, { recursive: true, force: true });
  const mb = (fs.statSync(finalMp4).size / (1024 * 1024)).toFixed(2);
  console.log(`CLEAN FULL EXPERIENCE RECORDING SAVED: ${finalMp4} (${mb} MB)`);
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
