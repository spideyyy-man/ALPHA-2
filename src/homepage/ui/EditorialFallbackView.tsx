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
      className="min-h-screen bg-[#141312] px-6 pt-28 pb-24 text-[#F4EFE6] md:px-14"
    >
      <div className="mx-auto max-w-5xl">
        <header className="border-b border-[#F4EFE6]/12 pb-14">
          <p className="text-[13px] font-medium tracking-[0.22em] uppercase text-[#D6BC96]">
            ALPHA — EDITORIAL EDITION
          </p>
          <h1 className="alpha-opening-title mt-4 text-[#F4EFE6]">
            HEAR THE UNSEEN.
          </h1>
          <p className="mt-5 max-w-xl text-[17px] leading-relaxed text-[#D8D0C3]">
            Architectural sound instruments engineered with CNC billet alloys, oiled smoked walnut,
            and honed mineral surfaces. Explore each system, inspect finishes, and review verified
            acoustic specifications.
          </p>
        </header>

        <div className="divide-y divide-[#F4EFE6]/10">
          {CATALOG_PRODUCTS.map((product) => {
            const finish = selectedFinishes[product.id] ?? product.defaultFinish;
            const swatch = FINISH_SWATCHES[finish];
            return (
              <article
                key={product.id}
                className="grid gap-10 py-14 md:grid-cols-12 md:items-center"
              >
                <div className="md:col-span-5">
                  <div className="relative aspect-[16/11] overflow-hidden border border-[#F4EFE6]/12 bg-[#1D1B19]">
                    <img
                      src={product.studioPortraits.primary}
                      alt={product.name}
                      loading="lazy"
                      className="h-full w-full object-cover"
                    />
                    <span className="font-spec absolute bottom-3 left-3 bg-[#141312]/88 px-2.5 py-1 text-[11px] text-[#D6BC96]">
                      {product.sku} · {swatch.name}
                    </span>
                  </div>
                </div>

                <div className="md:col-span-7">
                  <p className="text-[13.5px] font-medium tracking-[0.08em] uppercase text-[#D6BC96]">
                    {product.categoryLabel}
                  </p>
                  <h2 className="mt-1.5 text-xl font-medium text-[#D8D0C3]">{product.name}</h2>
                  <p className="alpha-editorial-headline mt-2 text-[#F4EFE6]">
                    {product.editorialHeadline}
                  </p>
                  <p className="mt-4 max-w-[44ch] text-[16.5px] leading-relaxed text-[#D0C8BC]">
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
                          className={`h-4.5 w-4.5 rounded-full border border-white/20 ${
                            fid === finish
                              ? 'scale-125 ring-1.5 ring-[#D6BC96] ring-offset-2 ring-offset-[#141312]'
                              : 'opacity-75'
                          }`}
                          style={{ backgroundColor: sw.chassisHex }}
                        />
                      );
                    })}
                  </div>

                  <div className="mt-7 flex items-center gap-7">
                    <span className="font-sans-brand text-2xl font-medium tabular-nums text-[#F4EFE6]">
                      ${product.price.toLocaleString()}
                    </span>
                    <button
                      type="button"
                      onClick={() => onAddToBag(product.id, finish)}
                      className="bg-[#EAE3D5] px-6 py-2.5 text-[14px] font-medium text-[#141312] hover:bg-[#F7F2E9]"
                    >
                      Reserve
                    </button>
                    <button
                      type="button"
                      onClick={() => onOpenSpecs(product)}
                      className="text-[14px] text-[#D8D0C3] underline-offset-4 hover:text-[#D6BC96] hover:underline"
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
