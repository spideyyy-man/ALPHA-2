import React from 'react';
import { motion } from 'motion/react';
import { Eye, Compass } from 'lucide-react';
import { ALPHA_PRODUCTS } from '../../data/productData';
import { ProductItem } from '../../types';
import { KineticText } from '../ui/KineticText';

export interface PersonaWorldSpec {
  id: 'explorer' | 'creator' | 'social' | 'sanctuary';
  title: string;
  setting: string;
  story: string;
  productIds: string[];
  align: 'left' | 'right';
}

export const PERSONA_WORLDS: PersonaWorldSpec[] = [
  {
    id: 'explorer',
    title: 'The Explorer',
    setting: 'Coastal Basalt Headland',
    story: 'Sealed aluminum built for salt spray, granite ridges, and miles beyond power.',
    productIds: ['alpha-nomad-pro', 'alpha-pulse-mini'],
    align: 'left',
  },
  {
    id: 'creator',
    title: 'The Creator',
    setting: 'Midnight Listening Loft',
    story: 'Phase-coherent stereo imaging balanced between vinyl grooves and late-night drafting.',
    productIds: ['alpha-studio-duo', 'alpha-iso-dock'],
    align: 'right',
  },
  {
    id: 'social',
    title: 'The Social One',
    setting: 'Penthouse Sky Terrace',
    story: '800W of composed architectural headroom carrying open-air evenings from firelight to set time.',
    productIds: ['alpha-titan-800'],
    align: 'left',
  },
  {
    id: 'sanctuary',
    title: 'The Sanctuary Builder',
    setting: 'Private Screening Sanctuary',
    story: 'Eleven Atmos channels and 22 Hz weight anchored in quiet architectural timber.',
    productIds: ['alpha-arc-atmos', 'alpha-terra-sub'],
    align: 'right',
  },
];

interface WorldsOverlayProps {
  mode: 'immersive' | 'flow';
  worldPhase: number; // 0..3
  onGoToWorld: (phaseIdx: number) => void;
  onLocateInPlaza: (productIndex: number) => void;
  onInspectProduct: (product: ProductItem) => void;
}

export const WorldsOverlay: React.FC<WorldsOverlayProps> = ({
  mode,
  worldPhase,
  onGoToWorld,
  onLocateInPlaza,
  onInspectProduct,
}) => {
  const active = PERSONA_WORLDS[worldPhase] ?? PERSONA_WORLDS[0];
  const primaryProduct =
    ALPHA_PRODUCTS.find((p) => p.id === active.productIds[0]) ?? ALPHA_PRODUCTS[1];
  const primaryIndex = ALPHA_PRODUCTS.findIndex((p) => p.id === primaryProduct.id);
  const secondaryProduct = active.productIds[1]
    ? ALPHA_PRODUCTS.find((p) => p.id === active.productIds[1])
    : null;
  const isLeft = active.align === 'left';

  const wrapperClass =
    mode === 'immersive'
      ? 'fixed inset-0 flex flex-col justify-end px-4 sm:px-10 lg:px-14 pb-6 pointer-events-none opacity-0 invisible'
      : 'relative min-h-[75vh] flex flex-col justify-center px-5 sm:px-10 lg:px-14 py-20 border-t border-[#f1ece2]/10';

  return (
    <section data-overlay="worlds" className={wrapperClass}>
      {mode === 'immersive' && (
        <div
          aria-hidden="true"
          className="md:hidden fixed inset-x-0 bottom-0 h-[40vh] bg-gradient-to-t from-[#0b0e13] via-[#0b0e13]/90 to-transparent pointer-events-none -z-10"
        />
      )}

      <div className="max-w-[1460px] mx-auto w-full flex flex-col">
        {/* Dynamic Alternating Editorial Dossier Card (Left on Explorer/Social, Right on Creator/Sanctuary) */}
        <motion.div
          key={active.id}
          initial={{ opacity: 0, x: isLeft ? -28 : 28, y: 12 }}
          animate={{ opacity: 1, x: 0, y: 0 }}
          transition={{ duration: 0.48, ease: [0.16, 1, 0.3, 1] }}
          className={`glass-panel rounded-2xl p-4 sm:p-5 w-full max-w-[440px] space-y-3 pointer-events-auto ${
            isLeft ? 'md:mr-auto' : 'md:ml-auto'
          }`}
        >
          {/* Header Row: Setting Context + Subtle 01..04 Chapter Switcher */}
          <div className="flex items-center justify-between gap-2">
            <span className="mono-label text-[10px] text-[#f1ece2]/55 truncate">
              {active.setting}
            </span>
            <div className="flex items-center gap-1 shrink-0">
              {PERSONA_WORLDS.map((w, idx) => (
                <button
                  key={w.id}
                  type="button"
                  data-testid={`world-step-${w.id}`}
                  aria-pressed={worldPhase === idx}
                  onClick={() => onGoToWorld(idx)}
                  className={`px-2 py-0.5 rounded-full mono-label text-[10px] transition-all duration-200 cursor-pointer ${
                    worldPhase === idx
                      ? 'bg-[#f1ece2] text-[#0b0e13] font-semibold'
                      : 'text-[#f1ece2]/50 hover:text-[#f1ece2]'
                  }`}
                >
                  {`0${idx + 1}`}
                </button>
              ))}
            </div>
          </div>

          {/* World Headline & Story */}
          <div>
            <KineticText
              text={active.title}
              mode="glide"
              as="h2"
              scrollKey={active.id}
              dataTestId="world-title"
              className="display-m text-[#f1ece2]"
            />
            <KineticText
              text={active.story}
              mode="restraint"
              as="p"
              delay={0.08}
              scrollKey={`story-${active.id}`}
              shimmer={false}
              className="hidden sm:block body text-xs sm:text-[13px] text-[#f1ece2]/72 mt-1 leading-relaxed"
            />
          </div>

          {/* Integrated Product Specification Strip */}
          <div className="pt-2.5 border-t border-[#f1ece2]/10 space-y-2">
            <div className="flex items-baseline justify-between gap-3">
              <div className="min-w-0">
                <div className="font-display text-sm sm:text-base font-semibold text-[#f1ece2] truncate">
                  {primaryProduct.name}
                </div>
                <div className="text-[11px] text-[#f1ece2]/55 truncate">
                  {primaryProduct.shortSpec}
                </div>
              </div>
              <div className="font-display font-semibold text-sm sm:text-base text-[#f1ece2] shrink-0">
                ${primaryProduct.price}
              </div>
            </div>

            {secondaryProduct && (
              <div className="hidden sm:flex text-[11px] text-[#f1ece2]/55 items-center justify-between gap-2">
                <span className="truncate">
                  Paired with{' '}
                  <strong className="text-[#f1ece2]/85 font-medium">
                    {secondaryProduct.name}
                  </strong>
                </span>
                <span className="mono-label text-[10px] text-[#f1ece2]/70 shrink-0">
                  ${secondaryProduct.price}
                </span>
              </div>
            )}

            <div className="flex items-center gap-2 pt-1">
              <button
                type="button"
                data-testid="world-inspect-product"
                onClick={() => onInspectProduct(primaryProduct)}
                className="flex-1 inline-flex items-center justify-center gap-1.5 px-3 py-2 rounded-full border border-[#f1ece2]/16 mono-label text-[10px] text-[#f1ece2]/85 hover:text-[#f1ece2] hover:border-[#f1ece2]/45 transition-all cursor-pointer"
              >
                <Eye className="w-3.5 h-3.5" />
                <span>Specification</span>
              </button>
              <button
                type="button"
                data-testid="world-locate-3d"
                onClick={() => onLocateInPlaza(primaryIndex)}
                className="flex-1 inline-flex items-center justify-center gap-1.5 px-3 py-2 rounded-full bg-[#f1ece2] text-[#0b0e13] hover:bg-[#e2d9c8] mono-label text-[10px] font-medium transition-all cursor-pointer"
              >
                <Compass className="w-3.5 h-3.5" />
                <span>Inspect in 3D</span>
              </button>
            </div>
          </div>
        </motion.div>
      </div>
    </section>
  );
};
