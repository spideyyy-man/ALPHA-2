import { lazy, Suspense, useState } from 'react';
import { ArrowLeft, Check } from 'lucide-react';
import {
  CatalogProduct,
  FINISH_SWATCHES,
  FinishId,
  PRODUCT_MAP,
} from '../catalog/products';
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

/**
 * Section 2.8 — Individual Product Destination Route (`/products/:id`).
 * Establishes clean route architecture, verified specifications, single-model interactive 3D
 * inspection, finish atelier, and compatible ALPHA system navigation without invented content.
 */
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

  const activeSwatch = FINISH_SWATCHES[selectedFinish] ?? FINISH_SWATCHES[product.defaultFinish];
  const compatibleProducts = product.compatibleIds
    .map((id) => PRODUCT_MAP[id])
    .filter((p): p is CatalogProduct => Boolean(p));

  return (
    <main
      data-testid={`product-destination-${product.id}`}
      className="min-h-screen bg-[#0D0F11] pt-24 pb-24 text-[#F7F3EB] md:pt-28"
    >
      <div className="mx-auto max-w-[1520px] px-6 md:px-14">
        {/* Breadcrumb Navigation */}
        <nav
          aria-label="Product breadcrumb"
          className="flex flex-wrap items-center justify-between gap-4 border-b border-[#F7F3EB]/10 pb-5 text-[13px] text-[#9E968B]"
        >
          <div className="flex items-center gap-3">
            <button
              type="button"
              data-testid="back-to-collections-btn"
              onClick={() => onNavigateCollections()}
              className="inline-flex items-center gap-2 text-[#DDD5C8] transition-colors hover:text-[#F7F3EB]"
            >
              <ArrowLeft className="h-3.5 w-3.5 stroke-[1.6]" />
              <span>Collections</span>
            </button>
            <span aria-hidden="true">/</span>
            <button
              type="button"
              onClick={() => onNavigateCollections(product.collectionCategory)}
              className="transition-colors hover:text-[#F7F3EB]"
            >
              {product.categoryLabel}
            </button>
            <span aria-hidden="true">/</span>
            <span className="text-[#F7F3EB]">{product.shortTitle}</span>
          </div>

          {product.inListeningRoom && typeof product.listeningRoomStopIndex === 'number' && (
            <button
              type="button"
              onClick={() => onNavigateHomeStop(product.listeningRoomStopIndex)}
              className="text-[#C7BCA9] underline-offset-4 hover:text-[#F7F3EB] hover:underline"
            >
              View installed in the Listening Room →
            </button>
          )}
        </nav>

        {/* Primary Split Composition: Left Studio Stage + Right Editorial & Verified Specs */}
        <div className="mt-10 grid grid-cols-1 gap-12 lg:grid-cols-12 lg:gap-16">
          {/* Left 7 Columns — Interactive Single-Model 3D Studio Stage or Verified Dual-Angle Portraits */}
          <div className="lg:col-span-7">
            <div className="relative aspect-[5/4] w-full overflow-hidden border border-[#F7F3EB]/10 bg-[#111316]">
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
            <div className="mt-4 flex flex-wrap items-center justify-between gap-4 text-[12.5px] text-[#9E968B]">
              <div className="flex items-center gap-2">
                {!isFallback2D && (
                  <button
                    type="button"
                    onClick={() => setViewMode('studio-3d')}
                    className={`border px-3.5 py-1.5 transition-colors ${
                      viewMode === 'studio-3d'
                        ? 'border-[#C7BCA9] text-[#F7F3EB]'
                        : 'border-[#F7F3EB]/12 hover:text-[#DDD5C8]'
                    }`}
                  >
                    Interactive 3D Studio
                  </button>
                )}
                <button
                  type="button"
                  onClick={() => {
                    setViewMode('portraits');
                    setPortraitAngle('primary');
                  }}
                  className={`border px-3.5 py-1.5 transition-colors ${
                    viewMode === 'portraits' && portraitAngle === 'primary'
                      ? 'border-[#C7BCA9] text-[#F7F3EB]'
                      : 'border-[#F7F3EB]/12 hover:text-[#DDD5C8]'
                  }`}
                >
                  Studio Angle 01
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setViewMode('portraits');
                    setPortraitAngle('alternate');
                  }}
                  className={`border px-3.5 py-1.5 transition-colors ${
                    viewMode === 'portraits' && portraitAngle === 'alternate'
                      ? 'border-[#C7BCA9] text-[#F7F3EB]'
                      : 'border-[#F7F3EB]/12 hover:text-[#DDD5C8]'
                  }`}
                >
                  Studio Angle 02
                </button>
              </div>

              <span className="font-mono-tech text-[11.5px] text-[#9E968B]">
                SKU: {product.sku}
              </span>
            </div>
          </div>

          {/* Right 5 Columns — Editorial Identity, Finish Atelier, Commerce & Verified Engineering */}
          <div className="flex flex-col justify-between lg:col-span-5">
            <div>
              <div className="flex items-center gap-3">
                <span className="h-px w-6 bg-[#C7BCA9]/60" aria-hidden="true" />
                <span className="text-[13.5px] tracking-[0.04em] text-[#C7BCA9]">
                  {product.categoryLabel}
                </span>
              </div>

              <p className="mt-3 text-[22px] font-medium tracking-[-0.015em] text-[#DDD5C8]">
                {product.name}
              </p>

              <h1
                data-testid="destination-product-headline"
                className="font-editorial mt-2 text-[42px] leading-[0.98] tracking-[-0.02em] text-[#F7F3EB] md:text-[54px]"
              >
                {product.editorialHeadline}
              </h1>

              <p className="mt-5 text-[16.5px] leading-[1.64] text-[#DDD5C8]">
                {product.description}
              </p>

              {/* Finish Selection */}
              <div className="mt-8 border-t border-[#F7F3EB]/10 pt-6">
                <div className="flex items-center justify-between text-[13.5px]">
                  <span className="text-[#9E968B]">Material finish</span>
                  <span data-testid="destination-finish-label" className="text-[#F7F3EB]">
                    {activeSwatch.name}
                  </span>
                </div>
                <div className="mt-3.5 flex items-center gap-3">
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
                        onClick={() => onSelectFinish(product.id, fid)}
                        className={`flex h-9 w-9 items-center justify-center rounded-full transition-transform ${
                          isSelected
                            ? 'scale-105 ring-1 ring-[#F7F3EB] ring-offset-2 ring-offset-[#0D0F11]'
                            : 'opacity-75 hover:opacity-100'
                        }`}
                      >
                        <span
                          className="h-5 w-5 rounded-full border border-white/20"
                          style={{ backgroundColor: sw.chassisHex }}
                        />
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Price & Reserve Action */}
              <div className="mt-8 flex flex-wrap items-center gap-6 border-t border-[#F7F3EB]/10 pt-7">
                <span
                  data-testid="destination-product-price"
                  className="text-[34px] font-medium tracking-[-0.02em] tabular-nums text-[#F7F3EB]"
                >
                  {formatUsd(product.price)}
                </span>

                <button
                  type="button"
                  data-testid="destination-reserve-btn"
                  onClick={() => onAddToBag(product.id, selectedFinish)}
                  className="bg-[#F5F1E9] px-8 py-3.5 text-[14.5px] font-medium text-[#0D0F11] transition-colors hover:bg-white"
                >
                  Reserve {product.shortTitle}
                </button>
              </div>

              {/* Verified Key Features */}
              <ul className="mt-8 space-y-2.5 border-t border-[#F7F3EB]/10 pt-6 text-[14.5px] text-[#DDD5C8]">
                {product.features.map((feat) => (
                  <li key={feat} className="flex items-start gap-3">
                    <Check className="mt-1 h-4 w-4 shrink-0 text-[#C7BCA9] stroke-[1.6]" />
                    <span>{feat}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>

        {/* Verified Technical Specifications Grid */}
        <section
          aria-label="Verified technical specifications"
          className="mt-20 border-t border-[#F7F3EB]/12 pt-14"
        >
          <div className="grid grid-cols-1 gap-10 lg:grid-cols-12">
            <div className="lg:col-span-4">
              <p className="text-[11.5px] tracking-[0.20em] uppercase text-[#9E968B]">
                Verified Engineering Data
              </p>
              <h2 className="font-editorial mt-2 text-[34px] leading-tight text-[#F7F3EB]">
                Measured acoustic &amp; physical specifications.
              </h2>
            </div>

            <dl className="grid grid-cols-1 gap-x-10 gap-y-6 sm:grid-cols-2 lg:col-span-8">
              {[
                ['Dimensions', product.dimensions],
                ['Mass', product.weight],
                [product.isAccessory ? 'Power Delivery' : 'Amplification', product.powerOutput],
                ['Frequency Response', product.frequencyResponse],
                ['Power & Autonomy', product.powerSource],
                ['Environmental Rating', product.environmentalRating],
                ['Connectivity & Inputs', product.connectivity],
              ].map(([label, val]) => (
                <div key={label} className="border-b border-[#F7F3EB]/10 pb-4">
                  <dt className="text-[11.5px] tracking-[0.12em] uppercase text-[#9E968B]">
                    {label}
                  </dt>
                  <dd className="mt-1.5 text-[15.5px] text-[#F7F3EB]">{val}</dd>
                </div>
              ))}
            </dl>
          </div>
        </section>

        {/* Compatible ALPHA System Pairings (Only when verified compatibleIds exist) */}
        {compatibleProducts.length > 0 && (
          <section
            aria-label="Compatible ALPHA instruments"
            className="mt-20 border-t border-[#F7F3EB]/12 pt-14"
          >
            <p className="text-[11.5px] tracking-[0.20em] uppercase text-[#9E968B]">
              Verified System Architecture
            </p>
            <h2 className="font-editorial mt-2 text-[34px] leading-tight text-[#F7F3EB]">
              Engineered to pair seamlessly with {product.shortTitle}.
            </h2>

            <div className="mt-8 grid grid-cols-1 gap-8 md:grid-cols-2">
              {compatibleProducts.map((comp) => (
                <div
                  key={comp.id}
                  className="group flex flex-col justify-between border border-[#F7F3EB]/10 bg-[#121518] p-6 sm:flex-row sm:items-center gap-6"
                >
                  <div className="h-28 w-36 shrink-0 overflow-hidden bg-[#0E1013]">
                    <img
                      src={comp.studioPortraits.primary}
                      alt={comp.name}
                      loading="lazy"
                      className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                    />
                  </div>
                  <div className="flex-1">
                    <p className="text-[12px] text-[#9E968B]">{comp.categoryLabel}</p>
                    <h3 className="mt-0.5 text-[19px] font-medium text-[#F7F3EB]">{comp.name}</h3>
                    <p className="mt-1 text-[14px] text-[#DDD5C8]">{formatUsd(comp.price)}</p>
                    <button
                      type="button"
                      onClick={() => onNavigateProduct(comp.id)}
                      className="mt-3 text-[13.5px] text-[#C7BCA9] underline-offset-4 hover:text-[#F7F3EB] hover:underline"
                    >
                      Explore {comp.shortTitle} →
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </section>
        )}
      </div>
    </main>
  );
}
