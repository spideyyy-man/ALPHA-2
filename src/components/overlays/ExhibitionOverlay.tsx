import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import {
  ChevronLeft,
  ChevronRight,
  ChevronDown,
  Grid,
  ArrowUpRight,
  Sliders,
} from 'lucide-react';
import { ALPHA_PRODUCTS, PRODUCT_CATEGORIES } from '../../data/productData';
import { ARCHITECTURAL_DETAILS } from '../../data/galleryLighting';
import { ProductCategory, ProductItem, MaterialFinish } from '../../types';
import { MagneticButton } from '../ui/MagneticButton';
import { KineticText } from '../ui/KineticText';

interface ExhibitionOverlayProps {
  mode: 'immersive' | 'flow';
  isActiveStation: boolean;
  activeCategory: ProductCategory;
  onSelectCategory: (cat: ProductCategory) => void;
  currentExhibit: number;
  hoveredExhibit: number | null;
  hoveredArchDetail: string | null;
  onGoToExhibit: (index: number) => void;
  onFocusCurrent: () => void;
  onConfigureInStudio?: (product: ProductItem, finish: MaterialFinish) => void;
  onOpenIndex: () => void;
  onInspectProduct: (product: ProductItem) => void;
  isFocusActive: boolean;
  isModalOpen: boolean;
}

interface EditorialBrief {
  positioning: string;
  summary: string;
  specs: { label: string; value: string }[];
}

/**
 * Curated editorial presentation grounded strictly in verified ALPHA_PRODUCTS catalog data.
 */
const EDITORIAL_BRIEFS: Record<string, EditorialBrief> = {
  'alpha-monolith-01': {
    positioning: 'An uncompromising expression of wireless sound and billet form.',
    summary:
      'Machined chamfered aluminum monolith with opposing force-cancelling radiators reaching 36 Hz without cabinet vibration.',
    specs: [
      { label: 'OUTPUT', value: '320W Bi-Amp' },
      { label: 'BANDWIDTH', value: '36 Hz–24 kHz' },
      { label: 'AUTONOMY', value: '18h / AC Mains' },
    ],
  },
  'alpha-nomad-pro': {
    positioning: 'Buoyant anodized field architecture built for granite, rain, and open air.',
    summary:
      'Drop-tested IP67 submersible aluminum capsule housing dual passive bass radiators and a 360° coaxial transducer.',
    specs: [
      { label: 'OUTPUT', value: '80W Class-D' },
      { label: 'ENCLOSURE', value: 'IP67 Sealed' },
      { label: 'BATTERY', value: '24h + USB-C PD' },
    ],
  },
  'alpha-pulse-mini': {
    positioning: 'Pocket-scale machined alloy engineered for everyday carry and vocal clarity.',
    summary:
      '480g waterproof anodized chassis delivering punchy coaxial dynamics with 15-minute rapid charge.',
    specs: [
      { label: 'OUTPUT', value: '40W Peak' },
      { label: 'MASS', value: '480 g Alloy' },
      { label: 'PLAYTIME', value: '16 Hours' },
    ],
  },
  'alpha-titan-800': {
    positioning: 'Monumental 800W acoustic tower for terraces, gatherings, and live sets.',
    summary:
      'Dual 8-inch long-throw woofers delivering 118 dB SPL with studio XLR/TRS instrument inputs.',
    specs: [
      { label: 'OUTPUT', value: '800W · 118 dB' },
      { label: 'EXTENSION', value: '28 Hz–22 kHz' },
      { label: 'OPERATION', value: '15h / AC Club' },
    ],
  },
  'alpha-arc-atmos': {
    positioning: 'Eleven-driver brushed aluminum soundbar projecting true cinema elevation.',
    summary:
      '7.1.2 Dolby Atmos hemisphere with upward-firing titanium domes and a dedicated dialogue waveguide.',
    specs: [
      { label: 'ARCHITECTURE', value: '7.1.2 Atmos' },
      { label: 'POWER', value: '550W · 11 Drivers' },
      { label: 'INTERFACE', value: 'HDMI 2.1 eARC' },
    ],
  },
  'alpha-terra-sub': {
    positioning: 'Seismic 22 Hz low-frequency authority engineered to remain dead still.',
    summary:
      'Opposing dual 10-inch force-cancelling drivers cancel mechanical cabinet shake on CNC brass isolation cones.',
    specs: [
      { label: 'OUTPUT', value: '450W RMS' },
      { label: 'SUB-BASS', value: '22 Hz–160 Hz' },
      { label: 'WIRELESS', value: '5.8 GHz Link' },
    ],
  },
  'alpha-studio-duo': {
    positioning: 'Phase-coherent active stereo monitors with direct Moving Magnet phono stage.',
    summary:
      'Acoustically matched Left/Right billet & walnut pair with uncompressed 24-bit/192kHz inter-speaker link.',
    specs: [
      { label: 'SYSTEM', value: '640W Stereo' },
      { label: 'BANDWIDTH', value: '32 Hz–24 kHz' },
      { label: 'RESOLUTION', value: '24-bit / 192kHz' },
    ],
  },
  'alpha-iso-dock': {
    positioning: 'CNC titanium magnetic charging plinth paired with a ballistic carry strap.',
    summary:
      'Sorbothane acoustic decoupling base with gold-plated 45W magnetic pogo charging for Monolith, Nomad, and Pulse.',
    specs: [
      { label: 'DELIVERY', value: '45W USB-C PD' },
      { label: 'ISOLATION', value: 'Sorbothane CNC' },
      { label: 'SYSTEM FIT', value: 'Monolith / Nomad' },
    ],
  },
};

export const ExhibitionOverlay: React.FC<ExhibitionOverlayProps> = ({
  mode,
  isActiveStation,
  activeCategory,
  onSelectCategory,
  currentExhibit,
  hoveredExhibit,
  hoveredArchDetail,
  onGoToExhibit,
  onFocusCurrent,
  onConfigureInStudio,
  onOpenIndex,
  onInspectProduct,
  isFocusActive,
  isModalOpen,
}) => {
  const [filterMenuOpen, setFilterMenuOpen] = useState(false);

  const product = ALPHA_PRODUCTS[currentExhibit] ?? ALPHA_PRODUCTS[0];
  const brief = EDITORIAL_BRIEFS[product.id] ?? {
    positioning: product.tagline,
    summary: product.description,
    specs: [
      { label: 'OUTPUT', value: product.powerOutput },
      { label: 'RANGE', value: product.frequencyResponse },
      { label: 'POWER', value: product.batteryLife },
    ],
  };

  const hoveredProduct =
    hoveredExhibit !== null &&
    hoveredExhibit >= 0 &&
    hoveredExhibit !== currentExhibit
      ? ALPHA_PRODUCTS[hoveredExhibit] ?? null
      : null;

  const archNote = hoveredArchDetail
    ? ARCHITECTURAL_DETAILS[hoveredArchDetail] ?? null
    : null;

  const activeCatLabel =
    PRODUCT_CATEGORIES.find((c) => c.id === activeCategory)?.label ??
    'All Products';
  const totalCount = ALPHA_PRODUCTS.length;
  const prevIdx = (currentExhibit - 1 + totalCount) % totalCount;
  const nextIdx = (currentExhibit + 1) % totalCount;
  const indexCode = String(currentExhibit + 1).padStart(2, '0');
  const totalCode = String(totalCount).padStart(2, '0');
  const shortTitle = product.name.replace(/^ALPHA\s+/i, '');

  // Gallery Keyboard Accessibility (Section 9.4): Left/Right browse, Enter inspects
  useEffect(() => {
    if (
      mode !== 'immersive' ||
      !isActiveStation ||
      isFocusActive ||
      isModalOpen
    ) {
      return;
    }

    const onKeyDown = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      if (
        target &&
        (target.tagName === 'INPUT' ||
          target.tagName === 'TEXTAREA' ||
          target.tagName === 'SELECT')
      ) {
        return;
      }

      if (e.key === 'ArrowLeft') {
        e.preventDefault();
        onGoToExhibit(prevIdx);
      } else if (e.key === 'ArrowRight') {
        e.preventDefault();
        onGoToExhibit(nextIdx);
      } else if (e.key === 'Enter' && (!target || target === document.body)) {
        e.preventDefault();
        onFocusCurrent();
      }
    };

    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [
    mode,
    isActiveStation,
    isFocusActive,
    isModalOpen,
    prevIdx,
    nextIdx,
    onGoToExhibit,
    onFocusCurrent,
  ]);

  const wrapperClass =
    mode === 'immersive'
      ? `fixed inset-0 flex flex-col justify-between px-4 sm:px-10 lg:px-14 pt-18 pb-5 sm:pb-7 pointer-events-none opacity-0 invisible transition-opacity duration-200 ${
          isFocusActive ? '!opacity-0 !pointer-events-none' : ''
        }`
      : 'relative min-h-screen flex flex-col justify-center px-5 sm:px-10 lg:px-16 py-20 border-t border-[#f1ece2]/10';

  const filteredFlowProducts =
    activeCategory === 'all'
      ? ALPHA_PRODUCTS
      : ALPHA_PRODUCTS.filter((p) => p.category === activeCategory);

  return (
    <section
      data-overlay="exhibition"
      aria-label="ALPHA Architectural Collections Gallery"
      aria-hidden={isFocusActive}
      className={wrapperClass}
    >
      {/* Subtle Architectural Floor-Edge Readability Gradient (Never Covers Hero Speaker) */}
      {mode === 'immersive' && (
        <div
          aria-hidden="true"
          className="fixed inset-x-0 bottom-0 h-[44vh] sm:h-[36vh] bg-gradient-to-t from-[#0d0d0c]/92 via-[#111110]/58 to-transparent pointer-events-none -z-10"
        />
      )}

      {/* Top Row: Minimal Gallery Identity + Architectural Craft Discovery Whisper + Filter */}
      <div className="flex items-start justify-between gap-4 pointer-events-auto">
        <div className="space-y-1">
          <div className="mono-label text-[9px] text-[#f1ece2]/52 tracking-[0.2em]">
            ALPHA // ARCHITECTURAL GALLERY
          </div>
          <KineticText
            text="The Collections"
            mode="precision"
            as="h2"
            className="font-display font-semibold tracking-[-0.03em] text-[#f1ece2] text-lg sm:text-2xl leading-none"
            scrollControlled
          />
        </div>

        {/* Architectural Detail Discovery Whisper (Section 11) */}
        <AnimatePresence mode="wait">
          {archNote && mode === 'immersive' && (
            <motion.div
              key={archNote.id}
              data-testid="arch-detail-note"
              initial={{ opacity: 0, y: -6 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -6 }}
              transition={{ duration: 0.22, ease: [0.23, 1, 0.32, 1] }}
              className="hidden xl:flex flex-col max-w-md px-4 py-2.5 rounded-2xl bg-[#141312]/82 border border-[#f1ece2]/12 backdrop-blur-md pointer-events-none"
            >
              <div className="flex items-center gap-2 mono-label text-[9px] text-[#d4a86a]">
                <span>{archNote.code}</span>
                <span className="text-[#f1ece2]/35">·</span>
                <span className="text-[#f1ece2]/75">{archNote.title}</span>
              </div>
              <p className="text-[11px] text-[#f1ece2]/72 leading-snug mt-0.5">
                {archNote.note}
              </p>
            </motion.div>
          )}
        </AnimatePresence>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={onOpenIndex}
            data-testid="open-index-btn"
            className="hidden sm:inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-[#141312]/72 border border-[#f1ece2]/14 backdrop-blur-md mono-label text-[10px] text-[#f1ece2]/80 hover:text-[#f1ece2] hover:border-[#f1ece2]/38 focus-visible:outline-2 focus-visible:outline-[#f2a33a] transition-colors cursor-pointer"
          >
            <Grid className="w-3.5 h-3.5 text-[#f1ece2]/70" />
            <span>Directory</span>
          </button>

          <div className="relative">
            <button
              type="button"
              data-testid="filter-dropdown-btn"
              aria-expanded={filterMenuOpen}
              onClick={() => setFilterMenuOpen((prev) => !prev)}
              className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-[#141312]/72 border border-[#f1ece2]/14 backdrop-blur-md mono-label text-[10px] text-[#f1ece2]/88 hover:text-[#f1ece2] hover:border-[#f1ece2]/38 focus-visible:outline-2 focus-visible:outline-[#f2a33a] transition-colors cursor-pointer"
            >
              <span className="text-[#f1ece2] font-medium">{activeCatLabel}</span>
              <ChevronDown
                className={`w-3.5 h-3.5 text-[#f1ece2]/60 transition-transform ${
                  filterMenuOpen ? 'rotate-180' : ''
                }`}
              />
            </button>

            {filterMenuOpen && (
              <div
                data-testid="filter-dropdown-menu"
                className="absolute right-0 mt-2 w-56 glass-panel rounded-2xl p-1.5 shadow-2xl z-30 flex flex-col gap-0.5"
              >
                {PRODUCT_CATEGORIES.map((cat) => {
                  const active = activeCategory === cat.id;
                  const count =
                    cat.id === 'all'
                      ? ALPHA_PRODUCTS.length
                      : ALPHA_PRODUCTS.filter((p) => p.category === cat.id).length;
                  return (
                    <button
                      key={cat.id}
                      type="button"
                      data-testid={`filter-${cat.id}`}
                      aria-pressed={active}
                      onClick={() => {
                        onSelectCategory(cat.id);
                        setFilterMenuOpen(false);
                      }}
                      className={`w-full px-3 py-2 rounded-xl flex items-center justify-between text-left mono-label text-[10px] transition-colors cursor-pointer ${
                        active
                          ? 'bg-[#f1ece2] text-[#0b0e13] font-medium'
                          : 'text-[#f1ece2]/75 hover:bg-[#f1ece2]/10'
                      }`}
                    >
                      <span>{cat.label}</span>
                      <span className="opacity-55">{count}</span>
                    </button>
                  );
                })}
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Flow Mode Accessible 2D Catalog Fallback */}
      {mode === 'flow' ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mt-8 pointer-events-auto">
          {filteredFlowProducts.map((p) => {
            const b = EDITORIAL_BRIEFS[p.id];
            return (
              <div
                key={p.id}
                className="studio-card rounded-2xl p-5 flex flex-col justify-between gap-4"
              >
                <div className="space-y-2">
                  <div className="mono-label text-[10px] text-[#f1ece2]/50">
                    {p.categoryLabel}
                  </div>
                  <h3 className="font-display text-lg font-bold text-[#f1ece2]">
                    {p.name}
                  </h3>
                  <p className="text-xs text-[#f1ece2]/72 leading-relaxed">
                    {b?.positioning ?? p.tagline}
                  </p>
                </div>
                <div className="flex items-center justify-between pt-3 border-t border-[#f1ece2]/10">
                  <span className="font-display font-bold text-[#f1ece2]">
                    ${p.price.toLocaleString()}
                  </span>
                  <button
                    type="button"
                    onClick={() => onInspectProduct(p)}
                    className="px-3 py-1.5 rounded-full border border-[#f1ece2]/20 hover:border-[#f1ece2]/50 mono-label text-[10px] text-[#f1ece2] cursor-pointer"
                  >
                    Specification
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      ) : (
        /* Dedicated Lower Architectural Information Zone — Zero Overlap With 5-Product Stage */
        <div className="flex flex-col gap-2.5 pointer-events-auto">
          {/* Optional Neighbor Hover Whisper Pill */}
          <div className="min-h-[28px] flex items-center justify-end">
            <AnimatePresence>
              {hoveredProduct && hoveredExhibit !== null && (
                <motion.div
                  key={hoveredProduct.id}
                  data-testid="exhibit-hover-preview"
                  initial={{ opacity: 0, y: 4 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: 4 }}
                  transition={{ duration: 0.16, ease: [0.23, 1, 0.32, 1] }}
                  className="hidden sm:inline-flex items-center gap-3 px-3.5 py-1.5 rounded-full bg-[#151413]/88 border border-[#f1ece2]/16 backdrop-blur-md"
                >
                  <span className="mono-label text-[9px] text-[#d8b37c] tabular-nums">
                    {String(hoveredExhibit + 1).padStart(2, '0')}
                  </span>
                  <span className="text-xs font-medium text-[#f1ece2]">
                    {hoveredProduct.name}
                  </span>
                  <span className="mono-label text-[10px] text-[#f1ece2]/68 tabular-nums">
                    ${hoveredProduct.price.toLocaleString()}
                  </span>
                </motion.div>
              )}
            </AnimatePresence>
          </div>

          {/* Composed Architectural Footer Band */}
          <div className="grid grid-cols-1 lg:grid-cols-12 items-end gap-4 lg:gap-5 pt-2.5 border-t border-[#f1ece2]/14">
            {/* Column 1 (Cols 1–4): Identity, Positioning & Concise Craft Summary */}
            <motion.div
              key={product.id}
              data-testid="exhibit-caption"
              initial={{ opacity: 0, y: 6 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.22, ease: [0.23, 1, 0.32, 1] }}
              className="lg:col-span-4 space-y-1 min-w-0"
            >
              <div className="flex items-center gap-2 mono-label text-[9px] tracking-[0.16em] text-[#d8b37c]">
                <span>ALPHA / COLLECTION {indexCode}</span>
                <span className="text-[#f1ece2]/30">·</span>
                <span className="text-[#f1ece2]/68">{product.categoryLabel}</span>
              </div>

              <div className="flex items-baseline justify-between lg:justify-start gap-4">
                <div>
                  <span className="sr-only">{product.name}</span>
                  <h3
                    aria-hidden="true"
                    className="font-display text-2xl sm:text-[28px] font-bold uppercase tracking-[-0.03em] text-[#f1ece2] leading-none"
                  >
                    {shortTitle}
                  </h3>
                </div>
                <span
                  data-testid="exhibit-price"
                  className="font-display text-lg sm:text-xl font-semibold text-[#d8b37c] tabular-nums shrink-0"
                >
                  ${product.price.toLocaleString()}
                </span>
              </div>

              <p className="serif-accent text-base sm:text-[18px] text-[#f1ece2]/90 leading-snug">
                {brief.positioning}
              </p>

              <p className="hidden xl:block text-[12px] text-[#f1ece2]/66 leading-snug line-clamp-1">
                {brief.summary}
              </p>
            </motion.div>

            {/* Column 2 (Cols 6–8): Three Curated Specifications */}
            <div className="grid grid-cols-3 gap-4 lg:col-span-3 pb-0.5">
              {brief.specs.map((spec) => (
                <div key={spec.label} className="min-w-0">
                  <div className="mono-label text-[8.5px] tracking-[0.12em] text-[#f1ece2]/46 truncate">
                    {spec.label}
                  </div>
                  <div className="text-[11px] sm:text-xs font-medium text-[#f1ece2]/92 tabular-nums truncate mt-0.5">
                    {spec.value}
                  </div>
                </div>
              ))}
            </div>

            {/* Column 3 (Cols 8–12): Actions + Minimal Collection Indicator */}
            <div className="lg:col-span-5 flex flex-col sm:flex-row items-stretch sm:items-center justify-between lg:justify-end gap-2.5 min-w-0">
              <div className="flex items-center gap-2">
                <MagneticButton
                  variant="primary"
                  onClick={onFocusCurrent}
                  data-testid="exhibit-view-current"
                >
                  <span>Explore</span>
                  <ArrowUpRight className="w-3.5 h-3.5" />
                </MagneticButton>

                {onConfigureInStudio && (
                  <button
                    type="button"
                    data-testid="exhibit-configure-studio"
                    onClick={() =>
                      onConfigureInStudio(product, product.defaultFinish)
                    }
                    title="Configure Finish in Studio"
                    className="inline-flex items-center gap-1.5 px-3 py-2.5 rounded-full bg-[#161514]/80 border border-[#f1ece2]/18 hover:border-[#f1ece2]/48 backdrop-blur-md mono-label text-[9.5px] text-[#f1ece2]/88 hover:text-[#f1ece2] focus-visible:outline-2 focus-visible:outline-[#f2a33a] transition-colors cursor-pointer"
                  >
                    <Sliders className="w-3.5 h-3.5 text-[#d8b37c]" />
                    <span className="hidden sm:inline">Studio</span>
                  </button>
                )}
              </div>

              {/* Minimal Collection Navigation Indicator (Section 9.3) */}
              <div
                data-testid="collection-indicator"
                className="flex items-center justify-between sm:justify-end gap-2 px-2.5 py-1.5 rounded-full bg-[#141312]/84 border border-[#f1ece2]/15 backdrop-blur-md shrink-0"
              >
                <span
                  data-testid="collection-indicator-count"
                  className="mono-label text-[10px] text-[#f1ece2] font-medium tabular-nums whitespace-nowrap shrink-0 pl-1.5"
                >
                  {indexCode} / {totalCode}
                </span>

                <div className="hidden md:flex items-center gap-1 px-1">
                  {ALPHA_PRODUCTS.map((p, idx) => (
                    <button
                      key={p.id}
                      type="button"
                      data-testid={`exhibit-dot-${idx}`}
                      aria-label={`Select ${p.name}`}
                      aria-current={idx === currentExhibit ? 'true' : undefined}
                      onClick={() => onGoToExhibit(idx)}
                      className={`h-1.5 rounded-full transition-all duration-200 focus-visible:outline-2 focus-visible:outline-[#f2a33a] cursor-pointer ${
                        idx === currentExhibit
                          ? 'w-4 bg-[#f1ece2]'
                          : idx === hoveredExhibit
                          ? 'w-2 bg-[#d8b37c]'
                          : 'w-1.5 bg-[#f1ece2]/25 hover:bg-[#f1ece2]/55'
                      }`}
                    />
                  ))}
                </div>

                <div className="flex items-center gap-1">
                  <button
                    type="button"
                    data-testid="exhibit-prev"
                    aria-label="Previous Speaker"
                    onClick={() => onGoToExhibit(prevIdx)}
                    className="p-1.5 rounded-full border border-[#f1ece2]/14 text-[#f1ece2]/85 hover:border-[#f1ece2]/45 hover:text-[#f1ece2] focus-visible:outline-2 focus-visible:outline-[#f2a33a] transition-colors cursor-pointer"
                  >
                    <ChevronLeft className="w-3.5 h-3.5" />
                  </button>
                  <button
                    type="button"
                    data-testid="exhibit-next"
                    aria-label="Next Speaker"
                    onClick={() => onGoToExhibit(nextIdx)}
                    className="p-1.5 rounded-full border border-[#f1ece2]/14 text-[#f1ece2]/85 hover:border-[#f1ece2]/45 hover:text-[#f1ece2] focus-visible:outline-2 focus-visible:outline-[#f2a33a] transition-colors cursor-pointer"
                  >
                    <ChevronRight className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </section>
  );
};
