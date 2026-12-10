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
 * ALPHA 2.0 — Exhibition-Grade Product Focus Composition:
 * - 58% Foreground 3D Product Stage (large, brightly lit, zero text overlap)
 * - 42% Structured Exhibition Sheet in General Sans & IBM Plex Mono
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

    let raf = 0;
    const enterSign = placement.editorialEnterFrom === 'left' ? -1 : 1;

    const syncDom = () => {
      const m = productMotions[stopIdx];
      if (m) {
        const isDesktop = window.innerWidth >= 768;
        const travelVw = isDesktop ? 28 : 10;
        const dxVw = (1 - m.editorialCross) * enterSign * travelVw;
        const dyPx = isDesktop ? 0 : (1 - m.editorialCross) * 14;
        const scaleVal = 0.97 + 0.03 * m.editorialSurface;

        if (fieldBackdropRef.current) {
          fieldBackdropRef.current.style.opacity = m.editorialSurface.toFixed(3);
        }

        if (crossWrapRef.current) {
          crossWrapRef.current.style.transform = `translate3d(${dxVw.toFixed(2)}vw, ${dyPx.toFixed(1)}px, 0) scale(${scaleVal.toFixed(3)})`;
        }

        if (eyebrowRef.current) {
          eyebrowRef.current.style.opacity = m.eyebrowReveal.toFixed(3);
          eyebrowRef.current.style.transform = `translate3d(${((1 - m.eyebrowReveal) * enterSign * 16).toFixed(1)}px, 0, 0)`;
        }

        if (nameRef.current) {
          nameRef.current.style.opacity = m.headlineReveal.toFixed(3);
          nameRef.current.style.transform = `translate3d(${((1 - m.headlineReveal) * enterSign * 22).toFixed(1)}px, 0, 0)`;
        }

        if (headlineRef.current) {
          headlineRef.current.style.opacity = m.headlineReveal.toFixed(3);
          headlineRef.current.style.transform = `translate3d(${((1 - m.headlineReveal) * enterSign * 28).toFixed(1)}px, 0, 0)`;
        }

        if (copyRef.current) {
          copyRef.current.style.opacity = m.copyReveal.toFixed(3);
          copyRef.current.style.transform = `translate3d(0, ${((1 - m.copyReveal) * 14).toFixed(1)}px, 0)`;
        }

        if (specsRef.current) {
          specsRef.current.style.opacity = m.specsReveal.toFixed(3);
          specsRef.current.style.transform = `translate3d(0, ${((1 - m.specsReveal) * 12).toFixed(1)}px, 0)`;
        }

        if (actionRef.current) {
          actionRef.current.style.opacity = m.actionReveal.toFixed(3);
          actionRef.current.style.transform = `translate3d(0, ${((1 - m.actionReveal) * 10).toFixed(1)}px, 0)`;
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
      {/* Controlled Deep-Space Feathered Backdrop Behind Information Sheet Only */}
      <div
        ref={fieldBackdropRef}
        aria-hidden="true"
        className={`pointer-events-none fixed inset-y-0 hidden w-[50vw] md:block ${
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
              className="rounded-full border border-[#E9EDF5]/14 bg-[#111827]/78 px-3.5 py-1.5 font-mono-tech text-[11.5px] text-[#DCE3F0] backdrop-blur-md"
            >
              {placement.interactionHint}
            </span>
          )}

          {timeline.canInteractWithProduct && (
            <div className="pointer-events-auto hidden items-center gap-1.5 md:flex">
              <button
                type="button"
                aria-label="Zoom out"
                onClick={() => adjustProductZoom(0.08)}
                className="flex h-8 w-8 items-center justify-center rounded-full border border-[#E9EDF5]/16 bg-[#111827]/80 text-[#E9EDF5] transition-colors hover:border-[#26C6DA] hover:text-[#26C6DA]"
              >
                <Minus className="h-3.5 w-3.5" />
              </button>
              <button
                type="button"
                aria-label="Zoom in"
                onClick={() => adjustProductZoom(-0.08)}
                className="flex h-8 w-8 items-center justify-center rounded-full border border-[#E9EDF5]/16 bg-[#111827]/80 text-[#E9EDF5] transition-colors hover:border-[#26C6DA] hover:text-[#26C6DA]"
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
              className="pointer-events-auto inline-flex h-8 items-center gap-1.5 rounded-full border border-[#26C6DA]/55 bg-[#111827]/88 px-3.5 font-mono-tech text-[11.5px] text-[#26C6DA] transition-colors hover:bg-[#26C6DA]/14"
            >
              <RotateCcw className="h-3 w-3" />
              <span>Reset view</span>
            </button>
          )}
        </div>
      </div>

      {/* =====================================================================
          42% STRUCTURED EXHIBITION PRODUCT SHEET (General Sans + IBM Plex Mono)
          ===================================================================== */}
      <aside
        aria-label={product.name}
        className={`pointer-events-auto relative z-10 w-full bg-gradient-to-t from-[#111827] via-[#111827]/96 to-transparent px-4 pt-2 pb-4 md:w-[42%] md:max-w-[580px] md:bg-none md:pt-0 md:pb-0 ${
          isEditorialRight ? 'md:pr-14 md:pl-2' : 'md:pl-14 md:pr-2'
        }`}
      >
        <div
          ref={crossWrapRef}
          className="rounded-2xl border border-[#30394B]/85 bg-[#111827]/88 p-4 shadow-[0_24px_60px_rgba(6,10,20,0.58)] backdrop-blur-xl will-change-transform md:p-7"
        >
          {/* 1. Category, Chapter Counter & SKU */}
          <div
            ref={eyebrowRef}
            className="flex items-center justify-between gap-3"
            style={{ opacity: 0 }}
          >
            <div className="inline-flex items-center gap-2">
              <span className="h-2 w-2 rounded-full bg-[#4263FF]" aria-hidden="true" />
              <span className="text-[12.5px] font-medium text-[#26C6DA] md:text-[13.5px]">
                {product.categoryLabel}
              </span>
            </div>
            <span className="font-mono-tech text-[11px] text-[#AEB8CA] md:text-[11.5px]">
              0{stopIdx + 1}/05 · {product.sku}
            </span>
          </div>

          {/* 2. Strong, Unmistakable General Sans Product Name */}
          <h2
            ref={nameRef}
            data-testid="focused-product-name"
            className="alpha-product-title mt-1.5 text-[24px] text-[#E9EDF5] md:mt-2 md:text-[34px] xl:text-[38px]"
            style={{ opacity: 0 }}
          >
            {product.name}
          </h2>

          {/* 3. Prominent Positioning Statement */}
          <p
            ref={headlineRef}
            className="alpha-positioning-line mt-1 line-clamp-2 text-[14.5px] text-[#DCE3F0] md:mt-2 md:line-clamp-none md:text-[18px]"
            style={{ opacity: 0 }}
          >
            {product.positioningStatement}
          </p>

          {/* 4. Readable Supporting Description */}
          <p
            ref={copyRef}
            className="mt-1.5 hidden text-[14px] leading-[1.58] text-[#AEB8CA] sm:line-clamp-2 md:mt-2.5 md:block md:line-clamp-none md:text-[15px] md:leading-[1.62]"
            style={{ opacity: 0 }}
          >
            {product.description}
          </p>

          {/* 5. Key Benefit Modules + Verified Finishes */}
          <div ref={specsRef} className="mt-3 md:mt-5" style={{ opacity: 0 }}>
            <div className="hidden grid-cols-3 gap-2.5 md:grid">
              {product.keyBenefits.map((b) => (
                <div
                  key={b.title}
                  className="rounded-xl border border-[#30394B] bg-[#182235] p-3"
                >
                  <p className="font-mono-tech text-[12px] font-medium text-[#26C6DA]">
                    {b.metric}
                  </p>
                  <p className="mt-1 text-[13px] font-semibold leading-tight text-[#E9EDF5]">
                    {b.title}
                  </p>
                </div>
              ))}
            </div>

            {/* Mobile compact spec bar */}
            <div className="flex flex-wrap gap-1.5 md:hidden">
              {product.essentialSpecs.slice(0, 2).map((s) => (
                <span
                  key={s.label}
                  className="rounded-md border border-[#30394B] bg-[#182235] px-2 py-0.5 font-mono-tech text-[11px] text-[#DCE3F0]"
                >
                  {s.value}
                </span>
              ))}
            </div>

            {/* Finish Swatch Row + Compatibility */}
            <div className="mt-2.5 flex flex-wrap items-center justify-between gap-3 border-t border-[#30394B]/80 pt-2.5 md:mt-3.5 md:pt-3.5">
              <div className="flex items-center gap-3">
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
                            ? 'scale-120 ring-2 ring-[#26C6DA] ring-offset-2 ring-offset-[#111827]'
                            : 'opacity-80 hover:opacity-100'
                        }`}
                        style={{ backgroundColor: sw.chassisHex }}
                      />
                    );
                  })}
                </div>
                <div>
                  <span
                    data-testid="active-finish-label"
                    className="block text-[13.5px] font-medium text-[#E9EDF5]"
                  >
                    {activeSwatch.name}
                  </span>
                  <span className="hidden font-mono-tech text-[11px] text-[#AEB8CA] md:block">
                    {compatibleNames ? `Pairs with ${compatibleNames}` : activeSwatch.materialNote}
                  </span>
                </div>
              </div>
            </div>
          </div>

          {/* 6. Price & Primary Electric Blue Action */}
          <div
            ref={actionRef}
            className="mt-4 flex flex-wrap items-center justify-between gap-4 border-t border-[#30394B]/80 pt-4 md:mt-5"
            style={{ opacity: 0 }}
          >
            <span
              data-testid="focused-product-price"
              className="text-[26px] font-semibold tracking-[-0.025em] tabular-nums text-[#E9EDF5] md:text-[32px]"
            >
              ${product.price.toLocaleString()}
            </span>

            <div className="flex flex-wrap items-center gap-2.5 md:gap-3.5">
              <button
                type="button"
                data-testid="add-to-bag-btn"
                onClick={() => {
                  installationSound.triggerUiTick(760);
                  onAddToBag(product.id, activeFinish);
                }}
                className="rounded-xl bg-[#4263FF] px-6 py-2.5 text-[14px] font-semibold text-white shadow-[0_8px_24px_rgba(66,99,255,0.34)] transition-colors hover:bg-[#5472FF] md:px-7 md:py-3 md:text-[14.5px]"
              >
                Reserve
              </button>

              <button
                type="button"
                data-testid="open-specs-btn"
                onClick={() => onOpenSpecs(product)}
                className="rounded-xl border border-[#30394B] bg-[#182235] px-4 py-2.5 text-[13.5px] font-medium text-[#E9EDF5] transition-colors hover:border-[#26C6DA] hover:text-[#26C6DA] md:py-3"
              >
                Specs
              </button>

              <button
                type="button"
                data-testid="focused-product-route-btn"
                onClick={() => onNavigateProduct(product.id)}
                className="inline-flex items-center gap-1 px-2 py-2 text-[13.5px] font-medium text-[#AEB8CA] transition-colors hover:text-[#E9EDF5]"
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
