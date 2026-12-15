import { useCallback, useEffect, useState } from 'react';
import { FinishId, PRODUCT_MAP } from '../catalog/products';

export type AppRoute =
  | { page: 'home' }
  | { page: 'collections'; initialCategory?: string }
  | { page: 'discover'; initialCategory?: string; initialQuery?: string }
  | { page: 'product'; productId: string }
  | { page: 'studio'; initialProductId?: string; initialFinish?: FinishId }
  | { page: 'engineering'; section?: string }
  | { page: 'our-world'; section?: string }
  | { page: 'cart' }
  | { page: 'checkout' }
  | { page: 'orders' }
  | { page: 'support'; initialProductId?: string; section?: string }
  | { page: 'privacy' }
  | { page: 'terms' }
  | { page: 'studio-booth'; productId: string; angle: 'primary' | 'alternate' };

const VALID_FINISHES = new Set<FinishId>([
  'ultramarine',
  'frost',
  'obsidian',
  'cyan',
  'violet',
  'lime',
]);

function parseLocationToRoute(): AppRoute {
  if (typeof window === 'undefined') return { page: 'home' };

  const params = new URLSearchParams(window.location.search);
  const boothId = params.get('studioBooth');
  if (boothId && PRODUCT_MAP[boothId]) {
    const angle = params.get('angle') === 'alternate' ? 'alternate' : 'primary';
    return { page: 'studio-booth', productId: boothId, angle };
  }

  const pathname = window.location.pathname.replace(/\/+$/, '') || '/';
  const hash = window.location.hash.replace(/^#/, '') || undefined;

  if (pathname === '/collections' || pathname.startsWith('/collections/')) {
    const sub = pathname.slice('/collections/'.length);
    return {
      page: 'collections',
      initialCategory: params.get('category') ?? (sub || undefined),
    };
  }

  if (pathname === '/discover' || pathname === '/catalogue') {
    return {
      page: 'discover',
      initialCategory: params.get('category') ?? undefined,
      initialQuery: params.get('q') ?? undefined,
    };
  }

  if (pathname.startsWith('/products/')) {
    const slug = decodeURIComponent(pathname.slice('/products/'.length));
    if (PRODUCT_MAP[slug]) {
      return { page: 'product', productId: slug };
    }
    return { page: 'discover' };
  }

  if (pathname === '/studio') {
    const prod = params.get('product') ?? undefined;
    const rawFinish = params.get('finish') as FinishId | null;
    return {
      page: 'studio',
      initialProductId: prod && PRODUCT_MAP[prod] ? prod : undefined,
      initialFinish: rawFinish && VALID_FINISHES.has(rawFinish) ? rawFinish : undefined,
    };
  }

  if (pathname === '/engineering' || pathname.startsWith('/engineering/')) {
    const sub = pathname.slice('/engineering/'.length) || hash;
    return { page: 'engineering', section: sub || undefined };
  }

  if (pathname === '/our-world' || pathname.startsWith('/our-world/')) {
    const sub = pathname.slice('/our-world/'.length) || hash;
    return { page: 'our-world', section: sub || undefined };
  }

  if (pathname === '/cart') return { page: 'cart' };
  if (pathname === '/checkout') return { page: 'checkout' };
  if (pathname === '/orders' || pathname === '/order-confirmation') return { page: 'orders' };

  if (pathname === '/support' || pathname.startsWith('/support/')) {
    const sub = pathname.slice('/support/'.length) || hash;
    const prod = params.get('product') ?? undefined;
    return {
      page: 'support',
      initialProductId: prod && PRODUCT_MAP[prod] ? prod : undefined,
      section: sub || undefined,
    };
  }

  if (pathname === '/privacy') return { page: 'privacy' };
  if (pathname === '/terms') return { page: 'terms' };

  return { page: 'home' };
}

export function navigateToPath(nextUrl: string, replace = false): void {
  if (typeof window === 'undefined') return;
  if (replace) {
    window.history.replaceState(null, '', nextUrl);
  } else {
    window.history.pushState(null, '', nextUrl);
  }
  window.dispatchEvent(new PopStateEvent('popstate'));
  if (!nextUrl.includes('#')) {
    window.scrollTo({ top: 0, behavior: 'auto' });
  }
}

export function useAppRouter() {
  const [route, setRoute] = useState<AppRoute>(() => parseLocationToRoute());

  useEffect(() => {
    const handlePop = () => {
      setRoute(parseLocationToRoute());
    };
    window.addEventListener('popstate', handlePop);
    return () => window.removeEventListener('popstate', handlePop);
  }, []);

  const goHome = useCallback((stopIndex?: number) => {
    if (typeof stopIndex === 'number') {
      navigateToPath(`/?skipIntro=1#stop-${stopIndex}`);
    } else {
      navigateToPath('/');
    }
  }, []);

  const goCollections = useCallback((category?: string) => {
    if (category && category !== 'all') {
      navigateToPath(`/collections?category=${encodeURIComponent(category)}`);
    } else {
      navigateToPath('/collections');
    }
  }, []);

  const goDiscover = useCallback((category?: string, query?: string) => {
    const qs = new URLSearchParams();
    if (category && category !== 'all') qs.set('category', category);
    if (query?.trim()) qs.set('q', query.trim());
    const suffix = qs.toString() ? `?${qs.toString()}` : '';
    navigateToPath(`/discover${suffix}`);
  }, []);

  const goProduct = useCallback((productId: string) => {
    navigateToPath(`/products/${encodeURIComponent(productId)}`);
  }, []);

  const goStudio = useCallback((productId?: string, finish?: FinishId) => {
    const qs = new URLSearchParams();
    if (productId && PRODUCT_MAP[productId]) qs.set('product', productId);
    if (finish) qs.set('finish', finish);
    const suffix = qs.toString() ? `?${qs.toString()}` : '';
    navigateToPath(`/studio${suffix}`);
  }, []);

  const goEngineering = useCallback((section?: string) => {
    navigateToPath(section ? `/engineering#${encodeURIComponent(section)}` : '/engineering');
  }, []);

  const goOurWorld = useCallback((section?: string) => {
    navigateToPath(section ? `/our-world#${encodeURIComponent(section)}` : '/our-world');
  }, []);

  const goCart = useCallback(() => navigateToPath('/cart'), []);
  const goCheckout = useCallback(() => navigateToPath('/checkout'), []);
  const goOrders = useCallback(() => navigateToPath('/orders'), []);

  const goSupport = useCallback((section?: string, productId?: string) => {
    const qs = new URLSearchParams();
    if (productId && PRODUCT_MAP[productId]) qs.set('product', productId);
    const queryStr = qs.toString() ? `?${qs.toString()}` : '';
    const hashStr = section ? `#${encodeURIComponent(section)}` : '';
    navigateToPath(`/support${queryStr}${hashStr}`);
  }, []);

  const goPrivacy = useCallback(() => navigateToPath('/privacy'), []);
  const goTerms = useCallback(() => navigateToPath('/terms'), []);

  return {
    route,
    goHome,
    goCollections,
    goDiscover,
    goProduct,
    goStudio,
    goEngineering,
    goOurWorld,
    goCart,
    goCheckout,
    goOrders,
    goSupport,
    goPrivacy,
    goTerms,
  };
}
