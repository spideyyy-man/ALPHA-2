import { lazy, Suspense, useRef, useState } from 'react';
import { useGSAP } from '@gsap/react';
import {
  ArrowLeft,
  ArrowRight,
  ArrowUpRight,
  Check,
  GitCompareArrows,
  Layers,
  Minus,
  Plus,
  Radio,
  SlidersHorizontal,
} from 'lucide-react';
import {
  CATALOG_PRODUCTS,
  CatalogProduct,
  FINISH_SWATCHES,
  FinishId,
  PRODUCT_MAP,
} from '../catalog/products';
import { getProductFamily } from '../catalog/siteIndex';
import { ComparisonSheet } from '../collections/ComparisonSheet';
import { formatUsd } from '../design-system/tokens';
import { ALPHA_EASE_NAMES, ensureGsapPlugins, gsap, ScrollTrigger } from '../motion/eases';
import { Magnetic } from '../motion/Magnetic';
import { detectReducedMotion, QualitySettings } from '../rendering/quality';
import { GlobalFooter, SiteNavigationHandlers } from '../shared/GlobalFooter';

const StudioProductStage = lazy(() =>
  import('../rendering/StudioProductStage').then((m) => ({
    default: m.StudioProductStage,
  }))
);

interface ProductDestinationPageProps {
  product: CatalogProduct;
  selectedFinish: FinishId;
  onSelectFinish: (productId: string, finish: FinishId) => void;
  onAddToBag: (productId: string, finish: FinishId, openDrawer?: boolean, quantity?: number) => void;
  onNavigateCollections: (category?: string) => void;
  onNavigateProduct: (productId: string) => void;
  onNavigateHomeStop: (stopIndex?: number) => void;
  nav: SiteNavigationHandlers;
  isFallback2D: boolean;
  quality: QualitySettings;
}

/**
 * ALPHA 2.0 — 5-Chapter Awwwards Architectural Monograph PDP:
 * - Chapter 1: Sticky 60/40 Obsidian Exhibition Stage + Frameless Swiss Hairline Spec Header
 * - Chapter 2: Full-Bleed Warm Gallery Limestone (#F1EFEA) Tonal Inversion Band ("Key Engineering Advantages")
 * - Chapter 3: Asymmetric 4/8 Obsidian Swiss Technical Ledger + Proportional Dimensional Blueprint
 * - Chapter 4: Harmonized Obsidian Connectivity, I/O & Verified Companion Pairings + Related Products
 * - Chapter 5: Monumental 2-Column Full-Width Prev / Next Monograph Footer + GlobalFooter
 */
export function ProductDestinationPage({
  product,
  selectedFinish,
  onSelectFinish,
  onAddToBag,
  onNavigateCollections,
  onNavigateProduct,
  onNavigateHomeStop,
  nav,
  isFallback2D,
  quality,
}: ProductDestinationPageProps) {
  const rootRef = useRef<HTMLElement>(null);
  const [quantity, setQuantity] = useState(1);
  const [viewMode, setViewMode] = useState<'studio-3d' | 'portraits'>(
    isFallback2D ? 'portraits' : 'studio-3d'
  );
  const [portraitAngle, setPortraitAngle] = useState<'primary' | 'alternate'>('primary');
  const [compareIds, setCompareIds] = useState<string[]>([]);
  const [isCompareOpen, setIsCompareOpen] = useState(false);

  const activeSwatch = FINISH_SWATCHES[selectedFinish] ?? FINISH_SWATCHES[product.defaultFinish];
  const compatibleProducts = product.compatibleIds
    .map((id) => PRODUCT_MAP[id])
    .filter((p): p is CatalogProduct => Boolean(p));

  const currentIdx = CATALOG_PRODUCTS.findIndex((p) => p.id === product.id);
  const prevProduct =
    CATALOG_PRODUCTS[(currentIdx - 1 + CATALOG_PRODUCTS.length) % CATALOG_PRODUCTS.length];
  const nextProduct = CATALOG_PRODUCTS[(currentIdx + 1) % CATALOG_PRODUCTS.length];

  const [wMm, hMm, dMm] = product.dimensionsMm;
  const blueprintW = Math.max(48, Math.round((wMm / 1140) * 220));
  const blueprintH = Math.max(30, Math.round((hMm / 740) * 140));

  useGSAP(
    () => {
      if (detectReducedMotion()) return;
      ensureGsapPlugins();

      gsap.from('.pdp-hero-stagger', {
        y: 18,
        opacity: 0,
        duration: 0.48,
        stagger: 0.04,
        ease: ALPHA_EASE_NAMES.editorial,
        clearProps: 'transform,opacity',
      });

      gsap.utils.toArray<HTMLElement>('.pdp-reveal-band').forEach((section) => {
        gsap.from(section, {
          y: 28,
          opacity: 0,
          duration: 0.78,
          ease: ALPHA_EASE_NAMES.editorial,
          clearProps: 'transform,opacity',
          scrollTrigger: {
            trigger: section,
            start: 'top 86%',
            once: true,
          },
        });
      });

      gsap.utils.toArray<HTMLElement>('.pdp-parallax-plate').forEach((img) => {
        gsap.fromTo(
          img,
          { yPercent: -5 },
          {
            yPercent: 5,
            ease: 'none',
            scrollTrigger: {
              trigger: img.parentElement ?? img,
              start: 'top bottom',
              end: 'bottom top',
              scrub: true,
            },
          }
        );
      });

      const raf = requestAnimationFrame(() => ScrollTrigger.refresh());
      return () => cancelAnimationFrame(raf);
    },
    { scope: rootRef, dependencies: [product.id] }
  );

  const openQuickComparison = () => {
    const peerId =
      product.compatibleIds[0] ?? nextProduct?.id ?? CATALOG_PRODUCTS[0].id;
    const initialSet = Array.from(new Set([product.id, peerId]));
    setCompareIds((prev) => (prev.length >= 2 ? prev : initialSet));
    setIsCompareOpen(true);
  };

  const compareProducts = compareIds
    .map((id) => PRODUCT_MAP[id])
    .filter((p): p is CatalogProduct => Boolean(p));

  return (
    <main
      ref={rootRef}
      data-testid={`product-destination-${product.id}`}
      className="min-h-screen bg-[#11100E] pt-22 text-[#F3EFE7] md:pt-26"
    >
      {/* =====================================================================
          HERO — OPEN-AIR 60/40 WARM OBSIDIAN PRODUCT PRESENTATION (ZERO BOXES)
          ===================================================================== */}
      <section className="mx-auto max-w-[1620px] px-5 pb-20 sm:px-8 md:px-12 lg:px-14 lg:pb-28">
        {/* Clean Frameless Breadcrumb (Zero Queue Numbers, Zero SKU) */}
        <nav
          aria-label="Product navigation"
          className="flex flex-wrap items-center justify-between gap-4 pb-6 font-sans-brand text-[14.5px] text-[#B8B1A6]"
        >
          <button
            type="button"
            data-testid="back-to-collections-btn"
            onClick={() => onNavigateCollections()}
            className="alpha-link-quiet text-[#F3EFE7]/85 hover:text-[#FFFFFF]"
          >
            <ArrowLeft className="h-4 w-4 stroke-[1.5]" />
            <span>Back to collection</span>
          </button>

          {product.inListeningRoom && typeof product.listeningRoomStopIndex === 'number' && (
            <button
              type="button"
              onClick={() => onNavigateHomeStop(product.listeningRoomStopIndex)}
              className="alpha-link-quiet text-[14.5px]"
            >
              <span>See in listening room</span>
              <ArrowUpRight className="h-4 w-4 stroke-[1.5]" />
            </button>
          )}
        </nav>

        <div className="mt-4 grid grid-cols-1 gap-10 lg:grid-cols-12 lg:items-start lg:gap-16">
          {/* Left 7 Cols — Seamless Sticky 3D Stage (Zero Corner Badge Boxes!) */}
          <div className="lg:sticky lg:top-24 lg:col-span-7">
            <div className="relative aspect-[5/4] w-full overflow-hidden rounded-2xl bg-[#11100E]">
              {viewMode === 'studio-3d' && !isFallback2D ? (
                <Suspense
                  fallback={
                    <img
                      src={product.studioPortraits.primary}
                      alt={product.name}
                      className="h-full w-full object-cover"
                    />
                  }
                >
                  <StudioProductStage
                    product={product}
                    finish={selectedFinish}
                    quality={quality}
                    className="h-full w-full"
                  />
                </Suspense>
              ) : (
                <img
                  src={
                    portraitAngle === 'primary'
                      ? product.studioPortraits.primary
                      : product.studioPortraits.alternate
                  }
                  alt={product.name}
                  className="h-full w-full object-cover transition-opacity duration-500"
                />
              )}
            </div>

            {/* Frameless View Switcher + Readable Dimensions */}
            <div className="mt-5 flex flex-wrap items-center justify-between gap-4">
              <div className="flex items-center gap-6">
                {!isFallback2D && (
                  <button
                    type="button"
                    onClick={() => setViewMode('studio-3d')}
                    className={`relative py-1 font-sans-brand text-[14.5px] font-medium transition-colors ${
                      viewMode === 'studio-3d'
                        ? 'text-[#F3EFE7]'
                        : 'text-[#8A8378] hover:text-[#F3EFE7]'
                    }`}
                  >
                    Interactive 3D
                    {viewMode === 'studio-3d' && (
                      <span
                        aria-hidden="true"
                        className="absolute inset-x-0 bottom-0 h-[1.5px] bg-[#C9B28B]"
                      />
                    )}
                  </button>
                )}
                <button
                  type="button"
                  onClick={() => {
                    setViewMode('portraits');
                    setPortraitAngle('primary');
                  }}
                  className={`relative py-1 font-sans-brand text-[14.5px] font-medium transition-colors ${
                    viewMode === 'portraits' && portraitAngle === 'primary'
                      ? 'text-[#F3EFE7]'
                      : 'text-[#8A8378] hover:text-[#F3EFE7]'
                  }`}
                >
                  Studio view
                  {viewMode === 'portraits' && portraitAngle === 'primary' && (
                    <span
                      aria-hidden="true"
                      className="absolute inset-x-0 bottom-0 h-[1.5px] bg-[#C9B28B]"
                    />
                  )}
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setViewMode('portraits');
                    setPortraitAngle('alternate');
                  }}
                  className={`relative py-1 font-sans-brand text-[14.5px] font-medium transition-colors ${
                    viewMode === 'portraits' && portraitAngle === 'alternate'
                      ? 'text-[#F3EFE7]'
                      : 'text-[#8A8378] hover:text-[#F3EFE7]'
                  }`}
                >
                  Detail
                  {viewMode === 'portraits' && portraitAngle === 'alternate' && (
                    <span
                      aria-hidden="true"
                      className="absolute inset-x-0 bottom-0 h-[1.5px] bg-[#C9B28B]"
                    />
                  )}
                </button>
              </div>

              <span className="font-sans-brand text-[14px] text-[#8A8378]">
                {product.dimensions} · {product.weight}
              </span>
            </div>
          </div>

          {/* Right 5 Cols — Open-Air Editorial Monograph (Big Readable Buyer Details) */}
          <div className="flex flex-col lg:col-span-5">
            <p className="pdp-hero-stagger font-sans-brand text-[14.5px] font-medium text-[#C9B28B]">
              {product.categoryLabel}
            </p>

            <h1
              data-testid="destination-product-headline"
              className="pdp-hero-stagger alpha-product-title mt-2.5 text-[#F3EFE7]"
            >
              {product.name}
            </h1>

            <p className="pdp-hero-stagger mt-4 text-[18px] leading-[1.52] text-[#D4CFC6]">
              {product.positioningStatement}
            </p>

            <p className="pdp-hero-stagger mt-4 max-w-[50ch] text-[16px] leading-[1.68] text-[#B8B1A6]">
              {product.description}
            </p>

            {/* Price + Quiet Quantity + Single Primary Alabaster Pill */}
            <div className="pdp-hero-stagger mt-8 py-6">
              <div className="flex flex-wrap items-center justify-between gap-4">
                <p
                  data-testid="destination-product-price"
                  className="font-sans-brand text-[36px] leading-none font-medium tracking-[-0.025em] tabular-nums text-[#F3EFE7]"
                >
                  {formatUsd(product.price)}
                </p>

                {/* Frameless Soft Quantity Stepper (1-8) */}
                <div className="flex items-center gap-1 rounded-full bg-[#1C1916] px-1.5 py-1">
                  <button
                    type="button"
                    aria-label="Decrease quantity"
                    onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                    className="flex h-8 w-8 items-center justify-center rounded-full text-[#B8B1A6] transition-colors hover:bg-[#F3EFE7]/10 hover:text-[#F3EFE7]"
                  >
                    <Minus className="h-3.5 w-3.5 stroke-[1.5]" />
                  </button>
                  <span
                    data-testid="pdp-quantity-val"
                    className="w-8 text-center font-sans-brand text-[15px] font-medium tabular-nums text-[#F3EFE7]"
                  >
                    {quantity}
                  </span>
                  <button
                    type="button"
                    aria-label="Increase quantity"
                    onClick={() => setQuantity((q) => Math.min(8, q + 1))}
                    className="flex h-8 w-8 items-center justify-center rounded-full text-[#B8B1A6] transition-colors hover:bg-[#F3EFE7]/10 hover:text-[#F3EFE7]"
                  >
                    <Plus className="h-3.5 w-3.5 stroke-[1.5]" />
                  </button>
                </div>
              </div>

              <div className="mt-6 flex flex-wrap items-center gap-6">
                <Magnetic strength={6}>
                  <button
                    type="button"
                    data-testid="destination-reserve-btn"
                    onClick={() => onAddToBag(product.id, selectedFinish, true, quantity)}
                    className="alpha-btn-monolith px-8 py-3.5 text-[15px]"
                  >
                    Add to Cart
                  </button>
                </Magnetic>
                <button
                  type="button"
                  data-testid="pdp-configure-studio-btn"
                  onClick={() => nav.onNavigateStudio(product.id, selectedFinish)}
                  className="alpha-link-quiet text-[15px] text-[#F3EFE7]/85 hover:text-[#FFFFFF]"
                >
                  <SlidersHorizontal className="h-4 w-4 stroke-[1.5]" />
                  <span>Configure in Studio</span>
                </button>
                <button
                  type="button"
                  onClick={openQuickComparison}
                  title="Compare side-by-side"
                  className="alpha-link-quiet text-[15px]"
                >
                  <GitCompareArrows className="h-4 w-4 stroke-[1.5]" />
                  <span>Compare</span>
                </button>
              </div>
            </div>

            {/* Hardware Finish Selector — Tactile Swatches, Zero Grid Boxes */}
            <div className="pdp-hero-stagger border-t border-[#F3EFE7]/10 py-6">
              <div className="flex items-baseline justify-between gap-2">
                <span className="font-sans-brand text-[14px] font-medium text-[#8A8378]">
                  Finish
                </span>
                <span
                  data-testid="destination-finish-label"
                  className="text-[15.5px] font-medium text-[#F3EFE7]"
                >
                  {activeSwatch.name}
                </span>
              </div>
              <p className="mt-1.5 text-[14px] leading-[1.5] text-[#B8B1A6]">
                {activeSwatch.materialNote}
              </p>

              <div className="mt-4 flex flex-wrap items-center gap-3">
                {product.availableFinishes.map((fid) => {
                  const sw = FINISH_SWATCHES[fid];
                  const isSelected = fid === selectedFinish;
                  return (
                    <button
                      key={fid}
                      type="button"
                      data-testid={`dest-finish-${fid}`}
                      aria-label={`Select ${sw.name}`}
                      aria-pressed={isSelected}
                      onClick={() => {
                        if (!isFallback2D) setViewMode('studio-3d');
                        onSelectFinish(product.id, fid);
                      }}
                      className={`inline-flex items-center gap-2.5 rounded-full px-4 py-2 text-[14px] font-medium transition-colors ${
                        isSelected
                          ? 'bg-[#F3EFE7]/14 text-[#F3EFE7]'
                          : 'bg-transparent text-[#B8B1A6] hover:bg-[#F3EFE7]/8 hover:text-[#F3EFE7]'
                      }`}
                    >
                      <span
                        className={`h-4 w-4 rounded-full ${
                          isSelected ? 'ring-2 ring-[#F3EFE7] ring-offset-2 ring-offset-[#11100E]' : 'ring-1 ring-white/25'
                        }`}
                        style={{ backgroundColor: sw.chassisHex }}
                      />
                      <span>{sw.name}</span>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Verified Hardware Architecture Highlights */}
            <ul className="pdp-hero-stagger mt-2 space-y-3.5 text-[15.5px] leading-[1.55] text-[#D4CFC6]">
              {product.features.map((feat) => (
                <li key={feat} className="flex items-start gap-3">
                  <Check className="mt-1 h-4 w-4 shrink-0 text-[#C9B28B] stroke-[1.5]" />
                  <span>{feat}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </section>

      {/* =====================================================================
          WARM LIMESTONE ENGINEERING BAND (#F3EFE7) — ZERO CHAPTER NUMBERS OR PLATE TAGS
          ===================================================================== */}
      <section
        aria-label="Key Engineering Advantages"
        className="pdp-reveal-band w-full bg-[#F3EFE7] py-20 text-[#161411] md:py-28"
      >
        <div className="mx-auto max-w-[1620px] px-5 sm:px-8 md:px-12 lg:px-14">
          <div className="flex flex-col justify-between gap-6 pb-12 md:flex-row md:items-end">
            <h2 className="font-editorial text-[40px] leading-[0.96] tracking-[-0.025em] text-[#161411] md:text-[60px]">
              Key Engineering Advantages
            </h2>
            <p className="max-w-[44ch] text-[17px] leading-[1.6] text-[#5A5349]">
              {product.editorialHeadline}
            </p>
          </div>

          <div className="grid grid-cols-1 gap-10 md:grid-cols-3 md:gap-12">
            {product.keyBenefits.map((benefit) => (
              <div key={benefit.title} className="border-t border-[#161411]/12 pt-8">
                <p className="font-editorial text-[42px] leading-none tracking-[-0.025em] text-[#161411] md:text-[52px]">
                  {benefit.metric}
                </p>
                <h3 className="mt-5 text-[19px] font-medium tracking-[-0.015em] text-[#161411]">
                  {benefit.title}
                </h3>
                <p className="mt-2.5 text-[16px] leading-[1.65] text-[#5A5349]">
                  {benefit.detail}
                </p>
              </div>
            ))}
          </div>

          {/* 2-Plate Clean Studio Photography Diptych (Zero Captions Under Images per design-taste-frontend!) */}
          <div className="mt-14 grid grid-cols-1 gap-6 md:grid-cols-12">
            <div className="aspect-[16/10] overflow-hidden rounded-2xl bg-[#11100E] md:col-span-7">
              <img
                src={product.studioPortraits.primary}
                alt={product.name}
                loading="lazy"
                className="pdp-parallax-plate h-full w-full object-cover"
              />
            </div>

            <div className="aspect-[16/10] overflow-hidden rounded-2xl bg-[#11100E] md:col-span-5 md:aspect-auto">
              <img
                src={product.studioPortraits.alternate}
                alt={`${product.name} craft detail`}
                loading="lazy"
                className="pdp-parallax-plate h-full w-full object-cover"
              />
            </div>
          </div>
        </div>
      </section>

      {/* =====================================================================
          TECHNICAL SPECIFICATIONS — LARGE READABLE VALUES, ZERO CHAPTER PREFIXES
          ===================================================================== */}
      <section
        aria-label="Verified technical specifications"
        className="pdp-reveal-band mx-auto max-w-[1620px] px-5 py-20 sm:px-8 md:px-12 md:py-28 lg:px-14"
      >
        <div className="grid grid-cols-1 gap-12 lg:grid-cols-12">
          <div className="lg:sticky lg:top-28 lg:col-span-4 lg:self-start">
            <p className="font-sans-brand text-[14px] font-medium text-[#C9B28B]">
              Specifications
            </p>
            <h2 className="font-editorial mt-2.5 text-[38px] leading-[0.98] tracking-[-0.02em] text-[#F3EFE7] md:text-[50px]">
              Acoustic and physical specifications
            </h2>
            <p className="mt-4 max-w-[36ch] text-[16px] leading-[1.65] text-[#B8B1A6]">
              Verified factory parameters for {product.name}.
            </p>

            <div className="mt-8 border-t border-[#F3EFE7]/10 pt-6">
              <p className="font-sans-brand text-[14px] font-medium text-[#8A8378]">
                Dimensions
              </p>
              <div className="mt-4 flex h-[156px] items-end border-b border-dashed border-[#F3EFE7]/16 pb-2">
                <div
                  aria-hidden="true"
                  style={{ width: `${blueprintW}px`, height: `${blueprintH}px` }}
                  className="relative rounded-[4px] border border-[#C9B28B]/55 bg-[#F3EFE7]/[0.04]"
                >
                  <span className="font-mono-tech absolute -top-6 left-0 text-[12px] text-[#B8B1A6]">
                    W {wMm} mm
                  </span>
                  <span className="font-mono-tech absolute top-1/2 -right-18 -translate-y-1/2 text-[12px] text-[#B8B1A6]">
                    H {hMm} mm
                  </span>
                </div>
              </div>
              <p className="mt-4 font-sans-brand text-[14.5px] text-[#D4CFC6]">
                {product.dimensions} · Depth {dMm} mm · {product.weight}
              </p>
            </div>
          </div>

          <div className="divide-y divide-[#F3EFE7]/10 lg:col-span-8">
            {product.specGroups.map((group) => (
              <div key={group.groupTitle} className="py-8 first:pt-0">
                <h3 className="font-sans-brand text-[15px] font-medium text-[#C9B28B]">
                  {group.groupTitle}
                </h3>
                <dl className="mt-4 divide-y divide-[#F3EFE7]/8">
                  {group.items.map((row) => (
                    <div
                      key={row.label}
                      className="grid grid-cols-1 gap-1 py-4 sm:grid-cols-12 sm:items-baseline sm:gap-6"
                    >
                      <dt className="text-[15.5px] text-[#B8B1A6] sm:col-span-5">
                        {row.label}
                      </dt>
                      <dd className="font-sans-brand text-[15.5px] leading-[1.55] text-[#F3EFE7] sm:col-span-7">
                        {row.value}
                      </dd>
                    </div>
                  ))}
                </dl>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* =====================================================================
          CHAPTER 4 — HARMONIZED OBSIDIAN CONNECTIVITY & COMPANION PAIRINGS
          ===================================================================== */}
      <section
        aria-label="Compatible ALPHA instruments"
        className="pdp-reveal-band border-t border-[#F3F4F6]/11 bg-[#0E1015] py-20 md:py-24"
      >
        <div className="mx-auto max-w-[1620px] px-5 sm:px-8 md:px-12 lg:px-14">
          <div className="grid grid-cols-1 gap-12 lg:grid-cols-12">
            <div className="lg:col-span-5">
              <div className="inline-flex items-center gap-2 font-mono-tech text-[11px] uppercase tracking-[0.18em] text-[#F3F4F6]/48">
                <Radio className="h-3.5 w-3.5" />
                <span>04 / Signal &amp; Power I/O</span>
              </div>
              <h2 className="font-editorial mt-3 text-[34px] leading-[1.02] tracking-[-0.02em] text-[#F3F4F6] md:text-[42px]">
                Verified Input &amp; <span className="italic">Link Architecture.</span>
              </h2>
              <p className="mt-4 font-mono-tech text-[13.5px] leading-[1.68] text-[#F3F4F6]/72">
                {product.connectivity}
              </p>

              <div className="mt-6 grid grid-cols-2 gap-6 border-t border-[#F3F4F6]/11 pt-5">
                <div>
                  <span className="alpha-index-label text-[#F3F4F6]/42">Power Source</span>
                  <p className="mt-1.5 font-mono-tech text-[13px] text-[#F3F4F6]">
                    {product.powerSource}
                  </p>
                </div>
                <div>
                  <span className="alpha-index-label text-[#F3F4F6]/42">Enclosure Rating</span>
                  <p className="mt-1.5 font-mono-tech text-[13px] text-[#F3F4F6]">
                    {product.environmentalRating}
                  </p>
                </div>
              </div>
            </div>

            <div className="lg:col-span-7">
              <p className="alpha-index-label text-[#F3F4F6]/48">
                Verified System Pairings
              </p>
              <p className="mt-2 text-[15px] text-[#F3F4F6]/58">
                ALPHA instruments verified to integrate directly with {product.shortTitle}.
              </p>

              {compatibleProducts.length > 0 ? (
                <div className="mt-6 grid grid-cols-1 gap-px border border-[#F3F4F6]/11 bg-[#F3F4F6]/11 sm:grid-cols-2">
                  {compatibleProducts.map((comp) => (
                    <button
                      key={comp.id}
                      type="button"
                      onClick={() => onNavigateProduct(comp.id)}
                      className="group flex items-center gap-5 bg-[#08090C] p-5 text-left transition-colors hover:bg-[#151821]"
                    >
                      <div className="h-24 w-28 shrink-0 overflow-hidden border border-[#F3F4F6]/8 bg-[#090B10]">
                        <img
                          src={comp.studioPortraits.primary}
                          alt={comp.name}
                          loading="lazy"
                          className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                        />
                      </div>
                      <div className="min-w-0 flex-1">
                        <p className="font-mono-tech text-[10px] uppercase tracking-[0.14em] text-[#F3F4F6]/44">
                          {comp.categoryLabel}
                        </p>
                        <h4 className="mt-1 truncate text-[17px] font-semibold text-[#F3F4F6]">
                          {comp.name}
                        </h4>
                        <p className="mt-0.5 font-mono-tech text-[13px] text-[#F3F4F6]/62">
                          {formatUsd(comp.price)}
                        </p>
                        <span className="mt-2.5 inline-flex items-center gap-1 font-mono-tech text-[10.5px] uppercase tracking-[0.14em] text-[#F3F4F6]/60 transition-colors group-hover:text-[#F3F4F6]">
                          <span>Inspect</span>
                          <ArrowUpRight className="h-3 w-3" />
                        </span>
                      </div>
                    </button>
                  ))}
                </div>
              ) : (
                <div className="mt-6 border border-[#F3F4F6]/11 bg-[#08090C] p-6 text-[14.5px] text-[#F3F4F6]/58">
                  Standalone calibrated architecture — operates without external companion modules.
                </div>
              )}
            </div>
          </div>
        </div>
      </section>

      {/* =====================================================================
          RELATED ALPHA INSTRUMENTS (FAMILY & COMPATIBILITY CURATED)
          ===================================================================== */}
      {(() => {
        const fam = getProductFamily(product.id);
        const relatedPool = [
          ...compatibleProducts,
          ...CATALOG_PRODUCTS.filter(
            (p) =>
              p.id !== product.id &&
              fam.productIds.includes(p.id) &&
              !compatibleProducts.some((c) => c.id === p.id)
          ),
          ...CATALOG_PRODUCTS.filter(
            (p) => p.id !== product.id && p.id !== prevProduct.id && p.id !== nextProduct.id
          ),
        ];
        const uniqueRelated = Array.from(new Map(relatedPool.map((p) => [p.id, p])).values()).slice(
          0,
          3
        );
        return (
          <section
            aria-label="Related ALPHA instruments"
            className="pdp-reveal-band mx-auto max-w-[1620px] border-t border-[#F3F4F6]/11 px-5 py-16 sm:px-8 md:px-12 md:py-20 lg:px-14"
          >
            <div className="flex flex-wrap items-end justify-between gap-4">
              <div>
                <p className="alpha-index-label text-[#F3F4F6]/44">Related Instruments</p>
                <h2 className="font-editorial mt-2 text-[32px] leading-none text-[#F3F4F6] md:text-[42px]">
                  Within the <span className="italic">{fam.label}</span> family.
                </h2>
              </div>
              <div className="flex items-center gap-4 font-mono-tech text-[11px] uppercase tracking-[0.14em] text-[#F3F4F6]/58">
                <button
                  type="button"
                  onClick={() => nav.onNavigateSupport('help', product.id)}
                  className="transition-colors hover:text-[#F3F4F6]"
                >
                  Product Support →
                </button>
                <button
                  type="button"
                  onClick={() => nav.onNavigateDiscover(fam.id)}
                  className="transition-colors hover:text-[#F3F4F6]"
                >
                  Browse All →
                </button>
              </div>
            </div>

            <div className="mt-8 grid grid-cols-1 gap-px border border-[#F3F4F6]/11 bg-[#F3F4F6]/11 md:grid-cols-3">
              {uniqueRelated.map((rel) => (
                <button
                  key={rel.id}
                  type="button"
                  data-testid={`pdp-related-${rel.id}`}
                  onClick={() => onNavigateProduct(rel.id)}
                  className="group flex flex-col bg-[#08090C] p-6 text-left transition-colors hover:bg-[#0E1015]"
                >
                  <div className="aspect-[16/10] w-full overflow-hidden border border-[#F3F4F6]/8 bg-[#090B10]">
                    <img
                      src={rel.studioPortraits.primary}
                      alt={rel.name}
                      loading="lazy"
                      className="pdp-parallax-plate h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                    />
                  </div>
                  <div className="mt-5 flex items-baseline justify-between gap-3">
                    <h3 className="text-[18px] font-semibold tracking-[-0.015em] text-[#F3F4F6]">
                      {rel.name}
                    </h3>
                    <span className="font-mono-tech text-[13.5px] tabular-nums text-[#F3F4F6]/70">
                      {formatUsd(rel.price)}
                    </span>
                  </div>
                  <p className="mt-1.5 line-clamp-2 text-[13.5px] leading-[1.55] text-[#F3F4F6]/52">
                    {rel.shortDiscoveryLine}
                  </p>
                </button>
              ))}
            </div>
          </section>
        );
      })()}

      {/* =====================================================================
          CHAPTER 5 — MONUMENTAL 2-COLUMN FULL-WIDTH PREV / NEXT FOOTER
          ===================================================================== */}
      <nav
        aria-label="Adjacent ALPHA instruments"
        className="grid grid-cols-1 divide-y divide-[#F3F4F6]/11 border-t border-[#F3F4F6]/11 bg-[#08090C] sm:grid-cols-2 sm:divide-x sm:divide-y-0"
      >
        <button
          type="button"
          onClick={() => onNavigateProduct(prevProduct.id)}
          className="group flex items-center gap-6 px-6 py-12 text-left transition-colors hover:bg-[#0E1015] md:px-14 md:py-16"
        >
          <div className="h-24 w-28 shrink-0 overflow-hidden border border-[#F3F4F6]/10 bg-[#090B10]">
            <img
              src={prevProduct.studioPortraits.primary}
              alt={prevProduct.name}
              loading="lazy"
              className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-106"
            />
          </div>
          <div className="min-w-0 flex-1">
            <span className="inline-flex items-center gap-2 font-mono-tech text-[10.5px] uppercase tracking-[0.18em] text-[#F3F4F6]/46 transition-colors group-hover:text-[#F3F4F6]">
              <ArrowLeft className="h-3.5 w-3.5 transition-transform duration-300 group-hover:-translate-x-1" />
              <span>Previous Object</span>
            </span>
            <p className="font-editorial mt-2 truncate text-[30px] leading-none text-[#F3F4F6] md:text-[38px]">
              {prevProduct.name}
            </p>
            <p className="mt-2 font-mono-tech text-[12px] text-[#F3F4F6]/48">
              {formatUsd(prevProduct.price)}
            </p>
          </div>
        </button>

        <button
          type="button"
          onClick={() => onNavigateProduct(nextProduct.id)}
          className="group flex items-center justify-between gap-6 px-6 py-12 text-right transition-colors hover:bg-[#0E1015] md:px-14 md:py-16"
        >
          <div className="min-w-0 flex-1">
            <span className="inline-flex items-center justify-end gap-2 font-mono-tech text-[10.5px] uppercase tracking-[0.18em] text-[#F3F4F6]/46 transition-colors group-hover:text-[#F3F4F6]">
              <span>Next Object</span>
              <ArrowRight className="h-3.5 w-3.5 transition-transform duration-300 group-hover:translate-x-1" />
            </span>
            <p className="font-editorial mt-2 truncate text-[30px] leading-none text-[#F3F4F6] md:text-[38px]">
              {nextProduct.name}
            </p>
            <p className="mt-2 font-mono-tech text-[12px] text-[#F3F4F6]/48">
              {formatUsd(nextProduct.price)}
            </p>
          </div>
          <div className="h-24 w-28 shrink-0 overflow-hidden border border-[#F3F4F6]/10 bg-[#090B10]">
            <img
              src={nextProduct.studioPortraits.primary}
              alt={nextProduct.name}
              loading="lazy"
              className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-106"
            />
          </div>
        </button>
      </nav>

      <GlobalFooter nav={nav} />

      <ComparisonSheet
        products={compareProducts}
        isOpen={isCompareOpen}
        onClose={() => setIsCompareOpen(false)}
        onRemoveProduct={(id) => setCompareIds((prev) => prev.filter((x) => x !== id))}
        onClearAll={() => setCompareIds([])}
        onNavigateProduct={onNavigateProduct}
        onAddToBag={onAddToBag}
      />
    </main>
  );
}
