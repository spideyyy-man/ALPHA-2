import { lazy, Suspense, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  ArrowUpRight,
  Check,
  GitCompareArrows,
  Layers,
  Radio,
} from 'lucide-react';
import {
  CATALOG_PRODUCTS,
  CatalogProduct,
  FINISH_SWATCHES,
  FinishId,
  PRODUCT_MAP,
} from '../catalog/products';
import { ComparisonSheet } from '../collections/ComparisonSheet';
import { formatUsd } from '../design-system/tokens';
import { QualitySettings } from '../rendering/quality';

const StudioProductStage = lazy(() =>
  import('../rendering/StudioProductStage').then((m) => ({
    default: m.StudioProductStage,
  }))
);

interface ProductDestinationPageProps {
  product: CatalogProduct;
  selectedFinish: FinishId;
  onSelectFinish: (productId: string, finish: FinishId) => void;
  onAddToBag: (productId: string, finish: FinishId) => void;
  onNavigateCollections: (category?: string) => void;
  onNavigateProduct: (productId: string) => void;
  onNavigateHomeStop: (stopIndex?: number) => void;
  isFallback2D: boolean;
  quality: QualitySettings;
}

export function ProductDestinationPage({
  product,
  selectedFinish,
  onSelectFinish,
  onAddToBag,
  onNavigateCollections,
  onNavigateProduct,
  onNavigateHomeStop,
  isFallback2D,
  quality,
}: ProductDestinationPageProps) {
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
      data-testid={`product-destination-${product.id}`}
      className="min-h-screen bg-[#111827] pt-24 pb-24 text-[#E9EDF5] md:pt-28"
    >
      <div className="mx-auto max-w-[1580px] px-5 sm:px-8 md:px-12 lg:px-14">
        {/* Exhibition Breadcrumb & Spatial Cross-Link */}
        <nav
          aria-label="Product breadcrumb"
          className="flex flex-wrap items-center justify-between gap-4 border-b border-[#30394B] pb-4 text-[14px] text-[#AEB8CA]"
        >
          <div className="flex flex-wrap items-center gap-2.5">
            <button
              type="button"
              data-testid="back-to-collections-btn"
              onClick={() => onNavigateCollections()}
              className="inline-flex items-center gap-2 rounded-full border border-[#30394B] bg-[#192234] px-3.5 py-1.5 text-[13px] font-medium text-[#E9EDF5] transition-colors hover:border-[#26C6DA] hover:text-[#26C6DA]"
            >
              <ArrowLeft className="h-3.5 w-3.5 stroke-[1.8]" />
              <span>Circular Spatial Gallery</span>
            </button>
            <span aria-hidden="true" className="text-[#30394B]">
              /
            </span>
            <span className="text-[#AEB8CA]">{product.categoryLabel}</span>
            <span aria-hidden="true" className="text-[#30394B]">
              /
            </span>
            <span className="font-medium text-[#E9EDF5]">{product.name}</span>
          </div>

          <div className="flex flex-wrap items-center gap-4">
            <span className="font-mono-tech text-[12px] text-[#AEB8CA]">
              Instrument 0{currentIdx + 1} / 0{CATALOG_PRODUCTS.length}
            </span>
            {product.inListeningRoom && typeof product.listeningRoomStopIndex === 'number' && (
              <button
                type="button"
                onClick={() => onNavigateHomeStop(product.listeningRoomStopIndex)}
                className="inline-flex items-center gap-1.5 text-[13.5px] font-medium text-[#26C6DA] transition-colors hover:text-[#E9EDF5]"
              >
                <span>Inspect inside Architectural Listening Space</span>
                <ArrowUpRight className="h-4 w-4" />
              </button>
            )}
          </div>
        </nav>

        {/* Primary 60 / 40 Exhibition Split */}
        <div className="mt-8 grid grid-cols-1 gap-10 lg:grid-cols-12 lg:items-start lg:gap-12">
          {/* Left 58.5% (7 cols) — Sticky 3D Exhibition Stage */}
          <div className="lg:sticky lg:top-24 lg:col-span-7">
            <div className="relative aspect-[5/4] w-full overflow-hidden rounded-2xl border border-[#30394B] bg-[#151E2E] shadow-[0_24px_64px_rgba(6,10,18,0.55)]">
              <div className="pointer-events-none absolute top-4 left-4 z-10 flex items-center gap-2 rounded-full border border-[#E9EDF5]/12 bg-[#111827]/78 px-3 py-1 font-mono-tech text-[11px] text-[#AEB8CA] backdrop-blur-md">
                <span
                  className="h-2 w-2 rounded-full"
                  style={{ backgroundColor: activeSwatch.accentSlitHex }}
                />
                <span>{product.sku}</span>
                <span className="text-[#30394B]">·</span>
                <span className="text-[#E9EDF5]">{activeSwatch.name}</span>
              </div>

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
                  alt={`${product.name} in ${activeSwatch.name}`}
                  className="h-full w-full object-cover transition-opacity duration-500"
                />
              )}
            </div>

            {/* Stage Mode Switcher */}
            <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
              <div className="flex flex-wrap items-center gap-2">
                {!isFallback2D && (
                  <button
                    type="button"
                    onClick={() => setViewMode('studio-3d')}
                    className={`rounded-lg border px-4 py-2 text-[13px] font-medium transition-colors ${
                      viewMode === 'studio-3d'
                        ? 'border-[#4263FF] bg-[#4263FF]/18 text-[#E9EDF5]'
                        : 'border-[#30394B] bg-[#192234] text-[#AEB8CA] hover:border-[#AEB8CA]/40 hover:text-[#E9EDF5]'
                    }`}
                  >
                    Interactive 3D Stage
                  </button>
                )}
                <button
                  type="button"
                  onClick={() => {
                    setViewMode('portraits');
                    setPortraitAngle('primary');
                  }}
                  className={`rounded-lg border px-4 py-2 text-[13px] font-medium transition-colors ${
                    viewMode === 'portraits' && portraitAngle === 'primary'
                      ? 'border-[#4263FF] bg-[#4263FF]/18 text-[#E9EDF5]'
                      : 'border-[#30394B] bg-[#192234] text-[#AEB8CA] hover:border-[#AEB8CA]/40 hover:text-[#E9EDF5]'
                  }`}
                >
                  Studio Render 01
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setViewMode('portraits');
                    setPortraitAngle('alternate');
                  }}
                  className={`rounded-lg border px-4 py-2 text-[13px] font-medium transition-colors ${
                    viewMode === 'portraits' && portraitAngle === 'alternate'
                      ? 'border-[#4263FF] bg-[#4263FF]/18 text-[#E9EDF5]'
                      : 'border-[#30394B] bg-[#192234] text-[#AEB8CA] hover:border-[#AEB8CA]/40 hover:text-[#E9EDF5]'
                  }`}
                >
                  Studio Render 02
                </button>
              </div>

              <span className="font-mono-tech text-[12px] text-[#AEB8CA]">
                {product.dimensions} · {product.weight}
              </span>
            </div>
          </div>

          {/* Right 41.5% (5 cols) — Structured Exhibition Sheet */}
          <div className="flex flex-col lg:col-span-5">
            {/* 1. Contextual Category Label */}
            <div className="inline-flex items-center gap-2.5">
              <span className="h-2 w-2 rounded-full bg-[#4263FF]" aria-hidden="true" />
              <span className="text-[14px] font-medium text-[#26C6DA]">
                {product.categoryLabel}
              </span>
            </div>

            {/* 2. Large, Unmistakable General Sans Product Name */}
            <h1
              data-testid="destination-product-headline"
              className="alpha-product-title mt-2.5 text-[42px] text-[#E9EDF5] sm:text-[48px] xl:text-[54px]"
            >
              {product.name}
            </h1>

            {/* 3. Prominent One-Sentence Positioning Statement */}
            <p className="alpha-positioning-line mt-3.5 text-[19px] text-[#DCE3F0] sm:text-[21px]">
              {product.positioningStatement}
            </p>

            {/* 4. Readable Supporting Description */}
            <p className="mt-4 max-w-[58ch] text-[16px] leading-[1.68] text-[#AEB8CA]">
              {product.description}
            </p>

            {/* 5. Price, Primary Electric Blue Action & Side-by-Side Compare */}
            <div className="mt-7 flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-[#30394B] bg-[#192234] p-5">
              <div>
                <p className="font-mono-tech text-[11.5px] text-[#AEB8CA]">
                  Direct Studio Allocation
                </p>
                <p
                  data-testid="destination-product-price"
                  className="mt-0.5 text-[34px] font-semibold tracking-[-0.025em] tabular-nums text-[#E9EDF5]"
                >
                  {formatUsd(product.price)}
                </p>
              </div>

              <div className="flex flex-wrap items-center gap-2.5">
                <button
                  type="button"
                  data-testid="destination-reserve-btn"
                  onClick={() => onAddToBag(product.id, selectedFinish)}
                  className="rounded-xl bg-[#4263FF] px-7 py-3.5 text-[15px] font-semibold text-white shadow-[0_10px_28px_rgba(66,99,255,0.34)] transition-all hover:bg-[#5472FF]"
                >
                  Reserve {product.shortTitle}
                </button>
                <button
                  type="button"
                  onClick={openQuickComparison}
                  title="Compare side-by-side"
                  className="inline-flex items-center gap-1.5 rounded-xl border border-[#30394B] bg-[#111827] px-4 py-3.5 text-[13.5px] font-medium text-[#DCE3F0] transition-colors hover:border-[#26C6DA] hover:text-[#26C6DA]"
                >
                  <GitCompareArrows className="h-4 w-4" />
                  <span>Compare</span>
                </button>
              </div>
            </div>

            {/* 6. Verified Available Finishes + Engineered Material Note */}
            <div className="mt-6 rounded-2xl border border-[#30394B] bg-[#161F30] p-5">
              <div className="flex items-center justify-between gap-2">
                <span className="text-[13.5px] font-medium text-[#AEB8CA]">
                  Engineered Finish
                </span>
                <span
                  data-testid="destination-finish-label"
                  className="text-[14.5px] font-semibold text-[#E9EDF5]"
                >
                  {activeSwatch.name}
                </span>
              </div>
              <p className="mt-1 font-mono-tech text-[12px] text-[#26C6DA]">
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
                      className={`inline-flex items-center gap-2.5 rounded-xl border px-3.5 py-2 text-[13.5px] font-medium transition-all ${
                        isSelected
                          ? 'border-[#26C6DA] bg-[#26C6DA]/12 text-[#E9EDF5]'
                          : 'border-[#30394B] bg-[#111827] text-[#AEB8CA] hover:border-[#AEB8CA]/45 hover:text-[#E9EDF5]'
                      }`}
                    >
                      <span
                        className="h-4 w-4 rounded-full border border-white/25"
                        style={{ backgroundColor: sw.chassisHex }}
                      />
                      <span>{sw.name}</span>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* 7. Key Product Benefits — 3 Clear Visual Modules */}
            <div className="mt-6">
              <h2 className="text-[15px] font-semibold text-[#E9EDF5]">
                Key Engineering Advantages
              </h2>
              <div className="mt-3 grid grid-cols-1 gap-3 sm:grid-cols-3 lg:grid-cols-1 xl:grid-cols-3">
                {product.keyBenefits.map((benefit) => (
                  <div
                    key={benefit.title}
                    className="rounded-xl border border-[#30394B] bg-[#182133] p-4"
                  >
                    <p className="font-mono-tech text-[13px] font-medium text-[#26C6DA]">
                      {benefit.metric}
                    </p>
                    <h3 className="mt-1.5 text-[15px] font-semibold leading-snug text-[#E9EDF5]">
                      {benefit.title}
                    </h3>
                    <p className="mt-1.5 text-[13.5px] leading-[1.52] text-[#AEB8CA]">
                      {benefit.detail}
                    </p>
                  </div>
                ))}
              </div>
            </div>

            {/* 8. Verified Feature Highlights */}
            <ul className="mt-6 space-y-2.5 border-t border-[#30394B] pt-5 text-[15px] text-[#DCE3F0]">
              {product.features.map((feat) => (
                <li key={feat} className="flex items-start gap-3">
                  <Check className="mt-1 h-4 w-4 shrink-0 text-[#26C6DA] stroke-[2]" />
                  <span>{feat}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>

        {/* 9. Structured Technical Specification Groups */}
        <section
          aria-label="Verified technical specifications"
          className="mt-20 border-t border-[#30394B] pt-14"
        >
          <div className="flex flex-col justify-between gap-4 md:flex-row md:items-end">
            <div>
              <div className="inline-flex items-center gap-2 font-mono-tech text-[12px] text-[#26C6DA]">
                <Layers className="h-3.5 w-3.5" />
                <span>Verified Technical Sheet · {product.sku}</span>
              </div>
              <h2 className="mt-2 text-[30px] font-semibold tracking-[-0.025em] text-[#E9EDF5] md:text-[36px]">
                Acoustic, physical &amp; interface specifications
              </h2>
            </div>
            <p className="max-w-md text-[14.5px] text-[#AEB8CA]">
              Measured factory parameters for {product.name}. Every figure reflects verified ALPHA hardware architecture.
            </p>
          </div>

          <div className="mt-8 grid grid-cols-1 gap-6 md:grid-cols-3">
            {product.specGroups.map((group) => (
              <div
                key={group.groupTitle}
                className="rounded-2xl border border-[#30394B] bg-[#182133] p-6"
              >
                <h3 className="border-b border-[#30394B] pb-3.5 text-[16px] font-semibold text-[#E9EDF5]">
                  {group.groupTitle}
                </h3>
                <dl className="mt-4 space-y-4">
                  {group.items.map((row) => (
                    <div key={row.label}>
                      <dt className="text-[12.5px] font-medium text-[#AEB8CA]">
                        {row.label}
                      </dt>
                      <dd className="mt-1 font-mono-tech text-[14px] leading-[1.5] text-[#E9EDF5]">
                        {row.value}
                      </dd>
                    </div>
                  ))}
                </dl>
              </div>
            ))}
          </div>
        </section>

        {/* 10. Verified Connectivity & System Compatibility */}
        <section
          aria-label="Compatible ALPHA instruments"
          className="mt-16 border-t border-[#30394B] pt-14"
        >
          <div className="grid grid-cols-1 gap-8 lg:grid-cols-12">
            <div className="rounded-2xl border border-[#30394B] bg-[#E9EDF5] p-7 text-[#111827] lg:col-span-5">
              <div className="inline-flex items-center gap-2 font-mono-tech text-[12px] font-medium text-[#4263FF]">
                <Radio className="h-4 w-4" />
                <span>Connectivity &amp; Signal I/O</span>
              </div>
              <h2 className="mt-2.5 text-[26px] font-semibold tracking-[-0.02em] text-[#111827]">
                Verified Input &amp; Link Architecture
              </h2>
              <p className="mt-3 font-mono-tech text-[14px] leading-[1.6] text-[#30394B]">
                {product.connectivity}
              </p>
              <div className="mt-5 grid grid-cols-2 gap-3 border-t border-[#111827]/12 pt-4">
                <div>
                  <span className="text-[12px] font-medium text-[#30394B]">Power Source</span>
                  <p className="mt-0.5 font-mono-tech text-[13px] font-medium text-[#111827]">
                    {product.powerSource}
                  </p>
                </div>
                <div>
                  <span className="text-[12px] font-medium text-[#30394B]">Enclosure Rating</span>
                  <p className="mt-0.5 font-mono-tech text-[13px] font-medium text-[#111827]">
                    {product.environmentalRating}
                  </p>
                </div>
              </div>
            </div>

            <div className="lg:col-span-7">
              <h3 className="text-[22px] font-semibold tracking-[-0.02em] text-[#E9EDF5]">
                Verified System Pairings
              </h3>
              <p className="mt-1 text-[15px] text-[#AEB8CA]">
                ALPHA instruments verified to integrate directly with {product.shortTitle}.
              </p>

              {compatibleProducts.length > 0 ? (
                <div className="mt-5 grid grid-cols-1 gap-4 sm:grid-cols-2">
                  {compatibleProducts.map((comp) => (
                    <div
                      key={comp.id}
                      className="group flex items-center gap-4 rounded-2xl border border-[#30394B] bg-[#182133] p-4 transition-colors hover:border-[#4263FF]"
                    >
                      <div className="h-24 w-28 shrink-0 overflow-hidden rounded-xl bg-[#111827]">
                        <img
                          src={comp.studioPortraits.primary}
                          alt={comp.name}
                          loading="lazy"
                          className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                        />
                      </div>
                      <div className="min-w-0 flex-1">
                        <p className="text-[12px] font-medium text-[#26C6DA]">
                          {comp.categoryLabel}
                        </p>
                        <h4 className="mt-0.5 truncate text-[17px] font-semibold text-[#E9EDF5]">
                          {comp.name}
                        </h4>
                        <p className="mt-0.5 font-mono-tech text-[13.5px] text-[#AEB8CA]">
                          {formatUsd(comp.price)}
                        </p>
                        <button
                          type="button"
                          onClick={() => onNavigateProduct(comp.id)}
                          className="mt-2 inline-flex items-center gap-1 text-[13px] font-medium text-[#E9EDF5] transition-colors group-hover:text-[#26C6DA]"
                        >
                          <span>Inspect {comp.shortTitle}</span>
                          <ArrowUpRight className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="mt-5 rounded-2xl border border-[#30394B] bg-[#182133] p-6 text-[14.5px] text-[#AEB8CA]">
                  Standalone calibrated architecture — operates without external companion modules.
                </div>
              )}
            </div>
          </div>
        </section>

        {/* 11. Continuous Collection Navigation Footer (Prev / Next Instrument) */}
        <nav
          aria-label="Adjacent ALPHA instruments"
          className="mt-16 grid grid-cols-1 gap-4 border-t border-[#30394B] pt-12 sm:grid-cols-2"
        >
          <button
            type="button"
            onClick={() => onNavigateProduct(prevProduct.id)}
            className="group flex items-center gap-4 rounded-2xl border border-[#30394B] bg-[#161F31] p-4 text-left transition-colors hover:border-[#26C6DA]"
          >
            <div className="h-20 w-24 shrink-0 overflow-hidden rounded-xl bg-[#111827]">
              <img
                src={prevProduct.studioPortraits.primary}
                alt={prevProduct.name}
                loading="lazy"
                className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
              />
            </div>
            <div className="min-w-0 flex-1">
              <span className="inline-flex items-center gap-1.5 font-mono-tech text-[11.5px] text-[#AEB8CA] group-hover:text-[#26C6DA]">
                <ArrowLeft className="h-3.5 w-3.5" />
                <span>Previous Instrument</span>
              </span>
              <p className="mt-1 truncate text-[18px] font-semibold text-[#E9EDF5]">
                {prevProduct.name}
              </p>
              <p className="font-mono-tech text-[13px] text-[#AEB8CA]">
                {formatUsd(prevProduct.price)}
              </p>
            </div>
          </button>

          <button
            type="button"
            onClick={() => onNavigateProduct(nextProduct.id)}
            className="group flex items-center justify-between gap-4 rounded-2xl border border-[#30394B] bg-[#161F31] p-4 text-right transition-colors hover:border-[#26C6DA]"
          >
            <div className="min-w-0 flex-1">
              <span className="inline-flex items-center justify-end gap-1.5 font-mono-tech text-[11.5px] text-[#AEB8CA] group-hover:text-[#26C6DA]">
                <span>Next Instrument</span>
                <ArrowRight className="h-3.5 w-3.5" />
              </span>
              <p className="mt-1 truncate text-[18px] font-semibold text-[#E9EDF5]">
                {nextProduct.name}
              </p>
              <p className="font-mono-tech text-[13px] text-[#AEB8CA]">
                {formatUsd(nextProduct.price)}
              </p>
            </div>
            <div className="h-20 w-24 shrink-0 overflow-hidden rounded-xl bg-[#111827]">
              <img
                src={nextProduct.studioPortraits.primary}
                alt={nextProduct.name}
                loading="lazy"
                className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
              />
            </div>
          </button>
        </nav>
      </div>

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
