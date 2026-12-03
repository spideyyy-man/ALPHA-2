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
      className="min-h-screen bg-[#10152B] px-6 pt-28 pb-24 text-[#E8ECF5] md:px-14"
    >
      <div className="mx-auto max-w-5xl">
        <header className="border-b border-[#E8ECF5]/12 pb-14">
          <p className="text-[13px] font-medium tracking-[0.22em] uppercase text-[#50D9E8]">
            ALPHA — EDITORIAL EDITION
          </p>
          <h1 className="alpha-opening-title mt-4 text-[#E8ECF5]">
            HEAR THE UNSEEN.
          </h1>
          <p className="mt-5 max-w-xl text-[17px] leading-relaxed text-[#C8D3EC]">
            Future-facing spatial sound instruments engineered for architectural clarity.
            Explore each system, inspect material finishes, and review verified acoustic
            specifications.
          </p>
        </header>

        <div className="divide-y divide-[#E8ECF5]/10">
          {CATALOG_PRODUCTS.map((product) => {
            const finish = selectedFinishes[product.id] ?? product.defaultFinish;
            const swatch = FINISH_SWATCHES[finish];
            return (
              <article
                key={product.id}
                className="grid gap-10 py-14 md:grid-cols-12 md:items-center"
              >
                <div className="md:col-span-5">
                  <div className="relative aspect-[16/11] overflow-hidden border border-[#E8ECF5]/12 bg-[#141B38]">
                    <img
                      src={product.studioPortraits.primary}
                      alt={product.name}
                      loading="lazy"
                      className="h-full w-full object-cover"
                    />
                    <span className="font-spec absolute bottom-3 left-3 bg-[#0C1024]/85 px-2.5 py-1 text-[11px] text-[#50D9E8]">
                      {product.sku} · {swatch.name}
                    </span>
                  </div>
                </div>

                <div className="md:col-span-7">
                  <p className="text-[13.5px] font-medium tracking-[0.08em] uppercase text-[#50D9E8]">
                    {product.categoryLabel}
                  </p>
                  <h2 className="mt-1.5 text-xl font-medium text-[#C8D3EC]">{product.name}</h2>
                  <p className="alpha-editorial-headline mt-2 text-[#E8ECF5]">
                    {product.editorialHeadline}
                  </p>
                  <p className="mt-4 max-w-[44ch] text-[16.5px] leading-relaxed text-[#BFCBE8]">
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
                          className={`h-4.5 w-4.5 rounded-full border border-white/15 ${
                            fid === finish
                              ? 'scale-125 ring-1.5 ring-[#D5F36A] ring-offset-2 ring-offset-[#10152B]'
                              : 'opacity-75'
                          }`}
                          style={{ backgroundColor: sw.chassisHex }}
                        />
                      );
                    })}
                  </div>

                  <div className="mt-7 flex items-center gap-7">
                    <span className="font-sans-brand text-2xl font-medium tabular-nums text-[#E8ECF5]">
                      ${product.price.toLocaleString()}
                    </span>
                    <button
                      type="button"
                      onClick={() => onAddToBag(product.id, finish)}
                      className="bg-[#405CFF] px-6 py-2.5 text-[14px] font-medium text-[#E8ECF5] hover:bg-[#526CFF]"
                    >
                      Reserve
                    </button>
                    <button
                      type="button"
                      onClick={() => onOpenSpecs(product)}
                      className="text-[14px] text-[#C8D3EC] underline-offset-4 hover:text-[#50D9E8] hover:underline"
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
