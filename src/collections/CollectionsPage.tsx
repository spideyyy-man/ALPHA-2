import { useMemo, useState } from 'react';
import { ArrowDown, ArrowUpRight, Check, Plus, SlidersHorizontal } from 'lucide-react';
import {
  CATALOG_PRODUCTS,
  CatalogProduct,
  COLLECTION_CATEGORIES,
  CollectionCategoryId,
  FINISH_SWATCHES,
  FinishId,
} from '../catalog/products';
import { formatUsd } from '../design-system/tokens';
import { ComparisonSheet } from './ComparisonSheet';

type EnvironmentFilterId = 'all' | 'cordless-hybrid' | 'ac' | 'weatherproof' | 'in-room';
type SortMode = 'curated' | 'price-asc' | 'price-desc';

interface CollectionsPageProps {
  initialCategory?: string;
  selectedFinishes: Record<string, FinishId>;
  onSelectFinish: (productId: string, finish: FinishId) => void;
  onAddToBag: (productId: string, finish: FinishId) => void;
  onNavigateProduct: (productId: string) => void;
  onNavigateHomeStop: (stopIndex?: number) => void;
}

function getEditorialGridClasses(
  span: CatalogProduct['editorialSpan'],
  isFilteredOrSorted: boolean
): { colClass: string; aspectClass: string } {
  if (isFilteredOrSorted) {
    return {
      colClass: 'md:col-span-6 lg:col-span-6',
      aspectClass: 'aspect-[16/11]',
    };
  }
  switch (span) {
    case 'feature-7':
      return {
        colClass: 'md:col-span-6 lg:col-span-7',
        aspectClass: 'aspect-[16/10]',
      };
    case 'tall-5':
      return {
        colClass: 'md:col-span-6 lg:col-span-5',
        aspectClass: 'aspect-[5/4] lg:aspect-[4/3.6]',
      };
    case 'panorama-8':
      return {
        colClass: 'md:col-span-6 lg:col-span-8',
        aspectClass: 'aspect-[16/9] lg:aspect-[21/10]',
      };
    case 'compact-4':
      return {
        colClass: 'md:col-span-6 lg:col-span-4',
        aspectClass: 'aspect-[5/4] lg:aspect-[1/0.98]',
      };
    case 'balanced-6':
    default:
      return {
        colClass: 'md:col-span-6 lg:col-span-6',
        aspectClass: 'aspect-[16/10.5]',
      };
  }
}

export function CollectionsPage({
  initialCategory,
  selectedFinishes,
  onSelectFinish,
  onAddToBag,
  onNavigateProduct,
  onNavigateHomeStop,
}: CollectionsPageProps) {
  const validInitialCat = COLLECTION_CATEGORIES.some((c) => c.id === initialCategory)
    ? (initialCategory as CollectionCategoryId)
    : 'all';

  const [activeCategory, setActiveCategory] = useState<CollectionCategoryId>(validInitialCat);
  const [envFilter, setEnvFilter] = useState<EnvironmentFilterId>('all');
  const [finishFilter, setFinishFilter] = useState<FinishId | 'all'>('all');
  const [sortMode, setSortMode] = useState<SortMode>('curated');
  const [filtersExpanded, setFiltersExpanded] = useState(false);

  const [compareIds, setCompareIds] = useState<string[]>([]);
  const [isCompareOpen, setIsCompareOpen] = useState(false);

  const toggleCompare = (productId: string) => {
    setCompareIds((prev) => {
      if (prev.includes(productId)) {
        return prev.filter((id) => id !== productId);
      }
      if (prev.length >= 3) {
        return [...prev.slice(1), productId];
      }
      return [...prev, productId];
    });
  };

  const resetAllFilters = () => {
    setActiveCategory('all');
    setEnvFilter('all');
    setFinishFilter('all');
    setSortMode('curated');
  };

  const categoryCounts = useMemo(() => {
    const counts: Record<CollectionCategoryId, number> = {
      all: CATALOG_PRODUCTS.length,
      'home-stereo': 0,
      'cinema-sub': 0,
      'portable-event': 0,
      accessories: 0,
    };
    for (const p of CATALOG_PRODUCTS) {
      counts[p.collectionCategory] += 1;
    }
    return counts;
  }, []);

  const filteredProducts = useMemo(() => {
    const base = CATALOG_PRODUCTS.filter((p) => {
      if (activeCategory !== 'all' && p.collectionCategory !== activeCategory) return false;
      if (envFilter === 'cordless-hybrid' && p.powerType !== 'cordless' && p.powerType !== 'hybrid') {
        return false;
      }
      if (envFilter === 'ac' && p.powerType !== 'ac') return false;
      if (envFilter === 'weatherproof' && !p.isWeatherproof) return false;
      if (envFilter === 'in-room' && !p.inListeningRoom) return false;
      if (finishFilter !== 'all' && !p.availableFinishes.includes(finishFilter)) return false;
      return true;
    });

    if (sortMode === 'price-asc') {
      return [...base].sort((a, b) => a.price - b.price);
    }
    if (sortMode === 'price-desc') {
      return [...base].sort((a, b) => b.price - a.price);
    }
    return base;
  }, [activeCategory, envFilter, finishFilter, sortMode]);

  const compareProducts = useMemo(
    () =>
      compareIds
        .map((id) => CATALOG_PRODUCTS.find((p) => p.id === id))
        .filter((p): p is CatalogProduct => Boolean(p)),
    [compareIds]
  );

  const hasActiveRefinements =
    activeCategory !== 'all' ||
    envFilter !== 'all' ||
    finishFilter !== 'all' ||
    sortMode !== 'curated';

  const isFilteredOrSorted =
    activeCategory !== 'all' ||
    envFilter !== 'all' ||
    finishFilter !== 'all' ||
    sortMode !== 'curated';

  const flagshipDuo = CATALOG_PRODUCTS.find((p) => p.id === 'alpha-studio-duo')!;
  const flagshipMonolith = CATALOG_PRODUCTS.find((p) => p.id === 'alpha-monolith-01')!;

  return (
    <div
      data-testid="collections-page"
      className="min-h-screen overflow-x-hidden bg-[#0D0F11] text-[#F7F3EB]"
    >
      {/* =====================================================================
          2.2 COLLECTIONS LANDING INTRODUCTION
          ===================================================================== */}
      <section
        data-testid="collections-hero"
        aria-label="ALPHA Collections Introduction"
        className="border-b border-[#F7F3EB]/10 pt-28 pb-16 md:pt-36 md:pb-24"
      >
        <div className="mx-auto max-w-[1520px] px-6 md:px-14">
          <div className="grid grid-cols-1 items-end gap-12 lg:grid-cols-12 lg:gap-14">
            {/* Editorial Brand Statement */}
            <div className="lg:col-span-7">
              <div className="flex items-center gap-3.5">
                <span className="h-px w-8 bg-[#C7BCA9]/65" aria-hidden="true" />
                <p className="text-[12px] tracking-[0.22em] uppercase text-[#C7BCA9]">
                  ALPHA 2.0 · Complete Collection · Eight Instruments
                </p>
              </div>

              <h1
                data-testid="collections-hero-headline"
                className="font-editorial mt-5 text-[clamp(3.1rem,6.0vw,6.1rem)] leading-[0.95] tracking-[-0.024em] text-[#F7F3EB]"
              >
                Designed to be heard.
                <br />
                Built to be experienced.
              </h1>

              <p className="mt-6 max-w-[54ch] text-[16.5px] leading-[1.64] text-[#DDD5C8] md:text-[18px]">
                Every ALPHA instrument is milled, tuned, and finished as a permanent object of
                industrial design—from force-cancelling residential loudspeakers and spatial cinema
                arrays to IP67 field capsules.
              </p>

              <div className="mt-9 flex flex-wrap items-center gap-6">
                <a
                  href="#catalogue-grid"
                  data-testid="enter-catalogue-btn"
                  className="inline-flex items-center gap-3 bg-[#F5F1E9] px-7 py-3.5 text-[14px] font-medium text-[#0D0F11] transition-colors hover:bg-white"
                >
                  <span>Explore the Eight Instruments</span>
                  <ArrowDown className="h-4 w-4 stroke-[1.6]" />
                </a>

                <button
                  type="button"
                  onClick={() => onNavigateHomeStop()}
                  className="text-[14.5px] text-[#DDD5C8] underline-offset-4 transition-colors hover:text-[#F7F3EB] hover:underline"
                >
                  Return to the Listening Room
                </button>
              </div>
            </div>

            {/* Art-Directed Flagship Studio Diptych (Real GLB Renders — Zero Stock Photos) */}
            <div className="grid grid-cols-12 gap-4 lg:col-span-5">
              <button
                type="button"
                onClick={() => onNavigateProduct(flagshipDuo.id)}
                className="group col-span-7 overflow-hidden border border-[#F7F3EB]/10 bg-[#121417] text-left"
              >
                <div className="aspect-[4/4.3] overflow-hidden bg-[#101215]">
                  <img
                    src={flagshipDuo.studioPortraits.primary}
                    alt={flagshipDuo.name}
                    className="h-full w-full object-cover transition-transform duration-700 ease-out group-hover:scale-[1.03]"
                  />
                </div>
                <div className="flex items-baseline justify-between px-4 py-3 text-[12.5px]">
                  <span className="text-[#DDD5C8]">{flagshipDuo.shortTitle}</span>
                  <span className="tabular-nums text-[#9E968B]">{formatUsd(flagshipDuo.price)}</span>
                </div>
              </button>

              <button
                type="button"
                onClick={() => onNavigateProduct(flagshipMonolith.id)}
                className="group col-span-5 flex flex-col justify-between overflow-hidden border border-[#F7F3EB]/10 bg-[#121417] text-left"
              >
                <div className="aspect-[4/4.9] w-full overflow-hidden bg-[#101215]">
                  <img
                    src={flagshipMonolith.studioPortraits.alternate}
                    alt={flagshipMonolith.name}
                    className="h-full w-full object-cover transition-transform duration-700 ease-out group-hover:scale-[1.04]"
                  />
                </div>
                <div className="px-3.5 py-3 text-[12px]">
                  <span className="block text-[#DDD5C8]">{flagshipMonolith.shortTitle}</span>
                  <span className="mt-0.5 block tabular-nums text-[#9E968B]">
                    {formatUsd(flagshipMonolith.price)}
                  </span>
                </div>
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* =====================================================================
          2.5 DISCREET CATEGORY NAVIGATION, VERIFIED FILTERS & SORT
          ===================================================================== */}
      <section
        id="catalogue-grid"
        aria-label="ALPHA Product Catalogue"
        className="mx-auto max-w-[1520px] scroll-mt-24 px-6 py-12 md:px-14 md:py-16"
      >
        <div className="border-b border-[#F7F3EB]/12 pb-5">
          <div className="flex flex-col justify-between gap-5 lg:flex-row lg:items-center">
            {/* Verified Category Strip */}
            <div
              role="tablist"
              aria-label="Product categories"
              className="flex items-center gap-6 overflow-x-auto pb-1 text-[14.5px] whitespace-nowrap"
            >
              {COLLECTION_CATEGORIES.map((cat) => {
                const isActive = activeCategory === cat.id;
                return (
                  <button
                    key={cat.id}
                    role="tab"
                    type="button"
                    data-testid={`category-tab-${cat.id}`}
                    aria-selected={isActive}
                    onClick={() => setActiveCategory(cat.id)}
                    className={`relative pb-2.5 transition-colors ${
                      isActive
                        ? 'font-medium text-[#F7F3EB]'
                        : 'text-[#9E968B] hover:text-[#DDD5C8]'
                    }`}
                  >
                    <span>{cat.label}</span>
                    <span className="ml-1.5 font-mono-tech text-[11px] text-[#9E968B]">
                      {categoryCounts[cat.id]}
                    </span>
                    {isActive && (
                      <span
                        aria-hidden="true"
                        className="absolute right-0 bottom-0 left-0 h-[1.5px] bg-[#C7BCA9]"
                      />
                    )}
                  </button>
                );
              })}
            </div>

            {/* Discreet Filter Toggle & Sort Control */}
            <div className="flex flex-wrap items-center justify-between gap-5 text-[13.5px] lg:justify-end">
              <button
                type="button"
                data-testid="toggle-refinements-btn"
                aria-expanded={filtersExpanded}
                onClick={() => setFiltersExpanded((v) => !v)}
                className={`inline-flex items-center gap-2 border px-3.5 py-1.5 transition-colors ${
                  filtersExpanded || envFilter !== 'all' || finishFilter !== 'all'
                    ? 'border-[#C7BCA9]/60 text-[#F7F3EB]'
                    : 'border-[#F7F3EB]/12 text-[#DDD5C8] hover:border-[#F7F3EB]/28'
                }`}
              >
                <SlidersHorizontal className="h-3.5 w-3.5 stroke-[1.6]" />
                <span>Filter</span>
                {(envFilter !== 'all' || finishFilter !== 'all') && (
                  <span className="h-1.5 w-1.5 rounded-full bg-[#C7BCA9]" />
                )}
              </button>

              <label className="flex items-center gap-2.5 text-[#9E968B]">
                <span>Sort</span>
                <select
                  data-testid="catalog-sort"
                  value={sortMode}
                  onChange={(e) => setSortMode(e.target.value as SortMode)}
                  className="border border-[#F7F3EB]/12 bg-[#121518] px-3 py-1.5 text-[#F7F3EB] focus:border-[#C7BCA9] focus:outline-none"
                >
                  <option value="curated">Curated Order</option>
                  <option value="price-asc">Price: Low to High</option>
                  <option value="price-desc">Price: High to Low</option>
                </select>
              </label>

              {hasActiveRefinements && (
                <button
                  type="button"
                  data-testid="reset-filters-btn"
                  onClick={resetAllFilters}
                  className="text-[#C7BCA9] underline-offset-4 hover:text-[#F7F3EB] hover:underline"
                >
                  Reset
                </button>
              )}
            </div>
          </div>

          {/* Expandable Discreet Refinements Drawer */}
          {filtersExpanded && (
            <div
              data-testid="refinements-panel"
              className="mt-5 grid grid-cols-1 gap-6 border-t border-[#F7F3EB]/8 pt-5 md:grid-cols-2"
            >
              {/* Environment / Operation Filter */}
              <div>
                <p className="text-[11px] tracking-[0.16em] uppercase text-[#9E968B]">
                  Operation &amp; Environment
                </p>
                <div className="mt-2.5 flex flex-wrap gap-2 text-[12.5px]">
                  {(
                    [
                      ['all', 'All'],
                      ['cordless-hybrid', 'Cordless & Hybrid'],
                      ['ac', 'AC Architectural'],
                      ['weatherproof', 'Weatherproof (IP67 / IPX4)'],
                      ['in-room', 'In the Listening Room'],
                    ] as [EnvironmentFilterId, string][]
                  ).map(([id, label]) => (
                    <button
                      key={id}
                      type="button"
                      data-testid={`filter-env-${id}`}
                      onClick={() => setEnvFilter(id)}
                      className={`border px-3 py-1.5 transition-colors ${
                        envFilter === id
                          ? 'border-[#C7BCA9] bg-[#C7BCA9]/12 text-[#F7F3EB]'
                          : 'border-[#F7F3EB]/10 text-[#9E968B] hover:text-[#DDD5C8]'
                      }`}
                    >
                      {label}
                    </button>
                  ))}
                </div>
              </div>

              {/* Verified Material Finish Filter */}
              <div>
                <p className="text-[11px] tracking-[0.16em] uppercase text-[#9E968B]">
                  Material Finish
                </p>
                <div className="mt-2.5 flex flex-wrap items-center gap-2.5 text-[12.5px]">
                  <button
                    type="button"
                    data-testid="filter-finish-all"
                    onClick={() => setFinishFilter('all')}
                    className={`border px-3 py-1.5 transition-colors ${
                      finishFilter === 'all'
                        ? 'border-[#C7BCA9] bg-[#C7BCA9]/12 text-[#F7F3EB]'
                        : 'border-[#F7F3EB]/10 text-[#9E968B] hover:text-[#DDD5C8]'
                    }`}
                  >
                    All Finishes
                  </button>
                  {(Object.keys(FINISH_SWATCHES) as FinishId[]).map((fid) => {
                    const sw = FINISH_SWATCHES[fid];
                    const active = finishFilter === fid;
                    return (
                      <button
                        key={fid}
                        type="button"
                        data-testid={`filter-finish-${fid}`}
                        onClick={() => setFinishFilter(fid)}
                        className={`inline-flex items-center gap-2 border px-3 py-1.5 transition-colors ${
                          active
                            ? 'border-[#C7BCA9] bg-[#C7BCA9]/12 text-[#F7F3EB]'
                            : 'border-[#F7F3EB]/10 text-[#9E968B] hover:text-[#DDD5C8]'
                        }`}
                      >
                        <span
                          className="h-2.5 w-2.5 rounded-full border border-white/20"
                          style={{ backgroundColor: sw.chassisHex }}
                        />
                        <span>{sw.name}</span>
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Result Count & Category Subtitle */}
        <div className="mt-5 flex items-center justify-between text-[13px] text-[#9E968B]">
          <p>
            {COLLECTION_CATEGORIES.find((c) => c.id === activeCategory)?.subtitle}
          </p>
          <p data-testid="catalog-result-count" className="font-mono-tech text-[12px]">
            Showing {filteredProducts.length} of {CATALOG_PRODUCTS.length}
          </p>
        </div>

        {/* ===================================================================
            2.4 & 2.7 EDITORIAL PRODUCT DISCOVERY GRID (OR EMPTY STATE)
            =================================================================== */}
        {filteredProducts.length === 0 ? (
          <div
            data-testid="catalog-empty-state"
            className="my-16 border border-[#F7F3EB]/10 bg-[#121518] px-8 py-16 text-center"
          >
            <p className="font-editorial text-[34px] text-[#F7F3EB]">
              No ALPHA instruments match this combination.
            </p>
            <p className="mx-auto mt-3 max-w-md text-[15px] text-[#9E968B]">
              Certain architectural cinema instruments are produced exclusively in Anodized Slate,
              Raw Titanium, or Brushed Brass. Reset refinements to view the full collection.
            </p>
            <button
              type="button"
              onClick={resetAllFilters}
              className="mt-7 bg-[#F5F1E9] px-6 py-3 text-[13.5px] font-medium text-[#0D0F11] transition-colors hover:bg-white"
            >
              Reset all filters
            </button>
          </div>
        ) : (
          <div
            data-testid="catalog-editorial-grid"
            className="mt-10 grid grid-cols-1 gap-y-16 md:grid-cols-12 md:gap-x-9 md:gap-y-20"
          >
            {filteredProducts.map((product, idx) => {
              const { colClass, aspectClass } = getEditorialGridClasses(
                product.editorialSpan,
                isFilteredOrSorted
              );
              const activeFinish = selectedFinishes[product.id] ?? product.defaultFinish;
              const isCompared = compareIds.includes(product.id);

              return (
                <article
                  key={product.id}
                  data-testid={`catalog-item-${product.id}`}
                  className={`group flex flex-col justify-between ${colClass}`}
                >
                  <div>
                    {/* Studio GLB Dual-Angle Portrait Stage */}
                    <div
                      onClick={() => onNavigateProduct(product.id)}
                      onKeyDown={(e) => {
                        if (e.key === 'Enter' || e.key === ' ') {
                          e.preventDefault();
                          onNavigateProduct(product.id);
                        }
                      }}
                      role="link"
                      tabIndex={0}
                      aria-label={`Explore ${product.name}`}
                      className={`relative w-full cursor-pointer overflow-hidden border border-[#F7F3EB]/10 bg-[#111316] focus-visible:ring-2 focus-visible:ring-[#C7BCA9] focus-visible:outline-none ${aspectClass}`}
                    >
                      {/* Primary Three-Quarter Studio GLB Render */}
                      <img
                        src={product.studioPortraits.primary}
                        alt={product.name}
                        loading={idx < 2 ? 'eager' : 'lazy'}
                        className="h-full w-full object-cover transition-all duration-700 ease-out group-hover:scale-[1.03] group-hover:opacity-0 group-focus-visible:opacity-0"
                      />
                      {/* Alternate Studio GLB Angle Crossfade on Hover / Focus */}
                      <img
                        src={product.studioPortraits.alternate}
                        alt=""
                        aria-hidden="true"
                        loading="lazy"
                        className="pointer-events-none absolute inset-0 h-full w-full scale-[1.04] object-cover opacity-0 transition-all duration-700 ease-out group-hover:scale-100 group-hover:opacity-100 group-focus-visible:scale-100 group-focus-visible:opacity-100"
                      />

                      {/* Subtle Architectural Badges */}
                      <div className="pointer-events-none absolute inset-x-4 top-4 flex items-center justify-between text-[11px] tracking-[0.14em] uppercase">
                        <span className="bg-[#0D0F11]/78 px-2.5 py-1 text-[#C7BCA9] backdrop-blur-xs">
                          {product.categoryLabel}
                        </span>
                        {product.inListeningRoom && (
                          <span className="hidden bg-[#0D0F11]/78 px-2.5 py-1 text-[#9E968B] backdrop-blur-xs sm:inline-block">
                            In Listening Room
                          </span>
                        )}
                      </div>

                      {/* Compare Toggle Pill (Top-Right / Bottom-Right Accessible Action) */}
                      <div className="absolute right-4 bottom-4 z-10">
                        <button
                          type="button"
                          data-testid={`compare-toggle-${product.id}`}
                          aria-pressed={isCompared}
                          onClick={(e) => {
                            e.stopPropagation();
                            toggleCompare(product.id);
                          }}
                          className={`inline-flex items-center gap-1.5 border px-3 py-1.5 text-[11.5px] tracking-[0.08em] uppercase backdrop-blur-sm transition-colors ${
                            isCompared
                              ? 'border-[#F5F1E9] bg-[#F5F1E9] font-medium text-[#0D0F11]'
                              : 'border-[#F7F3EB]/20 bg-[#0D0F11]/75 text-[#DDD5C8] hover:border-[#C7BCA9] hover:text-[#F7F3EB]'
                          }`}
                        >
                          {isCompared ? (
                            <>
                              <Check className="h-3 w-3 stroke-[2]" />
                              <span>Comparing</span>
                            </>
                          ) : (
                            <>
                              <Plus className="h-3 w-3 stroke-[1.8]" />
                              <span>Compare</span>
                            </>
                          )}
                        </button>
                      </div>
                    </div>

                    {/* Editorial Product Information */}
                    <div className="mt-6">
                      <div className="flex items-baseline justify-between gap-4">
                        <h2 className="text-[22px] font-medium tracking-[-0.015em] text-[#F7F3EB] md:text-[25px]">
                          <button
                            type="button"
                            onClick={() => onNavigateProduct(product.id)}
                            className="text-left transition-colors hover:text-[#C7BCA9]"
                          >
                            {product.name}
                          </button>
                        </h2>
                        <span
                          data-testid={`catalog-price-${product.id}`}
                          className="text-[22px] font-medium tabular-nums text-[#F7F3EB] md:text-[24px]"
                        >
                          {formatUsd(product.price)}
                        </span>
                      </div>

                      <p className="font-editorial mt-1.5 text-[24px] leading-[1.12] text-[#DDD5C8] md:text-[28px]">
                        {product.editorialHeadline}
                      </p>

                      <p className="mt-3 max-w-[58ch] text-[15px] leading-[1.6] text-[#9E968B] md:text-[15.5px]">
                        {product.description}
                      </p>

                      {/* Verified Single-Line Acoustic Signature */}
                      <p className="font-mono-tech mt-3.5 text-[12px] text-[#C7BCA9]/85">
                        {product.essentialSpecs.map((s) => s.value).join('  ·  ')}
                      </p>
                    </div>
                  </div>

                  {/* Finish Swatches & Clear Discovery / Reserve Actions */}
                  <div className="mt-6 flex flex-wrap items-center justify-between gap-4 border-t border-[#F7F3EB]/10 pt-4">
                    <div className="flex items-center gap-2">
                      {product.availableFinishes.map((fid) => {
                        const sw = FINISH_SWATCHES[fid];
                        const selected = fid === activeFinish;
                        return (
                          <button
                            key={fid}
                            type="button"
                            aria-label={`${product.shortTitle} in ${sw.name}`}
                            onClick={() => onSelectFinish(product.id, fid)}
                            className={`flex h-6 w-6 items-center justify-center rounded-full transition-transform ${
                              selected ? 'ring-1 ring-[#F7F3EB]' : 'opacity-70 hover:opacity-100'
                            }`}
                          >
                            <span
                              className="h-3.5 w-3.5 rounded-full border border-white/20"
                              style={{ backgroundColor: sw.chassisHex }}
                            />
                          </button>
                        );
                      })}
                      <span className="ml-1.5 text-[12px] text-[#9E968B]">
                        {FINISH_SWATCHES[activeFinish]?.name}
                      </span>
                    </div>

                    <div className="flex items-center gap-5 text-[14px]">
                      <button
                        type="button"
                        onClick={() => onAddToBag(product.id, activeFinish)}
                        className="text-[#9E968B] transition-colors hover:text-[#F7F3EB]"
                      >
                        Reserve
                      </button>

                      <button
                        type="button"
                        data-testid={`explore-product-${product.id}`}
                        onClick={() => onNavigateProduct(product.id)}
                        className="inline-flex items-center gap-1.5 font-medium text-[#F7F3EB] underline-offset-4 group-hover:underline"
                      >
                        <span>Explore {product.shortTitle}</span>
                        <ArrowUpRight className="h-4 w-4 stroke-[1.6] transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                      </button>
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </section>

      {/* Editorial Footer Bridge back to Listening Room */}
      <footer className="border-t border-[#F7F3EB]/10 bg-[#0B0D0F] py-16 md:py-20">
        <div className="mx-auto flex max-w-[1520px] flex-col justify-between gap-8 px-6 md:flex-row md:items-end md:px-14">
          <div>
            <p className="text-[11.5px] tracking-[0.20em] uppercase text-[#9E968B]">
              ALPHA — HEAR THE UNSEEN.
            </p>
            <h2 className="font-editorial mt-2 text-[34px] leading-tight text-[#F7F3EB] md:text-[42px]">
              Experience five instruments inhabited in residential architecture.
            </h2>
          </div>

          <button
            type="button"
            onClick={() => onNavigateHomeStop(0)}
            className="self-start border border-[#C7BCA9]/50 px-6 py-3.5 text-[14px] text-[#F7F3EB] transition-colors hover:border-[#F7F3EB] md:self-auto"
          >
            Enter the Listening Room →
          </button>
        </div>
      </footer>

      {/* =====================================================================
          2.6 FLOATING DISCREET COMPARISON BAR + COMPARISON SHEET
          ===================================================================== */}
      {compareProducts.length > 0 && !isCompareOpen && (
        <div
          data-testid="compare-floating-bar"
          className="fixed inset-x-4 bottom-5 z-40 mx-auto max-w-3xl border border-[#C7BCA9]/35 bg-[#121518]/95 px-5 py-3.5 shadow-2xl backdrop-blur-md md:px-7"
        >
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div className="flex items-center gap-3 text-[13.5px]">
              <span className="font-medium text-[#F7F3EB]">
                Compare ({compareProducts.length}/3)
              </span>
              <span className="hidden text-[#9E968B] sm:inline">
                {compareProducts.map((p) => p.shortTitle).join(' · ')}
              </span>
            </div>

            <div className="flex items-center gap-4">
              <button
                type="button"
                onClick={() => setCompareIds([])}
                className="text-[13px] text-[#9E968B] hover:text-[#F7F3EB]"
              >
                Clear
              </button>
              <button
                type="button"
                data-testid="open-comparison-btn"
                onClick={() => setIsCompareOpen(true)}
                className="bg-[#F5F1E9] px-5 py-2 text-[13px] font-medium text-[#0D0F11] transition-colors hover:bg-white"
              >
                Compare {compareProducts.length === 1 ? 'Specs' : 'Side by Side'}
              </button>
            </div>
          </div>
        </div>
      )}

      <ComparisonSheet
        products={compareProducts}
        isOpen={isCompareOpen}
        onClose={() => setIsCompareOpen(false)}
        onRemoveProduct={(id) => toggleCompare(id)}
        onClearAll={() => {
          setCompareIds([]);
          setIsCompareOpen(false);
        }}
        onNavigateProduct={onNavigateProduct}
        onAddToBag={onAddToBag}
      />
    </div>
  );
}
