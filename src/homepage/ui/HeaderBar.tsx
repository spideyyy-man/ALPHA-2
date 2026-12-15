import { useEffect, useRef, useState } from 'react';
import { ArrowUpRight, Search, ShoppingBag, X } from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';
import {
  CATALOG_PRODUCTS,
  PRODUCT_MAP,
  ROOM_PRODUCT_PLACEMENTS,
} from '../../catalog/products';
import {
  ENGINEERING_TOPICS,
  OUR_WORLD_CHAPTERS,
  PRODUCT_FAMILIES,
} from '../../catalog/siteIndex';
import { installationSound } from '../../audio/installationSound';
import { formatUsd } from '../../design-system/tokens';
import { ALPHA_MOTION_CURVES } from '../../motion/eases';
import {
  pauseSmoothScroll,
  resumeSmoothScroll,
  scrollToY,
} from '../../motion/motionEngine';
import { SiteNavigationHandlers } from '../../shared/GlobalFooter';
import {
  scrollToClosing,
  scrollToStop,
  startIntroAndAssembly,
  TimelineSnapshot,
} from '../timeline/assemblyController';

export type FutureDestinationId = 'collections' | 'studio' | 'engineering' | 'story';

export type HeaderActivePage =
  | 'home'
  | 'collections'
  | 'discover'
  | 'product'
  | 'studio'
  | 'engineering'
  | 'our-world'
  | 'cart'
  | 'checkout'
  | 'orders'
  | 'support'
  | 'legal';

type MegaMenuKey = 'collections' | 'engineering' | 'our-world' | null;

interface HeaderBarProps {
  activePage: HeaderActivePage;
  timeline: TimelineSnapshot;
  bagCount: number;
  onOpenBag: () => void;
  onOpenSearch: () => void;
  nav: SiteNavigationHandlers;
  isFallback2D: boolean;
  onToggleFallback2D: () => void;
}

export function HeaderBar({
  activePage,
  timeline,
  bagCount,
  onOpenBag,
  onOpenSearch,
  nav,
  isFallback2D,
  onToggleFallback2D,
}: HeaderBarProps) {
  const [soundEnabled, setSoundEnabled] = useState(() => installationSound.isEnabled());
  const [menuOpen, setMenuOpen] = useState(false);
  const [activeMega, setActiveMega] = useState<MegaMenuKey>(null);
  const [previewProductId, setPreviewProductId] = useState<string>(CATALOG_PRODUCTS[0].id);
  const closeMegaTimerRef = useRef<number | null>(null);

  useEffect(() => {
    return installationSound.subscribe(() => {
      setSoundEnabled(installationSound.isEnabled());
    });
  }, []);

  // Close menus whenever route changes
  useEffect(() => {
    setMenuOpen(false);
    setActiveMega(null);
  }, [activePage]);

  useEffect(() => {
    if (!menuOpen && !activeMega) return;
    if (menuOpen) pauseSmoothScroll();
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setMenuOpen(false);
        setActiveMega(null);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => {
      window.removeEventListener('keydown', onKeyDown);
      if (menuOpen) resumeSmoothScroll();
    };
  }, [menuOpen, activeMega]);

  const scheduleMegaClose = () => {
    if (closeMegaTimerRef.current !== null) {
      window.clearTimeout(closeMegaTimerRef.current);
    }
    closeMegaTimerRef.current = window.setTimeout(() => {
      setActiveMega(null);
    }, 180);
  };

  const openMega = (key: MegaMenuKey) => {
    if (closeMegaTimerRef.current !== null) {
      window.clearTimeout(closeMegaTimerRef.current);
      closeMegaTimerRef.current = null;
    }
    setActiveMega(key);
  };

  const isVisible =
    activePage !== 'home' ||
    isFallback2D ||
    timeline.phase === 'ready' ||
    (timeline.phase === 'assembling' && timeline.assemblyProgress > 0.84);

  const isSubpage = activePage !== 'home';
  const solidHeader =
    activePage !== 'home' && activePage !== 'collections';
  const previewProduct = PRODUCT_MAP[previewProductId] ?? CATALOG_PRODUCTS[0];

  const isNavActive = (key: HeaderActivePage) => activePage === key;

  return (
    <>
      <header
        onMouseLeave={scheduleMegaClose}
        className={`fixed top-0 right-0 left-0 z-40 transition-opacity duration-500 ${
          isVisible ? 'opacity-100' : 'pointer-events-none opacity-0'
        } ${
          solidHeader || activeMega
            ? 'border-b border-[#F3F4F6]/10 bg-[#08090C]/92 backdrop-blur-md'
            : 'bg-gradient-to-b from-[#08090C]/80 via-[#08090C]/28 to-transparent'
        }`}
      >
        <div className="mx-auto flex max-w-[1620px] items-center justify-between gap-4 px-5 py-4 md:px-12 md:py-5">
          {/* Frameless Architectural Monogram Wordmark */}
          <button
            type="button"
            onClick={() => {
              setActiveMega(null);
              if (activePage === 'home') {
                scrollToY(0, { duration: 1.0 });
              } else {
                nav.onNavigateHome();
              }
            }}
            className="group inline-flex items-center gap-3 font-sans-brand text-[14px] font-semibold tracking-[0.28em] text-[#F3F4F6] transition-opacity hover:opacity-80"
            aria-label="ALPHA Home"
          >
            <span
              className="h-[1px] w-4 bg-[#F3F4F6]/65 transition-all duration-300 group-hover:w-6 group-hover:bg-[#F3F4F6]"
              aria-hidden="true"
            />
            <span>ALPHA</span>
          </button>

          {/* Desktop Primary Navigation (Minimal, Direct Flagship Access + Structured Mega-Hover) */}
          <nav
            aria-label="Primary Navigation"
            className="flex items-center gap-4 font-mono-tech text-[11px] uppercase tracking-[0.15em] text-[#F3F4F6]/70 lg:gap-7"
          >
            {isSubpage && (
              <button
                type="button"
                data-testid="nav-listening-room-link"
                onClick={() => {
                  setActiveMega(null);
                  nav.onNavigateHome();
                }}
                className="hidden transition-colors hover:text-[#F3F4F6] md:inline-block"
              >
                Home
              </button>
            )}

            <button
              type="button"
              data-testid="nav-collections-link"
              aria-expanded={activeMega === 'collections'}
              onMouseEnter={() => openMega('collections')}
              onFocus={() => openMega('collections')}
              onClick={() => {
                setActiveMega(null);
                nav.onNavigateCollections();
              }}
              className={`relative py-0.5 transition-colors hover:text-[#F3F4F6] ${
                isNavActive('collections') || isNavActive('discover') ? 'text-[#F3F4F6]' : ''
              }`}
            >
              <span>Collections</span>
              {(isNavActive('collections') || isNavActive('discover')) && (
                <span
                  aria-hidden="true"
                  className="absolute inset-x-0 -bottom-0.5 h-[1px] bg-[#F3F4F6]"
                />
              )}
            </button>

            <button
              type="button"
              data-testid="nav-studio-link"
              onMouseEnter={() => setActiveMega(null)}
              onClick={() => {
                setActiveMega(null);
                nav.onNavigateStudio();
              }}
              className={`relative hidden py-0.5 transition-colors hover:text-[#F3F4F6] lg:inline-block ${
                isNavActive('studio') ? 'text-[#F3F4F6]' : ''
              }`}
            >
              <span>Studio</span>
              {isNavActive('studio') && (
                <span
                  aria-hidden="true"
                  className="absolute inset-x-0 -bottom-0.5 h-[1px] bg-[#F3F4F6]"
                />
              )}
            </button>

            <button
              type="button"
              data-testid="nav-engineering-link"
              aria-expanded={activeMega === 'engineering'}
              onMouseEnter={() => openMega('engineering')}
              onFocus={() => openMega('engineering')}
              onClick={() => {
                setActiveMega(null);
                nav.onNavigateEngineering();
              }}
              className={`relative hidden py-0.5 transition-colors hover:text-[#F3F4F6] lg:inline-block ${
                isNavActive('engineering') ? 'text-[#F3F4F6]' : ''
              }`}
            >
              <span>Engineering</span>
              {isNavActive('engineering') && (
                <span
                  aria-hidden="true"
                  className="absolute inset-x-0 -bottom-0.5 h-[1px] bg-[#F3F4F6]"
                />
              )}
            </button>

            <button
              type="button"
              data-testid="nav-our-world-link"
              aria-expanded={activeMega === 'our-world'}
              onMouseEnter={() => openMega('our-world')}
              onFocus={() => openMega('our-world')}
              onClick={() => {
                setActiveMega(null);
                nav.onNavigateOurWorld();
              }}
              className={`relative hidden py-0.5 transition-colors hover:text-[#F3F4F6] lg:inline-block ${
                isNavActive('our-world') ? 'text-[#F3F4F6]' : ''
              }`}
            >
              <span>Our World</span>
              {isNavActive('our-world') && (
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
                      soundEnabled ? 'h-3 text-[#26C6DA]' : 'h-1.5 opacity-40'
                    }`}
                  />
                  <span
                    className={`w-[1.5px] bg-current transition-all duration-300 ${
                      soundEnabled ? 'h-2 text-[#F3F4F6]' : 'h-1 opacity-40'
                    }`}
                  />
                </span>
                <span className="hidden xl:inline">{soundEnabled ? 'Sound' : 'Sound'}</span>
              </button>
            )}

            <button
              type="button"
              data-testid="nav-search-btn"
              onClick={() => {
                setActiveMega(null);
                onOpenSearch();
              }}
              aria-label="Search ALPHA"
              className="inline-flex items-center gap-1.5 transition-colors hover:text-[#F3F4F6]"
            >
              <Search className="h-3.5 w-3.5" />
              <span className="hidden xl:inline">Search</span>
            </button>

            <button
              type="button"
              data-testid="nav-cart-btn"
              onClick={() => {
                setActiveMega(null);
                onOpenBag();
              }}
              aria-label={`Cart (${bagCount} items)`}
              className="inline-flex items-center gap-1.5 text-[#F3F4F6] transition-opacity hover:opacity-80"
            >
              <ShoppingBag className="h-3.5 w-3.5" />
              <span className="tabular-nums">{bagCount}</span>
            </button>

            <button
              type="button"
              data-testid="menu-toggle"
              onClick={() => {
                setActiveMega(null);
                setMenuOpen(true);
              }}
              className="border-b border-[#F3F4F6]/28 pb-0.5 text-[#F3F4F6] transition-colors hover:border-[#F3F4F6]"
            >
              Menu
            </button>
          </nav>
        </div>

        {/* ===================================================================
            DESKTOP STRUCTURED MEGA-NAVIGATION (COLLECTIONS / ENGINEERING / OUR WORLD)
            =================================================================== */}
        <AnimatePresence>
          {activeMega && (
            <motion.div
              data-testid={`mega-nav-${activeMega}`}
              initial={{ opacity: 0, y: -6 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -6 }}
              transition={{ duration: 0.2, ease: ALPHA_MOTION_CURVES.editorial }}
              onMouseEnter={() => openMega(activeMega)}
              onMouseLeave={scheduleMegaClose}
              className="hidden border-t border-[#F3F4F6]/10 bg-[#08090C]/98 backdrop-blur-xl lg:block"
            >
              <div className="mx-auto max-w-[1620px] px-12 py-8">
                {activeMega === 'collections' && (
                  <div className="grid grid-cols-12 gap-10">
                    <div className="col-span-4 space-y-2 border-r border-[#F3F4F6]/10 pr-8">
                      <p className="alpha-index-label text-[#F3F4F6]/44">Product Families</p>
                      <div className="mt-3 space-y-1">
                        {PRODUCT_FAMILIES.map((fam) => (
                          <button
                            key={fam.id}
                            type="button"
                            onClick={() => {
                              setActiveMega(null);
                              nav.onNavigateDiscover(fam.id);
                            }}
                            className="flex w-full items-baseline justify-between py-2 text-left transition-colors hover:text-[#F3F4F6]"
                          >
                            <span className="text-[15px] font-medium text-[#F3F4F6]/88 hover:text-[#F3F4F6]">
                              {fam.label}
                            </span>
                            <span className="font-mono-tech text-[10.5px] text-[#F3F4F6]/44">
                              0{fam.productIds.length}
                            </span>
                          </button>
                        ))}
                      </div>
                      <div className="flex flex-wrap gap-2.5 pt-4">
                        <button
                          type="button"
                          onClick={() => {
                            setActiveMega(null);
                            nav.onNavigateCollections();
                          }}
                          className="alpha-btn-monolith px-4 py-2 text-[12px]"
                        >
                          <span>3D Spatial Gallery</span>
                          <ArrowUpRight className="h-3.5 w-3.5" />
                        </button>
                        <button
                          type="button"
                          data-testid="nav-discover-link"
                          onClick={() => {
                            setActiveMega(null);
                            nav.onNavigateDiscover();
                          }}
                          className="alpha-btn-hairline px-4 py-2 text-[12px]"
                        >
                          <span>Catalogue &amp; Compare</span>
                        </button>
                      </div>
                    </div>

                    <div className="col-span-4">
                      <p className="alpha-index-label text-[#F3F4F6]/44">All Eight Instruments</p>
                      <ul className="mt-3 grid grid-cols-1 gap-1.5">
                        {CATALOG_PRODUCTS.map((p) => (
                          <li key={p.id}>
                            <button
                              type="button"
                              onMouseEnter={() => setPreviewProductId(p.id)}
                              onClick={() => {
                                setActiveMega(null);
                                nav.onNavigateProduct(p.id);
                              }}
                              className="flex w-full items-baseline justify-between py-1 text-left text-[13.5px] text-[#F3F4F6]/72 transition-colors hover:text-[#F3F4F6]"
                            >
                              <span>{p.name}</span>
                              <span className="font-mono-tech text-[11px] tabular-nums text-[#F3F4F6]/44">
                                {formatUsd(p.price)}
                              </span>
                            </button>
                          </li>
                        ))}
                      </ul>
                    </div>

                    <div className="col-span-4 flex flex-col justify-between border-l border-[#F3F4F6]/10 pl-8">
                      <div className="aspect-[16/10] w-full overflow-hidden border border-[#F3F4F6]/10 bg-[#0E1015]">
                        <img
                          src={previewProduct.studioPortraits.primary}
                          alt={previewProduct.name}
                          className="h-full w-full object-contain p-3"
                        />
                      </div>
                      <div className="mt-3 flex items-end justify-between gap-3">
                        <div>
                          <p className="text-[15px] font-semibold text-[#F3F4F6]">
                            {previewProduct.name}
                          </p>
                          <p className="text-[12.5px] text-[#F3F4F6]/52">
                            {previewProduct.shortDiscoveryLine}
                          </p>
                        </div>
                        <button
                          type="button"
                          onClick={() => {
                            setActiveMega(null);
                            nav.onNavigateStudio(previewProduct.id);
                          }}
                          className="alpha-btn-hairline shrink-0 px-3 py-1.5 font-mono-tech text-[10.5px] uppercase tracking-[0.12em]"
                        >
                          Configure
                        </button>
                      </div>
                    </div>
                  </div>
                )}

                {activeMega === 'engineering' && (
                  <div className="grid grid-cols-4 gap-6">
                    {ENGINEERING_TOPICS.map((topic) => (
                      <button
                        key={topic.id}
                        type="button"
                        onClick={() => {
                          setActiveMega(null);
                          nav.onNavigateEngineering(topic.slug);
                        }}
                        className="group border border-[#F3F4F6]/10 bg-[#0E1015]/70 p-5 text-left transition-colors hover:border-[#F3F4F6]/34"
                      >
                        <span className="font-mono-tech text-[10.5px] tracking-[0.18em] text-[#26C6DA]">
                          {topic.index}
                        </span>
                        <p className="mt-2 text-[16px] font-semibold text-[#F3F4F6]">
                          {topic.title}
                        </p>
                        <p className="mt-1.5 text-[13px] leading-[1.55] text-[#F3F4F6]/54">
                          {topic.summary}
                        </p>
                      </button>
                    ))}
                  </div>
                )}

                {activeMega === 'our-world' && (
                  <div className="grid grid-cols-4 gap-6">
                    {OUR_WORLD_CHAPTERS.map((ch) => (
                      <button
                        key={ch.id}
                        type="button"
                        onClick={() => {
                          setActiveMega(null);
                          nav.onNavigateOurWorld(ch.slug);
                        }}
                        className="group border border-[#F3F4F6]/10 bg-[#0E1015]/70 p-5 text-left transition-colors hover:border-[#F3F4F6]/34"
                      >
                        <span className="font-mono-tech text-[10.5px] tracking-[0.18em] text-[#F3F4F6]/44">
                          {ch.index}
                        </span>
                        <p className="font-editorial mt-2 text-[24px] leading-tight text-[#F3F4F6]">
                          {ch.title}
                        </p>
                        <p className="mt-1.5 text-[13px] leading-[1.55] text-[#F3F4F6]/54">
                          {ch.summary}
                        </p>
                      </button>
                    ))}
                  </div>
                )}
              </div>
            </motion.div>
          )}
        </AnimatePresence>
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

      {/* =====================================================================
          FULL-SCREEN CURATORIAL INDEX & DEDICATED TOUCH MOBILE NAVIGATION
          ===================================================================== */}
      <AnimatePresence>
        {menuOpen && (
          <motion.div
            data-testid="navigation-drawer"
            role="dialog"
            aria-modal="true"
            aria-label="ALPHA Navigation"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.28, ease: ALPHA_MOTION_CURVES.editorial }}
            className="fixed inset-0 z-50 flex flex-col overflow-y-auto bg-[#08090C]/98 text-[#F3F4F6] backdrop-blur-xl"
          >
            {/* Top Bar */}
            <div className="mx-auto flex w-full max-w-[1620px] items-center justify-between border-b border-[#F3F4F6]/10 px-6 py-5 md:px-12 md:py-6">
              <span className="font-mono-tech text-[11px] uppercase tracking-[0.22em] text-[#F3F4F6]/52">
                ALPHA · FLAGSHIP INDEX
              </span>

              <div className="flex items-center gap-4">
                <button
                  type="button"
                  onClick={() => {
                    setMenuOpen(false);
                    onOpenSearch();
                  }}
                  className="inline-flex items-center gap-1.5 font-mono-tech text-[11px] uppercase tracking-[0.16em] text-[#F3F4F6]/70 hover:text-[#F3F4F6]"
                >
                  <Search className="h-3.5 w-3.5" />
                  <span>Search</span>
                </button>
                <button
                  type="button"
                  onClick={() => setMenuOpen(false)}
                  aria-label="Close menu"
                  className="inline-flex items-center gap-2 font-mono-tech text-[11px] uppercase tracking-[0.18em] text-[#F3F4F6]/72 transition-colors hover:text-[#F3F4F6]"
                >
                  <span>Close</span>
                  <X className="h-4 w-4" />
                </button>
              </div>
            </div>

            {/* 2-Column Editorial Index (Touch-Friendly Stack on Mobile) */}
            <div className="mx-auto grid w-full max-w-[1620px] flex-1 grid-cols-1 gap-10 px-6 py-8 md:px-12 md:py-12 lg:grid-cols-12">
              <div className="flex flex-col justify-between gap-10 lg:col-span-7 lg:pr-10">
                <div>
                  <p className="alpha-index-label text-[#F3F4F6]/44">Destinations</p>
                  <div className="mt-3 divide-y divide-[#F3F4F6]/10 border-b border-[#F3F4F6]/10">
                    {[
                      {
                        label: 'Listening Space',
                        italic: '',
                        meta: '01',
                        act: () => nav.onNavigateHome(),
                      },
                      {
                        label: 'Circular ',
                        italic: 'Spatial Gallery',
                        meta: '3D ORBIT',
                        act: () => nav.onNavigateCollections(),
                      },
                      {
                        label: 'Product ',
                        italic: 'Discovery',
                        meta: '08 OBJECTS',
                        act: () => nav.onNavigateDiscover(),
                      },
                      {
                        label: 'ALPHA ',
                        italic: 'Studio',
                        meta: 'CONFIGURE',
                        act: () => nav.onNavigateStudio(),
                      },
                      {
                        label: 'Engineering',
                        italic: '',
                        meta: 'ACOUSTICS',
                        act: () => nav.onNavigateEngineering(),
                      },
                      {
                        label: 'Our ',
                        italic: 'World',
                        meta: 'JOURNAL',
                        act: () => nav.onNavigateOurWorld(),
                      },
                    ].map((row) => (
                      <button
                        key={row.label + row.italic}
                        type="button"
                        onClick={() => {
                          setMenuOpen(false);
                          row.act();
                        }}
                        className="group flex w-full items-baseline justify-between py-3.5 text-left transition-colors hover:text-[#FFFFFF]"
                      >
                        <span className="font-editorial text-[32px] leading-none text-[#F3F4F6] transition-transform duration-300 group-hover:translate-x-2 md:text-[44px]">
                          {row.label}
                          {row.italic && <span className="italic">{row.italic}</span>}
                        </span>
                        <span className="font-mono-tech text-[10.5px] uppercase tracking-[0.16em] text-[#F3F4F6]/44 group-hover:text-[#F3F4F6]">
                          {row.meta}
                        </span>
                      </button>
                    ))}
                  </div>

                  {/* Quick Commerce, Support & Eight Objects */}
                  <div className="mt-8 grid grid-cols-1 gap-8 sm:grid-cols-2">
                    <div>
                      <p className="alpha-index-label text-[#F3F4F6]/44">All Instruments</p>
                      <div className="mt-3 space-y-2">
                        {CATALOG_PRODUCTS.map((p) => (
                          <button
                            key={p.id}
                            type="button"
                            onMouseEnter={() => setPreviewProductId(p.id)}
                            onClick={() => {
                              setMenuOpen(false);
                              nav.onNavigateProduct(p.id);
                            }}
                            className="flex w-full items-baseline justify-between py-1 text-left text-[14.5px] text-[#F3F4F6]/76 transition-colors hover:text-[#F3F4F6]"
                          >
                            <span>{p.shortTitle}</span>
                            <span className="font-mono-tech text-[11px] tabular-nums text-[#F3F4F6]/44">
                              {formatUsd(p.price)}
                            </span>
                          </button>
                        ))}
                      </div>
                    </div>

                    <div>
                      <p className="alpha-index-label text-[#F3F4F6]/44">Commerce &amp; Support</p>
                      <div className="mt-3 space-y-2.5 text-[14.5px] text-[#F3F4F6]/76">
                        <button
                          type="button"
                          onClick={() => {
                            setMenuOpen(false);
                            nav.onNavigateCart();
                          }}
                          className="block w-full py-1 text-left transition-colors hover:text-[#F3F4F6]"
                        >
                          Cart ({bagCount})
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            setMenuOpen(false);
                            nav.onNavigateCheckout();
                          }}
                          className="block w-full py-1 text-left transition-colors hover:text-[#F3F4F6]"
                        >
                          Checkout
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            setMenuOpen(false);
                            nav.onNavigateOrders();
                          }}
                          className="block w-full py-1 text-left transition-colors hover:text-[#F3F4F6]"
                        >
                          Order History
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            setMenuOpen(false);
                            nav.onNavigateSupport();
                          }}
                          className="block w-full py-1 text-left transition-colors hover:text-[#F3F4F6]"
                        >
                          Support &amp; FAQ
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            setMenuOpen(false);
                            nav.onNavigatePrivacy();
                          }}
                          className="block w-full py-1 text-left text-[13px] text-[#F3F4F6]/50 transition-colors hover:text-[#F3F4F6]"
                        >
                          Privacy &amp; Terms
                        </button>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Experience Controls */}
                <div className="flex flex-wrap items-center gap-x-6 gap-y-2 border-t border-[#F3F4F6]/10 pt-5 font-mono-tech text-[11px] uppercase tracking-[0.14em] text-[#F3F4F6]/48">
                  <button
                    type="button"
                    onClick={() => {
                      setMenuOpen(false);
                      nav.onNavigateHome();
                      window.setTimeout(() => {
                        scrollToY(0, { immediate: true });
                        startIntroAndAssembly(false);
                      }, 80);
                    }}
                    className="transition-colors hover:text-[#F3F4F6]"
                  >
                    Replay Assembly
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setMenuOpen(false);
                      onToggleFallback2D();
                    }}
                    className="transition-colors hover:text-[#F3F4F6]"
                  >
                    {isFallback2D ? 'Restore 3D Mode' : '2D Light Mode'}
                  </button>
                </div>
              </div>

              {/* Right Column: Live Studio Preview */}
              <div className="hidden flex-col justify-between border-l border-[#F3F4F6]/10 pl-10 lg:col-span-5 lg:flex">
                <div className="flex items-center justify-between font-mono-tech text-[10.5px] uppercase tracking-[0.18em] text-[#F3F4F6]/44">
                  <span>{previewProduct.sku}</span>
                  <span>{previewProduct.categoryLabel}</span>
                </div>

                <div className="my-6 overflow-hidden border border-[#F3F4F6]/10 bg-[#0E1015]">
                  <img
                    src={previewProduct.studioPortraits.primary}
                    alt={previewProduct.name}
                    className="aspect-[4/3] w-full object-contain p-4 transition-all duration-500"
                  />
                </div>

                <div className="flex items-end justify-between gap-4 border-t border-[#F3F4F6]/10 pt-5">
                  <div>
                    <p className="text-[20px] font-semibold tracking-[-0.02em] text-[#F3F4F6]">
                      {previewProduct.name}
                    </p>
                    <p className="mt-1 text-[13.5px] text-[#F3F4F6]/54">
                      {previewProduct.shortDiscoveryLine}
                    </p>
                  </div>
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => {
                        setMenuOpen(false);
                        nav.onNavigateStudio(previewProduct.id);
                      }}
                      className="alpha-btn-hairline px-4 py-2.5 text-[12.5px]"
                    >
                      <span>Studio</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setMenuOpen(false);
                        nav.onNavigateProduct(previewProduct.id);
                      }}
                      className="alpha-btn-monolith shrink-0 px-5 py-2.5 text-[12.5px]"
                    >
                      <span>Inspect</span>
                      <ArrowUpRight className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </div>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
