import {
  CATALOG_PRODUCTS,
  CatalogProduct,
  FinishId,
  FINISH_SWATCHES,
} from '../../catalog/products';

interface EditorialFallbackViewProps {
  selectedFinishes: Record<string, FinishId>;
  onSelectFinish: (productId: string, finish: FinishId) => void;
  onAddToBag: (productId: string, finish: FinishId) => void;
  onOpenSpecs: (product: CatalogProduct) => void;
}

export function EditorialFallbackView({
  selectedFinishes,
  onSelectFinish,
  onAddToBag,
  onOpenSpecs,
}: EditorialFallbackViewProps) {
  return (
    <main
      data-testid="editorial-fallback-view"
      className="min-h-screen bg-[#11100f] px-6 pt-28 pb-24 text-[#f2ede4] md:px-12"
    >
      <div className="mx-auto max-w-6xl">
        <header className="border-b border-white/12 pb-14">
          <p className="font-telemetry text-[11px] tracking-[0.3em] uppercase text-[#e4c391]">
            ALPHA — ARCHITECTURAL EDITORIAL EDITION
          </p>
          <h1 className="font-editorial mt-4 text-5xl leading-[0.98] md:text-7xl">
            HEAR THE UNSEEN.
          </h1>
          <p className="mt-5 max-w-2xl text-base leading-relaxed text-[#bfb7aa]">
            Industrial acoustic objects engineered for residential living. Explore all eight
            verified ALPHA sound systems, configure machined finishes, and commission directly from
            this low-power editorial monograph.
          </p>
        </header>

        <div className="mt-12 grid gap-6 md:grid-cols-2">
          {CATALOG_PRODUCTS.map((product, index) => {
            const finish = selectedFinishes[product.id] ?? product.defaultFinish;
            const swatch = FINISH_SWATCHES[finish];
            return (
              <article
                key={product.id}
                className="alpha-folio-panel flex flex-col justify-between rounded-3xl p-6 md:p-8"
              >
                <div>
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-telemetry text-[10px] tracking-[0.18em] uppercase text-[#e4c391]">
                      0{index + 1} · {product.categoryLabel}
                    </span>
                    <span className="font-telemetry text-lg font-medium text-[#f2ede4]">
                      ${product.price.toLocaleString()}
                    </span>
                  </div>

                  {/* Stylized architectural finish plaque */}
                  <div
                    className="mt-4 flex h-36 items-end justify-between rounded-2xl border border-white/10 p-4"
                    style={{
                      background: `radial-gradient(circle at 28% 30%, ${swatch.chassisHex} 0%, #141311 85%)`,
                    }}
                  >
                    <span className="font-telemetry text-[10px] tracking-[0.16em] uppercase text-[#cfc7ba]">
                      {product.sku}
                    </span>
                    <span className="font-telemetry text-[10px] text-[#e4c391]">
                      {swatch.name}
                    </span>
                  </div>

                  <h2 className="font-display mt-5 text-2xl font-semibold text-[#f2ede4]">
                    {product.name}
                  </h2>
                  <p className="font-editorial mt-1 text-xl italic text-[#dad1c2]">
                    {product.editorialHeadline}
                  </p>
                  <p className="mt-2 text-xs leading-relaxed text-[#b4aba0]">
                    {product.description}
                  </p>

                  <div className="mt-4 flex items-center gap-2">
                    {product.availableFinishes.map((fid) => {
                      const sw = FINISH_SWATCHES[fid];
                      return (
                        <button
                          key={fid}
                          type="button"
                          onClick={() => onSelectFinish(product.id, fid)}
                          aria-label={`${product.name} in ${sw.name}`}
                          className={`h-6 w-6 rounded-full border ${
                            fid === finish
                              ? 'scale-110 border-[#f2ede4]'
                              : 'border-white/20 opacity-75'
                          }`}
                          style={{ backgroundColor: sw.chassisHex }}
                        />
                      );
                    })}
                  </div>
                </div>

                <div className="mt-6 flex items-center gap-2.5 border-t border-white/10 pt-4">
                  <button
                    type="button"
                    onClick={() => onAddToBag(product.id, finish)}
                    className="flex-1 rounded-full bg-[#f2ede4] py-2.5 text-xs font-semibold tracking-[0.12em] uppercase text-[#11100f] hover:bg-[#e4c391]"
                  >
                    Add to Bag — ${product.price.toLocaleString()}
                  </button>
                  <button
                    type="button"
                    onClick={() => onOpenSpecs(product)}
                    className="rounded-full border border-white/18 px-4 py-2.5 text-xs text-[#f2ede4] hover:border-white/40"
                  >
                    Specs
                  </button>
                </div>
              </article>
            );
          })}
        </div>
      </div>
    </main>
  );
}
