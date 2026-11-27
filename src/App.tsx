import { lazy, Suspense, useCallback, useEffect, useState } from 'react';
import {
  CATALOG_PRODUCTS,
  CatalogProduct,
  FinishId,
  ROOM_PRODUCT_PLACEMENTS,
} from './catalog/products';
import { useCommerce } from './commerce/useCommerce';
import {
  detectInitialQualityTier,
  detectReducedMotion,
  detectWebGLAvailable,
  QUALITY_PRESETS,
  QualityTier,
} from './rendering/quality';
import {
  scrollToStop,
  setScrollProgress,
  startIntroAndAssembly,
  useTimelineSnapshot,
} from './homepage/timeline/assemblyController';
import { FutureDestinationId, HeaderBar } from './homepage/ui/HeaderBar';

const ListeningRoomCanvas = lazy(() =>
  import('./homepage/scene/ListeningRoomCanvas').then((m) => ({
    default: m.ListeningRoomCanvas,
  }))
);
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

export function App() {
  const timeline = useTimelineSnapshot();
  const commerce = useCommerce();

  const [isFallback2D, setIsFallback2D] = useState<boolean>(() => !detectWebGLAvailable());
  const [qualityTier, setQualityTier] = useState<QualityTier>(() => detectInitialQualityTier());
  const [specsProduct, setSpecsProduct] = useState<CatalogProduct | null>(null);
  const [previewDest, setPreviewDest] = useState<FutureDestinationId | null>(null);

  const [selectedFinishes, setSelectedFinishes] = useState<Record<string, FinishId>>(() =>
    Object.fromEntries(CATALOG_PRODUCTS.map((p) => [p.id, p.defaultFinish]))
  );

  const handleSelectFinish = useCallback((productId: string, finish: FinishId) => {
    setSelectedFinishes((prev) => ({ ...prev, [productId]: finish }));
  }, []);

  // Launch Phase 2 Opening Typography -> Phase 4 Parallel Assembly on initial load
  // (Automatically completes immediately when prefers-reduced-motion or ?skipIntro=1 is active)
  useEffect(() => {
    if (isFallback2D) return;
    const params = new URLSearchParams(window.location.search);
    const skipImmediately =
      detectReducedMotion() || params.get('skipIntro') === '1';
    startIntroAndAssembly(skipImmediately);
  }, [isFallback2D]);

  // Continuous scroll-driven progress sync (never hijacks or traps native browser scroll)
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

  // Auto-dismiss brief bag confirmation toast
  const { lastAddedToast, dismissToast } = commerce;
  useEffect(() => {
    if (!lastAddedToast) return;
    const id = window.setTimeout(() => dismissToast(), 2600);
    return () => window.clearTimeout(id);
  }, [lastAddedToast, dismissToast]);

  const quality = QUALITY_PRESETS[qualityTier];

  return (
    <div className="relative min-h-screen bg-[#11100f] text-[#f2ede4]">
      {/* Persistent Independent ALPHA 2.0 Header */}
      <HeaderBar
        timeline={timeline}
        bagCount={commerce.totalCount}
        onOpenBag={() => commerce.setIsBagOpen(true)}
        onOpenDestination={(dest) => setPreviewDest(dest)}
        isFallback2D={isFallback2D}
        onToggleFallback2D={() => setIsFallback2D((v) => !v)}
        qualityTier={qualityTier}
        onChangeQuality={(tier) => setQualityTier(tier)}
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
          {/* Persistent Photorealistic 3D Residential Listening Room */}
          <Suspense fallback={<div className="fixed inset-0 bg-[#11100f]" aria-hidden="true" />}>
            <ListeningRoomCanvas
              quality={quality}
              selectedFinishes={selectedFinishes}
              onContextLostFallback={() => setIsFallback2D(true)}
            />
          </Suspense>

          {/* Phase 2 & 4: Campaign Typography Opening + Parallel Assembly Telemetry */}
          <OpeningSequence timeline={timeline} />

          {/* Phase 6: Understated "SCROLL TO EXPLORE" Invitation */}
          <ScrollInvitationOverlay timeline={timeline} />

          {/* Phase 8: Left-3D Interactive Stage + Right-Side Editorial Product Folio */}
          <ProductFocusEditorial
            timeline={timeline}
            selectedFinishes={selectedFinishes}
            onSelectFinish={handleSelectFinish}
            onAddToBag={commerce.addItem}
            onOpenSpecs={(prod) => setSpecsProduct(prod)}
            savedIds={commerce.savedIds}
            onToggleSaved={commerce.toggleSaved}
          />

          {/* Subtle Right-Edge Vertical Architectural Chapter Rail */}
          {timeline.phase === 'ready' && !timeline.isClosingSection && (
            <div
              aria-hidden="true"
              className="fixed right-3 top-1/2 z-20 hidden -translate-y-1/2 flex-col items-center gap-2.5 xl:flex"
            >
              {ROOM_PRODUCT_PLACEMENTS.map((stop) => {
                const isAct = timeline.activeStopIndex === stop.stopIndex;
                return (
                  <button
                    key={stop.productId}
                    type="button"
                    tabIndex={-1}
                    onClick={() => scrollToStop(stop.stopIndex)}
                    title={`Stop 0${stop.stopIndex + 1}`}
                    className={`w-1 rounded-full transition-all ${
                      isAct
                        ? 'h-7 bg-[#e4c391]'
                        : 'h-2.5 bg-white/20 hover:bg-white/45'
                    }`}
                  />
                );
              })}
            </div>
          )}

          {/* Phase 9: Closing Composition & Extended Catalog Discovery */}
          <HomepageClosing
            timeline={timeline}
            selectedFinishes={selectedFinishes}
            onSelectFinish={handleSelectFinish}
            onAddToBag={commerce.addItem}
            onOpenSpecs={(prod) => setSpecsProduct(prod)}
            onOpenDestination={(dest) => setPreviewDest(dest)}
            onOpenBag={() => commerce.setIsBagOpen(true)}
          />

          {/* Native Continuous Scroll Runway (860vh gives calm, silky camera glides & dwell plateaus) */}
          <main
            data-testid="scroll-runway"
            aria-label="ALPHA Listening Room Scroll Journey"
            className="relative z-10 pointer-events-none"
            style={{ height: '860vh' }}
          />
        </>
      )}

      {/* Modals & Acquisition Bag Drawer */}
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

      {/* Subtle status confirmation toast */}
      {commerce.lastAddedToast && !commerce.isBagOpen && (
        <div
          role="status"
          className="fixed bottom-6 left-1/2 z-50 -translate-x-1/2 rounded-full border border-[#e4c391]/40 bg-[#191714]/95 px-5 py-2.5 text-xs text-[#f2ede4] shadow-xl backdrop-blur-md"
        >
          {commerce.lastAddedToast}
        </div>
      )}
    </div>
  );
}
