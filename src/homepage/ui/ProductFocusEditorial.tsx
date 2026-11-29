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
}

export function ProductFocusEditorial({
  timeline,
  selectedFinishes,
  onSelectFinish,
  onAddToBag,
  onOpenSpecs,
}: ProductFocusEditorialProps) {
  const stopIdx = timeline.visibleEditorialStopIndex;

  const crossWrapRef = useRef<HTMLDivElement>(null);
  const planeRef = useRef<HTMLDivElement>(null);
  const eyebrowRef = useRef<HTMLParagraphElement>(null);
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

  // Zero-React-re-render 60-120fps DOM compositor sync driven directly by Timeline B (GSAP productMotions)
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
        const travelVw = isDesktop ? 42 : 16;
        const dxVw = (1 - m.editorialCross) * enterSign * travelVw;
        const dyPx = isDesktop ? 0 : (1 - m.editorialCross) * 18;

        if (crossWrapRef.current) {
          crossWrapRef.current.style.transform = `translate3d(${dxVw.toFixed(2)}vw, ${dyPx.toFixed(1)}px, 0)`;
        }

        if (planeRef.current) {
          const vInset = Math.round((1 - m.editorialSurface) * 38);
          const hInset = Math.round((1 - m.editorialSurface) * 26);
          planeRef.current.style.opacity = m.editorialSurface.toFixed(3);
          planeRef.current.style.clipPath = `inset(${vInset}% ${hInset}% ${vInset}% ${hInset}%)`;
        }

        if (eyebrowRef.current) {
          eyebrowRef.current.style.opacity = m.eyebrowReveal.toFixed(3);
          eyebrowRef.current.style.transform = `translate3d(${((1 - m.eyebrowReveal) * enterSign * 24).toFixed(1)}px, 0, 0)`;
        }

        if (nameRef.current) {
          nameRef.current.style.opacity = m.headlineReveal.toFixed(3);
          nameRef.current.style.transform = `translate3d(${((1 - m.headlineReveal) * enterSign * 32).toFixed(1)}px, 0, 0)`;
        }

        if (headlineRef.current) {
          headlineRef.current.style.opacity = m.headlineReveal.toFixed(3);
          headlineRef.current.style.transform = `translate3d(${((1 - m.headlineReveal) * enterSign * 44).toFixed(1)}px, ${((1 - m.headlineReveal) * 14).toFixed(1)}px, 0)`;
        }

        if (copyRef.current) {
          copyRef.current.style.opacity = m.copyReveal.toFixed(3);
          copyRef.current.style.transform = `translate3d(0, ${((1 - m.copyReveal) * 20).toFixed(1)}px, 0)`;
        }

        if (specsRef.current) {
          specsRef.current.style.opacity = m.specsReveal.toFixed(3);
          specsRef.current.style.transform = `translate3d(0, ${((1 - m.specsReveal) * 16).toFixed(1)}px, 0)`;
        }

        if (actionRef.current) {
          actionRef.current.style.opacity = m.actionReveal.toFixed(3);
          actionRef.current.style.transform = `translate3d(0, ${((1 - m.actionReveal) * 14).toFixed(1)}px, 0)`;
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

  if (timeline.phase !== 'ready' || stopIdx < 0) {
    return null;
  }

  const placement = ROOM_PRODUCT_PLACEMENTS[stopIdx];
  if (!placement) return null;

  const product = PRODUCT_MAP[placement.productId];
  if (!product) return null;

  const activeFinish = selectedFinishes[product.id] ?? product.defaultFinish;
  const activeSwatch = FINISH_SWATCHES[activeFinish];

  const isEditorialRight = placement.editorialRestSide === 'right';
  const planeClass =
    placement.editorialTone === 'warm-obsidian'
      ? 'alpha-editorial-plane-warm'
      : 'alpha-editorial-plane';

  return (
    <div
      data-testid={`product-focus-${product.id}`}
      data-hero-side={placement.heroSide}
      data-editorial-side={placement.editorialRestSide}
      className={`pointer-events-none fixed inset-0 z-20 flex flex-col justify-between pt-14 md:items-center md:pt-0 ${
        isEditorialRight ? 'md:flex-row' : 'md:flex-row-reverse'
      }`}
    >
      {/* =====================================================================
          54% FOREGROUND 3D PRODUCT STAGE (Alternates Left / Right per Product)
          ===================================================================== */}
      <div className="relative flex h-[38vh] w-full shrink-0 flex-col justify-end px-5 pb-2 md:h-full md:w-[54%] md:px-14 md:pb-11">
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

        {/* Minimal Interaction Hint & Discreet Zoom/Reset Controls */}
        <div
          ref={hintWrapRef}
          className={`relative z-10 flex items-center gap-6 text-[12px] font-medium tracking-[0.18em] uppercase text-[#EAE4D9]/70 ${
            isEditorialRight ? 'md:justify-start' : 'md:justify-end'
          }`}
          style={{ opacity: 0 }}
        >
          {!timeline.hasInteractedWithProduct && (
            <span data-testid="drag-hint">{placement.interactionHint}</span>
          )}

          {timeline.canInteractWithProduct && (
            <div className="pointer-events-auto hidden items-center gap-3 text-[12px] tracking-[0.08em] text-[#9E968B] md:flex">
              <button
                type="button"
                aria-label="Zoom in"
                onClick={() => adjustProductZoom(-0.08)}
                className="px-1.5 py-0.5 transition-colors hover:text-[#F5F1E9]"
              >
                +
              </button>
              <button
                type="button"
                aria-label="Zoom out"
                onClick={() => adjustProductZoom(0.08)}
                className="px-1.5 py-0.5 transition-colors hover:text-[#F5F1E9]"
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
              className="pointer-events-auto text-[#C7BCA9] transition-colors hover:text-[#F5F1E9]"
            >
              Reset view
            </button>
          )}
        </div>
      </div>

      {/* =====================================================================
          46% LUXURY EDITORIAL COMPOSITION (Emerges from Product Side -> Opposite Side)
          ===================================================================== */}
      <aside
        aria-label={product.name}
        className={`pointer-events-auto w-full px-3 pb-3 md:w-[46%] md:max-w-[580px] md:pb-0 ${
          isEditorialRight ? 'md:pr-14 md:pl-2' : 'md:pl-14 md:pr-2'
        }`}
      >
        <div ref={crossWrapRef} className="relative will-change-transform">
          {/* Center-forming smoked-obsidian architectural paper plane (non-glassmorphic) */}
          <div
            ref={planeRef}
            aria-hidden="true"
            className={`pointer-events-none absolute inset-0 ${planeClass} ${
              isEditorialRight
                ? 'border-l border-[#C7BCA9]/24'
                : 'border-r border-[#C7BCA9]/24'
            }`}
            style={{ opacity: 0 }}
          />

          <div className="relative z-10 px-5 py-4 md:px-11 md:py-10">
            {/* 1. Small Brand / Category Identifier */}
            <div className="-mx-2 overflow-hidden px-2">
              <p
                ref={eyebrowRef}
                className="font-sans-brand text-[11.5px] font-medium tracking-[0.09em] uppercase text-[#C7BCA9] md:text-[13.5px]"
                style={{ opacity: 0 }}
              >
                ALPHA · {product.categoryLabel}
              </p>
            </div>

            {/* 2. Large Product Name */}
            <div className="-mx-2 mt-1 overflow-hidden px-2 md:mt-2.5">
              <h2
                ref={nameRef}
                data-testid="focused-product-name"
                className="font-sans-brand text-[17px] font-medium tracking-[-0.01em] text-[#EAE4D9] md:text-[23px]"
                style={{ opacity: 0 }}
              >
                {product.name}
              </h2>
            </div>

            {/* 3. Monumental Expressive Editorial Headline (Strongest Text Element) */}
            <div className="-mx-2 mt-1 overflow-hidden px-2 pb-0.5 md:mt-2 md:pb-1">
              <p
                ref={headlineRef}
                className="alpha-editorial-headline text-[#F5F1E9]"
                style={{ opacity: 0 }}
              >
                {product.editorialHeadline}
              </p>
            </div>

            {/* 4. Readable, Generously Spaced Description */}
            <div className="mt-2.5 overflow-hidden md:mt-5">
              <p
                ref={copyRef}
                className="max-w-[42ch] line-clamp-3 text-[14px] leading-[1.52] text-[#DDD6CA] md:line-clamp-none md:text-[17px] md:leading-[1.64]"
                style={{ opacity: 0 }}
              >
                {product.description}
              </p>
            </div>

            {/* 5. Secondary Verified Specifications & Finish Atelier */}
            <div ref={specsRef} className="mt-3.5 md:mt-7" style={{ opacity: 0 }}>
              <dl className="grid grid-cols-3 gap-2 pt-0.5 md:gap-4 md:pt-1">
                {product.essentialSpecs.map((spec) => (
                  <div key={spec.label} className="flex flex-col gap-0.5">
                    <dt className="truncate text-[10.5px] text-[#9E968B] md:text-[12px]">{spec.label}</dt>
                    <dd className="font-spec truncate text-[11px] text-[#EAE4D9] md:whitespace-normal md:text-[12.5px]">{spec.value}</dd>
                  </div>
                ))}
              </dl>

              <div className="mt-3 flex items-center justify-between pt-1 md:mt-5 md:pt-2">
                <span className="text-[12.5px] text-[#9E968B] md:text-[13.5px]">
                  Finish ·{' '}
                  <span data-testid="active-finish-label" className="text-[#EAE4D9]">
                    {activeSwatch.name}
                  </span>
                </span>

                <div className="flex items-center gap-2.5 md:gap-3">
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
                        className={`h-3.5 w-3.5 rounded-full transition-transform md:h-4 md:w-4 ${
                          selected
                            ? 'scale-125 ring-1 ring-[#F5F1E9] ring-offset-2 ring-offset-[#0D0F11]'
                            : 'opacity-70 hover:opacity-100'
                        }`}
                        style={{ backgroundColor: sw.chassisHex }}
                      />
                    );
                  })}
                </div>
              </div>
            </div>

            {/* 6. Confident Price & Minimal Actions */}
            <div
              ref={actionRef}
              className="mt-3.5 flex items-center justify-between gap-4 border-t border-[#F5F1E9]/10 pt-3.5 md:mt-7 md:pt-5"
              style={{ opacity: 0 }}
            >
              <span
                data-testid="focused-product-price"
                className="font-sans-brand text-[20px] font-medium tracking-[-0.015em] text-[#F5F1E9] md:text-[28px]"
              >
                ${product.price.toLocaleString()}
              </span>

              <div className="flex items-center gap-5 md:gap-6">
                <button
                  type="button"
                  data-testid="open-specs-btn"
                  onClick={() => onOpenSpecs(product)}
                  className="text-[13px] text-[#DDD6CA] underline-offset-4 transition-colors hover:text-[#F5F1E9] hover:underline md:text-[14px]"
                >
                  Specifications
                </button>

                <button
                  type="button"
                  data-testid="add-to-bag-btn"
                  onClick={() => {
                    installationSound.triggerUiTick(760);
                    onAddToBag(product.id, activeFinish);
                  }}
                  className="bg-[#F5F1E9] px-5 py-2.5 text-[13px] font-medium text-[#0D0F11] transition-colors hover:bg-[#DDD6CA] md:px-6 md:py-3 md:text-[14px]"
                >
                  Reserve
                </button>
              </div>
            </div>
          </div>
        </div>
      </aside>
    </div>
  );
}
