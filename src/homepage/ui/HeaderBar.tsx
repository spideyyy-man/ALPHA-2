import { useEffect, useState } from 'react';
import { ArrowUpRight, X } from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';
import {
  CATALOG_PRODUCTS,
  PRODUCT_MAP,
  ROOM_PRODUCT_PLACEMENTS,
} from '../../catalog/products';
import { installationSound } from '../../audio/installationSound';
import { ALPHA_MOTION_CURVES } from '../../motion/eases';
import {
  pauseSmoothScroll,
  resumeSmoothScroll,
  scrollToY,
} from '../../motion/motionEngine';
import {
  scrollToClosing,
  scrollToStop,
  startIntroAndAssembly,
  TimelineSnapshot,
} from '../timeline/assemblyController';

export type FutureDestinationId = 'collections' | 'studio' | 'engineering' | 'story';

interface HeaderBarProps {
  activePage: 'home' | 'collections' | 'product';
  timeline: TimelineSnapshot;
  bagCount: number;
  onOpenBag: () => void;
  onNavigateHome: (stopIndex?: number) => void;
  onNavigateCollections: () => void;
  onNavigateProduct: (productId: string) => void;
  onOpenDestination: (dest: FutureDestinationId) => void;
  isFallback2D: boolean;
  onToggleFallback2D: () => void;
}

export function HeaderBar({
  activePage,
  timeline,
  bagCount,
  onOpenBag,
  onNavigateHome,
  onNavigateCollections,
  onNavigateProduct,
  onOpenDestination,
  isFallback2D,
  onToggleFallback2D,
}: HeaderBarProps) {
  const [soundEnabled, setSoundEnabled] = useState(() => installationSound.isEnabled());
  const [menuOpen, setMenuOpen] = useState(false);
  const [previewProductId, setPreviewProductId] = useState<string>(CATALOG_PRODUCTS[0].id);

  useEffect(() => {
    return installationSound.subscribe(() => {
      setSoundEnabled(installationSound.isEnabled());
    });
  }, []);

  useEffect(() => {
    if (!menuOpen) return;
    pauseSmoothScroll();
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setMenuOpen(false);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => {
      window.removeEventListener('keydown', onKeyDown);
      resumeSmoothScroll();
    };
  }, [menuOpen]);

  const isVisible =
    activePage !== 'home' ||
    isFallback2D ||
    timeline.phase === 'ready' ||
    (timeline.phase === 'assembling' && timeline.assemblyProgress > 0.84);

  const isSubpage = activePage !== 'home';
  const previewProduct = PRODUCT_MAP[previewProductId] ?? CATALOG_PRODUCTS[0];

  return (
    <>
      <header
        className={`fixed top-0 right-0 left-0 z-40 transition-opacity duration-700 ${
          isVisible ? 'opacity-100' : 'pointer-events-none opacity-0'
        } ${
          activePage === 'product'
            ? 'border-b border-[#F3F4F6]/10 bg-[#08090C]/86 backdrop-blur-md'
            : 'bg-gradient-to-b from-[#08090C]/78 via-[#08090C]/26 to-transparent'
        }`}
      >
        <div className="mx-auto flex max-w-[1620px] items-center justify-between px-6 py-5 md:px-12 md:py-6">
          {/* Frameless Architectural Monogram Wordmark */}
          <button
            type="button"
            onClick={() => {
              if (activePage === 'home') {
                scrollToY(0, { duration: 1.0 });
              } else {
                onNavigateHome();
              }
            }}
            className="group inline-flex items-center gap-3 font-sans-brand text-[14px] font-semibold tracking-[0.28em] text-[#F3F4F6] transition-opacity hover:opacity-80"
            aria-label="ALPHA Home"
          >
            <span className="h-[1px] w-4 bg-[#F3F4F6]/65 transition-all duration-300 group-hover:w-6 group-hover:bg-[#F3F4F6]" aria-hidden="true" />
            <span>ALPHA</span>
          </button>

          {/* Frameless Swiss Header Navigation */}
          <nav
            aria-label="Primary Navigation"
            className="flex items-center gap-5 font-mono-tech text-[11px] uppercase tracking-[0.16em] text-[#F3F4F6]/72 md:gap-8"
          >
            {isSubpage && (
              <button
                type="button"
                data-testid="nav-listening-room-link"
                onClick={() => onNavigateHome()}
                className="hidden transition-colors hover:text-[#F3F4F6] sm:inline-block"
              >
                Listening Space
              </button>
            )}

            <button
              type="button"
              data-testid="nav-collections-link"
              onClick={() => onNavigateCollections()}
              className={`relative py-0.5 transition-colors hover:text-[#F3F4F6] ${
                activePage === 'collections' ? 'text-[#F3F4F6]' : ''
              }`}
            >
              <span>Collections</span>
              {activePage === 'collections' && (
                <span
                  aria-hidden="true"
                  className="absolute inset-x-0 -bottom-0.5 h-[1px] bg-[#F3F4F6]"
                />
              )}
            </button>

            {activePage === 'home' && !isFallback2D && (
              <button
                type="button"
                data-testid="sound-toggle"
                onClick={() => installationSound.toggle()}
                aria-pressed={soundEnabled}
                aria-label={soundEnabled ? 'Mute sound' : 'Enable sound'}
                className="flex items-center gap-2 transition-colors hover:text-[#F3F4F6]"
              >
                <span className="flex h-3 items-end gap-[2px]" aria-hidden="true">
                  <span
                    className={`w-[1.5px] bg-current transition-all duration-300 ${
                      soundEnabled ? 'h-2.5 text-[#F3F4F6]' : 'h-1 opacity-40'
                    }`}
                  />
                  <span
                    className={`w-[1.5px] bg-current transition-all duration-300 ${
                      soundEnabled ? 'h-3 text-[#F3F4F6]' : 'h-1 opacity-40'
                    }`}
                  />
                  <span
                    className={`w-[1.5px] bg-current transition-all duration-300 ${
                      soundEnabled ? 'h-1.5 text-[#F3F4F6]' : 'h-1 opacity-40'
                    }`}
                  />
                </span>
                <span className="hidden sm:inline">{soundEnabled ? 'Sound On' : 'Sound'}</span>
              </button>
            )}

            {bagCount > 0 && (
              <button
                type="button"
                data-testid="bag-button"
                onClick={onOpenBag}
                className="inline-flex items-center gap-2 text-[#F3F4F6] transition-opacity hover:opacity-75"
              >
                <span className="h-1.5 w-1.5 rounded-full bg-[#C9EF69]" aria-hidden="true" />
                <span>Selection ({bagCount})</span>
              </button>
            )}

            <button
              type="button"
              data-testid="menu-toggle"
              onClick={() => setMenuOpen(true)}
              className="border-b border-[#F3F4F6]/28 pb-0.5 text-[#F3F4F6] transition-colors hover:border-[#F3F4F6]"
            >
              Menu
            </button>
          </nav>
        </div>
      </header>

      {/* Precision Millimeter Chapter Ruler Rail on Far Right Edge (Homepage 3D Journey) */}
      {activePage === 'home' && !isFallback2D && timeline.phase === 'ready' && (
        <nav
          aria-label="Listening Space Chapters"
          className="pointer-events-auto fixed top-1/2 right-4 z-30 hidden -translate-y-1/2 flex-col items-end gap-3 md:flex"
        >
          <button
            type="button"
            title="Listening Space Overview"
            onClick={() => scrollToY(0, { duration: 1.0 })}
            className="group flex items-center gap-2.5 py-0.5"
          >
            <span className="pointer-events-none font-mono-tech text-[10px] uppercase tracking-[0.16em] text-[#F3F4F6]/70 opacity-0 transition-opacity group-hover:opacity-100">
              00 · Space
            </span>
            <span
              className={`block h-[1px] shadow-[0_0_5px_rgba(8,9,12,0.85)] transition-all duration-300 ${
                timeline.activeStopIndex < 0 && !timeline.isClosingSection
                  ? 'w-7 bg-[#F3F4F6]'
                  : 'w-3 bg-[#F3F4F6]/45 group-hover:w-5 group-hover:bg-[#F3F4F6]/85'
              }`}
            />
          </button>

          {ROOM_PRODUCT_PLACEMENTS.map((stop) => {
            const prod = PRODUCT_MAP[stop.productId];
            const isCurr =
              timeline.activeStopIndex === stop.stopIndex && !timeline.isClosingSection;
            return (
              <button
                key={stop.productId}
                type="button"
                title={`0${stop.stopIndex + 1} · ${prod.shortTitle}`}
                onClick={() => scrollToStop(stop.stopIndex)}
                className="group flex items-center gap-2.5 py-0.5"
              >
                <span className="pointer-events-none font-mono-tech text-[10px] uppercase tracking-[0.16em] whitespace-nowrap text-[#F3F4F6]/70 opacity-0 transition-opacity group-hover:opacity-100">
                  0{stop.stopIndex + 1} · {prod.shortTitle}
                </span>
                <span
                  className={`block h-[1px] shadow-[0_0_5px_rgba(8,9,12,0.85)] transition-all duration-300 ${
                    isCurr
                      ? 'w-8 bg-[#F3F4F6]'
                      : 'w-3 bg-[#F3F4F6]/45 group-hover:w-5 group-hover:bg-[#F3F4F6]/85'
                  }`}
                />
              </button>
            );
          })}

          <button
            type="button"
            title="Finale & Spatial Orbit"
            onClick={() => scrollToClosing()}
            className="group flex items-center gap-2.5 py-0.5"
          >
            <span className="pointer-events-none font-mono-tech text-[10px] uppercase tracking-[0.16em] text-[#F3F4F6]/70 opacity-0 transition-opacity group-hover:opacity-100">
              06 · Orbit
            </span>
            <span
              className={`block h-[1px] shadow-[0_0_5px_rgba(8,9,12,0.85)] transition-all duration-300 ${
                timeline.isClosingSection
                  ? 'w-7 bg-[#F3F4F6]'
                  : 'w-3 bg-[#F3F4F6]/45 group-hover:w-5 group-hover:bg-[#F3F4F6]/85'
              }`}
            />
          </button>
        </nav>
      )}

      {/* Full-Screen Curatorial Index Overlay with Live Studio Portrait Preview */}
      <AnimatePresence>
        {menuOpen && (
          <motion.div
            role="dialog"
            aria-modal="true"
            aria-label="ALPHA Curatorial Index"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.34, ease: ALPHA_MOTION_CURVES.editorial }}
            className="fixed inset-0 z-50 flex flex-col bg-[#08090C]/98 text-[#F3F4F6] backdrop-blur-2xl"
          >
            {/* Top Bar */}
            <div className="mx-auto flex w-full max-w-[1620px] items-center justify-between border-b border-[#F3F4F6]/10 px-6 py-5 md:px-12 md:py-6">
              <span className="alpha-index-label text-[#F3F4F6]/50">
                ALPHA · Exhibition Index
              </span>
              <button
                type="button"
                onClick={() => setMenuOpen(false)}
                aria-label="Close menu"
                className="inline-flex items-center gap-2 font-mono-tech text-[11px] uppercase tracking-[0.16em] text-[#F3F4F6]/70 transition-colors hover:text-[#F3F4F6]"
              >
                <span>Close</span>
                <X className="h-4 w-4" />
              </button>
            </div>

            {/* 2-Column Editorial Index Body */}
            <div className="mx-auto grid w-full max-w-[1620px] flex-1 grid-cols-1 overflow-y-auto px-6 py-8 md:px-12 lg:grid-cols-12 lg:gap-12 lg:py-12">
              {/* Left 7 Cols: Primary Destinations & Installed Chapters */}
              <div className="flex flex-col justify-between lg:col-span-7">
                <div>
                  <p className="alpha-index-label text-[#F3F4F6]/40">Primary Spaces</p>
                  <div className="mt-4 divide-y divide-[#F3F4F6]/10 border-y border-[#F3F4F6]/10">
                    <button
                      type="button"
                      onClick={() => {
                        setMenuOpen(false);
                        onNavigateHome();
                      }}
                      className="group flex w-full items-baseline justify-between py-5 text-left transition-colors hover:text-white"
                    >
                      <span className="font-editorial text-[34px] leading-none tracking-[-0.02em] text-[#F3F4F6] transition-transform duration-300 group-hover:translate-x-2 md:text-[52px]">
                        Architectural <span className="italic">Listening Space</span>
                      </span>
                      <span className="font-mono-tech text-[11px] uppercase tracking-[0.14em] text-[#F3F4F6]/42">
                        01
                      </span>
                    </button>

                    <button
                      type="button"
                      onClick={() => {
                        setMenuOpen(false);
                        onNavigateCollections();
                      }}
                      className="group flex w-full items-baseline justify-between py-5 text-left transition-colors hover:text-white"
                    >
                      <span className="font-editorial text-[34px] leading-none tracking-[-0.02em] text-[#F3F4F6] transition-transform duration-300 group-hover:translate-x-2 md:text-[52px]">
                        Circular <span className="italic">Spatial Gallery</span>
                      </span>
                      <span className="font-mono-tech text-[11px] uppercase tracking-[0.14em] text-[#F3F4F6]/42">
                        08 Objects
                      </span>
                    </button>
                  </div>

                  {/* Installed Room Chapters */}
                  <div className="mt-8 grid grid-cols-1 gap-8 sm:grid-cols-2">
                    <div>
                      <p className="alpha-index-label text-[#F3F4F6]/40">
                        Installed Chapters
                      </p>
                      <ul className="mt-3 space-y-2.5">
                        {ROOM_PRODUCT_PLACEMENTS.map((stop) => {
                          const prod = PRODUCT_MAP[stop.productId];
                          return (
                            <li key={stop.productId}>
                              <button
                                type="button"
                                onMouseEnter={() => setPreviewProductId(prod.id)}
                                onClick={() => {
                                  setMenuOpen(false);
                                  if (activePage === 'home') {
                                    scrollToStop(stop.stopIndex);
                                  } else {
                                    onNavigateHome(stop.stopIndex);
                                  }
                                }}
                                className="group flex items-center gap-3 text-left text-[15px] text-[#F3F4F6]/75 transition-colors hover:text-[#F3F4F6]"
                              >
                                <span className="font-mono-tech text-[10.5px] text-[#F3F4F6]/38">
                                  0{stop.stopIndex + 1}
                                </span>
                                <span className="transition-transform duration-200 group-hover:translate-x-1">
                                  {prod.name}
                                </span>
                              </button>
                            </li>
                          );
                        })}
                      </ul>
                    </div>

                    <div>
                      <p className="alpha-index-label text-[#F3F4F6]/40">
                        All Engineered Objects
                      </p>
                      <ul className="mt-3 space-y-2">
                        {CATALOG_PRODUCTS.map((prod) => (
                          <li key={prod.id}>
                            <button
                              type="button"
                              onMouseEnter={() => setPreviewProductId(prod.id)}
                              onClick={() => {
                                setMenuOpen(false);
                                onNavigateProduct(prod.id);
                              }}
                              className="group flex w-full items-center justify-between text-left text-[14.5px] text-[#F3F4F6]/72 transition-colors hover:text-[#F3F4F6]"
                            >
                              <span className="transition-transform duration-200 group-hover:translate-x-1">
                                {prod.shortTitle}
                              </span>
                              <span className="inline-flex items-center gap-1.5 font-mono-tech text-[11px] text-[#F3F4F6]/42">
                                <span>${prod.price.toLocaleString()}</span>
                                <ArrowUpRight className="h-3 w-3 opacity-0 transition-opacity group-hover:opacity-100" />
                              </span>
                            </button>
                          </li>
                        ))}
                      </ul>
                    </div>
                  </div>
                </div>

                {/* Bottom Dossier & Controls Row */}
                <div className="mt-10 flex flex-wrap items-center justify-between gap-4 border-t border-[#F3F4F6]/10 pt-5">
                  <div className="flex flex-wrap gap-x-6 gap-y-2 font-mono-tech text-[11px] uppercase tracking-[0.14em] text-[#F3F4F6]/52">
                    {(
                      [
                        ['studio', 'Material Systems'],
                        ['engineering', 'Acoustic Architecture'],
                        ['story', 'Brand Identity'],
                      ] as [FutureDestinationId, string][]
                    ).map(([id, label]) => (
                      <button
                        key={id}
                        type="button"
                        onClick={() => {
                          setMenuOpen(false);
                          onOpenDestination(id);
                        }}
                        className="transition-colors hover:text-[#F3F4F6]"
                      >
                        {label}
                      </button>
                    ))}
                  </div>

                  {activePage === 'home' && (
                    <div className="flex items-center gap-5 font-mono-tech text-[11px] uppercase tracking-[0.14em] text-[#F3F4F6]/52">
                      <button
                        type="button"
                        onClick={() => {
                          setMenuOpen(false);
                          scrollToY(0, { immediate: true });
                          startIntroAndAssembly(false);
                        }}
                        className="transition-colors hover:text-[#F3F4F6]"
                      >
                        Replay Assembly
                      </button>
                      <button
                        type="button"
                        data-testid="toggle-2d-mode"
                        onClick={() => {
                          setMenuOpen(false);
                          onToggleFallback2D();
                        }}
                        className="transition-colors hover:text-[#F3F4F6]"
                      >
                        {isFallback2D ? '3D Space' : '2D Exhibition'}
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          setMenuOpen(false);
                          scrollToClosing();
                        }}
                        className="transition-colors hover:text-[#F3F4F6]"
                      >
                        Finale
                      </button>
                    </div>
                  )}
                </div>
              </div>

              {/* Right 5 Cols (Desktop): Live Studio Portrait Exhibition Preview */}
              <div className="hidden flex-col justify-between border-l border-[#F3F4F6]/10 pl-10 lg:col-span-5 lg:flex">
                <div className="flex items-center justify-between font-mono-tech text-[10.5px] uppercase tracking-[0.18em] text-[#F3F4F6]/42">
                  <span>{previewProduct.sku}</span>
                  <span>{previewProduct.categoryLabel}</span>
                </div>

                <div className="relative my-6 flex aspect-[4/3] w-full items-center justify-center overflow-hidden border border-[#F3F4F6]/10 bg-[#0E1015]">
                  <img
                    key={previewProduct.id}
                    src={previewProduct.studioPortraits.primary}
                    alt={previewProduct.name}
                    className="h-full w-full object-contain p-4 transition-opacity duration-300"
                  />
                </div>

                <div className="flex items-end justify-between border-t border-[#F3F4F6]/10 pt-4">
                  <div>
                    <p className="text-[20px] font-semibold tracking-[-0.02em] text-[#F3F4F6]">
                      {previewProduct.name}
                    </p>
                    <p className="mt-1 text-[13.5px] text-[#F3F4F6]/58">
                      {previewProduct.shortDiscoveryLine}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      setMenuOpen(false);
                      onNavigateProduct(previewProduct.id);
                    }}
                    className="alpha-btn-monolith shrink-0 px-4 py-2 text-[12.5px]"
                  >
                    <span>Inspect</span>
                    <ArrowUpRight className="h-3.5 w-3.5" />
                  </button>
                </div>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
