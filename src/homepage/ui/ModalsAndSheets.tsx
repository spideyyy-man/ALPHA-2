import { useEffect } from 'react';
import { X } from 'lucide-react';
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
      className="fixed inset-0 z-50 flex items-center justify-center p-5 md:p-10"
    >
      <div onClick={onClose} className="absolute inset-0 bg-[#090D1F]/82 backdrop-blur-xs" />

      <div className="alpha-editorial-plane relative z-10 max-h-[86vh] w-full max-w-2xl overflow-y-auto border-l border-[#405CFF]/45 p-8 md:p-12">
        <div className="flex items-start justify-between gap-4 border-b border-[#E8ECF5]/10 pb-5">
          <div>
            <p className="text-[13px] font-medium tracking-[0.08em] uppercase text-[#50D9E8]">
              {product.categoryLabel} · <span className="font-spec text-[12px] text-[#9AA9CE]">{product.sku}</span>
            </p>
            <h2 className="font-editorial mt-2 text-3xl text-[#E8ECF5] md:text-5xl">
              {product.name}
            </h2>
          </div>

          <button
            type="button"
            data-testid="close-specs-btn"
            onClick={onClose}
            aria-label="Close specifications"
            className="p-1.5 text-[#C8D3EC] hover:text-[#E8ECF5]"
          >
            <X className="h-4 w-4 stroke-[1.5]" />
          </button>
        </div>

        <dl className="mt-6 divide-y divide-[#E8ECF5]/10 border-b border-[#E8ECF5]/10 text-[15px]">
          {[
            ['Amplification', product.powerOutput],
            ['Frequency response', product.frequencyResponse],
            ['Dimensions', product.dimensions],
            ['Mass', product.weight],
            ['Connectivity', product.connectivity],
            ['Power', product.powerSource],
            ['Environmental rating', product.environmentalRating],
            ['Selected finish', swatch.name],
          ].map(([label, val]) => (
            <div key={label} className="flex flex-col justify-between gap-1 py-3 sm:flex-row sm:items-baseline">
              <dt className="text-[#8E9DC4]">{label}</dt>
              <dd className="font-spec text-[13.5px] text-[#E8ECF5]">{val}</dd>
            </div>
          ))}
        </dl>

        <div className="mt-6">
          <p className="text-[13px] uppercase tracking-[0.08em] text-[#8E9DC4]">
            Acoustic &amp; Industrial Architecture
          </p>
          <ul className="mt-3 space-y-2.5 text-[15px] text-[#C8D3EC]">
            {product.features.map((feat) => (
              <li key={feat} className="flex items-baseline gap-3">
                <span className="h-1.5 w-1.5 shrink-0 rounded-full bg-[#50D9E8]" />
                <span>{feat}</span>
              </li>
            ))}
          </ul>
        </div>

        <div className="mt-8 flex items-center justify-between gap-4 border-t border-[#E8ECF5]/10 pt-6">
          <span className="font-sans-brand text-2xl font-medium tabular-nums text-[#E8ECF5]">
            ${product.price.toLocaleString()}
          </span>

          <button
            type="button"
            onClick={() => {
              onAddToBag(product.id, selectedFinish);
              onClose();
            }}
            className="bg-[#405CFF] px-6 py-3 text-[14px] font-medium text-[#E8ECF5] transition-colors hover:bg-[#526CFF]"
          >
            Reserve instrument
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
    eyebrow: 'Collections',
    title: 'The Circular ALPHA Product Orbit',
    summary:
      'Eight architectural sound systems inhabit a continuous 3D circular gallery, pairing sculptural stage lighting with full 360-degree product inspection.',
    actionLabel: 'Return to Listening Room',
  },
  studio: {
    eyebrow: 'Material Atelier',
    title: 'Future Anodized & Ceramic Finishes',
    summary:
      'Electric Ultramarine, Ceramic Frost, Obsidian Enamel, Ion Cyan Alloy, Spectral Violet, and Acid Lime Ceramic can be previewed directly on each physical instrument.',
    actionLabel: 'Inspect Monolith 01',
  },
  engineering: {
    eyebrow: 'Acoustic Engineering',
    title: 'Mechanical Silence, Pure Excursion',
    summary:
      'Every enclosure is CNC-milled to eliminate parasitic cabinet vibration, pairing opposing force-cancelling drivers with room-boundary DSP calibration.',
    actionLabel: 'Explore Room Instruments',
  },
  story: {
    eyebrow: 'Brand Story',
    title: 'Hear the Unseen.',
    summary:
      'ALPHA conceives near-future audio hardware as permanent spatial design—sculptural instruments built with architectural clarity and acoustic discipline.',
    actionLabel: 'Enter Listening Room',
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
      <div onClick={onClose} className="absolute inset-0 bg-[#090D1F]/82 backdrop-blur-xs" />

      <div className="alpha-editorial-plane relative z-10 w-full max-w-lg border-l border-[#405CFF]/45 p-8 md:p-11">
        <div className="flex items-center justify-between">
          <span className="text-[13px] font-medium tracking-[0.10em] uppercase text-[#50D9E8]">
            {info.eyebrow}
          </span>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close"
            className="p-1 text-[#C8D3EC] hover:text-[#E8ECF5]"
          >
            <X className="h-4 w-4 stroke-[1.5]" />
          </button>
        </div>

        <h2 className="font-editorial mt-3 text-3xl text-[#E8ECF5] md:text-4xl">{info.title}</h2>
        <p className="mt-3 text-[16px] leading-[1.65] text-[#C8D3EC]">{info.summary}</p>

        <div className="mt-8 flex items-center justify-end gap-6 text-[14px]">
          <button
            type="button"
            onClick={onClose}
            className="text-[#8E9DC4] hover:text-[#E8ECF5]"
          >
            Close
          </button>
          <button
            type="button"
            onClick={() => {
              onClose();
              scrollToStop(0);
            }}
            className="bg-[#405CFF] px-6 py-2.5 font-medium text-[#E8ECF5] hover:bg-[#526CFF]"
          >
            {info.actionLabel}
          </button>
        </div>
      </div>
    </div>
  );
}
