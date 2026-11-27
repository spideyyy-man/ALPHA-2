import { useEffect } from 'react';
import { X, Check, ArrowRight } from 'lucide-react';
import {
  CatalogProduct,
  FinishId,
  FINISH_SWATCHES,
} from '../../catalog/products';
import { FutureDestinationId } from './HeaderBar';
import { scrollToClosing, scrollToStop } from '../timeline/assemblyController';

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
      aria-label={`${product.name} Technical Specifications`}
      className="fixed inset-0 z-50 flex items-center justify-center p-4 md:p-8"
    >
      <div onClick={onClose} className="absolute inset-0 bg-black/72 backdrop-blur-xs" />

      <div className="alpha-folio-panel relative z-10 max-h-[86vh] w-full max-w-2xl overflow-y-auto rounded-3xl p-6 md:p-9">
        <div className="flex items-start justify-between gap-4 border-b border-white/10 pb-4">
          <div>
            <p className="font-telemetry text-[10px] tracking-[0.22em] uppercase text-[#e4c391]">
              TECHNICAL DOSSIER · {product.sku}
            </p>
            <h2 className="font-display mt-1 text-2xl font-semibold text-[#f2ede4]">
              {product.name}
            </h2>
            <p className="mt-0.5 text-xs text-[#a9a093]">{product.tagline}</p>
          </div>

          <button
            type="button"
            data-testid="close-specs-btn"
            onClick={onClose}
            aria-label="Close specifications"
            className="rounded-full border border-white/15 p-2 text-[#b4aba0] hover:border-white/35 hover:text-[#f2ede4]"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <dl className="mt-5 grid gap-3 sm:grid-cols-2">
          {[
            ['Amplification & Output', product.powerOutput],
            ['Frequency Response', product.frequencyResponse],
            ['Physical Dimensions', product.dimensions],
            ['Net Mass', product.weight],
            ['Connectivity & Inputs', product.connectivity],
            ['Power Architecture', product.powerSource],
            ['Environmental Protection', product.environmentalRating],
            ['Selected Enclosure Finish', `${swatch.name} (${swatch.code})`],
          ].map(([label, val]) => (
            <div key={label} className="rounded-xl border border-white/8 bg-white/[0.03] p-3.5">
              <dt className="font-telemetry text-[9px] tracking-[0.18em] uppercase text-[#948b7f]">
                {label}
              </dt>
              <dd className="mt-1 text-xs font-medium text-[#f2ede4]">{val}</dd>
            </div>
          ))}
        </dl>

        <div className="mt-5 border-t border-white/10 pt-4">
          <h3 className="font-telemetry text-[10px] tracking-[0.18em] uppercase text-[#9c9386]">
            Architectural & Acoustic Highlights
          </h3>
          <ul className="mt-2.5 space-y-2">
            {product.features.map((feat) => (
              <li key={feat} className="flex items-start gap-2.5 text-xs text-[#cfc7ba]">
                <Check className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#e4c391]" />
                <span>{feat}</span>
              </li>
            ))}
          </ul>
        </div>

        <div className="mt-6 flex items-center justify-between gap-4 border-t border-white/10 pt-5">
          <div>
            <span className="font-telemetry text-xs text-[#9c9386]">Direct Price</span>
            <div className="font-telemetry text-2xl font-medium text-[#f2ede4]">
              ${product.price.toLocaleString()}
            </div>
          </div>

          <button
            type="button"
            onClick={() => {
              onAddToBag(product.id, selectedFinish);
              onClose();
            }}
            className="rounded-full bg-[#f2ede4] px-6 py-3 text-xs font-semibold tracking-[0.12em] uppercase text-[#11100f] hover:bg-[#e4c391]"
          >
            Add to Residence Bag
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
    eyebrow: 'ALPHA 2.0 · COLLECTIONS',
    title: 'Multi-System Architectural Collection',
    summary:
      'All five core residential instruments are installed directly inside this Listening Residence, with the remaining three studio, tower, and portable instruments available in the Complete Catalog below.',
    actionLabel: 'View All 8 Catalog Systems',
  },
  studio: {
    eyebrow: 'ALPHA 2.0 · ALPHA STUDIO',
    title: 'Bespoke Anodizing & Acoustic Finish Atelier',
    summary:
      'Preview Obsidian Carbon, Sandstone Titanium, Champagne Brass, Signal Vermilion, and Field Olive directly on every instrument inside the Listening Room.',
    actionLabel: 'Inspect Monolith 01 Finishes',
  },
  engineering: {
    eyebrow: 'ALPHA 2.0 · ACOUSTIC ENGINEERING',
    title: 'Force-Cancelling Architecture & CNC Billet Craft',
    summary:
      'Every ALPHA enclosure is milled for zero parasitic resonance, pairing custom Class-D bi-amplification with room-boundary DSP calibration and Sorbothane mechanical decoupling.',
    actionLabel: 'Inspect Acoustic Systems',
  },
  story: {
    eyebrow: 'ALPHA 2.0 · BRAND MONOGRAPH',
    title: 'HEAR THE UNSEEN.',
    summary:
      'ALPHA creates industrial sound instruments conceived as permanent residential architecture—uniting gallery restraint, laboratory precision, and warm human living.',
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
      className="fixed inset-0 z-50 flex items-center justify-center p-4"
    >
      <div onClick={onClose} className="absolute inset-0 bg-black/70 backdrop-blur-xs" />

      <div className="alpha-folio-panel relative z-10 w-full max-w-lg rounded-3xl p-7">
        <div className="flex items-center justify-between">
          <span className="font-telemetry text-[10px] tracking-[0.22em] uppercase text-[#e4c391]">
            {info.eyebrow}
          </span>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close"
            className="rounded-full border border-white/15 p-1.5 text-[#b4aba0] hover:text-[#f2ede4]"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <h2 className="font-editorial mt-3 text-3xl text-[#f2ede4]">{info.title}</h2>
        <p className="mt-3 text-sm leading-relaxed text-[#bfb7aa]">{info.summary}</p>

        <div className="mt-6 flex items-center justify-end gap-3">
          <button
            type="button"
            onClick={onClose}
            className="rounded-full border border-white/15 px-4 py-2.5 text-xs text-[#cfc7ba] hover:text-[#f2ede4]"
          >
            Close
          </button>
          <button
            type="button"
            onClick={() => {
              onClose();
              if (destination === 'collections') {
                scrollToClosing();
              } else {
                scrollToStop(0);
              }
            }}
            className="flex items-center gap-1.5 rounded-full bg-[#f2ede4] px-5 py-2.5 text-xs font-semibold tracking-[0.1em] uppercase text-[#11100f] hover:bg-[#e4c391]"
          >
            {info.actionLabel}
            <ArrowRight className="h-3.5 w-3.5" />
          </button>
        </div>
      </div>
    </div>
  );
}
