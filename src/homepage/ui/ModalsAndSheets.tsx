import { useEffect } from 'react';
import { X, Check } from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';
import {
  CatalogProduct,
  FinishId,
  FINISH_SWATCHES,
} from '../../catalog/products';
import { ALPHA_MOTION_CURVES } from '../../motion/eases';
import { pauseSmoothScroll, resumeSmoothScroll } from '../../motion/motionEngine';
import { FutureDestinationId } from './HeaderBar';
import { scrollToStop } from '../timeline/assemblyController';

interface ProductSpecsModalProps {
  product: CatalogProduct | null;
  selectedFinish: FinishId;
  onClose: () => void;
  onAddToBag: (productId: string, finish: FinishId) => void;
}

export function ProductSpecsModal({
  product,
  selectedFinish,
  onClose,
  onAddToBag,
}: ProductSpecsModalProps) {
  useEffect(() => {
    if (!product) return;
    pauseSmoothScroll();
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => {
      window.removeEventListener('keydown', onKey);
      resumeSmoothScroll();
    };
  }, [product, onClose]);

  const swatch = product
    ? FINISH_SWATCHES[selectedFinish] ?? FINISH_SWATCHES[product.defaultFinish]
    : null;

  return (
    <AnimatePresence>
      {product && swatch && (
        <motion.div
          data-testid="product-specs-modal"
          role="dialog"
          aria-modal="true"
          aria-label={`${product.name} Specifications`}
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.24, ease: ALPHA_MOTION_CURVES.editorial }}
          className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6 md:p-10"
        >
          <div
            onClick={onClose}
            className="absolute inset-0 bg-[#050608]/86 backdrop-blur-md"
          />

          <motion.div
            initial={{ opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 12 }}
            transition={{ duration: 0.32, ease: ALPHA_MOTION_CURVES.editorial }}
            className="relative z-10 max-h-[88vh] w-full max-w-2xl overflow-y-auto border border-[#F3F4F6]/14 bg-[#0E1015] p-6 text-[#F3F4F6] shadow-[0_36px_96px_rgba(0,0,0,0.75)] md:p-10"
          >
            <div className="flex items-start justify-between gap-4 border-b border-[#F3F4F6]/12 pb-6">
              <div>
                <div className="flex items-center gap-2.5 font-mono-tech text-[11px] uppercase tracking-[0.16em] text-[#F3F4F6]/48">
                  <span>{product.categoryLabel}</span>
                  <span>/</span>
                  <span>{product.sku}</span>
                </div>
                <h2 className="alpha-product-title-compact mt-2 text-[#F3F4F6]">
                  {product.name}
                </h2>
                <p className="mt-1.5 text-[14.5px] text-[#F3F4F6]/58">
                  {swatch.name} — {swatch.materialNote}
                </p>
              </div>

              <button
                type="button"
                data-testid="close-specs-btn"
                onClick={onClose}
                aria-label="Close specifications"
                className="flex h-9 w-9 shrink-0 items-center justify-center rounded-[2px] border border-[#F3F4F6]/16 text-[#F3F4F6]/70 transition-colors hover:border-[#F3F4F6] hover:text-[#F3F4F6]"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="mt-6 divide-y divide-[#F3F4F6]/10">
              {product.specGroups.map((group) => (
                <div key={group.groupTitle} className="py-5 first:pt-0">
                  <h3 className="alpha-index-label text-[#F3F4F6]/48">
                    {group.groupTitle}
                  </h3>
                  <dl className="mt-3 divide-y divide-[#F3F4F6]/8 text-[14.5px]">
                    {group.items.map((row) => (
                      <div
                        key={row.label}
                        className="flex flex-col justify-between gap-1 py-2.5 sm:flex-row sm:items-baseline"
                      >
                        <dt className="text-[#F3F4F6]/58">{row.label}</dt>
                        <dd className="font-mono-tech text-[13px] text-[#F3F4F6]">
                          {row.value}
                        </dd>
                      </div>
                    ))}
                  </dl>
                </div>
              ))}
            </div>

            <div className="mt-4 border-t border-[#F3F4F6]/12 pt-6">
              <h3 className="alpha-index-label text-[#F3F4F6]/48">
                Engineered Hardware Architecture
              </h3>
              <ul className="mt-3.5 space-y-2.5 text-[14.5px] text-[#F3F4F6]/78">
                {product.features.map((feat) => (
                  <li key={feat} className="flex items-start gap-2.5">
                    <Check className="mt-1 h-3.5 w-3.5 shrink-0 text-[#F3F4F6]/55" />
                    <span>{feat}</span>
                  </li>
                ))}
              </ul>
            </div>

            <div className="mt-8 flex flex-wrap items-center justify-between gap-4 border-t border-[#F3F4F6]/12 pt-6">
              <span className="text-[28px] font-semibold tracking-[-0.03em] tabular-nums text-[#F3F4F6]">
                ${product.price.toLocaleString()}
              </span>

              <button
                type="button"
                onClick={() => {
                  onAddToBag(product.id, selectedFinish);
                  onClose();
                }}
                className="alpha-btn-monolith px-7 py-3 text-[14px]"
              >
                Reserve {product.shortTitle}
              </button>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

const DESTINATION_COPY: Record<
  FutureDestinationId,
  { eyebrow: string; title: string; summary: string; actionLabel: string }
> = {
  collections: {
    eyebrow: 'Spatial Exhibition',
    title: 'Circular ALPHA Product Gallery',
    summary:
      'Eight engineered audio instruments arranged around an architectural 3D exhibition rotunda, each with a custom museum stage, live finish study, and 360-degree inspection.',
    actionLabel: 'Return to Listening Space',
  },
  studio: {
    eyebrow: 'Material Systems',
    title: 'Engineered Finishes & Alloys',
    summary:
      'Obsidian Titanium, Ceramic Frost, Midnight Cobalt, Glacier Slate, Smoked Graphite, and Field Olive pair bead-blasted anodized aluminum and warm mineral ceramics with brushed champagne bronze and raw titanium hardware.',
    actionLabel: 'Inspect Monolith 01',
  },
  engineering: {
    eyebrow: 'Acoustic Architecture',
    title: 'Mechanical Silence, Pure Excursion',
    summary:
      'Rigid billet and polymer enclosures eliminate cabinet resonance, pairing precision dispersion waveguides and opposing force-cancelling drivers with room-boundary DSP calibration.',
    actionLabel: 'Explore Installed Systems',
  },
  story: {
    eyebrow: 'ALPHA Identity',
    title: 'Hear the Unseen.',
    summary:
      'ALPHA designs future-facing acoustic instruments as sculptural architectural objects—uniting industrial precision, clear material contrast, and effortless spatial sound.',
    actionLabel: 'Enter Listening Space',
  },
};

export function DestinationPreviewModal({
  destination,
  onClose,
}: {
  destination: FutureDestinationId | null;
  onClose: () => void;
}) {
  useEffect(() => {
    if (!destination) return;
    pauseSmoothScroll();
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => {
      window.removeEventListener('keydown', onKey);
      resumeSmoothScroll();
    };
  }, [destination, onClose]);

  const info = destination ? DESTINATION_COPY[destination] : null;

  return (
    <AnimatePresence>
      {destination && info && (
        <motion.div
          data-testid="destination-preview-modal"
          role="dialog"
          aria-modal="true"
          aria-label={info.title}
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.24, ease: ALPHA_MOTION_CURVES.editorial }}
          className="fixed inset-0 z-50 flex items-center justify-center p-5"
        >
          <div
            onClick={onClose}
            className="absolute inset-0 bg-[#050608]/86 backdrop-blur-md"
          />

          <motion.div
            initial={{ opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 12 }}
            transition={{ duration: 0.32, ease: ALPHA_MOTION_CURVES.editorial }}
            className="relative z-10 w-full max-w-lg border border-[#F3F4F6]/14 bg-[#0E1015] p-8 text-[#F3F4F6] shadow-[0_36px_96px_rgba(0,0,0,0.75)] md:p-10"
          >
            <div className="flex items-center justify-between border-b border-[#F3F4F6]/12 pb-4">
              <span className="alpha-index-label text-[#F3F4F6]/48">
                {info.eyebrow}
              </span>
              <button
                type="button"
                onClick={onClose}
                aria-label="Close"
                className="flex h-8 w-8 items-center justify-center rounded-[2px] border border-[#F3F4F6]/16 text-[#F3F4F6]/68 hover:border-[#F3F4F6] hover:text-[#F3F4F6]"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <h2 className="font-editorial mt-5 text-[34px] leading-[1.04] tracking-[-0.02em] text-[#F3F4F6] md:text-[42px]">
              {info.title}
            </h2>
            <p className="mt-4 text-[15.5px] leading-[1.68] text-[#F3F4F6]/62">
              {info.summary}
            </p>

            <div className="mt-8 flex items-center justify-end gap-4 border-t border-[#F3F4F6]/12 pt-5 text-[13.5px]">
              <button
                type="button"
                onClick={onClose}
                className="px-3 py-2 font-mono-tech text-[11px] uppercase tracking-[0.14em] text-[#F3F4F6]/55 hover:text-[#F3F4F6]"
              >
                Close
              </button>
              <button
                type="button"
                onClick={() => {
                  onClose();
                  scrollToStop(0);
                }}
                className="alpha-btn-monolith px-6 py-2.5 text-[13.5px]"
              >
                {info.actionLabel}
              </button>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
