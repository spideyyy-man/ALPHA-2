import { test, expect } from '@playwright/test';

test.describe('ALPHA 2.0 — THE HYBRID ARCHITECTURAL GALLERY (20-Scenario Validation)', () => {
  test('Scenarios 01–09, 13–14, 19–20: Desktop 5-product gallery, L/R extremes, rapid switch, 3D stand/product clicks, hover preview, ALPHA Ripple, keyboard nav, 360° zoom/cutaway, reverse scroll & zero console errors', async ({
    page,
  }) => {
    test.setTimeout(150000);
    const errors: string[] = [];
    page.on('pageerror', (err) => errors.push(err.message));
    page.on('console', (msg) => {
      if (msg.type() === 'error') errors.push(msg.text());
    });

    await page.setViewportSize({ width: 1440, height: 900 });

    // 1. Initial gallery load & 2. Initial five-product desktop composition
    await page.goto('/');
    await expect(page.locator('canvas')).toBeVisible({ timeout: 25000 });
    await page.waitForFunction(() => Boolean(window.__alpha?.goTo), null, {
      timeout: 25000,
    });

    await page.evaluate(() => window.__alpha?.goTo('exhibition', { immediate: true }));
    await expect(page.locator('[data-overlay="exhibition"]')).toBeVisible({
      timeout: 10000,
    });
    await expect(page.getByTestId('collection-indicator-count')).toHaveText(
      '01 / 08'
    );
    await expect(page.getByTestId('exhibit-caption')).toContainText(
      'ALPHA Monolith 01'
    );
    await expect(page.getByTestId('exhibit-price')).toHaveText('$599');

    const initialState = await page.evaluate(() =>
      window.__alpha?.getWorldState?.()
    );
    expect(initialState?.station).toBe('exhibition');
    expect(initialState?.isMobile).toBe(false);
    expect(initialState?.isTablet).toBe(false);

    // Allow lazy Exhibition 3D chunk & initial hero GLBs to finish mounting
    await page.waitForTimeout(1100);

    // 8. Hover feedback on neighboring 3D product/stand + 7. Click neighbor in 3D canvas to select
    // On 1440×900: Left neighbor (Nomad Pro) is at ~x=345, y=450; Right neighbor (Iso-Dock) is at ~x=1065, y=490
    let hoverTriggered = false;
    for (const [testX, testY] of [
      [345, 455],
      [1065, 495],
      [345, 560],
      [1065, 560],
    ]) {
      await page.mouse.move(testX, testY);
      await page.waitForTimeout(260);
      if (await page.getByTestId('exhibit-hover-preview').isVisible()) {
        hoverTriggered = true;
        // Click the 3D neighboring stand/product directly on the WebGL canvas!
        await page.mouse.click(testX, testY);
        break;
      }
    }
    expect(hoverTriggered).toBe(true);
    await page.waitForTimeout(650);

    // Verify ALPHA Ripple fired on selection & gallery updated to selected neighbor
    const afterClickState = await page.evaluate(() =>
      window.__alpha?.getWorldState?.()
    );
    expect((afterClickState?.rippleTriggerTime ?? -10) > 0).toBe(true);
    await expect(page.getByTestId('collection-indicator-count')).not.toHaveText(
      '01 / 08'
    );

    // 3 & 4. Selecting leftmost (index 6 / -2 from 0) and rightmost (index 2 / +2 from 0) products
    await page.getByTestId('exhibit-dot-6').click();
    await expect(page.getByTestId('exhibit-caption')).toContainText(
      'ALPHA Reference Duo'
    );
    await expect(page.getByTestId('exhibit-price')).toHaveText('$1,149');

    await page.getByTestId('exhibit-dot-2').click();
    await expect(page.getByTestId('exhibit-caption')).toContainText(
      'ALPHA Pulse Go'
    );
    await expect(page.getByTestId('exhibit-price')).toHaveText('$129');

    // 5. Repeated next and previous navigation & 6. Rapid product switching
    for (let k = 0; k < 5; k++) {
      await page.getByTestId('exhibit-next').click();
    }
    await expect(page.getByTestId('collection-indicator-count')).toHaveText(
      '08 / 08'
    );
    await expect(page.getByTestId('exhibit-caption')).toContainText(
      'ALPHA Magnetic Iso-Dock & Strap'
    );

    for (let k = 0; k < 7; k++) {
      await page.getByTestId('exhibit-prev').click();
    }
    await expect(page.getByTestId('collection-indicator-count')).toHaveText(
      '01 / 08'
    );

    // 13. Keyboard navigation in gallery: ArrowRight -> Nomad Pro, ArrowLeft -> Monolith 01, Enter -> 360° Inspection
    await page.evaluate(() => (document.activeElement as HTMLElement | null)?.blur?.());
    await page.keyboard.press('ArrowRight');
    await expect(page.getByTestId('exhibit-caption')).toContainText(
      'ALPHA Nomad Pro'
    );
    await page.keyboard.press('ArrowLeft');
    await expect(page.getByTestId('exhibit-caption')).toContainText(
      'ALPHA Monolith 01'
    );
    await page.keyboard.press('Enter');

    // 9. 360-degree inspection: rotation drag, bounded wheel & button zoom, cutaway, finish switch
    const focusPanel = page.getByTestId('focus-panel');
    await expect(focusPanel).toBeVisible({ timeout: 10000 });
    await expect(focusPanel).toContainText('ALPHA Monolith 01');

    // Drag 3D stage
    await page.mouse.move(480, 440);
    await page.mouse.down();
    await page.mouse.move(650, 410, { steps: 10 });
    await page.mouse.up();

    // Zoom in via button & wheel within safe bounds [0.72, 1.32]
    await page.getByTestId('focus-zoom-in').click();
    await page.mouse.move(480, 440);
    await page.mouse.wheel(0, -300);
    const zoomedState = await page.evaluate(() =>
      window.__alpha?.getWorldState?.()
    );
    expect(zoomedState?.focusZoom).toBeLessThan(1.0);
    expect(zoomedState?.focusZoom).toBeGreaterThanOrEqual(0.72);

    // Toggle axial GLB cutaway & switch finish
    await page.getByTestId('focus-cutaway-btn').click();
    await expect(page.getByTestId('focus-cutaway-btn')).toHaveAttribute(
      'aria-pressed',
      'true'
    );
    await page.getByTestId('focus-finish-titanium').click();
    await expect(page.getByTestId('focus-finish-titanium')).toHaveAttribute(
      'aria-pressed',
      'true'
    );

    // Cycle via ArrowRight inside inspection -> Nomad Pro, then Escape -> restores Nomad Pro in gallery!
    await page.keyboard.press('ArrowRight');
    await expect(focusPanel).toContainText('ALPHA Nomad Pro');
    await page.keyboard.press('Escape');
    await expect(focusPanel).toBeHidden({ timeout: 10000 });
    await expect(page.getByTestId('exhibit-caption')).toContainText(
      'ALPHA Nomad Pro'
    );
    await expect(page.getByTestId('collection-indicator-count')).toHaveText(
      '02 / 08'
    );

    // 14 & 20. Scroll responsiveness & deterministic forward/reverse gallery exit & re-entry
    await page.evaluate(() => window.__alpha?.goTo('atelier', { immediate: true }));
    await expect(page.locator('[data-overlay="atelier"]')).toBeVisible({
      timeout: 8000,
    });
    await page.mouse.wheel(0, -900);
    await page.waitForTimeout(350);
    await page.evaluate(() => window.__alpha?.goTo('exhibition', { immediate: true }));
    await expect(page.locator('[data-overlay="exhibition"]')).toBeVisible({
      timeout: 8000,
    });

    expect(errors).toEqual([]);
  });

  test('Scenarios 10 & 11: Desktop automatic inspection return & pointer re-entry cancellation', async ({
    page,
  }) => {
    await page.setViewportSize({ width: 1366, height: 820 });
    await page.goto('/');
    await page.waitForFunction(() => Boolean(window.__alpha?.goTo), null, {
      timeout: 25000,
    });
    await page.evaluate(() => window.__alpha?.selectExhibit?.(4, true)); // Arc Cinema Bar
    await page.waitForTimeout(400);

    await page.getByTestId('exhibit-view-current').click();
    await expect(page.getByTestId('focus-panel')).toBeVisible({ timeout: 10000 });

    // Wait past 900ms grace period, enter inspection zone, then exit to top outer margin (y = 10)
    await page.waitForTimeout(1050);
    await page.mouse.move(500, 420);
    await page.waitForTimeout(120);
    await page.mouse.move(500, 10);
    await expect(page.getByTestId('focus-auto-returning')).toBeVisible({
      timeout: 3000,
    });

    // Scenario 11: Re-enter inspection zone -> cancels countdown!
    await page.mouse.move(500, 420);
    await expect(page.getByTestId('focus-auto-returning')).toBeHidden({
      timeout: 3000,
    });
    await page.waitForTimeout(1950);
    await expect(page.getByTestId('focus-panel')).toBeVisible();

    // Scenario 10: Exit again and allow controlled auto-return to complete -> restores Arc Cinema Bar!
    await page.mouse.move(500, 10);
    await expect(page.getByTestId('focus-auto-returning')).toBeVisible({
      timeout: 3000,
    });
    await expect(page.getByTestId('focus-panel')).toBeHidden({ timeout: 5000 });
    await expect(page.getByTestId('exhibit-caption')).toContainText(
      'ALPHA Arc Cinema Bar'
    );
  });

  test('Scenarios 12, 15, 16 & 17: Tablet & Mobile touch layouts, Reduced Motion mode, and Graceful Asset Failure handling', async ({
    browser,
  }) => {
    // 15a. Tablet (900×1100)
    const tabCtx = await browser.newContext({
      viewport: { width: 900, height: 1100 },
    });
    const tabPage = await tabCtx.newPage();
    await tabPage.goto('/');
    await tabPage.waitForFunction(() => Boolean(window.__alpha?.goTo), null, {
      timeout: 25000,
    });
    await tabPage.evaluate(() => window.__alpha?.goTo('exhibition', { immediate: true }));
    const tabState = await tabPage.evaluate(() =>
      window.__alpha?.getWorldState?.()
    );
    expect(tabState?.isTablet).toBe(true);
    expect(tabState?.isMobile).toBe(false);
    await tabCtx.close();

    // 12 & 15b. Mobile Touch (390×844) + Reduced Motion (16) + Simulated GLB Failure (17)
    const mobCtx = await browser.newContext({
      viewport: { width: 390, height: 844 },
      isMobile: true,
      hasTouch: true,
      reducedMotion: 'reduce',
    });
    const mobPage = await mobCtx.newPage();
    const unexpectedPageErrors: string[] = [];
    mobPage.on('pageerror', (e) => {
      if (!e.message.includes('iso_dock.glb')) {
        unexpectedPageErrors.push(e.message);
      }
    });

    // Scenario 17: Simulate a network failure on one GLB model and verify graceful boundary fallback
    await mobPage.route('**/models/iso_dock.glb', (route) => route.abort());

    await mobPage.goto('/');
    await mobPage.waitForFunction(() => Boolean(window.__alpha?.goTo), null, {
      timeout: 25000,
    });
    await mobPage.evaluate(() => window.__alpha?.goTo('exhibition', { immediate: true }));
    await expect(mobPage.getByTestId('exhibit-caption')).toContainText(
      'ALPHA Monolith 01'
    );

    // Navigate directly to the aborted product (index 7) and verify app & canvas remain alive!
    await mobPage.evaluate(() => window.__alpha?.selectExhibit?.(7, true));
    await expect(mobPage.getByTestId('exhibit-caption')).toContainText(
      'ALPHA Magnetic Iso-Dock & Strap'
    );
    await expect(mobPage.locator('canvas')).toBeVisible();

    // Enter mobile 360° inspection & return via explicit Back button
    await mobPage.evaluate(() => window.__alpha?.selectExhibit?.(0, true));
    await mobPage.getByTestId('exhibit-view-current').tap();
    await expect(mobPage.getByTestId('focus-panel')).toBeVisible({
      timeout: 10000,
    });
    await mobPage.getByTestId('focus-back-collection').tap();
    await expect(mobPage.getByTestId('focus-panel')).toBeHidden({
      timeout: 10000,
    });
    expect(unexpectedPageErrors).toEqual([]);
    await mobCtx.close();
  });
});
