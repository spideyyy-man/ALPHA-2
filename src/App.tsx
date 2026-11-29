import { lazy, Suspense, useCallback, useEffect, useState } from 'react';
import {
  CATALOG_PRODUCTS,
  CatalogProduct,
  FinishId,
} from './catalog/products';
import { useCommerce } from './commerce/useCommerce';
import {
  detectInitialQualityTier,
  detectReducedMotion,
  detectWebGLAvailable,
  QUALITY_PRESETS,
} from './rendering/quality';
import {
  setScrollProgress,
  startIntroAndAssembly,
  useTimelineSnapshot,
} from './homepage/timeline/assemblyController';
import { FutureDestinationId, HeaderBar } from './homepage/ui/HeaderBar';
import { OpeningSequence } from './homepage/ui/OpeningSequence';
import { ScrollInvitationOverlay } from './homepage/ui/ScrollInvitationOverlay';
import { ProductFocusEditorial } from './homepage/ui/ProductFocusEditorial';
import { HomepageClosing } from './homepage/ui/HomepageClosing';
import { ResidenceBagDrawer } from './homepage/ui/ResidenceBagDrawer';
import {
  DestinationPreviewModal,
  ProductSpecsModal,
} from './homepage/ui/ModalsAndSheets';
import { EditorialFallbackView } from './homepage/ui/EditorialFallbackView';

const ListeningRoomCanvas = lazy(() =>
  import('./homepage/scene/ListeningRoomCanvas').then((m) => ({
    default: m.ListeningRoomCanvas,
  }))
);

export function App() {
  const timeline = useTimelineSnapshot();
  const commerce = useCommerce();

  const [isFallback2D, setIsFallback2D] = useState<boolean>(() => !detectWebGLAvailable());
  // Adaptive rendering quality operates silently in the background (Part 10 & Part 14)
  const [qualityTier] = useState(() => detectInitialQualityTier());
  const [specsProduct, setSpecsProduct] = useState<CatalogProduct | null>(null);
  const [previewDest, setPreviewDest] = useState<FutureDestinationId | null>(null);

  const [selectedFinishes, setSelectedFinishes] = useState<Record<string, FinishId>>(() =>
    Object.fromEntries(CATALOG_PRODUCTS.map((p) => [p.id, p.defaultFinish]))
  );

  const handleSelectFinish = useCallback((productId: string, finish: FinishId) => {
    setSelectedFinishes((prev) => ({ ...prev, [productId]: finish }));
  }, []);

  useEffect(() => {
    if (isFallback2D) return;
    const params = new URLSearchParams(window.location.search);
    const skipImmediately =
      detectReducedMotion() || params.get('skipIntro') === '1';
    startIntroAndAssembly(skipImmediately);
  }, [isFallback2D]);

  useEffect(() => {
    if (isFallback2D) return;
    const syncScroll = () => {
      const maxScroll = Math.max(
        1,
        document.documentElement.scrollHeight - window.innerHeight
      );
      setScrollProgress(window.scrollY / maxScroll);
    };

    syncScroll();
    window.addEventListener('scroll', syncScroll, { passive: true });
    window.addEventListener('resize', syncScroll, { passive: true });
    return () => {
      window.removeEventListener('scroll', syncScroll);
      window.removeEventListener('resize', syncScroll);
    };
  }, [isFallback2D]);

  const { lastAddedToast, dismissToast } = commerce;
  useEffect(() => {
    if (!lastAddedToast) return;
    const id = window.setTimeout(() => dismissToast(), 2400);
    return () => window.clearTimeout(id);
  }, [lastAddedToast, dismissToast]);

  const quality = QUALITY_PRESETS[qualityTier];

  return (
    <div className="relative min-h-screen bg-[#111619] text-[#F0EEE8]">
      {/* Minimal Brand Navigation (Hidden during Stage 00 & 01 initial arrival) */}
      <HeaderBar
        timeline={timeline}
        bagCount={commerce.totalCount}
        onOpenBag={() => commerce.setIsBagOpen(true)}
        onOpenDestination={(dest) => setPreviewDest(dest)}
        isFallback2D={isFallback2D}
        onToggleFallback2D={() => setIsFallback2D((v) => !v)}
      />

      {isFallback2D ? (
        <EditorialFallbackView
          selectedFinishes={selectedFinishes}
          onSelectFinish={handleSelectFinish}
          onAddToBag={commerce.addItem}
          onOpenSpecs={(prod) => setSpecsProduct(prod)}
        />
      ) : (
        <>
          <Suspense fallback={<div className="fixed inset-0 bg-[#111619]" aria-hidden="true" />}>
            <ListeningRoomCanvas
              quality={quality}
              selectedFinishes={selectedFinishes}
              onContextLostFallback={() => setIsFallback2D(true)}
            />
          </Suspense>

          {/* Stage 00 & Stage 01: Atmospheric Arrival & Centered Integrated Typography */}
          <OpeningSequence timeline={timeline} />

          {/* Part 4: Subtle Editorial Scroll Invitation */}
          <ScrollInvitationOverlay timeline={timeline} />

          {/* Parts 6, 7 & 8: Left Sculptural 3D Stage + Right Center-Origin Editorial Surface */}
          <ProductFocusEditorial
            timeline={timeline}
            selectedFinishes={selectedFinishes}
            onSelectFinish={handleSelectFinish}
            onAddToBag={commerce.addItem}
            onOpenSpecs={(prod) => setSpecsProduct(prod)}
          />

          {/* Part 11: Coherent Architectural Brand Finale */}
          <HomepageClosing
            timeline={timeline}
            onOpenDestination={(dest) => setPreviewDest(dest)}
          />

          {/* Continuous Scroll Journey Runway */}
          <main
            data-testid="scroll-runway"
            aria-label="ALPHA Continuous Listening Room Journey"
            className="pointer-events-none relative z-10"
            style={{ height: '980vh' }}
          />
        </>
      )}

      <ResidenceBagDrawer
        isOpen={commerce.isBagOpen}
        onClose={() => commerce.setIsBagOpen(false)}
        items={commerce.items}
        subtotal={commerce.subtotal}
        receipt={commerce.receipt}
        onClearReceipt={() => commerce.setReceipt(null)}
        onUpdateQuantity={commerce.updateQuantity}
        onRemoveItem={commerce.removeItem}
        onSubmitDemoOrder={commerce.submitDemoOrder}
      />

      <ProductSpecsModal
        product={specsProduct}
        selectedFinish={
          specsProduct
            ? selectedFinishes[specsProduct.id] ?? specsProduct.defaultFinish
            : 'carbon'
        }
        onClose={() => setSpecsProduct(null)}
        onAddToBag={commerce.addItem}
      />

      <DestinationPreviewModal
        destination={previewDest}
        onClose={() => setPreviewDest(null)}
      />
    </div>
  );
}
