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
      className="min-h-screen bg-[#10152B] pt-24 pb-24 text-[#E8ECF5] md:pt-28"
    >
      <div className="mx-auto max-w-[1540px] px-6 md:px-14">
        <nav
          aria-label="Product breadcrumb"
          className="flex flex-wrap items-center justify-between gap-4 border-b border-[#E8ECF5]/10 pb-5 text-[13.5px] text-[#8E9DC4]"
        >
          <div className="flex items-center gap-3">
            <button
              type="button"
              data-testid="back-to-collections-btn"
              onClick={() => onNavigateCollections()}
              className="inline-flex items-center gap-2 text-[#C8D3EC] transition-colors hover:text-[#50D9E8]"
            >
              <ArrowLeft className="h-3.5 w-3.5 stroke-[1.6]" />
              <span>Spatial Orbit</span>
            </button>
            <span aria-hidden="true">/</span>
            <button
              type="button"
              onClick={() => onNavigateCollections()}
              className="transition-colors hover:text-[#E8ECF5]"
            >
              {product.categoryLabel}
            </button>
            <span aria-hidden="true">/</span>
            <span className="text-[#E8ECF5]">{product.shortTitle}</span>
          </div>

          {product.inListeningRoom && typeof product.listeningRoomStopIndex === 'number' && (
            <button
              type="button"
              onClick={() => onNavigateHomeStop(product.listeningRoomStopIndex)}
              className="text-[#50D9E8] underline-offset-4 hover:text-[#E8ECF5] hover:underline"
            >
              View installed in the Listening Room →
            </button>
          )}
        </nav>

        <div className="mt-10 grid grid-cols-1 gap-12 lg:grid-cols-12 lg:gap-16">
          <div className="lg:col-span-7">
            <div className="relative aspect-[5/4] w-full overflow-hidden border border-[#E8ECF5]/10 bg-[#141B38]">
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

            <div className="mt-4 flex flex-wrap items-center justify-between gap-4 text-[12.5px] text-[#8E9DC4]">
              <div className="flex items-center gap-2">
                {!isFallback2D && (
                  <button
                    type="button"
                    onClick={() => setViewMode('studio-3d')}
                    className={`border px-3.5 py-1.5 transition-colors ${
                      viewMode === 'studio-3d'
                        ? 'border-[#50D9E8] text-[#E8ECF5]'
                        : 'border-[#E8ECF5]/14 hover:text-[#C8D3EC]'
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
                      ? 'border-[#50D9E8] text-[#E8ECF5]'
                      : 'border-[#E8ECF5]/14 hover:text-[#C8D3EC]'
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
                      ? 'border-[#50D9E8] text-[#E8ECF5]'
                      : 'border-[#E8ECF5]/14 hover:text-[#C8D3EC]'
                  }`}
                >
                  Studio Angle 02
                </button>
              </div>

              <span className="font-mono-tech text-[11.5px] text-[#8E9DC4]">
                SKU: {product.sku}
              </span>
            </div>
          </div>

          <div className="flex flex-col justify-between lg:col-span-5">
            <div>
              <div className="flex items-center gap-3">
                <span className="h-px w-6 bg-[#50D9E8]/75" aria-hidden="true" />
                <span className="text-[14px] tracking-[0.04em] text-[#50D9E8]">
                  {product.categoryLabel}
                </span>
              </div>

              <p className="mt-3 text-[23px] font-medium tracking-[-0.015em] text-[#C8D3EC]">
                {product.name}
              </p>

              <h1
                data-testid="destination-product-headline"
                className="font-editorial mt-2 text-[46px] leading-[0.96] tracking-[-0.024em] text-[#E8ECF5] md:text-[58px]"
              >
                {product.editorialHeadline}
              </h1>

              <p className="mt-5 text-[17px] leading-[1.64] text-[#BFCBE8]">
                {product.description}
              </p>

              <div className="mt-8 border-t border-[#E8ECF5]/10 pt-6">
                <div className="flex items-center justify-between text-[13.5px]">
                  <span className="text-[#8E9DC4]">Material finish</span>
                  <span data-testid="destination-finish-label" className="text-[#E8ECF5]">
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
                            ? 'scale-105 ring-1.5 ring-[#D5F36A] ring-offset-2 ring-offset-[#10152B]'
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

              <div className="mt-8 flex flex-wrap items-center gap-6 border-t border-[#E8ECF5]/10 pt-7">
                <span
                  data-testid="destination-product-price"
                  className="text-[36px] font-medium tracking-[-0.02em] tabular-nums text-[#E8ECF5]"
                >
                  {formatUsd(product.price)}
                </span>

                <button
                  type="button"
                  data-testid="destination-reserve-btn"
                  onClick={() => onAddToBag(product.id, selectedFinish)}
                  className="bg-[#405CFF] px-8 py-3.5 text-[15px] font-medium text-[#E8ECF5] transition-colors hover:bg-[#526CFF]"
                >
                  Reserve {product.shortTitle}
                </button>
              </div>

              <ul className="mt-8 space-y-2.5 border-t border-[#E8ECF5]/10 pt-6 text-[15px] text-[#C8D3EC]">
                {product.features.map((feat) => (
                  <li key={feat} className="flex items-start gap-3">
                    <Check className="mt-1 h-4 w-4 shrink-0 text-[#50D9E8] stroke-[1.6]" />
                    <span>{feat}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>

        <section
          aria-label="Verified technical specifications"
          className="mt-20 border-t border-[#E8ECF5]/12 pt-14"
        >
          <div className="grid grid-cols-1 gap-10 lg:grid-cols-12">
            <div className="lg:col-span-4">
              <p className="text-[11.5px] tracking-[0.20em] uppercase text-[#50D9E8]">
                Verified Engineering Data
              </p>
              <h2 className="font-editorial mt-2 text-[36px] leading-tight text-[#E8ECF5]">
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
                <div key={label} className="border-b border-[#E8ECF5]/10 pb-4">
                  <dt className="text-[11.5px] tracking-[0.12em] uppercase text-[#8E9DC4]">
                    {label}
                  </dt>
                  <dd className="mt-1.5 font-spec text-[14.5px] text-[#E8ECF5]">{val}</dd>
                </div>
              ))}
            </dl>
          </div>
        </section>

        {compatibleProducts.length > 0 && (
          <section
            aria-label="Compatible ALPHA instruments"
            className="mt-20 border-t border-[#E8ECF5]/12 pt-14"
          >
            <p className="text-[11.5px] tracking-[0.20em] uppercase text-[#50D9E8]">
              Verified System Architecture
            </p>
            <h2 className="font-editorial mt-2 text-[36px] leading-tight text-[#E8ECF5]">
              Engineered to pair seamlessly with {product.shortTitle}.
            </h2>

            <div className="mt-8 grid grid-cols-1 gap-8 md:grid-cols-2">
              {compatibleProducts.map((comp) => (
                <div
                  key={comp.id}
                  className="group flex flex-col justify-between gap-6 border border-[#E8ECF5]/10 bg-[#141B38] p-6 sm:flex-row sm:items-center"
                >
                  <div className="h-28 w-36 shrink-0 overflow-hidden bg-[#10152B]">
                    <img
                      src={comp.studioPortraits.primary}
                      alt={comp.name}
                      loading="lazy"
                      className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                    />
                  </div>
                  <div className="flex-1">
                    <p className="text-[12px] text-[#8E9DC4]">{comp.categoryLabel}</p>
                    <h3 className="mt-0.5 text-[19px] font-medium text-[#E8ECF5]">{comp.name}</h3>
                    <p className="mt-1 font-spec text-[14px] text-[#C8D3EC]">{formatUsd(comp.price)}</p>
                    <button
                      type="button"
                      onClick={() => onNavigateProduct(comp.id)}
                      className="mt-3 text-[13.5px] text-[#50D9E8] underline-offset-4 hover:text-[#E8ECF5] hover:underline"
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
