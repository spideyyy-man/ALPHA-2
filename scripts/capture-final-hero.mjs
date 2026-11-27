import fs from 'fs';
import path from 'path';
import { chromium } from '@playwright/test';

const BASE_URL = process.env.PLAYWRIGHT_BASE_URL || 'http://127.0.0.1:5176';
const OUT_DIR = path.resolve('docs/alpha-2-collections/screenshots');
fs.mkdirSync(OUT_DIR, { recursive: true });

async function run() {
  const browser = await chromium.launch({ headless: false, args: ['--window-size=1460,960'] });
  const ctx = await browser.newContext({ viewport: { width: 1440, height: 900 } });
  const page = await ctx.newPage();
  await page.goto(`${BASE_URL}/`, { waitUntil: 'load', timeout: 45000 });
  await page.waitForFunction(() => Boolean(window.__alpha?.goTo), null, { timeout: 25000 });
  await page.evaluate(() => window.__alpha?.goTo('exhibition', { immediate: true }));
  await page.waitForTimeout(2200);
  await page.screenshot({ path: path.join(OUT_DIR, 'desktop-01-monolith-01.png') });

  // Hover left neighbor to capture real 3D hover preview state!
  await page.mouse.move(345, 455);
  await page.waitForTimeout(450);
  await page.screenshot({ path: path.join(OUT_DIR, 'desktop-hover-preview.png') });

  await browser.close();
}

run().catch((e) => {
  console.error(e);
  process.exit(1);
});
