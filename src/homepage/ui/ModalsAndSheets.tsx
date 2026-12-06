import { useEffect } from 'react';
import { X, Check } from 'lucide-react';
import {
  CatalogProduct,
  FinishId,
  FINISH_SWATCHES,
} from '../../catalog/products';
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
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [product, onClose]);

  if (!product) return null;
  const swatch = FINISH_SWATCHES[selectedFinish] ?? FINISH_SWATCHES[product.defaultFinish];

  return (
    <div
      data-testid="product-specs-modal"
      role="dialog"
      aria-modal="true"
      aria-label={`${product.name} Specifications`}
      className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6 md:p-10"
    >
      <div
        onClick={onClose}
        className="absolute inset-0 bg-[#0B101B]/82 backdrop-blur-sm"
      />

      <div className="relative z-10 max-h-[88vh] w-full max-w-2xl overflow-y-auto rounded-2xl border border-[#30394B] bg-[#141D2E] p-6 text-[#E9EDF5] shadow-[0_28px_80px_rgba(5,9,18,0.68)] md:p-10">
        <div className="flex items-start justify-between gap-4 border-b border-[#30394B] pb-5">
          <div>
            <div className="flex items-center gap-2 font-mono-tech text-[12px] text-[#26C6DA]">
              <span>{product.categoryLabel}</span>
              <span className="text-[#30394B]">·</span>
              <span className="text-[#AEB8CA]">{product.sku}</span>
            </div>
            <h2 className="alpha-product-title mt-1.5 text-[30px] text-[#E9EDF5] md:text-[38px]">
              {product.name}
            </h2>
            <p className="mt-1 text-[15px] text-[#AEB8CA]">
              {swatch.name} — {swatch.materialNote}
            </p>
          </div>

          <button
            type="button"
            data-testid="close-specs-btn"
            onClick={onClose}
            aria-label="Close specifications"
            className="flex h-9 w-9 items-center justify-center rounded-full border border-[#30394B] bg-[#1B253A] text-[#E9EDF5] transition-colors hover:border-[#26C6DA] hover:text-[#26C6DA]"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="mt-6 space-y-5">
          {product.specGroups.map((group) => (
            <div
              key={group.groupTitle}
              className="rounded-xl border border-[#30394B] bg-[#182236] p-5"
            >
              <h3 className="text-[14.5px] font-semibold text-[#26C6DA]">
                {group.groupTitle}
              </h3>
              <dl className="mt-3 divide-y divide-[#30394B]/70 text-[14.5px]">
                {group.items.map((row) => (
                  <div
                    key={row.label}
                    className="flex flex-col justify-between gap-1 py-2.5 sm:flex-row sm:items-baseline"
                  >
                    <dt className="text-[#AEB8CA]">{row.label}</dt>
                    <dd className="font-mono-tech text-[13.5px] text-[#E9EDF5]">
                      {row.value}
                    </dd>
                  </div>
                ))}
              </dl>
            </div>
          ))}
        </div>

        <div className="mt-6">
          <h3 className="text-[14.5px] font-semibold text-[#E9EDF5]">
            Engineered Hardware Architecture
          </h3>
          <ul className="mt-3 space-y-2 text-[14.5px] text-[#DCE3F0]">
            {product.features.map((feat) => (
              <li key={feat} className="flex items-start gap-2.5">
                <Check className="mt-1 h-4 w-4 shrink-0 text-[#26C6DA]" />
                <span>{feat}</span>
              </li>
            ))}
          </ul>
        </div>

        <div className="mt-7 flex flex-wrap items-center justify-between gap-4 border-t border-[#30394B] pt-6">
          <span className="text-[28px] font-semibold tracking-[-0.02em] tabular-nums text-[#E9EDF5]">
            ${product.price.toLocaleString()}
          </span>

          <button
            type="button"
            onClick={() => {
              onAddToBag(product.id, selectedFinish);
              onClose();
            }}
            className="rounded-xl bg-[#4263FF] px-7 py-3 text-[14.5px] font-semibold text-white shadow-[0_8px_24px_rgba(66,99,255,0.34)] transition-colors hover:bg-[#5472FF]"
          >
            Reserve {product.shortTitle}
          </button>
        </div>
      </div>
    </div>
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
      'Eight engineered audio instruments arranged around a bright circular 3D exhibition floor, each with an architectural stage, material study, and 360-degree inspection.',
    actionLabel: 'Return to Listening Space',
  },
  studio: {
    eyebrow: 'Material Systems',
    title: 'Engineered Finishes & Alloys',
    summary:
      'Electric Blue, Ceramic Frost, Deep Space, Ion Cyan, Spectral Violet, and Acid Lime pair satin anodized aluminum and matte ceramic surfaces with CNC-brushed titanium hardware.',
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
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [destination, onClose]);

  if (!destination) return null;
  const info = DESTINATION_COPY[destination];

  return (
    <div
      data-testid="destination-preview-modal"
      role="dialog"
      aria-modal="true"
      aria-label={info.title}
      className="fixed inset-0 z-50 flex items-center justify-center p-5"
    >
      <div
        onClick={onClose}
        className="absolute inset-0 bg-[#0B101B]/82 backdrop-blur-sm"
      />

      <div className="relative z-10 w-full max-w-lg rounded-2xl border border-[#30394B] bg-[#141D2E] p-8 text-[#E9EDF5] shadow-[0_28px_80px_rgba(5,9,18,0.68)] md:p-10">
        <div className="flex items-center justify-between">
          <span className="font-mono-tech text-[12px] text-[#26C6DA]">
            {info.eyebrow}
          </span>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close"
            className="flex h-8 w-8 items-center justify-center rounded-full border border-[#30394B] text-[#AEB8CA] hover:border-[#26C6DA] hover:text-[#E9EDF5]"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <h2 className="alpha-product-title mt-3 text-[28px] text-[#E9EDF5] md:text-[34px]">
          {info.title}
        </h2>
        <p className="mt-3 text-[16px] leading-[1.65] text-[#AEB8CA]">{info.summary}</p>

        <div className="mt-8 flex items-center justify-end gap-4 text-[14px]">
          <button
            type="button"
            onClick={onClose}
            className="px-3 py-2 text-[#AEB8CA] hover:text-[#E9EDF5]"
          >
            Close
          </button>
          <button
            type="button"
            onClick={() => {
              onClose();
              scrollToStop(0);
            }}
            className="rounded-xl bg-[#4263FF] px-6 py-2.5 font-semibold text-white hover:bg-[#5472FF]"
          >
            {info.actionLabel}
          </button>
        </div>
      </div>
    </div>
  );
}
