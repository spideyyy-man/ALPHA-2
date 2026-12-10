import { useEffect, useState } from 'react';
import { X } from 'lucide-react';
import {
  CATALOG_PRODUCTS,
  PRODUCT_MAP,
  ROOM_PRODUCT_PLACEMENTS,
} from '../../catalog/products';
import { installationSound } from '../../audio/installationSound';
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

  useEffect(() => {
    return installationSound.subscribe(() => {
      setSoundEnabled(installationSound.isEnabled());
    });
  }, []);

  const isVisible =
    activePage !== 'home' ||
    isFallback2D ||
    timeline.phase === 'ready' ||
    (timeline.phase === 'assembling' && timeline.assemblyProgress > 0.84);

  const isSubpage = activePage !== 'home';

  return (
    <>
      <header
        className={`fixed top-0 right-0 left-0 z-40 transition-all duration-700 ${
          isVisible ? 'opacity-100' : 'pointer-events-none opacity-0'
        } ${
          activePage === 'product'
            ? 'border-b border-[#30394B] bg-[#111827]/90 backdrop-blur-md'
            : ''
        }`}
      >
        <div className="mx-auto flex max-w-[1620px] items-center justify-between px-5 py-4 md:px-12 md:py-5">
          <button
            type="button"
            onClick={() => {
              if (activePage === 'home') {
                window.scrollTo({ top: 0, behavior: 'smooth' });
              } else {
                onNavigateHome();
              }
            }}
            className="inline-flex items-center gap-2.5 rounded-full border border-[#E9EDF5]/12 bg-[#111827]/76 px-4 py-1.5 font-sans-brand text-[14.5px] font-semibold tracking-[0.22em] text-[#E9EDF5] backdrop-blur-md transition-colors hover:border-[#26C6DA]"
            aria-label="ALPHA Home"
          >
            <span className="h-2 w-2 rounded-full bg-[#4263FF]" aria-hidden="true" />
            <span>ALPHA</span>
          </button>

          <div className="flex items-center gap-3 rounded-full border border-[#E9EDF5]/12 bg-[#111827]/76 px-4 py-1.5 text-[13.5px] font-medium text-[#DCE3F0] backdrop-blur-md md:gap-6 md:px-5 md:text-[14px]">
            {isSubpage && (
              <button
                type="button"
                data-testid="nav-listening-room-link"
                onClick={() => onNavigateHome()}
                className="hidden transition-colors hover:text-[#26C6DA] sm:inline-block"
              >
                Listening Space
              </button>
            )}

            <button
              type="button"
              data-testid="nav-collections-link"
              onClick={() => onNavigateCollections()}
              className={`transition-colors hover:text-[#26C6DA] ${
                activePage === 'collections' ? 'font-semibold text-[#26C6DA]' : ''
              }`}
            >
              Collections
            </button>

            {activePage === 'home' && !isFallback2D && (
              <button
                type="button"
                data-testid="sound-toggle"
                onClick={() => installationSound.toggle()}
                aria-pressed={soundEnabled}
                aria-label={soundEnabled ? 'Mute sound' : 'Enable sound'}
                className="flex items-center gap-2 transition-colors hover:text-[#26C6DA]"
              >
                <span className="flex h-3 items-end gap-[2px]" aria-hidden="true">
                  <span
                    className={`w-[1.5px] bg-current transition-all duration-300 ${
                      soundEnabled ? 'h-2.5 text-[#26C6DA]' : 'h-1 opacity-45'
                    }`}
                  />
                  <span
                    className={`w-[1.5px] bg-current transition-all duration-300 ${
                      soundEnabled ? 'h-3 text-[#26C6DA]' : 'h-1 opacity-45'
                    }`}
                  />
                  <span
                    className={`w-[1.5px] bg-current transition-all duration-300 ${
                      soundEnabled ? 'h-1.5 text-[#26C6DA]' : 'h-1 opacity-45'
                    }`}
                  />
                </span>
                <span className="hidden sm:inline">{soundEnabled ? 'Sound on' : 'Sound'}</span>
              </button>
            )}

            {bagCount > 0 && (
              <button
                type="button"
                data-testid="bag-button"
                onClick={onOpenBag}
                className="inline-flex items-center gap-2 transition-colors hover:text-[#26C6DA]"
              >
                <span className="h-2 w-2 rounded-full bg-[#C9EF69]" aria-hidden="true" />
                <span>Selection ({bagCount})</span>
              </button>
            )}

            <button
              type="button"
              data-testid="menu-toggle"
              onClick={() => setMenuOpen(true)}
              className="transition-colors hover:text-[#26C6DA]"
            >
              Menu
            </button>
          </div>
        </div>
      </header>

      {/* Interactive Spatial Chapter Rail on Far Right Edge (Homepage 3D Journey) */}
      {activePage === 'home' && !isFallback2D && timeline.phase === 'ready' && (
        <nav
          aria-label="Listening Space Chapters"
          className="pointer-events-auto fixed top-1/2 right-3 z-30 hidden -translate-y-1/2 flex-col items-end gap-2 md:flex"
        >
          <button
            type="button"
            title="Listening Space Overview"
            onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
            className="group flex items-center gap-2 py-0.5"
          >
            <span className="pointer-events-none rounded bg-[#111827]/90 px-2 py-0.5 font-mono-tech text-[10px] text-[#DCE3F0] opacity-0 transition-opacity group-hover:opacity-100">
              Space
            </span>
            <span
              className={`block rounded-full transition-all ${
                timeline.activeStopIndex < 0 && !timeline.isClosingSection
                  ? 'h-4 w-1.5 bg-[#26C6DA]'
                  : 'h-1.5 w-1.5 bg-[#AEB8CA]/45 group-hover:bg-[#E9EDF5]'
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
                className="group flex items-center gap-2 py-0.5"
              >
                <span className="pointer-events-none rounded bg-[#111827]/90 px-2 py-0.5 font-mono-tech text-[10px] whitespace-nowrap text-[#DCE3F0] opacity-0 transition-opacity group-hover:opacity-100">
                  0{stop.stopIndex + 1} · {prod.shortTitle}
                </span>
                <span
                  className={`block rounded-full transition-all ${
                    isCurr
                      ? 'h-5 w-1.5 bg-[#4263FF]'
                      : 'h-1.5 w-1.5 bg-[#AEB8CA]/45 group-hover:bg-[#E9EDF5]'
                  }`}
                />
              </button>
            );
          })}

          <button
            type="button"
            title="Finale & Spatial Orbit"
            onClick={() => scrollToClosing()}
            className="group flex items-center gap-2 py-0.5"
          >
            <span className="pointer-events-none rounded bg-[#111827]/90 px-2 py-0.5 font-mono-tech text-[10px] text-[#DCE3F0] opacity-0 transition-opacity group-hover:opacity-100">
              Orbit
            </span>
            <span
              className={`block rounded-full transition-all ${
                timeline.isClosingSection
                  ? 'h-4 w-1.5 bg-[#C9EF69]'
                  : 'h-1.5 w-1.5 bg-[#AEB8CA]/45 group-hover:bg-[#E9EDF5]'
              }`}
            />
          </button>
        </nav>
      )}

      {menuOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="ALPHA Navigation"
          className="fixed inset-0 z-50 flex justify-end"
        >
          <div
            onClick={() => setMenuOpen(false)}
            className="absolute inset-0 bg-[#0B101B]/80 backdrop-blur-sm"
          />

          <div className="relative z-10 flex h-full w-full max-w-md flex-col justify-between overflow-y-auto border-l border-[#30394B] bg-[#141D2E] p-8 text-[#E9EDF5] md:p-10">
            <div>
              <div className="flex items-center justify-between">
                <span className="font-mono-tech text-[12px] tracking-[0.22em] text-[#26C6DA]">
                  ALPHA · NAVIGATION
                </span>
                <button
                  type="button"
                  onClick={() => setMenuOpen(false)}
                  aria-label="Close menu"
                  className="flex h-8 w-8 items-center justify-center rounded-full border border-[#30394B] text-[#AEB8CA] hover:border-[#26C6DA] hover:text-[#E9EDF5]"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>

              <div className="mt-8 space-y-2.5">
                <button
                  type="button"
                  onClick={() => {
                    setMenuOpen(false);
                    onNavigateHome();
                  }}
                  className="block text-left text-[28px] font-semibold tracking-[-0.025em] text-[#E9EDF5] transition-colors hover:text-[#26C6DA]"
                >
                  Architectural Listening Space
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setMenuOpen(false);
                    onNavigateCollections();
                  }}
                  className="block text-left text-[28px] font-semibold tracking-[-0.025em] text-[#E9EDF5] transition-colors hover:text-[#26C6DA]"
                >
                  Circular Spatial Gallery (8)
                </button>
              </div>

              <div className="mt-8 border-t border-[#30394B] pt-6">
                <p className="font-mono-tech text-[11.5px] text-[#AEB8CA]">
                  Installed in Listening Space
                </p>
                <ul className="mt-3 space-y-2 text-[15px] font-medium">
                  {ROOM_PRODUCT_PLACEMENTS.map((stop) => {
                    const prod = PRODUCT_MAP[stop.productId];
                    return (
                      <li key={stop.productId}>
                        <button
                          type="button"
                          onClick={() => {
                            setMenuOpen(false);
                            if (activePage === 'home') {
                              scrollToStop(stop.stopIndex);
                            } else {
                              onNavigateHome(stop.stopIndex);
                            }
                          }}
                          className="text-[#DCE3F0] transition-colors hover:text-[#26C6DA]"
                        >
                          {prod.name}
                        </button>
                      </li>
                    );
                  })}
                </ul>
              </div>

              <div className="mt-8 border-t border-[#30394B] pt-6">
                <p className="font-mono-tech text-[11.5px] text-[#AEB8CA]">
                  All Engineered Instruments
                </p>
                <ul className="mt-3 grid grid-cols-2 gap-x-4 gap-y-2.5 text-[14.5px] font-medium text-[#DCE3F0]">
                  {CATALOG_PRODUCTS.map((prod) => (
                    <li key={prod.id}>
                      <button
                        type="button"
                        onClick={() => {
                          setMenuOpen(false);
                          onNavigateProduct(prod.id);
                        }}
                        className="text-left transition-colors hover:text-[#26C6DA]"
                      >
                        {prod.shortTitle}
                      </button>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="mt-8 border-t border-[#30394B] pt-6">
                <ul className="flex flex-wrap gap-x-5 gap-y-2 text-[14px] text-[#AEB8CA]">
                  {(
                    [
                      ['studio', 'Material Systems'],
                      ['engineering', 'Acoustic Architecture'],
                      ['story', 'Brand Identity'],
                    ] as [FutureDestinationId, string][]
                  ).map(([id, label]) => (
                    <li key={id}>
                      <button
                        type="button"
                        onClick={() => {
                          setMenuOpen(false);
                          onOpenDestination(id);
                        }}
                        className="transition-colors hover:text-[#E9EDF5]"
                      >
                        {label}
                      </button>
                    </li>
                  ))}
                </ul>
              </div>
            </div>

            {activePage === 'home' && (
              <div className="mt-8 flex items-center justify-between border-t border-[#30394B] pt-5 text-[13.5px] font-medium text-[#AEB8CA]">
                <button
                  type="button"
                  onClick={() => {
                    setMenuOpen(false);
                    window.scrollTo({ top: 0, behavior: 'auto' });
                    startIntroAndAssembly(false);
                  }}
                  className="hover:text-[#E9EDF5]"
                >
                  Replay assembly
                </button>

                <button
                  type="button"
                  data-testid="toggle-2d-mode"
                  onClick={() => {
                    setMenuOpen(false);
                    onToggleFallback2D();
                  }}
                  className="hover:text-[#E9EDF5]"
                >
                  {isFallback2D ? '3D Space' : '2D Exhibition'}
                </button>

                <button
                  type="button"
                  onClick={() => {
                    setMenuOpen(false);
                    scrollToClosing();
                  }}
                  className="hover:text-[#E9EDF5]"
                >
                  Finale
                </button>
              </div>
            )}
          </div>
        </div>
      )}
    </>
  );
}
