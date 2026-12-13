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
      className="min-h-screen bg-[#08090C] px-6 pt-28 pb-24 text-[#F3F4F6] md:px-14"
    >
      <div className="mx-auto max-w-6xl">
        <header className="border-b border-[#F3F4F6]/12 pb-14">
          <p className="alpha-index-label text-[#F3F4F6]/48">
            ALPHA · 2D EXHIBITION CATALOGUE
          </p>
          <h1 className="alpha-opening-title mt-4 text-[#F3F4F6]">
            HEAR THE <span className="italic">UNSEEN.</span>
          </h1>
          <p className="mt-5 max-w-2xl text-[17px] leading-[1.64] text-[#F3F4F6]/58">
            Future-facing acoustic instruments engineered from satin anodized aluminum,
            matte ceramic composites, and CNC-brushed titanium. Inspect finishes and
            verified specifications across the full ALPHA collection.
          </p>
        </header>

        <div className="divide-y divide-[#F3F4F6]/10">
          {CATALOG_PRODUCTS.map((product, idx) => {
            const finish = selectedFinishes[product.id] ?? product.defaultFinish;
            const swatch = FINISH_SWATCHES[finish] ?? FINISH_SWATCHES[product.defaultFinish];
            return (
              <article
                key={product.id}
                className="grid gap-10 py-14 md:grid-cols-12 md:items-center"
              >
                <div className="md:col-span-5">
                  <div className="relative aspect-[16/11] overflow-hidden border border-[#F3F4F6]/10 bg-[#0E1015]">
                    <img
                      src={product.studioPortraits.primary}
                      alt={product.name}
                      loading="lazy"
                      className="h-full w-full object-contain p-4"
                    />
                    <span className="font-mono-tech absolute bottom-3 left-3 border border-[#F3F4F6]/12 bg-[#08090C]/86 px-2.5 py-1 text-[10px] uppercase tracking-[0.14em] text-[#F3F4F6]/70">
                      0{idx + 1} · {product.sku} · {swatch.name}
                    </span>
                  </div>
                </div>

                <div className="md:col-span-7">
                  <p className="alpha-index-label text-[#F3F4F6]/48">
                    {product.categoryLabel}
                  </p>
                  <h2 className="alpha-product-title-compact mt-2 text-[#F3F4F6]">
                    {product.name}
                  </h2>
                  <p className="alpha-positioning-line mt-2.5 text-[#F3F4F6]/80">
                    {product.positioningStatement}
                  </p>
                  <p className="mt-3 max-w-[52ch] text-[15.5px] leading-[1.64] text-[#F3F4F6]/56">
                    {product.description}
                  </p>

                  <div className="mt-5 flex items-center gap-3">
                    {product.availableFinishes.map((fid) => {
                      const sw = FINISH_SWATCHES[fid];
                      return (
                        <button
                          key={fid}
                          type="button"
                          onClick={() => onSelectFinish(product.id, fid)}
                          aria-label={`${product.name} in ${sw.name}`}
                          className={`h-5 w-5 rounded-full border border-white/25 ${
                            fid === finish
                              ? 'scale-120 ring-1 ring-[#F3F4F6] ring-offset-2 ring-offset-[#08090C]'
                              : 'opacity-72 hover:opacity-100'
                          }`}
                          style={{ backgroundColor: sw.chassisHex }}
                        />
                      );
                    })}
                    <span className="text-[13.5px] font-medium text-[#F3F4F6]">
                      {swatch.name}
                    </span>
                  </div>

                  <div className="mt-6 flex flex-wrap items-center gap-4 border-t border-[#F3F4F6]/10 pt-5">
                    <span className="text-[28px] font-semibold tabular-nums text-[#F3F4F6]">
                      ${product.price.toLocaleString()}
                    </span>
                    <button
                      type="button"
                      onClick={() => onAddToBag(product.id, finish)}
                      className="alpha-btn-monolith px-6 py-2.5 text-[13.5px]"
                    >
                      Reserve
                    </button>
                    <button
                      type="button"
                      onClick={() => onOpenSpecs(product)}
                      className="alpha-btn-hairline px-4 py-2.5 text-[13.5px]"
                    >
                      Specifications
                    </button>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      </div>
    </main>
  );
}
