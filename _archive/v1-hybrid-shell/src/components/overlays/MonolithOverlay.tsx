import React, { useState, useEffect, useRef, useCallback } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Sliders, Layers, ArrowLeft, Eye } from 'lucide-react';
import { ALPHA_PRODUCTS } from '../../data/productData';
import { ProductItem } from '../../types';
import { world } from '../../world/state';
import { flagshipLocalProgress } from '../../world/journey';
import { acousticEngine } from '../../utils/audioEngine';
import { MagneticButton } from '../ui/MagneticButton';
import { KineticText } from '../ui/KineticText';

interface MonolithOverlayProps {
  mode: 'immersive' | 'flow';
  onInspectCutaway: () => void;
  onCustomizeInStudio: () => void;
  onInspectFullSpecs: (product?: ProductItem) => void;
}

interface FlagshipExpressionSpec {
  id: 'alpha-monolith-01' | 'alpha-studio-duo' | 'alpha-arc-atmos';
  shortTitle: string;
  statement: string;
  description: string;
  align: 'left' | 'right';
  specs: { label: string; value: string }[];
}

const FLAGSHIP_EXPRESSIONS: FlagshipExpressionSpec[] = [
  {
    id: 'alpha-monolith-01',
    shortTitle: 'Monolith 01',
    statement: 'Mass shaped to vanish.',
    description:
      'Extruded from a single block of recycled aluminum with opposing force-cancelling bass radiators—36 Hz authority without cabinet rattle.',
    align: 'left',
    specs: [
      { label: 'OUTPUT', value: '320W Bi-Amp' },
      { label: 'RANGE', value: '36 Hz–24 kHz' },
      { label: 'AUTONOMY', value: '18h / AC' },
    ],
  },
  {
    id: 'alpha-studio-duo',
    shortTitle: 'ALPHA Reference Duo',
    statement: 'Precision, designed to be heard.',
    description:
      'Phase-matched audiophile stereo monitors with custom coaxial waveguides, integrated phono preamplifier, and uncompressed inter-speaker link.',
    align: 'right',
    specs: [
      { label: 'OUTPUT', value: '640W Stereo' },
      { label: 'RANGE', value: '32 Hz–24 kHz' },
      { label: 'RESOLUTION', value: '24-bit / 192kHz' },
    ],
  },
  {
    id: 'alpha-arc-atmos',
    shortTitle: 'ALPHA Arc Cinema Bar',
    statement: 'Bring the cinema closer.',
    description:
      'Eleven custom transducers housed in a single low-profile brushed aluminum chassis projecting a 7.1.2 Dolby Atmos acoustic hemisphere.',
    align: 'left',
    specs: [
      { label: 'CHANNELS', value: '7.1.2 Atmos' },
      { label: 'OUTPUT', value: '550W · 11 Drivers' },
      { label: 'INTERFACE', value: 'HDMI 2.1 eARC' },
    ],
  },
];

export const MonolithOverlay: React.FC<MonolithOverlayProps> = ({
  mode,
  onInspectCutaway,
  onCustomizeInStudio,
  onInspectFullSpecs,
}) => {
  const [localU, setLocalU] = useState<number>(() =>
    flagshipLocalProgress(world.progress)
  );
  const [hoveredId, setHoveredId] = useState<string | null>(null);
  const [inspectedId, setInspectedId] = useState<string | null>(null);
  const exitTimerRef = useRef<number | null>(null);
  const insidePanelRef = useRef<boolean>(false);

  const clearExitTimer = useCallback(() => {
    if (exitTimerRef.current !== null) {
      window.clearTimeout(exitTimerRef.current);
      exitTimerRef.current = null;
    }
  }, []);

  const closeFlagshipInspection = useCallback(() => {
    clearExitTimer();
    world.flagship.inspectedId = null;
    setInspectedId(null);
  }, [clearExitTimer]);

  useEffect(() => {
    let raf = 0;
    const syncScroll = () => {
      const nextU = flagshipLocalProgress(world.progress);
      setLocalU((prev) => (Math.abs(prev - nextU) > 0.004 ? nextU : prev));
    };
    const onScroll = () => {
      window.cancelAnimationFrame(raf);
      raf = window.requestAnimationFrame(syncScroll);
    };
    const onHover = (e: Event) => {
      const detail = (e as CustomEvent<string | null>).detail;
      setHoveredId(detail ?? null);
    };
    const onInspect = (e: Event) => {
      const detail = (e as CustomEvent<string | null>).detail;
      setInspectedId(detail ?? null);
    };
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && world.flagship.inspectedId) {
        closeFlagshipInspection();
      }
    };

    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('alpha:flagship-hover', onHover);
    window.addEventListener('alpha:flagship-inspect', onInspect);
    window.addEventListener('keydown', onKeyDown);
    syncScroll();

    return () => {
      window.cancelAnimationFrame(raf);
      clearExitTimer();
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('alpha:flagship-hover', onHover);
      window.removeEventListener('alpha:flagship-inspect', onInspect);
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [clearExitTimer, closeFlagshipInspection]);

  // Determine which Flagship expression is currently featured by scroll frame, hover, or inspection
  const scrollFeaturedId: FlagshipExpressionSpec['id'] =
    localU >= 0.23 && localU < 0.46
      ? 'alpha-studio-duo'
      : localU >= 0.46 && localU < 0.69
      ? 'alpha-arc-atmos'
      : 'alpha-monolith-01';

  const activeId = (inspectedId ??
    hoveredId ??
    scrollFeaturedId) as FlagshipExpressionSpec['id'];
  const activeSpec =
    FLAGSHIP_EXPRESSIONS.find((f) => f.id === activeId) ??
    FLAGSHIP_EXPRESSIONS[0];
  const catalogProduct =
    ALPHA_PRODUCTS.find((p) => p.id === activeSpec.id) ?? ALPHA_PRODUCTS[0];

  const showBrandStatement =
    mode === 'immersive' && localU >= 0.69 && localU <= 0.94 && !inspectedId;
  const isRightAligned = activeSpec.align === 'right' && !inspectedId;

  const selectFlagshipForInspection = (id: FlagshipExpressionSpec['id']) => {
    acousticEngine.playClick(620);
    const next = inspectedId === id ? null : id;
    world.flagship.inspectedId = next;
    setInspectedId(next);
  };

  const handlePanelPointerLeave = () => {
    insidePanelRef.current = false;
    if (!inspectedId || window.innerWidth < 768) return;
    clearExitTimer();
    exitTimerRef.current = window.setTimeout(() => {
      if (!insidePanelRef.current) {
        closeFlagshipInspection();
      }
    }, 1500);
  };

  const wrapperClass =
    mode === 'immersive'
      ? 'fixed inset-0 flex flex-col justify-between px-5 sm:px-10 lg:px-14 pt-16 pb-6 pointer-events-none opacity-0 invisible'
      : 'relative min-h-screen flex flex-col justify-center px-5 sm:px-10 lg:px-14 py-20 border-t border-[#f1ece2]/10';

  return (
    <section data-overlay="monolith" className={wrapperClass}>
      {mode === 'immersive' && (
        <div
          aria-hidden="true"
          className="md:hidden fixed inset-x-0 bottom-0 h-[44vh] bg-gradient-to-t from-[#0b0e13] via-[#0b0e13]/92 to-transparent pointer-events-none -z-10"
        />
      )}

      {/* Top Negative Space: Frame 08 Two-Phrase Brand Statement OR Frame 09 Return Bar */}
      <div className="w-full max-w-[1460px] mx-auto flex items-start justify-between gap-4">
        <AnimatePresence mode="wait">
          {inspectedId ? (
            <motion.button
              key="flagship-return-btn"
              type="button"
              data-testid="flagship-return-btn"
              initial={{ opacity: 0, y: -8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              onClick={closeFlagshipInspection}
              className="pointer-events-auto inline-flex items-center gap-2 px-4 py-2 rounded-full bg-[#f1ece2] text-[#0b0e13] hover:bg-[#e5dccb] mono-label text-[10px] font-semibold shadow-lg cursor-pointer"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              <span>Return to Showroom</span>
              <span className="hidden sm:inline opacity-55 ml-1">ESC</span>
            </motion.button>
          ) : showBrandStatement ? (
            <motion.div
              key="flagship-brand-statement"
              data-testid="flagship-brand-statement"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              transition={{ duration: 0.55, ease: [0.16, 1, 0.3, 1] }}
              className="mx-auto text-center pointer-events-none pt-1"
            >
              <div className="mono-label text-[9px] text-[#f1ece2]/45 tracking-[0.22em] mb-1">
                THE FLAGSHIP SHOWROOM
              </div>
              <p className="font-display text-lg sm:text-2xl md:text-3xl font-semibold tracking-[-0.025em] text-[#f1ece2]">
                <KineticText
                  text="Three expressions."
                  mode="precision"
                  as="span"
                  delay={0.05}
                  className="inline-block mr-2"
                />
                <KineticText
                  text="One pursuit of sound."
                  mode="restraint"
                  as="span"
                  delay={0.48}
                  shimmer={false}
                  className="serif-accent font-normal text-[#f2a33a] inline-block"
                />
              </p>
            </motion.div>
          ) : (
            <div key="flagship-spacer" />
          )}
        </AnimatePresence>
      </div>

      {/* Bottom Row: Dynamic Left/Right Flagship Dossier Card + 3-Expression Interactive Discovery Bar */}
      <div
        className={`w-full max-w-[1460px] mx-auto flex flex-col ${
          isRightAligned ? 'md:flex-row-reverse' : 'md:flex-row'
        } md:items-end justify-between gap-4`}
      >
        <motion.div
          key={activeSpec.id}
          onPointerEnter={() => {
            insidePanelRef.current = true;
            clearExitTimer();
          }}
          onPointerLeave={handlePanelPointerLeave}
          initial={{ opacity: 0, x: isRightAligned ? 24 : -24, y: 10 }}
          animate={{ opacity: 1, x: 0, y: 0 }}
          transition={{ duration: 0.42, ease: [0.16, 1, 0.3, 1] }}
          className={`glass-panel rounded-2xl pointer-events-auto w-full ${
            showBrandStatement && !inspectedId
              ? 'p-3.5 sm:p-4 max-w-[335px] space-y-2'
              : 'p-4 sm:p-5 max-w-[420px] space-y-3'
          }`}
        >
          <div className="flex items-center justify-between gap-2">
            <span className="mono-label text-[10px] text-[#f1ece2]/50 tracking-[0.16em]">
              {inspectedId
                ? 'FLAGSHIP INSPECTION'
                : 'FLAGSHIP SHOWROOM'}
            </span>
            <span className="font-display text-lg sm:text-xl font-bold text-[#f1ece2]">
              ${catalogProduct.price}
            </span>
          </div>

          <div>
            <KineticText
              text={activeSpec.shortTitle}
              mode="weight"
              as="h2"
              scrollKey={activeSpec.id}
              className="display-m sm:display-l text-[#f1ece2]"
            />
            <KineticText
              text={activeSpec.statement}
              mode="restraint"
              as="p"
              delay={0.08}
              scrollKey={`stmt-${activeSpec.id}`}
              shimmer={false}
              className="serif-accent text-lg sm:text-xl text-[#f1ece2]/88 mt-0.5"
            />
          </div>

          {!(showBrandStatement && !inspectedId) && (
            <p className="hidden sm:block body text-xs sm:text-[13px] text-[#f1ece2]/70 leading-relaxed">
              {activeSpec.description}
            </p>
          )}

          {/* Three Curated Engineering Anchors (Verified Catalog Data) */}
          <div className="grid grid-cols-3 gap-3 pt-2.5 border-t border-[#f1ece2]/10">
            {activeSpec.specs.map((sp) => (
              <div key={sp.label}>
                <div className="mono-label text-[9px] text-[#f1ece2]/42">
                  {sp.label}
                </div>
                <div className="text-xs font-medium text-[#f1ece2]/92 mt-0.5 truncate">
                  {sp.value}
                </div>
              </div>
            ))}
          </div>

          {/* Discovery, Specification & Studio Actions */}
          <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
            <div className="flex items-center gap-2">
              <MagneticButton
                variant="primary"
                showArrow
                onClick={onCustomizeInStudio}
                data-testid="monolith-studio-btn"
              >
                <Sliders className="w-3.5 h-3.5" />
                <span>Studio</span>
              </MagneticButton>

              <MagneticButton
                variant="ghost"
                onClick={onInspectCutaway}
                data-testid="monolith-cutaway-btn"
              >
                <Layers className="w-3.5 h-3.5" />
                <span>Cutaway</span>
              </MagneticButton>
            </div>

            <button
              type="button"
              onClick={() => onInspectFullSpecs(catalogProduct)}
              data-testid="monolith-specs-btn"
              className="inline-flex items-center gap-1 mono-label text-[10px] text-[#f1ece2]/75 hover:text-[#f1ece2] transition-colors cursor-pointer"
            >
              <Eye className="w-3 h-3" />
              <span>FULL SPECS →</span>
            </button>
          </div>
        </motion.div>

        {/* Three-Flagship Interactive Showroom Discovery Bar */}
        <div
          onPointerEnter={() => {
            insidePanelRef.current = true;
            clearExitTimer();
          }}
          onPointerLeave={handlePanelPointerLeave}
          className="glass-panel rounded-full p-1.5 flex items-center gap-1 pointer-events-auto self-start md:self-end"
        >
          {FLAGSHIP_EXPRESSIONS.map((expr) => {
            const isActive = activeSpec.id === expr.id;
            const isInspected = inspectedId === expr.id;
            return (
              <button
                key={expr.id}
                type="button"
                data-testid={`flagship-select-${expr.id}`}
                aria-pressed={isInspected || isActive}
                onMouseEnter={() => {
                  world.flagship.hoveredId = expr.id;
                  setHoveredId(expr.id);
                }}
                onMouseLeave={() => {
                  world.flagship.hoveredId = null;
                  setHoveredId(null);
                }}
                onClick={() => selectFlagshipForInspection(expr.id)}
                className={`px-3 py-1.5 rounded-full mono-label text-[10px] transition-all duration-200 cursor-pointer ${
                  isInspected
                    ? 'bg-[#f2a33a] text-[#0b0e13] font-semibold'
                    : isActive
                    ? 'bg-[#f1ece2] text-[#0b0e13] font-medium'
                    : 'text-[#f1ece2]/68 hover:text-[#f1ece2]'
                }`}
              >
                {expr.shortTitle.replace('ALPHA ', '')}
              </button>
            );
          })}
        </div>
      </div>
    </section>
  );
};
