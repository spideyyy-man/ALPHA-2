import { lazy, Suspense, useCallback, useEffect, useState } from 'react';
import {
  CATALOG_PRODUCTS,
  CatalogProduct,
  FinishId,
  PRODUCT_MAP,
} from './catalog/products';
import { useCommerce } from './commerce/useCommerce';
import {
  scrollToStop,
  setScrollProgress,
  startIntroAndAssembly,
  useTimelineSnapshot,
} from './homepage/timeline/assemblyController';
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
import {
  initMotionEngine,
  subscribeScrollMotion,
  syncLenisBounds,
} from './motion/motionEngine';
import { StudioCursor } from './motion/StudioCursor';
import {
  detectInitialQualityTier,
  detectReducedMotion,
  detectWebGLAvailable,
  QUALITY_PRESETS,
} from './rendering/quality';
import {
  RouteTransitionProvider,
  useRouteTransition,
} from './router/RouteTransitionProvider';
import { useAppRouter } from './router/useAppRouter';

// Route-level & 3D lazy code-splitting: keeps initial HTML entry 100% free of WebGL chunks!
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

const SpatialOrbitCollections = lazy(() =>
  import('./collections/SpatialOrbitCollections').then((m) => ({
    default: m.SpatialOrbitCollections,
  }))
);

const ProductDestinationPage = lazy(() =>
  import('./product/ProductDestinationPage').then((m) => ({
    default: m.ProductDestinationPage,
  }))
);

const EditorialFallbackView = lazy(() =>
  import('./homepage/ui/EditorialFallbackView').then((m) => ({
    default: m.EditorialFallbackView,
  }))
);

function AppShell() {
  const { route, goHome, goCollections, goProduct } = useAppRouter();
  const { transitionNavigate } = useRouteTransition();
  const timeline = useTimelineSnapshot();
  const commerce = useCommerce();

  const [isFallback2D, setIsFallback2D] = useState<boolean>(() => !detectWebGLAvailable());
  const [qualityTier] = useState(() => detectInitialQualityTier());
  const [specsProduct, setSpecsProduct] = useState<CatalogProduct | null>(null);
  const [previewDest, setPreviewDest] = useState<FutureDestinationId | null>(null);

  const [selectedFinishes, setSelectedFinishes] = useState<Record<string, FinishId>>(() =>
    Object.fromEntries(CATALOG_PRODUCTS.map((p) => [p.id, p.defaultFinish]))
  );

  // Boot unified Lenis + GSAP Ticker + Pointer Parallax Bus once per session
  useEffect(() => {
    return initMotionEngine();
  }, []);

  // Warm lazy route chunks in idle time so SPA transitions resolve instantaneously without blocking first paint
  useEffect(() => {
    const warm = () => {
      import('./collections/SpatialOrbitCollections').catch(() => {});
      import('./product/ProductDestinationPage').catch(() => {});
    };
    const id = window.setTimeout(warm, 900);
    return () => window.clearTimeout(id);
  }, []);

  const handleSelectFinish = useCallback((productId: string, finish: FinishId) => {
    setSelectedFinishes((prev) => ({ ...prev, [productId]: finish }));
  }, []);

  const navigateHomeWithVeil = useCallback(
    (stopIndex?: number) => {
      transitionNavigate(() => goHome(stopIndex), 'HOME', 'out');
    },
    [goHome, transitionNavigate]
  );

  const navigateCollectionsWithVeil = useCallback(
    (category?: string) => {
      transitionNavigate(() => goCollections(category), 'COLLECTIONS', 'in');
    },
    [goCollections, transitionNavigate]
  );

  const navigateProductWithVeil = useCallback(
    (productId: string) => {
      const title = PRODUCT_MAP[productId]?.shortTitle?.toUpperCase() || 'ALPHA';
      transitionNavigate(() => goProduct(productId), title, 'in');
    },
    [goProduct, transitionNavigate]
  );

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

  useEffect(() => {
    // Re-measure Lenis scroll bounds cleanly whenever route height changes
    const raf = requestAnimationFrame(() => syncLenisBounds());
    return () => cancelAnimationFrame(raf);
  }, [route.page, isFallback2D]);

  useEffect(() => {
    if (route.page !== 'home' || isFallback2D) return;
    const syncNativeScroll = () => {
      const maxScroll = Math.max(
        1,
        document.documentElement.scrollHeight - window.innerHeight
      );
      setScrollProgress(window.scrollY / maxScroll);
    };

    const unsubLenis = subscribeScrollMotion((state) => {
      setScrollProgress(state.progress);
    });

    syncNativeScroll();
    window.addEventListener('scroll', syncNativeScroll, { passive: true });
    window.addEventListener('resize', syncNativeScroll, { passive: true });
    return () => {
      unsubLenis();
      window.removeEventListener('scroll', syncNativeScroll);
      window.removeEventListener('resize', syncNativeScroll);
    };
  }, [route.page, isFallback2D]);

  const { lastAddedToast, dismissToast } = commerce;
  useEffect(() => {
    if (!lastAddedToast) return;
    const id = window.setTimeout(() => dismissToast(), 2400);
    return () => window.clearTimeout(id);
  }, [lastAddedToast, dismissToast]);

  const quality = QUALITY_PRESETS[qualityTier];

  if (route.page === 'studio-booth') {
    const boothProduct = PRODUCT_MAP[route.productId] ?? CATALOG_PRODUCTS[0];
    return (
      <div className="fixed inset-0 bg-[#0B0D12]">
        <Suspense fallback={<div className="fixed inset-0 bg-[#0B0D12]" />}>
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
    <div className="relative min-h-screen bg-[#08090C] text-[#F3F4F6]">
      {/* Subtle Photographic Film Grain Overlay (zero pointer interference) */}
      <div className="alpha-grain-overlay" aria-hidden="true" />
      <StudioCursor />

      <HeaderBar
        activePage={activeHeaderPage}
        timeline={timeline}
        bagCount={commerce.totalCount}
        onOpenBag={() => commerce.setIsBagOpen(true)}
        onNavigateHome={navigateHomeWithVeil}
        onNavigateCollections={() => navigateCollectionsWithVeil()}
        onNavigateProduct={navigateProductWithVeil}
        onOpenDestination={(dest) => {
          if (dest === 'collections') {
            navigateCollectionsWithVeil();
          } else {
            setPreviewDest(dest);
          }
        }}
        isFallback2D={isFallback2D}
        onToggleFallback2D={() => setIsFallback2D((v) => !v)}
      />

      {route.page === 'collections' ? (
        isFallback2D ? (
          <Suspense fallback={<div className="min-h-screen bg-[#08090C]" aria-hidden="true" />}>
            <EditorialFallbackView
              selectedFinishes={selectedFinishes}
              onSelectFinish={handleSelectFinish}
              onAddToBag={commerce.addItem}
              onOpenSpecs={(prod) => setSpecsProduct(prod)}
            />
          </Suspense>
        ) : (
          <Suspense fallback={<div className="fixed inset-0 bg-[#08090C]" aria-hidden="true" />}>
            <SpatialOrbitCollections
              initialCategory={route.initialCategory}
              selectedFinishes={selectedFinishes}
              onSelectFinish={handleSelectFinish}
              onAddToBag={commerce.addItem}
              onNavigateProduct={navigateProductWithVeil}
              onNavigateHomeStop={navigateHomeWithVeil}
            />
          </Suspense>
        )
      ) : route.page === 'product' ? (
        <Suspense fallback={<div className="min-h-screen bg-[#08090C]" aria-hidden="true" />}>
          <ProductDestinationPage
            product={PRODUCT_MAP[route.productId] ?? CATALOG_PRODUCTS[0]}
            selectedFinish={
              selectedFinishes[route.productId] ??
              (PRODUCT_MAP[route.productId] ?? CATALOG_PRODUCTS[0]).defaultFinish
            }
            onSelectFinish={handleSelectFinish}
            onAddToBag={commerce.addItem}
            onNavigateCollections={navigateCollectionsWithVeil}
            onNavigateProduct={navigateProductWithVeil}
            onNavigateHomeStop={navigateHomeWithVeil}
            isFallback2D={isFallback2D}
            quality={quality}
          />
        </Suspense>
      ) : isFallback2D ? (
        <Suspense fallback={<div className="min-h-screen bg-[#08090C]" aria-hidden="true" />}>
          <EditorialFallbackView
            selectedFinishes={selectedFinishes}
            onSelectFinish={handleSelectFinish}
            onAddToBag={commerce.addItem}
            onOpenSpecs={(prod) => setSpecsProduct(prod)}
          />
        </Suspense>
      ) : (
        <>
          <Suspense fallback={<div className="fixed inset-0 bg-[#08090C]" aria-hidden="true" />}>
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
            onNavigateProduct={navigateProductWithVeil}
          />

          <HomepageClosing
            timeline={timeline}
            onNavigateCollections={() => navigateCollectionsWithVeil()}
            onOpenDestination={(dest) => {
              if (dest === 'collections') {
                navigateCollectionsWithVeil();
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
            : 'ultramarine'
        }
        onClose={() => setSpecsProduct(null)}
        onAddToBag={commerce.addItem}
      />

      <DestinationPreviewModal
        destination={previewDest}
        onClose={() => setPreviewDest(null)}
      />

      {lastAddedToast && !commerce.isBagOpen && (
        <div
          role="status"
          aria-live="polite"
          className="fixed bottom-6 left-1/2 z-50 -translate-x-1/2 border border-[#F3F4F6]/20 bg-[#0E1015]/96 px-5 py-2.5 font-mono-tech text-[11.5px] uppercase tracking-[0.14em] text-[#F3F4F6] shadow-[0_18px_48px_rgba(0,0,0,0.68)] backdrop-blur-md"
        >
          {lastAddedToast}
        </div>
      )}
    </div>
  );
}

export function App() {
  return (
    <RouteTransitionProvider>
      <AppShell />
    </RouteTransitionProvider>
  );
}
