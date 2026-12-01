import { test, expect } from '@playwright/test';

test.describe('ALPHA 2.0 V2 Premium Homepage Refinement — Acceptance Suite', () => {
  test('1. Monumental opening without concentric gradients, hidden navbar, skip intro, and sound toggle', async ({
    page,
  }) => {
    const errors: string[] = [];
    page.on('pageerror', (err) => errors.push(err.message));

    await page.goto('/', { waitUntil: 'domcontentloaded' });

    const opening = page.getByTestId('opening-sequence');
    await expect(opening).toBeVisible();
    await expect(page.getByTestId('campaign-headline')).toHaveAttribute(
      'aria-label',
      'HEAR THE UNSEEN.'
    );

    // Verify opening has zero radial-gradient concentric circle backgrounds
    const hasRadialCircle = await opening.evaluate((el) => {
      const children = Array.from(el.querySelectorAll('*'));
      return children.some((c) =>
        getComputedStyle(c).backgroundImage.includes('radial-gradient(circle')
      );
    });
    expect(hasRadialCircle).toBe(false);

    const soundBtn = page.getByTestId('sound-toggle');
    await expect(soundBtn).toHaveAttribute('aria-pressed', 'false');

    await page.getByTestId('skip-intro-btn').click();
    await expect(opening).toBeHidden();
    await expect(page.getByTestId('scroll-invitation')).toContainText('SCROLL TO EXPLORE');

    await soundBtn.click();
    await expect(soundBtn).toHaveAttribute('aria-pressed', 'true');
    await soundBtn.click();
    await expect(soundBtn).toHaveAttribute('aria-pressed', 'false');

    expect(errors).toEqual([]);
  });

  test('2. Independent time-driven product departure, alternating Left/Right choreography, interactive inspection & commerce', async ({
    page,
  }) => {
    const errors: string[] = [];
    page.on('pageerror', (err) => errors.push(err.message));

    await page.bringToFront();
    await page.setViewportSize({ width: 1440, height: 900 });
    await page.goto('/?skipIntro=1&instantChoreo=1', { waitUntil: 'domcontentloaded' });
    await page.waitForFunction(
      () => Boolean((window as unknown as { __ALPHA2_ROOM_READY__?: boolean }).__ALPHA2_ROOM_READY__),
      null,
      { polling: 100, timeout: 25000 }
    );

    const scrollToStopPlateau = async (stopIndex: number) => {
      const ratio = 0.06 + stopIndex * 0.172 + 0.54 * 0.172;
      await page.evaluate((r) => {
        const max = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
        window.scrollTo({ top: max * r, behavior: 'auto' });
      }, ratio);
      await page.waitForTimeout(260);
    };

    const expectedProducts = [
      {
        idx: 0,
        id: 'alpha-monolith-01',
        name: 'ALPHA Monolith 01',
        price: '$599',
        heroSide: 'left',
        editorialSide: 'right',
      },
      {
        idx: 1,
        id: 'alpha-arc-atmos',
        name: 'ALPHA Arc Cinema Bar',
        price: '$749',
        heroSide: 'right',
        editorialSide: 'left',
      },
      {
        idx: 2,
        id: 'alpha-terra-sub',
        name: 'ALPHA Terra Sub',
        price: '$499',
        heroSide: 'left',
        editorialSide: 'right',
      },
      {
        idx: 3,
        id: 'alpha-nomad-pro',
        name: 'ALPHA Nomad Pro',
        price: '$229',
        heroSide: 'right',
        editorialSide: 'left',
      },
      {
        idx: 4,
        id: 'alpha-iso-dock',
        name: 'ALPHA Magnetic Iso-Dock & Strap',
        price: '$79',
        heroSide: 'left',
        editorialSide: 'right',
      },
    ];

    for (const stop of expectedProducts) {
      await scrollToStopPlateau(stop.idx);
      const focusEl = page.getByTestId(`product-focus-${stop.id}`);
      await expect(focusEl).toBeVisible();
      await expect(focusEl).toHaveAttribute('data-hero-side', stop.heroSide);
      await expect(focusEl).toHaveAttribute('data-editorial-side', stop.editorialSide);
      await expect(page.getByTestId('focused-product-name')).toHaveText(stop.name);
      await expect(page.getByTestId('focused-product-price')).toHaveText(stop.price);
    }

    // Return to Monolith 01 and verify manual 3D drag inspection, reset, finish atelier, specs & reservation
    await scrollToStopPlateau(0);
    const dragHint = page.getByTestId('drag-hint');
    await expect(dragHint).toBeVisible();

    const interactiveStage = page.getByTestId('product-interactive-stage');
    const stageBox = await interactiveStage.boundingBox();
    expect(stageBox).not.toBeNull();
    expect(stageBox!.x).toBeLessThan(160);
    expect(stageBox!.width).toBeGreaterThan(520);

    await page.mouse.move(stageBox!.x + 240, stageBox!.y + 260);
    await page.mouse.down();
    await page.mouse.move(stageBox!.x + 410, stageBox!.y + 240, { steps: 8 });
    await page.mouse.up();

    await expect(dragHint).toBeHidden();
    const resetBtn = page.getByTestId('reset-view-btn');
    await expect(resetBtn).toBeVisible();
    await resetBtn.click();
    await expect(resetBtn).toBeHidden();

    await page.getByTestId('finish-swatch-titanium').click();
    await expect(page.getByTestId('active-finish-label')).toHaveText('Raw Titanium');

    await page.getByTestId('open-specs-btn').click();
    await expect(page.getByTestId('product-specs-modal')).toContainText('320W Peak Bi-Amplified');
    await page.getByTestId('close-specs-btn').click();

    await page.getByTestId('add-to-bag-btn').click();
    await expect(page.getByTestId('residence-bag-drawer')).toBeVisible();
    await expect(page.getByTestId('bag-subtotal')).toHaveText('$599');
    await page.getByTestId('checkout-submit-btn').click();
    await expect(page.getByTestId('order-receipt')).toContainText('RESERVATION CONFIRMED');

    expect(errors).toEqual([]);
  });

  test('3. Coherent architectural finale, reduced motion, mobile portrait & 2D fallback', async ({
    page,
  }) => {
    await page.setViewportSize({ width: 1440, height: 900 });
    await page.goto('/?motion=reduced');
    await expect(page.getByTestId('scroll-invitation')).toBeVisible();

    await page.evaluate(() => {
      window.scrollTo(0, document.documentElement.scrollHeight);
    });
    await page.waitForTimeout(300);

    const closing = page.getByTestId('homepage-closing');
    await expect(closing).toBeVisible();
    await expect(closing).toContainText('Sound conceived as permanent architecture.');
    await expect(page.getByTestId('closing-collections-link')).toBeVisible();

    // Mobile portrait (390x844)
    await page.setViewportSize({ width: 390, height: 844 });
    await page.goto('/?skipIntro=1&instantChoreo=1');
    const mobTarget = 0.06 + 0.54 * 0.172;
    await page.evaluate((r) => {
      const max = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
      window.scrollTo(0, max * r);
    }, mobTarget);
    await page.waitForTimeout(300);
    await expect(page.getByTestId('focused-product-name')).toHaveText('ALPHA Monolith 01');

    // Non-WebGL 2D editorial fallback
    await page.goto('/?fallback=2d');
    await expect(page.getByTestId('editorial-fallback-view')).toBeVisible();
    await expect(page.getByTestId('editorial-fallback-view')).toContainText('HEAR THE UNSEEN.');
  });

  test('4. Phase 2 Collections: Homepage->Collections bridge, all 8 verified products/prices, filters, empty-state reset & comparison', async ({
    page,
  }) => {
    const errors: string[] = [];
    page.on('pageerror', (err) => errors.push(err.message));

    await page.setViewportSize({ width: 1440, height: 900 });
    await page.goto('/?motion=reduced', { waitUntil: 'domcontentloaded' });
    await page.evaluate(() => window.scrollTo(0, document.documentElement.scrollHeight));
    await page.waitForTimeout(250);

    // Navigate from Homepage Closing -> /collections
    await page.getByTestId('closing-collections-link').click();
    await expect(page).toHaveURL(/\/collections$/);
    await expect(page.getByTestId('collections-hero-headline')).toContainText(
      'Designed to be heard.'
    );

    // Verify all 8 baseline products & exact recorded prices
    const expectedCatalog: [string, string][] = [
      ['alpha-monolith-01', '$599'],
      ['alpha-nomad-pro', '$229'],
      ['alpha-pulse-mini', '$129'],
      ['alpha-titan-800', '$849'],
      ['alpha-arc-atmos', '$749'],
      ['alpha-terra-sub', '$499'],
      ['alpha-studio-duo', '$1,149'],
      ['alpha-iso-dock', '$79'],
    ];

    await expect(page.getByTestId('catalog-result-count')).toContainText('Showing 8 of 8');
    for (const [id, price] of expectedCatalog) {
      await expect(page.getByTestId(`catalog-item-${id}`)).toBeVisible();
      await expect(page.getByTestId(`catalog-price-${id}`)).toHaveText(price);
    }

    // Category filtering + intentional empty state + 1-click reset
    await page.getByTestId('category-tab-cinema-sub').click();
    await expect(page.getByTestId('catalog-result-count')).toContainText('Showing 2 of 8');

    await page.getByTestId('toggle-refinements-btn').click();
    await page.getByTestId('filter-finish-olive').click();
    await expect(page.getByTestId('catalog-empty-state')).toBeVisible();
    await page.getByTestId('reset-filters-btn').click();
    await expect(page.getByTestId('catalog-result-count')).toContainText('Showing 8 of 8');

    // Domain-smart side-by-side comparison (speaker vs non-transducer accessory)
    await page.getByTestId('compare-toggle-alpha-monolith-01').click();
    await page.getByTestId('compare-toggle-alpha-iso-dock').click();
    await page.getByTestId('open-comparison-btn').click();

    const sheet = page.getByTestId('comparison-sheet');
    await expect(sheet).toBeVisible();
    await expect(page.getByTestId('compare-col-alpha-monolith-01')).toContainText(
      '36 Hz — 24,000 Hz'
    );
    await expect(page.getByTestId('compare-col-alpha-iso-dock')).toContainText(
      'Non-transducer isolation'
    );
    await page.getByTestId('close-comparison-btn').click();
    await expect(sheet).toBeHidden();

    expect(errors).toEqual([]);
  });

  test('5. Phase 2D Product Destination routes (/products/:id), compatible system links & mobile zero-overflow', async ({
    page,
  }) => {
    const errors: string[] = [];
    page.on('pageerror', (err) => errors.push(err.message));

    await page.setViewportSize({ width: 1440, height: 900 });
    await page.goto('/collections', { waitUntil: 'domcontentloaded' });

    await page.getByTestId('explore-product-alpha-studio-duo').click();
    await expect(page).toHaveURL(/\/products\/alpha-studio-duo$/);
    await expect(page.getByTestId('product-destination-alpha-studio-duo')).toBeVisible();
    await expect(page.getByTestId('destination-product-price')).toHaveText('$1,149');
    await expect(page.getByTestId('destination-finish-label')).toHaveText('Brushed Brass');

    await page.getByTestId('dest-finish-titanium').click();
    await expect(page.getByTestId('destination-finish-label')).toHaveText('Raw Titanium');

    // Navigate back to Collections via breadcrumb
    await page.getByTestId('back-to-collections-btn').click();
    await expect(page).toHaveURL(/\/collections$/);

    // Mobile Collections layout (390x844) — verify zero horizontal overflow & readable hierarchy
    await page.setViewportSize({ width: 390, height: 844 });
    await page.waitForTimeout(200);
    const hasOverflow = await page.evaluate(
      () => document.documentElement.scrollWidth > window.innerWidth + 1
    );
    expect(hasOverflow).toBe(false);
    await expect(page.getByTestId('collections-hero-headline')).toBeVisible();

    expect(errors).toEqual([]);
  });
});
