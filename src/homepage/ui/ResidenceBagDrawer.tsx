import { useEffect } from 'react';
import { ArrowRight, Minus, Plus, X } from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';
import { FINISH_SWATCHES, PRODUCT_MAP } from '../../catalog/products';
import { BagLineItem } from '../../commerce/useCommerce';
import { formatUsd } from '../../design-system/tokens';
import { ALPHA_MOTION_CURVES } from '../../motion/eases';
import { pauseSmoothScroll, resumeSmoothScroll } from '../../motion/motionEngine';

const MAX_LINE_QUANTITY = 8;

export interface ResidenceBagDrawerProps {
  isOpen: boolean;
  onClose: () => void;
  items: BagLineItem[];
  subtotal: number;
  onUpdateQuantity: (key: string, delta: number) => void;
  onRemoveItem: (key: string) => void;
  onNavigateCart: () => void;
  onNavigateCheckout: () => void;
  onNavigateProduct: (productId: string) => void;
}

export function ResidenceBagDrawer({
  isOpen,
  onClose,
  items,
  subtotal,
  onUpdateQuantity,
  onRemoveItem,
  onNavigateCart,
  onNavigateCheckout,
  onNavigateProduct,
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

  const totalUnits = items.reduce((sum, line) => sum + line.quantity, 0);

  const handleOpenProduct = (productId: string) => {
    onClose();
    onNavigateProduct(productId);
  };

  const handleOpenCart = () => {
    onClose();
    onNavigateCart();
  };

  const handleOpenCheckout = () => {
    onClose();
    onNavigateCheckout();
  };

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
            className="relative z-10 flex h-full w-full max-w-md flex-col border-l border-[#F3F4F6]/12 bg-[#0E1015] p-6 text-[#F3F4F6] md:p-9"
          >
            {/* Drawer Header */}
            <div className="flex shrink-0 items-center justify-between border-b border-[#F3F4F6]/12 pb-5">
              <div>
                <p className="alpha-index-label text-[#F3F4F6]/44">
                  ALPHA Cart · {totalUnits} {totalUnits === 1 ? 'Unit' : 'Units'}
                </p>
                <h2 className="mt-1 font-sans-brand text-[23px] font-semibold tracking-[-0.025em] text-[#F3F4F6]">
                  Selected Instruments
                </h2>
              </div>

              <button
                type="button"
                data-testid="close-bag-btn"
                onClick={onClose}
                aria-label="Close selection"
                className="flex h-8 w-8 items-center justify-center rounded-[2px] border border-[#F3F4F6]/16 text-[#F3F4F6]/68 transition-colors hover:border-[#F3F4F6] hover:text-[#F3F4F6]"
              >
                <X className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>

            {/* Scrollable Items Body */}
            <div className="min-h-0 flex-1 overflow-y-auto pr-1">
              {items.length === 0 ? (
                <div className="mt-12">
                  <p className="text-[19px] font-medium text-[#F3F4F6]">
                    No instruments selected yet.
                  </p>
                  <p className="mt-2.5 text-[14.5px] leading-relaxed text-[#F3F4F6]/55">
                    Explore the Architectural Listening Space, Product Discovery, or ALPHA Studio to
                    configure instruments in 3D space.
                  </p>
                  <button
                    type="button"
                    data-testid="drawer-view-cart-btn"
                    onClick={handleOpenCart}
                    className="alpha-btn-hairline mt-6 w-full py-3 text-[13.5px]"
                  >
                    <span>View Full Cart</span>
                  </button>
                </div>
              ) : (
                <ul className="mt-2 divide-y divide-[#F3F4F6]/10">
                  {items.map((line) => {
                    const product = PRODUCT_MAP[line.productId];
                    if (!product) return null;
                    const swatch = FINISH_SWATCHES[line.finish];
                    const atMax = line.quantity >= MAX_LINE_QUANTITY;

                    return (
                      <li
                        key={line.key}
                        data-testid={`bag-item-${line.productId}`}
                        className="py-5"
                      >
                        <div className="flex items-start gap-3.5">
                          <button
                            type="button"
                            onClick={() => handleOpenProduct(product.id)}
                            aria-label={`Inspect ${product.name}`}
                            className="h-16 w-16 shrink-0 overflow-hidden rounded-[2px] border border-[#F3F4F6]/12 bg-[#151821]"
                          >
                            <img
                              src={product.studioPortraits.primary}
                              alt={product.name}
                              className="h-full w-full object-cover object-center"
                            />
                          </button>

                          <div className="min-w-0 flex-1">
                            <div className="flex items-start justify-between gap-2">
                              <button
                                type="button"
                                onClick={() => handleOpenProduct(product.id)}
                                className="truncate text-left font-sans-brand text-[15px] font-semibold text-[#F3F4F6] transition-colors hover:text-[#26C6DA]"
                              >
                                {product.name}
                              </button>

                              <span className="shrink-0 text-[15px] font-semibold tabular-nums text-[#F3F4F6]">
                                {formatUsd(product.price * line.quantity)}
                              </span>
                            </div>

                            <div className="mt-1.5 flex items-center gap-2">
                              <span
                                className="h-2.5 w-2.5 shrink-0 rounded-full border border-[#F3F4F6]/30"
                                style={{ backgroundColor: swatch?.chassisHex ?? '#4263FF' }}
                                aria-hidden="true"
                              />
                              <span className="font-mono-tech text-[10.5px] uppercase tracking-[0.12em] text-[#F3F4F6]/54">
                                {swatch?.name ?? line.finish}
                              </span>
                              <span className="font-mono-tech text-[10.5px] tabular-nums text-[#F3F4F6]/38">
                                · {formatUsd(product.price)} ea
                              </span>
                            </div>

                            <div className="mt-3.5 flex items-center justify-between text-[12.5px]">
                              <div
                                role="group"
                                aria-label={`Quantity for ${product.name}`}
                                className="flex items-center divide-x divide-[#F3F4F6]/12 rounded-[2px] border border-[#F3F4F6]/16 bg-[#08090C]"
                              >
                                <button
                                  type="button"
                                  onClick={() => onUpdateQuantity(line.key, -1)}
                                  aria-label={`Decrease quantity of ${product.name}`}
                                  className="flex h-7 w-7 items-center justify-center text-[#F3F4F6]/75 transition-colors hover:bg-[#F3F4F6]/10 hover:text-[#F3F4F6]"
                                >
                                  <Minus className="h-3 w-3" aria-hidden="true" />
                                </button>
                                <span className="font-mono-tech w-8 text-center text-[12px] tabular-nums text-[#F3F4F6]">
                                  {line.quantity}
                                </span>
                                <button
                                  type="button"
                                  onClick={() => onUpdateQuantity(line.key, 1)}
                                  disabled={atMax}
                                  aria-label={`Increase quantity of ${product.name}`}
                                  className="flex h-7 w-7 items-center justify-center text-[#F3F4F6]/75 transition-colors hover:bg-[#F3F4F6]/10 hover:text-[#F3F4F6] disabled:cursor-not-allowed disabled:opacity-35"
                                >
                                  <Plus className="h-3 w-3" aria-hidden="true" />
                                </button>
                              </div>

                              <button
                                type="button"
                                onClick={() => onRemoveItem(line.key)}
                                className="font-mono-tech text-[10.5px] uppercase tracking-[0.14em] text-[#F3F4F6]/48 transition-colors hover:text-[#F3F4F6]"
                              >
                                Remove
                              </button>
                            </div>
                          </div>
                        </div>
                      </li>
                    );
                  })}
                </ul>
              )}
            </div>

            {/* Bottom Summary & Actions */}
            {items.length > 0 && (
              <div className="shrink-0 border-t border-[#F3F4F6]/12 pt-5">
                <div className="flex items-baseline justify-between">
                  <span className="alpha-index-label text-[#F3F4F6]/48">Subtotal</span>
                  <span
                    data-testid="bag-subtotal"
                    className="text-[25px] font-semibold tracking-[-0.025em] tabular-nums text-[#F3F4F6]"
                  >
                    {formatUsd(subtotal)}
                  </span>
                </div>

                <p className="mt-1.5 font-mono-tech text-[10px] uppercase tracking-[0.12em] text-[#F3F4F6]/44">
                  Shipping &amp; taxes calculated when payment gateway is connected
                </p>

                <div className="mt-5 space-y-2.5">
                  <button
                    type="button"
                    data-testid="drawer-checkout-btn"
                    onClick={handleOpenCheckout}
                    className="alpha-btn-monolith w-full py-3.5 text-[14px]"
                  >
                    <span className="alpha-btn-roll">
                      <span>Proceed to Checkout</span>
                      <span>Proceed to Checkout</span>
                    </span>
                    <ArrowRight className="h-4 w-4" aria-hidden="true" />
                  </button>

                  <button
                    type="button"
                    data-testid="drawer-view-cart-btn"
                    onClick={handleOpenCart}
                    className="alpha-btn-hairline w-full py-3 text-[13.5px]"
                  >
                    <span>View Full Cart</span>
                  </button>
                </div>
              </div>
            )}
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
