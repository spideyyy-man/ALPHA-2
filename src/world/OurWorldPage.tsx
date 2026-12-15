import { useEffect, useRef } from 'react';
import { ArrowRight, ArrowUpRight, Compass } from 'lucide-react';
import { CATALOG_PRODUCTS, FINISH_SWATCHES, PRODUCT_MAP } from '../catalog/products';
import { OUR_WORLD_CHAPTERS } from '../catalog/siteIndex';
import { formatUsd } from '../design-system/tokens';
import { useEditorialMotion } from '../motion/useEditorialMotion';
import { GlobalFooter, SiteNavigationHandlers } from '../shared/GlobalFooter';

interface OurWorldPageProps {
  section?: string;
  nav: SiteNavigationHandlers;
}

function getScrollBehavior(): ScrollBehavior {
  if (typeof window === 'undefined') return 'auto';
  return window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth';
}

export function OurWorldPage({ section, nav }: OurWorldPageProps) {
  const rootRef = useRef<HTMLElement>(null);
  useEditorialMotion(rootRef);

  useEffect(() => {
    if (!section) return;
    const target = document.getElementById(section);
    if (!target) return;
    const raf = window.requestAnimationFrame(() => {
      target.scrollIntoView({ behavior: getScrollBehavior(), block: 'start' });
    });
    return () => window.cancelAnimationFrame(raf);
  }, [section]);

  const scrollToChapter = (slug: string) => {
    const el = document.getElementById(slug);
    if (el) {
      el.scrollIntoView({ behavior: getScrollBehavior(), block: 'start' });
    }
  };

  const monolith = PRODUCT_MAP['alpha-monolith-01'];
  const studioDuo = PRODUCT_MAP['alpha-studio-duo'];
  const arcBar = PRODUCT_MAP['alpha-arc-atmos'];
  const terraSub = PRODUCT_MAP['alpha-terra-sub'];
  const titan = PRODUCT_MAP['alpha-titan-800'];
  const nomad = PRODUCT_MAP['alpha-nomad-pro'];
  const pulse = PRODUCT_MAP['alpha-pulse-mini'];
  const isoDock = PRODUCT_MAP['alpha-iso-dock'];

  const architecturalHabitats = [
    {
      index: '01',
      habitat: 'Listening Space',
      statement: 'Dedicated single-object clarity with automatic wall-boundary tuning.',
      notes: `${monolith.name} (${monolith.powerOutput}, ${monolith.frequencyResponse}) rests on ${isoDock.name} (${isoDock.dimensions}) for cordless drop-in power and passive Sorbothane isolation.`,
      productIds: [monolith.id, isoDock.id],
      actionLabel: 'Enter Listening Space',
      onAction: () => nav.onNavigateHome(0),
    },
    {
      index: '02',
      habitat: 'Cinema Wall',
      statement: 'Eleven discrete spatial channels anchored by force-cancelling sub-bass.',
      notes: `${arcBar.name} spans ${arcBar.dimensions} beneath architectural displays, pairing over a 5.8 GHz wireless link with ${terraSub.name} (${terraSub.frequencyResponse}, ${terraSub.weight}).`,
      productIds: [arcBar.id, terraSub.id],
      actionLabel: 'View Cinema Wall',
      onAction: () => nav.onNavigateHome(1),
    },
    {
      index: '03',
      habitat: 'Desk & Dedicated Stereo',
      statement: 'Matched left-right staging without an external amplifier stack.',
      notes: `${studioDuo.name} pairs ${studioDuo.powerOutput} across two matched enclosures (${studioDuo.dimensions}) with direct ${studioDuo.connectivity}.`,
      productIds: [studioDuo.id],
      actionLabel: 'Inspect Reference Duo',
      onAction: () => nav.onNavigateProduct(studioDuo.id),
    },
    {
      index: '04',
      habitat: 'Open Air & Large Rooms',
      statement: 'Sealed enclosures and untethered battery output built for movement.',
      notes: `${nomad.name} (${nomad.environmentalRating}, ${nomad.powerSource}), ${pulse.name} (${pulse.weight}, ${pulse.environmentalRating}), and ${titan.name} (${titan.powerOutput}, ${titan.environmentalRating}) extend ALPHA acoustics beyond interior walls.`,
      productIds: [nomad.id, pulse.id, titan.id],
      actionLabel: 'Explore Portable & Live',
      onAction: () => nav.onNavigateDiscover('portable-audio'),
    },
  ];

  return (
    <main
      ref={rootRef}
      data-testid="our-world-page"
      className="min-h-screen bg-[#08090C] pt-24 text-[#F3F4F6]"
    >
      {/* =====================================================================
          CHAPTER 01 — OPENING EDITORIAL SPREAD (#philosophy)
          ===================================================================== */}
      <section
        id="philosophy"
        aria-labelledby="world-philosophy-heading"
        className="scroll-mt-28 border-b border-[#F3F4F6]/11 bg-[#08090C]"
      >
        <div className="mx-auto max-w-[1620px] px-5 pt-6 pb-16 sm:px-8 md:px-12 md:pt-10 md:pb-24 lg:px-14">
          {/* Masthead Strip */}
          <div className="flex flex-wrap items-center justify-between gap-4 pb-4">
            <span className="alpha-index-label text-[#F3F4F6]/48">
              ALPHA Monograph · Our World
            </span>
            <nav
              aria-label="Our World chapters"
              className="flex flex-wrap items-center gap-x-6 gap-y-2"
            >
              {OUR_WORLD_CHAPTERS.map((ch) => (
                <button
                  key={ch.id}
                  type="button"
                  onClick={() => scrollToChapter(ch.slug)}
                  className="font-mono-tech text-[11px] uppercase tracking-[0.14em] text-[#F3F4F6]/62 transition-colors hover:text-[#FFFFFF]"
                >
                  <span className="mr-1.5 text-[#26C6DA]">{ch.index}</span>
                  <span>{ch.title}</span>
                </button>
              ))}
            </nav>
          </div>
          <div aria-hidden="true" className="fx-line-draw h-[1px] w-full bg-[#F3F4F6]/12" />

          {/* Monumental Opening Spread */}
          <div className="mt-10 grid grid-cols-1 gap-10 lg:grid-cols-12 lg:items-end lg:gap-14">
            <div className="lg:col-span-6">
              <p className="fx-hero-item alpha-index-label text-[#26C6DA]">01 / Brand Philosophy</p>
              <h1
                id="world-philosophy-heading"
                className="fx-hero-item alpha-opening-title mt-4 text-[#F3F4F6]"
              >
                HEAR THE
                <br />
                <span className="italic text-[#F3F4F6]/90">UNSEEN.</span>
              </h1>
              <div className="fx-hero-item mt-8 max-w-[54ch] space-y-5 text-[15.5px] leading-[1.76] text-[#F3F4F6]/68">
                <p>
                  Sound defines the atmosphere of a room before an object is ever touched. ALPHA
                  designs physical audio instruments meant to inhabit architecture permanently—not
                  disposable gadgets engineered around seasonal ornament.
                </p>
                <p>
                  Across every object in the eight-instrument line, acoustic structure dictates
                  external geometry: rigid anodized aluminum and matte ceramic surfaces, tactile
                  machined controls, and clean signal paths that retire external amplifier clutter.
                </p>
              </div>
              <div className="fx-hero-item mt-8 flex flex-wrap items-center gap-3">
                <button
                  type="button"
                  onClick={() => nav.onNavigateHome()}
                  className="alpha-btn-monolith group px-6 py-3 text-[13.5px]"
                >
                  <span className="alpha-btn-roll">
                    <span>Enter Listening Space</span>
                    <span aria-hidden="true">Enter Listening Space</span>
                  </span>
                  <ArrowUpRight className="h-4 w-4" />
                </button>
                <button
                  type="button"
                  onClick={() => nav.onNavigateEngineering()}
                  className="alpha-btn-hairline px-5 py-3 text-[13.5px]"
                >
                  <span>Engineering Dossier</span>
                  <ArrowRight className="h-3.5 w-3.5" />
                </button>
              </div>
            </div>

            {/* Full-Bleed Architectural Studio Plate */}
            <figure className="lg:col-span-6">
              <div className="fx-clip-plate relative aspect-[4/3] w-full overflow-hidden border border-[#F3F4F6]/12 bg-[#0E1015]">
                <img
                  src="/images/catalog/alpha-monolith-01-primary.webp"
                  alt={`${monolith.name} studio hardware portrait`}
                  className="fx-parallax h-full w-full object-contain p-8 md:p-12 will-change-transform"
                />
                <div className="pointer-events-none absolute top-4 left-4 border border-[#F3F4F6]/14 bg-[#08090C]/85 px-3 py-1.5 font-mono-tech text-[10px] uppercase tracking-[0.16em] text-[#F3F4F6]/70">
                  Plate 01 · {monolith.sku}
                </div>
              </div>
              <figcaption className="fx-hero-item mt-3 flex flex-wrap items-center justify-between gap-3 border-t border-[#F3F4F6]/10 pt-3 font-mono-tech text-[11px] text-[#F3F4F6]/52">
                <span>
                  {monolith.name} — {monolith.dimensions} · {monolith.weight} ·{' '}
                  {monolith.frequencyResponse}
                </span>
                <button
                  type="button"
                  onClick={() => nav.onNavigateProduct(monolith.id)}
                  className="inline-flex items-center gap-1 text-[#F3F4F6]/82 transition-colors hover:text-[#FFFFFF]"
                >
                  <span>Inspect {monolith.shortTitle}</span>
                  <ArrowUpRight className="h-3.5 w-3.5" />
                </button>
              </figcaption>
            </figure>
          </div>
        </div>
      </section>

      {/* =====================================================================
          CHAPTER 02 — WARM LIMESTONE EDITORIAL SPREAD: DESIGN CULTURE (#culture)
          ===================================================================== */}
      <section
        id="culture"
        aria-labelledby="world-culture-heading"
        className="fx-reveal scroll-mt-28 border-b border-[#121316]/14 bg-[#F1EFEA] text-[#121316]"
      >
        <div className="mx-auto max-w-[1620px] px-5 py-16 sm:px-8 md:px-12 md:py-28 lg:px-14">
          <div className="grid grid-cols-1 gap-10 lg:grid-cols-12 lg:items-start lg:gap-14">
            {/* Editorial Essay Column */}
            <div className="lg:col-span-5">
              <p className="alpha-index-label text-[#121316]/54">02 / Design Culture</p>
              <h2
                id="world-culture-heading"
                className="font-editorial mt-4 text-[44px] leading-[0.96] tracking-[-0.025em] text-[#121316] md:text-[64px]"
              >
                Industrial restraint <span className="italic">over decoration.</span>
              </h2>
              <blockquote className="mt-8 border-l-2 border-[#121316] pl-5 font-editorial text-[26px] leading-[1.2] text-[#121316]/90 md:text-[30px]">
                “Every chamfer, rotary dial, acoustic weave, and finish swatch serves tactile
                clarity—never visual noise.”
              </blockquote>
              <div className="mt-7 space-y-4 text-[15px] leading-[1.74] text-[#121316]/74">
                <p>
                  Rather than treating speakers as sealed black boxes or bright consumer novelty,
                  ALPHA shares one disciplined material palette across every acoustic category:
                  satin anodized aluminum, bead-blasted dark alloy, ceramic matte composites, and
                  precision titanium trim.
                </p>
                <p>
                  Physical interfaces remain legible by hand. Machined top dials on{' '}
                  {monolith.shortTitle}, dedicated gain controls on {titan.shortTitle}, and a
                  270-degree micro-perforated acoustic grille on {arcBar.shortTitle} keep daily
                  interaction direct and quiet.
                </p>
              </div>

              {/* Six Verified Finishes Mini-Strip */}
              <div className="mt-8 pt-1">
                <div aria-hidden="true" className="fx-line-draw mb-5 h-[1px] w-full bg-[#121316]/16" />
                <p className="alpha-index-label text-[#121316]/54">
                  Unified Six-Finish Material System
                </p>
                <div className="mt-3 flex flex-wrap items-center gap-3">
                  {Object.values(FINISH_SWATCHES).map((sw) => (
                    <button
                      key={sw.id}
                      type="button"
                      onClick={() => nav.onNavigateEngineering('materials')}
                      className="inline-flex items-center gap-2 border border-[#121316]/18 bg-[#F8F7F4] px-3 py-1.5 font-mono-tech text-[10.5px] uppercase tracking-[0.1em] text-[#121316] transition-colors hover:border-[#121316]"
                    >
                      <span
                        className="h-2.5 w-2.5 rounded-full border border-black/20"
                        style={{ backgroundColor: sw.chassisHex }}
                        aria-hidden="true"
                      />
                      <span>{sw.name}</span>
                    </button>
                  ))}
                </div>
              </div>

              <div className="mt-7 flex flex-wrap items-center gap-4">
                <button
                  type="button"
                  onClick={() => nav.onNavigateEngineering('materials')}
                  className="inline-flex items-center gap-2 border border-[#121316] bg-[#121316] px-5 py-2.5 font-sans-brand text-[13.5px] font-medium text-[#F3F4F6] transition-colors hover:bg-[#23262E]"
                >
                  <span>Inspect Material Library</span>
                  <ArrowRight className="h-3.5 w-3.5" />
                </button>
                <button
                  type="button"
                  onClick={() => nav.onNavigateDiscover()}
                  className="inline-flex items-center gap-1.5 font-mono-tech text-[11px] uppercase tracking-[0.14em] text-[#121316]/76 underline decoration-[#121316]/30 underline-offset-4 transition-colors hover:text-[#121316]"
                >
                  <span>Browse All Eight Products</span>
                  <ArrowUpRight className="h-3.5 w-3.5" />
                </button>
              </div>
            </div>

            {/* Asymmetric Paired Studio Plates */}
            <div className="grid grid-cols-1 gap-8 lg:col-span-7">
              <figure>
                <div className="fx-clip-plate relative aspect-[16/10] w-full overflow-hidden border border-[#121316]/16 bg-[#0B0D12]">
                  <img
                    src="/images/catalog/alpha-studio-duo-primary.webp"
                    alt={`${studioDuo.name} studio hardware plate`}
                    className="fx-parallax h-full w-full object-contain p-8 will-change-transform"
                  />
                  <span className="pointer-events-none absolute top-4 left-4 border border-[#F3F4F6]/16 bg-[#08090C]/85 px-3 py-1 font-mono-tech text-[10px] uppercase tracking-[0.14em] text-[#F3F4F6]/75">
                    Plate 02 · {studioDuo.sku}
                  </span>
                </div>
                <figcaption className="mt-3 flex flex-wrap items-center justify-between gap-3 font-mono-tech text-[11px] text-[#121316]/66">
                  <span>
                    {studioDuo.name} — {studioDuo.powerOutput} · {studioDuo.frequencyResponse}
                  </span>
                  <button
                    type="button"
                    onClick={() => nav.onNavigateProduct(studioDuo.id)}
                    className="inline-flex items-center gap-1 font-medium text-[#121316] transition-opacity hover:opacity-70"
                  >
                    <span>View {studioDuo.shortTitle}</span>
                    <ArrowUpRight className="h-3.5 w-3.5" />
                  </button>
                </figcaption>
              </figure>

              <figure className="lg:ml-14">
                <div className="fx-clip-plate relative aspect-[16/9] w-full overflow-hidden border border-[#121316]/16 bg-[#0B0D12]">
                  <img
                    src="/images/catalog/alpha-arc-atmos-primary.webp"
                    alt={`${arcBar.name} studio hardware plate`}
                    className="fx-parallax h-full w-full object-contain p-8 will-change-transform"
                  />
                  <span className="pointer-events-none absolute top-4 left-4 border border-[#F3F4F6]/16 bg-[#08090C]/85 px-3 py-1 font-mono-tech text-[10px] uppercase tracking-[0.14em] text-[#F3F4F6]/75">
                    Plate 03 · {arcBar.sku}
                  </span>
                </div>
                <figcaption className="mt-3 flex flex-wrap items-center justify-between gap-3 font-mono-tech text-[11px] text-[#121316]/66">
                  <span>
                    {arcBar.name} — 68 mm profile · {arcBar.powerOutput}
                  </span>
                  <button
                    type="button"
                    onClick={() => nav.onNavigateProduct(arcBar.id)}
                    className="inline-flex items-center gap-1 font-medium text-[#121316] transition-opacity hover:opacity-70"
                  >
                    <span>View {arcBar.shortTitle}</span>
                    <ArrowUpRight className="h-3.5 w-3.5" />
                  </button>
                </figcaption>
              </figure>
            </div>
          </div>
        </div>
      </section>

      {/* =====================================================================
          CHAPTER 03 — DARK OBSIDIAN SPREAD: SOUND & SPACE (#sound-space)
          ===================================================================== */}
      <section
        id="sound-space"
        aria-labelledby="world-sound-space-heading"
        className="fx-reveal scroll-mt-28 border-b border-[#F3F4F6]/11 bg-[#08090C]"
      >
        <div className="mx-auto max-w-[1620px] px-5 py-16 sm:px-8 md:px-12 md:py-24 lg:px-14">
          <div className="grid grid-cols-1 gap-8 lg:grid-cols-12 lg:items-end">
            <div className="lg:col-span-7">
              <p className="alpha-index-label text-[#26C6DA]">03 / Sound &amp; Space</p>
              <h2
                id="world-sound-space-heading"
                className="font-editorial mt-3 text-[42px] leading-[0.96] tracking-[-0.025em] text-[#F3F4F6] md:text-[62px]"
              >
                Instruments tuned to <span className="italic">rooms, desks, and open air.</span>
              </h2>
            </div>
            <div className="lg:col-span-5">
              <p className="text-[14.5px] leading-[1.7] text-[#F3F4F6]/62">
                An audio system succeeds when it respects the geometry around it. Explore how
                verified ALPHA instruments scale across four real architectural environments.
              </p>
            </div>
          </div>

          <div aria-hidden="true" className="fx-line-draw mt-10 h-[1px] w-full bg-[#F3F4F6]/14" />

          <div className="mt-10 grid grid-cols-1 gap-px border border-[#F3F4F6]/12 bg-[#F3F4F6]/12 md:grid-cols-2">
            {architecturalHabitats.map((item) => (
              <article
                key={item.habitat}
                className="flex flex-col justify-between bg-[#0E1015] p-6 sm:p-8"
              >
                <div>
                  <div className="flex items-center justify-between border-b border-[#F3F4F6]/10 pb-4">
                    <span className="font-mono-tech text-[11px] uppercase tracking-[0.16em] text-[#26C6DA]">
                      Space {item.index}
                    </span>
                    <span className="font-mono-tech text-[10.5px] uppercase tracking-[0.14em] text-[#F3F4F6]/44">
                      {item.productIds.length}{' '}
                      {item.productIds.length === 1 ? 'Instrument' : 'Instruments'}
                    </span>
                  </div>
                  <h3 className="mt-5 font-editorial text-[34px] leading-[1.04] text-[#F3F4F6]">
                    {item.habitat}
                  </h3>
                  <p className="mt-2.5 font-sans-brand text-[15px] font-medium text-[#F3F4F6]/88">
                    {item.statement}
                  </p>
                  <p className="mt-3 text-[14px] leading-[1.68] text-[#F3F4F6]/58">{item.notes}</p>
                </div>

                <div className="mt-7 flex flex-wrap items-center justify-between gap-3 border-t border-[#F3F4F6]/10 pt-5">
                  <div className="flex flex-wrap gap-2">
                    {item.productIds.map((pid) => {
                      const prod = PRODUCT_MAP[pid];
                      if (!prod) return null;
                      return (
                        <button
                          key={pid}
                          type="button"
                          onClick={() => nav.onNavigateProduct(prod.id)}
                          className="border border-[#F3F4F6]/16 px-2.5 py-1 font-mono-tech text-[10.5px] uppercase tracking-[0.12em] text-[#F3F4F6]/74 transition-colors hover:border-[#F3F4F6]/55 hover:text-[#FFFFFF]"
                        >
                          {prod.shortTitle}
                        </button>
                      );
                    })}
                  </div>
                  <button
                    type="button"
                    onClick={item.onAction}
                    className="inline-flex items-center gap-1.5 font-mono-tech text-[11px] uppercase tracking-[0.14em] text-[#F3F4F6] transition-opacity hover:opacity-75"
                  >
                    <span>{item.actionLabel}</span>
                    <ArrowUpRight className="h-3.5 w-3.5" />
                  </button>
                </div>
              </article>
            ))}
          </div>

          {/* Direct Spatial Routes Jump Banner */}
          <div className="mt-10 flex flex-col items-start justify-between gap-6 border border-[#F3F4F6]/14 bg-[#0E1015] p-6 sm:p-8 lg:flex-row lg:items-center">
            <div>
              <div className="flex items-center gap-2 font-mono-tech text-[11px] uppercase tracking-[0.16em] text-[#F3F4F6]/50">
                <Compass className="h-4 w-4 text-[#26C6DA]" />
                <span>Interactive Spatial Destinations</span>
              </div>
              <p className="mt-2 font-editorial text-[30px] leading-[1.08] text-[#F3F4F6]">
                Experience ALPHA hardware <span className="italic">in architectural scale.</span>
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-3">
              <button
                type="button"
                onClick={() => nav.onNavigateHome()}
                className="alpha-btn-monolith px-6 py-3 text-[13.5px]"
              >
                <span>Listening Space</span>
                <ArrowUpRight className="h-4 w-4" />
              </button>
              <button
                type="button"
                onClick={() => nav.onNavigateCollections()}
                className="alpha-btn-hairline px-5 py-3 text-[13.5px]"
              >
                <span>Circular Gallery</span>
                <ArrowRight className="h-3.5 w-3.5" />
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* =====================================================================
          CHAPTER 04 — ALPHA STORY & EDITORIAL ARCHIVE (#story)
          ===================================================================== */}
      <section
        id="story"
        aria-labelledby="world-story-heading"
        className="fx-reveal scroll-mt-28 bg-[#0E1015]"
      >
        <div className="mx-auto max-w-[1620px] px-5 py-16 sm:px-8 md:px-12 md:py-24 lg:px-14">
          <div className="grid grid-cols-1 gap-10 lg:grid-cols-12 lg:items-start lg:gap-14">
            <div className="lg:col-span-5">
              <p className="alpha-index-label text-[#F3F4F6]/48">
                04 / ALPHA Story &amp; Editorial Archive
              </p>
              <h2
                id="world-story-heading"
                className="font-editorial mt-3 text-[40px] leading-[0.98] tracking-[-0.025em] text-[#F3F4F6] md:text-[54px]"
              >
                One coherent family of <span className="italic">eight engineered objects.</span>
              </h2>
              <p className="mt-5 text-[15px] leading-[1.72] text-[#F3F4F6]/64">
                Every ALPHA object shares a single industrial vocabulary—from the 480-gram IP67
                Pulse Go to the 16.8 kg Titan 800 acoustic tower and 22 Hz Terra Sub. Each model
                solves a distinct acoustic role without duplicating purpose.
              </p>

              {/* Honest Editorial Archive Publication Boundary */}
              <div className="mt-8 border border-[#F3F4F6]/14 bg-[#08090C] p-5">
                <p className="alpha-index-label text-[#26C6DA]">Editorial Archive Status</p>
                <p className="mt-2.5 text-[13.5px] leading-[1.68] text-[#F3F4F6]/64">
                  Published chapters above document the verified product philosophy, material
                  language, and architectural placement of the ALPHA 2.0 line. Extended brand
                  monographs, manufacturing dossiers, and studio field notes await formal editorial
                  publication and are not substituted with placeholder history.
                </p>
              </div>
            </div>

            {/* Complete Eight-Object Family Index */}
            <div className="lg:col-span-7">
              <div aria-hidden="true" className="fx-line-draw h-[1px] w-full bg-[#F3F4F6]/16" />
              <div>
                {CATALOG_PRODUCTS.map((product, index) => (
                  <button
                    key={product.id}
                    type="button"
                    onClick={() => nav.onNavigateProduct(product.id)}
                    className="group grid w-full grid-cols-12 items-center gap-4 border-b border-[#F3F4F6]/10 py-4 text-left transition-colors hover:bg-[#151821]/70 px-2"
                  >
                    <span className="col-span-2 font-mono-tech text-[11px] text-[#F3F4F6]/44 sm:col-span-1">
                      0{index + 1}
                    </span>
                    <div className="col-span-7 sm:col-span-6">
                      <span className="block font-sans-brand text-[15.5px] font-medium text-[#F3F4F6] transition-colors group-hover:text-[#FFFFFF]">
                        {product.name}
                      </span>
                      <span className="mt-0.5 block text-[12.5px] text-[#F3F4F6]/52">
                        {product.categoryLabel} · {product.sku}
                      </span>
                    </div>
                    <span className="hidden font-mono-tech text-[11.5px] text-[#F3F4F6]/56 sm:col-span-3 sm:block">
                      {product.isAccessory ? product.powerOutput : product.frequencyResponse}
                    </span>
                    <div className="col-span-3 flex items-center justify-end gap-2 sm:col-span-2">
                      <span className="font-mono-tech text-[12px] text-[#F3F4F6]/80">
                        {formatUsd(product.price)}
                      </span>
                      <ArrowUpRight className="h-3.5 w-3.5 text-[#F3F4F6]/44 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-[#F3F4F6]" />
                    </div>
                  </button>
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>

      <GlobalFooter nav={nav} />
    </main>
  );
}
