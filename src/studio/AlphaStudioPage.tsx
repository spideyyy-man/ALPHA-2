import { lazy, Suspense, useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowUpRight,
  Check,
  Compass,
  Layers,
  Plus,
  ShoppingBag,
  X,
} from 'lucide-react';
import {
  CATALOG_PRODUCTS,
  CatalogProduct,
  FINISH_SWATCHES,
  FinishId,
  PRODUCT_MAP,
} from '../catalog/products';
import { getProductFamily } from '../catalog/siteIndex';
import { formatUsd } from '../design-system/tokens';
import { gsap } from '../motion/eases';
import { useEditorialMotion } from '../motion/useEditorialMotion';
import { detectReducedMotion, QualitySettings } from '../rendering/quality';
import { GlobalFooter, SiteNavigationHandlers } from '../shared/GlobalFooter';

const StudioProductStage = lazy(() =>
  import('../rendering/StudioProductStage').then((m) => ({
    default: m.StudioProductStage,
  }))
);

export interface AlphaStudioPageProps {
  initialProductId?: string;
  initialFinish?: FinishId;
  selectedFinishes: Record<string, FinishId>;
  onSelectFinish: (productId: string, finish: FinishId) => void;
  onAddBundle: (
    entries: Array<{ productId: string; finish: FinishId; quantity?: number }>,
    openDrawer?: boolean
  ) => void;
  isFallback2D: boolean;
  quality: QualitySettings;
  nav: SiteNavigationHandlers;
}

function resolveInitialProductId(initialProductId?: string): string {
  if (initialProductId && PRODUCT_MAP[initialProductId]) {
    return initialProductId;
  }
  return CATALOG_PRODUCTS[0].id;
}

function syncStudioQueryString(productId: string, finish: FinishId): void {
  if (typeof window === 'undefined') return;
  try {
    const params = new URLSearchParams(window.location.search);
    params.set('product', productId);
    params.set('finish', finish);
    const nextUrl = `${window.location.pathname}?${params.toString()}`;
    window.history.replaceState(null, '', nextUrl);
  } catch {
    // Ignore history API restrictions in sandboxed contexts
  }
}

export function AlphaStudioPage({
  initialProductId,
  initialFinish,
  selectedFinishes,
  onSelectFinish,
  onAddBundle,
  isFallback2D,
  quality,
  nav,
}: AlphaStudioPageProps) {
  const rootRef = useRef<HTMLElement>(null);
  const stageShellRef = useRef<HTMLDivElement>(null);
  const prevStageTransitionKeyRef = useRef<string | null>(null);
  const lastInitialSyncRef = useRef<string>('');
  const addedTimerRef = useRef<number | null>(null);

  const [activeProductId, setActiveProductId] = useState<string>(() =>
    resolveInitialProductId(initialProductId)
  );
  const [selectedCompanionIds, setSelectedCompanionIds] = useState<string[]>([]);
  const [stageMode, setStageMode] = useState<'3d' | 'portraits'>(
    isFallback2D ? 'portraits' : '3d'
  );
  const [portraitAngle, setPortraitAngle] = useState<'primary' | 'alternate'>('primary');
  const [justAdded, setJustAdded] = useState(false);

  // Sync incoming initialProductId / initialFinish navigation changes without overriding live clicks
  useEffect(() => {
    const syncKey = `${initialProductId ?? ''}::${initialFinish ?? ''}`;
    if (syncKey === lastInitialSyncRef.current) return;
    lastInitialSyncRef.current = syncKey;

    if (initialProductId && PRODUCT_MAP[initialProductId]) {
      setActiveProductId(initialProductId);
      setSelectedCompanionIds([]);
      setPortraitAngle('primary');
    }

    const targetProduct =
      PRODUCT_MAP[resolveInitialProductId(initialProductId)] ?? CATALOG_PRODUCTS[0];
    if (initialFinish && targetProduct.availableFinishes.includes(initialFinish)) {
      onSelectFinish(targetProduct.id, initialFinish);
    }
  }, [initialProductId, initialFinish, onSelectFinish]);

  useEffect(() => {
    if (isFallback2D) {
      setStageMode('portraits');
    }
  }, [isFallback2D]);

  useEffect(() => {
    return () => {
      if (addedTimerRef.current !== null) {
        window.clearTimeout(addedTimerRef.current);
      }
    };
  }, []);

  useEditorialMotion(rootRef);

  const activeProduct: CatalogProduct =
    PRODUCT_MAP[activeProductId] ?? CATALOG_PRODUCTS[0];

  const getVerifiedFinish = useCallback(
    (product: CatalogProduct): FinishId => {
      const candidate = selectedFinishes[product.id];
      if (candidate && product.availableFinishes.includes(candidate)) {
        return candidate;
      }
      return product.defaultFinish;
    },
    [selectedFinishes]
  );

  const activeFinish = getVerifiedFinish(activeProduct);
  const activeSwatch = FINISH_SWATCHES[activeFinish];
  const activeFamily = getProductFamily(activeProduct.id);

  // Restrained, tactile GSAP transition micro-pulse when switching instrument or finish
  useEffect(() => {
    const transitionKey = `${activeProductId}::${activeFinish}`;
    if (prevStageTransitionKeyRef.current === null) {
      prevStageTransitionKeyRef.current = transitionKey;
      return;
    }
    if (prevStageTransitionKeyRef.current === transitionKey) return;
    prevStageTransitionKeyRef.current = transitionKey;

    if (detectReducedMotion() || !stageShellRef.current) return;
    const tween = gsap.fromTo(
      stageShellRef.current,
      { opacity: 0.92 },
      { opacity: 1, duration: 0.35, ease: 'power2.out', overwrite: 'auto' }
    );
    return () => {
      tween.kill();
    };
  }, [activeProductId, activeFinish]);

  const compatibleProducts = useMemo(
    () =>
      activeProduct.compatibleIds
        .map((id) => PRODUCT_MAP[id])
        .filter((p): p is CatalogProduct => Boolean(p)),
    [activeProduct.compatibleIds]
  );

  const selectedCompanions = useMemo(
    () => compatibleProducts.filter((p) => selectedCompanionIds.includes(p.id)),
    [compatibleProducts, selectedCompanionIds]
  );

  const totalPrice = useMemo(
    () =>
      activeProduct.price +
      selectedCompanions.reduce((sum, companion) => sum + companion.price, 0),
    [activeProduct.price, selectedCompanions]
  );

  const handleSelectProduct = (product: CatalogProduct) => {
    const nextFinish = getVerifiedFinish(product);
    setActiveProductId(product.id);
    setSelectedCompanionIds([]);
    setPortraitAngle('primary');
    setJustAdded(false);
    syncStudioQueryString(product.id, nextFinish);
  };

  const handleSelectFinishForActive = (finish: FinishId) => {
    if (!activeProduct.availableFinishes.includes(finish)) return;
    onSelectFinish(activeProduct.id, finish);
    syncStudioQueryString(activeProduct.id, finish);
    setJustAdded(false);
  };

  const handleToggleCompanion = (companionId: string) => {
    if (!activeProduct.compatibleIds.includes(companionId)) return;
    setSelectedCompanionIds((prev) =>
      prev.includes(companionId)
        ? prev.filter((id) => id !== companionId)
        : [...prev, companionId]
    );
    setJustAdded(false);
  };

  const handleAddConfigurationToCart = () => {
    const entries: Array<{ productId: string; finish: FinishId; quantity?: number }> = [
      {
        productId: activeProduct.id,
        finish: activeFinish,
        quantity: 1,
      },
      ...selectedCompanions.map((companion) => ({
        productId: companion.id,
        finish: getVerifiedFinish(companion),
        quantity: 1,
      })),
    ];

    onAddBundle(entries, true);
    setJustAdded(true);
    if (addedTimerRef.current !== null) {
      window.clearTimeout(addedTimerRef.current);
    }
    addedTimerRef.current = window.setTimeout(() => {
      setJustAdded(false);
    }, 2200);
  };

  const catalogueIndex = String(activeProduct.orbitIndex + 1).padStart(2, '0');
  const materialGridColsClass =
    activeProduct.availableFinishes.length >= 4
      ? 'lg:grid-cols-4'
      : activeProduct.availableFinishes.length === 3
        ? 'lg:grid-cols-3'
        : 'lg:grid-cols-2';

  return (
    <main
      ref={rootRef}
      data-testid="alpha-studio-page"
      className="min-h-screen bg-[#11100E] pt-22 text-[#F3EFE7]"
    >
      {/* =====================================================================
          TOP STUDIO BAR (BORDERLESS, SENTENCE CASE, ZERO QUEUE NUMBERS OR SKU)
          ===================================================================== */}
      <div className="bg-[#11100E]">
        <div className="fx-hero-item mx-auto flex max-w-[1680px] flex-wrap items-center justify-between gap-4 px-5 py-3.5 sm:px-8 md:px-10 lg:px-12">
          <p className="font-sans-brand text-[14.5px] font-medium text-[#C9B28B]">
            ALPHA Studio
          </p>

          <div className="flex flex-wrap items-center gap-6 font-sans-brand text-[14.5px]">
            <button
              type="button"
              onClick={() => nav.onNavigateDiscover()}
              className="alpha-link-quiet"
            >
              <span>All products</span>
              <ArrowUpRight className="h-4 w-4 stroke-[1.5]" />
            </button>
            <button
              type="button"
              onClick={() => nav.onNavigateCollections()}
              className="alpha-link-quiet"
            >
              <Compass className="h-4 w-4 stroke-[1.5]" />
              <span>3D Gallery</span>
            </button>
          </div>
        </div>
      </div>

      {/* =====================================================================
          SPLIT WORKBENCH (61% STICKY 3D STAGE / 39% OPEN-AIR CONFIGURATOR)
          ===================================================================== */}
      <section className="mx-auto max-w-[1680px] px-5 py-6 sm:px-8 md:px-10 lg:px-12 lg:py-8">
        <div className="grid grid-cols-1 gap-10 lg:grid-cols-[minmax(0,61fr)_minmax(380px,39fr)] lg:items-start lg:gap-14">
          {/* LEFT 61% — STICKY LIVE 3D STAGE (ZERO CORNER BADGES OR BOXES) */}
          <div className="lg:sticky lg:top-24">
            <div
              ref={stageShellRef}
              className="relative overflow-hidden rounded-2xl bg-[#11100E]"
            >
              {!isFallback2D && (
                <div className="pointer-events-auto absolute top-4 right-5 z-10 flex items-center gap-5">
                  <button
                    type="button"
                    aria-pressed={stageMode === '3d'}
                    onClick={() => setStageMode('3d')}
                    className={`relative py-1 font-sans-brand text-[14px] font-medium transition-colors ${
                      stageMode === '3d' ? 'text-[#F3EFE7]' : 'text-[#8A8378] hover:text-[#F3EFE7]'
                    }`}
                  >
                    Interactive 3D
                    {stageMode === '3d' && (
                      <span
                        aria-hidden="true"
                        className="absolute inset-x-0 bottom-0 h-[1.5px] bg-[#C9B28B]"
                      />
                    )}
                  </button>
                  <button
                    type="button"
                    aria-pressed={stageMode === 'portraits'}
                    onClick={() => setStageMode('portraits')}
                    className={`relative py-1 font-sans-brand text-[14px] font-medium transition-colors ${
                      stageMode === 'portraits'
                        ? 'text-[#F3EFE7]'
                        : 'text-[#8A8378] hover:text-[#F3EFE7]'
                    }`}
                  >
                    Photos
                    {stageMode === 'portraits' && (
                      <span
                        aria-hidden="true"
                        className="absolute inset-x-0 bottom-0 h-[1.5px] bg-[#C9B28B]"
                      />
                    )}
                  </button>
                </div>
              )}

              {/* Live 3D Stage OR Graceful 2D Studio Portrait Fallback */}
              {!isFallback2D && stageMode === '3d' ? (
                <Suspense
                  fallback={
                    <div className="relative flex h-[460px] w-full items-center justify-center bg-[#11100E] sm:h-[560px] lg:h-[calc(100vh-160px)]">
                      <img
                        src={activeProduct.studioPortraits.primary}
                        alt={`${activeProduct.name} in ${activeSwatch.name}`}
                        className="h-full w-full object-cover"
                      />
                    </div>
                  }
                >
                  <StudioProductStage
                    product={activeProduct}
                    finish={activeFinish}
                    quality={quality}
                    className="h-[460px] w-full sm:h-[560px] lg:h-[calc(100vh-160px)]"
                  />
                </Suspense>
              ) : (
                <div
                  data-testid="studio-2d-fallback-stage"
                  className="relative flex h-[460px] w-full flex-col items-center justify-center bg-[#11100E] sm:h-[560px] lg:h-[calc(100vh-160px)]"
                >
                  <img
                    src={
                      portraitAngle === 'primary'
                        ? activeProduct.studioPortraits.primary
                        : activeProduct.studioPortraits.alternate
                    }
                    alt={`${activeProduct.name} in ${activeSwatch.name}`}
                    className="h-full w-full object-cover"
                  />

                  <div className="absolute inset-x-0 bottom-0 flex flex-wrap items-center justify-between gap-4 bg-gradient-to-t from-[#11100E]/90 to-transparent px-6 pt-10 pb-5">
                    <div className="flex items-center gap-5">
                      <button
                        type="button"
                        onClick={() => setPortraitAngle('primary')}
                        className={`relative py-1 font-sans-brand text-[14px] font-medium transition-colors ${
                          portraitAngle === 'primary'
                            ? 'text-[#F3EFE7]'
                            : 'text-[#8A8378] hover:text-[#F3EFE7]'
                        }`}
                      >
                        Studio view
                        {portraitAngle === 'primary' && (
                          <span
                            aria-hidden="true"
                            className="absolute inset-x-0 bottom-0 h-[1.5px] bg-[#C9B28B]"
                          />
                        )}
                      </button>
                      <button
                        type="button"
                        onClick={() => setPortraitAngle('alternate')}
                        className={`relative py-1 font-sans-brand text-[14px] font-medium transition-colors ${
                          portraitAngle === 'alternate'
                            ? 'text-[#F3EFE7]'
                            : 'text-[#8A8378] hover:text-[#F3EFE7]'
                        }`}
                      >
                        Detail
                        {portraitAngle === 'alternate' && (
                          <span
                            aria-hidden="true"
                            className="absolute inset-x-0 bottom-0 h-[1.5px] bg-[#C9B28B]"
                          />
                        )}
                      </button>
                    </div>

                    <span className="font-sans-brand text-[13.5px] text-[#B8B1A6]">
                      {activeSwatch.materialNote}
                    </span>
                  </div>
                </div>
              )}
            </div>

            {/* Clean Readable Specs Strip Beneath Stage (No Hard Table Box!) */}
            <dl className="mt-6 grid grid-cols-2 gap-6 sm:grid-cols-4">
              <div>
                <dt className="font-sans-brand text-[13px] text-[#8A8378]">
                  {activeProduct.isAccessory ? 'Power delivery' : 'Amplification'}
                </dt>
                <dd className="mt-1 font-sans-brand text-[15px] font-medium text-[#F3EFE7]">
                  {activeProduct.powerOutput}
                </dd>
              </div>
              <div>
                <dt className="font-sans-brand text-[13px] text-[#8A8378]">
                  {activeProduct.isAccessory ? 'Isolation' : 'Frequency response'}
                </dt>
                <dd className="mt-1 font-sans-brand text-[15px] font-medium text-[#F3EFE7]">
                  {activeProduct.isAccessory
                    ? 'Sorbothane damping'
                    : activeProduct.frequencyResponse}
                </dd>
              </div>
              <div>
                <dt className="font-sans-brand text-[13px] text-[#8A8378]">
                  Dimensions
                </dt>
                <dd className="mt-1 font-sans-brand text-[15px] font-medium text-[#F3EFE7]">
                  {activeProduct.dimensions}
                </dd>
              </div>
              <div>
                <dt className="font-sans-brand text-[13px] text-[#8A8378]">
                  Weight
                </dt>
                <dd className="mt-1 font-sans-brand text-[15px] font-medium text-[#F3EFE7]">
                  {activeProduct.weight}
                </dd>
              </div>
            </dl>
          </div>

          {/* RIGHT 39% — OPEN-AIR CONFIGURATOR (ZERO STEP NUMBERS OR HARD BOXES) */}
          <div className="flex flex-col">
            <header className="fx-hero-item pb-6">
              <p className="font-sans-brand text-[14px] font-medium text-[#C9B28B]">
                {activeProduct.categoryLabel}
              </p>

              <div className="mt-2 flex flex-wrap items-baseline justify-between gap-4">
                <h1 className="alpha-product-title-compact text-[#F3EFE7]">
                  {activeProduct.name}
                </h1>
                <span className="font-sans-brand text-[26px] font-medium tabular-nums tracking-[-0.02em] text-[#F3EFE7]">
                  {formatUsd(activeProduct.price)}
                </span>
              </div>

              <p className="mt-3 text-[16.5px] leading-[1.6] text-[#B8B1A6]">
                {activeProduct.positioningStatement}
              </p>
            </header>

            {/* SELECT PRODUCT */}
            <section aria-labelledby="studio-step-01" className="fx-hero-item border-t border-[#F3EFE7]/10 py-7">
              <h2
                id="studio-step-01"
                className="font-sans-brand text-[16px] font-medium text-[#F3EFE7]"
              >
                Choose a product
              </h2>

              <div className="mt-4 grid grid-cols-1 gap-2.5 sm:grid-cols-2">
                {CATALOG_PRODUCTS.map((product) => {
                  const isSelected = product.id === activeProduct.id;
                  return (
                    <button
                      key={product.id}
                      type="button"
                      data-testid={`studio-select-${product.id}`}
                      aria-pressed={isSelected}
                      onClick={() => handleSelectProduct(product)}
                      className={`flex items-center justify-between gap-3 rounded-xl px-4 py-3.5 text-left transition-colors ${
                        isSelected
                          ? 'bg-[#F3EFE7] text-[#11100E]'
                          : 'bg-[#181613] text-[#F3EFE7] hover:bg-[#221F1B]'
                      }`}
                    >
                      <span className="truncate text-[14.5px] font-medium">
                        {product.shortTitle}
                      </span>
                      <span
                        className={`shrink-0 font-sans-brand text-[14px] tabular-nums ${
                          isSelected ? 'text-[#11100E]/80' : 'text-[#B8B1A6]'
                        }`}
                      >
                        {formatUsd(product.price)}
                      </span>
                    </button>
                  );
                })}
              </div>
            </section>

            {/* MATERIAL FINISH */}
            <section aria-labelledby="studio-step-02" className="fx-hero-item border-t border-[#F3EFE7]/10 py-7">
              <h2
                id="studio-step-02"
                className="font-sans-brand text-[16px] font-medium text-[#F3EFE7]"
              >
                Finish
              </h2>

              <div className="mt-4 space-y-2.5">
                {activeProduct.availableFinishes.map((fid) => {
                  const sw = FINISH_SWATCHES[fid];
                  const isSelected = activeFinish === fid;
                  return (
                    <button
                      key={fid}
                      type="button"
                      data-testid={`studio-finish-${fid}`}
                      aria-pressed={isSelected}
                      onClick={() => handleSelectFinishForActive(fid)}
                      className={`flex w-full items-center gap-4 rounded-xl p-4 text-left transition-colors ${
                        isSelected
                          ? 'bg-[#221F1B] ring-1 ring-[#C9B28B]/55'
                          : 'bg-[#181613] hover:bg-[#1E1B18]'
                      }`}
                    >
                      <span
                        aria-hidden="true"
                        className="h-9 w-9 shrink-0 rounded-full ring-1 ring-white/20"
                        style={{ backgroundColor: sw.chassisHex }}
                      />

                      <span className="min-w-0 flex-1">
                        <span className="flex items-center justify-between gap-2">
                          <span className="text-[15.5px] font-medium text-[#F3EFE7]">
                            {sw.name}
                          </span>
                          {isSelected && (
                            <Check className="h-4 w-4 text-[#C9B28B] stroke-[1.75]" />
                          )}
                        </span>
                        <span className="mt-1 block text-[13.5px] leading-[1.45] text-[#B8B1A6]">
                          {sw.materialNote}
                        </span>
                      </span>
                    </button>
                  );
                })}
              </div>
            </section>

            {/* COMPATIBLE COMPANION */}
            {compatibleProducts.length > 0 && (
              <>
                <section aria-labelledby="studio-step-03" className="fx-reveal border-t border-[#F3EFE7]/10 py-7">
                  <h2
                    id="studio-step-03"
                    className="font-sans-brand text-[16px] font-medium text-[#F3EFE7]"
                  >
                    Add a companion
                  </h2>

                <p className="mt-2 text-[13px] leading-relaxed text-[#F3F4F6]/54">
                  Verified ALPHA hardware engineered for direct compatibility with{' '}
                  {activeProduct.shortTitle}.
                </p>

                <div className="mt-4 space-y-3">
                  {compatibleProducts.map((companion) => {
                    const isIncluded = selectedCompanionIds.includes(companion.id);
                    const compFinish = getVerifiedFinish(companion);
                    const compSwatch = FINISH_SWATCHES[compFinish];

                    return (
                      <div
                        key={companion.id}
                        className={`rounded-[2px] border p-4 transition-colors ${
                          isIncluded
                            ? 'border-[#C9EF69]/65 bg-[#151821]'
                            : 'border-[#F3F4F6]/12 bg-[#0E1015]'
                        }`}
                      >
                        <div className="flex items-start gap-3.5">
                          <div className="h-16 w-16 shrink-0 overflow-hidden rounded-[2px] border border-[#F3F4F6]/12 bg-[#08090C] p-1.5">
                            <img
                              src={companion.studioPortraits.primary}
                              alt={companion.name}
                              className="h-full w-full object-contain"
                            />
                          </div>

                          <div className="min-w-0 flex-1">
                            <div className="flex items-start justify-between gap-2">
                              <div className="min-w-0">
                                <p className="font-mono-tech text-[9.5px] uppercase tracking-[0.14em] text-[#F3F4F6]/44">
                                  Verified System Companion
                                </p>
                                <p className="mt-0.5 text-[14.5px] font-medium text-[#F3F4F6]">
                                  {companion.name}
                                </p>
                              </div>
                              <span className="shrink-0 font-mono-tech text-[13px] tabular-nums text-[#F3F4F6]">
                                +{formatUsd(companion.price)}
                              </span>
                            </div>

                            <p className="mt-1 text-[12.5px] leading-snug text-[#F3F4F6]/56">
                              {companion.shortDiscoveryLine}
                            </p>

                            <div className="mt-3 flex flex-wrap items-center justify-between gap-2">
                              <button
                                type="button"
                                data-testid={`studio-companion-${companion.id}`}
                                aria-pressed={isIncluded}
                                onClick={() => handleToggleCompanion(companion.id)}
                                className={`inline-flex items-center gap-1.5 rounded-[2px] border px-3 py-1.5 font-mono-tech text-[10.5px] uppercase tracking-[0.12em] transition-colors ${
                                  isIncluded
                                    ? 'border-[#C9EF69] bg-[#C9EF69]/14 text-[#C9EF69]'
                                    : 'border-[#F3F4F6]/22 bg-[#08090C] text-[#F3F4F6]/82 hover:border-[#F3F4F6]/54 hover:text-[#F3F4F6]'
                                }`}
                              >
                                {isIncluded ? (
                                  <>
                                    <Check className="h-3 w-3" />
                                    <span>Included</span>
                                  </>
                                ) : (
                                  <>
                                    <Plus className="h-3 w-3" />
                                    <span>Add Companion</span>
                                  </>
                                )}
                              </button>

                              {/* Verified Companion Finish Selector */}
                              <div className="flex items-center gap-2">
                                <div
                                  role="group"
                                  aria-label={`Select finish for ${companion.name}`}
                                  className="flex items-center gap-1.5"
                                >
                                  {companion.availableFinishes.map((cfid) => {
                                    const csw = FINISH_SWATCHES[cfid];
                                    const isCompActive = compFinish === cfid;
                                    return (
                                      <button
                                        key={cfid}
                                        type="button"
                                        title={`${csw.name} — ${csw.materialNote}`}
                                        aria-label={`Select ${csw.name} finish for ${companion.name}`}
                                        aria-pressed={isCompActive}
                                        onClick={() => onSelectFinish(companion.id, cfid)}
                                        className={`h-4 w-4 rounded-full border transition-transform ${
                                          isCompActive
                                            ? 'scale-110 border-[#F3F4F6] ring-1 ring-[#26C6DA] ring-offset-1 ring-offset-[#151821]'
                                            : 'border-white/25 hover:scale-110'
                                        }`}
                                        style={{ backgroundColor: csw.chassisHex }}
                                      />
                                    );
                                  })}
                                </div>
                                <span className="font-mono-tech text-[10px] text-[#F3F4F6]/50">
                                  {compSwatch.name}
                                </span>
                              </div>
                            </div>
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </section>
              <div aria-hidden="true" className="fx-line-draw h-px w-full bg-[#F3F4F6]/12" />
              </>
            )}

            {/* =============================================================
                CONFIGURATION SUMMARY & CART HANDOFF
                ============================================================= */}
            <section
              aria-label="Configuration summary"
              className="fx-reveal pt-7"
            >
              <div className="rounded-[2px] border border-[#F3F4F6]/18 bg-[#0E1015] p-5 sm:p-6">
                <div className="flex items-center justify-between border-b border-[#F3F4F6]/10 pb-3.5">
                  <p className="alpha-index-label text-[#F3F4F6]/52">
                    Configuration Summary
                  </p>
                  <span className="font-mono-tech text-[10.5px] uppercase tracking-[0.14em] text-[#F3F4F6]/52">
                    0{1 + selectedCompanions.length}{' '}
                    {selectedCompanions.length === 0 ? 'Item' : 'Items'}
                  </span>
                </div>

                <ul className="mt-4 space-y-3 text-[13.5px]">
                  {/* Primary Instrument Line */}
                  <li className="flex items-start justify-between gap-4">
                    <div className="min-w-0">
                      <p className="font-medium text-[#F3F4F6]">{activeProduct.name}</p>
                      <p className="mt-0.5 flex items-center gap-1.5 font-mono-tech text-[11px] text-[#F3F4F6]/62">
                        <span
                          aria-hidden="true"
                          className="h-2 w-2 rounded-full border border-white/25"
                          style={{ backgroundColor: activeSwatch.chassisHex }}
                        />
                        <span data-testid="studio-summary-finish">{activeSwatch.name}</span>
                      </p>
                    </div>
                    <span className="shrink-0 font-mono-tech text-[13.5px] tabular-nums text-[#F3F4F6]">
                      {formatUsd(activeProduct.price)}
                    </span>
                  </li>

                  {/* Selected Companion Lines */}
                  {selectedCompanions.map((companion) => {
                    const cFinish = getVerifiedFinish(companion);
                    const cSwatch = FINISH_SWATCHES[cFinish];
                    return (
                      <li
                        key={companion.id}
                        className="flex items-start justify-between gap-4 border-t border-[#F3F4F6]/8 pt-3"
                      >
                        <div className="min-w-0">
                          <div className="flex items-center gap-2">
                            <p className="font-medium text-[#F3F4F6]/90">
                              {companion.name}
                            </p>
                            <button
                              type="button"
                              onClick={() => handleToggleCompanion(companion.id)}
                              aria-label={`Remove ${companion.name}`}
                              className="text-[#F3F4F6]/40 transition-colors hover:text-[#F3F4F6]"
                            >
                              <X className="h-3.5 w-3.5" />
                            </button>
                          </div>
                          <p className="mt-0.5 flex items-center gap-1.5 font-mono-tech text-[11px] text-[#F3F4F6]/58">
                            <span
                              aria-hidden="true"
                              className="h-2 w-2 rounded-full border border-white/25"
                              style={{ backgroundColor: cSwatch.chassisHex }}
                            />
                            <span>{cSwatch.name}</span>
                          </p>
                        </div>
                        <span className="shrink-0 font-mono-tech text-[13.5px] tabular-nums text-[#F3F4F6]/90">
                          {formatUsd(companion.price)}
                        </span>
                      </li>
                    );
                  })}
                </ul>

                {/* Exact Verified Total */}
                <div className="mt-5 flex items-baseline justify-between gap-4 border-t border-[#F3F4F6]/14 pt-4">
                  <span className="alpha-index-label text-[#F3F4F6]/58">
                    Total Configuration
                  </span>
                  <span
                    data-testid="studio-summary-total"
                    className="font-sans-brand text-[26px] font-semibold tabular-nums tracking-[-0.025em] text-[#F3F4F6]"
                  >
                    {formatUsd(totalPrice)}
                  </span>
                </div>

                {/* Primary CTA */}
                <button
                  type="button"
                  data-testid="studio-add-to-cart-btn"
                  onClick={handleAddConfigurationToCart}
                  className="alpha-btn-monolith mt-5 w-full px-6 py-4 text-[14px]"
                >
                  {justAdded ? (
                    <>
                      <Check className="h-4 w-4 text-[#08090C]" />
                      <span>Configuration Added to Cart</span>
                    </>
                  ) : (
                    <>
                      <ShoppingBag className="h-4 w-4" />
                      <span className="alpha-btn-roll">
                        <span>Add Configuration to Cart</span>
                        <span aria-hidden="true">Add Configuration to Cart</span>
                      </span>
                    </>
                  )}
                </button>

                {/* Secondary Actions */}
                <div className="mt-4 flex flex-wrap items-center justify-between gap-3 border-t border-[#F3F4F6]/10 pt-4">
                  <button
                    type="button"
                    onClick={() => nav.onNavigateProduct(activeProduct.id)}
                    className="inline-flex items-center gap-1.5 font-mono-tech text-[11px] uppercase tracking-[0.14em] text-[#F3F4F6]/76 transition-colors hover:text-[#FFFFFF]"
                  >
                    <span>View Full Monograph</span>
                    <ArrowUpRight className="h-3.5 w-3.5" />
                  </button>

                  <button
                    type="button"
                    onClick={() => nav.onNavigateDiscover()}
                    className="inline-flex items-center gap-1.5 font-mono-tech text-[11px] uppercase tracking-[0.14em] text-[#F3F4F6]/54 transition-colors hover:text-[#F3F4F6]"
                  >
                    <Layers className="h-3.5 w-3.5" />
                    <span>Compare Catalogue</span>
                  </button>
                </div>
              </div>
            </section>
          </div>
        </div>
      </section>

      {/* =====================================================================
          WARM GALLERY LIMESTONE (#F1EFEA) — MATERIAL & SURFACE FIDELITY STRIP
          ===================================================================== */}
      <section
        aria-labelledby="studio-material-fidelity-heading"
        className="mt-14 border-b border-[#121316]/12 bg-[#F1EFEA] text-[#121316]"
      >
        <div aria-hidden="true" className="fx-line-draw h-px w-full bg-[#121316]/14" />
        <div className="mx-auto max-w-[1680px] px-4 py-16 sm:px-8 md:px-10 md:py-20 lg:px-12">
          <div className="fx-reveal flex flex-col gap-5 pb-8 lg:flex-row lg:items-end lg:justify-between">
            <div>
              <p className="alpha-index-label text-[#121316]/55">
                Material &amp; Surface Fidelity · {activeProduct.sku}
              </p>
              <h2
                id="studio-material-fidelity-heading"
                className="font-editorial mt-2.5 text-[clamp(2.1rem,4vw,3.5rem)] leading-[0.96] tracking-[-0.025em] text-[#121316]"
              >
                Verified finishes for{' '}
                <span className="italic">{activeProduct.shortTitle}.</span>
              </h2>
            </div>
            <p className="max-w-[48ch] text-[14.5px] leading-[1.6] text-[#121316]/68">
              Every surface specification listed below corresponds directly to the verified
              finishes available for {activeProduct.name}. Select a material plate to update the
              studio stage above.
            </p>
          </div>
          <div aria-hidden="true" className="fx-line-draw h-px w-full bg-[#121316]/14" />

          <div
            className={`fx-reveal mt-8 grid grid-cols-1 gap-4 sm:grid-cols-2 ${materialGridColsClass}`}
          >
            {activeProduct.availableFinishes.map((fid, idx) => {
              const sw = FINISH_SWATCHES[fid];
              const isCurrent = activeFinish === fid;
              const plateIndex = String(idx + 1).padStart(2, '0');

              return (
                <button
                  key={fid}
                  type="button"
                  onClick={() => handleSelectFinishForActive(fid)}
                  aria-pressed={isCurrent}
                  className={`flex flex-col justify-between rounded-[2px] border p-5 text-left transition-colors ${
                    isCurrent
                      ? 'border-[#121316] bg-[#FFFFFF]'
                      : 'border-[#121316]/16 bg-[#F1EFEA] hover:border-[#121316]/46 hover:bg-[#FFFFFF]/70'
                  }`}
                >
                  <div>
                    <div className="flex items-center justify-between font-mono-tech text-[10.5px] uppercase tracking-[0.14em] text-[#121316]/55">
                      <span>Finish {plateIndex}</span>
                      <span>{isCurrent ? 'Active on Stage' : 'Preview'}</span>
                    </div>

                    {/* Multi-layer Material Swatch Plate */}
                    <div className="mt-4 flex h-16 w-full overflow-hidden rounded-[2px] border border-[#121316]/16">
                      <span
                        aria-hidden="true"
                        className="flex-1"
                        style={{ backgroundColor: sw.chassisHex }}
                      />
                      <span
                        aria-hidden="true"
                        className="w-8"
                        style={{ backgroundColor: sw.secondaryHex }}
                      />
                      <span
                        aria-hidden="true"
                        className="w-4"
                        style={{ backgroundColor: sw.trimHex }}
                      />
                      <span
                        aria-hidden="true"
                        className="w-1.5"
                        style={{ backgroundColor: sw.accentSlitHex }}
                      />
                    </div>

                    <h3 className="mt-4 font-sans-brand text-[18px] font-semibold tracking-[-0.02em] text-[#121316]">
                      {sw.name}
                    </h3>
                    <p className="mt-1.5 text-[13.5px] leading-[1.55] text-[#121316]/72">
                      {sw.materialNote}
                    </p>
                  </div>

                  <div className="mt-5 flex items-center justify-between border-t border-[#121316]/12 pt-3 font-mono-tech text-[10.5px] uppercase tracking-[0.12em] text-[#121316]/58">
                    <span>{sw.metalness >= 0.5 ? 'Satin Metal Surface' : 'Matte Surface'}</span>
                    <span className="tabular-nums">{sw.chassisHex}</span>
                  </div>
                </button>
              );
            })}
          </div>
        </div>
      </section>

      <GlobalFooter nav={nav} />
    </main>
  );
}
