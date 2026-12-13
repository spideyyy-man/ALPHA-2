import { useEffect } from 'react';
import { X, Plus, Minus } from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';
import { FINISH_SWATCHES, PRODUCT_MAP } from '../../catalog/products';
import { BagLineItem, DemoOrderReceipt } from '../../commerce/useCommerce';
import { ALPHA_MOTION_CURVES } from '../../motion/eases';
import { pauseSmoothScroll, resumeSmoothScroll } from '../../motion/motionEngine';

interface ResidenceBagDrawerProps {
  isOpen: boolean;
  onClose: () => void;
  items: BagLineItem[];
  subtotal: number;
  receipt: DemoOrderReceipt | null;
  onClearReceipt: () => void;
  onUpdateQuantity: (key: string, delta: number) => void;
  onRemoveItem: (key: string) => void;
  onSubmitDemoOrder: () => void;
}

export function ResidenceBagDrawer({
  isOpen,
  onClose,
  items,
  subtotal,
  receipt,
  onClearReceipt,
  onUpdateQuantity,
  onRemoveItem,
  onSubmitDemoOrder,
}: ResidenceBagDrawerProps) {
  useEffect(() => {
    if (!isOpen) return;
    pauseSmoothScroll();
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => {
      window.removeEventListener('keydown', onKey);
      resumeSmoothScroll();
    };
  }, [isOpen, onClose]);

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          data-testid="residence-bag-drawer"
          role="dialog"
          aria-modal="true"
          aria-label="Selected Instruments"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.24, ease: ALPHA_MOTION_CURVES.editorial }}
          className="fixed inset-0 z-50 flex justify-end"
        >
          <div
            onClick={onClose}
            className="absolute inset-0 bg-[#050608]/84 backdrop-blur-md"
          />

          <motion.div
            initial={{ x: '100%' }}
            animate={{ x: 0 }}
            exit={{ x: '100%' }}
            transition={{ duration: 0.36, ease: ALPHA_MOTION_CURVES.editorial }}
            className="relative z-10 flex h-full w-full max-w-md flex-col justify-between border-l border-[#F3F4F6]/12 bg-[#0E1015] p-8 text-[#F3F4F6] md:p-10"
          >
            <div>
              <div className="flex items-center justify-between border-b border-[#F3F4F6]/12 pb-5">
                <div>
                  <p className="alpha-index-label text-[#F3F4F6]/44">ALPHA Commission</p>
                  <h2 className="mt-1 font-sans-brand text-[24px] font-semibold tracking-[-0.025em] text-[#F3F4F6]">
                    Selected Instruments
                  </h2>
                </div>

                <button
                  type="button"
                  data-testid="close-bag-btn"
                  onClick={onClose}
                  aria-label="Close selection"
                  className="flex h-8 w-8 items-center justify-center rounded-[2px] border border-[#F3F4F6]/16 text-[#F3F4F6]/68 hover:border-[#F3F4F6] hover:text-[#F3F4F6]"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>

              {receipt ? (
                <div
                  data-testid="order-receipt"
                  className="mt-8 border border-[#F3F4F6]/14 bg-[#151821] p-6"
                >
                  <p className="font-mono-tech text-[11px] uppercase tracking-[0.16em] text-[#C9EF69]">
                    RESERVATION CONFIRMED · {receipt.orderCode}
                  </p>
                  <h3 className="font-editorial mt-3 text-[28px] leading-[1.08] text-[#F3F4F6]">
                    Thank you for commissioning ALPHA.
                  </h3>
                  <p className="mt-3 text-[14.5px] leading-relaxed text-[#F3F4F6]/62">
                    Your spatial system reservation ({receipt.itemCount}{' '}
                    {receipt.itemCount === 1 ? 'instrument' : 'instruments'} · $
                    {receipt.subtotal.toLocaleString()}) was recorded at {receipt.createdAt}.
                  </p>
                  <button
                    type="button"
                    onClick={() => {
                      onClearReceipt();
                      onClose();
                    }}
                    className="alpha-btn-monolith mt-6 px-6 py-2.5 text-[13.5px]"
                  >
                    Continue Exploring
                  </button>
                </div>
              ) : items.length === 0 ? (
                <div className="mt-14">
                  <p className="text-[19px] font-medium text-[#F3F4F6]">
                    No instruments selected yet.
                  </p>
                  <p className="mt-2.5 text-[14.5px] leading-relaxed text-[#F3F4F6]/55">
                    Explore the Architectural Listening Space or the Circular Spatial Gallery to
                    inspect each instrument in 3D space.
                  </p>
                </div>
              ) : (
                <ul className="mt-6 max-h-[58vh] divide-y divide-[#F3F4F6]/10 overflow-y-auto pr-1">
                  {items.map((line) => {
                    const product = PRODUCT_MAP[line.productId];
                    if (!product) return null;
                    const swatch = FINISH_SWATCHES[line.finish];
                    return (
                      <li
                        key={line.key}
                        data-testid={`bag-item-${line.productId}`}
                        className="py-5"
                      >
                        <div className="flex items-start justify-between gap-3">
                          <div>
                            <p className="text-[15.5px] font-semibold text-[#F3F4F6]">
                              {product.name}
                            </p>
                            <p className="mt-1 font-mono-tech text-[11px] uppercase tracking-[0.12em] text-[#F3F4F6]/48">
                              {swatch?.name ?? line.finish}
                            </p>
                          </div>

                          <span className="text-[15.5px] font-semibold tabular-nums text-[#F3F4F6]">
                            ${(product.price * line.quantity).toLocaleString()}
                          </span>
                        </div>

                        <div className="mt-3.5 flex items-center justify-between text-[12.5px]">
                          <div className="flex items-center divide-x divide-[#F3F4F6]/12 border border-[#F3F4F6]/16 rounded-[2px]">
                            <button
                              type="button"
                              onClick={() => onUpdateQuantity(line.key, -1)}
                              aria-label="Decrease quantity"
                              className="flex h-7 w-7 items-center justify-center text-[#F3F4F6]/75 hover:bg-[#F3F4F6]/10 hover:text-[#F3F4F6]"
                            >
                              <Minus className="h-3 w-3" />
                            </button>
                            <span className="font-mono-tech w-8 text-center text-[12px] text-[#F3F4F6]">
                              {line.quantity}
                            </span>
                            <button
                              type="button"
                              onClick={() => onUpdateQuantity(line.key, 1)}
                              aria-label="Increase quantity"
                              className="flex h-7 w-7 items-center justify-center text-[#F3F4F6]/75 hover:bg-[#F3F4F6]/10 hover:text-[#F3F4F6]"
                            >
                              <Plus className="h-3 w-3" />
                            </button>
                          </div>

                          <button
                            type="button"
                            onClick={() => onRemoveItem(line.key)}
                            className="font-mono-tech text-[10.5px] uppercase tracking-[0.14em] text-[#F3F4F6]/48 hover:text-[#F3F4F6]"
                          >
                            Remove
                          </button>
                        </div>
                      </li>
                    );
                  })}
                </ul>
              )}
            </div>

            {items.length > 0 && !receipt && (
              <div className="border-t border-[#F3F4F6]/12 pt-5">
                <div className="flex items-baseline justify-between">
                  <span className="alpha-index-label text-[#F3F4F6]/48">Total</span>
                  <span
                    data-testid="bag-subtotal"
                    className="text-[26px] font-semibold tracking-[-0.025em] tabular-nums text-[#F3F4F6]"
                  >
                    ${subtotal.toLocaleString()}
                  </span>
                </div>

                <button
                  type="button"
                  data-testid="checkout-submit-btn"
                  onClick={onSubmitDemoOrder}
                  className="alpha-btn-monolith mt-5 w-full py-3.5 text-[14px]"
                >
                  Confirm Reservation
                </button>
              </div>
            )}
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
