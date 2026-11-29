import { useRef } from 'react';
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
  resetProductInspection,
  TimelineSnapshot,
} from '../timeline/assemblyController';

interface ProductFocusEditorialProps {
  timeline: TimelineSnapshot;
  selectedFinishes: Record<string, FinishId>;
  onSelectFinish: (productId: string, finish: FinishId) => void;
  onAddToBag: (productId: string, finish: FinishId) => void;
  onOpenSpecs: (product: CatalogProduct) => void;
}

function clamp01(v: number): number {
  return Math.max(0, Math.min(1, v));
}

export function ProductFocusEditorial({
  timeline,
  selectedFinishes,
  onSelectFinish,
  onAddToBag,
  onOpenSpecs,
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

  // Part 7: Center-Origin Staggered Entrance & Masked Disassembly Exit
  // gather: 0 -> 1 as camera settles onto product; exit: 0 -> 1 as camera departs to next product
  const g = timeline.infoGatherProgress;
  const x = timeline.infoExitProgress;

  // Staggered stage weights (0..1)
  const idReveal = clamp01(g / 0.32) * (1 - clamp01(x / 0.65));
  const headlineReveal = clamp01((g - 0.10) / 0.42) * (1 - clamp01(x / 0.75));
  const surfaceGather = clamp01((g - 0.24) / 0.48) * (1 - clamp01((x - 0.10) / 0.85));
  const copyReveal = clamp01((g - 0.36) / 0.44) * (1 - clamp01(x / 0.70));
  const detailsReveal = clamp01((g - 0.54) / 0.44) * (1 - clamp01(x / 0.60));

  const surfaceClass =
    placement.editorialTone === 'mineral-light'
      ? 'alpha-editorial-surface-light'
      : 'alpha-editorial-surface';

  const clipInsetPct = Math.round((1 - surfaceGather) * 46);

  return (
    <div
      data-testid={`product-focus-${product.id}`}
      className="pointer-events-none fixed inset-0 z-20 flex flex-col justify-between pt-14 md:flex-row md:items-center md:pt-0"
    >
      {/* =====================================================================
          LEFT 56%: INTERACTIVE 3D PRODUCT STAGE
          Clean drag-to-rotate & pinch/modifier-wheel zoom — zero developer toolbars!
          ===================================================================== */}
      <div className="relative flex h-[44vh] w-full flex-col justify-end px-6 pb-4 md:h-full md:w-[56%] md:px-12 md:pb-10">
        <div
          data-testid="left-product-stage"
          role="application"
          aria-label={`Interactive 3D view of ${product.name}. Drag horizontally to rotate.`}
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
          className="pointer-events-auto absolute inset-x-4 top-6 bottom-14 cursor-grab active:cursor-grabbing md:inset-x-10 md:top-16 md:bottom-18"
        />

        {/* Subtle interaction cue — disappears once user begins interacting */}
        <div className="relative z-10 flex items-center gap-6 text-[12px] tracking-[0.16em] uppercase text-[#D9D7D0]/65">
          {!timeline.hasInteractedWithProduct && detailsReveal > 0.5 && (
            <span data-testid="drag-hint" className="transition-opacity duration-500">
              DRAG TO EXPLORE
            </span>
          )}

          {timeline.isManualInspect && (
            <button
              type="button"
              data-testid="reset-view-btn"
              onClick={() => resetProductInspection()}
              className="pointer-events-auto text-[#84999B] transition-colors hover:text-[#F0EEE8]"
            >
              Reset view
            </button>
          )}
        </div>
      </div>

      {/* =====================================================================
          RIGHT 44%: CENTER-ORIGIN GATHERING EDITORIAL COMPOSITION
          Emerges around visual center, expands into an understated mineral surface,
          and retracts via masks on scroll exit.
          ===================================================================== */}
      <aside
        aria-label={product.name}
        className="pointer-events-auto w-full px-5 pb-5 md:w-[44%] md:max-w-[520px] md:pr-14 md:pl-2 md:pb-0"
      >
        <div className="relative">
          {/* Center-expanding architectural mineral surface */}
          <div
            aria-hidden="true"
            className={`pointer-events-none absolute -inset-x-6 -inset-y-6 transition-opacity duration-300 md:-inset-x-8 md:-inset-y-8 ${surfaceClass}`}
            style={{
              opacity: surfaceGather,
              clipPath: `inset(${clipInsetPct}% 0% ${clipInsetPct}% 0%)`,
            }}
          />

          <div className="relative z-10 py-1 md:py-2">
            {/* 1. Small Editorial Identifier */}
            <div className="overflow-hidden">
              <p
                className="text-[13px] font-normal text-[#84999B] transition-transform duration-500 ease-out"
                style={{
                  opacity: idReveal,
                  transform: `translateY(${(1 - idReveal) * 105}%)`,
                }}
              >
                {product.categoryLabel}
              </p>
            </div>

            {/* 2. Product Name & Expressive Editorial Headline */}
            <div className="mt-2 overflow-hidden">
              <h2
                data-testid="focused-product-name"
                className="text-[14px] font-medium tracking-[0.04em] text-[#D9D7D0] transition-transform duration-500 ease-out"
                style={{
                  opacity: headlineReveal,
                  transform: `translateY(${(1 - headlineReveal) * 100}%)`,
                }}
              >
                {product.name}
              </h2>
            </div>

            <div className="mt-2 overflow-hidden pb-1">
              <p
                className="font-editorial text-[clamp(2.0rem,3.3vw,3.05rem)] leading-[1.06] text-[#F0EEE8] transition-transform duration-600 ease-out"
                style={{
                  opacity: headlineReveal,
                  transform: `translateY(${(1 - headlineReveal) * 95}%)`,
                }}
              >
                {product.editorialHeadline}
              </p>
            </div>

            {/* 3. Masked Editorial Description */}
            <div className="mt-4 overflow-hidden">
              <p
                className="max-w-[42ch] text-[14.5px] leading-[1.64] text-[#D9D7D0]/90 transition-all duration-500 ease-out md:text-[15px]"
                style={{
                  opacity: copyReveal,
                  transform: `translateY(${(1 - copyReveal) * 45}%)`,
                }}
              >
                {product.description}
              </p>
            </div>

            {/* 4. Essential Specifications, Verified Finishes & Purchase Action */}
            <div
              className="mt-6 transition-all duration-500 ease-out"
              style={{
                opacity: detailsReveal,
                transform: `translateY(${(1 - detailsReveal) * 16}px)`,
              }}
            >
              {/* Three restrained single-line specifications (no grid boxes) */}
              <dl className="divide-y divide-[#F0EEE8]/10 border-t border-b border-[#F0EEE8]/10">
                {product.essentialSpecs.map((spec) => (
                  <div
                    key={spec.label}
                    className="flex items-baseline justify-between py-2.5 text-[13px]"
                  >
                    <dt className="text-[#77736B]">{spec.label}</dt>
                    <dd className="font-spec text-[12.5px] text-[#F0EEE8]">{spec.value}</dd>
                  </div>
                ))}
              </dl>

              {/* Verified Material Finish Options */}
              <div className="mt-5 flex items-center justify-between">
                <span className="text-[13px] text-[#77736B]">
                  Finish · <span data-testid="active-finish-label" className="text-[#D9D7D0]">{activeSwatch.name}</span>
                </span>

                <div className="flex items-center gap-2.5">
                  {product.availableFinishes.map((finId) => {
                    const sw = FINISH_SWATCHES[finId];
                    const selected = finId === activeFinish;
                    return (
                      <button
                        key={finId}
                        type="button"
                        data-testid={`finish-swatch-${finId}`}
                        onClick={() => {
                          installationSound.triggerUiTick(680);
                          onSelectFinish(product.id, finId);
                        }}
                        aria-label={sw.name}
                        aria-pressed={selected}
                        className={`h-4 w-4 rounded-full transition-transform ${
                          selected
                            ? 'scale-125 ring-1 ring-[#F0EEE8] ring-offset-2 ring-offset-[#111619]'
                            : 'opacity-70 hover:opacity-100'
                        }`}
                        style={{ backgroundColor: sw.chassisHex }}
                      />
                    );
                  })}
                </div>
              </div>

              {/* Price & Understated Actions */}
              <div className="mt-6 flex items-center justify-between gap-4 pt-1">
                <span
                  data-testid="focused-product-price"
                  className="font-spec text-[20px] font-normal text-[#F0EEE8]"
                >
                  ${product.price.toLocaleString()}
                </span>

                <div className="flex items-center gap-6">
                  <button
                    type="button"
                    data-testid="open-specs-btn"
                    onClick={() => onOpenSpecs(product)}
                    className="text-[13px] text-[#D9D7D0] underline-offset-4 transition-colors hover:text-[#F0EEE8] hover:underline"
                  >
                    Technical sheet
                  </button>

                  <button
                    type="button"
                    data-testid="add-to-bag-btn"
                    onClick={() => {
                      installationSound.triggerUiTick(760);
                      onAddToBag(product.id, activeFinish);
                    }}
                    className="bg-[#F0EEE8] px-5 py-2.5 text-[13px] font-medium text-[#111619] transition-colors hover:bg-[#D9D7D0]"
                  >
                    Reserve
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      </aside>
    </div>
  );
}
