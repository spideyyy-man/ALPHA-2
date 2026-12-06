import { test, expect } from '@playwright/test';

test.describe('ALPHA 2.0 — FUTURE DESIGN SYSTEM: Homepage + Circular Spatial Collections', () => {
  test('1. Monumental Future opening without concentric circles, hidden navbar, skip intro & sound toggle', async ({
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

  test('2. Future Homepage 5-product choreography, alternating Left/Right spatial editorial, Future finishes & reservation', async ({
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

    await scrollToStopPlateau(0);
    const dragHint = page.getByTestId('drag-hint');
    await expect(dragHint).toBeVisible();

    const interactiveStage = page.getByTestId('product-interactive-stage');
    const stageBox = await interactiveStage.boundingBox();
    expect(stageBox).not.toBeNull();

    await page.mouse.move(stageBox!.x + 240, stageBox!.y + 260);
    await page.mouse.down();
    await page.mouse.move(stageBox!.x + 410, stageBox!.y + 240, { steps: 8 });
    await page.mouse.up();

    await expect(dragHint).toBeHidden();
    const resetBtn = page.getByTestId('reset-view-btn');
    await expect(resetBtn).toBeVisible();
    await resetBtn.click();
    await expect(resetBtn).toBeHidden();

    await page.getByTestId('finish-swatch-frost').click();
    await expect(page.getByTestId('active-finish-label')).toHaveText('Ceramic Frost');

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

  test('3. Future spatial finale, reduced motion, mobile portrait & 2D fallback', async ({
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
    await expect(closing).toContainText('Engineered sound conceived as spatial architecture.');
    await expect(page.getByTestId('closing-collections-link')).toBeVisible();

    await page.setViewportSize({ width: 390, height: 844 });
    await page.goto('/?skipIntro=1&instantChoreo=1', { waitUntil: 'domcontentloaded' });
    await page.waitForFunction(
      () => Boolean((window as unknown as { __ALPHA2_ROOM_READY__?: boolean }).__ALPHA2_ROOM_READY__),
      null,
      { polling: 100, timeout: 25000 }
    );
    const mobTarget = 0.06 + 0.54 * 0.172;
    await page.evaluate((r) => {
      const max = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
      window.scrollTo(0, max * r);
    }, mobTarget);
    await page.waitForTimeout(300);
    await expect(page.getByTestId('focused-product-name')).toHaveText('ALPHA Monolith 01');

    await page.goto('/?fallback=2d');
    await expect(page.getByTestId('editorial-fallback-view')).toBeVisible();
    await expect(page.getByTestId('editorial-fallback-view')).toContainText('HEAR THE UNSEEN.');
  });

  test('4. Circular 3D Spatial Collections (/collections): Overview -> All 8 Products -> Stage Focus -> 360° Inspect -> Return to Orbit', async ({
    page,
  }) => {
    const errors: string[] = [];
    page.on('pageerror', (err) => errors.push(err.message));

    await page.setViewportSize({ width: 1440, height: 900 });
    await page.goto('/?motion=reduced', { waitUntil: 'domcontentloaded' });
    await page.evaluate(() => window.scrollTo(0, document.documentElement.scrollHeight));
    await page.waitForTimeout(250);

    // Bridge from Homepage Closing -> Circular Spatial Collections
    await page.getByTestId('closing-collections-link').click();
    await expect(page).toHaveURL(/\/collections$/);

    const orbitRoot = page.getByTestId('spatial-orbit-collections');
    await expect(orbitRoot).toBeVisible();
    await expect(orbitRoot).toHaveAttribute('data-orbit-mode', 'overview');

    await page.waitForFunction(
      () => Boolean((window as unknown as { __ALPHA2_ORBIT_READY__?: boolean }).__ALPHA2_ORBIT_READY__),
      null,
      { polling: 100, timeout: 25000 }
    );

    // Verify all 8 verified products & prices around the circular spatial orbit
    const expectedOrbitStations: [string, string, string][] = [
      ['alpha-monolith-01', 'ALPHA Monolith 01', '$599'],
      ['alpha-studio-duo', 'ALPHA Reference Duo', '$1,149'],
      ['alpha-arc-atmos', 'ALPHA Arc Cinema Bar', '$749'],
      ['alpha-terra-sub', 'ALPHA Terra Sub', '$499'],
      ['alpha-titan-800', 'ALPHA Titan 800', '$849'],
      ['alpha-nomad-pro', 'ALPHA Nomad Pro', '$229'],
      ['alpha-pulse-mini', 'ALPHA Pulse Go', '$129'],
      ['alpha-iso-dock', 'ALPHA Magnetic Iso-Dock & Strap', '$79'],
    ];

    for (const [id, fullName, price] of expectedOrbitStations) {
      await page.getByTestId(`orbit-station-${id}`).click();
      await expect(page.getByTestId('orbit-discover-name')).toHaveText(fullName);
      await expect(orbitRoot).toContainText(price);
    }

    // Focus Pulse Go Stage -> Inspect 360° -> Return to Editorial -> Return to Full Orbit
    await page.getByTestId('orbit-station-alpha-pulse-mini').click();
    await page.getByTestId('orbit-enter-stage-btn').click();
    await expect(orbitRoot).toHaveAttribute('data-orbit-mode', 'focus');
    await expect(page.getByTestId('orbit-focused-product-name')).toHaveText('ALPHA Pulse Go');
    await expect(page.getByTestId('orbit-focused-product-price')).toHaveText('$129');

    // Live finish switch on focused stage
    await page.getByTestId('orbit-finish-cyan').click();
    await expect(orbitRoot).toContainText('Ion Cyan');

    // Enter 360° Stage Inspection & drag-rotate
    await page.getByTestId('enter-360-inspect-btn').click();
    await expect(orbitRoot).toHaveAttribute('data-orbit-mode', 'inspect360');
    await expect(page.getByTestId('orbit-360-hud')).toBeVisible();

    const vp = page.getByTestId('orbit-3d-viewport');
    const box = await vp.boundingBox();
    expect(box).not.toBeNull();
    await page.mouse.move(box!.x + box!.width * 0.5, box!.y + box!.height * 0.5);
    await page.mouse.down();
    await page.mouse.move(box!.x + box!.width * 0.5 + 150, box!.y + box!.height * 0.5, {
      steps: 8,
    });
    await page.mouse.up();

    await page.getByTestId('exit-360-inspect-btn').click();
    await expect(orbitRoot).toHaveAttribute('data-orbit-mode', 'focus');

    // Return to Orbit preserves selection context (Pulse Go remains active front stage)
    await page.getByTestId('return-to-orbit-btn').click();
    await expect(orbitRoot).toHaveAttribute('data-orbit-mode', 'overview');
    await expect(page.getByTestId('orbit-discover-name')).toHaveText('ALPHA Pulse Go');

    expect(errors).toEqual([]);
  });

  test('5. Individual Product Destination routes (/products/:id), Listening Room bridge & mobile touch orbit', async ({
    page,
  }) => {
    const errors: string[] = [];
    page.on('pageerror', (err) => errors.push(err.message));

    await page.setViewportSize({ width: 1440, height: 900 });
    await page.goto('/products/alpha-studio-duo', { waitUntil: 'domcontentloaded' });
    await expect(page.getByTestId('product-destination-alpha-studio-duo')).toBeVisible();
    await expect(page.getByTestId('destination-product-headline')).toHaveText('ALPHA Reference Duo');
    await expect(page.getByTestId('destination-product-price')).toHaveText('$1,149');
    await expect(page.getByTestId('product-destination-alpha-studio-duo')).toContainText(
      'Key Engineering Advantages'
    );

    await page.getByTestId('back-to-collections-btn').click();
    await expect(page).toHaveURL(/\/collections$/);
    await expect(page.getByTestId('spatial-orbit-collections')).toBeVisible();

    // Navigate back to Homepage Listening Room from Header
    await page.getByTestId('nav-listening-room-link').click();
    await expect(page).toHaveURL(/\/$/);

    // Mobile 390x844 Circular Spatial Orbit verification
    await page.setViewportSize({ width: 390, height: 844 });
    await page.goto('/collections', { waitUntil: 'domcontentloaded' });
    const orbitRoot = page.getByTestId('spatial-orbit-collections');
    await expect(orbitRoot).toBeVisible();
    await expect(orbitRoot).toHaveAttribute('data-orbit-mode', 'overview');

    await page.getByTestId('orbit-enter-stage-btn').click();
    await expect(orbitRoot).toHaveAttribute('data-orbit-mode', 'focus');
    await expect(page.getByTestId('orbit-focused-product-name')).toHaveText('ALPHA Monolith 01');

    const overflow = await page.evaluate(
      () => document.documentElement.scrollWidth > window.innerWidth + 1
    );
    expect(overflow).toBe(false);

    await page.getByTestId('return-to-orbit-btn').click();
    await expect(orbitRoot).toHaveAttribute('data-orbit-mode', 'overview');

    expect(errors).toEqual([]);
  });
});
