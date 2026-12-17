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
          className={`relative z-10 flex items-center gap-3 ${
            isEditorialRight ? 'md:justify-start' : 'md:justify-end'
          }`}
          style={{ opacity: 0 }}
        >
          {!timeline.hasInteractedWithProduct && (
            <span
              data-testid="drag-hint"
              className="rounded-[2px] border border-[#F3F4F6]/16 bg-[#08090C]/80 px-3 py-1.5 font-mono-tech text-[10.5px] uppercase tracking-[0.14em] text-[#F3F4F6]/75 backdrop-blur-md"
            >
              {placement.interactionHint}
            </span>
          )}

          {timeline.canInteractWithProduct && (
            <div className="pointer-events-auto hidden items-center divide-x divide-[#F3F4F6]/12 border border-[#F3F4F6]/16 bg-[#08090C]/82 rounded-[2px] md:flex">
              <button
                type="button"
                aria-label="Zoom out"
                onClick={() => adjustProductZoom(0.08)}
                className="flex h-8 w-8 items-center justify-center text-[#F3F4F6]/75 transition-colors hover:bg-[#F3F4F6]/10 hover:text-[#F3F4F6]"
              >
                <Minus className="h-3.5 w-3.5" />
              </button>
              <button
                type="button"
                aria-label="Zoom in"
                onClick={() => adjustProductZoom(-0.08)}
                className="flex h-8 w-8 items-center justify-center text-[#F3F4F6]/75 transition-colors hover:bg-[#F3F4F6]/10 hover:text-[#F3F4F6]"
              >
                <Plus className="h-3.5 w-3.5" />
              </button>
            </div>
          )}

          {timeline.isManualInspect && (
            <button
              type="button"
              data-testid="reset-view-btn"
              onClick={() => resetProductInspection()}
              className="pointer-events-auto inline-flex h-8 items-center gap-1.5 rounded-[2px] border border-[#F3F4F6]/28 bg-[#08090C]/90 px-3 font-mono-tech text-[10.5px] uppercase tracking-[0.14em] text-[#F3F4F6] transition-colors hover:bg-[#F3F4F6] hover:text-[#08090C]"
            >
              <RotateCcw className="h-3 w-3" />
              <span>Reset View</span>
            </button>
          )}
        </div>
      </div>

      {/* =====================================================================
          42% FRAMELESS SWISS ARCHITECTURAL EDITORIAL SHEET
          ===================================================================== */}
      <aside
        aria-label={product.name}
        className={`pointer-events-auto relative z-10 w-full bg-gradient-to-t from-[#08090C] via-[#08090C]/96 to-transparent px-5 pt-4 pb-5 md:w-[42%] md:max-w-[540px] md:bg-none md:pt-0 md:pb-0 ${
          isEditorialRight ? 'md:pr-14 md:pl-4' : 'md:pl-14 md:pr-4'
        }`}
      >
        <div ref={crossWrapRef} className="will-change-transform">
          {/* 1. Architectural Index Header */}
          <div
            ref={eyebrowRef}
            className="flex items-center justify-between gap-3 border-b border-[#F3F4F6]/12 pb-3"
            style={{ opacity: 0 }}
          >
            <span className="alpha-index-label text-[#F3F4F6]/58">
              0{stopIdx + 1} / 05 — {product.categoryLabel}
            </span>
            <span className="font-mono-tech text-[10.5px] tracking-[0.14em] text-[#F3F4F6]/40">
              {product.sku}
            </span>
          </div>

          {/* 2. Monumental General Sans Product Name */}
          <div className="overflow-hidden pt-3 md:pt-4">
            <h2
              ref={nameRef}
              data-testid="focused-product-name"
              className="alpha-product-title-compact text-[#F3F4F6]"
              style={{ opacity: 0 }}
            >
              {product.name}
            </h2>
          </div>

          {/* 3. Editorial Positioning Statement */}
          <p
            ref={headlineRef}
            className="alpha-positioning-line mt-2 line-clamp-2 text-[15px] text-[#F3F4F6]/82 md:mt-3 md:line-clamp-none md:text-[18px]"
            style={{ opacity: 0 }}
          >
            {product.positioningStatement}
          </p>

          {/* 4. Concise Supporting Copy */}
          <p
            ref={copyRef}
            className="mt-2 hidden text-[14.5px] leading-[1.64] text-[#F3F4F6]/56 md:mt-3 md:block"
            style={{ opacity: 0 }}
          >
            {product.description}
          </p>

          {/* 5. Frameless 3-Column Architectural Telemetry Strip + Finish Selector */}
          <div ref={specsRef} className="mt-4 md:mt-6" style={{ opacity: 0 }}>
            <div className="hidden grid-cols-3 divide-x divide-[#F3F4F6]/12 border-y border-[#F3F4F6]/12 py-3.5 md:grid">
              {product.keyBenefits.map((b, i) => (
                <div
                  key={b.title}
                  className={`${i === 0 ? 'pr-3.5' : i === 2 ? 'pl-3.5' : 'px-3.5'}`}
                >
                  <p className="font-mono-tech text-[12px] font-medium text-[#F3F4F6]">
                    {b.metric}
                  </p>
                  <p className="mt-1 text-[12px] leading-snug text-[#F3F4F6]/52">
                    {b.title}
                  </p>
                </div>
              ))}
            </div>

            {/* Mobile compact hairline specs */}
            <div className="flex flex-wrap gap-3 border-y border-[#F3F4F6]/12 py-2.5 md:hidden">
              {product.essentialSpecs.slice(0, 2).map((s) => (
                <span
                  key={s.label}
                  className="font-mono-tech text-[11px] text-[#F3F4F6]/72"
                >
                  {s.value}
                </span>
              ))}
            </div>

            {/* Finish Swatch Row */}
            <div className="mt-3.5 flex flex-wrap items-center justify-between gap-3 md:mt-5">
              <div className="flex items-center gap-3.5">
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
                        className={`h-5 w-5 rounded-full border border-white/25 transition-transform ${
                          selected
                            ? 'scale-120 ring-1 ring-[#F3F4F6] ring-offset-2 ring-offset-[#08090C]'
                            : 'opacity-70 hover:opacity-100'
                        }`}
                        style={{ backgroundColor: sw.chassisHex }}
                      />
                    );
                  })}
                </div>
                <div>
                  <span
                    data-testid="active-finish-label"
                    className="block text-[13.5px] font-medium text-[#F3F4F6]"
                  >
                    {activeSwatch.name}
                  </span>
                  <span className="hidden font-mono-tech text-[10.5px] text-[#F3F4F6]/48 md:block">
                    {activeSwatch.materialNote}
                  </span>
                  {compatibleNames && (
                    <span className="hidden font-mono-tech text-[10px] uppercase tracking-[0.12em] text-[#C6AE87]/78 md:block">
                      Pairs with {compatibleNames}
                    </span>
                  )}
                </div>
              </div>
            </div>
          </div>

          {/* 6. Price & Inverted Alabaster Monolith Action Row */}
          <div
            ref={actionRef}
            className="mt-4 flex flex-wrap items-center justify-between gap-4 border-t border-[#F3F4F6]/12 pt-4 md:mt-6 md:pt-5"
            style={{ opacity: 0 }}
          >
            <span
              data-testid="focused-product-price"
              className="font-sans-brand text-[26px] font-semibold tracking-[-0.03em] tabular-nums text-[#F3F4F6] md:text-[32px]"
            >
              ${product.price.toLocaleString()}
            </span>

            <div className="flex flex-wrap items-center gap-2.5 md:gap-3">
              <Magnetic strength={7}>
                <button
                  type="button"
                  data-testid="add-to-bag-btn"
                  onClick={() => {
                    installationSound.triggerUiTick(760);
                    onAddToBag(product.id, activeFinish);
                  }}
                  className="alpha-btn-monolith group px-6 py-2.5 text-[13.5px] md:px-7 md:py-3"
                >
                  <span className="alpha-btn-roll">
                    <span>Reserve</span>
                    <span aria-hidden="true">Reserve</span>
                  </span>
                </button>
              </Magnetic>

              <button
                type="button"
                data-testid="open-specs-btn"
                onClick={() => onOpenSpecs(product)}
                className="alpha-btn-hairline px-4 py-2.5 text-[13px] md:py-3"
              >
                Specs
              </button>

              <button
                type="button"
                data-testid="focused-product-route-btn"
                onClick={() => onNavigateProduct(product.id)}
                className="inline-flex items-center gap-1 px-1.5 py-2 font-mono-tech text-[11px] uppercase tracking-[0.14em] text-[#F3F4F6]/62 transition-colors hover:text-[#F3F4F6]"
              >
                <span>Details</span>
                <ArrowUpRight className="h-3.5 w-3.5" />
              </button>
            </div>
          </div>
        </div>
      </aside>
    </div>
  );
}
