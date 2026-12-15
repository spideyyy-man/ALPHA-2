import { useMemo, useRef } from 'react';
import {
  ArrowRight,
  ArrowUpRight,
  Minus,
  Plus,
  ShieldCheck,
  SlidersHorizontal,
  Trash2,
} from 'lucide-react';
import {
  CatalogProduct,
  FINISH_SWATCHES,
  FinishId,
  PRODUCT_MAP,
} from '../catalog/products';
import { formatUsd } from '../design-system/tokens';
import { useEditorialMotion } from '../motion/useEditorialMotion';
import { GlobalFooter, SiteNavigationHandlers } from '../shared/GlobalFooter';
import { BagLineItem } from './useCommerce';

const MAX_LINE_QUANTITY = 8;

export interface CartPageProps {
  items: BagLineItem[];
  subtotal: number;
  onUpdateQuantity: (key: string, delta: number) => void;
  onRemoveItem: (key: string) => void;
  onClearBag: () => void;
  onAddItem: (productId: string, finish: FinishId, openDrawer?: boolean) => void;
  nav: SiteNavigationHandlers;
}

export function CartPage({
  items,
  subtotal,
  onUpdateQuantity,
  onRemoveItem,
  onClearBag,
  onAddItem,
  nav,
}: CartPageProps) {
  const rootRef = useRef<HTMLElement>(null);
  useEditorialMotion(rootRef);

  const resolvedLines = useMemo(
    () =>
      items
        .map((line) => {
          const product = PRODUCT_MAP[line.productId];
          if (!product) return null;
          return { line, product };
        })
        .filter((entry): entry is { line: BagLineItem; product: CatalogProduct } =>
          Boolean(entry)
        ),
    [items]
  );

  const totalUnits = useMemo(
    () => resolvedLines.reduce((sum, entry) => sum + entry.line.quantity, 0),
    [resolvedLines]
  );

  const verifiedCompanions = useMemo(() => {
    const inCartProductIds = new Set(resolvedLines.map((entry) => entry.product.id));
    const seen = new Set<string>();
    const companions: CatalogProduct[] = [];

    for (const { product } of resolvedLines) {
      for (const compatibleId of product.compatibleIds) {
        if (inCartProductIds.has(compatibleId) || seen.has(compatibleId)) continue;
        const candidate = PRODUCT_MAP[compatibleId];
        if (!candidate) continue;
        seen.add(compatibleId);
        companions.push(candidate);
      }
    }

    return companions;
  }, [resolvedLines]);

  return (
    <main
      ref={rootRef}
      data-testid="cart-page"
      className="min-h-screen bg-[#08090C] pt-24 text-[#F3F4F6]"
    >
      <div className="mx-auto max-w-[1620px] px-6 pb-24 pt-8 md:px-12 md:pt-12 lg:px-14">
        {/* Page Header */}
        <header className="pb-8">
          <div className="flex flex-col justify-between gap-6 md:flex-row md:items-end">
            <div>
              <p className="fx-hero-item alpha-index-label text-[#26C6DA]">
                01 / Commerce — Instrument Configuration Cart
              </p>
              <h1 className="fx-hero-item font-editorial mt-3 text-[40px] leading-[0.98] tracking-[-0.025em] text-[#F3F4F6] md:text-[56px]">
                Selected <span className="italic">Instruments</span>
              </h1>
              <p className="fx-hero-item mt-3 max-w-[54ch] text-[14.5px] leading-[1.6] text-[#F3F4F6]/62">
                All unit pricing and finish configurations are verified directly against the ALPHA
                2.0 catalog. Review quantities or open any instrument in ALPHA Studio before
                proceeding to checkout.
              </p>
            </div>

            {resolvedLines.length > 0 && (
              <div className="fx-hero-item flex flex-wrap items-center gap-4">
                <span className="font-mono-tech text-[11px] uppercase tracking-[0.14em] text-[#F3F4F6]/52">
                  {totalUnits} {totalUnits === 1 ? 'Unit' : 'Units'} · {resolvedLines.length}{' '}
                  {resolvedLines.length === 1 ? 'Configuration' : 'Configurations'}
                </span>
                <button
                  type="button"
                  data-testid="cart-clear-btn"
                  onClick={onClearBag}
                  className="inline-flex items-center gap-2 rounded-[2px] border border-[#F3F4F6]/16 px-3.5 py-2 font-mono-tech text-[10.5px] uppercase tracking-[0.14em] text-[#F3F4F6]/64 transition-colors hover:border-[#F3F4F6]/48 hover:text-[#F3F4F6]"
                >
                  <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Clear Cart</span>
                </button>
              </div>
            )}
          </div>
          <div aria-hidden="true" className="fx-line-draw mt-8 h-[1px] w-full bg-[#F3F4F6]/12" />
        </header>

        {resolvedLines.length === 0 ? (
          /* Empty Cart State */
          <section
            data-testid="cart-empty-state"
            aria-label="Empty cart"
            className="fx-hero-item mt-4 border border-[#F3F4F6]/12 bg-[#0E1015] p-8 md:p-14"
          >
            <p className="alpha-index-label text-[#F3F4F6]/44">Cart Status · 0 Instruments</p>
            <h2 className="font-editorial mt-3 text-[32px] leading-[1.05] text-[#F3F4F6] md:text-[42px]">
              Your configuration cart is empty.
            </h2>
            <p className="mt-4 max-w-[54ch] text-[15px] leading-[1.65] text-[#F3F4F6]/60">
              Explore all eight verified ALPHA acoustic instruments in spatial 3D, compare technical
              specifications, or customize chassis finishes inside ALPHA Studio.
            </p>

            <div className="mt-8 flex flex-wrap items-center gap-3.5">
              <button
                type="button"
                data-testid="cart-empty-collections-btn"
                onClick={() => nav.onNavigateCollections()}
                className="alpha-btn-monolith px-6 py-3 text-[13.5px]"
              >
                <span className="alpha-btn-roll">
                  <span>3D Collections Gallery</span>
                  <span>3D Collections Gallery</span>
                </span>
                <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
              </button>

              <button
                type="button"
                data-testid="cart-empty-discover-btn"
                onClick={() => nav.onNavigateDiscover()}
                className="alpha-btn-hairline px-6 py-3 text-[13.5px]"
              >
                <span>Product Discovery</span>
                <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
              </button>

              <button
                type="button"
                data-testid="cart-empty-studio-btn"
                onClick={() => nav.onNavigateStudio()}
                className="alpha-btn-hairline px-6 py-3 text-[13.5px]"
              >
                <SlidersHorizontal className="h-3.5 w-3.5" aria-hidden="true" />
                <span>ALPHA Studio</span>
              </button>
            </div>
          </section>
        ) : (
          /* Populated 2-Column Commerce Grid (8 cols items / 4 cols sticky summary) */
          <div className="mt-10 grid grid-cols-1 gap-10 lg:grid-cols-12 lg:items-start">
            {/* Left 8 Columns: Line Items + Compatible Companions */}
            <div className="space-y-12 lg:col-span-8">
              <section aria-label="Cart line items">
                <ul className="divide-y divide-[#F3F4F6]/12 border-y border-[#F3F4F6]/12">
                  {resolvedLines.map(({ line, product }) => {
                    const swatch = FINISH_SWATCHES[line.finish];
                    const lineTotal = product.price * line.quantity;
                    const atMax = line.quantity >= MAX_LINE_QUANTITY;

                    return (
                      <li
                        key={line.key}
                        data-testid={`cart-line-${line.productId}`}
                        className="py-6 md:py-7"
                      >
                        <div className="flex flex-col gap-5 sm:flex-row sm:items-start">
                          {/* Studio Thumbnail */}
                          <button
                            type="button"
                            onClick={() => nav.onNavigateProduct(product.id)}
                            aria-label={`Inspect ${product.name}`}
                            className="group relative h-28 w-28 shrink-0 overflow-hidden rounded-[2px] border border-[#F3F4F6]/12 bg-[#151821] sm:h-32 sm:w-32"
                          >
                            <img
                              src={product.studioPortraits.primary}
                              alt={product.name}
                              loading="lazy"
                              className="h-full w-full object-cover object-center transition-transform duration-500 group-hover:scale-[1.04]"
                            />
                          </button>

                          {/* Line Metadata & Controls */}
                          <div className="min-w-0 flex-1">
                            <div className="flex flex-col justify-between gap-2 sm:flex-row sm:items-start">
                              <div className="min-w-0">
                                <p className="font-mono-tech text-[10.5px] uppercase tracking-[0.15em] text-[#F3F4F6]/44">
                                  {product.sku} · {product.categoryLabel}
                                </p>
                                <button
                                  type="button"
                                  onClick={() => nav.onNavigateProduct(product.id)}
                                  className="mt-1 text-left font-sans-brand text-[19px] font-semibold tracking-[-0.02em] text-[#F3F4F6] transition-colors hover:text-[#26C6DA]"
                                >
                                  {product.name}
                                </button>
                              </div>

                              <div className="text-left sm:text-right">
                                <p className="font-sans-brand text-[19px] font-semibold tabular-nums text-[#F3F4F6]">
                                  {formatUsd(lineTotal)}
                                </p>
                                <p className="font-mono-tech text-[11px] tabular-nums text-[#F3F4F6]/48">
                                  {formatUsd(product.price)} each
                                </p>
                              </div>
                            </div>

                            {/* Verified Finish Swatch & Material Note */}
                            <div className="mt-3 flex flex-wrap items-center gap-x-3 gap-y-1.5">
                              <span className="inline-flex items-center gap-2 rounded-[2px] border border-[#F3F4F6]/12 bg-[#0E1015] px-2.5 py-1">
                                <span
                                  className="h-2.5 w-2.5 shrink-0 rounded-full border border-[#F3F4F6]/30"
                                  style={{ backgroundColor: swatch?.chassisHex ?? '#4263FF' }}
                                  aria-hidden="true"
                                />
                                <span className="font-mono-tech text-[11px] uppercase tracking-[0.12em] text-[#F3F4F6]/86">
                                  {swatch?.name ?? line.finish}
                                </span>
                              </span>
                              {swatch?.materialNote && (
                                <span className="text-[12.5px] text-[#F3F4F6]/48">
                                  {swatch.materialNote}
                                </span>
                              )}
                            </div>

                            {/* Quantity Steppers + Studio Shortcut + Remove */}
                            <div className="mt-5 flex flex-wrap items-center justify-between gap-4">
                              <div className="flex items-center gap-3">
                                <div
                                  role="group"
                                  aria-label={`Quantity for ${product.name}`}
                                  className="inline-flex items-center divide-x divide-[#F3F4F6]/12 rounded-[2px] border border-[#F3F4F6]/18 bg-[#0E1015]"
                                >
                                  <button
                                    type="button"
                                    data-testid={`cart-qty-dec-${line.productId}`}
                                    onClick={() => onUpdateQuantity(line.key, -1)}
                                    aria-label={`Decrease quantity of ${product.name}`}
                                    className="flex h-8 w-8 items-center justify-center text-[#F3F4F6]/78 transition-colors hover:bg-[#F3F4F6]/10 hover:text-[#F3F4F6]"
                                  >
                                    <Minus className="h-3.5 w-3.5" aria-hidden="true" />
                                  </button>
                                  <span
                                    data-testid={`cart-qty-val-${line.productId}`}
                                    className="font-mono-tech w-10 text-center text-[12.5px] font-medium tabular-nums text-[#F3F4F6]"
                                  >
                                    {line.quantity}
                                  </span>
                                  <button
                                    type="button"
                                    data-testid={`cart-qty-inc-${line.productId}`}
                                    onClick={() => onUpdateQuantity(line.key, 1)}
                                    disabled={atMax}
                                    aria-label={`Increase quantity of ${product.name}`}
                                    className="flex h-8 w-8 items-center justify-center text-[#F3F4F6]/78 transition-colors hover:bg-[#F3F4F6]/10 hover:text-[#F3F4F6] disabled:cursor-not-allowed disabled:opacity-35"
                                  >
                                    <Plus className="h-3.5 w-3.5" aria-hidden="true" />
                                  </button>
                                </div>
                                {atMax && (
                                  <span className="font-mono-tech text-[10.5px] uppercase tracking-[0.12em] text-[#F3F4F6]/44">
                                    Max {MAX_LINE_QUANTITY} per line
                                  </span>
                                )}
                              </div>

                              <div className="flex items-center gap-4">
                                <button
                                  type="button"
                                  data-testid={`cart-configure-${line.productId}`}
                                  onClick={() => nav.onNavigateStudio(product.id, line.finish)}
                                  className="inline-flex items-center gap-1.5 font-mono-tech text-[11px] uppercase tracking-[0.14em] text-[#26C6DA] transition-colors hover:text-[#F3F4F6]"
                                >
                                  <SlidersHorizontal className="h-3 w-3" aria-hidden="true" />
                                  <span>Configure</span>
                                </button>

                                <span className="h-3 w-[1px] bg-[#F3F4F6]/16" aria-hidden="true" />

                                <button
                                  type="button"
                                  data-testid={`cart-remove-${line.productId}`}
                                  onClick={() => onRemoveItem(line.key)}
                                  className="font-mono-tech text-[11px] uppercase tracking-[0.14em] text-[#F3F4F6]/52 transition-colors hover:text-[#F3F4F6]"
                                >
                                  Remove
                                </button>
                              </div>
                            </div>
                          </div>
                        </div>
                      </li>
                    );
                  })}
                </ul>
              </section>

              {/* Verified Compatible Companions */}
              {verifiedCompanions.length > 0 && (
                <section
                  data-testid="cart-compatible-companions"
                  aria-label="Verified Compatible Companions"
                  className="fx-reveal border border-[#F3F4F6]/12 bg-[#0E1015] p-6 md:p-8"
                >
                  <div className="flex flex-col justify-between gap-2 border-b border-[#F3F4F6]/10 pb-4 sm:flex-row sm:items-end">
                    <div>
                      <p className="alpha-index-label text-[#26C6DA]">
                        Acoustic System Compatibility
                      </p>
                      <h2 className="mt-1.5 font-sans-brand text-[20px] font-semibold tracking-[-0.02em] text-[#F3F4F6]">
                        Verified Compatible Companions
                      </h2>
                    </div>
                    <p className="font-mono-tech text-[10.5px] uppercase tracking-[0.14em] text-[#F3F4F6]/44">
                      Matched to instruments in cart
                    </p>
                  </div>

                  <div className="mt-5 grid grid-cols-1 gap-4 sm:grid-cols-2">
                    {verifiedCompanions.map((companion) => {
                      const defaultSwatch = FINISH_SWATCHES[companion.defaultFinish];
                      return (
                        <article
                          key={companion.id}
                          data-testid={`cart-companion-${companion.id}`}
                          className="flex items-center gap-4 rounded-[2px] border border-[#F3F4F6]/10 bg-[#08090C] p-4 transition-colors hover:border-[#F3F4F6]/24"
                        >
                          <button
                            type="button"
                            onClick={() => nav.onNavigateProduct(companion.id)}
                            aria-label={`View ${companion.name}`}
                            className="h-20 w-20 shrink-0 overflow-hidden rounded-[2px] border border-[#F3F4F6]/10 bg-[#151821]"
                          >
                            <img
                              src={companion.studioPortraits.primary}
                              alt={companion.name}
                              loading="lazy"
                              className="h-full w-full object-cover object-center"
                            />
                          </button>

                          <div className="min-w-0 flex-1">
                            <p className="font-mono-tech text-[10px] uppercase tracking-[0.14em] text-[#F3F4F6]/44">
                              {companion.categoryLabel}
                            </p>
                            <button
                              type="button"
                              onClick={() => nav.onNavigateProduct(companion.id)}
                              className="mt-0.5 block truncate text-left font-sans-brand text-[15px] font-semibold text-[#F3F4F6] transition-colors hover:text-[#26C6DA]"
                            >
                              {companion.name}
                            </button>
                            <div className="mt-1.5 flex items-center gap-2">
                              <span
                                className="h-2 w-2 rounded-full border border-[#F3F4F6]/30"
                                style={{
                                  backgroundColor: defaultSwatch?.chassisHex ?? '#4263FF',
                                }}
                                aria-hidden="true"
                              />
                              <span className="font-mono-tech text-[10.5px] uppercase tracking-[0.1em] text-[#F3F4F6]/52">
                                {defaultSwatch?.name ?? companion.defaultFinish}
                              </span>
                            </div>

                            <div className="mt-3 flex items-center justify-between gap-2">
                              <span className="font-mono-tech text-[13px] font-medium tabular-nums text-[#F3F4F6]">
                                {formatUsd(companion.price)}
                              </span>
                              <button
                                type="button"
                                data-testid={`cart-companion-add-${companion.id}`}
                                onClick={() =>
                                  onAddItem(companion.id, companion.defaultFinish, false)
                                }
                                className="inline-flex items-center gap-1 rounded-[2px] border border-[#F3F4F6]/22 bg-[#151821] px-3 py-1 font-mono-tech text-[10.5px] uppercase tracking-[0.14em] text-[#F3F4F6] transition-colors hover:border-[#F3F4F6] hover:bg-[#F3F4F6] hover:text-[#08090C]"
                              >
                                <Plus className="h-3 w-3" aria-hidden="true" />
                                <span>Add</span>
                              </button>
                            </div>
                          </div>
                        </article>
                      );
                    })}
                  </div>
                </section>
              )}
            </div>

            {/* Right 4 Columns: Sticky Order Summary */}
            <aside
              aria-label="Order summary"
              className="border border-[#F3F4F6]/12 bg-[#0E1015] p-6 md:p-8 lg:sticky lg:top-28 lg:col-span-4"
            >
              <p className="alpha-index-label text-[#F3F4F6]/44">Order Summary</p>
              <h2 className="mt-2 font-sans-brand text-[22px] font-semibold tracking-[-0.02em] text-[#F3F4F6]">
                Configuration Total
              </h2>

              <dl className="mt-6 space-y-3.5 border-y border-[#F3F4F6]/12 py-5 text-[14px]">
                <div className="flex items-center justify-between gap-4">
                  <dt className="text-[#F3F4F6]/62">Instruments</dt>
                  <dd className="font-mono-tech text-[13px] tabular-nums text-[#F3F4F6]">
                    {totalUnits} {totalUnits === 1 ? 'unit' : 'units'}
                  </dd>
                </div>

                <div className="flex items-baseline justify-between gap-4">
                  <dt className="text-[#F3F4F6]/62">Merchandise Subtotal</dt>
                  <dd
                    data-testid="cart-page-subtotal"
                    className="font-sans-brand text-[22px] font-semibold tracking-[-0.02em] tabular-nums text-[#F3F4F6]"
                  >
                    {formatUsd(subtotal)}
                  </dd>
                </div>

                <div className="flex items-start justify-between gap-4 pt-1">
                  <dt className="shrink-0 text-[#F3F4F6]/62">Shipping &amp; Taxes</dt>
                  <dd className="text-right font-mono-tech text-[11px] leading-[1.45] uppercase tracking-[0.08em] text-[#F3F4F6]/52">
                    Calculated when payment gateway is connected
                  </dd>
                </div>
              </dl>

              <div className="mt-6 space-y-3">
                <button
                  type="button"
                  data-testid="cart-proceed-checkout-btn"
                  onClick={nav.onNavigateCheckout}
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
                  data-testid="cart-continue-exploring-btn"
                  onClick={() => nav.onNavigateDiscover()}
                  className="alpha-btn-hairline w-full py-3 text-[13.5px]"
                >
                  <span>Continue Exploring</span>
                </button>
              </div>

              <div className="mt-6 flex items-start gap-3 border-t border-[#F3F4F6]/10 pt-5 text-[12.5px] leading-[1.55] text-[#F3F4F6]/50">
                <ShieldCheck
                  className="mt-0.5 h-4 w-4 shrink-0 text-[#26C6DA]"
                  aria-hidden="true"
                />
                <p>
                  Prices lock strictly to verified catalog specifications. Payment collection is
                  handled exclusively at an external hosted payment boundary — never in browser
                  storage.
                </p>
              </div>
            </aside>
          </div>
        )}
      </div>

      <GlobalFooter nav={nav} />
    </main>
  );
}
