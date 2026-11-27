import React, { useEffect, useRef, useState, useCallback } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import {
  ArrowLeft,
  Heart,
  Scale,
  Sliders,
  Maximize2,
  ChevronLeft,
  ChevronRight,
  Check,
  Layers,
  RotateCcw,
  ZoomIn,
  ZoomOut,
} from 'lucide-react';
import { ProductItem, MaterialFinish } from '../../types';
import { FINISH_CONFIGS } from '../../data/productData';
import { MagneticButton } from '../ui/MagneticButton';

interface ProductFocusPanelProps {
  product: ProductItem | null;
  focusFinish: MaterialFinish;
  focusCutaway: boolean;
  focusZoom: number;
  onChangeFinish: (finish: MaterialFinish) => void;
  onToggleCutaway: () => void;
  onChangeZoom: (nextZoom: number) => void;
  onResetRotation: () => void;
  isWishlisted: boolean;
  isCompared: boolean;
  onToggleWishlist: (id: string) => void;
  onToggleCompare: (id: string) => void;
  onOpenFullSpecs: (product: ProductItem) => void;
  onConfigureInAtelier: (product: ProductItem, finish: MaterialFinish) => void;
  onCycleProduct: (delta: number) => void;
  onClose: () => void;
  /** Configurable delay (ms) before automatic return when pointer exits dedicated inspection zone on desktop */
  autoReturnDelayMs?: number;
}

function getFieldImage(productId: string): string {
  if (
    productId === 'alpha-nomad-pro' ||
    productId === 'alpha-pulse-mini' ||
    productId === 'alpha-iso-dock'
  ) {
    return '/images/lifestyle-outdoor.jpg';
  }
  if (productId === 'alpha-titan-800') {
    return '/images/lifestyle-party.jpg';
  }
  if (productId === 'alpha-arc-atmos' || productId === 'alpha-terra-sub') {
    return '/images/lifestyle-home.jpg';
  }
  return '/images/campaign-hero.jpg';
}

export const ProductFocusPanel: React.FC<ProductFocusPanelProps> = ({
  product,
  focusFinish,
  focusCutaway,
  focusZoom,
  onChangeFinish,
  onToggleCutaway,
  onChangeZoom,
  onResetRotation,
  isWishlisted,
  isCompared,
  onToggleWishlist,
  onToggleCompare,
  onOpenFullSpecs,
  onConfigureInAtelier,
  onCycleProduct,
  onClose,
  autoReturnDelayMs = 1800,
}) => {
  const [autoReturning, setAutoReturning] = useState(false);
  const exitTimerRef = useRef<number | null>(null);
  const hoveringControlRef = useRef(false);
  const hasEnteredZoneRef = useRef(false);
  const openedAtRef = useRef<number>(0);
  const focusZoomRef = useRef<number>(focusZoom);
  const onCloseRef = useRef(onClose);
  const onCycleRef = useRef(onCycleProduct);
  const onChangeZoomRef = useRef(onChangeZoom);
  focusZoomRef.current = focusZoom;
  onCloseRef.current = onClose;
  onCycleRef.current = onCycleProduct;
  onChangeZoomRef.current = onChangeZoom;

  const cancelAutoReturn = useCallback(() => {
    if (exitTimerRef.current !== null) {
      window.clearTimeout(exitTimerRef.current);
      exitTimerRef.current = null;
    }
    setAutoReturning(false);
  }, []);

  const scheduleAutoReturn = useCallback(() => {
    if (hoveringControlRef.current || exitTimerRef.current !== null) return;
    if (performance.now() - openedAtRef.current < 900) return;
    setAutoReturning(true);
    exitTimerRef.current = window.setTimeout(() => {
      exitTimerRef.current = null;
      setAutoReturning(false);
      onCloseRef.current();
    }, autoReturnDelayMs);
  }, [autoReturnDelayMs]);

  const stepZoom = useCallback(
    (delta: number) => {
      cancelAutoReturn();
      const next = Math.max(
        0.72,
        Math.min(1.32, Number((focusZoomRef.current + delta).toFixed(2)))
      );
      onChangeZoomRef.current(next);
    },
    [cancelAutoReturn]
  );

  const isOpen = Boolean(product);

  useEffect(() => {
    if (!isOpen) {
      cancelAutoReturn();
      hasEnteredZoneRef.current = false;
      hoveringControlRef.current = false;
      return;
    }

    openedAtRef.current = performance.now();
    window.lenis?.stop();

    const onKeyDown = (e: KeyboardEvent) => {
      cancelAutoReturn();
      if (e.key === 'Escape') {
        e.preventDefault();
        onCloseRef.current();
      } else if (e.key === 'ArrowLeft') {
        onCycleRef.current(-1);
      } else if (e.key === 'ArrowRight') {
        onCycleRef.current(1);
      } else if (e.key === '+' || e.key === '=') {
        stepZoom(-0.1);
      } else if (e.key === '-' || e.key === '_') {
        stepZoom(0.1);
      }
    };

    const onPointerDown = () => {
      openedAtRef.current = performance.now();
      cancelAutoReturn();
    };

    const onWheel = () => {
      openedAtRef.current = performance.now();
      cancelAutoReturn();
    };

    const canHover =
      typeof window !== 'undefined' &&
      window.matchMedia &&
      window.matchMedia('(pointer: fine)').matches;

    const onPointerMove = (e: PointerEvent) => {
      if (!canHover || window.innerWidth < 768) return;
      if (e.buttons !== 0 || hoveringControlRef.current) {
        cancelAutoReturn();
        return;
      }
      const w = window.innerWidth;
      const h = window.innerHeight;
      const insideZone =
        e.clientX >= 18 &&
        e.clientX <= w - 8 &&
        e.clientY >= 48 &&
        e.clientY <= h - 14;

      if (insideZone) {
        hasEnteredZoneRef.current = true;
        cancelAutoReturn();
      } else if (hasEnteredZoneRef.current) {
        scheduleAutoReturn();
      }
    };

    const onDocMouseLeave = () => {
      if (!canHover || window.innerWidth < 768) return;
      if (hasEnteredZoneRef.current && !hoveringControlRef.current) {
        scheduleAutoReturn();
      }
    };

    window.addEventListener('keydown', onKeyDown);
    window.addEventListener('pointerdown', onPointerDown);
    window.addEventListener('wheel', onWheel, { passive: true });
    window.addEventListener('pointermove', onPointerMove);
    document.documentElement.addEventListener('mouseleave', onDocMouseLeave);
    return () => {
      cancelAutoReturn();
      window.removeEventListener('keydown', onKeyDown);
      window.removeEventListener('pointerdown', onPointerDown);
      window.removeEventListener('wheel', onWheel);
      window.removeEventListener('pointermove', onPointerMove);
      document.documentElement.removeEventListener('mouseleave', onDocMouseLeave);
      window.lenis?.start();
    };
  }, [isOpen, cancelAutoReturn, scheduleAutoReturn, stepZoom]);

  return (
    <AnimatePresence>
      {product && (
        <>
          {/* Persistent Top-Left Return, Cutaway & Bounded Zoom Controls */}
          <motion.div
            key="focus-back-bar"
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            transition={{ duration: 0.24, ease: [0.23, 1, 0.32, 1] }}
            onPointerEnter={() => {
              hoveringControlRef.current = true;
              cancelAutoReturn();
            }}
            onPointerLeave={() => {
              hoveringControlRef.current = false;
            }}
            className="fixed z-50 top-18 sm:top-20 left-4 sm:left-8 flex flex-wrap items-center gap-2 pointer-events-auto"
          >
            <button
              type="button"
              data-testid="focus-back-collection"
              onClick={onClose}
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-full bg-[#f1ece2] text-[#0b0e13] hover:bg-[#e5dccb] shadow-[0_12px_32px_rgba(0,0,0,0.6)] mono-label text-[10px] font-semibold focus-visible:outline-2 focus-visible:outline-[#f2a33a] transition-colors cursor-pointer"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              <span>Back to Collection</span>
              <span className="hidden sm:inline opacity-55 ml-1">ESC</span>
            </button>

            {autoReturning && (
              <span
                data-testid="focus-auto-returning"
                className="px-3 py-2 rounded-full glass-panel mono-label text-[10px] text-[#f2a33a]"
              >
                Returning to Collection…
              </span>
            )}

            <button
              type="button"
              data-testid="focus-cutaway-btn"
              aria-pressed={focusCutaway}
              onClick={onToggleCutaway}
              className={`inline-flex items-center gap-1.5 px-3.5 py-2.5 rounded-full border mono-label text-[10px] focus-visible:outline-2 focus-visible:outline-[#f2a33a] transition-colors cursor-pointer ${
                focusCutaway
                  ? 'bg-[#f2a33a]/20 border-[#f2a33a] text-[#f2a33a]'
                  : 'glass-panel text-[#f1ece2]/85 hover:border-[#f2a33a]/60'
              }`}
            >
              <Layers className="w-3.5 h-3.5" />
              <span>{focusCutaway ? 'Assembled View' : 'Internal Cutaway'}</span>
            </button>

            {/* Bounded 360° Zoom Controls (Desktop & Mobile Accessible) */}
            <div className="inline-flex items-center rounded-full glass-panel p-0.5">
              <button
                type="button"
                data-testid="focus-zoom-in"
                aria-label="Zoom In 3D Model"
                disabled={focusZoom <= 0.73}
                onClick={() => stepZoom(-0.12)}
                className="p-2 rounded-full text-[#f1ece2]/80 hover:text-[#f1ece2] disabled:opacity-35 focus-visible:outline-2 focus-visible:outline-[#f2a33a] cursor-pointer"
              >
                <ZoomIn className="w-3.5 h-3.5" />
              </button>
              <button
                type="button"
                data-testid="focus-zoom-out"
                aria-label="Zoom Out 3D Model"
                disabled={focusZoom >= 1.31}
                onClick={() => stepZoom(0.12)}
                className="p-2 rounded-full text-[#f1ece2]/80 hover:text-[#f1ece2] disabled:opacity-35 focus-visible:outline-2 focus-visible:outline-[#f2a33a] cursor-pointer"
              >
                <ZoomOut className="w-3.5 h-3.5" />
              </button>
            </div>

            <button
              type="button"
              data-testid="focus-reset-angle"
              onClick={onResetRotation}
              aria-label="Reset 3D Angle and Zoom"
              className="hidden sm:inline-flex items-center gap-1.5 px-3 py-2.5 rounded-full glass-panel mono-label text-[10px] text-[#f1ece2]/75 hover:text-[#f1ece2] focus-visible:outline-2 focus-visible:outline-[#f2a33a] cursor-pointer"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>Reset View</span>
            </button>
          </motion.div>

          {/* Subtle Bottom-Left Interaction Prompt over Open 3D Stage */}
          <motion.div
            key="focus-drag-hint"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="hidden md:flex fixed z-30 bottom-6 left-8 items-center gap-2 px-3.5 py-1.5 rounded-full bg-[#141312]/82 border border-[#f1ece2]/14 backdrop-blur-md mono-label text-[10px] text-[#f1ece2]/70 pointer-events-none"
          >
            <span className="w-1.5 h-1.5 rounded-full bg-[#d8b37c]" />
            <span>DRAG TO ROTATE 360° · SCROLL TO ZOOM · ← / → SWITCH PRODUCT</span>
          </motion.div>

          {/* Editorial Inspection Drawer */}
          <motion.aside
            key="focus-panel"
            data-testid="focus-panel"
            data-lenis-prevent
            onPointerEnter={() => {
              hoveringControlRef.current = true;
              hasEnteredZoneRef.current = true;
              cancelAutoReturn();
            }}
            onPointerLeave={() => {
              hoveringControlRef.current = false;
            }}
            initial={{ opacity: 0, x: 40, y: 20 }}
            animate={{ opacity: 1, x: 0, y: 0 }}
            exit={{ opacity: 0, x: 32, y: 14 }}
            transition={{ duration: 0.28, ease: [0.23, 1, 0.32, 1] }}
            className="fixed z-40 bottom-0 left-0 right-0 h-[42vh] md:h-auto md:top-20 md:bottom-5 md:left-auto md:right-6 md:w-[37vw] md:max-w-[475px] glass-panel rounded-t-3xl md:rounded-3xl overflow-y-auto no-scrollbar p-4 sm:p-6 flex flex-col gap-4 sm:gap-5 pointer-events-auto"
          >
            {/* Header Row */}
            <div className="flex items-start justify-between gap-3 border-b border-[#f1ece2]/10 pb-4">
              <div className="min-w-0">
                <div className="mono-label text-[10px] text-[#d8b37c]">
                  {product.categoryLabel}
                </div>
                <h3 className="font-display text-2xl sm:text-3xl font-bold text-[#f1ece2] tracking-[-0.02em] mt-1">
                  {product.name}
                </h3>
                <p className="text-xs sm:text-sm text-[#f1ece2]/68 mt-1 leading-relaxed">
                  {product.tagline}
                </p>
              </div>

              <div className="flex items-center gap-1.5 shrink-0">
                <button
                  type="button"
                  data-testid="focus-prev"
                  aria-label="Previous Speaker"
                  onClick={() => onCycleProduct(-1)}
                  className="p-2 rounded-full border border-[#f1ece2]/15 text-[#f1ece2]/80 hover:border-[#f2a33a] focus-visible:outline-2 focus-visible:outline-[#f2a33a] cursor-pointer"
                >
                  <ChevronLeft className="w-4 h-4" />
                </button>
                <button
                  type="button"
                  data-testid="focus-next"
                  aria-label="Next Speaker"
                  onClick={() => onCycleProduct(1)}
                  className="p-2 rounded-full border border-[#f1ece2]/15 text-[#f1ece2]/80 hover:border-[#f2a33a] focus-visible:outline-2 focus-visible:outline-[#f2a33a] cursor-pointer"
                >
                  <ChevronRight className="w-4 h-4" />
                </button>
              </div>
            </div>

            {/* Price & SKU */}
            <div className="flex flex-wrap items-baseline justify-between gap-2">
              <div className="flex items-baseline gap-2.5">
                <span className="font-display text-3xl font-bold text-[#f1ece2] tabular-nums">
                  ${product.price.toLocaleString()}
                </span>
                {product.compareAtPrice && (
                  <span className="mono-label text-xs text-[#f1ece2]/40 line-through tabular-nums">
                    ${product.compareAtPrice.toLocaleString()}
                  </span>
                )}
              </div>
              <span className="mono-label text-[10px] text-[#34d399]">
                SKU · {product.sku}
              </span>
            </div>

            {/* Live 3D Finish Swatches */}
            <div className="space-y-2">
              <div className="mono-label text-[10px] text-[#f1ece2]/55">
                MATERIAL FINISH · LIVE ON 3D HARDWARE
              </div>
              <div className="flex flex-wrap gap-2">
                {product.availableFinishes.map((fid) => {
                  const cfg = FINISH_CONFIGS.find((f) => f.id === fid);
                  if (!cfg) return null;
                  const active = focusFinish === fid;
                  return (
                    <button
                      key={fid}
                      type="button"
                      data-testid={`focus-finish-${fid}`}
                      aria-pressed={active}
                      onClick={() => onChangeFinish(fid)}
                      className={`flex items-center gap-2 px-3 py-1.5 rounded-full border mono-label text-[10px] focus-visible:outline-2 focus-visible:outline-[#f2a33a] transition-colors cursor-pointer ${
                        active
                          ? 'border-[#f2a33a] bg-[#f2a33a]/15 text-[#f1ece2]'
                          : 'border-[#f1ece2]/15 text-[#f1ece2]/70 hover:border-[#f1ece2]/40'
                      }`}
                    >
                      <span
                        className="w-3 h-3 rounded-full border border-white/25"
                        style={{ backgroundColor: cfg.primaryColor }}
                      />
                      <span>{cfg.name}</span>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Primary Discovery & Studio Actions */}
            <div className="flex flex-wrap items-center gap-2">
              <MagneticButton
                variant="primary"
                showArrow
                onClick={() => onConfigureInAtelier(product, focusFinish)}
                data-testid="focus-configure"
                className="flex-1"
              >
                <Sliders className="w-3.5 h-3.5" />
                <span>Configure in Studio</span>
              </MagneticButton>

              <button
                type="button"
                data-testid="focus-wishlist"
                aria-label="Save Product"
                aria-pressed={isWishlisted}
                onClick={() => onToggleWishlist(product.id)}
                className={`p-3 rounded-full border focus-visible:outline-2 focus-visible:outline-[#f2a33a] transition-colors cursor-pointer ${
                  isWishlisted
                    ? 'border-[#f2a33a] bg-[#f2a33a]/20 text-[#f2a33a]'
                    : 'border-[#f1ece2]/20 text-[#f1ece2]/80 hover:border-[#f1ece2]/50'
                }`}
              >
                <Heart className={`w-4 h-4 ${isWishlisted ? 'fill-current' : ''}`} />
              </button>

              <button
                type="button"
                data-testid="focus-compare"
                aria-label="Compare Product"
                aria-pressed={isCompared}
                onClick={() => onToggleCompare(product.id)}
                className={`p-3 rounded-full border focus-visible:outline-2 focus-visible:outline-[#f2a33a] transition-colors cursor-pointer ${
                  isCompared
                    ? 'border-[#4a7cf0] bg-[#4a7cf0]/20 text-[#4a7cf0]'
                    : 'border-[#f1ece2]/20 text-[#f1ece2]/80 hover:border-[#f1ece2]/50'
                }`}
              >
                <Scale className="w-4 h-4" />
              </button>
            </div>

            <button
              type="button"
              data-testid="focus-full-specs"
              onClick={() => onOpenFullSpecs(product)}
              className="w-full inline-flex items-center justify-center gap-2 px-3 py-2.5 rounded-xl border border-[#f1ece2]/15 hover:border-[#4a7cf0] mono-label text-[10px] text-[#f1ece2] focus-visible:outline-2 focus-visible:outline-[#f2a33a] transition-colors cursor-pointer"
            >
              <Maximize2 className="w-3.5 h-3.5 text-[#4a7cf0]" />
              <span>Full Technical Specification Sheet</span>
            </button>

            {/* Curated Key Specifications */}
            <div className="grid grid-cols-2 gap-3 p-4 rounded-2xl bg-[#0b0e13]/65 border border-[#f1ece2]/10">
              <div>
                <div className="mono-label text-[9px] text-[#f1ece2]/45">POWER</div>
                <div className="text-xs font-medium text-[#f1ece2] mt-0.5">
                  {product.powerOutput}
                </div>
              </div>
              <div>
                <div className="mono-label text-[9px] text-[#f1ece2]/45">FREQUENCY</div>
                <div className="text-xs font-medium text-[#f1ece2] mt-0.5">
                  {product.frequencyResponse}
                </div>
              </div>
              <div>
                <div className="mono-label text-[9px] text-[#f1ece2]/45">AUTONOMY</div>
                <div className="text-xs font-medium text-[#f1ece2] mt-0.5">
                  {product.batteryLife}
                </div>
              </div>
              <div>
                <div className="mono-label text-[9px] text-[#f1ece2]/45">ENCLOSURE</div>
                <div className="text-xs font-medium text-[#f1ece2] mt-0.5">
                  {product.waterproofRating}
                </div>
              </div>
            </div>

            {/* Engineering Highlights */}
            <ul className="space-y-1.5">
              {product.features.map((feat, i) => (
                <li
                  key={i}
                  className="flex items-start gap-2 text-xs text-[#f1ece2]/80 leading-relaxed"
                >
                  <Check className="w-3.5 h-3.5 text-[#d8b37c] shrink-0 mt-0.5" />
                  <span>{feat}</span>
                </li>
              ))}
            </ul>

            {/* In the Field Photo */}
            <div className="space-y-2">
              <div className="mono-label text-[10px] text-[#f1ece2]/50">
                ARCHITECTURAL CONTEXT
              </div>
              <div className="rounded-2xl overflow-hidden border border-[#f1ece2]/10 aspect-[16/9]">
                <img
                  src={getFieldImage(product.id)}
                  alt={`${product.name} in environment`}
                  loading="lazy"
                  className="w-full h-full object-cover"
                />
              </div>
            </div>

            {/* Bottom Explicit Return Button */}
            <button
              type="button"
              data-testid="focus-close"
              onClick={onClose}
              className="w-full py-3 rounded-full border border-[#f1ece2]/20 hover:border-[#f2a33a] mono-label text-[10px] text-[#f1ece2] focus-visible:outline-2 focus-visible:outline-[#f2a33a] transition-colors cursor-pointer"
            >
              ← Return to Collections Gallery
            </button>
          </motion.aside>
        </>
      )}
    </AnimatePresence>
  );
};
