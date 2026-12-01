import { lazy, Suspense, useCallback, useEffect, useState } from 'react';
import {
  CATALOG_PRODUCTS,
  CatalogProduct,
  FinishId,
  PRODUCT_MAP,
} from './catalog/products';
import { CollectionsPage } from './collections/CollectionsPage';
import { useCommerce } from './commerce/useCommerce';
import {
  scrollToStop,
  setScrollProgress,
  startIntroAndAssembly,
  useTimelineSnapshot,
} from './homepage/timeline/assemblyController';
import { EditorialFallbackView } from './homepage/ui/EditorialFallbackView';
import { FutureDestinationId, HeaderBar } from './homepage/ui/HeaderBar';
import { HomepageClosing } from './homepage/ui/HomepageClosing';
import {
  DestinationPreviewModal,
  ProductSpecsModal,
} from './homepage/ui/ModalsAndSheets';
import { OpeningSequence } from './homepage/ui/OpeningSequence';
import { ProductFocusEditorial } from './homepage/ui/ProductFocusEditorial';
import { ResidenceBagDrawer } from './homepage/ui/ResidenceBagDrawer';
import { ScrollInvitationOverlay } from './homepage/ui/ScrollInvitationOverlay';
import { ProductDestinationPage } from './product/ProductDestinationPage';
import {
  detectInitialQualityTier,
  detectReducedMotion,
  detectWebGLAvailable,
  QUALITY_PRESETS,
} from './rendering/quality';
import { useAppRouter } from './router/useAppRouter';

const ListeningRoomCanvas = lazy(() =>
  import('./homepage/scene/ListeningRoomCanvas').then((m) => ({
    default: m.ListeningRoomCanvas,
  }))
);

const StudioProductStage = lazy(() =>
  import('./rendering/StudioProductStage').then((m) => ({
    default: m.StudioProductStage,
  }))
);

export function App() {
  const { route, goHome, goCollections, goProduct } = useAppRouter();
  const timeline = useTimelineSnapshot();
  const commerce = useCommerce();

  const [isFallback2D, setIsFallback2D] = useState<boolean>(() => !detectWebGLAvailable());
  const [qualityTier] = useState(() => detectInitialQualityTier());
  const [specsProduct, setSpecsProduct] = useState<CatalogProduct | null>(null);
  const [previewDest, setPreviewDest] = useState<FutureDestinationId | null>(null);

  const [selectedFinishes, setSelectedFinishes] = useState<Record<string, FinishId>>(() =>
    Object.fromEntries(CATALOG_PRODUCTS.map((p) => [p.id, p.defaultFinish]))
  );

  const handleSelectFinish = useCallback((productId: string, finish: FinishId) => {
    setSelectedFinishes((prev) => ({ ...prev, [productId]: finish }));
  }, []);

  // Initialize Homepage Opening + Room Assembly only when on the Homepage route
  useEffect(() => {
    if (route.page !== 'home' || isFallback2D) return;
    const params = new URLSearchParams(window.location.search);
    const hash = window.location.hash;
    const hasStopHash = hash.startsWith('#stop-');
    const skipImmediately =
      detectReducedMotion() || params.get('skipIntro') === '1' || hasStopHash;

    startIntroAndAssembly(skipImmediately);

    if (hasStopHash) {
      const idx = Number(hash.replace('#stop-', ''));
      if (!Number.isNaN(idx) && idx >= 0 && idx < 5) {
        const timer = window.setTimeout(() => scrollToStop(idx), 120);
        return () => window.clearTimeout(timer);
      }
    }
  }, [route.page, isFallback2D]);

  // Bind scroll listener strictly when on the Homepage 3D route (zero scroll listeners on Collections!)
  useEffect(() => {
    if (route.page !== 'home' || isFallback2D) return;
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
  }, [route.page, isFallback2D]);

  const { lastAddedToast, dismissToast } = commerce;
  useEffect(() => {
    if (!lastAddedToast) return;
    const id = window.setTimeout(() => dismissToast(), 2400);
    return () => window.clearTimeout(id);
  }, [lastAddedToast, dismissToast]);

  const quality = QUALITY_PRESETS[qualityTier];

  // Dedicated Studio Booth Route for deterministic 2K WebP GLB portrait rendering
  if (route.page === 'studio-booth') {
    const boothProduct = PRODUCT_MAP[route.productId] ?? CATALOG_PRODUCTS[0];
    return (
      <div className="fixed inset-0 bg-[#111316]">
        <Suspense fallback={<div className="fixed inset-0 bg-[#111316]" />}>
          <StudioProductStage
            product={boothProduct}
            finish={boothProduct.defaultFinish}
            quality={QUALITY_PRESETS.high}
            boothAngle={route.angle}
            className="h-full w-full"
          />
        </Suspense>
      </div>
    );
  }

  const activeHeaderPage: 'home' | 'collections' | 'product' =
    route.page === 'collections'
      ? 'collections'
      : route.page === 'product'
        ? 'product'
        : 'home';

  return (
    <div className="relative min-h-screen bg-[#0D0F11] text-[#F5F1E9]">
      <HeaderBar
        activePage={activeHeaderPage}
        timeline={timeline}
        bagCount={commerce.totalCount}
        onOpenBag={() => commerce.setIsBagOpen(true)}
        onNavigateHome={goHome}
        onNavigateCollections={() => goCollections()}
        onNavigateProduct={goProduct}
        onOpenDestination={(dest) => {
          if (dest === 'collections') {
            goCollections();
          } else {
            setPreviewDest(dest);
          }
        }}
        isFallback2D={isFallback2D}
        onToggleFallback2D={() => setIsFallback2D((v) => !v)}
      />

      {route.page === 'collections' ? (
        <CollectionsPage
          initialCategory={route.initialCategory}
          selectedFinishes={selectedFinishes}
          onSelectFinish={handleSelectFinish}
          onAddToBag={commerce.addItem}
          onNavigateProduct={goProduct}
          onNavigateHomeStop={goHome}
        />
      ) : route.page === 'product' ? (
        <ProductDestinationPage
          product={PRODUCT_MAP[route.productId] ?? CATALOG_PRODUCTS[0]}
          selectedFinish={
            selectedFinishes[route.productId] ??
            (PRODUCT_MAP[route.productId] ?? CATALOG_PRODUCTS[0]).defaultFinish
          }
          onSelectFinish={handleSelectFinish}
          onAddToBag={commerce.addItem}
          onNavigateCollections={goCollections}
          onNavigateProduct={goProduct}
          onNavigateHomeStop={goHome}
          isFallback2D={isFallback2D}
          quality={quality}
        />
      ) : isFallback2D ? (
        <EditorialFallbackView
          selectedFinishes={selectedFinishes}
          onSelectFinish={handleSelectFinish}
          onAddToBag={commerce.addItem}
          onOpenSpecs={(prod) => setSpecsProduct(prod)}
        />
      ) : (
        <>
          <Suspense fallback={<div className="fixed inset-0 bg-[#0D0F11]" aria-hidden="true" />}>
            <ListeningRoomCanvas
              quality={quality}
              selectedFinishes={selectedFinishes}
              onContextLostFallback={() => setIsFallback2D(true)}
            />
          </Suspense>

          <OpeningSequence timeline={timeline} />
          <ScrollInvitationOverlay timeline={timeline} />

          <ProductFocusEditorial
            timeline={timeline}
            selectedFinishes={selectedFinishes}
            onSelectFinish={handleSelectFinish}
            onAddToBag={commerce.addItem}
            onOpenSpecs={(prod) => setSpecsProduct(prod)}
            onNavigateProduct={goProduct}
          />

          <HomepageClosing
            timeline={timeline}
            onNavigateCollections={() => goCollections()}
            onOpenDestination={(dest) => {
              if (dest === 'collections') {
                goCollections();
              } else {
                setPreviewDest(dest);
              }
            }}
          />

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
