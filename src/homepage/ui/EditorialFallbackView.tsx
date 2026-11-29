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
      className="min-h-screen bg-[#111619] px-6 pt-28 pb-24 text-[#F0EEE8] md:px-14"
    >
      <div className="mx-auto max-w-5xl">
        <header className="border-b border-[#F0EEE8]/12 pb-14">
          <p className="text-[13px] tracking-[0.22em] uppercase text-[#84999B]">
            ALPHA — EDITORIAL EDITION
          </p>
          <h1 className="font-editorial mt-4 text-5xl leading-[1.0] md:text-7xl">
            HEAR THE UNSEEN.
          </h1>
          <p className="mt-5 max-w-xl text-[16px] leading-relaxed text-[#D9D7D0]/85">
            Architectural sound instruments designed for residential living. Explore each system,
            inspect material finishes, and review verified acoustic specifications.
          </p>
        </header>

        <div className="divide-y divide-[#F0EEE8]/10">
          {CATALOG_PRODUCTS.map((product) => {
            const finish = selectedFinishes[product.id] ?? product.defaultFinish;
            const swatch = FINISH_SWATCHES[finish];
            return (
              <article
                key={product.id}
                className="grid gap-8 py-12 md:grid-cols-12 md:items-center"
              >
                <div className="md:col-span-5">
                  <div
                    className="flex h-52 flex-col justify-between border border-[#F0EEE8]/10 p-6"
                    style={{
                      background: `radial-gradient(circle at 30% 25%, ${swatch.chassisHex} 0%, #111619 88%)`,
                    }}
                  >
                    <span className="font-spec text-[12px] text-[#84999B]">{product.sku}</span>
                    <span className="text-[13px] text-[#D9D7D0]">{swatch.name}</span>
                  </div>
                </div>

                <div className="md:col-span-7">
                  <p className="text-[13px] text-[#84999B]">{product.categoryLabel}</p>
                  <h2 className="mt-1 text-lg font-medium text-[#D9D7D0]">{product.name}</h2>
                  <p className="font-editorial mt-1 text-3xl text-[#F0EEE8]">
                    {product.editorialHeadline}
                  </p>
                  <p className="mt-3 max-w-[46ch] text-[15px] leading-relaxed text-[#D9D7D0]/85">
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
                          className={`h-4 w-4 rounded-full ${
                            fid === finish
                              ? 'scale-125 ring-1 ring-[#F0EEE8] ring-offset-2 ring-offset-[#111619]'
                              : 'opacity-70'
                          }`}
                          style={{ backgroundColor: sw.chassisHex }}
                        />
                      );
                    })}
                  </div>

                  <div className="mt-6 flex items-center gap-6">
                    <span className="font-spec text-lg text-[#F0EEE8]">
                      ${product.price.toLocaleString()}
                    </span>
                    <button
                      type="button"
                      onClick={() => onAddToBag(product.id, finish)}
                      className="bg-[#F0EEE8] px-5 py-2 text-[13px] font-medium text-[#111619]"
                    >
                      Reserve
                    </button>
                    <button
                      type="button"
                      onClick={() => onOpenSpecs(product)}
                      className="text-[13px] text-[#D9D7D0] underline-offset-4 hover:underline"
                    >
                      Technical sheet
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
