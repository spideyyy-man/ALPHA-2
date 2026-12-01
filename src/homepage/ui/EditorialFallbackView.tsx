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
      className="min-h-screen bg-[#0D0F11] px-6 pt-28 pb-24 text-[#F5F1E9] md:px-14"
    >
      <div className="mx-auto max-w-5xl">
        <header className="border-b border-[#F5F1E9]/12 pb-14">
          <p className="text-[13px] font-medium tracking-[0.22em] uppercase text-[#C7BCA9]">
            ALPHA — EDITORIAL EDITION
          </p>
          <h1 className="alpha-opening-title mt-4 text-[#F5F1E9]">
            HEAR THE UNSEEN.
          </h1>
          <p className="mt-5 max-w-xl text-[17px] leading-relaxed text-[#DDD6CA]">
            Architectural sound instruments designed for residential living. Explore each system,
            inspect material finishes, and review verified acoustic specifications.
          </p>
        </header>

        <div className="divide-y divide-[#F5F1E9]/10">
          {CATALOG_PRODUCTS.map((product) => {
            const finish = selectedFinishes[product.id] ?? product.defaultFinish;
            const swatch = FINISH_SWATCHES[finish];
            return (
              <article
                key={product.id}
                className="grid gap-10 py-14 md:grid-cols-12 md:items-center"
              >
                <div className="md:col-span-5">
                  <div className="relative aspect-[16/11] overflow-hidden border border-[#F5F1E9]/12 bg-[#111316]">
                    <img
                      src={product.studioPortraits.primary}
                      alt={product.name}
                      loading="lazy"
                      className="h-full w-full object-cover"
                    />
                    <span className="font-spec absolute bottom-3 left-3 bg-[#0D0F11]/80 px-2.5 py-1 text-[11px] text-[#C7BCA9]">
                      {product.sku} · {swatch.name}
                    </span>
                  </div>
                </div>

                <div className="md:col-span-7">
                  <p className="text-[13.5px] font-medium tracking-[0.08em] uppercase text-[#C7BCA9]">
                    {product.categoryLabel}
                  </p>
                  <h2 className="mt-1.5 text-xl font-medium text-[#EAE4D9]">{product.name}</h2>
                  <p className="alpha-editorial-headline mt-2 text-[#F5F1E9]">
                    {product.editorialHeadline}
                  </p>
                  <p className="mt-4 max-w-[44ch] text-[16.5px] leading-relaxed text-[#DDD6CA]">
                    {product.description}
                  </p>

                  <div className="mt-6 flex items-center gap-3">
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
                              ? 'scale-125 ring-1 ring-[#F5F1E9] ring-offset-2 ring-offset-[#0D0F11]'
                              : 'opacity-70'
                          }`}
                          style={{ backgroundColor: sw.chassisHex }}
                        />
                      );
                    })}
                  </div>

                  <div className="mt-7 flex items-center gap-7">
                    <span className="font-sans-brand text-2xl font-medium text-[#F5F1E9]">
                      ${product.price.toLocaleString()}
                    </span>
                    <button
                      type="button"
                      onClick={() => onAddToBag(product.id, finish)}
                      className="bg-[#F5F1E9] px-6 py-2.5 text-[14px] font-medium text-[#0D0F11]"
                    >
                      Reserve
                    </button>
                    <button
                      type="button"
                      onClick={() => onOpenSpecs(product)}
                      className="text-[14px] text-[#DDD6CA] underline-offset-4 hover:underline"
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
