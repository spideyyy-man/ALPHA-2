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
      className="fixed inset-0 z-50 flex flex-col overflow-y-auto bg-[#111827]/96 backdrop-blur-md"
    >
      <div className="sticky top-0 z-20 border-b border-[#30394B] bg-[#111827]/94 px-6 py-5 backdrop-blur-md md:px-14">
        <div className="mx-auto flex max-w-[1560px] items-center justify-between gap-4">
          <div>
            <p className="font-mono-tech text-[12px] text-[#26C6DA]">
              Verified Engineering Matrix · {products.length}{' '}
              {products.length === 1 ? 'Instrument' : 'Instruments'}
            </p>
            <h2 className="alpha-product-title mt-1 text-[26px] text-[#E9EDF5] md:text-[34px]">
              Side-by-side acoustic &amp; physical comparison
            </h2>
          </div>

          <div className="flex items-center gap-5">
            <button
              type="button"
              onClick={onClearAll}
              className="text-[14px] font-medium text-[#AEB8CA] transition-colors hover:text-[#E9EDF5]"
            >
              Clear all
            </button>
            <button
              type="button"
              data-testid="close-comparison-btn"
              onClick={onClose}
              aria-label="Close comparison"
              className="inline-flex items-center gap-2 rounded-xl border border-[#30394B] bg-[#182236] px-4 py-2 text-[14px] font-medium text-[#E9EDF5] transition-colors hover:border-[#26C6DA]"
            >
              <span>Close</span>
              <X className="h-4 w-4" />
            </button>
          </div>
        </div>
      </div>

      <div className="mx-auto w-full max-w-[1560px] flex-1 px-6 py-10 md:px-14 md:py-12">
        <div
          className={`grid gap-7 ${
            products.length === 1
              ? 'max-w-xl grid-cols-1'
              : products.length === 2
                ? 'grid-cols-1 md:grid-cols-2'
                : 'grid-cols-1 lg:grid-cols-3'
          }`}
        >
          {products.map((product) => {
            const [wMm, hMm, dMm] = product.dimensionsMm;
            const normW = Math.max(18, Math.round((wMm / 1140) * 154));
            const normH = Math.max(12, Math.round((hMm / 740) * 98));

            return (
              <article
                key={product.id}
                data-testid={`compare-col-${product.id}`}
                className="flex flex-col justify-between rounded-2xl border border-[#30394B] bg-[#161F31] p-6 md:p-7"
              >
                <div>
                  <div className="flex items-center justify-between text-[13px] text-[#AEB8CA]">
                    <span className="font-medium text-[#26C6DA]">{product.categoryLabel}</span>
                    <button
                      type="button"
                      onClick={() => onRemoveProduct(product.id)}
                      className="text-[#AEB8CA] transition-colors hover:text-[#E9EDF5]"
                    >
                      Remove
                    </button>
                  </div>

                  <div className="mt-4 aspect-[16/11] w-full overflow-hidden rounded-xl border border-[#30394B] bg-[#111827]">
                    <img
                      src={product.studioPortraits.primary}
                      alt={product.name}
                      className="h-full w-full object-cover"
                    />
                  </div>

                  <div className="mt-5 flex items-baseline justify-between gap-4 border-b border-[#30394B] pb-4">
                    <div>
                      <p className="font-mono-tech text-[11.5px] text-[#AEB8CA]">
                        {product.sku}
                      </p>
                      <h3 className="mt-0.5 text-[22px] font-semibold tracking-[-0.02em] text-[#E9EDF5]">
                        {product.name}
                      </h3>
                    </div>
                    <span className="text-[24px] font-semibold tabular-nums text-[#E9EDF5]">
                      {formatUsd(product.price)}
                    </span>
                  </div>

                  <div className="border-b border-[#30394B] py-4">
                    <p className="text-[12.5px] font-medium text-[#AEB8CA]">
                      Relative Physical Footprint
                    </p>
                    <div className="mt-3 flex h-[106px] items-end justify-start border-b border-dashed border-[#30394B] pb-2">
                      <div
                        aria-hidden="true"
                        style={{ width: `${normW}px`, height: `${normH}px` }}
                        className="rounded-sm border border-[#26C6DA]/80 bg-[#4263FF]/22 transition-all"
                      />
                    </div>
                    <p className="font-mono-tech mt-2 text-[12.5px] text-[#DCE3F0]">
                      {product.dimensions} · {product.weight} (D: {dMm} mm)
                    </p>
                  </div>

                  <dl className="divide-y divide-[#30394B]/70 text-[14px]">
                    <div className="py-3">
                      <dt className="text-[12px] font-medium text-[#AEB8CA]">
                        {product.isAccessory ? 'Power Delivery' : 'Amplification'}
                      </dt>
                      <dd className="mt-0.5 font-mono-tech text-[13.5px] text-[#E9EDF5]">
                        {product.powerOutput}
                      </dd>
                    </div>

                    <div className="py-3">
                      <dt className="text-[12px] font-medium text-[#AEB8CA]">
                        Frequency Response
                      </dt>
                      <dd className="mt-0.5 font-mono-tech text-[13.5px] text-[#DCE3F0]">
                        {product.isAccessory
                          ? 'Non-transducer isolation & charging plinth'
                          : product.frequencyResponse}
                      </dd>
                    </div>

                    <div className="py-3">
                      <dt className="text-[12px] font-medium text-[#AEB8CA]">
                        Power &amp; Autonomy
                      </dt>
                      <dd className="mt-0.5 font-mono-tech text-[13.5px] text-[#DCE3F0]">
                        {product.powerSource}
                      </dd>
                    </div>

                    <div className="py-3">
                      <dt className="text-[12px] font-medium text-[#AEB8CA]">
                        Environmental Rating
                      </dt>
                      <dd className="mt-0.5 font-mono-tech text-[13.5px] text-[#DCE3F0]">
                        {product.environmentalRating}
                      </dd>
                    </div>

                    <div className="py-3">
                      <dt className="text-[12px] font-medium text-[#AEB8CA]">Connectivity</dt>
                      <dd className="mt-0.5 text-[13.5px] leading-relaxed text-[#DCE3F0]">
                        {product.connectivity}
                      </dd>
                    </div>

                    <div className="py-3">
                      <dt className="text-[12px] font-medium text-[#AEB8CA]">
                        Verified Finishes ({product.availableFinishes.length})
                      </dt>
                      <dd className="mt-2 flex flex-wrap items-center gap-2">
                        {product.availableFinishes.map((fid) => {
                          const sw = FINISH_SWATCHES[fid];
                          return (
                            <span
                              key={fid}
                              className="inline-flex items-center gap-1.5 rounded-md border border-[#30394B] bg-[#111827] px-2.5 py-1 text-[12px] text-[#E9EDF5]"
                            >
                              <span
                                className="h-2.5 w-2.5 rounded-full border border-white/20"
                                style={{ backgroundColor: sw.chassisHex }}
                              />
                              {sw.name}
                            </span>
                          );
                        })}
                      </dd>
                    </div>

                    <div className="py-3">
                      <dt className="text-[12px] font-medium text-[#AEB8CA]">
                        System Compatibility
                      </dt>
                      <dd className="mt-0.5 text-[13.5px] text-[#DCE3F0]">
                        {product.compatibleIds.length > 0
                          ? product.compatibleIds
                              .map((cid) => PRODUCT_MAP[cid]?.shortTitle)
                              .filter(Boolean)
                              .join(', ')
                          : 'Standalone calibrated system'}
                      </dd>
                    </div>
                  </dl>
                </div>

                <div className="mt-6 flex items-center gap-3 border-t border-[#30394B] pt-4">
                  <button
                    type="button"
                    onClick={() => {
                      onClose();
                      onAddToBag(product.id, product.defaultFinish);
                    }}
                    className="rounded-xl bg-[#4263FF] px-5 py-2.5 text-[13.5px] font-semibold text-white transition-colors hover:bg-[#5472FF]"
                  >
                    Reserve
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      onClose();
                      onNavigateProduct(product.id);
                    }}
                    className="rounded-xl border border-[#30394B] bg-[#111827] px-5 py-2.5 text-[13.5px] font-medium text-[#E9EDF5] transition-colors hover:border-[#26C6DA]"
                  >
                    Full Exhibition →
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
