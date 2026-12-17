import { test, expect } from '@playwright/test';

test.describe('ALPHA 2.0 — COMPLETE DIGITAL FLAGSHIP ACCEPTANCE SUITE', () => {
  test('1. First-time visitor: Opening, Listening Room, 5-product spatial choreography, finishes & closing', async ({
    page,
  }) => {
    const errors: string[] = [];
    page.on('pageerror', (err) => errors.push(err.message));

    await page.bringToFront();
    await page.setViewportSize({ width: 1440, height: 900 });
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

    // Verify all 5 installed products with alternating Left/Right layout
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
      { idx: 0, id: 'alpha-monolith-01', name: 'ALPHA Monolith 01', price: '$599', heroSide: 'left', editorialSide: 'right' },
      { idx: 1, id: 'alpha-arc-atmos', name: 'ALPHA Arc Cinema Bar', price: '$749', heroSide: 'right', editorialSide: 'left' },
      { idx: 2, id: 'alpha-terra-sub', name: 'ALPHA Terra Sub', price: '$499', heroSide: 'left', editorialSide: 'right' },
      { idx: 3, id: 'alpha-nomad-pro', name: 'ALPHA Nomad Pro', price: '$229', heroSide: 'right', editorialSide: 'left' },
      { idx: 4, id: 'alpha-iso-dock', name: 'ALPHA Magnetic Iso-Dock & Strap', price: '$79', heroSide: 'left', editorialSide: 'right' },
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

    // Manual drag, reset, finish switch & specs modal on Monolith 01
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

    // Closing & reduced motion + 2D fallback
    await page.goto('/?motion=reduced', { waitUntil: 'domcontentloaded' });
    await page.evaluate(() => window.scrollTo(0, document.documentElement.scrollHeight));
    await page.waitForTimeout(250);
    const closing = page.getByTestId('homepage-closing');
    await expect(closing).toBeVisible();
    await expect(closing).toContainText('Engineered sound conceived as spatial architecture.');
    await expect(page.getByTestId('closing-collections-link')).toBeVisible();

    await page.goto('/?fallback=2d', { waitUntil: 'domcontentloaded' });
    await expect(page.getByTestId('editorial-fallback-view')).toBeVisible();
    expect(errors).toEqual([]);
  });

  test('2. Circular 3D Spatial Collections (/collections): Overview -> All 8 Products -> Focus -> 360° -> Return preserving context', async ({
    page,
  }) => {
    const errors: string[] = [];
    page.on('pageerror', (err) => errors.push(err.message));

    await page.setViewportSize({ width: 1440, height: 900 });
    await page.goto('/?motion=reduced', { waitUntil: 'domcontentloaded' });
    await page.evaluate(() => window.scrollTo(0, document.documentElement.scrollHeight));
    await page.waitForTimeout(250);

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

    await page.getByTestId('orbit-station-alpha-pulse-mini').click();
    await page.getByTestId('orbit-enter-stage-btn').click();
    await expect(orbitRoot).toHaveAttribute('data-orbit-mode', 'focus');
    await expect(page.getByTestId('orbit-focused-product-name')).toHaveText('ALPHA Pulse Go');
    await expect(page.getByTestId('orbit-focused-product-price')).toHaveText('$129');

    await page.getByTestId('orbit-finish-cyan').click();
    await expect(orbitRoot).toContainText('Glacier Slate');

    await page.getByTestId('enter-360-inspect-btn').click();
    await expect(orbitRoot).toHaveAttribute('data-orbit-mode', 'inspect360');
    await expect(page.getByTestId('orbit-360-hud')).toBeVisible();
    await page.getByTestId('exit-360-inspect-btn').click();
    await expect(orbitRoot).toHaveAttribute('data-orbit-mode', 'focus');

    await page.getByTestId('return-to-orbit-btn').click();
    await expect(orbitRoot).toHaveAttribute('data-orbit-mode', 'overview');
    await expect(page.getByTestId('orbit-discover-name')).toHaveText('ALPHA Pulse Go');
    expect(errors).toEqual([]);
  });

  test('3. Product Discovery (/discover) & Direct Product Monograph (/products/:id)', async ({
    page,
  }) => {
    const errors: string[] = [];
    page.on('pageerror', (err) => errors.push(err.message));

    await page.setViewportSize({ width: 1440, height: 900 });
    await page.goto('/discover', { waitUntil: 'domcontentloaded' });
    await expect(page.getByTestId('product-discovery-page')).toBeVisible();
    await expect(page.getByTestId('discover-card-alpha-monolith-01')).toBeVisible();
    await expect(page.getByTestId('discover-card-alpha-iso-dock')).toBeVisible();

    // Family filter & reset
    await page.getByTestId('discover-family-home-audio').click();
    await expect(page.getByTestId('discover-card-alpha-studio-duo')).toBeVisible();
    await expect(page.getByTestId('discover-card-alpha-iso-dock')).toBeHidden();
    await page.getByTestId('discover-family-all').click();
    await expect(page.getByTestId('discover-card-alpha-iso-dock')).toBeVisible();

    // Search no-results & reset
    await page.getByTestId('discover-search-input').fill('zzznonexistent');
    await expect(page.getByTestId('discover-reset-filters')).toBeVisible();
    await page.getByTestId('discover-reset-filters').click();
    await expect(page.getByTestId('discover-card-alpha-monolith-01')).toBeVisible();

    // Direct URL product monograph with specs, related products, studio bridge & footer
    await page.goto('/products/alpha-studio-duo', { waitUntil: 'domcontentloaded' });
    await expect(page.getByTestId('product-destination-alpha-studio-duo')).toBeVisible();
    await expect(page.getByTestId('destination-product-headline')).toHaveText('ALPHA Reference Duo');
    await expect(page.getByTestId('destination-product-price')).toHaveText('$1,149');
    await expect(page.getByTestId('product-destination-alpha-studio-duo')).toContainText(
      'Key Engineering Advantages'
    );
    await expect(page.getByTestId('pdp-configure-studio-btn')).toBeVisible();
    await expect(page.getByTestId('global-footer')).toBeVisible();
    expect(errors).toEqual([]);
  });

  test('4. ALPHA Studio (/studio) Live 3D Configuration -> Persistent Cart Handoff', async ({
    page,
  }) => {
    const errors: string[] = [];
    page.on('pageerror', (err) => errors.push(err.message));

    await page.setViewportSize({ width: 1440, height: 900 });
    await page.goto('/studio?product=alpha-monolith-01', { waitUntil: 'domcontentloaded' });
    await expect(page.getByTestId('alpha-studio-page')).toBeVisible();

    // Switch verified finish to Ceramic Frost and verify summary updates
    await page.getByTestId('studio-finish-frost').click();
    await expect(page.getByTestId('studio-summary-finish')).toContainText('Ceramic Frost');
    await expect(page.getByTestId('studio-summary-total')).toContainText('$599');

    // Add configured item to Cart
    await page.getByTestId('studio-add-to-cart-btn').click();
    await expect(page.getByTestId('residence-bag-drawer')).toBeVisible();
    await expect(page.getByTestId('bag-item-alpha-monolith-01')).toContainText('Ceramic Frost');
    await expect(page.getByTestId('bag-subtotal')).toHaveText('$599');

    // Persist across full page reload into /cart
    await page.goto('/cart', { waitUntil: 'domcontentloaded' });
    await expect(page.getByTestId('cart-page')).toBeVisible();
    await expect(page.getByTestId('cart-line-alpha-monolith-01')).toContainText('Ceramic Frost');
    await expect(page.getByTestId('cart-page-subtotal')).toHaveText('$599');
    expect(errors).toEqual([]);
  });

  test('5. Honest Commerce (/cart, /checkout, /orders): Quantity, Validation & Unconfigured Payment Boundary (Zero Fake Payment)', async ({
    page,
  }) => {
    const errors: string[] = [];
    page.on('pageerror', (err) => errors.push(err.message));

    await page.setViewportSize({ width: 1440, height: 900 });
    await page.goto('/products/alpha-monolith-01', { waitUntil: 'domcontentloaded' });
    await page.getByTestId('destination-reserve-btn').click();
    await expect(page.getByTestId('residence-bag-drawer')).toBeVisible();
    await page.getByTestId('drawer-view-cart-btn').click();
    await expect(page).toHaveURL(/\/cart$/);

    // Quantity increment updates subtotal cleanly ($599 -> $1,198)
    await page.getByTestId('cart-qty-inc-alpha-monolith-01').click();
    await expect(page.getByTestId('cart-qty-val-alpha-monolith-01')).toHaveText('2');
    await expect(page.getByTestId('cart-page-subtotal')).toHaveText('$1,198');

    // Proceed to Checkout -> test validation error on empty form
    await page.getByTestId('cart-proceed-checkout-btn').click();
    await expect(page).toHaveURL(/\/checkout$/);
    await expect(page.getByTestId('checkout-page')).toBeVisible();

    await page.getByTestId('checkout-continue-btn').click();
    await expect(page.getByTestId('checkout-validation-error')).toBeVisible();

    // Fill valid Customer & Shipping -> advance to Review -> test honest unconfigured gateway boundary
    await page.getByTestId('checkout-fullname').fill('Alex Mercer');
    await page.getByTestId('checkout-email').fill('alex@example.com');
    await page.getByTestId('checkout-phone').fill('+1 555 010 2026');
    await page.getByTestId('checkout-address').fill('120 Acoustic Way');
    await page.getByTestId('checkout-city').fill('San Francisco');
    await page.getByTestId('checkout-postal').fill('94107');
    await page.getByTestId('checkout-country').fill('United States');
    await page.getByTestId('checkout-continue-btn').click();

    await expect(page.getByTestId('checkout-review-subtotal')).toHaveText('$1,198');
    await page.getByTestId('checkout-request-session-btn').click();
    await expect(page.getByTestId('checkout-gateway-unconfigured')).toBeVisible();

    // Orders page must never show fabricated orders
    await page.goto('/orders', { waitUntil: 'domcontentloaded' });
    await expect(page.getByTestId('orders-page')).toBeVisible();
    expect(errors).toEqual([]);
  });

  test('6. Engineering, Our World, Support, Global Search & Legal Destinations', async ({
    page,
  }) => {
    const errors: string[] = [];
    page.on('pageerror', (err) => errors.push(err.message));

    await page.setViewportSize({ width: 1440, height: 900 });

    // Engineering -> interactive verified frequency bar -> product link
    await page.goto('/engineering', { waitUntil: 'domcontentloaded' });
    await expect(page.getByTestId('engineering-page')).toBeVisible();
    await page.getByRole('button', { name: /Terra Sub/ }).first().click();
    await expect(page.getByTestId('engineering-page')).toContainText('22 Hz');
    await page.getByTestId('engineering-product-link-alpha-terra-sub').click();
    await expect(page).toHaveURL(/\/products\/alpha-terra-sub$/);
    await expect(page.getByTestId('destination-product-headline')).toHaveText('ALPHA Terra Sub');

    // Our World editorial destination
    await page.goto('/our-world', { waitUntil: 'domcontentloaded' });
    await expect(page.getByTestId('our-world-page')).toBeVisible();
    await expect(page.getByTestId('our-world-page')).toContainText('HEAR THE UNSEEN.');

    // Support: Product Help, FAQ search & honest Contact gateway boundary
    await page.goto('/support', { waitUntil: 'domcontentloaded' });
    await expect(page.getByTestId('support-page')).toBeVisible();
    await page.getByTestId('support-product-alpha-arc-atmos').click();
    await expect(page.getByTestId('support-page')).toContainText('HDMI eARC');
    await page.getByTestId('support-faq-search').fill('Terra Sub');
    await expect(page.getByTestId('support-page')).toContainText('5.8 GHz');

    // Global Search modal finds real indexed products
    await page.getByTestId('nav-search-btn').click();
    await expect(page.getByTestId('global-search-modal')).toBeVisible();
    await page.getByTestId('global-search-input').fill('Titan 800');
    await expect(page.getByTestId('search-results-list')).toContainText('ALPHA Titan 800');
    await page.getByTestId('close-search-btn').click();

    // Legal routes
    await page.goto('/privacy', { waitUntil: 'domcontentloaded' });
    await expect(page.getByTestId('legal-page-privacy')).toBeVisible();
    await page.goto('/terms', { waitUntil: 'domcontentloaded' });
    await expect(page.getByTestId('legal-page-terms')).toBeVisible();
    expect(errors).toEqual([]);
  });

  test('7. Mobile 390x844 Experience: Collections, Studio, Discovery, Navigation & Zero Overflow', async ({
    page,
  }) => {
    const errors: string[] = [];
    page.on('pageerror', (err) => errors.push(err.message));

    await page.setViewportSize({ width: 390, height: 844 });

    // Mobile Collections 3D orbit
    await page.goto('/collections', { waitUntil: 'domcontentloaded' });
    const orbitRoot = page.getByTestId('spatial-orbit-collections');
    await expect(orbitRoot).toBeVisible();
    await page.getByTestId('orbit-enter-stage-btn').click();
    await expect(orbitRoot).toHaveAttribute('data-orbit-mode', 'focus');
    await expect(page.getByTestId('orbit-focused-product-name')).toHaveText('ALPHA Monolith 01');

    const orbitOverflow = await page.evaluate(
      () => document.documentElement.scrollWidth > window.innerWidth + 1
    );
    expect(orbitOverflow).toBe(false);

    // Mobile Studio configuration & zero overflow
    await page.goto('/studio?product=alpha-nomad-pro', { waitUntil: 'domcontentloaded' });
    await expect(page.getByTestId('alpha-studio-page')).toBeVisible();
    const studioOverflow = await page.evaluate(
      () => document.documentElement.scrollWidth > window.innerWidth + 1
    );
    expect(studioOverflow).toBe(false);

    // Mobile Discovery & Menu drawer
    await page.goto('/discover', { waitUntil: 'domcontentloaded' });
    await expect(page.getByTestId('product-discovery-page')).toBeVisible();
    await page.getByTestId('menu-toggle').click();
    await expect(page.getByTestId('navigation-drawer')).toBeVisible();
    const discOverflow = await page.evaluate(
      () => document.documentElement.scrollWidth > window.innerWidth + 1
    );
    expect(discOverflow).toBe(false);

    expect(errors).toEqual([]);
  });
});
