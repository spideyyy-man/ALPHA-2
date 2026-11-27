import React, { useState } from 'react';
import { motion } from 'motion/react';
import {
  Check,
  RotateCcw,
  Layers,
  Eye,
  BookmarkCheck,
  Sparkles,
  ChevronLeft,
  ChevronRight,
} from 'lucide-react';
import {
  FINISH_CONFIGS,
  GRILLE_MATERIALS,
  ALPHA_PRODUCTS,
} from '../../data/productData';
import {
  AcousticGrilleMaterial,
  MaterialFinish,
  ProductItem,
  SpeakerFormFactor,
} from '../../types';
import { StudioViewPreset } from '../../world/journey';
import { acousticEngine } from '../../utils/audioEngine';
import { KineticText } from '../ui/KineticText';

interface AtelierOverlayProps {
  mode: 'immersive' | 'flow';
  formFactor: SpeakerFormFactor;
  onSelectFormFactor: (ff: SpeakerFormFactor) => void;
  currentFinish: MaterialFinish;
  onSelectFinish: (finish: MaterialFinish) => void;
  grilleMaterial: AcousticGrilleMaterial;
  onSelectGrilleMaterial: (grille: AcousticGrilleMaterial) => void;
  studioView: StudioViewPreset;
  onSelectStudioView: (view: StudioViewPreset) => void;
  onResetRotation: () => void;
  onInspectProduct: (product: ProductItem) => void;
}

const ATELIER_MODELS: {
  formFactor: SpeakerFormFactor;
  productId: string;
  name: string;
  basePrice: number;
  categoryLabel: string;
}[] = [
  {
    formFactor: 'monolith',
    productId: 'alpha-monolith-01',
    name: 'ALPHA Monolith 01',
    basePrice: 599,
    categoryLabel: 'Premium Wireless',
  },
  {
    formFactor: 'portable',
    productId: 'alpha-nomad-pro',
    name: 'ALPHA Nomad Pro',
    basePrice: 229,
    categoryLabel: 'Outdoor & Waterproof',
  },
  {
    formFactor: 'party',
    productId: 'alpha-titan-800',
    name: 'ALPHA Titan 800',
    basePrice: 849,
    categoryLabel: 'Party Speakers',
  },
  {
    formFactor: 'soundbar',
    productId: 'alpha-arc-atmos',
    name: 'ALPHA Arc Cinema Bar',
    basePrice: 749,
    categoryLabel: 'Soundbars',
  },
];

const VIEW_PRESETS: { id: StudioViewPreset; label: string }[] = [
  { id: 'hero', label: 'Front' },
  { id: 'angle', label: '3/4 Profile' },
  { id: 'driver', label: 'Driver Macro' },
  { id: 'rear', label: 'Rear I/O' },
  { id: 'cutaway', label: 'Cutaway' },
];

export const AtelierOverlay: React.FC<AtelierOverlayProps> = ({
  mode,
  formFactor,
  onSelectFormFactor,
  currentFinish,
  onSelectFinish,
  grilleMaterial,
  onSelectGrilleMaterial,
  studioView,
  onSelectStudioView,
  onResetRotation,
  onInspectProduct,
}) => {
  const [activeTab, setActiveTab] = useState<'appearance' | 'architecture'>(
    'appearance'
  );
  const [savedCode, setSavedCode] = useState<string | null>(null);

  const selectedModelIdx = Math.max(
    0,
    ATELIER_MODELS.findIndex((m) => m.formFactor === formFactor)
  );
  const selectedModel =
    ATELIER_MODELS[selectedModelIdx] ?? ATELIER_MODELS[0];
  const prevModel =
    ATELIER_MODELS[
      (selectedModelIdx - 1 + ATELIER_MODELS.length) % ATELIER_MODELS.length
    ];
  const nextModel =
    ATELIER_MODELS[(selectedModelIdx + 1) % ATELIER_MODELS.length];

  const handleStepModel = (delta: number) => {
    const nextIdx =
      (selectedModelIdx + delta + ATELIER_MODELS.length) %
      ATELIER_MODELS.length;
    const target = ATELIER_MODELS[nextIdx];
    if (target) {
      acousticEngine.playClick(delta > 0 ? 640 : 520);
      onResetRotation();
      onSelectFormFactor(target.formFactor);
    }
  };
  const catalogProduct =
    ALPHA_PRODUCTS.find((p) => p.id === selectedModel.productId) ??
    ALPHA_PRODUCTS[0];
  const selectedFinish =
    FINISH_CONFIGS.find((f) => f.id === currentFinish) ?? FINISH_CONFIGS[0];
  const selectedGrille =
    GRILLE_MATERIALS.find((g) => g.id === grilleMaterial) ??
    GRILLE_MATERIALS[0];

  const totalPrice = selectedModel.basePrice + selectedGrille.priceDelta;
  const buildCode = `${catalogProduct.sku}-${selectedFinish.id
    .slice(0, 3)
    .toUpperCase()}-${selectedGrille.id.slice(0, 3).toUpperCase()}`;

  const handleSaveBuild = () => {
    acousticEngine.playClick(720);
    setSavedCode(buildCode);
    if (typeof navigator !== 'undefined' && navigator.clipboard?.writeText) {
      navigator.clipboard
        .writeText(
          `${selectedModel.name} | ${selectedFinish.name} | ${selectedGrille.name} | $${totalPrice} (${buildCode})`
        )
        .catch(() => {});
    }
    window.setTimeout(() => {
      setSavedCode((curr) => (curr === buildCode ? null : curr));
    }, 2800);
  };

  const wrapperClass =
    mode === 'immersive'
      ? 'fixed inset-0 flex flex-col justify-end md:justify-between px-4 sm:px-8 lg:px-12 pt-20 pb-4 md:pb-6 pointer-events-none opacity-0 invisible'
      : 'relative min-h-screen flex flex-col justify-center px-5 sm:px-10 lg:px-16 py-20 border-t border-[#f1ece2]/10';

  return (
    <section data-overlay="atelier" className={wrapperClass}>
      {mode === 'immersive' && (
        <div
          aria-hidden="true"
          className="md:hidden fixed inset-x-0 bottom-0 h-[46vh] bg-gradient-to-t from-[#0b0e13] via-[#0b0e13]/94 to-transparent pointer-events-none -z-10"
        />
      )}

      {/* Main Responsive Studio Composition: Left Open Product Lab + Right Control Console */}
      <div className="flex-1 flex flex-col md:flex-row items-stretch md:items-center justify-end md:justify-between gap-4 min-h-0">
        {/* Desktop Left Floating Studio Camera & Angle Laboratory Controls */}
        {mode === 'immersive' && (
          <div className="hidden md:flex flex-col justify-between self-stretch py-1 pointer-events-none">
            <div className="space-y-0.5">
              <div className="mono-label text-[9px] text-[#f2a33a] tracking-[0.2em]">
                05 / BESPOKE DESIGN LAB
              </div>
              <KineticText
                text="Studio"
                mode="precision"
                as="h2"
                className="font-display font-bold tracking-[-0.03em] text-3xl lg:text-4xl leading-none text-[#f1ece2]"
                scrollControlled
              />
              <p className="mono-label text-[9px] text-[#f1ece2]/50 pt-0.5">
                {`${selectedFinish.code} · DRAG TO ORBIT`}
              </p>
            </div>

            {/* Bottom-Left Studio Camera View Switcher */}
            <div className="flex flex-wrap items-center gap-1.5 pointer-events-auto">
              <div className="glass-panel rounded-full p-1 flex items-center gap-1">
                {VIEW_PRESETS.map((preset) => {
                  const active = studioView === preset.id;
                  return (
                    <button
                      key={preset.id}
                      type="button"
                      data-testid={`studio-view-${preset.id}`}
                      aria-pressed={active}
                      onClick={() => {
                        acousticEngine.playClick(580);
                        onSelectStudioView(preset.id);
                      }}
                      className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full mono-label text-[10px] transition-colors cursor-pointer ${
                        active
                          ? 'bg-[#f1ece2] text-[#0b0e13] font-semibold'
                          : 'text-[#f1ece2]/72 hover:text-[#f1ece2]'
                      }`}
                    >
                      {preset.id === 'cutaway' && (
                        <Layers className="w-3 h-3" />
                      )}
                      <span>{preset.label}</span>
                    </button>
                  );
                })}
              </div>

              <button
                type="button"
                data-testid="studio-reset-view"
                onClick={() => {
                  acousticEngine.playClick(460);
                  onResetRotation();
                  onSelectStudioView('hero');
                }}
                aria-label="Reset Studio Camera"
                className="p-2.5 rounded-full glass-panel text-[#f1ece2]/75 hover:text-[#f2a33a] hover:border-[#f2a33a]/50 transition-colors cursor-pointer"
              >
                <RotateCcw className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>
        )}

        {/* Right Bespoke Configuration Console (Grouped Appearance vs Architecture) */}
        <div
          className="w-full md:w-[376px] glass-panel rounded-2xl p-4 sm:p-5 flex flex-col pointer-events-auto max-h-[46vh] md:max-h-[82vh]"
          data-lenis-prevent
        >
          {/* Console Header + Directional Product Navigation Arrows */}
          <div className="shrink-0 space-y-2 pb-3 border-b border-[#f1ece2]/10">
            <div className="flex items-center justify-between gap-2">
              <div className="mono-label text-[9px] text-[#f1ece2]/45 whitespace-nowrap">
                {`BESPOKE STUDIO · 0${selectedModelIdx + 1} / 0${ATELIER_MODELS.length}`}
              </div>

              {/* Explicit Directional Studio Product Switcher Arrows */}
              <div className="flex items-center gap-1.5 shrink-0">
                <button
                  type="button"
                  data-testid="studio-prev-product"
                  aria-label={`Previous Product: ${prevModel.name}`}
                  onClick={() => handleStepModel(-1)}
                  className="p-1.5 rounded-full border border-[#f1ece2]/14 text-[#f1ece2]/80 hover:text-[#f1ece2] hover:border-[#f1ece2]/45 transition-all cursor-pointer"
                >
                  <ChevronLeft className="w-3.5 h-3.5" />
                </button>
                <button
                  type="button"
                  data-testid="studio-next-product"
                  aria-label={`Next Product: ${nextModel.name}`}
                  onClick={() => handleStepModel(1)}
                  className="p-1.5 rounded-full border border-[#f1ece2]/14 text-[#f1ece2]/80 hover:text-[#f1ece2] hover:border-[#f1ece2]/45 transition-all cursor-pointer"
                >
                  <ChevronRight className="w-3.5 h-3.5" />
                </button>
                <button
                  type="button"
                  onClick={() => onInspectProduct(catalogProduct)}
                  data-testid="studio-full-specs"
                  className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full border border-[#f1ece2]/14 mono-label text-[9px] text-[#f1ece2]/75 hover:text-[#f1ece2] hover:border-[#f1ece2]/40 transition-colors cursor-pointer"
                >
                  <Eye className="w-3 h-3" />
                  <span>SPECS</span>
                </button>
              </div>
            </div>

            <motion.h2
              key={selectedModel.productId}
              initial={{ opacity: 0, x: 12 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.3, ease: [0.16, 1, 0.3, 1] }}
              className="font-display font-bold tracking-[-0.025em] text-[#f1ece2] text-lg sm:text-xl leading-tight"
            >
              {selectedModel.name}
            </motion.h2>

            {/* Mobile View Preset Pills */}
            {mode === 'immersive' && (
              <div className="flex md:hidden items-center gap-1 overflow-x-auto no-scrollbar pb-0.5">
                {VIEW_PRESETS.map((preset) => {
                  const active = studioView === preset.id;
                  return (
                    <button
                      key={preset.id}
                      type="button"
                      onClick={() => onSelectStudioView(preset.id)}
                      className={`px-2.5 py-1 rounded-full mono-label text-[9px] whitespace-nowrap border cursor-pointer ${
                        active
                          ? 'bg-[#f1ece2] text-[#0b0e13] border-[#f1ece2] font-semibold'
                          : 'border-[#f1ece2]/15 text-[#f1ece2]/70'
                      }`}
                    >
                      {preset.label}
                    </button>
                  );
                })}
              </div>
            )}

            {/* Clear Distinction: Appearance vs Technical Architecture */}
            <div className="grid grid-cols-2 gap-1 p-1 rounded-xl bg-[#090c12]/80 border border-[#f1ece2]/10">
              <button
                type="button"
                data-testid="studio-tab-appearance"
                aria-pressed={activeTab === 'appearance'}
                onClick={() => setActiveTab('appearance')}
                className={`py-1.5 rounded-lg mono-label text-[10px] transition-colors cursor-pointer ${
                  activeTab === 'appearance'
                    ? 'bg-[#f1ece2] text-[#0b0e13] font-semibold'
                    : 'text-[#f1ece2]/65 hover:text-[#f1ece2]'
                }`}
              >
                Appearance
              </button>
              <button
                type="button"
                data-testid="studio-tab-architecture"
                aria-pressed={activeTab === 'architecture'}
                onClick={() => setActiveTab('architecture')}
                className={`py-1.5 rounded-lg mono-label text-[10px] transition-colors cursor-pointer ${
                  activeTab === 'architecture'
                    ? 'bg-[#f1ece2] text-[#0b0e13] font-semibold'
                    : 'text-[#f1ece2]/65 hover:text-[#f1ece2]'
                }`}
              >
                Architecture
              </button>
            </div>
          </div>

          {/* Scrollable Tab Body */}
          <div className="flex-1 min-h-0 overflow-y-auto no-scrollbar py-3 space-y-4">
            {activeTab === 'appearance' ? (
              <>
                {/* 1. Tactile Anodized Finish Swatches */}
                <div className="space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="mono-label text-[10px] text-[#f1ece2]/55">
                      ANODIZED FINISH
                    </span>
                    <span className="mono-label text-[9px] text-[#f2a33a]">
                      {selectedFinish.code}
                    </span>
                  </div>

                  <div className="grid grid-cols-2 sm:grid-cols-1 gap-1.5">
                    {FINISH_CONFIGS.map((f) => {
                      const active = f.id === currentFinish;
                      return (
                        <button
                          key={f.id}
                          type="button"
                          data-testid={`finish-${f.id}`}
                          aria-pressed={active}
                          onClick={() => {
                            acousticEngine.playClick(620);
                            onSelectFinish(f.id);
                          }}
                          className={`group flex items-center justify-between gap-2.5 px-2.5 sm:px-3 py-1.5 sm:py-2 rounded-xl border text-left transition-all duration-200 cursor-pointer ${
                            active
                              ? 'border-[#f2a33a] bg-[#f2a33a]/14 text-[#f1ece2] shadow-[0_4px_18px_rgba(242,163,58,0.16)]'
                              : 'border-[#f1ece2]/12 bg-[#0b0e13]/55 text-[#f1ece2]/75 hover:border-[#f1ece2]/38 hover:bg-[#121722]/80 hover:-translate-y-[1px]'
                          }`}
                        >
                          <div className="flex items-center gap-2.5 min-w-0">
                            <span
                              className={`w-5 h-5 sm:w-6 sm:h-6 rounded-full shrink-0 relative flex items-center justify-center transition-transform duration-200 group-hover:scale-105 ${
                                active
                                  ? 'ring-2 ring-[#f2a33a] ring-offset-1 ring-offset-[#0b0e13]'
                                  : 'border border-white/25'
                              }`}
                              style={{
                                background: `conic-gradient(from 135deg, ${f.primaryColor}, ${f.chassisColor}, ${f.ringColor}, ${f.coreColor}, ${f.primaryColor})`,
                                boxShadow:
                                  'inset 0 1px 2px rgba(255,255,255,0.35), inset 0 -2px 4px rgba(0,0,0,0.65)',
                              }}
                            >
                              <span
                                className="w-2 h-2 rounded-full opacity-80"
                                style={{ backgroundColor: f.primaryColor }}
                              />
                            </span>
                            <div className="min-w-0">
                              <div className="text-[11px] sm:text-xs font-semibold truncate">
                                {f.name}
                              </div>
                              <div className="hidden sm:block text-[10px] text-[#f1ece2]/50 truncate">
                                {f.subtitle}
                              </div>
                            </div>
                          </div>
                          {active && (
                            <Check className="w-3.5 h-3.5 text-[#f2a33a] shrink-0" />
                          )}
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* 2. Acoustic Grille Faceplate */}
                <div className="space-y-2">
                  <div className="mono-label text-[10px] text-[#f1ece2]/55">
                    ACOUSTIC GRILLE
                  </div>
                  <div className="flex flex-col gap-1.5">
                    {GRILLE_MATERIALS.map((g) => {
                      const active = g.id === grilleMaterial;
                      return (
                        <button
                          key={g.id}
                          type="button"
                          data-testid={`grille-${g.id}`}
                          aria-pressed={active}
                          onClick={() => {
                            acousticEngine.playClick(540);
                            onSelectGrilleMaterial(g.id);
                          }}
                          className={`flex items-center justify-between gap-3 px-3 py-2 rounded-xl border text-left transition-colors cursor-pointer ${
                            active
                              ? 'bg-[#4a7cf0]/18 border-[#4a7cf0] text-[#f1ece2]'
                              : 'bg-[#0b0e13]/45 border-[#f1ece2]/12 text-[#f1ece2]/75 hover:border-[#f1ece2]/35'
                          }`}
                        >
                          <div className="min-w-0">
                            <div className="text-xs font-medium truncate">
                              {g.name}
                            </div>
                            <div className="hidden sm:block text-[10px] text-[#f1ece2]/50 truncate">
                              {g.subtitle}
                            </div>
                          </div>
                          <span className="mono-label text-[10px] text-[#f2a33a] shrink-0">
                            {g.priceDelta > 0 ? `+$${g.priceDelta}` : 'STD'}
                          </span>
                        </button>
                      );
                    })}
                  </div>
                </div>
              </>
            ) : (
              <>
                {/* 3. Speaker Architecture Selection */}
                <div className="space-y-2">
                  <div className="mono-label text-[10px] text-[#f1ece2]/55">
                    CHASSIS ARCHITECTURE
                  </div>
                  <div className="grid grid-cols-2 gap-2">
                    {ATELIER_MODELS.map((m) => {
                      const active = m.formFactor === formFactor;
                      return (
                        <button
                          key={m.formFactor}
                          type="button"
                          data-testid={`config-model-${m.formFactor}`}
                          aria-pressed={active}
                          onClick={() => {
                            acousticEngine.playClick(600);
                            onSelectFormFactor(m.formFactor);
                          }}
                          className={`px-3 py-2.5 rounded-xl border text-left transition-colors cursor-pointer ${
                            active
                              ? 'bg-[#f1ece2] text-[#0b0e13] border-[#f1ece2]'
                              : 'bg-[#0b0e13]/55 text-[#f1ece2]/80 border-[#f1ece2]/12 hover:border-[#f1ece2]/40'
                          }`}
                        >
                          <div className="font-display text-xs font-bold leading-snug">
                            {m.name}
                          </div>
                          <div className="mono-label text-[9px] opacity-70 mt-0.5">
                            ${m.basePrice} · {m.categoryLabel.split(' ')[0]}
                          </div>
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* Verified Technical Architecture Profile */}
                <div className="p-3.5 rounded-xl bg-[#090c12]/70 border border-[#f1ece2]/10 space-y-2.5">
                  <div className="mono-label text-[10px] text-[#4a7cf0]">
                    TECHNICAL SPECIFICATION · {catalogProduct.sku}
                  </div>
                  <div className="grid grid-cols-2 gap-2.5 text-xs">
                    <div>
                      <div className="mono-label text-[9px] text-[#f1ece2]/45">
                        OUTPUT
                      </div>
                      <div className="text-[#f1ece2] font-medium mt-0.5">
                        {catalogProduct.powerOutput}
                      </div>
                    </div>
                    <div>
                      <div className="mono-label text-[9px] text-[#f1ece2]/45">
                        RESPONSE
                      </div>
                      <div className="text-[#f1ece2] font-medium mt-0.5">
                        {catalogProduct.frequencyResponse}
                      </div>
                    </div>
                    <div>
                      <div className="mono-label text-[9px] text-[#f1ece2]/45">
                        ENCLOSURE
                      </div>
                      <div className="text-[#f1ece2] font-medium mt-0.5">
                        {catalogProduct.dimensions}
                      </div>
                    </div>
                    <div>
                      <div className="mono-label text-[9px] text-[#f1ece2]/45">
                        MASS
                      </div>
                      <div className="text-[#f1ece2] font-medium mt-0.5">
                        {catalogProduct.weight}
                      </div>
                    </div>
                  </div>
                </div>
              </>
            )}
          </div>

          {/* Pinned Bespoke Build Summary & Save Spec Action (Extensible, Zero Bag Clutter) */}
          <div className="shrink-0 pt-3 border-t border-[#f1ece2]/12 space-y-2">
            <div
              data-testid="config-summary-text"
              className="text-[11px] font-sans text-[#f1ece2]/75 leading-snug"
            >
              {`${selectedModel.name} — ${selectedFinish.name} · ${selectedGrille.name}`}
            </div>

            <div className="flex items-center justify-between gap-3">
              <div className="min-w-0">
                <div className="mono-label text-[9px] text-[#f1ece2]/45 whitespace-nowrap">
                  {buildCode}
                </div>
                <div className="font-display text-2xl font-bold text-[#f1ece2] leading-tight">
                  ${totalPrice}
                </div>
              </div>

              <button
                type="button"
                data-testid="studio-save-build"
                onClick={handleSaveBuild}
                className={`inline-flex items-center gap-1.5 px-4 py-2.5 rounded-full mono-label text-[10px] font-semibold whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
                  savedCode
                    ? 'bg-[#34d399] text-[#0b0e13]'
                    : 'bg-[#f1ece2] text-[#0b0e13] hover:bg-[#f2a33a]'
                }`}
              >
                {savedCode ? (
                  <>
                    <BookmarkCheck className="w-3.5 h-3.5" />
                    <span>Build Copied</span>
                  </>
                ) : (
                  <>
                    <Sparkles className="w-3.5 h-3.5" />
                    <span>Save Build</span>
                  </>
                )}
              </button>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
