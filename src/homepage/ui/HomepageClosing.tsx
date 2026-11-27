import { ArrowUpRight, RotateCcw, ShoppingBag } from 'lucide-react';
import {
  CatalogProduct,
  CLOSING_DISCOVERY_PRODUCTS,
  FinishId,
  FINISH_SWATCHES,
  ROOM_PRODUCT_PLACEMENTS,
  PRODUCT_MAP,
} from '../../catalog/products';
import {
  scrollToStop,
  startIntroAndAssembly,
  TimelineSnapshot,
} from '../timeline/assemblyController';
import { FutureDestinationId } from './HeaderBar';

interface HomepageClosingProps {
  timeline: TimelineSnapshot;
  selectedFinishes: Record<string, FinishId>;
  onSelectFinish: (productId: string, finish: FinishId) => void;
  onAddToBag: (productId: string, finish: FinishId) => void;
  onOpenSpecs: (product: CatalogProduct) => void;
  onOpenDestination: (dest: FutureDestinationId) => void;
  onOpenBag: () => void;
}

export function HomepageClosing({
  timeline,
  selectedFinishes,
  onSelectFinish,
  onAddToBag,
  onOpenSpecs,
  onOpenDestination,
  onOpenBag,
}: HomepageClosingProps) {
  const active = timeline.phase === 'ready' && timeline.isClosingSection;

  return (
    <section
      data-testid="homepage-closing"
      aria-label="ALPHA Complete Catalog & Destinations"
      className={`fixed inset-x-0 bottom-0 z-25 max-h-[86vh] overflow-y-auto px-4 pb-6 pt-12 transition-all duration-700 md:px-10 md:pb-9 ${
        active
          ? 'pointer-events-auto translate-y-0 opacity-100'
          : 'pointer-events-none translate-y-8 opacity-0'
      }`}
    >
      <div className="alpha-folio-panel mx-auto max-w-[1360px] rounded-3xl p-6 md:p-9">
        {/* Top Closing Statement Consistent with Opening Identity */}
        <div className="flex flex-col justify-between gap-6 border-b border-white/10 pb-7 lg:flex-row lg:items-end">
          <div>
            <p className="font-telemetry text-[10px] tracking-[0.28em] uppercase text-[#e4c391]">
              ALPHA — HEAR THE UNSEEN.
            </p>
            <h2 className="font-editorial mt-2 text-3xl leading-[1.06] text-[#f2ede4] md:text-5xl">
              Engineered for architectural permanence.
            </h2>
            <p className="mt-2 max-w-xl text-sm text-[#b4aba0]">
              Revisit any of the five installed residence systems above, or explore the remaining
              three instruments from the complete eight-product ALPHA acoustic line.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <button
              type="button"
              onClick={() => scrollToStop(0)}
              className="rounded-full border border-white/18 bg-white/[0.04] px-4 py-2.5 text-[11px] font-medium tracking-[0.12em] uppercase text-[#f2ede4] hover:border-white/35"
            >
              Revisit Room Systems
            </button>
            <button
              type="button"
              onClick={() => {
                window.scrollTo({ top: 0, behavior: 'auto' });
                startIntroAndAssembly(false);
              }}
              className="flex items-center gap-1.5 rounded-full border border-white/18 bg-white/[0.04] px-4 py-2.5 text-[11px] font-medium tracking-[0.12em] uppercase text-[#cfc7ba] hover:border-white/35 hover:text-[#f2ede4]"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              Replay Assembly
            </button>
            <button
              type="button"
              onClick={onOpenBag}
              className="flex items-center gap-2 rounded-full bg-[#f2ede4] px-5 py-2.5 text-[11px] font-semibold tracking-[0.12em] uppercase text-[#11100f] hover:bg-[#e4c391]"
            >
              <ShoppingBag className="h-3.5 w-3.5" />
              Residence Bag
            </button>
          </div>
        </div>

        {/* Remaining 3 Extended Catalog Systems (Zero Extra GLB Overhead) */}
        <div className="mt-6">
          <div className="mb-3 flex items-center justify-between">
            <span className="font-telemetry text-[10px] tracking-[0.2em] uppercase text-[#9c9386]">
              Extended Catalog · Studio, High-SPL & Everyday Carry
            </span>
            <span className="font-telemetry text-[10px] text-[#9c9386]">
              8 Verified ALPHA Instruments Total
            </span>
          </div>

          <div className="grid gap-4 md:grid-cols-3">
            {CLOSING_DISCOVERY_PRODUCTS.map((prod) => {
              const fin = selectedFinishes[prod.id] ?? prod.defaultFinish;
              return (
                <div
                  key={prod.id}
                  data-testid={`closing-card-${prod.id}`}
                  className="flex flex-col justify-between rounded-2xl border border-white/10 bg-white/[0.025] p-5 transition-colors hover:border-white/20"
                >
                  <div>
                    <div className="flex items-center justify-between text-xs">
                      <span className="font-telemetry text-[10px] tracking-[0.14em] uppercase text-[#9c9386]">
                        {prod.categoryLabel}
                      </span>
                      <span className="font-telemetry text-base font-medium text-[#f2ede4]">
                        ${prod.price.toLocaleString()}
                      </span>
                    </div>

                    <h3 className="font-display mt-1.5 text-lg font-semibold text-[#f2ede4]">
                      {prod.name}
                    </h3>
                    <p className="mt-1 text-xs leading-relaxed text-[#b4aba0]">
                      {prod.shortSpec}
                    </p>

                    <div className="mt-3 flex items-center gap-2">
                      {prod.availableFinishes.map((fid) => {
                        const sw = FINISH_SWATCHES[fid];
                        const isSel = fid === fin;
                        return (
                          <button
                            key={fid}
                            type="button"
                            onClick={() => onSelectFinish(prod.id, fid)}
                            aria-label={`${prod.name} in ${sw.name}`}
                            className={`h-5 w-5 rounded-full border ${
                              isSel ? 'border-[#f2ede4] scale-110' : 'border-white/20 opacity-75'
                            }`}
                            style={{ backgroundColor: sw.chassisHex }}
                          />
                        );
                      })}
                    </div>
                  </div>

                  <div className="mt-4 flex items-center gap-2 pt-2">
                    <button
                      type="button"
                      onClick={() => onAddToBag(prod.id, fin)}
                      className="flex-1 rounded-full border border-[#e4c391]/40 bg-[#e4c391]/12 py-2 text-[11px] font-medium tracking-[0.1em] uppercase text-[#f2ede4] hover:bg-[#e4c391] hover:text-[#11100f]"
                    >
                      Add — ${prod.price.toLocaleString()}
                    </button>
                    <button
                      type="button"
                      onClick={() => onOpenSpecs(prod)}
                      className="rounded-full border border-white/14 px-3.5 py-2 text-[11px] text-[#cfc7ba] hover:border-white/35 hover:text-[#f2ede4]"
                    >
                      Details
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Quick Room Index + Future ALPHA 2.0 Destinations Footer */}
        <div className="mt-6 flex flex-col justify-between gap-4 border-t border-white/10 pt-5 text-xs md:flex-row md:items-center">
          <div className="flex flex-wrap items-center gap-x-4 gap-y-1.5 text-[#9c9386]">
            <span className="font-telemetry text-[10px] uppercase text-[#e4c391]">
              In This Room:
            </span>
            {ROOM_PRODUCT_PLACEMENTS.map((p) => (
              <button
                key={p.productId}
                type="button"
                onClick={() => scrollToStop(p.stopIndex)}
                className="hover:text-[#f2ede4]"
              >
                {PRODUCT_MAP[p.productId]?.name.replace('ALPHA ', '')}
              </button>
            ))}
          </div>

          <div className="flex flex-wrap items-center gap-4">
            {(
              [
                ['collections', 'Explore Collections'],
                ['studio', 'ALPHA Studio'],
                ['engineering', 'Acoustic Engineering'],
                ['story', 'Brand Story'],
              ] as [FutureDestinationId, string][]
            ).map(([id, label]) => (
              <button
                key={id}
                type="button"
                onClick={() => onOpenDestination(id)}
                className="flex items-center gap-1 font-medium text-[#cfc7ba] hover:text-[#e4c391]"
              >
                {label}
                <ArrowUpRight className="h-3.5 w-3.5" />
              </button>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
