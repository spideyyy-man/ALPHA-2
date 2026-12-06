import { useEffect } from 'react';
import { X, Plus, Minus } from 'lucide-react';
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
      aria-label="Selected Instruments"
      className="fixed inset-0 z-50 flex justify-end"
    >
      <div
        onClick={onClose}
        className="absolute inset-0 bg-[#0B101B]/82 backdrop-blur-sm"
      />

      <div className="relative z-10 flex h-full w-full max-w-md flex-col justify-between border-l border-[#30394B] bg-[#141D2E] p-8 text-[#E9EDF5] md:p-10">
        <div>
          <div className="flex items-center justify-between border-b border-[#30394B] pb-5">
            <h2 className="alpha-product-title text-[26px] text-[#E9EDF5]">
              Selected Instruments
            </h2>

            <button
              type="button"
              data-testid="close-bag-btn"
              onClick={onClose}
              aria-label="Close selection"
              className="flex h-8 w-8 items-center justify-center rounded-full border border-[#30394B] text-[#AEB8CA] hover:border-[#26C6DA] hover:text-[#E9EDF5]"
            >
              <X className="h-4 w-4" />
            </button>
          </div>

          {receipt ? (
            <div
              data-testid="order-receipt"
              className="mt-8 rounded-2xl border border-[#30394B] bg-[#182338] p-6"
            >
              <p className="font-mono-tech text-[12px] text-[#C9EF69]">
                RESERVATION CONFIRMED · {receipt.orderCode}
              </p>
              <h3 className="alpha-product-title mt-2 text-[24px] text-[#E9EDF5]">
                Thank you for commissioning ALPHA.
              </h3>
              <p className="mt-3 text-[15px] leading-relaxed text-[#AEB8CA]">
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
                className="mt-6 rounded-xl bg-[#4263FF] px-6 py-2.5 text-[14px] font-semibold text-white hover:bg-[#5472FF]"
              >
                Continue exploring
              </button>
            </div>
          ) : items.length === 0 ? (
            <div className="mt-14">
              <p className="text-[20px] font-semibold text-[#E9EDF5]">
                No instruments selected yet.
              </p>
              <p className="mt-2 text-[15px] leading-relaxed text-[#AEB8CA]">
                Explore the Architectural Listening Space or the Circular Spatial Gallery to
                inspect each instrument in 3D space.
              </p>
            </div>
          ) : (
            <ul className="mt-6 max-h-[58vh] divide-y divide-[#30394B] overflow-y-auto pr-1">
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
                        <p className="text-[16px] font-semibold text-[#E9EDF5]">
                          {product.name}
                        </p>
                        <p className="mt-1 text-[13.5px] text-[#26C6DA]">
                          {swatch?.name ?? line.finish}
                        </p>
                      </div>

                      <span className="text-[16px] font-semibold tabular-nums text-[#E9EDF5]">
                        ${(product.price * line.quantity).toLocaleString()}
                      </span>
                    </div>

                    <div className="mt-3 flex items-center justify-between text-[13px]">
                      <div className="flex items-center gap-2">
                        <button
                          type="button"
                          onClick={() => onUpdateQuantity(line.key, -1)}
                          aria-label="Decrease quantity"
                          className="flex h-7 w-7 items-center justify-center rounded-md border border-[#30394B] text-[#DCE3F0] hover:border-[#26C6DA]"
                        >
                          <Minus className="h-3.5 w-3.5" />
                        </button>
                        <span className="font-mono-tech w-6 text-center text-[13px] text-[#E9EDF5]">
                          {line.quantity}
                        </span>
                        <button
                          type="button"
                          onClick={() => onUpdateQuantity(line.key, 1)}
                          aria-label="Increase quantity"
                          className="flex h-7 w-7 items-center justify-center rounded-md border border-[#30394B] text-[#DCE3F0] hover:border-[#26C6DA]"
                        >
                          <Plus className="h-3.5 w-3.5" />
                        </button>
                      </div>

                      <button
                        type="button"
                        onClick={() => onRemoveItem(line.key)}
                        className="text-[12.5px] font-medium text-[#AEB8CA] hover:text-[#E9EDF5]"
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
          <div className="border-t border-[#30394B] pt-5">
            <div className="flex items-baseline justify-between">
              <span className="text-[14px] text-[#AEB8CA]">Total</span>
              <span
                data-testid="bag-subtotal"
                className="text-2xl font-semibold tabular-nums text-[#E9EDF5]"
              >
                ${subtotal.toLocaleString()}
              </span>
            </div>

            <button
              type="button"
              data-testid="checkout-submit-btn"
              onClick={onSubmitDemoOrder}
              className="mt-5 w-full rounded-xl bg-[#4263FF] py-3.5 text-[14.5px] font-semibold text-white shadow-[0_8px_24px_rgba(66,99,255,0.36)] transition-colors hover:bg-[#5472FF]"
            >
              Confirm reservation
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
