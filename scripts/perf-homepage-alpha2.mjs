import { chromium } from '@playwright/test';
import fs from 'node:fs';
import path from 'node:path';

const BASE_URL = process.env.ALPHA2_URL || 'http://127.0.0.1:5178';
const OUT_FILE = path.resolve('docs/alpha-2-reset/03_PERFORMANCE_BENCHMARK.json');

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
    viewport: { width: 1440, height: 900 },
    deviceScaleFactor: 1,
  });

  const page = await context.newPage();
  await page.bringToFront();

  const navStart = Date.now();
  await page.goto(BASE_URL, { waitUntil: 'domcontentloaded' });
  await page.waitForSelector('[data-testid="opening-sequence"]');
  const initialFirstPaintMs = Date.now() - navStart;
  await page.waitForFunction(() => Boolean(window.__ALPHA2_ROOM_READY__), null, {
    polling: 100,
    timeout: 25000,
  });
  const roomAssetsReadyMs = Date.now() - navStart;

  // Brief settle after initial shader upload, then profile continuous assembly + 5-product scroll at full rAF rate
  await new Promise((r) => setTimeout(r, 350));

  const metrics = await page.evaluate(async () => {
    const longTasks = [];
    if ('PerformanceObserver' in window) {
      const obs = new PerformanceObserver((list) => {
        for (const entry of list.getEntries()) {
          longTasks.push(Math.round(entry.duration));
        }
      });
      try {
        obs.observe({ entryTypes: ['longtask'] });
      } catch {
        // Ignore if unsupported
      }
    }

    const gpuInfo = (() => {
      const c = document.createElement('canvas');
      const gl = c.getContext('webgl2') || c.getContext('webgl');
      if (!gl) return 'Unavailable';
      const ext = gl.getExtension('WEBGL_debug_renderer_info');
      return ext ? gl.getParameter(ext.UNMASKED_RENDERER_WEBGL) : gl.getParameter(gl.RENDERER);
    })();

    const frameDeltas = [];
    let recording = true;
    let lastTs = performance.now();

    function sampleFrame(now) {
      const dt = now - lastTs;
      lastTs = now;
      if (dt > 0 && dt < 250) {
        frameDeltas.push(dt);
      }
      if (recording) requestAnimationFrame(sampleFrame);
    }
    requestAnimationFrame(sampleFrame);

    // 1. Profile live 4-stage parallel assembly for 2.5s, then complete room
    await new Promise((r) => setTimeout(r, 2500));
    const skipBtn = document.querySelector('[data-testid="skip-intro-btn"]');
    if (skipBtn) skipBtn.click();
    await new Promise((r) => setTimeout(r, 300));

    // 2. Smooth continuous scroll sweep across all 5 products -> closing (4.5s)
    const maxScroll = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
    const scrollStart = performance.now();
    const scrollDur = 4500;
    await new Promise((resolve) => {
      function step(now) {
        const u = Math.min(1, (now - scrollStart) / scrollDur);
        window.scrollTo(0, maxScroll * u);
        if (u < 1) requestAnimationFrame(step);
        else resolve();
      }
      requestAnimationFrame(step);
    });

    await new Promise((r) => setTimeout(r, 300));
    recording = false;

    const resources = performance.getEntriesByType('resource');
    let entryJsEncodedBytes = 0;
    let totalJsEncodedBytes = 0;
    let glbBytes = 0;
    for (const r of resources) {
      const size = r.encodedBodySize || r.transferSize || 0;
      if (r.name.includes('/assets/index-') && r.name.endsWith('.js')) {
        entryJsEncodedBytes += size;
      }
      if (r.name.endsWith('.js')) {
        totalJsEncodedBytes += size;
      } else if (r.name.endsWith('.glb')) {
        glbBytes += size;
      }
    }

    const sorted = [...frameDeltas].sort((a, b) => a - b);
    const avgDelta =
      frameDeltas.reduce((acc, v) => acc + v, 0) / Math.max(1, frameDeltas.length);
    const fps = Number((1000 / avgDelta).toFixed(1));
    const p50 = Number((sorted[Math.floor(sorted.length * 0.5)] || 16.7).toFixed(2));
    const p95 = Number((sorted[Math.floor(sorted.length * 0.95)] || 16.7).toFixed(2));

    const renderInfo = window.__ALPHA2_RENDER_INFO__ ? window.__ALPHA2_RENDER_INFO__() : null;
    const mem = performance.memory
      ? {
          usedJSHeapMB: Number((performance.memory.usedJSHeapSize / (1024 * 1024)).toFixed(1)),
          totalJSHeapMB: Number((performance.memory.totalJSHeapSize / (1024 * 1024)).toFixed(1)),
        }
      : null;

    return {
      gpuInfo,
      transferKB: {
        initialEntryJsKB: Math.round(entryJsEncodedBytes / 1024),
        totalJsIncludingLazy3DKB: Math.round(totalJsEncodedBytes / 1024),
        glbModelsKB: Math.round(glbBytes / 1024),
      },
      sampleFrames: frameDeltas.length,
      fps,
      p50FrameMs: p50,
      p95FrameMs: p95,
      longTaskCount: longTasks.length,
      maxLongTaskMs: longTasks.length ? Math.max(...longTasks) : 0,
      renderInfo,
      memory: mem,
    };
  });

  await browser.close();

  const report = {
    timestamp: new Date().toISOString(),
    url: BASE_URL,
    initialFirstPaintMs,
    roomAssetsReadyMs,
    ...metrics,
  };

  fs.mkdirSync(path.dirname(OUT_FILE), { recursive: true });
  fs.writeFileSync(OUT_FILE, JSON.stringify(report, null, 2));
  console.log('ALPHA 2.0 HOMEPAGE GPU BENCHMARK:\n', JSON.stringify(report, null, 2));
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
