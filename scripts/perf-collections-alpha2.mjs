/**
 * ALPHA 2.0 — Real GPU (Intel Iris Xe D3D11) Collections & Full-World Performance Profiler
 * Measures FPS, p50/p95 frame times, draw calls, triangles, JS heap, Long Tasks,
 * ALPHA Ripple overhead, 360° Inspection orbit/cutaway FPS, and scroll responsiveness.
 */
import { chromium } from '@playwright/test';

const BASE_URL = process.env.PLAYWRIGHT_BASE_URL || 'http://127.0.0.1:5176';
const LABEL = process.env.PROFILE_LABEL || 'ALPHA2_HYBRID_GALLERY';

async function sampleDebugReadout(page) {
  return page.evaluate(() => {
    const dbgEl = document.querySelector('[data-testid="debug-readout"]');
    const text = dbgEl ? dbgEl.innerText : '';
    const fpsM = text.match(/FPS\s+(\d+)/i);
    const callsM = text.match(/CALLS\s+(\d+)/i);
    const trisM = text.match(/TRIS\s+([\d,]+)/i);
    return {
      quality: document.documentElement.dataset.quality || 'unset',
      fps: fpsM ? Number(fpsM[1]) : null,
      drawCalls: callsM ? Number(callsM[1]) : null,
      triangles: trisM ? Number(trisM[1].replace(/,/g, '')) : null,
      memMB: performance.memory
        ? Math.round(performance.memory.usedJSHeapSize / (1024 * 1024))
        : null,
    };
  });
}

async function run() {
  const browser = await chromium.launch({
    headless: false,
    args: ['--window-size=1440,900'],
  });
  const context = await browser.newContext({ viewport: { width: 1440, height: 900 } });
  const page = await context.newPage();

  const consoleErrors = [];
  page.on('console', (m) => {
    if (m.type() === 'error') consoleErrors.push(m.text());
  });
  page.on('pageerror', (e) => consoleErrors.push(String(e)));

  await page.addInitScript(() => {
    window.__perf = { longTasks: [], frames: [], lastFrame: 0, recording: false };
    try {
      const po = new PerformanceObserver((list) => {
        for (const entry of list.getEntries()) {
          if (window.__perf.recording) {
            window.__perf.longTasks.push(Math.round(entry.duration));
          }
        }
      });
      po.observe({ type: 'longtask', buffered: false });
    } catch {}
    function tick(now) {
      if (window.__perf.recording && window.__perf.lastFrame > 0) {
        window.__perf.frames.push(now - window.__perf.lastFrame);
      }
      window.__perf.lastFrame = now;
      requestAnimationFrame(tick);
    }
    requestAnimationFrame(tick);
  });

  const t0 = Date.now();
  await page.goto(`${BASE_URL}/?debug=1`, { waitUntil: 'load', timeout: 45000 });
  await page.waitForSelector('canvas', { timeout: 30000 });
  const loadMs = Date.now() - t0;
  await page.waitForTimeout(1800);

  const gpuInfo = await page.evaluate(() => {
    const c = document.createElement('canvas');
    const gl = c.getContext('webgl2') || c.getContext('webgl');
    let renderer = 'unknown';
    if (gl) {
      const dbg = gl.getExtension('WEBGL_debug_renderer_info');
      if (dbg) renderer = String(gl.getParameter(dbg.UNMASKED_RENDERER_WEBGL));
    }
    return {
      renderer,
      dpr: window.devicePixelRatio,
      quality: document.documentElement.dataset.quality || 'unset',
    };
  });

  // Jump to Collections Gallery & let all 8 GLBs hydrate once
  await page.evaluate(() => window.__alpha?.goTo('exhibition', { immediate: true }));
  await page.waitForTimeout(2200);

  // Start frame-time recording across active Collections interaction & scroll
  await page.evaluate(() => {
    window.__perf.frames = [];
    window.__perf.longTasks = [];
    window.__perf.lastFrame = 0;
    window.__perf.recording = true;
  });

  const gallerySteady = await sampleDebugReadout(page);

  // Step through all 8 products (triggers ALPHA Ripple & lighting transitions)
  for (let i = 0; i < 6; i++) {
    await page.getByTestId('exhibit-next').click();
    await page.waitForTimeout(420);
  }
  const galleryTransitioning = await sampleDebugReadout(page);

  // Enter 360° Inspection, drag rotate + zoom + cutaway
  await page.getByTestId('exhibit-view-current').click();
  await page.waitForSelector('[data-testid="focus-panel"]', { timeout: 10000 });
  await page.waitForTimeout(500);
  await page.mouse.move(480, 440);
  await page.mouse.down();
  await page.mouse.move(720, 410, { steps: 18 });
  await page.mouse.up();
  await page.getByTestId('focus-cutaway-btn').click();
  await page.waitForTimeout(650);
  const inspectionCutaway = await sampleDebugReadout(page);

  await page.getByTestId('focus-back-collection').click();
  await page.waitForTimeout(550);

  // Wheel scroll responsiveness check across gallery
  for (let s = 0; s < 10; s++) {
    await page.mouse.wheel(0, 180);
    await page.waitForTimeout(45);
  }
  for (let s = 0; s < 10; s++) {
    await page.mouse.wheel(0, -180);
    await page.waitForTimeout(45);
  }
  await page.waitForTimeout(400);

  const summary = await page.evaluate(() => {
    window.__perf.recording = false;
    const frames = window.__perf.frames.slice().sort((a, b) => a - b);
    const n = frames.length || 1;
    const avgMs = frames.reduce((a, b) => a + b, 0) / n;
    const p50 = frames[Math.floor(n * 0.5)] || 0;
    const p95 = frames[Math.floor(n * 0.95)] || 0;
    return {
      frameCount: frames.length,
      avgFps: Number((1000 / Math.max(1, avgMs)).toFixed(1)),
      p50FrameMs: Number(p50.toFixed(1)),
      p50Fps: Number((1000 / Math.max(1, p50)).toFixed(1)),
      p95FrameMs: Number(p95.toFixed(1)),
      longTaskCount: window.__perf.longTasks.length,
      finalMemMB: performance.memory
        ? Math.round(performance.memory.usedJSHeapSize / (1024 * 1024))
        : null,
    };
  });

  await browser.close();
  console.log(`PERF_RESULT_${LABEL}`, JSON.stringify({
    loadMs,
    gpuInfo,
    gallerySteady,
    galleryTransitioning,
    inspectionCutaway,
    summary,
    consoleErrors,
  }, null, 2));
}

run().catch((e) => {
  console.error(e);
  process.exit(1);
});
