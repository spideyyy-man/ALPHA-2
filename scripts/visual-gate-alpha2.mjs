/**
 * ALPHA 2.0 — Real GPU (Headed Chromium) Visual Quality Gate & Inspection Capture
 * Captures desktop (1440×900), tablet (900×1100), and mobile (390×844) views
 * across all 8 bespoke stands, 5-product gallery compositions, ALPHA Ripple,
 * and 360° Inspection (assembled, rotated, zoomed, cutaway).
 */
import fs from 'fs';
import path from 'path';
import { chromium } from '@playwright/test';

const BASE_URL = process.env.PLAYWRIGHT_BASE_URL || 'http://127.0.0.1:5176';
const OUT_DIR = path.resolve('docs/alpha-2-collections/screenshots');
fs.mkdirSync(OUT_DIR, { recursive: true });

async function run() {
  const browser = await chromium.launch({
    headless: false,
    args: ['--window-size=1460,960'],
  });

  const errors = [];

  // 1. Desktop 1440×900 Visual Gate
  const ctx = await browser.newContext({ viewport: { width: 1440, height: 900 } });
  const page = await ctx.newPage();
  page.on('console', (m) => {
    if (m.type() === 'error') errors.push(`[desktop console] ${m.text()}`);
  });
  page.on('pageerror', (e) => errors.push(`[desktop pageerror] ${String(e)}`));

  await page.goto(`${BASE_URL}/`, { waitUntil: 'load', timeout: 45000 });
  await page.waitForSelector('canvas', { timeout: 30000 });
  await page.waitForFunction(() => Boolean(window.__alpha?.goTo), null, { timeout: 25000 });
  await page.waitForTimeout(1200);

  // Navigate to Collections (Exhibition)
  await page.evaluate(() => window.__alpha?.goTo('exhibition', { immediate: true }));
  await page.waitForTimeout(2200);

  const slugs = [
    '01-monolith-01',
    '02-nomad-pro',
    '03-pulse-go',
    '04-titan-800',
    '05-arc-cinema-bar',
    '06-terra-sub',
    '07-reference-duo',
    '08-iso-dock',
  ];

  for (let i = 0; i < slugs.length; i++) {
    await page.evaluate((idx) => window.__alpha?.selectExhibit?.(idx, true), i);
    await page.waitForTimeout(1150);
    await page.screenshot({ path: path.join(OUT_DIR, `desktop-${slugs[i]}.png`) });
  }

  // Capture ALPHA Ripple right after selecting Monolith 01 smoothly (~380ms into ripple wave)
  await page.evaluate(() => window.__alpha?.selectExhibit?.(7, true));
  await page.waitForTimeout(600);
  await page.getByTestId('exhibit-next').click();
  await page.waitForTimeout(420);
  await page.screenshot({ path: path.join(OUT_DIR, 'desktop-alpha-ripple.png') });
  await page.waitForTimeout(900);

  // Capture 360° Product Inspection on Monolith 01 (assembled + rotated + zoomed + cutaway)
  await page.getByTestId('exhibit-view-current').click();
  await page.waitForSelector('[data-testid="focus-panel"]', { timeout: 10000 });
  await page.waitForTimeout(950);
  await page.screenshot({ path: path.join(OUT_DIR, 'desktop-inspect-monolith.png') });

  // Drag 3D stage to rotate ~40 degrees & zoom in
  await page.mouse.move(460, 440);
  await page.mouse.down();
  await page.mouse.move(620, 415, { steps: 14 });
  await page.mouse.up();
  await page.getByTestId('focus-zoom-in').click();
  await page.waitForTimeout(650);
  await page.screenshot({ path: path.join(OUT_DIR, 'desktop-inspect-rotated-zoomed.png') });

  // Toggle Internal Cutaway on real GLB submeshes
  await page.getByTestId('focus-cutaway-btn').click();
  await page.waitForTimeout(850);
  await page.screenshot({ path: path.join(OUT_DIR, 'desktop-inspect-cutaway.png') });

  // Also check Reference Duo (index 6) and Iso-Dock (index 7) inside 360° Inspection!
  await page.evaluate(() => window.__alpha?.focusProduct('alpha-studio-duo'));
  await page.waitForTimeout(900);
  await page.screenshot({ path: path.join(OUT_DIR, 'desktop-inspect-reference-duo.png') });

  await page.evaluate(() => window.__alpha?.focusProduct('alpha-iso-dock'));
  await page.waitForTimeout(900);
  await page.screenshot({ path: path.join(OUT_DIR, 'desktop-inspect-iso-dock.png') });

  await page.getByTestId('focus-back-collection').click();
  await page.waitForTimeout(700);
  await ctx.close();

  // 2. Tablet 900×1100 Visual Gate (3-product intelligent layout)
  const tabCtx = await browser.newContext({ viewport: { width: 900, height: 1100 } });
  const tabPage = await tabCtx.newPage();
  await tabPage.goto(`${BASE_URL}/`, { waitUntil: 'load', timeout: 45000 });
  await tabPage.waitForFunction(() => Boolean(window.__alpha?.goTo), null, { timeout: 25000 });
  await tabPage.evaluate(() => window.__alpha?.goTo('exhibition', { immediate: true }));
  await tabPage.waitForTimeout(1400);
  await tabPage.screenshot({ path: path.join(OUT_DIR, 'tablet-gallery.png') });
  await tabCtx.close();

  // 3. Mobile 390×844 Visual Gate (Hero-prioritized portrait layout + mobile inspection)
  const mobCtx = await browser.newContext({
    viewport: { width: 390, height: 844 },
    isMobile: true,
    hasTouch: true,
  });
  const mobPage = await mobCtx.newPage();
  await mobPage.goto(`${BASE_URL}/`, { waitUntil: 'load', timeout: 45000 });
  await mobPage.waitForFunction(() => Boolean(window.__alpha?.goTo), null, { timeout: 25000 });
  await mobPage.evaluate(() => window.__alpha?.goTo('exhibition', { immediate: true }));
  await mobPage.waitForTimeout(2200);
  await mobPage.screenshot({ path: path.join(OUT_DIR, 'mobile-gallery.png') });

  await mobPage.getByTestId('exhibit-view-current').click();
  await mobPage.waitForSelector('[data-testid="focus-panel"]', { timeout: 10000 });
  await mobPage.waitForTimeout(850);
  await mobPage.screenshot({ path: path.join(OUT_DIR, 'mobile-inspect.png') });
  await mobCtx.close();

  await browser.close();
  console.log('VISUAL_GATE_COMPLETE', JSON.stringify({ outDir: OUT_DIR, errors }, null, 2));
  if (errors.length > 0) process.exit(1);
}

run().catch((e) => {
  console.error(e);
  process.exit(1);
});
