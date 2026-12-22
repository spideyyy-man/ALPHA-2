import { useEffect, useRef } from 'react';
import { ArrowUpRight, Plus, Minus, RotateCcw } from 'lucide-react';
import {
  CatalogProduct,
  FinishId,
  FINISH_SWATCHES,
  PRODUCT_MAP,
  ROOM_PRODUCT_PLACEMENTS,
} from '../../catalog/products';
import { installationSound } from '../../audio/installationSound';
import { gsap } from '../../motion/eases';
import { scrollMotionState } from '../../motion/motionEngine';
import { Magnetic } from '../../motion/Magnetic';
import {
  adjustProductOrbit,
  adjustProductZoom,
  productMotions,
  resetProductInspection,
  TimelineSnapshot,
} from '../timeline/assemblyController';

interface ProductFocusEditorialProps {
  timeline: TimelineSnapshot;
  selectedFinishes: Record<string, FinishId>;
  onSelectFinish: (productId: string, finish: FinishId) => void;
  onAddToBag: (productId: string, finish: FinishId) => void;
  onOpenSpecs: (product: CatalogProduct) => void;
  onNavigateProduct: (productId: string) => void;
}

/**
 * ALPHA 2.0 — Frameless Swiss Architectural Editorial Overlay (88/10/2 System):
 * - Eliminates generic floating SaaS rounded-2xl cards and nested mini-boxes over the 3D scene
 * - Uses 1px architectural hairlines, 3-column divide-x telemetry strip, and inverted alabaster monolith CTA
 * - Driven by unified gsap.ticker ONLY while a chapter is active (eliminates zombie RAF loop!)
 */
export function ProductFocusEditorial({
  timeline,
  selectedFinishes,
  onSelectFinish,
  onAddToBag,
  onOpenSpecs,
  onNavigateProduct,
}: ProductFocusEditorialProps) {
  const stopIdx = timeline.visibleEditorialStopIndex;

  const fieldBackdropRef = useRef<HTMLDivElement>(null);
  const crossWrapRef = useRef<HTMLDivElement>(null);
  const eyebrowRef = useRef<HTMLDivElement>(null);
  const nameRef = useRef<HTMLHeadingElement>(null);
  const headlineRef = useRef<HTMLParagraphElement>(null);
  const copyRef = useRef<HTMLParagraphElement>(null);
  const specsRef = useRef<HTMLDivElement>(null);
  const actionRef = useRef<HTMLDivElement>(null);
  const hintWrapRef = useRef<HTMLDivElement>(null);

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

  useEffect(() => {
    if (stopIdx < 0) return;
    const placement = ROOM_PRODUCT_PLACEMENTS[stopIdx];
    if (!placement) return;

    const enterSign = placement.editorialEnterFrom === 'left' ? -1 : 1;

    const syncDom = () => {
      const m = productMotions[stopIdx];
      if (!m) return;

      const isDesktop = window.innerWidth >= 768;
      const travelVw = isDesktop ? 24 : 8;
      const dxVw = (1 - m.editorialCross) * enterSign * travelVw;
      const dyPx = isDesktop ? 0 : (1 - m.editorialCross) * 14;
      // Subtle Awwwards velocity micro-skew elasticity (clamped <= 1.2deg, strictly 0 at rest)
      const velSkew = Math.max(
        -1.2,
        Math.min(1.2, scrollMotionState.smoothVelocity * 0.045)
      );

      if (fieldBackdropRef.current) {
        fieldBackdropRef.current.style.opacity = m.editorialSurface.toFixed(3);
      }

      if (crossWrapRef.current) {
        crossWrapRef.current.style.transform = `translate3d(${dxVw.toFixed(2)}vw, ${dyPx.toFixed(1)}px, 0) skewY(${velSkew.toFixed(2)}deg)`;
      }

      if (eyebrowRef.current) {
        eyebrowRef.current.style.opacity = m.eyebrowReveal.toFixed(3);
        eyebrowRef.current.style.transform = `translate3d(${((1 - m.eyebrowReveal) * enterSign * 14).toFixed(1)}px, 0, 0)`;
      }

      if (nameRef.current) {
        nameRef.current.style.opacity = m.headlineReveal.toFixed(3);
        nameRef.current.style.transform = `translate3d(0, ${((1 - m.headlineReveal) * 26).toFixed(1)}px, 0)`;
      }

      if (headlineRef.current) {
        headlineRef.current.style.opacity = m.headlineReveal.toFixed(3);
        headlineRef.current.style.transform = `translate3d(0, ${((1 - m.headlineReveal) * 18).toFixed(1)}px, 0)`;
      }

      if (copyRef.current) {
        copyRef.current.style.opacity = m.copyReveal.toFixed(3);
        copyRef.current.style.transform = `translate3d(0, ${((1 - m.copyReveal) * 12).toFixed(1)}px, 0)`;
      }

      if (specsRef.current) {
        specsRef.current.style.opacity = m.specsReveal.toFixed(3);
        specsRef.current.style.transform = `translate3d(0, ${((1 - m.specsReveal) * 10).toFixed(1)}px, 0)`;
      }

      if (actionRef.current) {
        actionRef.current.style.opacity = m.actionReveal.toFixed(3);
        actionRef.current.style.transform = `translate3d(0, ${((1 - m.actionReveal) * 8).toFixed(1)}px, 0)`;
      }

      if (hintWrapRef.current) {
        hintWrapRef.current.style.opacity = m.actionReveal.toFixed(3);
      }
    };

    syncDom();
    gsap.ticker.add(syncDom);
    return () => {
      gsap.ticker.remove(syncDom);
    };
  }, [stopIdx]);

  if (timeline.phase !== 'ready' || stopIdx < 0 || timeline.isClosingSection) {
    return null;
  }

  const placement = ROOM_PRODUCT_PLACEMENTS[stopIdx];
  if (!placement) return null;

  const product = PRODUCT_MAP[placement.productId];
  if (!product) return null;

  const activeFinish = selectedFinishes[product.id] ?? product.defaultFinish;
  const activeSwatch = FINISH_SWATCHES[activeFinish] ?? FINISH_SWATCHES[product.defaultFinish];
  const isEditorialRight = placement.editorialRestSide === 'right';
  const compatibleNames = product.compatibleIds
    .map((id) => PRODUCT_MAP[id]?.shortTitle)
    .filter(Boolean)
    .join(' · ');

  return (
    <div
      data-testid={`product-focus-${product.id}`}
      data-hero-side={placement.heroSide}
      data-editorial-side={placement.editorialRestSide}
      className={`pointer-events-none fixed inset-0 z-20 flex flex-col justify-between pt-14 md:items-center md:pt-0 ${
        isEditorialRight ? 'md:flex-row' : 'md:flex-row-reverse'
      }`}
    >
      {/* Pure Obsidian Feathered Architectural Backdrop Behind Typography Only */}
      <div
        ref={fieldBackdropRef}
        aria-hidden="true"
        className={`pointer-events-none fixed inset-y-0 hidden w-[49vw] md:block ${
          isEditorialRight
            ? 'right-0 alpha-editorial-field-right'
            : 'left-0 alpha-editorial-field-left'
        }`}
        style={{ opacity: 0 }}
      />

      {/* =====================================================================
          58% FOREGROUND 3D PRODUCT EXHIBITION STAGE
          ===================================================================== */}
      <div className="relative z-10 flex h-[38vh] w-full shrink-0 flex-col justify-end px-5 pb-2 md:h-full md:w-[58%] md:px-12 md:pb-9">
        <div
          data-testid="product-interactive-stage"
          data-cursor="DRAG"
          role="application"
          aria-label={`Interactive 3D view of ${product.name}. Drag to rotate, use + or - to zoom.`}
          tabIndex={0}
          style={{ touchAction: 'pan-y' }}
          onKeyDown={(e) => {
            if (e.key === 'ArrowLeft') adjustProductOrbit(-0.22, 0);
            if (e.key === 'ArrowRight') adjustProductOrbit(0.22, 0);
            if (e.key === 'ArrowUp') adjustProductOrbit(0, 0.12);
            if (e.key === 'ArrowDown') adjustProductOrbit(0, -0.12);
            if (e.key === '+' || e.key === '=') adjustProductZoom(-0.08);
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
          className="pointer-events-auto absolute inset-x-4 top-6 bottom-12 cursor-grab active:cursor-grabbing md:inset-x-8 md:top-16 md:bottom-18"
        />

        <div
          ref={hintWrapRef}
          className={`relative z-10 flex items-center gap-4 ${
            isEditorialRight ? 'md:justify-start' : 'md:justify-end'
          }`}
          style={{ opacity: 0 }}
        >
          {!timeline.hasInteractedWithProduct && (
            <span
              data-testid="drag-hint"
              className="font-sans-brand text-[14px] text-[#B8B1A6]"
            >
              Drag to rotate
            </span>
          )}

          {timeline.canInteractWithProduct && (
            <div className="pointer-events-auto hidden items-center gap-1 md:flex">
              <button
                type="button"
                aria-label="Zoom out"
                onClick={() => adjustProductZoom(0.08)}
                className="flex h-8 w-8 items-center justify-center rounded-full text-[#B8B1A6] transition-colors hover:bg-[#F3EFE7]/10 hover:text-[#F3EFE7] active:scale-95"
              >
                <Minus className="h-4 w-4 stroke-[1.5]" />
              </button>
              <button
                type="button"
                aria-label="Zoom in"
                onClick={() => adjustProductZoom(-0.08)}
                className="flex h-8 w-8 items-center justify-center rounded-full text-[#B8B1A6] transition-colors hover:bg-[#F3EFE7]/10 hover:text-[#F3EFE7] active:scale-95"
              >
                <Plus className="h-4 w-4 stroke-[1.5]" />
              </button>
            </div>
          )}

          {timeline.isManualInspect && (
            <button
              type="button"
              data-testid="reset-view-btn"
              onClick={() => resetProductInspection()}
              className="alpha-link-quiet pointer-events-auto text-[14px]"
            >
              <RotateCcw className="h-4 w-4 stroke-[1.5]" />
              <span>Reset view</span>
            </button>
          )}
        </div>
      </div>

      {/* =====================================================================
          42% OPEN-AIR EDITORIAL SHEET (ZERO BOXES, ZERO QUEUE NUMBERS, BIG READABLE DETAILS)
          ===================================================================== */}
      <aside
        aria-label={product.name}
        className={`pointer-events-auto relative z-10 w-full bg-gradient-to-t from-[#11100E] via-[#11100E]/96 to-transparent px-6 pt-5 pb-6 md:w-[44%] md:max-w-[540px] md:bg-none md:pt-0 md:pb-0 ${
          isEditorialRight ? 'md:pr-14 md:pl-6' : 'md:pl-14 md:pr-6'
        }`}
      >
        <div ref={crossWrapRef} className="will-change-transform">
          {/* 1. Category (Zero 01/05 Queue Number, Zero SKU) */}
          <div ref={eyebrowRef} style={{ opacity: 0 }}>
            <span className="font-sans-brand text-[14px] font-medium text-[#C9B28B]">
              {product.categoryLabel}
            </span>
          </div>

          {/* 2. Monumental Instrument Serif Product Name */}
          <div className="overflow-hidden pt-2">
            <h2
              ref={nameRef}
              data-testid="focused-product-name"
              className="alpha-product-title-compact text-[#F3EFE7]"
              style={{ opacity: 0 }}
            >
              {product.name}
            </h2>
          </div>

          {/* 3. Large Readable Positioning Statement */}
          <p
            ref={headlineRef}
            className="mt-3 line-clamp-2 text-[17px] leading-[1.55] text-[#D4CFC6] md:line-clamp-none md:text-[18px]"
            style={{ opacity: 0 }}
          >
            {product.positioningStatement}
          </p>

          {/* 4. Concise Supporting Copy */}
          <p
            ref={copyRef}
            className="mt-3 hidden text-[15.5px] leading-[1.64] text-[#B8B1A6] md:block"
            style={{ opacity: 0 }}
          >
            {product.description}
          </p>

          {/* 5. Open 3-Column Specifications (No Grid Borders!) + Finish Selector */}
          <div ref={specsRef} className="mt-6" style={{ opacity: 0 }}>
            <div className="hidden grid-cols-3 gap-5 md:grid">
              {product.keyBenefits.map((b) => (
                <div key={b.title}>
                  <p className="font-sans-brand text-[17px] font-medium text-[#F3EFE7] lg:text-[18px]">
                    {b.metric}
                  </p>
                  <p className="mt-1 text-[13.5px] leading-[1.4] text-[#9A9388]">
                    {b.title}
                  </p>
                </div>
              ))}
            </div>

            {/* Mobile specs */}
            <div className="flex flex-wrap gap-4 md:hidden">
              {product.essentialSpecs.slice(0, 2).map((s) => (
                <span key={s.label} className="font-sans-brand text-[14px] text-[#B8B1A6]">
                  {s.value}
                </span>
              ))}
            </div>

            {/* Finish Swatch Row */}
            <div className="mt-6 flex items-start gap-4">
              <div className="mt-0.5 flex shrink-0 items-center gap-3">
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
                      className={`h-6 w-6 rounded-full transition-transform duration-150 ${
                        selected
                          ? 'scale-110 ring-2 ring-[#F3EFE7] ring-offset-2 ring-offset-[#11100E]'
                          : 'opacity-72 ring-1 ring-white/25 hover:scale-105 hover:opacity-100'
                      }`}
                      style={{ backgroundColor: sw.chassisHex }}
                    />
                  );
                })}
              </div>
              <div>
                <span
                  data-testid="active-finish-label"
                  className="block text-[15px] font-medium text-[#F3EFE7]"
                >
                  {activeSwatch.name}
                </span>
                <span className="mt-0.5 hidden text-[13.5px] leading-[1.45] text-[#9A9388] md:block">
                  {activeSwatch.materialNote}
                </span>
                {compatibleNames && (
                  <span className="mt-1 hidden text-[13px] text-[#C9B28B] md:block">
                    Pairs with {compatibleNames}
                  </span>
                )}
              </div>
            </div>
          </div>

          {/* 6. Price & Clean Primary Pill + Borderless Links */}
          <div
            ref={actionRef}
            className="mt-7 flex flex-wrap items-center gap-6"
            style={{ opacity: 0 }}
          >
            <span
              data-testid="focused-product-price"
              className="font-sans-brand text-[28px] font-medium tracking-[-0.025em] tabular-nums text-[#F3EFE7] md:text-[34px]"
            >
              ${product.price.toLocaleString()}
            </span>

            <Magnetic strength={6}>
              <button
                type="button"
                data-testid="add-to-bag-btn"
                onClick={() => {
                  installationSound.triggerUiTick(760);
                  onAddToBag(product.id, activeFinish);
                }}
                className="alpha-btn-monolith px-7 py-3 text-[15px]"
              >
                Add to bag
              </button>
            </Magnetic>

            <button
              type="button"
              data-testid="open-specs-btn"
              onClick={() => onOpenSpecs(product)}
              className="alpha-link-quiet text-[14.5px]"
            >
              Specifications
            </button>

            <button
              type="button"
              data-testid="focused-product-route-btn"
              onClick={() => onNavigateProduct(product.id)}
              className="alpha-link-quiet text-[14.5px] text-[#F3EFE7]/85 hover:text-[#FFFFFF]"
            >
              <span>Full details</span>
              <ArrowUpRight className="h-4 w-4 stroke-[1.5]" />
            </button>
          </div>
        </div>
      </aside>
    </div>
  );
}
