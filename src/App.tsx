import { lazy, Suspense, useCallback, useEffect, useMemo, useState } from 'react';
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
import { HeaderActivePage, HeaderBar } from './homepage/ui/HeaderBar';
import { HomepageClosing } from './homepage/ui/HomepageClosing';
import { ProductSpecsModal } from './homepage/ui/ModalsAndSheets';
import { OpeningSequence } from './homepage/ui/OpeningSequence';
import { ProductFocusEditorial } from './homepage/ui/ProductFocusEditorial';
import { ResidenceBagDrawer } from './homepage/ui/ResidenceBagDrawer';
import { ScrollInvitationOverlay } from './homepage/ui/ScrollInvitationOverlay';
import {
  getLenis,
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
import { SiteNavigationHandlers } from './shared/GlobalFooter';
import { GlobalSearchModal } from './shared/GlobalSearchModal';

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

const ProductDiscoveryPage = lazy(() =>
  import('./discover/ProductDiscoveryPage').then((m) => ({
    default: m.ProductDiscoveryPage,
  }))
);

const ProductDestinationPage = lazy(() =>
  import('./product/ProductDestinationPage').then((m) => ({
    default: m.ProductDestinationPage,
  }))
);

const AlphaStudioPage = lazy(() =>
  import('./studio/AlphaStudioPage').then((m) => ({
    default: m.AlphaStudioPage,
  }))
);

const EngineeringPage = lazy(() =>
  import('./engineering/EngineeringPage').then((m) => ({
    default: m.EngineeringPage,
  }))
);

const OurWorldPage = lazy(() =>
  import('./world/OurWorldPage').then((m) => ({
    default: m.OurWorldPage,
  }))
);

const CartPage = lazy(() =>
  import('./commerce/CartPage').then((m) => ({
    default: m.CartPage,
  }))
);

const CheckoutPage = lazy(() =>
  import('./commerce/CheckoutPage').then((m) => ({
    default: m.CheckoutPage,
  }))
);

const OrdersPage = lazy(() =>
  import('./commerce/OrdersPage').then((m) => ({
    default: m.OrdersPage,
  }))
);

const SupportPage = lazy(() =>
  import('./support/SupportPage').then((m) => ({
    default: m.SupportPage,
  }))
);

const LegalPage = lazy(() =>
  import('./legal/LegalPage').then((m) => ({
    default: m.LegalPage,
  }))
);

const EditorialFallbackView = lazy(() =>
  import('./homepage/ui/EditorialFallbackView').then((m) => ({
    default: m.EditorialFallbackView,
  }))
);

const FINISH_STORAGE_KEY = 'alpha2.selectedFinishes.v1';

function loadInitialFinishes(): Record<string, FinishId> {
  const defaults = Object.fromEntries(
    CATALOG_PRODUCTS.map((p) => [p.id, p.defaultFinish])
  ) as Record<string, FinishId>;

  if (typeof window === 'undefined') return defaults;
  try {
    const raw = window.localStorage.getItem(FINISH_STORAGE_KEY);
    if (!raw) return defaults;
    const parsed = JSON.parse(raw) as Record<string, FinishId>;
    for (const p of CATALOG_PRODUCTS) {
      const candidate = parsed[p.id];
      if (candidate && p.availableFinishes.includes(candidate)) {
        defaults[p.id] = candidate;
      }
    }
  } catch {
    // Ignore storage read errors
  }
  return defaults;
}

function AppShell() {
  const router = useAppRouter();
  const { route } = router;
  const { transitionNavigate } = useRouteTransition();
  const timeline = useTimelineSnapshot();
  const commerce = useCommerce();

  const [isFallback2D, setIsFallback2D] = useState<boolean>(() => !detectWebGLAvailable());
  const [qualityTier] = useState(() => detectInitialQualityTier());
  const [specsProduct, setSpecsProduct] = useState<CatalogProduct | null>(null);
  const [isSearchOpen, setIsSearchOpen] = useState(false);

  const [selectedFinishes, setSelectedFinishes] = useState<Record<string, FinishId>>(
    loadInitialFinishes
  );

  useEffect(() => {
    try {
      window.localStorage.setItem(FINISH_STORAGE_KEY, JSON.stringify(selectedFinishes));
    } catch {
      // Ignore storage write errors
    }
  }, [selectedFinishes]);

  // Boot unified Lenis + GSAP Ticker + Pointer Parallax Bus once per session
  useEffect(() => {
    return initMotionEngine();
  }, []);

  // Global Cmd/Ctrl + K keyboard shortcut for instant ALPHA Search
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setIsSearchOpen((open) => !open);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);

  // Warm primary lazy route chunks in idle time so SPA transitions resolve instantaneously
  useEffect(() => {
    const warm = () => {
      import('./collections/SpatialOrbitCollections').catch(() => {});
      import('./discover/ProductDiscoveryPage').catch(() => {});
      import('./product/ProductDestinationPage').catch(() => {});
    };
    const id = window.setTimeout(warm, 900);
    return () => window.clearTimeout(id);
  }, []);

  const handleSelectFinish = useCallback((productId: string, finish: FinishId) => {
    const product = PRODUCT_MAP[productId];
    if (!product || !product.availableFinishes.includes(finish)) return;
    setSelectedFinishes((prev) => ({ ...prev, [productId]: finish }));
  }, []);

  const nav: SiteNavigationHandlers = useMemo(
    () => ({
      onNavigateHome: (stopIndex?: number) => {
        transitionNavigate(() => router.goHome(stopIndex), 'HOME', 'out');
      },
      onNavigateCollections: (category?: string) => {
        transitionNavigate(() => router.goCollections(category), 'COLLECTIONS', 'in');
      },
      onNavigateDiscover: (category?: string, query?: string) => {
        transitionNavigate(() => router.goDiscover(category, query), 'DISCOVER', 'in');
      },
      onNavigateProduct: (productId: string) => {
        const title = PRODUCT_MAP[productId]?.shortTitle?.toUpperCase() || 'ALPHA';
        transitionNavigate(() => router.goProduct(productId), title, 'in');
      },
      onNavigateStudio: (productId?: string, finish?: FinishId) => {
        transitionNavigate(() => router.goStudio(productId, finish), 'ALPHA STUDIO', 'in');
      },
      onNavigateEngineering: (section?: string) => {
        transitionNavigate(() => router.goEngineering(section), 'ENGINEERING', 'in');
      },
      onNavigateOurWorld: (section?: string) => {
        transitionNavigate(() => router.goOurWorld(section), 'OUR WORLD', 'in');
      },
      onNavigateCart: () => {
        transitionNavigate(() => router.goCart(), 'CART', 'in');
      },
      onNavigateCheckout: () => {
        transitionNavigate(() => router.goCheckout(), 'CHECKOUT', 'in');
      },
      onNavigateOrders: () => {
        transitionNavigate(() => router.goOrders(), 'ORDERS', 'in');
      },
      onNavigateSupport: (section?: string, productId?: string) => {
        transitionNavigate(() => router.goSupport(section, productId), 'SUPPORT', 'in');
      },
      onNavigatePrivacy: () => {
        transitionNavigate(() => router.goPrivacy(), 'PRIVACY', 'in');
      },
      onNavigateTerms: () => {
        transitionNavigate(() => router.goTerms(), 'TERMS', 'in');
      },
      onOpenSearch: () => setIsSearchOpen(true),
    }),
    [router, transitionNavigate]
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
    const raf = requestAnimationFrame(() => syncLenisBounds());
    return () => cancelAnimationFrame(raf);
  }, [route.page, isFallback2D]);

  useEffect(() => {
    if (route.page !== 'home' || isFallback2D) return;
    const syncNativeScroll = () => {
      // Never override smooth sub-pixel Lenis interpolation with integer native scroll events
      if (getLenis()?.isSmooth) return;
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
    const id = window.setTimeout(() => dismissToast(), 2600);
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

  const activeHeaderPage: HeaderActivePage =
    route.page === 'privacy' || route.page === 'terms' ? 'legal' : route.page;

  const fallbackShell = <div className="min-h-screen bg-[#08090C]" aria-hidden="true" />;

  return (
    <div className="relative min-h-screen bg-[#08090C] text-[#F3F4F6]">
      <div className="alpha-grain-overlay" aria-hidden="true" />
      <StudioCursor />

      <HeaderBar
        activePage={activeHeaderPage}
        timeline={timeline}
        bagCount={commerce.totalCount}
        onOpenBag={() => commerce.setIsBagOpen(true)}
        onOpenSearch={() => setIsSearchOpen(true)}
        nav={nav}
        isFallback2D={isFallback2D}
        onToggleFallback2D={() => setIsFallback2D((v) => !v)}
      />

      {route.page === 'collections' ? (
        isFallback2D ? (
          <Suspense fallback={fallbackShell}>
            <ProductDiscoveryPage
              initialCategory={route.initialCategory}
              selectedFinishes={selectedFinishes}
              onSelectFinish={handleSelectFinish}
              onAddToBag={commerce.addItem}
              nav={nav}
            />
          </Suspense>
        ) : (
          <Suspense fallback={<div className="fixed inset-0 bg-[#08090C]" aria-hidden="true" />}>
            <SpatialOrbitCollections
              initialCategory={route.initialCategory}
              selectedFinishes={selectedFinishes}
              onSelectFinish={handleSelectFinish}
              onAddToBag={commerce.addItem}
              onNavigateProduct={nav.onNavigateProduct}
              onNavigateStudio={nav.onNavigateStudio}
              onNavigateDiscover={nav.onNavigateDiscover}
              onNavigateHomeStop={nav.onNavigateHome}
            />
          </Suspense>
        )
      ) : route.page === 'discover' ? (
        <Suspense fallback={fallbackShell}>
          <ProductDiscoveryPage
            initialCategory={route.initialCategory}
            initialQuery={route.initialQuery}
            selectedFinishes={selectedFinishes}
            onSelectFinish={handleSelectFinish}
            onAddToBag={commerce.addItem}
            nav={nav}
          />
        </Suspense>
      ) : route.page === 'product' ? (
        <Suspense fallback={fallbackShell}>
          <ProductDestinationPage
            product={PRODUCT_MAP[route.productId] ?? CATALOG_PRODUCTS[0]}
            selectedFinish={
              selectedFinishes[route.productId] ??
              (PRODUCT_MAP[route.productId] ?? CATALOG_PRODUCTS[0]).defaultFinish
            }
            onSelectFinish={handleSelectFinish}
            onAddToBag={commerce.addItem}
            onNavigateCollections={nav.onNavigateCollections}
            onNavigateProduct={nav.onNavigateProduct}
            onNavigateHomeStop={nav.onNavigateHome}
            nav={nav}
            isFallback2D={isFallback2D}
            quality={quality}
          />
        </Suspense>
      ) : route.page === 'studio' ? (
        <Suspense fallback={fallbackShell}>
          <AlphaStudioPage
            initialProductId={route.initialProductId}
            initialFinish={route.initialFinish}
            selectedFinishes={selectedFinishes}
            onSelectFinish={handleSelectFinish}
            onAddBundle={commerce.addBundle}
            isFallback2D={isFallback2D}
            quality={quality}
            nav={nav}
          />
        </Suspense>
      ) : route.page === 'engineering' ? (
        <Suspense fallback={fallbackShell}>
          <EngineeringPage section={route.section} nav={nav} />
        </Suspense>
      ) : route.page === 'our-world' ? (
        <Suspense fallback={fallbackShell}>
          <OurWorldPage section={route.section} nav={nav} />
        </Suspense>
      ) : route.page === 'cart' ? (
        <Suspense fallback={fallbackShell}>
          <CartPage
            items={commerce.items}
            subtotal={commerce.subtotal}
            onUpdateQuantity={commerce.updateQuantity}
            onRemoveItem={commerce.removeItem}
            onClearBag={commerce.clearBag}
            onAddItem={commerce.addItem}
            nav={nav}
          />
        </Suspense>
      ) : route.page === 'checkout' ? (
        <Suspense fallback={fallbackShell}>
          <CheckoutPage items={commerce.items} subtotal={commerce.subtotal} nav={nav} />
        </Suspense>
      ) : route.page === 'orders' ? (
        <Suspense fallback={fallbackShell}>
          <OrdersPage nav={nav} />
        </Suspense>
      ) : route.page === 'support' ? (
        <Suspense fallback={fallbackShell}>
          <SupportPage
            initialProductId={route.initialProductId}
            section={route.section}
            nav={nav}
          />
        </Suspense>
      ) : route.page === 'privacy' || route.page === 'terms' ? (
        <Suspense fallback={fallbackShell}>
          <LegalPage kind={route.page} nav={nav} />
        </Suspense>
      ) : isFallback2D ? (
        <Suspense fallback={fallbackShell}>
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
            onNavigateProduct={nav.onNavigateProduct}
          />

          <HomepageClosing
            timeline={timeline}
            onNavigateCollections={() => nav.onNavigateCollections()}
            onNavigateDiscover={() => nav.onNavigateDiscover()}
            onNavigateStudio={() => nav.onNavigateStudio()}
            onNavigateEngineering={() => nav.onNavigateEngineering()}
            onNavigateOurWorld={() => nav.onNavigateOurWorld()}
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
        onUpdateQuantity={commerce.updateQuantity}
        onRemoveItem={commerce.removeItem}
        onNavigateCart={nav.onNavigateCart}
        onNavigateCheckout={nav.onNavigateCheckout}
        onNavigateProduct={nav.onNavigateProduct}
      />

      <GlobalSearchModal
        isOpen={isSearchOpen}
        onClose={() => setIsSearchOpen(false)}
        nav={nav}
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
