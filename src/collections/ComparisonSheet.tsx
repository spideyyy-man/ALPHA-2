import { useEffect } from 'react';
import { X, ArrowUpRight } from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';
import {
  CatalogProduct,
  FINISH_SWATCHES,
  FinishId,
  PRODUCT_MAP,
} from '../catalog/products';
import { formatUsd } from '../design-system/tokens';
import { ALPHA_MOTION_CURVES } from '../motion/eases';
import { pauseSmoothScroll, resumeSmoothScroll } from '../motion/motionEngine';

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
  useEffect(() => {
    if (!isOpen || products.length === 0) return;
    pauseSmoothScroll();
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => {
      window.removeEventListener('keydown', onKey);
      resumeSmoothScroll();
    };
  }, [isOpen, products.length, onClose]);

  return (
    <AnimatePresence>
      {isOpen && products.length > 0 && (
        <motion.div
          data-testid="comparison-sheet"
          role="dialog"
          aria-modal="true"
          aria-label="Compare ALPHA Instruments"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.28, ease: ALPHA_MOTION_CURVES.editorial }}
          className="fixed inset-0 z-50 flex flex-col overflow-y-auto bg-[#08090C]/98 text-[#F3F4F6] backdrop-blur-xl"
        >
          <div className="sticky top-0 z-20 border-b border-[#F3F4F6]/12 bg-[#08090C]/95 px-6 py-5 backdrop-blur-md md:px-14">
            <div className="mx-auto flex max-w-[1560px] items-center justify-between gap-4">
              <div>
                <p className="alpha-index-label text-[#F3F4F6]/48">
                  Verified Engineering Matrix · 0{products.length}{' '}
                  {products.length === 1 ? 'Instrument' : 'Instruments'}
                </p>
                <h2 className="font-editorial mt-1.5 text-[28px] leading-none tracking-[-0.02em] text-[#F3F4F6] md:text-[38px]">
                  Side-by-side acoustic &amp; <span className="italic">physical comparison.</span>
                </h2>
              </div>

              <div className="flex items-center gap-5">
                <button
                  type="button"
                  onClick={onClearAll}
                  className="font-mono-tech text-[11px] uppercase tracking-[0.16em] text-[#F3F4F6]/52 transition-colors hover:text-[#F3F4F6]"
                >
                  Clear All
                </button>
                <button
                  type="button"
                  data-testid="close-comparison-btn"
                  onClick={onClose}
                  aria-label="Close comparison"
                  className="alpha-btn-hairline px-4 py-2 font-mono-tech text-[11px] uppercase tracking-[0.14em]"
                >
                  <span>Close</span>
                  <X className="h-3.5 w-3.5" />
                </button>
              </div>
            </div>
          </div>

          <div className="mx-auto w-full max-w-[1560px] flex-1 px-6 py-10 md:px-14 md:py-12">
            <div
              className={`grid gap-px border border-[#F3F4F6]/12 bg-[#F3F4F6]/12 ${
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
                    className="flex flex-col justify-between bg-[#0E1015] p-6 md:p-8"
                  >
                    <div>
                      <div className="flex items-center justify-between font-mono-tech text-[11px] uppercase tracking-[0.14em]">
                        <span className="text-[#F3F4F6]/52">{product.categoryLabel}</span>
                        <button
                          type="button"
                          onClick={() => onRemoveProduct(product.id)}
                          className="text-[#F3F4F6]/44 transition-colors hover:text-[#F3F4F6]"
                        >
                          Remove
                        </button>
                      </div>

                      <div className="mt-4 aspect-[16/11] w-full overflow-hidden border border-[#F3F4F6]/10 bg-[#08090C]">
                        <img
                          src={product.studioPortraits.primary}
                          alt={product.name}
                          className="h-full w-full object-contain p-3"
                        />
                      </div>

                      <div className="mt-5 flex items-baseline justify-between gap-4 border-b border-[#F3F4F6]/12 pb-4">
                        <div>
                          <p className="font-mono-tech text-[10.5px] tracking-[0.14em] text-[#F3F4F6]/42">
                            {product.sku}
                          </p>
                          <h3 className="mt-0.5 text-[22px] font-semibold tracking-[-0.025em] text-[#F3F4F6]">
                            {product.name}
                          </h3>
                        </div>
                        <span className="text-[24px] font-semibold tabular-nums text-[#F3F4F6]">
                          {formatUsd(product.price)}
                        </span>
                      </div>

                      <div className="border-b border-[#F3F4F6]/12 py-4">
                        <p className="alpha-index-label text-[#F3F4F6]/44">
                          Relative Physical Footprint
                        </p>
                        <div className="mt-3 flex h-[106px] items-end justify-start border-b border-dashed border-[#F3F4F6]/16 pb-2">
                          <div
                            aria-hidden="true"
                            style={{ width: `${normW}px`, height: `${normH}px` }}
                            className="border border-[#F3F4F6]/55 bg-[#F3F4F6]/8 transition-all"
                          />
                        </div>
                        <p className="font-mono-tech mt-2.5 text-[12px] text-[#F3F4F6]/72">
                          {product.dimensions} · {product.weight} (D: {dMm} mm)
                        </p>
                      </div>

                      <dl className="divide-y divide-[#F3F4F6]/10 text-[14px]">
                        <div className="py-3">
                          <dt className="alpha-index-label text-[#F3F4F6]/42">
                            {product.isAccessory ? 'Power Delivery' : 'Amplification'}
                          </dt>
                          <dd className="mt-1 font-mono-tech text-[13px] text-[#F3F4F6]">
                            {product.powerOutput}
                          </dd>
                        </div>

                        <div className="py-3">
                          <dt className="alpha-index-label text-[#F3F4F6]/42">
                            Frequency Response
                          </dt>
                          <dd className="mt-1 font-mono-tech text-[13px] text-[#F3F4F6]/78">
                            {product.isAccessory
                              ? 'Non-transducer isolation & charging plinth'
                              : product.frequencyResponse}
                          </dd>
                        </div>

                        <div className="py-3">
                          <dt className="alpha-index-label text-[#F3F4F6]/42">
                            Power &amp; Autonomy
                          </dt>
                          <dd className="mt-1 font-mono-tech text-[13px] text-[#F3F4F6]/78">
                            {product.powerSource}
                          </dd>
                        </div>

                        <div className="py-3">
                          <dt className="alpha-index-label text-[#F3F4F6]/42">
                            Environmental Rating
                          </dt>
                          <dd className="mt-1 font-mono-tech text-[13px] text-[#F3F4F6]/78">
                            {product.environmentalRating}
                          </dd>
                        </div>

                        <div className="py-3">
                          <dt className="alpha-index-label text-[#F3F4F6]/42">Connectivity</dt>
                          <dd className="mt-1 text-[13.5px] leading-relaxed text-[#F3F4F6]/75">
                            {product.connectivity}
                          </dd>
                        </div>

                        <div className="py-3">
                          <dt className="alpha-index-label text-[#F3F4F6]/42">
                            Verified Finishes ({product.availableFinishes.length})
                          </dt>
                          <dd className="mt-2 flex flex-wrap items-center gap-2">
                            {product.availableFinishes.map((fid) => {
                              const sw = FINISH_SWATCHES[fid];
                              return (
                                <span
                                  key={fid}
                                  className="inline-flex items-center gap-1.5 border border-[#F3F4F6]/14 bg-[#08090C] px-2.5 py-1 text-[11.5px] text-[#F3F4F6]/85"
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
                          <dt className="alpha-index-label text-[#F3F4F6]/42">
                            System Compatibility
                          </dt>
                          <dd className="mt-1 text-[13.5px] text-[#F3F4F6]/75">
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

                    <div className="mt-6 flex items-center gap-3 border-t border-[#F3F4F6]/12 pt-5">
                      <button
                        type="button"
                        onClick={() => {
                          onClose();
                          onAddToBag(product.id, product.defaultFinish);
                        }}
                        className="alpha-btn-monolith px-5 py-2.5 text-[13.5px]"
                      >
                        Reserve
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          onClose();
                          onNavigateProduct(product.id);
                        }}
                        className="alpha-btn-hairline px-4 py-2.5 text-[13px]"
                      >
                        <span>Full Monograph</span>
                        <ArrowUpRight className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  </article>
                );
              })}
            </div>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
