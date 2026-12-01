import { useCallback, useEffect, useState } from 'react';
import { PRODUCT_MAP } from '../catalog/products';

export type AppRoute =
  | { page: 'home' }
  | { page: 'collections'; initialCategory?: string }
  | { page: 'product'; productId: string }
  | { page: 'studio-booth'; productId: string; angle: 'primary' | 'alternate' };

function parseLocationToRoute(): AppRoute {
  if (typeof window === 'undefined') return { page: 'home' };

  const params = new URLSearchParams(window.location.search);
  const boothId = params.get('studioBooth');
  if (boothId && PRODUCT_MAP[boothId]) {
    const angle = params.get('angle') === 'alternate' ? 'alternate' : 'primary';
    return { page: 'studio-booth', productId: boothId, angle };
  }

  const pathname = window.location.pathname.replace(/\/+$/, '') || '/';

  if (pathname === '/collections') {
    return {
      page: 'collections',
      initialCategory: params.get('category') ?? undefined,
    };
  }

  if (pathname.startsWith('/products/')) {
    const slug = decodeURIComponent(pathname.slice('/products/'.length));
    if (PRODUCT_MAP[slug]) {
      return { page: 'product', productId: slug };
    }
    return { page: 'collections' };
  }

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
  window.scrollTo({ top: 0, behavior: 'auto' });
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

  const goProduct = useCallback((productId: string) => {
    navigateToPath(`/products/${encodeURIComponent(productId)}`);
  }, []);

  return {
    route,
    goHome,
    goCollections,
    goProduct,
  };
}
