import { X } from 'lucide-react';
import {
  CatalogProduct,
  FINISH_SWATCHES,
  FinishId,
  PRODUCT_MAP,
} from '../catalog/products';
import { formatUsd } from '../design-system/tokens';

interface ComparisonSheetProps {
  products: CatalogProduct[];
  isOpen: boolean;
  onClose: () => void;
  onRemoveProduct: (productId: string) => void;
  onClearAll: () => void;
  onNavigateProduct: (productId: string) => void;
  onAddToBag: (productId: string, finish: FinishId) => void;
}

/**
 * Section 2.6 — Editorial Product Comparison Experience.
 * Uses only verified dimensions, specifications, features, compatibility & pricing.
 * Explicitly distinguishes non-transducer accessories rather than inventing acoustic values.
 */
export function ComparisonSheet({
  products,
  isOpen,
  onClose,
  onRemoveProduct,
  onClearAll,
  onNavigateProduct,
  onAddToBag,
}: ComparisonSheetProps) {
  if (!isOpen || products.length === 0) return null;

  return (
    <div
      data-testid="comparison-sheet"
      role="dialog"
      aria-modal="true"
      aria-label="Compare ALPHA Instruments"
      className="fixed inset-0 z-50 flex flex-col bg-[#0D0F11]/96 backdrop-blur-md overflow-y-auto"
    >
      {/* Top Bar */}
      <div className="sticky top-0 z-20 border-b border-[#F7F3EB]/10 bg-[#0D0F11]/92 px-6 py-5 backdrop-blur-md md:px-14">
        <div className="mx-auto flex max-w-[1520px] items-center justify-between gap-4">
          <div>
            <p className="text-[11.5px] tracking-[0.20em] uppercase text-[#9E968B]">
              Verified Specification Study · {products.length}{' '}
              {products.length === 1 ? 'Instrument' : 'Instruments'}
            </p>
            <h2 className="font-editorial mt-1 text-[28px] leading-tight text-[#F7F3EB] md:text-[36px]">
              Side-by-side acoustic &amp; physical comparison.
            </h2>
          </div>

          <div className="flex items-center gap-6">
            <button
              type="button"
              onClick={onClearAll}
              className="text-[13.5px] text-[#9E968B] transition-colors hover:text-[#F7F3EB]"
            >
              Clear all
            </button>
            <button
              type="button"
              data-testid="close-comparison-btn"
              onClick={onClose}
              aria-label="Close comparison"
              className="flex items-center gap-2 border border-[#F7F3EB]/18 px-4 py-2 text-[13.5px] text-[#F7F3EB] transition-colors hover:border-[#C7BCA9]"
            >
              <span>Close</span>
              <X className="h-4 w-4 stroke-[1.5]" />
            </button>
          </div>
        </div>
      </div>

      {/* Comparison Columns */}
      <div className="mx-auto w-full max-w-[1520px] flex-1 px-6 py-10 md:px-14 md:py-14">
        <div
          className={`grid gap-8 ${
            products.length === 1
              ? 'max-w-xl grid-cols-1'
              : products.length === 2
                ? 'grid-cols-1 md:grid-cols-2'
                : 'grid-cols-1 lg:grid-cols-3'
          }`}
        >
          {products.map((product) => {
            const [wMm, hMm, dMm] = product.dimensionsMm;
            // Proportional silhouette box normalized against 1120mm (Arc Cinema Bar width) & 740mm (Titan 800 height)
            const normW = Math.max(16, Math.round((wMm / 1120) * 148));
            const normH = Math.max(10, Math.round((hMm / 740) * 96));

            return (
              <article
                key={product.id}
                data-testid={`compare-col-${product.id}`}
                className="flex flex-col justify-between border border-[#F7F3EB]/10 bg-[#121518] p-6 md:p-8"
              >
                <div>
                  {/* Remove / Category Header */}
                  <div className="flex items-center justify-between text-[12px] text-[#9E968B]">
                    <span>{product.categoryLabel}</span>
                    <button
                      type="button"
                      onClick={() => onRemoveProduct(product.id)}
                      className="underline-offset-4 hover:text-[#F7F3EB] hover:underline"
                    >
                      Remove
                    </button>
                  </div>

                  {/* Studio GLB Portrait */}
                  <div className="mt-4 aspect-[16/11] w-full overflow-hidden bg-[#0E1013]">
                    <img
                      src={product.studioPortraits.primary}
                      alt={product.name}
                      className="h-full w-full object-cover"
                    />
                  </div>

                  {/* Title & Price */}
                  <div className="mt-6 flex items-baseline justify-between gap-4 border-b border-[#F7F3EB]/10 pb-5">
                    <div>
                      <p className="font-mono-tech text-[11px] text-[#9E968B]">{product.sku}</p>
                      <h3 className="mt-1 text-[22px] font-medium tracking-[-0.015em] text-[#F7F3EB]">
                        {product.name}
                      </h3>
                    </div>
                    <span className="text-[24px] font-medium tabular-nums text-[#F7F3EB]">
                      {formatUsd(product.price)}
                    </span>
                  </div>

                  {/* Proportional Physical Scale Visualization */}
                  <div className="border-b border-[#F7F3EB]/10 py-5">
                    <p className="text-[11.5px] tracking-[0.12em] uppercase text-[#9E968B]">
                      Relative Physical Envelope
                    </p>
                    <div className="mt-3 flex h-[106px] items-end justify-start border-b border-dashed border-[#C7BCA9]/25 pb-2">
                      <div
                        aria-hidden="true"
                        style={{ width: `${normW}px`, height: `${normH}px` }}
                        className="border border-[#C7BCA9]/65 bg-[#C7BCA9]/12 transition-all"
                      />
                    </div>
                    <p className="font-mono-tech mt-2.5 text-[12.5px] text-[#DDD5C8]">
                      {product.dimensions} · {product.weight} (D: {dMm} mm)
                    </p>
                  </div>

                  {/* Verified Technical Rows */}
                  <dl className="divide-y divide-[#F7F3EB]/8 text-[14px]">
                    <div className="py-3.5">
                      <dt className="text-[11.5px] tracking-[0.10em] uppercase text-[#9E968B]">
                        {product.isAccessory ? 'Power Delivery' : 'Amplification'}
                      </dt>
                      <dd className="mt-1 font-medium text-[#F7F3EB]">{product.powerOutput}</dd>
                    </div>

                    <div className="py-3.5">
                      <dt className="text-[11.5px] tracking-[0.10em] uppercase text-[#9E968B]">
                        Frequency Response
                      </dt>
                      <dd className="mt-1 text-[#DDD5C8]">
                        {product.isAccessory ? (
                          <span className="italic text-[#9E968B]">
                            — Non-transducer isolation &amp; charging plinth
                          </span>
                        ) : (
                          product.frequencyResponse
                        )}
                      </dd>
                    </div>

                    <div className="py-3.5">
                      <dt className="text-[11.5px] tracking-[0.10em] uppercase text-[#9E968B]">
                        Power &amp; Autonomy
                      </dt>
                      <dd className="mt-1 text-[#DDD5C8]">{product.powerSource}</dd>
                    </div>

                    <div className="py-3.5">
                      <dt className="text-[11.5px] tracking-[0.10em] uppercase text-[#9E968B]">
                        Environmental Rating
                      </dt>
                      <dd className="mt-1 text-[#DDD5C8]">{product.environmentalRating}</dd>
                    </div>

                    <div className="py-3.5">
                      <dt className="text-[11.5px] tracking-[0.10em] uppercase text-[#9E968B]">
                        Connectivity
                      </dt>
                      <dd className="mt-1 leading-relaxed text-[#DDD5C8]">{product.connectivity}</dd>
                    </div>

                    <div className="py-3.5">
                      <dt className="text-[11.5px] tracking-[0.10em] uppercase text-[#9E968B]">
                        Verified Finishes ({product.availableFinishes.length})
                      </dt>
                      <dd className="mt-2 flex flex-wrap items-center gap-2">
                        {product.availableFinishes.map((fid) => {
                          const sw = FINISH_SWATCHES[fid];
                          return (
                            <span
                              key={fid}
                              className="inline-flex items-center gap-1.5 border border-[#F7F3EB]/10 px-2.5 py-1 text-[12px] text-[#DDD5C8]"
                            >
                              <span
                                className="h-2.5 w-2.5 rounded-full"
                                style={{ backgroundColor: sw.chassisHex }}
                              />
                              {sw.name}
                            </span>
                          );
                        })}
                      </dd>
                    </div>

                    <div className="py-3.5">
                      <dt className="text-[11.5px] tracking-[0.10em] uppercase text-[#9E968B]">
                        System Compatibility
                      </dt>
                      <dd className="mt-1 text-[#DDD5C8]">
                        {product.compatibleIds.length > 0
                          ? product.compatibleIds
                              .map((cid) => PRODUCT_MAP[cid]?.shortTitle)
                              .filter(Boolean)
                              .join(', ')
                          : 'Standalone system'}
                      </dd>
                    </div>
                  </dl>
                </div>

                {/* Actions */}
                <div className="mt-7 flex items-center gap-3 pt-4 border-t border-[#F7F3EB]/10">
                  <button
                    type="button"
                    onClick={() => {
                      onClose();
                      onAddToBag(product.id, product.defaultFinish);
                    }}
                    className="bg-[#F5F1E9] px-5 py-3 text-[13.5px] font-medium text-[#0D0F11] transition-colors hover:bg-white"
                  >
                    Reserve
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      onClose();
                      onNavigateProduct(product.id);
                    }}
                    className="border border-[#F7F3EB]/18 px-5 py-3 text-[13.5px] text-[#F7F3EB] transition-colors hover:border-[#C7BCA9]"
                  >
                    Explore details →
                  </button>
                </div>
              </article>
            );
          })}
        </div>
      </div>
    </div>
  );
}
