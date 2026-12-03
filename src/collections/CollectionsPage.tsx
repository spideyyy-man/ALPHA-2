import { lazy, Suspense } from 'react';
import { CatalogProduct, FinishId } from '../catalog/products';
import { EditorialFallbackView } from '../homepage/ui/EditorialFallbackView';

const SpatialOrbitCollections = lazy(() =>
  import('./SpatialOrbitCollections').then((m) => ({
    default: m.SpatialOrbitCollections,
  }))
);

export interface CollectionsPageProps {
  initialCategory?: string;
  selectedFinishes: Record<string, FinishId>;
  onSelectFinish: (productId: string, finish: FinishId) => void;
  onAddToBag: (productId: string, finish: FinishId) => void;
  onNavigateProduct: (productId: string) => void;
  onNavigateHomeStop: (stopIndex?: number) => void;
  isFallback2D?: boolean;
  onOpenSpecs?: (product: CatalogProduct) => void;
}

export function CollectionsPage({
  initialCategory,
  selectedFinishes,
  onSelectFinish,
  onAddToBag,
  onNavigateProduct,
  onNavigateHomeStop,
  isFallback2D = false,
  onOpenSpecs,
}: CollectionsPageProps) {
  if (isFallback2D) {
    return (
      <EditorialFallbackView
        selectedFinishes={selectedFinishes}
        onSelectFinish={onSelectFinish}
        onAddToBag={onAddToBag}
        onOpenSpecs={onOpenSpecs ?? (() => {})}
      />
    );
  }

  return (
    <Suspense fallback={<div className="fixed inset-0 bg-[#10152B]" aria-hidden="true" />}>
      <SpatialOrbitCollections
        initialCategory={initialCategory}
        selectedFinishes={selectedFinishes}
        onSelectFinish={onSelectFinish}
        onAddToBag={onAddToBag}
        onNavigateProduct={onNavigateProduct}
        onNavigateHomeStop={onNavigateHomeStop}
      />
    </Suspense>
  );
}
