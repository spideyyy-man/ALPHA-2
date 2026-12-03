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
      className="fixed inset-0 z-50 flex flex-col overflow-y-auto bg-[#0C1024]/96 backdrop-blur-md"
    >
      <div className="sticky top-0 z-20 border-b border-[#E8ECF5]/10 bg-[#0C1024]/94 px-6 py-5 backdrop-blur-md md:px-14">
        <div className="mx-auto flex max-w-[1540px] items-center justify-between gap-4">
          <div>
            <p className="text-[11.5px] tracking-[0.20em] uppercase text-[#50D9E8]">
              Verified Specification Study · {products.length}{' '}
              {products.length === 1 ? 'Instrument' : 'Instruments'}
            </p>
            <h2 className="font-editorial mt-1 text-[28px] leading-tight text-[#E8ECF5] md:text-[36px]">
              Side-by-side acoustic &amp; physical comparison.
            </h2>
          </div>

          <div className="flex items-center gap-6">
            <button
              type="button"
              onClick={onClearAll}
              className="text-[13.5px] text-[#8E9DC4] transition-colors hover:text-[#E8ECF5]"
            >
              Clear all
            </button>
            <button
              type="button"
              data-testid="close-comparison-btn"
              onClick={onClose}
              aria-label="Close comparison"
              className="flex items-center gap-2 border border-[#E8ECF5]/18 px-4 py-2 text-[13.5px] text-[#E8ECF5] transition-colors hover:border-[#50D9E8]"
            >
              <span>Close</span>
              <X className="h-4 w-4 stroke-[1.5]" />
            </button>
          </div>
        </div>
      </div>

      <div className="mx-auto w-full max-w-[1540px] flex-1 px-6 py-10 md:px-14 md:py-14">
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
            const normW = Math.max(16, Math.round((wMm / 1120) * 148));
            const normH = Math.max(10, Math.round((hMm / 740) * 96));

            return (
              <article
                key={product.id}
                data-testid={`compare-col-${product.id}`}
                className="flex flex-col justify-between border border-[#E8ECF5]/10 bg-[#141B38] p-6 md:p-8"
              >
                <div>
                  <div className="flex items-center justify-between text-[12px] text-[#8E9DC4]">
                    <span>{product.categoryLabel}</span>
                    <button
                      type="button"
                      onClick={() => onRemoveProduct(product.id)}
                      className="underline-offset-4 hover:text-[#E8ECF5] hover:underline"
                    >
                      Remove
                    </button>
                  </div>

                  <div className="mt-4 aspect-[16/11] w-full overflow-hidden bg-[#10152B]">
                    <img
                      src={product.studioPortraits.primary}
                      alt={product.name}
                      className="h-full w-full object-cover"
                    />
                  </div>

                  <div className="mt-6 flex items-baseline justify-between gap-4 border-b border-[#E8ECF5]/10 pb-5">
                    <div>
                      <p className="font-mono-tech text-[11px] text-[#50D9E8]">{product.sku}</p>
                      <h3 className="mt-1 text-[22px] font-medium tracking-[-0.015em] text-[#E8ECF5]">
                        {product.name}
                      </h3>
                    </div>
                    <span className="text-[24px] font-medium tabular-nums text-[#E8ECF5]">
                      {formatUsd(product.price)}
                    </span>
                  </div>

                  <div className="border-b border-[#E8ECF5]/10 py-5">
                    <p className="text-[11.5px] tracking-[0.12em] uppercase text-[#8E9DC4]">
                      Relative Physical Envelope
                    </p>
                    <div className="mt-3 flex h-[106px] items-end justify-start border-b border-dashed border-[#50D9E8]/35 pb-2">
                      <div
                        aria-hidden="true"
                        style={{ width: `${normW}px`, height: `${normH}px` }}
                        className="border border-[#50D9E8]/75 bg-[#405CFF]/20 transition-all"
                      />
                    </div>
                    <p className="font-mono-tech mt-2.5 text-[12.5px] text-[#C8D3EC]">
                      {product.dimensions} · {product.weight} (D: {dMm} mm)
                    </p>
                  </div>

                  <dl className="divide-y divide-[#E8ECF5]/8 text-[14px]">
                    <div className="py-3.5">
                      <dt className="text-[11.5px] tracking-[0.10em] uppercase text-[#8E9DC4]">
                        {product.isAccessory ? 'Power Delivery' : 'Amplification'}
                      </dt>
                      <dd className="mt-1 font-medium text-[#E8ECF5]">{product.powerOutput}</dd>
                    </div>

                    <div className="py-3.5">
                      <dt className="text-[11.5px] tracking-[0.10em] uppercase text-[#8E9DC4]">
                        Frequency Response
                      </dt>
                      <dd className="mt-1 text-[#C8D3EC]">
                        {product.isAccessory ? (
                          <span className="italic text-[#8E9DC4]">
                            — Non-transducer isolation &amp; charging plinth
                          </span>
                        ) : (
                          product.frequencyResponse
                        )}
                      </dd>
                    </div>

                    <div className="py-3.5">
                      <dt className="text-[11.5px] tracking-[0.10em] uppercase text-[#8E9DC4]">
                        Power &amp; Autonomy
                      </dt>
                      <dd className="mt-1 text-[#C8D3EC]">{product.powerSource}</dd>
                    </div>

                    <div className="py-3.5">
                      <dt className="text-[11.5px] tracking-[0.10em] uppercase text-[#8E9DC4]">
                        Environmental Rating
                      </dt>
                      <dd className="mt-1 text-[#C8D3EC]">{product.environmentalRating}</dd>
                    </div>

                    <div className="py-3.5">
                      <dt className="text-[11.5px] tracking-[0.10em] uppercase text-[#8E9DC4]">
                        Connectivity
                      </dt>
                      <dd className="mt-1 leading-relaxed text-[#C8D3EC]">{product.connectivity}</dd>
                    </div>

                    <div className="py-3.5">
                      <dt className="text-[11.5px] tracking-[0.10em] uppercase text-[#8E9DC4]">
                        Verified Finishes ({product.availableFinishes.length})
                      </dt>
                      <dd className="mt-2 flex flex-wrap items-center gap-2">
                        {product.availableFinishes.map((fid) => {
                          const sw = FINISH_SWATCHES[fid];
                          return (
                            <span
                              key={fid}
                              className="inline-flex items-center gap-1.5 border border-[#E8ECF5]/12 px-2.5 py-1 text-[12px] text-[#C8D3EC]"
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
                      <dt className="text-[11.5px] tracking-[0.10em] uppercase text-[#8E9DC4]">
                        System Compatibility
                      </dt>
                      <dd className="mt-1 text-[#C8D3EC]">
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

                <div className="mt-7 flex items-center gap-3 border-t border-[#E8ECF5]/10 pt-4">
                  <button
                    type="button"
                    onClick={() => {
                      onClose();
                      onAddToBag(product.id, product.defaultFinish);
                    }}
                    className="bg-[#405CFF] px-5 py-3 text-[13.5px] font-medium text-[#E8ECF5] transition-colors hover:bg-[#526CFF]"
                  >
                    Reserve
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      onClose();
                      onNavigateProduct(product.id);
                    }}
                    className="border border-[#E8ECF5]/18 px-5 py-3 text-[13.5px] text-[#E8ECF5] transition-colors hover:border-[#50D9E8]"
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
