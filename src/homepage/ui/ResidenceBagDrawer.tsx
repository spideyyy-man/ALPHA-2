import { useEffect } from 'react';
import { X, Plus, Minus, Trash2, CheckCircle2, ShoppingBag } from 'lucide-react';
import { FINISH_SWATCHES, PRODUCT_MAP } from '../../catalog/products';
import { BagLineItem, DemoOrderReceipt } from '../../commerce/useCommerce';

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
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  return (
    <div
      data-testid="residence-bag-drawer"
      role="dialog"
      aria-modal="true"
      aria-label="Residence Acquisition Bag"
      className="fixed inset-0 z-50 flex justify-end"
    >
      {/* Backdrop */}
      <div
        onClick={onClose}
        className="absolute inset-0 bg-black/65 backdrop-blur-xs"
      />

      {/* Drawer Sheet */}
      <div className="alpha-folio-panel relative z-10 flex h-full w-full max-w-md flex-col justify-between p-6 md:p-8">
        <div>
          <div className="flex items-center justify-between border-b border-white/10 pb-4">
            <div className="flex items-center gap-2.5">
              <ShoppingBag className="h-4 w-4 text-[#e4c391]" />
              <h2 className="font-display text-base font-semibold tracking-[0.08em] uppercase text-[#f2ede4]">
                Residence Bag
              </h2>
            </div>

            <button
              type="button"
              data-testid="close-bag-btn"
              onClick={onClose}
              aria-label="Close Residence Bag"
              className="rounded-full border border-white/12 p-2 text-[#b4aba0] hover:border-white/30 hover:text-[#f2ede4]"
            >
              <X className="h-4 w-4" />
            </button>
          </div>

          {receipt ? (
            <div
              data-testid="order-receipt"
              className="mt-8 rounded-2xl border border-[#e4c391]/35 bg-[#e4c391]/10 p-6 text-center"
            >
              <CheckCircle2 className="mx-auto h-9 w-9 text-[#e4c391]" />
              <p className="font-telemetry mt-3 text-[10px] tracking-[0.22em] uppercase text-[#e4c391]">
                RESERVATION CONFIRMED · {receipt.orderCode}
              </p>
              <h3 className="font-editorial mt-2 text-2xl text-[#f2ede4]">
                Thank you for commissioning ALPHA.
              </h3>
              <p className="mt-2 text-xs leading-relaxed text-[#cfc7ba]">
                Your demonstration residence allocation ({receipt.itemCount}{' '}
                {receipt.itemCount === 1 ? 'instrument' : 'instruments'} · $
                {receipt.subtotal.toLocaleString()}) has been logged at {receipt.createdAt}.
              </p>
              <button
                type="button"
                onClick={() => {
                  onClearReceipt();
                  onClose();
                }}
                className="mt-5 rounded-full bg-[#f2ede4] px-5 py-2.5 text-[11px] font-semibold tracking-[0.12em] uppercase text-[#11100f]"
              >
                Return to Residence
              </button>
            </div>
          ) : items.length === 0 ? (
            <div className="mt-16 text-center">
              <p className="font-editorial text-2xl italic text-[#cfc7ba]">
                Your Residence Bag is currently empty.
              </p>
              <p className="mt-2 text-xs text-[#948b7f]">
                Scroll through the listening room to inspect each ALPHA instrument and select a
                machined finish.
              </p>
            </div>
          ) : (
            <ul className="mt-5 max-h-[58vh] space-y-3 overflow-y-auto pr-1">
              {items.map((line) => {
                const product = PRODUCT_MAP[line.productId];
                if (!product) return null;
                const swatch = FINISH_SWATCHES[line.finish];
                return (
                  <li
                    key={line.key}
                    data-testid={`bag-item-${line.productId}`}
                    className="rounded-2xl border border-white/10 bg-white/[0.03] p-4"
                  >
                    <div className="flex items-start justify-between gap-3">
                      <div>
                        <p className="font-display text-sm font-semibold text-[#f2ede4]">
                          {product.name}
                        </p>
                        <div className="mt-1 flex items-center gap-2 text-xs text-[#b4aba0]">
                          <span
                            className="inline-block h-3 w-3 rounded-full border border-white/25"
                            style={{ backgroundColor: swatch?.chassisHex }}
                          />
                          <span>{swatch?.name ?? line.finish}</span>
                        </div>
                      </div>

                      <span className="font-telemetry text-sm font-medium text-[#f2ede4]">
                        ${(product.price * line.quantity).toLocaleString()}
                      </span>
                    </div>

                    <div className="mt-3 flex items-center justify-between border-t border-white/8 pt-2.5">
                      <div className="flex items-center gap-2">
                        <button
                          type="button"
                          onClick={() => onUpdateQuantity(line.key, -1)}
                          aria-label="Decrease quantity"
                          className="rounded-full border border-white/15 p-1 text-[#cfc7ba] hover:border-white/35"
                        >
                          <Minus className="h-3 w-3" />
                        </button>
                        <span className="font-telemetry w-5 text-center text-xs text-[#f2ede4]">
                          {line.quantity}
                        </span>
                        <button
                          type="button"
                          onClick={() => onUpdateQuantity(line.key, 1)}
                          aria-label="Increase quantity"
                          className="rounded-full border border-white/15 p-1 text-[#cfc7ba] hover:border-white/35"
                        >
                          <Plus className="h-3 w-3" />
                        </button>
                      </div>

                      <button
                        type="button"
                        onClick={() => onRemoveItem(line.key)}
                        aria-label={`Remove ${product.name}`}
                        className="flex items-center gap-1 text-[11px] text-[#948b7f] hover:text-[#f2ede4]"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                        Remove
                      </button>
                    </div>
                  </li>
                );
              })}
            </ul>
          )}
        </div>

        {/* Bag Footer & Demonstration Checkout */}
        {items.length > 0 && !receipt && (
          <div className="border-t border-white/12 pt-4">
            <div className="flex items-center justify-between text-xs text-[#9c9386]">
              <span>White-Glove Architectural Delivery</span>
              <span className="font-telemetry uppercase text-[#e4c391]">Complimentary</span>
            </div>
            <div className="mt-2 flex items-baseline justify-between">
              <span className="font-telemetry text-xs tracking-[0.14em] uppercase text-[#cfc7ba]">
                Subtotal
              </span>
              <span
                data-testid="bag-subtotal"
                className="font-telemetry text-2xl font-medium text-[#f2ede4]"
              >
                ${subtotal.toLocaleString()}
              </span>
            </div>

            <button
              type="button"
              data-testid="checkout-submit-btn"
              onClick={onSubmitDemoOrder}
              className="mt-4 w-full rounded-full bg-[#f2ede4] py-3.5 text-xs font-semibold tracking-[0.14em] uppercase text-[#11100f] transition-colors hover:bg-[#e4c391]"
            >
              Complete Residence Allocation
            </button>
            <p className="mt-2 text-center text-[10px] text-[#8d8478]">
              5-Year Architectural Acoustic Warranty · 30-Day In-Room Audition
            </p>
          </div>
        )}
      </div>
    </div>
  );
}
