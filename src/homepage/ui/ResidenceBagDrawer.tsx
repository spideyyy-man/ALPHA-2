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
        className="absolute inset-0 bg-[#090D1F]/80 backdrop-blur-xs"
      />

      <div className="alpha-editorial-plane relative z-10 flex h-full w-full max-w-md flex-col justify-between border-l border-[#405CFF]/30 p-8 md:p-10">
        <div>
          <div className="flex items-center justify-between border-b border-[#E8ECF5]/10 pb-5">
            <h2 className="font-editorial text-3xl text-[#E8ECF5]">Selected Instruments</h2>

            <button
              type="button"
              data-testid="close-bag-btn"
              onClick={onClose}
              aria-label="Close selection"
              className="p-1.5 text-[#C8D3EC] hover:text-[#E8ECF5]"
            >
              <X className="h-4 w-4 stroke-[1.5]" />
            </button>
          </div>

          {receipt ? (
            <div
              data-testid="order-receipt"
              className="mt-10 border-t border-b border-[#E8ECF5]/12 py-8"
            >
              <p className="font-spec text-[12px] text-[#D5F36A]">
                RESERVATION CONFIRMED · {receipt.orderCode}
              </p>
              <h3 className="font-editorial mt-2 text-3xl text-[#E8ECF5]">
                Thank you for commissioning ALPHA.
              </h3>
              <p className="mt-3 text-[15px] leading-relaxed text-[#C8D3EC]">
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
                className="mt-6 bg-[#405CFF] px-6 py-2.5 text-[14px] font-medium text-[#E8ECF5] hover:bg-[#526CFF]"
              >
                Continue exploring
              </button>
            </div>
          ) : items.length === 0 ? (
            <div className="mt-16">
              <p className="font-editorial text-2xl text-[#C8D3EC]">
                No instruments selected yet.
              </p>
              <p className="mt-2 text-[15px] text-[#8E9DC4]">
                Explore the listening room or the circular ALPHA Product Orbit to inspect
                each instrument in 3D space.
              </p>
            </div>
          ) : (
            <ul className="mt-6 max-h-[58vh] divide-y divide-[#E8ECF5]/10 overflow-y-auto pr-1">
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
                        <p className="text-[16px] font-medium text-[#E8ECF5]">
                          {product.name}
                        </p>
                        <p className="mt-1 text-[13.5px] text-[#50D9E8]">
                          {swatch?.name ?? line.finish}
                        </p>
                      </div>

                      <span className="font-sans-brand text-[16px] font-medium tabular-nums text-[#E8ECF5]">
                        ${(product.price * line.quantity).toLocaleString()}
                      </span>
                    </div>

                    <div className="mt-3 flex items-center justify-between text-[13px]">
                      <div className="flex items-center gap-3">
                        <button
                          type="button"
                          onClick={() => onUpdateQuantity(line.key, -1)}
                          aria-label="Decrease quantity"
                          className="p-1 text-[#C8D3EC] hover:text-[#E8ECF5]"
                        >
                          <Minus className="h-3.5 w-3.5" />
                        </button>
                        <span className="font-spec w-5 text-center text-[13px] text-[#E8ECF5]">
                          {line.quantity}
                        </span>
                        <button
                          type="button"
                          onClick={() => onUpdateQuantity(line.key, 1)}
                          aria-label="Increase quantity"
                          className="p-1 text-[#C8D3EC] hover:text-[#E8ECF5]"
                        >
                          <Plus className="h-3.5 w-3.5" />
                        </button>
                      </div>

                      <button
                        type="button"
                        onClick={() => onRemoveItem(line.key)}
                        className="text-[12.5px] text-[#8E9DC4] hover:text-[#E8ECF5]"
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
          <div className="border-t border-[#E8ECF5]/12 pt-5">
            <div className="flex items-baseline justify-between">
              <span className="text-[14px] text-[#8E9DC4]">Total</span>
              <span
                data-testid="bag-subtotal"
                className="font-sans-brand text-2xl font-medium tabular-nums text-[#E8ECF5]"
              >
                ${subtotal.toLocaleString()}
              </span>
            </div>

            <button
              type="button"
              data-testid="checkout-submit-btn"
              onClick={onSubmitDemoOrder}
              className="mt-5 w-full bg-[#405CFF] py-3.5 text-[14.5px] font-medium text-[#E8ECF5] transition-colors hover:bg-[#526CFF]"
            >
              Confirm reservation
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
