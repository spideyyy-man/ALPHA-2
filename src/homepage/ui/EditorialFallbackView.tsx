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
      className="min-h-screen bg-[#111827] px-6 pt-28 pb-24 text-[#E9EDF5] md:px-14"
    >
      <div className="mx-auto max-w-6xl">
        <header className="border-b border-[#30394B] pb-14">
          <p className="font-mono-tech text-[12px] text-[#26C6DA]">
            ALPHA · 2D EXHIBITION CATALOGUE
          </p>
          <h1 className="alpha-opening-title mt-4 text-[#E9EDF5]">
            HEAR THE UNSEEN.
          </h1>
          <p className="mt-5 max-w-2xl text-[17px] leading-relaxed text-[#AEB8CA]">
            Future-facing acoustic instruments engineered from satin anodized aluminum,
            matte ceramic composites, and CNC-brushed titanium. Inspect finishes and
            verified specifications across the full ALPHA collection.
          </p>
        </header>

        <div className="divide-y divide-[#30394B]">
          {CATALOG_PRODUCTS.map((product) => {
            const finish = selectedFinishes[product.id] ?? product.defaultFinish;
            const swatch = FINISH_SWATCHES[finish] ?? FINISH_SWATCHES[product.defaultFinish];
            return (
              <article
                key={product.id}
                className="grid gap-10 py-14 md:grid-cols-12 md:items-center"
              >
                <div className="md:col-span-5">
                  <div className="relative aspect-[16/11] overflow-hidden rounded-2xl border border-[#30394B] bg-[#161F31]">
                    <img
                      src={product.studioPortraits.primary}
                      alt={product.name}
                      loading="lazy"
                      className="h-full w-full object-cover"
                    />
                    <span className="font-mono-tech absolute bottom-3 left-3 rounded-full border border-[#E9EDF5]/14 bg-[#111827]/85 px-3 py-1 text-[11px] text-[#26C6DA]">
                      {product.sku} · {swatch.name}
                    </span>
                  </div>
                </div>

                <div className="md:col-span-7">
                  <p className="text-[13.5px] font-medium text-[#26C6DA]">
                    {product.categoryLabel}
                  </p>
                  <h2 className="alpha-product-title mt-1.5 text-[34px] text-[#E9EDF5]">
                    {product.name}
                  </h2>
                  <p className="alpha-positioning-line mt-2 text-[18px] text-[#DCE3F0]">
                    {product.positioningStatement}
                  </p>
                  <p className="mt-3 max-w-[52ch] text-[16px] leading-relaxed text-[#AEB8CA]">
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
                              ? 'scale-120 ring-2 ring-[#26C6DA] ring-offset-2 ring-offset-[#111827]'
                              : 'opacity-80'
                          }`}
                          style={{ backgroundColor: sw.chassisHex }}
                        />
                      );
                    })}
                    <span className="text-[13.5px] font-medium text-[#E9EDF5]">
                      {swatch.name}
                    </span>
                  </div>

                  <div className="mt-6 flex flex-wrap items-center gap-5">
                    <span className="text-[28px] font-semibold tabular-nums text-[#E9EDF5]">
                      ${product.price.toLocaleString()}
                    </span>
                    <button
                      type="button"
                      onClick={() => onAddToBag(product.id, finish)}
                      className="rounded-xl bg-[#4263FF] px-6 py-2.5 text-[14px] font-semibold text-white hover:bg-[#5472FF]"
                    >
                      Reserve
                    </button>
                    <button
                      type="button"
                      onClick={() => onOpenSpecs(product)}
                      className="rounded-xl border border-[#30394B] bg-[#182236] px-4 py-2.5 text-[14px] font-medium text-[#E9EDF5] hover:border-[#26C6DA]"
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
