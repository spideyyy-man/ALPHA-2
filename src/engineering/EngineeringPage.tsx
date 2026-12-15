import { lazy, Suspense, useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowRight,
  ArrowUpRight,
  Layers,
  Radio,
  ShieldCheck,
  SlidersHorizontal,
} from 'lucide-react';
import {
  CATALOG_PRODUCTS,
  CatalogProduct,
  FINISH_SWATCHES,
  FinishId,
  FinishSwatch,
  PRODUCT_MAP,
} from '../catalog/products';
import {
  ENGINEERING_TOPICS,
  getProductsByFinish,
  parseVerifiedFrequencyHz,
} from '../catalog/siteIndex';
import { formatUsd } from '../design-system/tokens';
import { useEditorialMotion } from '../motion/useEditorialMotion';
import { GlobalFooter, SiteNavigationHandlers } from '../shared/GlobalFooter';

const AcousticFieldCanvas = lazy(() =>
  import('./AcousticFieldCanvas').then((m) => ({ default: m.AcousticFieldCanvas }))
);

interface EngineeringPageProps {
  section?: string;
  nav: SiteNavigationHandlers;
}

interface AcousticSpectrumEntry {
  product: CatalogProduct;
  lowHz: number;
  highHz: number;
}

interface SystemCapabilityRow {
  id: string;
  index: string;
  subsystem: string;
  principle: string;
  detail: string;
  productIds: string[];
}

const FINISH_ORDER: FinishId[] = [
  'ultramarine',
  'frost',
  'obsidian',
  'cyan',
  'violet',
  'lime',
];

const SPECTRUM_MIN_HZ = 20;
const SPECTRUM_MAX_HZ = 25000;
const LOG_MIN = Math.log10(SPECTRUM_MIN_HZ);
const LOG_MAX = Math.log10(SPECTRUM_MAX_HZ);

const FREQUENCY_TICKS: Array<{ hz: number; label: string }> = [
  { hz: 20, label: '20 Hz' },
  { hz: 50, label: '50' },
  { hz: 100, label: '100' },
  { hz: 250, label: '250' },
  { hz: 1000, label: '1 kHz' },
  { hz: 5000, label: '5k' },
  { hz: 10000, label: '10k' },
  { hz: 20000, label: '20k' },
  { hz: 25000, label: '25 kHz' },
];

const FREQUENCY_BANDS: Array<{ label: string; fromHz: number; toHz: number }> = [
  { label: 'Sub-Bass', fromHz: 20, toHz: 60 },
  { label: 'Bass / Low-Mid', fromHz: 60, toHz: 250 },
  { label: 'Midrange', fromHz: 250, toHz: 4000 },
  { label: 'Presence & Air', fromHz: 4000, toHz: 25000 },
];

function hzToLogPercent(hz: number): number {
  const clamped = Math.max(SPECTRUM_MIN_HZ, Math.min(SPECTRUM_MAX_HZ, hz));
  return ((Math.log10(clamped) - LOG_MIN) / (LOG_MAX - LOG_MIN)) * 100;
}

function formatHzShort(hz: number): string {
  if (hz >= 1000) {
    const khz = hz / 1000;
    return Number.isInteger(khz) ? `${khz} kHz` : `${khz.toFixed(1)} kHz`;
  }
  return `${hz} Hz`;
}

function classifyFinishCategory(swatch: FinishSwatch): {
  category: string;
  opticalTrait: string;
} {
  if (swatch.metalness >= 0.8 && swatch.clearcoat > 0) {
    return {
      category: 'Anodized Metallic · Micro-Clearcoat',
      opticalTrait:
        'High-metalness satin alloy chassis with subtle protective clearcoat sheen and crisp specular edge definition.',
    };
  }
  if (swatch.metalness >= 0.8) {
    return {
      category: 'Anodized Metallic Surface',
      opticalTrait:
        'Bead-blasted metallic enclosure engineered for controlled specular scatter and rigid acoustic damping.',
    };
  }
  if (swatch.metalness === 0 && swatch.roughness >= 0.44) {
    return {
      category: 'Ceramic / Selective Matte Surface',
      opticalTrait:
        'Non-metallic matte finish with diffused light reflection and zero clearcoat glare under architectural lighting.',
    };
  }
  return {
    category: 'Engineered Composite Surface',
    opticalTrait: 'Balanced satin composite tuned for visual restraint and durable handling.',
  };
}

function getScrollBehavior(): ScrollBehavior {
  if (typeof window === 'undefined') return 'auto';
  return window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth';
}

export function EngineeringPage({ section, nav }: EngineeringPageProps) {
  const rootRef = useRef<HTMLElement>(null);
  useEditorialMotion(rootRef);

  const acousticEntries = useMemo<AcousticSpectrumEntry[]>(() => {
    return CATALOG_PRODUCTS.map((product) => {
      const parsed = parseVerifiedFrequencyHz(product.frequencyResponse);
      return parsed ? { product, lowHz: parsed[0], highHz: parsed[1] } : null;
    })
      .filter((entry): entry is AcousticSpectrumEntry => entry !== null)
      .sort((a, b) => a.lowHz - b.lowHz);
  }, []);

  const passiveAccessories = useMemo(
    () => CATALOG_PRODUCTS.filter((p) => parseVerifiedFrequencyHz(p.frequencyResponse) === null),
    []
  );

  const [selectedSpectrumId, setSelectedSpectrumId] = useState<string>(
    () =>
      acousticEntries.find((e) => e.product.id === 'alpha-monolith-01')?.product.id ??
      acousticEntries[0]?.product.id ??
      CATALOG_PRODUCTS[0].id
  );

  const [selectedFinishId, setSelectedFinishId] = useState<FinishId>('ultramarine');

  useEffect(() => {
    if (!section) return;
    const target = document.getElementById(section);
    if (!target) return;
    const raf = window.requestAnimationFrame(() => {
      target.scrollIntoView({ behavior: getScrollBehavior(), block: 'start' });
    });
    return () => window.cancelAnimationFrame(raf);
  }, [section]);

  const scrollToSection = (slug: string) => {
    const el = document.getElementById(slug);
    if (el) {
      el.scrollIntoView({ behavior: getScrollBehavior(), block: 'start' });
    }
  };

  const activeSpectrum =
    acousticEntries.find((e) => e.product.id === selectedSpectrumId) ?? acousticEntries[0];
  const activeSwatch = FINISH_SWATCHES[selectedFinishId];
  const activeFinishTrait = classifyFinishCategory(activeSwatch);
  const finishProducts = useMemo(() => getProductsByFinish(selectedFinishId), [selectedFinishId]);

  const capabilityRows = useMemo<SystemCapabilityRow[]>(() => {
    const monolith = PRODUCT_MAP['alpha-monolith-01'];
    const terra = PRODUCT_MAP['alpha-terra-sub'];
    const arc = PRODUCT_MAP['alpha-arc-atmos'];
    const duo = PRODUCT_MAP['alpha-studio-duo'];
    const titan = PRODUCT_MAP['alpha-titan-800'];
    const nomad = PRODUCT_MAP['alpha-nomad-pro'];
    const pulse = PRODUCT_MAP['alpha-pulse-mini'];
    const dock = PRODUCT_MAP['alpha-iso-dock'];

    return [
      {
        id: 'cap-boundary',
        index: '01',
        subsystem: 'Room-Boundary Calibration & Bi-Amplification',
        principle: monolith.powerOutput,
        detail: `${monolith.features[0]}. Connectivity: ${monolith.connectivity}. Power: ${monolith.powerSource}.`,
        productIds: [monolith.id],
      },
      {
        id: 'cap-sub-link',
        index: '02',
        subsystem: '5.8 GHz Wireless Sub Link & 7.1.2 Cinema Integration',
        principle: `${terra.frequencyResponse} · ${arc.powerOutput}`,
        detail: `${terra.shortTitle} (${terra.connectivity}) pairs over a dedicated 5.8 GHz wireless link with ${arc.shortTitle} (${arc.connectivity}) and ${monolith.shortTitle}.`,
        productIds: [terra.id, arc.id],
      },
      {
        id: 'cap-studio-io',
        index: '03',
        subsystem: 'Direct Turntable Phono, Optical Sync & Balanced XLR/TRS',
        principle: `${duo.powerOutput} · ${titan.powerOutput}`,
        detail: `${duo.shortTitle} integrates a Moving Magnet Phono stage, HDMI ARC, and uncompressed 24-bit/192 kHz inter-speaker wireless link (${duo.connectivity}). ${titan.shortTitle} provides ${titan.connectivity}.`,
        productIds: [duo.id, titan.id],
      },
      {
        id: 'cap-sealed-portable',
        index: '04',
        subsystem: 'IP67 Sealed Enclosures & Cordless Battery Architecture',
        principle: `${nomad.environmentalRating} · ${pulse.weight}`,
        detail: `${nomad.shortTitle} delivers ${nomad.powerOutput} and ${nomad.powerSource} (${nomad.connectivity}); ${pulse.shortTitle} packs ${pulse.powerOutput} into ${pulse.weight} with ${pulse.powerSource} and ${pulse.environmentalRating}.`,
        productIds: [nomad.id, pulse.id],
      },
      {
        id: 'cap-magnetic-dock',
        index: '05',
        subsystem: 'Magnetic 45W USB-C PD Docking & Sorbothane Isolation',
        principle: `${dock.powerOutput} · ${dock.dimensions}`,
        detail: `${dock.shortTitle} pairs ${dock.connectivity} with a passive Sorbothane decoupling base (${dock.environmentalRating}), verified for ${dock.compatibleIds
          .map((id) => PRODUCT_MAP[id]?.shortTitle)
          .filter(Boolean)
          .join(', ')}.`,
        productIds: [dock.id],
      },
    ];
  }, []);

  return (
    <main
      ref={rootRef}
      data-testid="engineering-page"
      className="min-h-screen bg-[#08090C] pt-24 text-[#F3F4F6]"
    >
      {/* =====================================================================
          OPENING HERO & ENGINEERING PHILOSOPHY (#philosophy)
          ===================================================================== */}
      <section
        id="philosophy"
        className="scroll-mt-28 border-b border-[#F3F4F6]/11 bg-[#08090C]"
      >
        <div className="mx-auto max-w-[1620px] px-5 pt-6 pb-16 sm:px-8 md:px-12 md:pt-10 md:pb-24 lg:px-14">
          <div className="flex flex-wrap items-center justify-between gap-4 pb-4">
            <span className="alpha-index-label text-[#F3F4F6]/48">
              ALPHA Engineering · Verified Technical Dossier
            </span>
            <span className="font-mono-tech text-[11px] uppercase tracking-[0.14em] text-[#F3F4F6]/48">
              {CATALOG_PRODUCTS.length} Verified Catalogue Objects · {FINISH_ORDER.length} Surface
              Systems
            </span>
          </div>
          <div aria-hidden="true" className="fx-line-draw h-[1px] w-full bg-[#F3F4F6]/12" />

          <div className="mt-10 grid grid-cols-1 gap-10 lg:grid-cols-12 lg:items-end lg:gap-14">
            <div className="lg:col-span-7">
              <p className="fx-hero-item alpha-index-label text-[#26C6DA]">
                03 / Engineering Philosophy
              </p>
              <h1 className="fx-hero-item alpha-closing-headline mt-4 text-[#F3F4F6]">
                Form governed by <span className="italic text-[#F3F4F6]/92">acoustic physics.</span>
              </h1>
            </div>

            <div className="lg:col-span-5">
              <p className="fx-hero-item text-[15.5px] leading-[1.72] text-[#F3F4F6]/66">
                {ENGINEERING_TOPICS.find((t) => t.slug === 'philosophy')?.summary} Every frequency
                bound, amplification rating, enclosure dimension, and finish specification presented
                below is sourced directly from the verified ALPHA eight-instrument catalogue.
              </p>
              <div className="fx-hero-item mt-7 flex flex-wrap items-center gap-3">
                <button
                  type="button"
                  onClick={() => nav.onNavigateStudio()}
                  className="alpha-btn-monolith group px-6 py-3 text-[13.5px]"
                >
                  <span className="alpha-btn-roll">
                    <span>Open ALPHA Studio</span>
                    <span aria-hidden="true">Open ALPHA Studio</span>
                  </span>
                  <ArrowUpRight className="h-4 w-4" />
                </button>
                <button
                  type="button"
                  onClick={() => nav.onNavigateCollections()}
                  className="alpha-btn-hairline px-5 py-3 text-[13.5px]"
                >
                  <span>3D Gallery</span>
                  <ArrowRight className="h-3.5 w-3.5" />
                </button>
              </div>
            </div>
          </div>

          {/* Quick Anchor Jump Strip */}
          <nav
            aria-label="Engineering sections"
            className="fx-hero-item mt-12 grid grid-cols-1 divide-y divide-[#F3F4F6]/11 border border-[#F3F4F6]/12 bg-[#0E1015] sm:grid-cols-2 sm:divide-y-0 lg:grid-cols-4 lg:divide-x"
          >
            {ENGINEERING_TOPICS.map((topic) => (
              <button
                key={topic.id}
                type="button"
                onClick={() => scrollToSection(topic.slug)}
                className="group flex flex-col items-start justify-between gap-3 p-5 text-left transition-colors hover:bg-[#151821]"
              >
                <div className="flex w-full items-center justify-between">
                  <span className="font-mono-tech text-[11px] uppercase tracking-[0.16em] text-[#26C6DA]">
                    {topic.index}
                  </span>
                  <ArrowRight className="h-3.5 w-3.5 text-[#F3F4F6]/40 transition-transform group-hover:translate-x-0.5 group-hover:text-[#F3F4F6]" />
                </div>
                <div>
                  <span className="font-sans-brand text-[15px] font-medium text-[#F3F4F6]">
                    {topic.title}
                  </span>
                  <p className="mt-1.5 line-clamp-2 text-[12.5px] leading-[1.55] text-[#F3F4F6]/52">
                    {topic.summary}
                  </p>
                </div>
              </button>
            ))}
          </nav>
        </div>
      </section>

      {/* =====================================================================
          SECTION 01 — INTERACTIVE VERIFIED ACOUSTIC SPECTRUM EXPLORER (#acoustics)
          ===================================================================== */}
      <section
        id="acoustics"
        aria-labelledby="acoustics-heading"
        className="fx-reveal scroll-mt-28 border-b border-[#F3F4F6]/11 bg-[#08090C]"
      >
        <div className="mx-auto max-w-[1620px] px-5 py-16 sm:px-8 md:px-12 md:py-24 lg:px-14">
          <div className="grid grid-cols-1 gap-8 lg:grid-cols-12 lg:items-end">
            <div className="lg:col-span-7">
              <p className="alpha-index-label text-[#F3F4F6]/46">
                01 / Acoustic Design · Logarithmic 20 Hz — 25 kHz Envelope
              </p>
              <h2
                id="acoustics-heading"
                className="font-editorial mt-3 text-[40px] leading-[0.98] tracking-[-0.025em] text-[#F3F4F6] md:text-[58px]"
              >
                Verified acoustic <span className="italic">spectrum.</span>
              </h2>
            </div>
            <div className="lg:col-span-5">
              <p className="text-[14.5px] leading-[1.68] text-[#F3F4F6]/60">
                Select any transducer bar below to inspect its verified catalogue frequency bounds,
                amplification output, physical envelope, and core engineering benefits.
              </p>
            </div>
          </div>

          <div aria-hidden="true" className="fx-line-draw mt-10 h-[1px] w-full bg-[#F3F4F6]/12" />

          <div className="mt-10 grid grid-cols-1 gap-10 lg:grid-cols-12 lg:items-start">
            {/* Left 7 Cols — 3D Acoustic Wavefield + Logarithmic Chart */}
            <div className="border border-[#F3F4F6]/12 bg-[#0E1015] p-5 sm:p-7 lg:col-span-7">
              {activeSpectrum && (
                <div className="mb-6">
                  <Suspense
                    fallback={
                      <div className="h-[220px] sm:h-[260px] border border-[#F3F4F6]/10 bg-[#08090C]" />
                    }
                  >
                    <AcousticFieldCanvas
                      lowHz={activeSpectrum.lowHz}
                      highHz={activeSpectrum.highHz}
                      accentHex={activeSpectrum.product.orbitAccentHex}
                      productName={activeSpectrum.product.shortTitle}
                    />
                  </Suspense>
                </div>
              )}

              {/* Band Header Guides */}
              <div className="mb-4 hidden grid-cols-12 items-center gap-3 sm:grid">
                <div className="col-span-4 font-mono-tech text-[10px] uppercase tracking-[0.16em] text-[#F3F4F6]/42">
                  Instrument
                </div>
                <div className="relative col-span-8 h-5">
                  {FREQUENCY_BANDS.map((band) => {
                    const left = hzToLogPercent(band.fromHz);
                    const width = hzToLogPercent(band.toHz) - left;
                    return (
                      <span
                        key={band.label}
                        style={{ left: `${left}%`, width: `${width}%` }}
                        className="absolute top-0 truncate border-l border-[#F3F4F6]/14 pl-1.5 font-mono-tech text-[9.5px] uppercase tracking-[0.12em] text-[#F3F4F6]/44"
                      >
                        {band.label}
                      </span>
                    );
                  })}
                </div>
              </div>

              {/* Instrument Bars */}
              <div className="divide-y divide-[#F3F4F6]/10 border-y border-[#F3F4F6]/12">
                {acousticEntries.map((entry) => {
                  const isSelected = activeSpectrum?.product.id === entry.product.id;
                  const leftPct = hzToLogPercent(entry.lowHz);
                  const rightPct = hzToLogPercent(entry.highHz);
                  const widthPct = Math.max(3, rightPct - leftPct);

                  return (
                    <button
                      key={entry.product.id}
                      type="button"
                      data-testid={`spectrum-bar-${entry.product.id}`}
                      aria-pressed={isSelected}
                      onClick={() => setSelectedSpectrumId(entry.product.id)}
                      className={`grid w-full grid-cols-1 gap-3 py-4 text-left transition-colors sm:grid-cols-12 sm:items-center ${
                        isSelected
                          ? 'bg-[#151821] px-3 -mx-3 sm:px-3'
                          : 'hover:bg-[#151821]/55 px-1'
                      }`}
                    >
                      <div className="sm:col-span-4">
                        <div className="flex items-center gap-2.5">
                          <span
                            className="h-2 w-2 shrink-0 rounded-full"
                            style={{
                              backgroundColor: isSelected
                                ? entry.product.orbitAccentHex
                                : 'rgba(243,244,246,0.32)',
                            }}
                          />
                          <span
                            className={`font-sans-brand text-[14.5px] font-medium ${
                              isSelected ? 'text-[#FFFFFF]' : 'text-[#F3F4F6]/80'
                            }`}
                          >
                            {entry.product.shortTitle}
                          </span>
                        </div>
                        <p className="mt-1 pl-4.5 font-mono-tech text-[10.5px] tracking-[0.06em] text-[#F3F4F6]/48">
                          {formatHzShort(entry.lowHz)} — {formatHzShort(entry.highHz)}
                        </p>
                      </div>

                      <div className="relative h-9 sm:col-span-8">
                        {/* Vertical Log Gridlines */}
                        {FREQUENCY_TICKS.map((tick) => (
                          <span
                            key={tick.hz}
                            aria-hidden="true"
                            style={{ left: `${hzToLogPercent(tick.hz)}%` }}
                            className="pointer-events-none absolute top-0 bottom-0 w-[1px] bg-[#F3F4F6]/8"
                          />
                        ))}

                        {/* Track Baseline */}
                        <div
                          aria-hidden="true"
                          className="absolute top-1/2 right-0 left-0 h-[1px] -translate-y-1/2 bg-[#F3F4F6]/12"
                        />

                        {/* Verified Frequency Envelope Bar */}
                        <div
                          style={{
                            left: `${leftPct}%`,
                            width: `${widthPct}%`,
                            backgroundColor: isSelected
                              ? entry.product.orbitAccentHex
                              : 'rgba(243, 244, 246, 0.24)',
                          }}
                          className={`absolute top-1/2 h-3.5 -translate-y-1/2 rounded-[1px] transition-all duration-300 ${
                            isSelected
                              ? 'shadow-[0_0_24px_rgba(66,99,255,0.32)] ring-1 ring-[#F3F4F6]/60'
                              : ''
                          }`}
                        >
                          <span
                            aria-hidden="true"
                            className="absolute top-1/2 -left-[1px] h-5 w-[1.5px] -translate-y-1/2 bg-[#F3F4F6]/70"
                          />
                          <span
                            aria-hidden="true"
                            className="absolute top-1/2 -right-[1px] h-5 w-[1.5px] -translate-y-1/2 bg-[#F3F4F6]/70"
                          />
                        </div>
                      </div>
                    </button>
                  );
                })}
              </div>

              {/* Logarithmic Axis Ticks */}
              <div className="mt-4 grid grid-cols-12 items-center gap-3">
                <div className="col-span-4 font-mono-tech text-[10px] uppercase tracking-[0.14em] text-[#F3F4F6]/38">
                  Log10 Scale
                </div>
                <div className="relative col-span-8 h-5">
                  {FREQUENCY_TICKS.map((tick) => (
                    <span
                      key={tick.hz}
                      style={{ left: `${hzToLogPercent(tick.hz)}%` }}
                      className="absolute top-0 -translate-x-1/2 font-mono-tech text-[9.5px] text-[#F3F4F6]/48"
                    >
                      {tick.label}
                    </span>
                  ))}
                </div>
              </div>

              {/* Explicit Integrity & Passive Accessory Note */}
              <div className="mt-6 space-y-2 border-t border-[#F3F4F6]/10 pt-4 font-mono-tech text-[11px] leading-[1.6] text-[#F3F4F6]/48">
                <p>
                  NOTE: Every plotted horizontal bar reflects verified ALPHA catalogue frequency
                  specifications only. No synthetic SPL curves, simulated distortion plots, or
                  unverified anechoic lab claims are displayed.
                </p>
                {passiveAccessories.length > 0 && (
                  <p>
                    Excluded from active transducer plot:{' '}
                    {passiveAccessories.map((acc) => (
                      <button
                        key={acc.id}
                        type="button"
                        onClick={() => nav.onNavigateProduct(acc.id)}
                        className="underline decoration-[#F3F4F6]/30 underline-offset-4 transition-colors hover:text-[#F3F4F6]"
                      >
                        {acc.name} ({acc.frequencyResponse})
                      </button>
                    ))}
                  </p>
                )}
              </div>
            </div>

            {/* Right 5 Cols — Active Instrument Verified Telemetry Inspector */}
            {activeSpectrum && (
              <aside
                aria-label="Selected acoustic instrument specification"
                className="border border-[#F3F4F6]/14 bg-[#0E1015] lg:col-span-5"
              >
                <div className="flex items-center justify-between border-b border-[#F3F4F6]/11 px-6 py-4">
                  <span className="font-mono-tech text-[11px] uppercase tracking-[0.16em] text-[#F3F4F6]/56">
                    {activeSpectrum.product.sku} · {activeSpectrum.product.categoryLabel}
                  </span>
                  <span className="font-mono-tech text-[12px] text-[#F3F4F6]">
                    {formatUsd(activeSpectrum.product.price)}
                  </span>
                </div>

                <div className="grid grid-cols-1 gap-6 p-6 sm:grid-cols-12 sm:items-center lg:grid-cols-1">
                  <div className="relative aspect-[16/10] w-full overflow-hidden border border-[#F3F4F6]/10 bg-[#08090C] sm:col-span-5 lg:col-span-1">
                    <img
                      src={activeSpectrum.product.studioPortraits.primary}
                      alt={activeSpectrum.product.name}
                      className="h-full w-full object-contain p-5"
                    />
                  </div>

                  <div className="sm:col-span-7 lg:col-span-1">
                    <h3 className="font-sans-brand text-[26px] font-semibold leading-[1.08] tracking-[-0.025em] text-[#F3F4F6]">
                      {activeSpectrum.product.name}
                    </h3>
                    <p className="mt-2.5 text-[14px] leading-[1.64] text-[#F3F4F6]/62">
                      {activeSpectrum.product.positioningStatement}
                    </p>

                    {/* Verified Spec Ledger */}
                    <dl className="mt-5 grid grid-cols-2 gap-px border border-[#F3F4F6]/11 bg-[#F3F4F6]/11">
                      <div className="bg-[#0E1015] p-3.5">
                        <dt className="alpha-index-label text-[#F3F4F6]/44">Frequency Range</dt>
                        <dd className="mt-1 font-mono-tech text-[12.5px] text-[#F3F4F6]">
                          {activeSpectrum.product.frequencyResponse}
                        </dd>
                      </div>
                      <div className="bg-[#0E1015] p-3.5">
                        <dt className="alpha-index-label text-[#F3F4F6]/44">Power Output</dt>
                        <dd className="mt-1 font-mono-tech text-[12.5px] text-[#F3F4F6]">
                          {activeSpectrum.product.powerOutput}
                        </dd>
                      </div>
                      <div className="bg-[#0E1015] p-3.5">
                        <dt className="alpha-index-label text-[#F3F4F6]/44">Dimensions</dt>
                        <dd className="mt-1 font-mono-tech text-[12.5px] text-[#F3F4F6]">
                          {activeSpectrum.product.dimensions}
                        </dd>
                      </div>
                      <div className="bg-[#0E1015] p-3.5">
                        <dt className="alpha-index-label text-[#F3F4F6]/44">Mass</dt>
                        <dd className="mt-1 font-mono-tech text-[12.5px] text-[#F3F4F6]">
                          {activeSpectrum.product.weight}
                        </dd>
                      </div>
                    </dl>

                    {/* Key Benefits */}
                    <ul className="mt-5 divide-y divide-[#F3F4F6]/10 border-y border-[#F3F4F6]/10">
                      {activeSpectrum.product.keyBenefits.map((benefit) => (
                        <li key={benefit.title} className="py-3">
                          <div className="flex items-baseline justify-between gap-3">
                            <span className="font-sans-brand text-[13.5px] font-medium text-[#F3F4F6]">
                              {benefit.title}
                            </span>
                            <span className="shrink-0 font-mono-tech text-[10.5px] uppercase tracking-[0.12em] text-[#26C6DA]">
                              {benefit.metric}
                            </span>
                          </div>
                          <p className="mt-1 text-[12.5px] leading-[1.55] text-[#F3F4F6]/54">
                            {benefit.detail}
                          </p>
                        </li>
                      ))}
                    </ul>

                    {/* Direct Inspection CTA */}
                    <div className="mt-6 flex flex-wrap items-center gap-3">
                      <button
                        type="button"
                        data-testid={`engineering-product-link-${activeSpectrum.product.id}`}
                        onClick={() => nav.onNavigateProduct(activeSpectrum.product.id)}
                        className="alpha-btn-monolith flex-1 px-5 py-3 text-[13.5px]"
                      >
                        <span>Inspect {activeSpectrum.product.shortTitle} →</span>
                      </button>
                      <button
                        type="button"
                        onClick={() =>
                          nav.onNavigateStudio(
                            activeSpectrum.product.id,
                            activeSpectrum.product.defaultFinish
                          )
                        }
                        className="alpha-btn-hairline px-4 py-3 text-[13px]"
                      >
                        <span>3D Studio</span>
                      </button>
                    </div>
                  </div>
                </div>
              </aside>
            )}
          </div>
        </div>
      </section>

      {/* =====================================================================
          SECTION 02 — WARM GALLERY LIMESTONE MATERIAL & SURFACE LIBRARY (#materials)
          ===================================================================== */}
      <section
        id="materials"
        aria-labelledby="materials-heading"
        className="fx-reveal scroll-mt-28 border-b border-[#121316]/14 bg-[#F1EFEA] text-[#121316]"
      >
        <div className="mx-auto max-w-[1620px] px-5 py-16 sm:px-8 md:px-12 md:py-24 lg:px-14">
          <div className="grid grid-cols-1 gap-8 lg:grid-cols-12 lg:items-end">
            <div className="lg:col-span-7">
              <p className="alpha-index-label text-[#121316]/56">
                02 / Materials &amp; Finishes · Six Verified Hardware Surfaces
              </p>
              <h2
                id="materials-heading"
                className="font-editorial mt-3 text-[40px] leading-[0.98] tracking-[-0.025em] text-[#121316] md:text-[58px]"
              >
                Material <span className="italic">surface library.</span>
              </h2>
            </div>
            <div className="lg:col-span-5">
              <p className="text-[14.5px] leading-[1.68] text-[#121316]/68">
                Select any of the six verified finishes to inspect its chassis composition, optical
                PBR parameters, trim pairing, and every compatible ALPHA instrument.
              </p>
            </div>
          </div>

          <div aria-hidden="true" className="fx-line-draw mt-10 h-[1px] w-full bg-[#121316]/16" />

          {/* 6-Finish Interactive Swatch Selector */}
          <div
            role="tablist"
            aria-label="Verified hardware finishes"
            className="mt-8 grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6"
          >
            {FINISH_ORDER.map((fid) => {
              const swatch = FINISH_SWATCHES[fid];
              const isSelected = fid === selectedFinishId;
              const count = getProductsByFinish(fid).length;

              return (
                <button
                  key={fid}
                  type="button"
                  role="tab"
                  aria-selected={isSelected}
                  data-testid={`engineering-finish-${fid}`}
                  onClick={() => setSelectedFinishId(fid)}
                  className={`flex flex-col items-start gap-3 border p-4 text-left transition-all ${
                    isSelected
                      ? 'border-[#121316] bg-[#121316] text-[#F3F4F6]'
                      : 'border-[#121316]/16 bg-[#F8F7F4] text-[#121316] hover:border-[#121316]/50'
                  }`}
                >
                  <div className="flex w-full items-center justify-between">
                    <span
                      className="h-7 w-7 rounded-full border border-black/20"
                      style={{ backgroundColor: swatch.chassisHex }}
                      aria-hidden="true"
                    />
                    <span
                      className={`font-mono-tech text-[10px] uppercase tracking-[0.14em] ${
                        isSelected ? 'text-[#F3F4F6]/62' : 'text-[#121316]/52'
                      }`}
                    >
                      {count} models
                    </span>
                  </div>
                  <div>
                    <div className="font-sans-brand text-[14px] font-medium">{swatch.name}</div>
                    <div
                      className={`mt-0.5 font-mono-tech text-[10.5px] uppercase tracking-[0.1em] ${
                        isSelected ? 'text-[#F3F4F6]/58' : 'text-[#121316]/50'
                      }`}
                    >
                      {swatch.chassisHex}
                    </div>
                  </div>
                </button>
              );
            })}
          </div>

          {/* Selected Finish Architectural Plate + Compatible Product Chips */}
          <div className="mt-8 grid grid-cols-1 gap-8 border border-[#121316]/16 bg-[#F8F7F4] p-6 sm:p-8 lg:grid-cols-12 lg:p-10">
            {/* Material Color & Optical Plate */}
            <div className="lg:col-span-5">
              <div className="overflow-hidden border border-[#121316]/16">
                <div
                  className="relative flex aspect-[16/10] flex-col justify-between p-5"
                  style={{ backgroundColor: activeSwatch.chassisHex }}
                >
                  <div className="flex items-center justify-between">
                    <span className="border border-white/25 bg-black/55 px-2.5 py-1 font-mono-tech text-[10px] uppercase tracking-[0.16em] text-[#F3F4F6] backdrop-blur-sm">
                      {activeSwatch.id}
                    </span>
                    <span
                      className="h-1.5 w-12 rounded-full"
                      style={{ backgroundColor: activeSwatch.accentSlitHex }}
                      aria-hidden="true"
                    />
                  </div>
                  <div className="border border-white/20 bg-black/62 px-3.5 py-2.5 text-[#F3F4F6] backdrop-blur-sm">
                    <p className="font-sans-brand text-[18px] font-semibold">{activeSwatch.name}</p>
                    <p className="mt-0.5 font-mono-tech text-[11px] text-[#F3F4F6]/76">
                      {activeSwatch.materialNote}
                    </p>
                  </div>
                </div>

                {/* Secondary / Baffle / Trim / Accent Slit Sub-swatches */}
                <div className="grid grid-cols-4 divide-x divide-[#121316]/12 border-t border-[#121316]/16 bg-[#F1EFEA]">
                  {[
                    { label: 'Secondary', hex: activeSwatch.secondaryHex },
                    { label: 'Baffle', hex: activeSwatch.baffleHex },
                    { label: 'Trim', hex: activeSwatch.trimHex },
                    { label: 'Slit Cue', hex: activeSwatch.accentSlitHex },
                  ].map((part) => (
                    <div key={part.label} className="p-3">
                      <div
                        className="h-4 w-full border border-black/15"
                        style={{ backgroundColor: part.hex }}
                        aria-hidden="true"
                      />
                      <p className="mt-2 font-mono-tech text-[9.5px] uppercase tracking-[0.12em] text-[#121316]/55">
                        {part.label}
                      </p>
                      <p className="font-mono-tech text-[10.5px] text-[#121316]">{part.hex}</p>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            {/* Optical Traits & Compatible Models */}
            <div className="flex flex-col justify-between lg:col-span-7">
              <div>
                <div className="flex flex-wrap items-center gap-3">
                  <Layers className="h-4 w-4 text-[#121316]/65" />
                  <span className="alpha-index-label text-[#121316]/64">
                    {activeFinishTrait.category}
                  </span>
                </div>

                <h3 className="mt-3 font-sans-brand text-[26px] font-semibold tracking-[-0.025em] text-[#121316]">
                  {activeSwatch.name} — {activeSwatch.materialNote}
                </h3>
                <p className="mt-2.5 max-w-[60ch] text-[14.5px] leading-[1.68] text-[#121316]/72">
                  {activeFinishTrait.opticalTrait}
                </p>

                {/* Verified Studio PBR Parameters */}
                <dl className="mt-6 grid grid-cols-3 divide-x divide-[#121316]/14 border border-[#121316]/16 bg-[#F1EFEA]">
                  <div className="p-4">
                    <dt className="alpha-index-label text-[#121316]/54">Metalness</dt>
                    <dd className="mt-1 font-mono-tech text-[18px] font-medium text-[#121316]">
                      {activeSwatch.metalness.toFixed(2)}
                    </dd>
                  </div>
                  <div className="p-4">
                    <dt className="alpha-index-label text-[#121316]/54">Roughness</dt>
                    <dd className="mt-1 font-mono-tech text-[18px] font-medium text-[#121316]">
                      {activeSwatch.roughness.toFixed(2)}
                    </dd>
                  </div>
                  <div className="p-4">
                    <dt className="alpha-index-label text-[#121316]/54">Clearcoat</dt>
                    <dd className="mt-1 font-mono-tech text-[18px] font-medium text-[#121316]">
                      {activeSwatch.clearcoat.toFixed(2)}
                    </dd>
                  </div>
                </dl>
              </div>

              {/* Supported Product Chips */}
              <div className="mt-8 border-t border-[#121316]/14 pt-6">
                <p className="alpha-index-label text-[#121316]/56">
                  Available in {activeSwatch.name} ({finishProducts.length} Verified Instruments)
                </p>
                <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2">
                  {finishProducts.map((product) => (
                    <div
                      key={product.id}
                      className="flex items-center justify-between gap-3 border border-[#121316]/16 bg-[#F1EFEA] p-3"
                    >
                      <div className="flex min-w-0 items-center gap-3">
                        <img
                          src={product.studioPortraits.primary}
                          alt={product.shortTitle}
                          className="h-12 w-12 shrink-0 border border-[#121316]/10 bg-[#08090C] object-contain p-1"
                        />
                        <div className="min-w-0">
                          <p className="truncate font-sans-brand text-[14px] font-medium text-[#121316]">
                            {product.shortTitle}
                          </p>
                          <p className="font-mono-tech text-[11px] text-[#121316]/60">
                            {formatUsd(product.price)} · {product.sku}
                          </p>
                        </div>
                      </div>
                      <div className="flex shrink-0 items-center gap-1.5">
                        <button
                          type="button"
                          onClick={() => nav.onNavigateStudio(product.id, selectedFinishId)}
                          className="border border-[#121316] bg-[#121316] px-2.5 py-1.5 font-mono-tech text-[10px] uppercase tracking-[0.12em] text-[#F3F4F6] transition-colors hover:bg-[#23262E]"
                        >
                          Studio
                        </button>
                        <button
                          type="button"
                          onClick={() => nav.onNavigateProduct(product.id)}
                          aria-label={`Inspect ${product.name}`}
                          className="border border-[#121316]/25 px-2.5 py-1.5 font-mono-tech text-[10px] uppercase tracking-[0.12em] text-[#121316] transition-colors hover:border-[#121316]"
                        >
                          Specs
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* =====================================================================
          SECTION 03 — VERIFIED ARCHITECTURE & CONNECTIVITY SYSTEMS (#technology)
          ===================================================================== */}
      <section
        id="technology"
        aria-labelledby="technology-heading"
        className="fx-reveal scroll-mt-28 bg-[#08090C]"
      >
        <div className="mx-auto max-w-[1620px] px-5 py-16 sm:px-8 md:px-12 md:py-24 lg:px-14">
          <div className="grid grid-cols-1 gap-8 lg:grid-cols-12 lg:items-end">
            <div className="lg:col-span-7">
              <p className="alpha-index-label text-[#F3F4F6]/46">
                04 / Spatial &amp; Power Technology · Verified Systems Matrix
              </p>
              <h2
                id="technology-heading"
                className="font-editorial mt-3 text-[40px] leading-[0.98] tracking-[-0.025em] text-[#F3F4F6] md:text-[58px]"
              >
                Architecture &amp; <span className="italic">connectivity systems.</span>
              </h2>
            </div>
            <div className="lg:col-span-5">
              <p className="text-[14.5px] leading-[1.68] text-[#F3F4F6]/60">
                Each engineering capability maps directly to shipped hardware models—from room
                calibration and 5.8 GHz wireless sub sync to sealed IP67 portable enclosures and
                45W magnetic docking.
              </p>
            </div>
          </div>

          <div aria-hidden="true" className="fx-line-draw mt-10 h-[1px] w-full bg-[#F3F4F6]/14" />

          <div className="divide-y divide-[#F3F4F6]/11 border-b border-[#F3F4F6]/12">
            {capabilityRows.map((row) => (
              <article
                key={row.id}
                className="grid grid-cols-1 gap-6 py-8 lg:grid-cols-12 lg:items-center lg:gap-10"
              >
                <div className="lg:col-span-4">
                  <div className="flex items-center gap-3">
                    <span className="font-mono-tech text-[11px] uppercase tracking-[0.16em] text-[#26C6DA]">
                      {row.index}
                    </span>
                    <span className="h-[1px] w-6 bg-[#F3F4F6]/22" aria-hidden="true" />
                    <Radio className="h-3.5 w-3.5 text-[#F3F4F6]/44" />
                  </div>
                  <h3 className="mt-3 font-sans-brand text-[21px] font-semibold leading-[1.2] tracking-[-0.02em] text-[#F3F4F6]">
                    {row.subsystem}
                  </h3>
                  <p className="mt-2 font-mono-tech text-[11.5px] text-[#F3F4F6]/54">
                    {row.principle}
                  </p>
                </div>

                <div className="lg:col-span-5">
                  <p className="text-[14.5px] leading-[1.68] text-[#F3F4F6]/66">{row.detail}</p>
                </div>

                <div className="flex flex-wrap gap-2.5 lg:col-span-3 lg:justify-end">
                  {row.productIds.map((pid) => {
                    const product = PRODUCT_MAP[pid];
                    if (!product) return null;
                    return (
                      <button
                        key={pid}
                        type="button"
                        onClick={() => nav.onNavigateProduct(product.id)}
                        className="alpha-btn-hairline px-4 py-2.5 text-[12.5px]"
                      >
                        <span>{product.shortTitle}</span>
                        <ArrowUpRight className="h-3.5 w-3.5" />
                      </button>
                    );
                  })}
                </div>
              </article>
            ))}
          </div>

          {/* Closing Technical Cross-Link Bar */}
          <div className="mt-12 grid grid-cols-1 gap-4 border border-[#F3F4F6]/12 bg-[#0E1015] p-6 sm:grid-cols-3 sm:items-center sm:p-8">
            <div className="sm:col-span-2">
              <div className="flex items-center gap-2.5 font-mono-tech text-[11px] uppercase tracking-[0.15em] text-[#F3F4F6]/52">
                <ShieldCheck className="h-4 w-4 text-[#C9EF69]" />
                <span>Side-by-Side Catalogue Specification Comparison</span>
              </div>
              <p className="mt-2 text-[14.5px] text-[#F3F4F6]/68">
                Compare frequency bounds, dimensions, mass, connectivity, and compatible accessories
                across all eight ALPHA objects in Product Discovery or ALPHA Studio.
              </p>
            </div>
            <div className="flex flex-wrap gap-3 sm:justify-end">
              <button
                type="button"
                onClick={() => nav.onNavigateDiscover()}
                className="alpha-btn-monolith px-5 py-2.5 text-[13px]"
              >
                <SlidersHorizontal className="h-3.5 w-3.5" />
                <span>Compare Catalogue</span>
              </button>
              <button
                type="button"
                onClick={() => nav.onNavigateSupport('help')}
                className="alpha-btn-hairline px-5 py-2.5 text-[13px]"
              >
                <span>Product Help</span>
              </button>
            </div>
          </div>
        </div>
      </section>

      <GlobalFooter nav={nav} />
    </main>
  );
}
