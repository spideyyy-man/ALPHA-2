import { useEffect, useMemo, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import {
  ArrowUpRight,
  Check,
  ChevronDown,
  Compass,
  GitCompareArrows,
  RotateCcw,
  Search,
  SlidersHorizontal,
  X,
} from 'lucide-react';
import {
  CATALOG_PRODUCTS,
  CatalogProduct,
  FINISH_SWATCHES,
  FinishId,
  PRODUCT_MAP,
} from '../catalog/products';
import {
  getProductFamily,
  PRODUCT_FAMILIES,
  ProductFamilyId,
} from '../catalog/siteIndex';
import { ComparisonSheet } from '../collections/ComparisonSheet';
import { formatUsd } from '../design-system/tokens';
import { ScrollTrigger } from '../motion/eases';
import { syncLenisBounds } from '../motion/motionEngine';
import { useEditorialMotion } from '../motion/useEditorialMotion';
import { detectReducedMotion } from '../rendering/quality';
import { GlobalFooter, SiteNavigationHandlers } from '../shared/GlobalFooter';

export interface ProductDiscoveryPageProps {
  initialCategory?: string;
  initialQuery?: string;
  selectedFinishes: Record<string, FinishId>;
  onSelectFinish: (productId: string, finish: FinishId) => void;
  onAddToBag: (productId: string, finish: FinishId, openDrawer?: boolean) => void;
  nav: SiteNavigationHandlers;
}

type ConnectivityFilterId = 'all' | 'wifi-airplay' | 'bluetooth-54' | 'hdmi-earc' | 'xlr-trs';
type SortOrderId = 'curated' | 'price-asc' | 'price-desc';

const CONNECTIVITY_FILTERS: Array<{ id: ConnectivityFilterId; label: string }> = [
  { id: 'all', label: 'All' },
  { id: 'wifi-airplay', label: 'Wi-Fi 6 / AirPlay 2' },
  { id: 'bluetooth-54', label: 'Bluetooth 5.4' },
  { id: 'hdmi-earc', label: 'HDMI eARC' },
  { id: 'xlr-trs', label: 'XLR / TRS' },
];

const SORT_OPTIONS: Array<{ id: SortOrderId; label: string }> = [
  { id: 'curated', label: 'Curated Order' },
  { id: 'price-asc', label: 'Price: Low to High' },
  { id: 'price-desc', label: 'Price: High to Low' },
];

const CATALOG_FINISH_IDS: FinishId[] = (Object.keys(FINISH_SWATCHES) as FinishId[]).filter(
  (fid) => CATALOG_PRODUCTS.some((p) => p.availableFinishes.includes(fid))
);

const MAX_COMPARE_ITEMS = 3;

function normalizeFamilyCategory(raw?: string): ProductFamilyId {
  if (!raw) return 'all';
  const normalized = raw.trim().toLowerCase();
  const direct = PRODUCT_FAMILIES.find((f) => f.id === normalized);
  if (direct) return direct.id;
  if (normalized === 'home') return 'home-audio';
  if (normalized === 'cinema' || normalized === 'systems') return 'audio-systems';
  if (normalized === 'portable') return 'portable-audio';
  if (normalized === 'accessory') return 'accessories';
  return 'all';
}

function matchesConnectivity(product: CatalogProduct, filter: ConnectivityFilterId): boolean {
  if (filter === 'all') return true;
  const conn = product.connectivity.toLowerCase();
  switch (filter) {
    case 'wifi-airplay':
      return conn.includes('wi-fi 6') || conn.includes('airplay 2');
    case 'bluetooth-54':
      return conn.includes('bluetooth 5.4');
    case 'hdmi-earc':
      return conn.includes('hdmi earc');
    case 'xlr-trs':
      return conn.includes('xlr/trs') || conn.includes('xlr / trs');
    default:
      return true;
  }
}

function matchesSearchQuery(product: CatalogProduct, rawQuery: string): boolean {
  const q = rawQuery.trim().toLowerCase();
  if (!q) return true;
  const finishNames = product.availableFinishes
    .map((fid) => `${FINISH_SWATCHES[fid].name} ${FINISH_SWATCHES[fid].materialNote}`)
    .join(' ');
  const family = getProductFamily(product.id);
  const haystack = [
    product.name,
    product.shortTitle,
    product.sku,
    product.categoryLabel,
    family.label,
    product.positioningStatement,
    product.shortDiscoveryLine,
    product.connectivity,
    product.powerOutput,
    product.frequencyResponse,
    product.environmentalRating,
    product.powerSource,
    finishNames,
  ]
    .join(' ')
    .toLowerCase();
  return q.split(/\s+/).every((token) => haystack.includes(token));
}

interface CardGridLayout {
  spanClass: string;
  horizontal: boolean;
  imageAspectClass: string;
}

function getAsymmetricCardLayout(index: number, total: number): CardGridLayout {
  if (total === 1) {
    return {
      spanClass: 'md:col-span-2 lg:col-span-12',
      horizontal: true,
      imageAspectClass: 'aspect-[16/10] lg:aspect-auto lg:min-h-[420px]',
    };
  }
  if (total === 2) {
    return {
      spanClass: 'md:col-span-1 lg:col-span-6',
      horizontal: false,
      imageAspectClass: 'aspect-[16/11]',
    };
  }
  if (total === 3) {
    if (index === 0) {
      return {
        spanClass: 'md:col-span-2 lg:col-span-12',
        horizontal: true,
        imageAspectClass: 'aspect-[16/10] lg:aspect-auto lg:min-h-[400px]',
      };
    }
    return {
      spanClass: 'md:col-span-1 lg:col-span-6',
      horizontal: false,
      imageAspectClass: 'aspect-[16/11]',
    };
  }
  if (total === 4) {
    const isWide = index === 0 || index === 3;
    return {
      spanClass: isWide ? 'md:col-span-1 lg:col-span-7' : 'md:col-span-1 lg:col-span-5',
      horizontal: false,
      imageAspectClass: isWide ? 'aspect-[16/10]' : 'aspect-[4/3]',
    };
  }
  if (total === 5) {
    if (index === 0) {
      return {
        spanClass: 'md:col-span-2 lg:col-span-8',
        horizontal: true,
        imageAspectClass: 'aspect-[16/10] lg:aspect-auto lg:min-h-[380px]',
      };
    }
    if (index === 1) {
      return {
        spanClass: 'md:col-span-2 lg:col-span-4',
        horizontal: false,
        imageAspectClass: 'aspect-[4/3]',
      };
    }
    return {
      spanClass: 'md:col-span-1 lg:col-span-4',
      horizontal: false,
      imageAspectClass: 'aspect-[4/3]',
    };
  }
  if (total === 6) {
    if (index === 0 || index === 3) {
      return {
        spanClass: 'md:col-span-1 lg:col-span-7',
        horizontal: false,
        imageAspectClass: 'aspect-[16/10]',
      };
    }
    if (index === 1 || index === 2) {
      return {
        spanClass: 'md:col-span-1 lg:col-span-5',
        horizontal: false,
        imageAspectClass: 'aspect-[4/3]',
      };
    }
    return {
      spanClass: 'md:col-span-1 lg:col-span-6',
      horizontal: false,
      imageAspectClass: 'aspect-[16/11]',
    };
  }
  if (total === 7) {
    if (index === 0) {
      return {
        spanClass: 'md:col-span-2 lg:col-span-8',
        horizontal: true,
        imageAspectClass: 'aspect-[16/10] lg:aspect-auto lg:min-h-[380px]',
      };
    }
    if (index === 1) {
      return {
        spanClass: 'md:col-span-2 lg:col-span-4',
        horizontal: false,
        imageAspectClass: 'aspect-[4/3]',
      };
    }
    if (index === 2 || index === 3) {
      return {
        spanClass: 'md:col-span-1 lg:col-span-6',
        horizontal: false,
        imageAspectClass: 'aspect-[16/11]',
      };
    }
    return {
      spanClass: 'md:col-span-1 lg:col-span-4',
      horizontal: false,
      imageAspectClass: 'aspect-[4/3]',
    };
  }

  // Full 8-instrument curated asymmetric composition (all rows sum cleanly to 12 cols)
  switch (index) {
    case 0:
      return {
        spanClass: 'md:col-span-2 lg:col-span-8',
        horizontal: true,
        imageAspectClass: 'aspect-[16/10] lg:aspect-auto lg:min-h-[420px]',
      };
    case 1:
      return {
        spanClass: 'md:col-span-1 lg:col-span-4',
        horizontal: false,
        imageAspectClass: 'aspect-[4/3]',
      };
    case 2:
      return {
        spanClass: 'md:col-span-1 lg:col-span-7',
        horizontal: false,
        imageAspectClass: 'aspect-[16/9]',
      };
    case 3:
      return {
        spanClass: 'md:col-span-1 lg:col-span-5',
        horizontal: false,
        imageAspectClass: 'aspect-[4/3]',
      };
    case 4:
    case 5:
    case 6:
      return {
        spanClass: 'md:col-span-1 lg:col-span-4',
        horizontal: false,
        imageAspectClass: 'aspect-[4/3]',
      };
    default:
      return {
        spanClass: 'md:col-span-2 lg:col-span-12',
        horizontal: true,
        imageAspectClass: 'aspect-[16/10] lg:aspect-auto lg:min-h-[340px]',
      };
  }
}

export function ProductDiscoveryPage({
  initialCategory,
  initialQuery,
  selectedFinishes,
  onSelectFinish,
  onAddToBag,
  nav,
}: ProductDiscoveryPageProps) {
  const rootRef = useRef<HTMLElement>(null);
  const [selectedFamily, setSelectedFamily] = useState<ProductFamilyId>(() =>
    normalizeFamilyCategory(initialCategory)
  );
  const [selectedFinishFilter, setSelectedFinishFilter] = useState<FinishId | 'all'>('all');
  const [selectedConnectivity, setSelectedConnectivity] = useState<ConnectivityFilterId>('all');
  const [sortOrder, setSortOrder] = useState<SortOrderId>('curated');
  const [searchQuery, setSearchQuery] = useState<string>(initialQuery ?? '');
  const [isFiltersOpen, setIsFiltersOpen] = useState(false);
  const [compareIds, setCompareIds] = useState<string[]>([]);
  const [isCompareOpen, setIsCompareOpen] = useState(false);

  useEffect(() => {
    setSelectedFamily(normalizeFamilyCategory(initialCategory));
  }, [initialCategory]);

  useEffect(() => {
    if (typeof initialQuery === 'string') {
      setSearchQuery(initialQuery);
    }
  }, [initialQuery]);

  useEditorialMotion(rootRef, [
    selectedFamily,
    selectedFinishFilter,
    selectedConnectivity,
    sortOrder,
  ]);

  const activeFamilyDef = useMemo(
    () => PRODUCT_FAMILIES.find((f) => f.id === selectedFamily) ?? PRODUCT_FAMILIES[0],
    [selectedFamily]
  );

  const filteredProducts = useMemo(() => {
    const familyIds = new Set(activeFamilyDef.productIds);
    const matching = CATALOG_PRODUCTS.filter((product) => {
      if (selectedFamily !== 'all' && !familyIds.has(product.id)) return false;
      if (
        selectedFinishFilter !== 'all' &&
        !product.availableFinishes.includes(selectedFinishFilter)
      ) {
        return false;
      }
      if (!matchesConnectivity(product, selectedConnectivity)) return false;
      if (!matchesSearchQuery(product, searchQuery)) return false;
      return true;
    });

    if (sortOrder === 'price-asc') {
      return [...matching].sort((a, b) => a.price - b.price);
    }
    if (sortOrder === 'price-desc') {
      return [...matching].sort((a, b) => b.price - a.price);
    }
    return matching;
  }, [activeFamilyDef, selectedFamily, selectedFinishFilter, selectedConnectivity, searchQuery, sortOrder]);

  const activePanelFilterCount =
    (selectedFinishFilter !== 'all' ? 1 : 0) +
    (selectedConnectivity !== 'all' ? 1 : 0) +
    (sortOrder !== 'curated' ? 1 : 0);

  const hasActiveFilters =
    selectedFamily !== 'all' ||
    activePanelFilterCount > 0 ||
    searchQuery.trim().length > 0;

  const handleResetFilters = () => {
    setSelectedFamily('all');
    setSelectedFinishFilter('all');
    setSelectedConnectivity('all');
    setSortOrder('curated');
    setSearchQuery('');
  };

  const handleToggleCompare = (productId: string) => {
    setCompareIds((prev) => {
      if (prev.includes(productId)) {
        return prev.filter((id) => id !== productId);
      }
      if (prev.length >= MAX_COMPARE_ITEMS) {
        return [...prev.slice(1), productId];
      }
      return [...prev, productId];
    });
  };

  const compareProducts = useMemo(
    () =>
      compareIds
        .map((id) => PRODUCT_MAP[id])
        .filter((p): p is CatalogProduct => Boolean(p)),
    [compareIds]
  );

  const resolveProductFinish = (product: CatalogProduct): FinishId => {
    const chosen = selectedFinishes[product.id];
    if (chosen && product.availableFinishes.includes(chosen)) return chosen;
    return product.defaultFinish;
  };

  return (
    <main
      ref={rootRef}
      data-testid="product-discovery-page"
      className="min-h-screen bg-[#11100E] pt-22 text-[#F3EFE7]"
    >
      {/* =====================================================================
          EDITORIAL OPENING HEADER (ZERO BOXES, ZERO COUNTERS, WARM OBSIDIAN)
          ===================================================================== */}
      <section className="mx-auto max-w-[1620px] px-5 pt-4 pb-8 sm:px-8 md:px-12 lg:px-14">
        <div className="flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
          <div className="fx-hero-item">
            <h1 className="font-editorial text-[clamp(2.8rem,5vw,4.6rem)] leading-[0.94] tracking-[-0.025em] text-[#F3EFE7]">
              The ALPHA Collection
            </h1>
            <p className="mt-3 max-w-[52ch] text-[16.5px] leading-[1.6] text-[#B8B1A6]">
              Explore every speaker, soundbar, and studio reference across the complete hardware line.
            </p>
          </div>

          <div className="fx-hero-item flex flex-wrap items-center gap-6">
            <button
              type="button"
              onClick={() => nav.onNavigateCollections()}
              className="alpha-btn-monolith px-6 py-3 text-[14.5px]"
            >
              <Compass className="h-4 w-4 stroke-[1.5]" />
              <span>3D Gallery</span>
            </button>
            <button
              type="button"
              onClick={() => nav.onNavigateStudio()}
              className="alpha-link-quiet text-[15px] text-[#F3EFE7]/85 hover:text-[#FFFFFF]"
            >
              <SlidersHorizontal className="h-4 w-4 stroke-[1.5]" />
              <span>Configure in Studio</span>
            </button>
          </div>
        </div>
      </section>

      {/* =====================================================================
          BORDERLESS FILTER BAR (SENTENCE CASE, WARM BRONZE UNDERLINE, ZERO BOXES)
          ===================================================================== */}
      <section aria-label="Filter and sort ALPHA instruments" className="bg-[#11100E]">
        <div className="mx-auto max-w-[1620px] px-5 sm:px-8 md:px-12 lg:px-14">
          <div className="fx-hero-item flex flex-col gap-4 border-b border-[#F3EFE7]/10 pb-4 lg:flex-row lg:items-center lg:justify-between">
            {/* Left: Frameless Product Family Tabs (Zero 08 Queue Counts!) */}
            <div
              role="group"
              aria-label="Product family filter"
              className="flex items-center gap-6 overflow-x-auto sm:gap-8"
            >
              {PRODUCT_FAMILIES.map((fam) => {
                const isActive = selectedFamily === fam.id;
                return (
                  <button
                    key={fam.id}
                    type="button"
                    data-testid={`discover-family-${fam.id}`}
                    aria-pressed={isActive}
                    title={fam.label}
                    onClick={() => setSelectedFamily(fam.id)}
                    className={`relative shrink-0 py-1.5 font-sans-brand text-[15px] font-medium transition-colors ${
                      isActive ? 'text-[#F3EFE7]' : 'text-[#8A8378] hover:text-[#F3EFE7]'
                    }`}
                  >
                    <span>{fam.shortLabel}</span>
                    {isActive && (
                      <span
                        aria-hidden="true"
                        className="absolute inset-x-0 bottom-0 h-[1.5px] bg-[#C9B28B]"
                      />
                    )}
                  </button>
                );
              })}
            </div>

            {/* Right: Quiet Borderless Search + Frameless Filters Toggle */}
            <div className="flex flex-wrap items-center gap-5 lg:flex-nowrap">
              <div className="relative min-w-0 flex-1 sm:w-[220px] sm:flex-none lg:w-[240px]">
                <Search
                  aria-hidden="true"
                  className="pointer-events-none absolute top-1/2 left-0 h-4 w-4 -translate-y-1/2 text-[#8A8378] stroke-[1.5]"
                />
                <input
                  type="search"
                  data-testid="discover-search-input"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Search"
                  aria-label="Search ALPHA catalogue"
                  className="w-full border-b border-[#F3EFE7]/14 bg-transparent py-1.5 pr-6 pl-6 text-[14.5px] text-[#F3EFE7] placeholder:text-[#8A8378] transition-colors focus:border-[#C9B28B] focus:outline-none"
                />
                {searchQuery && (
                  <button
                    type="button"
                    onClick={() => setSearchQuery('')}
                    aria-label="Clear search query"
                    className="absolute top-1/2 right-0 -translate-y-1/2 p-1 text-[#8A8378] transition-colors hover:text-[#F3EFE7]"
                  >
                    <X className="h-3.5 w-3.5" />
                  </button>
                )}
              </div>

              <button
                type="button"
                data-testid="discover-filters-toggle"
                aria-expanded={isFiltersOpen}
                aria-controls="discover-filters-panel"
                onClick={() => setIsFiltersOpen((prev) => !prev)}
                className={`inline-flex shrink-0 items-center gap-2 font-sans-brand text-[14.5px] font-medium transition-colors ${
                  isFiltersOpen || activePanelFilterCount > 0
                    ? 'text-[#F3EFE7]'
                    : 'text-[#B8B1A6] hover:text-[#F3EFE7]'
                }`}
              >
                <SlidersHorizontal className="h-4 w-4 stroke-[1.5]" />
                <span>Filters</span>
                {activePanelFilterCount > 0 && (
                  <span
                    data-testid="discover-active-filter-count"
                    className="text-[13.5px] tabular-nums text-[#C9B28B]"
                  >
                    ({activePanelFilterCount})
                  </span>
                )}
                <ChevronDown
                  aria-hidden="true"
                  className={`h-4 w-4 stroke-[1.5] text-[#8A8378] transition-transform duration-200 ${
                    isFiltersOpen ? 'rotate-180' : ''
                  }`}
                />
              </button>

              {hasActiveFilters && (
                <button
                  type="button"
                  onClick={handleResetFilters}
                  className="inline-flex shrink-0 items-center gap-1.5 font-sans-brand text-[14px] font-medium text-[#C9B28B] transition-colors hover:text-[#F3EFE7]"
                >
                  <RotateCcw className="h-3.5 w-3.5 stroke-[1.5]" />
                  <span>Reset</span>
                </button>
              )}
            </div>
          </div>
        </div>

        {/* Collapsible Verified Finish, Interface & Sort Drawer */}
        <AnimatePresence initial={false}>
          {isFiltersOpen && (
            <motion.div
              id="discover-filters-panel"
              data-testid="discover-filters-panel"
              initial={{ height: 0, opacity: 0 }}
              animate={{ height: 'auto', opacity: 1 }}
              exit={{ height: 0, opacity: 0 }}
              transition={{
                duration: detectReducedMotion() ? 0 : 0.28,
                ease: [0.22, 1, 0.36, 1],
              }}
              onAnimationComplete={() => {
                syncLenisBounds();
                ScrollTrigger.refresh();
              }}
              className="overflow-hidden bg-[#171512]"
            >
              <div className="mx-auto max-w-[1620px] px-5 py-6 sm:px-8 md:px-12 lg:px-14">
                <div className="grid grid-cols-1 gap-6 lg:grid-cols-12 lg:items-start">
                  {/* Finish Selector */}
                  <div className="lg:col-span-5">
                    <p className="mb-3 font-sans-brand text-[13.5px] font-medium text-[#8A8378]">
                      Finish
                    </p>
                    <div className="flex flex-wrap items-center gap-2">
                      <button
                        type="button"
                        aria-pressed={selectedFinishFilter === 'all'}
                        onClick={() => setSelectedFinishFilter('all')}
                        className={`rounded-full px-3.5 py-1.5 text-[13.5px] font-medium transition-colors ${
                          selectedFinishFilter === 'all'
                            ? 'bg-[#F3EFE7] text-[#11100E]'
                            : 'text-[#B8B1A6] hover:bg-[#F3EFE7]/8 hover:text-[#F3EFE7]'
                        }`}
                      >
                        All
                      </button>
                      {CATALOG_FINISH_IDS.map((fid) => {
                        const sw = FINISH_SWATCHES[fid];
                        const isSelected = selectedFinishFilter === fid;
                        return (
                          <button
                            key={fid}
                            type="button"
                            aria-pressed={isSelected}
                            onClick={() => setSelectedFinishFilter(isSelected ? 'all' : fid)}
                            className={`inline-flex items-center gap-2 rounded-full px-3.5 py-1.5 text-[13.5px] font-medium transition-colors ${
                              isSelected
                                ? 'bg-[#F3EFE7]/16 text-[#F3EFE7]'
                                : 'text-[#B8B1A6] hover:bg-[#F3EFE7]/8 hover:text-[#F3EFE7]'
                            }`}
                          >
                            <span
                              aria-hidden="true"
                              className="h-3 w-3 shrink-0 rounded-full ring-1 ring-white/25"
                              style={{ backgroundColor: sw.chassisHex }}
                            />
                            <span>{sw.name}</span>
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  {/* Connectivity */}
                  <div className="lg:col-span-4">
                    <p className="mb-3 font-sans-brand text-[13.5px] font-medium text-[#8A8378]">
                      Connectivity
                    </p>
                    <div
                      role="group"
                      aria-label="Verified connectivity filter"
                      className="flex flex-wrap items-center gap-2"
                    >
                      {CONNECTIVITY_FILTERS.map((cf) => {
                        const isSelected = selectedConnectivity === cf.id;
                        return (
                          <button
                            key={cf.id}
                            type="button"
                            aria-pressed={isSelected}
                            onClick={() => setSelectedConnectivity(cf.id)}
                            className={`rounded-full px-3.5 py-1.5 text-[13.5px] font-medium transition-colors ${
                              isSelected
                                ? 'bg-[#F3EFE7] text-[#11100E]'
                                : 'text-[#B8B1A6] hover:bg-[#F3EFE7]/8 hover:text-[#F3EFE7]'
                            }`}
                          >
                            {cf.label}
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  {/* Sort Order & Active Status */}
                  <div className="lg:col-span-3">
                    <label
                      htmlFor="discover-sort-select"
                      className="alpha-index-label mb-2.5 block text-[#F3F4F6]/42"
                    >
                      Sort Order
                    </label>
                    <div className="flex flex-wrap items-center justify-between gap-3">
                      <select
                        id="discover-sort-select"
                        value={sortOrder}
                        onChange={(e) => setSortOrder(e.target.value as SortOrderId)}
                        className="rounded-[2px] border border-[#F3F4F6]/16 bg-[#08090C] px-3 py-1.5 font-mono-tech text-[11px] uppercase tracking-[0.1em] text-[#F3F4F6] focus:border-[#26C6DA] focus:outline-none"
                      >
                        {SORT_OPTIONS.map((opt) => (
                          <option
                            key={opt.id}
                            value={opt.id}
                            className="bg-[#08090C] text-[#F3F4F6]"
                          >
                            {opt.label}
                          </option>
                        ))}
                      </select>
                      <span className="font-mono-tech text-[10.5px] uppercase tracking-[0.14em] tabular-nums text-[#F3F4F6]/48">
                        0{filteredProducts.length} / 0{CATALOG_PRODUCTS.length}
                      </span>
                    </div>
                  </div>
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        <div aria-hidden="true" className="fx-line-draw h-px w-full bg-[#F3F4F6]/12" />
      </section>

      {/* =====================================================================
          ASYMMETRIC EDITORIAL PRODUCT GRID
          ===================================================================== */}
      <section
        aria-label="ALPHA product catalogue"
        className={`mx-auto max-w-[1620px] px-5 py-8 sm:px-8 md:px-12 lg:px-14 lg:py-10 ${
          compareIds.length > 0 ? 'pb-28' : ''
        }`}
      >
        {filteredProducts.length === 0 ? (
          <div className="fx-reveal border border-[#F3F4F6]/12 bg-[#0E1015] px-6 py-20 text-center">
            <p className="alpha-index-label text-[#F3F4F6]/45">00 Verified Matches</p>
            <h2 className="font-editorial mt-3 text-[34px] leading-tight text-[#F3F4F6] sm:text-[42px]">
              No instruments match the current <span className="italic">criteria.</span>
            </h2>
            <p className="mx-auto mt-3 max-w-[48ch] text-[14.5px] leading-relaxed text-[#F3F4F6]/58">
              Adjust your family, hardware finish, connectivity interface, or search terms to view
              the verified eight-instrument ALPHA catalogue.
            </p>
            <button
              type="button"
              data-testid="discover-reset-filters"
              onClick={handleResetFilters}
              className="alpha-btn-monolith mt-7 px-6 py-3 text-[13.5px]"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              <span>Reset Filters</span>
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-5 md:grid-cols-2 lg:grid-cols-12">
            {filteredProducts.map((product, index) => {
              const layout = getAsymmetricCardLayout(index, filteredProducts.length);
              const activeFinish = resolveProductFinish(product);
              const activeSwatch = FINISH_SWATCHES[activeFinish];
              const family = getProductFamily(product.id);
              const isCompared = compareIds.includes(product.id);
              const catalogueIndex = String(product.orbitIndex + 1).padStart(2, '0');

              return (
                <article
                  key={product.id}
                  data-testid={`discover-card-${product.id}`}
                  className={`fx-reveal group relative flex flex-col justify-between overflow-hidden rounded-2xl bg-[#181613] transition-transform duration-200 hover:-translate-y-0.5 ${
                    layout.spanClass
                  } ${layout.horizontal ? 'lg:grid lg:grid-cols-12' : ''}`}
                >
                  {/* Clean Uncluttered Studio Portrait (Zero Stamped Badge Boxes!) */}
                  <div
                    className={`relative overflow-hidden bg-[#11100E] ${layout.imageAspectClass} ${
                      layout.horizontal ? 'lg:col-span-7' : ''
                    }`}
                  >
                    <button
                      type="button"
                      onClick={() => nav.onNavigateProduct(product.id)}
                      aria-label={`Inspect ${product.name}`}
                      className="fx-clip-plate relative block h-full w-full cursor-pointer text-left focus-visible:outline-none"
                    >
                      <img
                        src={product.studioPortraits.primary}
                        alt={product.name}
                        loading={index < 2 ? 'eager' : 'lazy'}
                        className="h-full w-full object-cover object-center transition-all duration-500 ease-out group-hover:scale-[1.03] group-hover:opacity-0"
                      />
                      <img
                        src={product.studioPortraits.alternate}
                        alt={`${product.name} detail`}
                        loading="lazy"
                        aria-hidden="true"
                        className="pointer-events-none absolute inset-0 h-full w-full object-cover object-center opacity-0 transition-all duration-500 ease-out group-hover:scale-[1.03] group-hover:opacity-100"
                      />
                    </button>
                  </div>

                  {/* Open-Air Editorial Spec & Action Column */}
                  <div
                    className={`flex flex-col justify-between p-6 sm:p-7 ${
                      layout.horizontal ? 'lg:col-span-5 lg:p-9' : ''
                    }`}
                  >
                    <div>
                      <div className="flex items-start justify-between gap-4">
                        <div className="min-w-0">
                          <p className="font-sans-brand text-[13.5px] font-medium text-[#C9B28B]">
                            {product.categoryLabel}
                          </p>
                          <h2 className="font-editorial mt-1 text-[28px] leading-[1.02] tracking-[-0.02em] text-[#F3EFE7] sm:text-[32px]">
                            <button
                              type="button"
                              onClick={() => nav.onNavigateProduct(product.id)}
                              className="text-left transition-colors hover:text-white"
                            >
                              {product.name}
                            </button>
                          </h2>
                        </div>
                        <p className="shrink-0 font-sans-brand text-[22px] font-medium tabular-nums tracking-[-0.02em] text-[#F3EFE7] sm:text-[24px]">
                          {formatUsd(product.price)}
                        </p>
                      </div>

                      <p className="mt-3 text-[15.5px] leading-[1.58] text-[#B8B1A6]">
                        {product.positioningStatement}
                      </p>

                      {/* Readable Full-Text Key Specs (Zero Truncation Ellipsis!) */}
                      <dl className="mt-6 grid grid-cols-3 gap-4 border-t border-[#F3EFE7]/8 pt-4">
                        {product.keyBenefits.map((benefit) => (
                          <div key={benefit.title} className="min-w-0">
                            <dd className="font-sans-brand text-[14.5px] font-medium text-[#F3EFE7]">
                              {benefit.metric}
                            </dd>
                            <dt className="mt-0.5 font-sans-brand text-[12.5px] leading-snug text-[#8A8378]">
                              {benefit.title}
                            </dt>
                          </div>
                        ))}
                      </dl>

                      {/* Live Finish Swatches */}
                      <div className="mt-5 flex flex-wrap items-center gap-3">
                        <div
                          role="group"
                          aria-label={`Select finish for ${product.name}`}
                          className="flex items-center gap-2.5"
                        >
                          {product.availableFinishes.map((fid) => {
                            const sw = FINISH_SWATCHES[fid];
                            const isActiveSwatch = activeFinish === fid;
                            return (
                              <button
                                key={fid}
                                type="button"
                                title={`${sw.name} — ${sw.materialNote}`}
                                aria-label={`Select ${sw.name} finish for ${product.name}`}
                                aria-pressed={isActiveSwatch}
                                onClick={() => onSelectFinish(product.id, fid)}
                                className={`h-5 w-5 rounded-full transition-transform ${
                                  isActiveSwatch
                                    ? 'scale-110 ring-2 ring-[#F3EFE7] ring-offset-2 ring-offset-[#181613]'
                                    : 'opacity-72 ring-1 ring-white/25 hover:scale-105 hover:opacity-100'
                                }`}
                                style={{ backgroundColor: sw.chassisHex }}
                              />
                            );
                          })}
                        </div>
                        <span className="font-sans-brand text-[13.5px] text-[#B8B1A6]">
                          {activeSwatch.name}
                        </span>
                      </div>
                    </div>

                    {/* Clean Action Hierarchy: 1 Primary Pill + Quiet Borderless Links */}
                    <div className="mt-7 flex flex-wrap items-center gap-5 pt-2">
                      <button
                        type="button"
                        onClick={() => onAddToBag(product.id, activeFinish, true)}
                        className="alpha-btn-monolith px-6 py-2.5 text-[14px]"
                      >
                        Add to bag
                      </button>

                      <button
                        type="button"
                        onClick={() => nav.onNavigateProduct(product.id)}
                        className="alpha-link-quiet text-[14.5px] text-[#F3EFE7]/85 hover:text-[#FFFFFF]"
                      >
                        <span>Details</span>
                        <ArrowUpRight className="h-4 w-4 stroke-[1.5]" />
                      </button>

                      <button
                        type="button"
                        aria-pressed={isCompared}
                        onClick={() => handleToggleCompare(product.id)}
                        className={`alpha-link-quiet ml-auto text-[14px] ${
                          isCompared ? 'text-[#C9B28B]' : ''
                        }`}
                      >
                        {isCompared ? (
                          <>
                            <Check className="h-4 w-4 stroke-[1.5]" />
                            <span>Comparing</span>
                          </>
                        ) : (
                          <>
                            <GitCompareArrows className="h-4 w-4 stroke-[1.5]" />
                            <span>Compare</span>
                          </>
                        )}
                      </button>
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </section>

      {/* =====================================================================
          WARM GALLERY LIMESTONE (#F1EFEA) EDITORIAL CALLOUT BAND
          ===================================================================== */}
      <section
        aria-label="Explore spatial exhibition and live studio"
        className="border-b border-[#121316]/12 bg-[#F1EFEA] text-[#121316]"
      >
        <div aria-hidden="true" className="fx-line-draw h-px w-full bg-[#121316]/14" />
        <div className="fx-reveal mx-auto max-w-[1620px] px-5 py-16 sm:px-8 md:px-12 md:py-22 lg:px-14">
          <div className="grid grid-cols-1 gap-8 lg:grid-cols-12 lg:items-end">
            <div className="lg:col-span-7">
              <p className="alpha-index-label text-[#121316]/55">
                Spatial Exhibition &amp; Live 3D Configuration
              </p>
              <h2 className="font-editorial mt-3 text-[clamp(2.25rem,4.6vw,4rem)] leading-[0.96] tracking-[-0.025em] text-[#121316]">
                Inspect every silhouette <span className="italic">in live dimension.</span>
              </h2>
              <p className="mt-4 max-w-[54ch] text-[15px] leading-[1.65] text-[#121316]/68">
                Step inside the 3D Circular Gallery to orbit all eight ALPHA instruments at full
                scale, or launch ALPHA Studio to pair supported anodized and ceramic finishes with
                verified system companions.
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-3 lg:col-span-5 lg:justify-end">
              <button
                type="button"
                onClick={() => nav.onNavigateCollections()}
                className="inline-flex items-center justify-center gap-2.5 rounded-[2px] bg-[#121316] px-6 py-3.5 font-sans-brand text-[13.5px] font-medium text-[#F1EFEA] transition-colors hover:bg-[#08090C]"
              >
                <Compass className="h-4 w-4" />
                <span>3D Circular Gallery</span>
                <ArrowUpRight className="h-4 w-4" />
              </button>
              <button
                type="button"
                onClick={() => nav.onNavigateStudio()}
                className="inline-flex items-center justify-center gap-2.5 rounded-[2px] border border-[#121316]/28 bg-transparent px-6 py-3.5 font-sans-brand text-[13.5px] font-medium text-[#121316] transition-colors hover:border-[#121316] hover:bg-[#121316]/6"
              >
                <SlidersHorizontal className="h-4 w-4" />
                <span>Open ALPHA Studio</span>
              </button>
            </div>
          </div>
        </div>
      </section>

      <GlobalFooter nav={nav} />

      {/* =====================================================================
          STICKY DISCREET COMPARISON TRAY
          ===================================================================== */}
      {compareProducts.length > 0 && (
        <aside
          aria-label="Selected instruments for comparison"
          className="fixed inset-x-0 bottom-0 z-30 border-t border-[#F3F4F6]/18 bg-[#0E1015]/96 text-[#F3F4F6] shadow-[0_-16px_48px_rgba(0,0,0,0.6)] backdrop-blur-xl"
        >
          <div className="mx-auto flex max-w-[1620px] flex-col gap-3 px-5 py-3.5 sm:flex-row sm:items-center sm:justify-between sm:px-8 md:px-12 lg:px-14">
            <div className="flex flex-wrap items-center gap-2.5">
              <span className="alpha-index-label text-[#26C6DA]">
                Compare · 0{compareProducts.length} / 0{MAX_COMPARE_ITEMS}
              </span>
              <div className="flex flex-wrap items-center gap-2">
                {compareProducts.map((item) => (
                  <span
                    key={item.id}
                    className="inline-flex items-center gap-2 rounded-[2px] border border-[#F3F4F6]/16 bg-[#08090C] py-1 pr-2 pl-2.5 text-[12px] text-[#F3F4F6]/88"
                  >
                    <span>{item.shortTitle}</span>
                    <button
                      type="button"
                      onClick={() =>
                        setCompareIds((prev) => prev.filter((id) => id !== item.id))
                      }
                      aria-label={`Remove ${item.name} from comparison`}
                      className="text-[#F3F4F6]/48 transition-colors hover:text-[#F3F4F6]"
                    >
                      <X className="h-3 w-3" />
                    </button>
                  </span>
                ))}
              </div>
            </div>

            <div className="flex items-center gap-3">
              <button
                type="button"
                onClick={() => setCompareIds([])}
                className="font-mono-tech text-[11px] uppercase tracking-[0.14em] text-[#F3F4F6]/54 transition-colors hover:text-[#F3F4F6]"
              >
                Clear
              </button>
              <button
                type="button"
                data-testid="discover-open-compare-btn"
                onClick={() => setIsCompareOpen(true)}
                className="alpha-btn-monolith px-5 py-2.5 text-[12.5px]"
              >
                <GitCompareArrows className="h-3.5 w-3.5" />
                <span>Compare ({compareProducts.length})</span>
              </button>
            </div>
          </div>
        </aside>
      )}

      {/* =====================================================================
          SIDE-BY-SIDE COMPARISON SHEET
          ===================================================================== */}
      <ComparisonSheet
        products={compareProducts}
        isOpen={isCompareOpen}
        onClose={() => setIsCompareOpen(false)}
        onRemoveProduct={(productId) =>
          setCompareIds((prev) => prev.filter((id) => id !== productId))
        }
        onClearAll={() => {
          setCompareIds([]);
          setIsCompareOpen(false);
        }}
        onNavigateProduct={nav.onNavigateProduct}
        onAddToBag={(productId, fallbackFinish) => {
          const target = PRODUCT_MAP[productId];
          const chosen = target ? resolveProductFinish(target) : fallbackFinish;
          onAddToBag(productId, chosen, true);
        }}
      />
    </main>
  );
}
