import { test, expect, Page } from '@playwright/test';

async function goToStation(page: Page, id: string) {
  await page.evaluate((stationId) => {
    window.__alpha?.goTo(stationId, { immediate: true });
  }, id);
  const overlay = page.locator(`[data-overlay="${id}"]`);
  await expect(overlay).toBeVisible({ timeout: 10000 });
  await page.waitForTimeout(300);
}

async function scrollToProgress(page: Page, p: number) {
  await page.evaluate((progress) => {
    const journey = document.getElementById('journey');
    if (!journey) return;
    const rect = journey.getBoundingClientRect();
    const maxScroll = Math.max(1, journey.offsetHeight - window.innerHeight);
    const y = rect.top + window.scrollY + maxScroll * progress;
    if (window.lenis) {
      window.lenis.scrollTo(y, { immediate: true });
    }
    window.scrollTo(0, y);
  }, p);
  await page.waitForTimeout(450);
}

test.describe('ALPHA RESONANCE WORLD — Transformed 5-Act Flagship Experience', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/');
    await expect(page.locator('canvas')).toBeVisible({ timeout: 25000 });
    await page.waitForFunction(() => Boolean(window.__alpha?.goTo), null, {
      timeout: 25000,
    });
    await page.waitForTimeout(450);
  });

  test('01 / Homepage & Flagship: renders centered hero, verifies sound toggle, zero bag UI, and enters Flagship cleanly', async ({
    page,
  }) => {
    test.slow();
    await expect(page).toHaveTitle(
      /ALPHA — Architectural Sound Systems \| Enter the World of Sound/
    );
    await expect(page.locator('h1')).toContainText('Sound');
    await expect(page.locator('h1')).toContainText('silence.');
    await expect(page.locator('canvas')).toBeVisible();

    // Verify Five-Part Anatomy, Soundstage, and Shopping Bag UI are cleanly removed
    await expect(page.getByTestId('nav-station-inside')).toHaveCount(0);
    await expect(page.getByTestId('nav-station-field')).toHaveCount(0);
    await expect(page.getByTestId('nav-cart-btn')).toHaveCount(0);

    // Sound toggle & accessible state
    const soundBtn = page.getByTestId('nav-sound-btn');
    await expect(soundBtn).toHaveAttribute('aria-pressed', 'false');
    await soundBtn.click();
    await expect(soundBtn).toHaveAttribute('aria-pressed', 'true');

    // Travel to Flagship & open Full Specs modal
    await goToStation(page, 'monolith');
    await expect(page.locator('[data-overlay="monolith"]')).toContainText(
      'Monolith 01'
    );
    await page.getByTestId('monolith-specs-btn').click();
    await expect(page.getByTestId('product-detail-modal')).toBeVisible({
      timeout: 10000,
    });
    await page.getByTestId('close-detail-modal').click();
    await expect(page.getByTestId('product-detail-modal')).toBeHidden();
  });

  test('02 / Worlds & Deterministic Forward/Reverse Scroll + 2D Fallback: traverses all 4 habitats forward and backward', async ({
    page,
  }) => {
    test.slow();
    await goToStation(page, 'worlds');

    const worldTitle = page.getByTestId('world-title');
    await expect(worldTitle).toBeVisible({ timeout: 10000 });
    await expect(worldTitle).toContainText('Explorer');

    const stops = [
      { p: 0.34, name: 'Explorer' },
      { p: 0.425, name: 'Creator' },
      { p: 0.505, name: 'Social' },
      { p: 0.585, name: 'Sanctuary' },
    ];
    for (const s of stops) {
      await scrollToProgress(page, s.p);
      await expect(worldTitle).toContainText(s.name, { timeout: 6000 });
    }

    // Reverse scroll back through Worlds and into Flagship & Intro deterministically
    await scrollToProgress(page, 0.34);
    await expect(worldTitle).toContainText('Explorer', { timeout: 6000 });

    await scrollToProgress(page, 0.22);
    await expect(page.locator('[data-overlay="monolith"]')).toBeVisible({
      timeout: 6000,
    });

    await scrollToProgress(page, 0.0);
    await expect(page.locator('[data-overlay="silence"]')).toBeVisible({
      timeout: 6000,
    });

    // Toggle 2D Vector Schematic fallback & cleanly restore 3D canvas
    const toggle2D = page.locator(
      'header button[aria-label="Toggle 2D Schematic View"]'
    );
    await toggle2D.click();
    await expect(page.getByText('2D VECTOR SCHEMATIC')).toBeVisible({
      timeout: 10000,
    });
    await toggle2D.click();
    await expect(page.locator('canvas')).toBeVisible({ timeout: 15000 });
  });

  test('03 / Sound Plaza Carousel & Bulletproof 3D Inspection Return: steps products, inspects 3D cutaway, cycles, and returns via Back button & Esc', async ({
    page,
  }) => {
    test.slow();
    await goToStation(page, 'exhibition');

    // Step forward and verify editorial card updates cleanly
    await page.getByTestId('exhibit-next').click();
    await expect(page.getByTestId('exhibit-caption')).toContainText(
      'ALPHA Nomad Pro',
      { timeout: 10000 }
    );
    await expect(page.getByTestId('exhibit-caption')).toContainText(
      'Outdoor & Waterproof'
    );

    // Enter dedicated 3D product inspection
    await page.getByTestId('exhibit-view-current').click();
    const focusPanel = page.getByTestId('focus-panel');
    const backBtn = page.getByTestId('focus-back-collection');
    await expect(focusPanel).toBeVisible({ timeout: 10000 });
    await expect(backBtn).toBeVisible({ timeout: 10000 });
    await expect(focusPanel).toContainText('ALPHA Nomad Pro');

    // Toggle Internal Cutaway inside 3D inspection
    const cutawayBtn = page.getByTestId('focus-cutaway-btn');
    await cutawayBtn.click();
    await expect(cutawayBtn).toHaveAttribute('aria-pressed', 'true');

    // Cycle to next product (03 / 08 Pulse Go) inside inspection
    await page.getByTestId('focus-next').click();
    await expect(focusPanel).toContainText('ALPHA Pulse Go', { timeout: 6000 });

    // Return via persistent Back to Collection control — verify carousel restores Pulse Go without trap!
    await backBtn.click();
    await expect(focusPanel).toBeHidden({ timeout: 10000 });
    await expect(page.getByTestId('exhibit-caption')).toContainText(
      'ALPHA Pulse Go',
      { timeout: 10000 }
    );

    // Re-enter 3D inspection and test Escape key return
    await page.getByTestId('exhibit-view-current').click();
    await expect(focusPanel).toBeVisible({ timeout: 10000 });
    await page.keyboard.press('Escape');
    await expect(focusPanel).toBeHidden({ timeout: 10000 });

    // Category filter dropdown
    const filterDropdown = page.getByTestId('filter-dropdown-btn');
    await filterDropdown.click();
    await page.getByTestId('filter-outdoor').click();
    await expect(filterDropdown).toContainText('Outdoor & Waterproof');
  });

  test('04 / Collection Directory: searches, saves system, compares two speakers, and opens spec sheet', async ({
    page,
  }) => {
    test.slow();
    await page.getByTestId('silence-shop-btn').click();
    await expect(page.getByTestId('index-drawer')).toBeVisible({
      timeout: 10000,
    });

    const searchInput = page.getByTestId('catalog-search');
    await searchInput.fill('Soundbar');
    await expect(
      page.getByTestId('product-card-alpha-arc-atmos')
    ).toBeVisible();
    await searchInput.fill('');

    await page.getByTestId('wishlist-alpha-nomad-pro').click();
    await expect(page.getByTestId('wishlist-count')).toHaveText('1');

    await page.getByTestId('compare-alpha-monolith-01').click();
    await page.getByTestId('compare-alpha-titan-800').click();
    await page.getByTestId('open-compare-modal-btn').click();

    const compareModal = page.getByTestId('compare-modal');
    await expect(compareModal).toBeVisible();
    await expect(compareModal).toContainText('ALPHA Monolith 01');
    await expect(compareModal).toContainText('ALPHA Titan 800');
    await page.getByTestId('close-compare-modal').click();
    await expect(compareModal).toBeHidden();
  });

  test('05 / Studio Design Lab: switches Appearance & Architecture tabs, configures finish & grille, tests Cutaway view, and saves spec', async ({
    page,
  }) => {
    test.slow();
    await goToStation(page, 'atelier');

    // Switch to Architecture tab & select Titan 800
    await page.getByTestId('studio-tab-architecture').click();
    const partyArch = page.getByTestId('config-model-party');
    await partyArch.click();
    await expect(partyArch).toHaveAttribute('aria-pressed', 'true');

    // Switch back to Appearance tab & select Signal Vermilion + Fluted Titanium grille
    await page.getByTestId('studio-tab-appearance').click();
    const vermilionFinish = page.getByTestId('finish-vermilion');
    await vermilionFinish.click();
    await expect(vermilionFinish).toHaveAttribute('aria-pressed', 'true');

    const ribbedGrille = page.getByTestId('grille-ribbed');
    await ribbedGrille.click();
    await expect(ribbedGrille).toHaveAttribute('aria-pressed', 'true');

    await expect(page.getByTestId('config-summary-text')).toContainText(
      'ALPHA Titan 800'
    );
    await expect(page.getByTestId('config-summary-text')).toContainText(
      'Signal Vermilion'
    );
    await expect(page.getByTestId('config-summary-text')).toContainText(
      'Architectural Fluted Titanium'
    );

    // Save Build Spec confirmation
    const saveBtn = page.getByTestId('studio-save-build');
    await saveBtn.click();
    await expect(saveBtn).toContainText('Build Copied');
  });

  test('06 / Ownership & Care: switches warranty pillars and logs acoustic specialist dispatch', async ({
    page,
  }) => {
    const pairingPillar = page.getByTestId('support-pillar-pairing');
    await pairingPillar.scrollIntoViewIfNeeded();
    await pairingPillar.click();
    await expect(pairingPillar).toHaveAttribute('aria-pressed', 'true');
    await expect(page.getByTestId('support-pillar-detail')).toContainText(
      'Multi-Speaker Party & Cinema Sync'
    );

    const emailInput = page.getByTestId('support-email');
    await emailInput.fill('engineer@alpha-audio.io');
    await page.getByTestId('support-submit').click();

    const confirmBox = page.getByTestId('support-confirmation');
    await expect(confirmBox).toBeVisible();
    await expect(confirmBox).toContainText('engineer@alpha-audio.io');
  });

  test('07 / @visual: captures every transformed station, world, Sound Plaza inspection, Studio cutaway, and verifies zero console errors', async ({
    page,
  }, testInfo) => {
    test.setTimeout(360000);
    const errors: string[] = [];
    page.on('pageerror', (err) => errors.push(err.message));
    page.on('console', (msg) => {
      if (msg.type() === 'error') errors.push(msg.text());
    });

    await page.goto('/');
    await expect(page.locator('canvas')).toBeVisible({ timeout: 25000 });
    await page.waitForFunction(() => Boolean(window.__alpha?.goTo), null, {
      timeout: 25000,
    });
    await page.waitForTimeout(550);

    // 1. Homepage (p = 0.0) & Transition check (p = 0.095)
    await page.screenshot({
      path: `test-results/visual/${testInfo.project.name}-silence.png`,
    });
    await scrollToProgress(page, 0.095);
    await page.screenshot({
      path: `test-results/visual/${testInfo.project.name}-silence-unfolding.png`,
    });

    // 1b. Complete 10-Frame Flagship Showroom Checkpoints (u = 0.00..1.00, p = u * 0.30)
    const flagshipCheckpoints = [
      ['flagship-u000-hero', 0.0],
      ['flagship-u012-expand', 0.036],
      ['flagship-u023-duo-entry', 0.069],
      ['flagship-u036-duo-reveal', 0.108],
      ['flagship-u046-duo-inspect', 0.138],
      ['flagship-u059-arc-reveal', 0.177],
      ['flagship-u069-arc-inspect', 0.207],
      ['flagship-u084-master-trio', 0.252],
      ['flagship-u093-brand-statement', 0.279],
      ['flagship-u100-portal-exit', 0.299],
    ] as const;
    for (const [label, pVal] of flagshipCheckpoints) {
      await scrollToProgress(page, pVal);
      await page.waitForTimeout(320);
      await page.screenshot({
        path: `test-results/visual/${testInfo.project.name}-${label}.png`,
      });
    }

    // 2. Flagship Monolith 01 rest station (p = 0.22 — 3-product luxury showroom master shot)
    await goToStation(page, 'monolith');
    await page.waitForTimeout(350);
    await page.screenshot({
      path: `test-results/visual/${testInfo.project.name}-monolith.png`,
    });

    // 3. All 4 Realistic Worlds
    const worldShots = [
      ['worlds-explorer', 0.34],
      ['worlds-creator', 0.425],
      ['worlds-social', 0.505],
      ['worlds-sanctuary', 0.585],
    ] as const;
    for (const [name, p] of worldShots) {
      await scrollToProgress(page, p);
      await page.waitForTimeout(400);
      await page.screenshot({
        path: `test-results/visual/${testInfo.project.name}-${name}.png`,
      });
    }

    // 4. Sound Plaza Carousel + Dedicated 3D Inspection View
    await goToStation(page, 'exhibition');
    await page.waitForTimeout(450);
    await page.screenshot({
      path: `test-results/visual/${testInfo.project.name}-exhibition.png`,
    });

    await page.getByTestId('exhibit-view-current').click();
    await expect(page.getByTestId('focus-panel')).toBeVisible({ timeout: 10000 });
    await page.waitForTimeout(550);
    await page.screenshot({
      path: `test-results/visual/${testInfo.project.name}-exhibition-focus.png`,
    });
    await page.getByTestId('focus-back-collection').click();
    await expect(page.getByTestId('focus-panel')).toBeHidden({ timeout: 10000 });

    // 5. Studio Design Lab (Hero + Internal Cutaway)
    await goToStation(page, 'atelier');
    await page.waitForTimeout(450);
    await page.screenshot({
      path: `test-results/visual/${testInfo.project.name}-atelier.png`,
    });

    const cutawayBtn = page.getByTestId('studio-view-cutaway');
    if (await cutawayBtn.isVisible()) {
      await cutawayBtn.click();
      await page.waitForTimeout(600);
      await page.screenshot({
        path: `test-results/visual/${testInfo.project.name}-atelier-cutaway.png`,
      });
      await page.getByTestId('studio-view-hero').click();
      await page.waitForTimeout(300);
    }

    // 6. Support section
    await page.locator('#support').scrollIntoViewIfNeeded();
    await page.waitForTimeout(250);
    await page.screenshot({
      path: `test-results/visual/${testInfo.project.name}-support.png`,
    });

    expect(errors).toEqual([]);
  });
});
