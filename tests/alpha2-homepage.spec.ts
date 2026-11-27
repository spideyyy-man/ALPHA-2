import { test, expect } from '@playwright/test';

test.describe('ALPHA 2.0 Independent Homepage — End-to-End Verification', () => {
  test('1. Opening typography, muted-by-default sound toggle, and Skip Intro transition', async ({
    page,
  }) => {
    const errors: string[] = [];
    page.on('pageerror', (err) => errors.push(err.message));

    await page.goto('/');

    // Opening threshold & campaign headline present
    const opening = page.getByTestId('opening-sequence');
    await expect(opening).toBeVisible();
    await expect(page.getByTestId('campaign-headline')).toHaveAttribute(
      'aria-label',
      'HEAR THE UNSEEN.'
    );

    // Sound must be muted by default
    const soundBtn = page.getByTestId('sound-toggle');
    await expect(soundBtn).toHaveAttribute('aria-pressed', 'false');

    // Skip Intro transitions immediately to completed room + Scroll invitation
    await page.getByTestId('skip-intro-btn').click();
    await expect(opening).toBeHidden();
    await expect(page.getByTestId('scroll-invitation')).toContainText('SCROLL TO EXPLORE');

    // Sound toggle switches cleanly on and off
    await soundBtn.click();
    await expect(soundBtn).toHaveAttribute('aria-pressed', 'true');
    await soundBtn.click();
    await expect(soundBtn).toHaveAttribute('aria-pressed', 'false');

    expect(errors).toEqual([]);
  });

  test('2. Continuous scroll journey across all 5 installed products, live finishes, 3D inspection & purchase flow', async ({
    page,
  }) => {
    const errors: string[] = [];
    page.on('pageerror', (err) => errors.push(err.message));

    await page.setViewportSize({ width: 1440, height: 900 });
    await page.goto('/?skipIntro=1');

    const scrollToRatio = async (ratio: number) => {
      await page.evaluate((r) => {
        const max = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
        window.scrollTo({ top: max * r, behavior: 'auto' });
      }, ratio);
      await page.waitForTimeout(450);
    };

    const expectedSequence = [
      { ratio: 0.17, id: 'alpha-monolith-01', name: 'ALPHA Monolith 01', price: '$599' },
      { ratio: 0.35, id: 'alpha-arc-atmos', name: 'ALPHA Arc Cinema Bar', price: '$749' },
      { ratio: 0.53, id: 'alpha-terra-sub', name: 'ALPHA Terra Sub', price: '$499' },
      { ratio: 0.70, id: 'alpha-nomad-pro', name: 'ALPHA Nomad Pro', price: '$229' },
      {
        ratio: 0.855,
        id: 'alpha-iso-dock',
        name: 'ALPHA Magnetic Iso-Dock & Strap',
        price: '$79',
      },
    ];

    for (const stop of expectedSequence) {
      await scrollToRatio(stop.ratio);
      await expect(page.getByTestId(`product-focus-${stop.id}`)).toBeVisible();
      await expect(page.getByTestId('focused-product-name')).toHaveText(stop.name);
      await expect(page.getByTestId('focused-product-price')).toHaveText(stop.price);
    }

    // Return to Stop 01 (Monolith 01) and verify Left-3D drag rotation, zoom, reset, finish change & specs modal
    await scrollToRatio(0.17);
    const leftStage = page.getByTestId('left-product-stage');
    const stageBox = await leftStage.boundingBox();
    expect(stageBox).not.toBeNull();
    // Verify Left stage occupies the Left side of the desktop viewport
    expect(stageBox!.x).toBeLessThan(200);
    expect(stageBox!.width).toBeGreaterThan(500);

    // Drag horizontally across the Left 3D stage to rotate product
    await page.mouse.move(stageBox!.x + 220, stageBox!.y + 240);
    await page.mouse.down();
    await page.mouse.move(stageBox!.x + 380, stageBox!.y + 220, { steps: 8 });
    await page.mouse.up();

    // Reset button appears when inspecting
    const resetBtn = page.getByTestId('reset-view-btn');
    await expect(resetBtn).toBeVisible();
    await page.getByTestId('zoom-in-btn').click();
    await resetBtn.click();
    await expect(resetBtn).toBeHidden();

    // Switch live finish to Sandstone Titanium
    await page.getByTestId('finish-swatch-titanium').click();
    await expect(page.getByTestId('active-finish-label')).toContainText('Sandstone Titanium');

    // Open & close full technical dossier modal
    await page.getByTestId('open-specs-btn').click();
    await expect(page.getByTestId('product-specs-modal')).toContainText('320W Peak Bi-Amplified');
    await page.getByTestId('close-specs-btn').click();

    // Add Monolith 01 ($599) to Residence Bag and complete demo allocation
    await page.getByTestId('add-to-bag-btn').click();
    await expect(page.getByTestId('residence-bag-drawer')).toBeVisible();
    await expect(page.getByTestId('bag-subtotal')).toHaveText('$599');
    await page.getByTestId('checkout-submit-btn').click();
    await expect(page.getByTestId('order-receipt')).toContainText('RESERVATION CONFIRMED');

    expect(errors).toEqual([]);
  });

  test('3. Closing catalog discovery, reduced-motion mode, mobile viewport, and 2D fallback', async ({
    page,
  }) => {
    // Closing catalog shows the 3 remaining catalog products
    await page.setViewportSize({ width: 1440, height: 900 });
    await page.goto('/?motion=reduced');
    // Reduced motion skips intro automatically
    await expect(page.getByTestId('scroll-invitation')).toBeVisible();

    await page.evaluate(() => {
      window.scrollTo(0, document.documentElement.scrollHeight);
    });
    await page.waitForTimeout(450);

    const closing = page.getByTestId('homepage-closing');
    await expect(closing).toBeVisible();
    await expect(page.getByTestId('closing-card-alpha-studio-duo')).toContainText(
      'ALPHA Reference Duo'
    );
    await expect(page.getByTestId('closing-card-alpha-titan-800')).toContainText(
      'ALPHA Titan 800'
    );
    await expect(page.getByTestId('closing-card-alpha-pulse-mini')).toContainText(
      'ALPHA Pulse Go'
    );

    // Mobile responsive layout (390x844)
    await page.setViewportSize({ width: 390, height: 844 });
    await page.goto('/?skipIntro=1');
    await page.evaluate(() => {
      const max = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
      window.scrollTo(0, max * 0.17);
    });
    await page.waitForTimeout(450);
    await expect(page.getByTestId('focused-product-name')).toHaveText('ALPHA Monolith 01');

    // Non-WebGL / 2D Editorial fallback mode
    await page.goto('/?fallback=2d');
    await expect(page.getByTestId('editorial-fallback-view')).toBeVisible();
    await expect(page.getByTestId('editorial-fallback-view')).toContainText('HEAR THE UNSEEN.');
  });
});
