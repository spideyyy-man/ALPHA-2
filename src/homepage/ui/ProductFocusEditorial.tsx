import { useEffect, useRef } from 'react';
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
 * Section 8 — Redesigned Luxury Editorial Information Composition.
 * - Eliminates disconnected sidebar rectangles, glassmorphism boxes, tiny uppercase HUD labels,
 *   and dense 3-column monospace specification grids.
 * - Emerges from the product's assigned side, gathers organically into a seamless tonal
 *   editorial field opposite the product, and foregrounds a monumental Instrument Serif headline.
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

  // Zero-React-re-render 60-120fps DOM compositor sync driven by Timeline B (GSAP productMotions)
  useEffect(() => {
    if (stopIdx < 0) return;
    const placement = ROOM_PRODUCT_PLACEMENTS[stopIdx];
    if (!placement) return;

    let raf = 0;
    const enterSign = placement.editorialEnterFrom === 'left' ? -1 : 1;

    const syncDom = () => {
      const m = productMotions[stopIdx];
      if (m) {
        const isDesktop = window.innerWidth >= 768;
        const travelVw = isDesktop ? 38 : 14;
        const dxVw = (1 - m.editorialCross) * enterSign * travelVw;
        const dyPx = isDesktop ? 0 : (1 - m.editorialCross) * 16;
        const scaleVal = 0.96 + 0.04 * m.editorialSurface;

        if (fieldBackdropRef.current) {
          fieldBackdropRef.current.style.opacity = m.editorialSurface.toFixed(3);
        }

        if (crossWrapRef.current) {
          crossWrapRef.current.style.transform = `translate3d(${dxVw.toFixed(2)}vw, ${dyPx.toFixed(1)}px, 0) scale(${scaleVal.toFixed(3)})`;
        }

        if (eyebrowRef.current) {
          eyebrowRef.current.style.opacity = m.eyebrowReveal.toFixed(3);
          eyebrowRef.current.style.transform = `translate3d(${((1 - m.eyebrowReveal) * enterSign * 22).toFixed(1)}px, 0, 0)`;
        }

        if (nameRef.current) {
          nameRef.current.style.opacity = m.headlineReveal.toFixed(3);
          nameRef.current.style.transform = `translate3d(${((1 - m.headlineReveal) * enterSign * 30).toFixed(1)}px, 0, 0)`;
        }

        if (headlineRef.current) {
          headlineRef.current.style.opacity = m.headlineReveal.toFixed(3);
          headlineRef.current.style.transform = `translate3d(${((1 - m.headlineReveal) * enterSign * 42).toFixed(1)}px, ${((1 - m.headlineReveal) * 16).toFixed(1)}px, 0)`;
        }

        if (copyRef.current) {
          copyRef.current.style.opacity = m.copyReveal.toFixed(3);
          copyRef.current.style.transform = `translate3d(0, ${((1 - m.copyReveal) * 20).toFixed(1)}px, 0)`;
        }

        if (specsRef.current) {
          specsRef.current.style.opacity = m.specsReveal.toFixed(3);
          specsRef.current.style.transform = `translate3d(0, ${((1 - m.specsReveal) * 14).toFixed(1)}px, 0)`;
        }

        if (actionRef.current) {
          actionRef.current.style.opacity = m.actionReveal.toFixed(3);
          actionRef.current.style.transform = `translate3d(0, ${((1 - m.actionReveal) * 12).toFixed(1)}px, 0)`;
        }

        if (hintWrapRef.current) {
          hintWrapRef.current.style.opacity = m.actionReveal.toFixed(3);
        }
      }
      raf = requestAnimationFrame(syncDom);
    };

    syncDom();
    return () => cancelAnimationFrame(raf);
  }, [stopIdx]);

  if (timeline.phase !== 'ready' || stopIdx < 0 || timeline.isClosingSection) {
    return null;
  }

  const placement = ROOM_PRODUCT_PLACEMENTS[stopIdx];
  if (!placement) return null;

  const product = PRODUCT_MAP[placement.productId];
  if (!product) return null;

  const activeFinish = selectedFinishes[product.id] ?? product.defaultFinish;
  const activeSwatch = FINISH_SWATCHES[activeFinish];
  const isEditorialRight = placement.editorialRestSide === 'right';

  // Concise single-line verified specification summary so technical notes stay secondary to the headline
  const conciseSpecsLine = product.essentialSpecs.map((s) => s.value).join('  ·  ');

  return (
    <div
      data-testid={`product-focus-${product.id}`}
      data-hero-side={placement.heroSide}
      data-editorial-side={placement.editorialRestSide}
      className={`pointer-events-none fixed inset-0 z-20 flex flex-col justify-between pt-14 md:items-center md:pt-0 ${
        isEditorialRight ? 'md:flex-row' : 'md:flex-row-reverse'
      }`}
    >
      {/* Seamless Tonal Atmospheric Field Behind the Editorial Half (Zero Box Borders!) */}
      <div
        ref={fieldBackdropRef}
        aria-hidden="true"
        className={`pointer-events-none fixed inset-y-0 hidden w-[58vw] md:block ${
          isEditorialRight
            ? 'right-0 alpha-editorial-field-right'
            : 'left-0 alpha-editorial-field-left'
        }`}
        style={{ opacity: 0 }}
      />

      {/* =====================================================================
          52% FOREGROUND 3D PRODUCT STAGE (Alternates Left / Right per Product)
          ===================================================================== */}
      <div className="relative z-10 flex h-[38vh] w-full shrink-0 flex-col justify-end px-6 pb-2 md:h-full md:w-[52%] md:px-14 md:pb-11">
        <div
          data-testid="product-interactive-stage"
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
          className="pointer-events-auto absolute inset-x-4 top-6 bottom-12 cursor-grab active:cursor-grabbing md:inset-x-10 md:top-16 md:bottom-18"
        />

        {/* Contextual Discreet Interaction Hint */}
        <div
          ref={hintWrapRef}
          className={`relative z-10 flex items-center gap-6 text-[12px] font-normal tracking-[0.16em] uppercase text-[#DFD7CA]/65 ${
            isEditorialRight ? 'md:justify-start' : 'md:justify-end'
          }`}
          style={{ opacity: 0 }}
        >
          {!timeline.hasInteractedWithProduct && (
            <span data-testid="drag-hint">{placement.interactionHint}</span>
          )}

          {timeline.canInteractWithProduct && (
            <div className="pointer-events-auto hidden items-center gap-2.5 text-[13px] tracking-normal text-[#A69C90] md:flex">
              <button
                type="button"
                aria-label="Zoom in"
                onClick={() => adjustProductZoom(-0.08)}
                className="px-1.5 py-0.5 transition-colors hover:text-[#F7F3EB]"
              >
                +
              </button>
              <button
                type="button"
                aria-label="Zoom out"
                onClick={() => adjustProductZoom(0.08)}
                className="px-1.5 py-0.5 transition-colors hover:text-[#F7F3EB]"
              >
                −
              </button>
            </div>
          )}

          {timeline.isManualInspect && (
            <button
              type="button"
              data-testid="reset-view-btn"
              onClick={() => resetProductInspection()}
              className="pointer-events-auto tracking-[0.10em] text-[#C7BCA9] transition-colors hover:text-[#F7F3EB]"
            >
              Reset view
            </button>
          )}
        </div>
      </div>

      {/* =====================================================================
          48% SPACIOUS EDITORIAL COMPOSITION (Emerges from Product Side -> Settles Opposite)
          ===================================================================== */}
      <aside
        aria-label={product.name}
        className={`pointer-events-auto relative z-10 w-full bg-gradient-to-t from-[#0D0E10] via-[#0D0E10]/94 to-transparent px-5 pt-6 pb-5 md:w-[48%] md:max-w-[640px] md:bg-none md:pt-0 md:pb-0 ${
          isEditorialRight ? 'md:pr-16 md:pl-4' : 'md:pl-16 md:pr-4'
        }`}
      >
        <div ref={crossWrapRef} className="relative will-change-transform">
          {/* 1. Small, Restrained Category Identifier (Sentence Case — Zero Tiny Uppercase Clutter) */}
          <div ref={eyebrowRef} className="flex items-center gap-3.5" style={{ opacity: 0 }}>
            <span className="h-px w-7 bg-[#C7BCA9]/60" aria-hidden="true" />
            <span className="font-sans-brand text-[14px] font-normal text-[#B8AEA1] md:text-[15px]">
              {product.categoryLabel}
            </span>
          </div>

          {/* 2. Large Product Name */}
          <div className="-mx-2 mt-2 overflow-hidden px-2 md:mt-3">
            <h2
              ref={nameRef}
              data-testid="focused-product-name"
              className="font-sans-brand text-[19px] font-medium tracking-[-0.012em] text-[#E4DDD0] md:text-[27px]"
              style={{ opacity: 0 }}
            >
              {product.name}
            </h2>
          </div>

          {/* 3. Monumental Editorial Headline (Dominant Visual Statement) */}
          <div className="-mx-3 mt-1.5 overflow-hidden px-3 pb-1 md:mt-3 md:pb-1.5">
            <p
              ref={headlineRef}
              className="alpha-editorial-headline text-[#F7F3EB]"
              style={{
                opacity: 0,
                textShadow: '0 14px 40px rgba(0, 0, 0, 0.55)',
              }}
            >
              {product.editorialHeadline}
            </p>
          </div>

          {/* 4. Comfortable, Readable Editorial Description */}
          <div className="mt-3 overflow-hidden md:mt-6">
            <p
              ref={copyRef}
              className="max-w-[40ch] line-clamp-3 text-[15px] leading-[1.56] text-[#DDD5C8] md:line-clamp-none md:text-[18px] md:leading-[1.62]"
              style={{ opacity: 0 }}
            >
              {product.description}
            </p>
          </div>

          {/* 5. Secondary Verified Specification Note & Material Finish Swatches */}
          <div ref={specsRef} className="mt-4 md:mt-7" style={{ opacity: 0 }}>
            <p className="font-spec text-[12px] text-[#A69C90] md:text-[13px]">
              {conciseSpecsLine}
            </p>

            <div className="mt-3.5 flex items-center gap-4 md:mt-5">
              <div className="flex items-center gap-3">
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
                          ? 'scale-125 ring-1 ring-[#F7F3EB] ring-offset-2 ring-offset-[#0D0E10]'
                          : 'opacity-70 hover:opacity-100'
                      }`}
                      style={{ backgroundColor: sw.chassisHex }}
                    />
                  );
                })}
              </div>

              <span
                data-testid="active-finish-label"
                className="text-[13.5px] text-[#B8AEA1] md:text-[14.5px]"
              >
                {activeSwatch.name}
              </span>
            </div>
          </div>

          {/* 6. Clear Price & Restrained Purchase / Details Actions */}
          <div
            ref={actionRef}
            className="mt-5 flex items-center gap-8 pt-2 md:mt-9"
            style={{ opacity: 0 }}
          >
            <span
              data-testid="focused-product-price"
              className="font-sans-brand text-[23px] font-medium tracking-[-0.018em] text-[#F7F3EB] md:text-[31px]"
            >
              ${product.price.toLocaleString()}
            </span>

            <div className="flex items-center gap-6">
              <button
                type="button"
                data-testid="add-to-bag-btn"
                onClick={() => {
                  installationSound.triggerUiTick(760);
                  onAddToBag(product.id, activeFinish);
                }}
                className="bg-[#F7F3EB] px-7 py-3 text-[14px] font-medium text-[#0D0E10] transition-colors hover:bg-[#DDD5C8] md:px-8 md:py-3.5 md:text-[15px]"
              >
                Reserve
              </button>

              <button
                type="button"
                data-testid="open-specs-btn"
                onClick={() => onOpenSpecs(product)}
                className="text-[14px] text-[#DDD5C8] underline-offset-4 transition-colors hover:text-[#F7F3EB] hover:underline md:text-[15px]"
              >
                Specifications
              </button>

              <button
                type="button"
                data-testid="focused-product-route-btn"
                onClick={() => onNavigateProduct(product.id)}
                className="hidden text-[14px] text-[#B8AEA1] underline-offset-4 transition-colors hover:text-[#F7F3EB] hover:underline sm:inline-block md:text-[15px]"
              >
                Explore →
              </button>
            </div>
          </div>
        </div>
      </aside>
    </div>
  );
}
