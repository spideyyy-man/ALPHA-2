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
      aria-label={`${product.name} Technical Sheet`}
      className="fixed inset-0 z-50 flex items-center justify-center p-5 md:p-10"
    >
      <div onClick={onClose} className="absolute inset-0 bg-[#111619]/78 backdrop-blur-xs" />

      <div className="alpha-editorial-surface relative z-10 max-h-[86vh] w-full max-w-2xl overflow-y-auto border border-[#F0EEE8]/10 p-7 md:p-11">
        <div className="flex items-start justify-between gap-4 border-b border-[#F0EEE8]/10 pb-5">
          <div>
            <p className="text-[13px] text-[#84999B]">
              {product.categoryLabel} · <span className="font-spec text-[12px]">{product.sku}</span>
            </p>
            <h2 className="font-editorial mt-1 text-3xl text-[#F0EEE8] md:text-4xl">
              {product.name}
            </h2>
          </div>

          <button
            type="button"
            data-testid="close-specs-btn"
            onClick={onClose}
            aria-label="Close specifications"
            className="p-1.5 text-[#D9D7D0] hover:text-[#F0EEE8]"
          >
            <X className="h-4 w-4 stroke-[1.5]" />
          </button>
        </div>

        <dl className="mt-6 divide-y divide-[#F0EEE8]/10 border-b border-[#F0EEE8]/10 text-[14px]">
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
              <dt className="text-[#77736B]">{label}</dt>
              <dd className="font-spec text-[13px] text-[#F0EEE8]">{val}</dd>
            </div>
          ))}
        </dl>

        <div className="mt-6">
          <p className="text-[13px] text-[#77736B]">Engineering notes</p>
          <ul className="mt-3 space-y-2 text-[14px] text-[#D9D7D0]">
            {product.features.map((feat) => (
              <li key={feat} className="flex items-baseline gap-3">
                <span className="h-1 w-1 shrink-0 rounded-full bg-[#84999B]" />
                <span>{feat}</span>
              </li>
            ))}
          </ul>
        </div>

        <div className="mt-8 flex items-center justify-between gap-4 border-t border-[#F0EEE8]/10 pt-6">
          <span className="font-spec text-xl text-[#F0EEE8]">
            ${product.price.toLocaleString()}
          </span>

          <button
            type="button"
            onClick={() => {
              onAddToBag(product.id, selectedFinish);
              onClose();
            }}
            className="bg-[#F0EEE8] px-6 py-2.5 text-[13px] font-medium text-[#111619] transition-colors hover:bg-[#D9D7D0]"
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
    title: 'The Complete Architectural Line',
    summary:
      'Five ALPHA instruments are installed across this residence. Dedicated multi-room and outdoor collection views are part of the broader ALPHA 2.0 platform.',
    actionLabel: 'Return to Listening Room',
  },
  studio: {
    eyebrow: 'ALPHA Studio',
    title: 'Material & Finish Atelier',
    summary:
      'Anodized Slate, Raw Titanium, Field Olive, Signal Vermilion, and Brushed Brass can be previewed directly on each physical instrument in the room.',
    actionLabel: 'Inspect Monolith 01',
  },
  engineering: {
    eyebrow: 'Acoustic Engineering',
    title: 'Mechanical Silence, Pure Excursion',
    summary:
      'Every enclosure is machined to eliminate parasitic cabinet vibration, pairing opposing force-cancelling drivers with room-boundary DSP calibration.',
    actionLabel: 'Explore Room Instruments',
  },
  story: {
    eyebrow: 'Brand Story',
    title: 'Hear the Unseen.',
    summary:
      'ALPHA approaches audio hardware as permanent industrial design—objects conceived with the restraint of architecture and the discipline of studio monitors.',
    actionLabel: 'Enter Residence',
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
      <div onClick={onClose} className="absolute inset-0 bg-[#111619]/78 backdrop-blur-xs" />

      <div className="alpha-editorial-surface relative z-10 w-full max-w-lg border border-[#F0EEE8]/10 p-8 md:p-10">
        <div className="flex items-center justify-between">
          <span className="text-[13px] text-[#84999B]">{info.eyebrow}</span>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close"
            className="p-1 text-[#D9D7D0] hover:text-[#F0EEE8]"
          >
            <X className="h-4 w-4 stroke-[1.5]" />
          </button>
        </div>

        <h2 className="font-editorial mt-3 text-3xl text-[#F0EEE8] md:text-4xl">{info.title}</h2>
        <p className="mt-3 text-[15px] leading-[1.65] text-[#D9D7D0]/90">{info.summary}</p>

        <div className="mt-8 flex items-center justify-end gap-6 text-[13px]">
          <button
            type="button"
            onClick={onClose}
            className="text-[#77736B] hover:text-[#F0EEE8]"
          >
            Close
          </button>
          <button
            type="button"
            onClick={() => {
              onClose();
              scrollToStop(0);
            }}
            className="bg-[#F0EEE8] px-5 py-2.5 font-medium text-[#111619] hover:bg-[#D9D7D0]"
          >
            {info.actionLabel}
          </button>
        </div>
      </div>
    </div>
  );
}
