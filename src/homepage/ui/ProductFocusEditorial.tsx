import { useRef } from 'react';
import {
  RotateCcw,
  ZoomIn,
  ZoomOut,
  Heart,
  SlidersHorizontal,
  ArrowDown,
  Sparkles,
} from 'lucide-react';
import {
  CatalogProduct,
  FinishId,
  FINISH_SWATCHES,
  PRODUCT_MAP,
  ROOM_PRODUCT_PLACEMENTS,
} from '../../catalog/products';
import { installationSound } from '../../audio/installationSound';
import {
  adjustProductOrbit,
  adjustProductZoom,
  applyAnglePreset,
  InspectionAnglePreset,
  resetProductInspection,
  scrollToClosing,
  scrollToStop,
  TimelineSnapshot,
} from '../timeline/assemblyController';

interface ProductFocusEditorialProps {
  timeline: TimelineSnapshot;
  selectedFinishes: Record<string, FinishId>;
  onSelectFinish: (productId: string, finish: FinishId) => void;
  onAddToBag: (productId: string, finish: FinishId) => void;
  onOpenSpecs: (product: CatalogProduct) => void;
  savedIds: string[];
  onToggleSaved: (productId: string) => void;
}

export function ProductFocusEditorial({
  timeline,
  selectedFinishes,
  onSelectFinish,
  onAddToBag,
  onOpenSpecs,
  savedIds,
  onToggleSaved,
}: ProductFocusEditorialProps) {
  const dragState = useRef<{
    active: boolean;
    pointerId: number;
    lastX: number;
    lastY: number;
  }>({
    active: false,
    pointerId: -1,
    lastX: 0,
    lastY: 0,
  });

  if (timeline.phase !== 'ready' || timeline.activeStopIndex < 0) {
    return null;
  }

  const placement = ROOM_PRODUCT_PLACEMENTS[timeline.activeStopIndex];
  if (!placement) return null;

  const product = PRODUCT_MAP[placement.productId];
  if (!product) return null;

  const activeFinish = selectedFinishes[product.id] ?? product.defaultFinish;
  const activeSwatch = FINISH_SWATCHES[activeFinish];
  const isSaved = savedIds.includes(product.id);
  const nextStopIndex = placement.stopIndex + 1;
  const hasNextStop = nextStopIndex < ROOM_PRODUCT_PLACEMENTS.length;

  // Compatible room companion (if present in the 5-product room)
  const compatibleRoomPlacement = ROOM_PRODUCT_PLACEMENTS.find((p) =>
    product.compatibleIds.includes(p.productId)
  );
  const compatibleProduct = compatibleRoomPlacement
    ? PRODUCT_MAP[compatibleRoomPlacement.productId]
    : product.compatibleIds[0]
      ? PRODUCT_MAP[product.compatibleIds[0]]
      : null;

  return (
    <div
      data-testid={`product-focus-${product.id}`}
      className="pointer-events-none fixed inset-0 z-20 flex flex-col justify-between pt-16 md:flex-row md:items-center md:pt-20"
    >
      {/* =====================================================================
          LEFT SIDE: INTERACTIVE 3D PRODUCT STAGE
          Allows direct 360° pointer/touch drag rotation, presets, and bounded zoom
          while NEVER trapping native vertical page scroll!
          ===================================================================== */}
      <div className="relative flex h-[44vh] w-full flex-col justify-end px-5 pb-3 md:h-full md:w-[53%] md:px-10 md:pb-9">
        {/* Transparent drag surface over Left 3D product (`touch-action: pan-y` preserves smooth vertical page scroll on touch!) */}
        <div
          data-testid="left-product-stage"
          role="application"
          aria-label={`Interactive 3D view of ${product.name}. Drag horizontally to rotate 360 degrees.`}
          tabIndex={0}
          style={{ touchAction: 'pan-y' }}
          onKeyDown={(e) => {
            if (e.key === 'ArrowLeft') adjustProductOrbit(-0.22, 0);
            if (e.key === 'ArrowRight') adjustProductOrbit(0.22, 0);
            if (e.key === '+') adjustProductZoom(-0.08);
            if (e.key === '-') adjustProductZoom(0.08);
            if (e.key === '0') resetProductInspection();
          }}
          onWheel={(e) => {
            // Only zoom on Alt/Ctrl+Wheel so standard two-finger / wheel page scrolling is 100% uninterrupted
            if (e.altKey || e.ctrlKey) {
              e.preventDefault();
              adjustProductZoom(e.deltaY > 0 ? 0.06 : -0.06);
            }
          }}
          onPointerDown={(e) => {
            dragState.current = {
              active: true,
              pointerId: e.pointerId,
              lastX: e.clientX,
              lastY: e.clientY,
            };
            (e.currentTarget as HTMLElement).setPointerCapture(e.pointerId);
          }}
          onPointerMove={(e) => {
            if (!dragState.current.active || dragState.current.pointerId !== e.pointerId) return;
            const dx = e.clientX - dragState.current.lastX;
            const dy = e.clientY - dragState.current.lastY;
            dragState.current.lastX = e.clientX;
            dragState.current.lastY = e.clientY;
            adjustProductOrbit(dx * 0.011, dy * 0.005);
          }}
          onPointerUp={(e) => {
            if (dragState.current.pointerId === e.pointerId) {
              dragState.current.active = false;
            }
          }}
          onPointerCancel={() => {
            dragState.current.active = false;
          }}
          className="pointer-events-auto absolute inset-x-4 top-4 bottom-16 cursor-grab rounded-2xl active:cursor-grabbing md:inset-x-8 md:top-10 md:bottom-22"
        />

        {/* Subtle Left-Stage Inspection Controls Bar */}
        <div className="pointer-events-auto relative z-10 flex flex-wrap items-center gap-1.5 self-start rounded-full border border-white/12 bg-[#141311]/82 px-2.5 py-1.5 backdrop-blur-md">
          <span className="font-telemetry hidden px-2 text-[10px] tracking-[0.14em] uppercase text-[#9c9386] sm:inline">
            Drag 360°
          </span>

          {(
            [
              ['room', 'Room'],
              ['front', 'Front'],
              ['craft', '3/4 Craft'],
              ['rear', 'Rear'],
            ] as [InspectionAnglePreset, string][]
          ).map(([preset, label]) => (
            <button
              key={preset}
              type="button"
              data-testid={`angle-${preset}`}
              onClick={() => applyAnglePreset(preset)}
              className={`rounded-full px-2.5 py-1 text-[11px] transition-colors ${
                timeline.activeAnglePreset === preset
                  ? 'bg-[#f2ede4] font-medium text-[#11100f]'
                  : 'text-[#bfb7aa] hover:bg-white/8 hover:text-[#f2ede4]'
              }`}
            >
              {label}
            </button>
          ))}

          <div className="mx-0.5 h-3.5 w-px bg-white/12" />

          <button
            type="button"
            data-testid="zoom-in-btn"
            onClick={() => adjustProductZoom(-0.10)}
            className="rounded-full p-1.5 text-[#cfc7ba] transition-colors hover:bg-white/10 hover:text-[#f2ede4]"
            aria-label="Zoom closer to product"
            title="Zoom in"
          >
            <ZoomIn className="h-3.5 w-3.5" />
          </button>
          <button
            type="button"
            data-testid="zoom-out-btn"
            onClick={() => adjustProductZoom(0.10)}
            className="rounded-full p-1.5 text-[#cfc7ba] transition-colors hover:bg-white/10 hover:text-[#f2ede4]"
            aria-label="Zoom out from product"
            title="Zoom out"
          >
            <ZoomOut className="h-3.5 w-3.5" />
          </button>

          {timeline.isInspecting && (
            <button
              type="button"
              data-testid="reset-view-btn"
              onClick={() => resetProductInspection()}
              className="flex items-center gap-1 rounded-full border border-[#e4c391]/40 bg-[#e4c391]/12 px-2.5 py-1 text-[11px] text-[#e4c391] hover:bg-[#e4c391]/20"
            >
              <RotateCcw className="h-3 w-3" />
              Reset
            </button>
          )}
        </div>
      </div>

      {/* =====================================================================
          RIGHT SIDE: EDITORIAL PRODUCT FOLIO & LIVE FINISH CONFIGURATOR
          ===================================================================== */}
      <aside
        aria-label={`${product.name} editorial specification`}
        className="pointer-events-auto w-full px-4 pb-4 md:w-[46%] md:max-w-[530px] md:pr-10 md:pl-4 md:pb-0"
      >
        <div className="alpha-folio-panel max-h-[52vh] overflow-y-auto rounded-2xl p-5 md:max-h-[85vh] md:p-6">
          {/* Chapter Meta & Architectural Zone */}
          <div className="flex items-center justify-between gap-2 border-b border-white/10 pb-2.5">
            <div className="flex items-center gap-2.5">
              <span className="font-telemetry whitespace-nowrap text-[11px] font-medium tracking-[0.16em] text-[#e4c391]">
                {placement.stopLabel}
              </span>
              <span className="h-3 w-px bg-white/15" />
              <span className="font-telemetry text-[10px] tracking-[0.12em] uppercase text-[#a69d90]">
                {placement.architecturalZone}
              </span>
            </div>

            {product.badge && (
              <span className="font-telemetry shrink-0 rounded-full border border-[#e4c391]/30 bg-[#e4c391]/10 px-2.5 py-0.5 text-[9px] tracking-[0.14em] uppercase text-[#e4c391]">
                {product.badge}
              </span>
            )}
          </div>

          {/* Product Name, Editorial Headline & Verified Price */}
          <div className="mt-3 flex items-start justify-between gap-4">
            <div>
              <p className="font-telemetry text-[10px] tracking-[0.18em] uppercase text-[#9c9386]">
                {product.categoryLabel} · {product.sku}
              </p>
              <h2
                data-testid="focused-product-name"
                className="font-display mt-0.5 text-xl font-semibold tracking-[-0.02em] text-[#f2ede4] md:text-[26px]"
              >
                {product.name}
              </h2>
            </div>

            <div className="shrink-0 text-right">
              <div
                data-testid="focused-product-price"
                className="font-telemetry text-xl font-medium text-[#f2ede4] md:text-2xl"
              >
                ${product.price.toLocaleString()}
              </div>
              {product.compareAtPrice && (
                <div className="font-telemetry text-xs text-[#888075] line-through">
                  ${product.compareAtPrice.toLocaleString()}
                </div>
              )}
            </div>
          </div>

          <p className="font-editorial mt-1.5 text-[20px] leading-[1.20] italic text-[#dfd6c7] md:text-[22px]">
            {product.editorialHeadline}
          </p>

          <p className="mt-2 text-[12.5px] leading-[1.56] text-[#b8afa2]">
            {product.description}
          </p>

          {/* Live Material Finish Selector (Updates Real 3D GLB Immediately) */}
          <div className="mt-3.5 border-t border-white/10 pt-3">
            <div className="flex items-center justify-between text-xs">
              <span className="font-telemetry text-[10px] tracking-[0.16em] uppercase text-[#9c9386]">
                Anodized Finish
              </span>
              <span
                data-testid="active-finish-label"
                className="font-medium text-[#f2ede4]"
              >
                {activeSwatch.name}{' '}
                <span className="font-telemetry text-[10px] text-[#9c9386]">
                  ({activeSwatch.code})
                </span>
              </span>
            </div>

            <div className="mt-2.5 flex items-center gap-2.5">
              {product.availableFinishes.map((finId) => {
                const sw = FINISH_SWATCHES[finId];
                const selected = finId === activeFinish;
                return (
                  <button
                    key={finId}
                    type="button"
                    data-testid={`finish-swatch-${finId}`}
                    onClick={() => {
                      installationSound.triggerUiTick(740);
                      onSelectFinish(product.id, finId);
                    }}
                    aria-label={`Select ${sw.name} finish`}
                    aria-pressed={selected}
                    className={`group relative flex h-8 w-8 items-center justify-center rounded-full border transition-all ${
                      selected
                        ? 'scale-105 border-[#f2ede4] ring-2 ring-[#e4c391]/40'
                        : 'border-white/20 opacity-80 hover:opacity-100'
                    }`}
                  >
                    <span
                      className="h-5.5 w-5.5 rounded-full shadow-inner"
                      style={{
                        background: `linear-gradient(135deg, ${sw.chassisHex} 55%, ${sw.accentHex} 100%)`,
                      }}
                    />
                  </button>
                );
              })}
            </div>
            <p className="mt-1.5 text-[11px] text-[#948b7f]">{activeSwatch.materialNote}</p>
          </div>

          {/* Verified Acoustic Specifications Matrix */}
          <dl className="mt-4 grid grid-cols-2 gap-2.5 border-t border-white/10 pt-4 text-xs">
            <div className="rounded-lg bg-white/[0.03] px-3 py-2">
              <dt className="font-telemetry text-[9px] tracking-[0.16em] uppercase text-[#8f877b]">
                Amplification
              </dt>
              <dd className="mt-0.5 font-medium text-[#eae3d7]">{product.powerOutput}</dd>
            </div>
            <div className="rounded-lg bg-white/[0.03] px-3 py-2">
              <dt className="font-telemetry text-[9px] tracking-[0.16em] uppercase text-[#8f877b]">
                Frequency Range
              </dt>
              <dd className="mt-0.5 font-medium text-[#eae3d7]">{product.frequencyResponse}</dd>
            </div>
            <div className="rounded-lg bg-white/[0.03] px-3 py-2">
              <dt className="font-telemetry text-[9px] tracking-[0.16em] uppercase text-[#8f877b]">
                Dimensions · Mass
              </dt>
              <dd className="font-telemetry mt-0.5 text-[11px] text-[#eae3d7]">
                {product.dimensions} · {product.weight}
              </dd>
            </div>
            <div className="rounded-lg bg-white/[0.03] px-3 py-2">
              <dt className="font-telemetry text-[9px] tracking-[0.16em] uppercase text-[#8f877b]">
                Power & Protection
              </dt>
              <dd className="mt-0.5 font-medium text-[#eae3d7]">{product.powerSource}</dd>
            </div>
          </dl>

          {/* Verified System Pairing Link */}
          {compatibleProduct && (
            <div className="mt-3 flex items-center justify-between rounded-lg border border-white/8 bg-white/[0.02] px-3 py-2 text-[11px] text-[#bfb7aa]">
              <span className="flex items-center gap-1.5">
                <Sparkles className="h-3.5 w-3.5 text-[#e4c391]" />
                System pairing: <strong className="text-[#f2ede4]">{compatibleProduct.name}</strong>
              </span>
              {compatibleRoomPlacement && (
                <button
                  type="button"
                  onClick={() => scrollToStop(compatibleRoomPlacement.stopIndex)}
                  className="font-telemetry text-[10px] tracking-[0.1em] uppercase text-[#e4c391] underline-offset-4 hover:underline"
                >
                  Locate in Room →
                </button>
              )}
            </div>
          )}

          {/* Primary Purchase & Specification Actions */}
          <div className="mt-5 flex flex-wrap items-center gap-2.5">
            <button
              type="button"
              data-testid="add-to-bag-btn"
              onClick={() => {
                installationSound.triggerUiTick(820);
                onAddToBag(product.id, activeFinish);
              }}
              className="flex-1 rounded-full bg-[#f2ede4] px-5 py-3 text-[12px] font-semibold tracking-[0.12em] uppercase text-[#11100f] transition-all hover:bg-[#e4c391]"
            >
              Add to Residence Bag — ${product.price.toLocaleString()}
            </button>

            <button
              type="button"
              data-testid="open-specs-btn"
              onClick={() => onOpenSpecs(product)}
              className="flex items-center gap-1.5 rounded-full border border-white/16 bg-white/[0.04] px-4 py-3 text-[11px] font-medium tracking-[0.1em] uppercase text-[#eae3d7] transition-colors hover:border-white/35 hover:bg-white/[0.08]"
            >
              <SlidersHorizontal className="h-3.5 w-3.5" />
              Specs
            </button>

            <button
              type="button"
              onClick={() => onToggleSaved(product.id)}
              aria-label={isSaved ? 'Remove from saved' : 'Save product'}
              aria-pressed={isSaved}
              className={`rounded-full border p-3 transition-colors ${
                isSaved
                  ? 'border-[#e4c391] bg-[#e4c391]/15 text-[#e4c391]'
                  : 'border-white/16 bg-white/[0.04] text-[#cfc7ba] hover:border-white/35'
              }`}
            >
              <Heart className={`h-4 w-4 ${isSaved ? 'fill-current' : ''}`} />
            </button>
          </div>

          {/* Explicit Next Stop / Return to Scroll Journey Control */}
          <div className="mt-4 flex items-center justify-between border-t border-white/8 pt-3 text-[11px] text-[#9c9386]">
            <span>Scroll naturally or advance to next acoustic zone</span>
            <button
              type="button"
              data-testid="next-journey-stop-btn"
              onClick={() => {
                resetProductInspection();
                if (hasNextStop) {
                  scrollToStop(nextStopIndex);
                } else {
                  scrollToClosing();
                }
              }}
              className="font-telemetry flex items-center gap-1 text-[10px] tracking-[0.14em] uppercase text-[#e4c391] hover:text-[#f2ede4]"
            >
              {hasNextStop
                ? `Next · 0${nextStopIndex + 1}`
                : 'Complete Catalog'}
              <ArrowDown className="h-3 w-3" />
            </button>
          </div>
        </div>
      </aside>
    </div>
  );
}
