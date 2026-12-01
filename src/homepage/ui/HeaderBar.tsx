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

  // Hidden during Homepage intro, typography exit, and early assembly; always visible on Collections & Product pages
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
          isSubpage
            ? 'border-b border-[#F7F3EB]/[0.07] bg-[#0D0F11]/88 backdrop-blur-md'
            : ''
        }`}
      >
        <div className="mx-auto flex max-w-[1600px] items-center justify-between px-6 py-5 md:px-14 md:py-6">
          {/* Minimal ALPHA Identity */}
          <button
            type="button"
            onClick={() => {
              if (activePage === 'home') {
                window.scrollTo({ top: 0, behavior: 'smooth' });
              } else {
                onNavigateHome();
              }
            }}
            className="font-sans-brand text-[15px] font-medium tracking-[0.28em] text-[#F5F1E9] transition-opacity hover:opacity-75"
            aria-label="ALPHA Home"
          >
            ALPHA
          </button>

          {/* Discreet Supporting Controls & Coherent Cross-Phase Navigation */}
          <div className="flex items-center gap-6 text-[13.5px] font-normal text-[#DDD6CA] md:gap-8 md:text-[14px]">
            {isSubpage && (
              <button
                type="button"
                data-testid="nav-listening-room-link"
                onClick={() => onNavigateHome()}
                className="hidden transition-colors hover:text-[#F5F1E9] sm:inline-block"
              >
                Listening Room
              </button>
            )}

            <button
              type="button"
              data-testid="nav-collections-link"
              onClick={() => onNavigateCollections()}
              className={`transition-colors hover:text-[#F5F1E9] ${
                activePage === 'collections' ? 'font-medium text-[#F5F1E9]' : ''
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
                className="flex items-center gap-2 transition-colors hover:text-[#F5F1E9]"
              >
                <span className="flex h-3 items-end gap-[2px]" aria-hidden="true">
                  <span
                    className={`w-[1.5px] bg-current transition-all duration-300 ${
                      soundEnabled ? 'h-2.5 text-[#C7BCA9]' : 'h-1 opacity-45'
                    }`}
                  />
                  <span
                    className={`w-[1.5px] bg-current transition-all duration-300 ${
                      soundEnabled ? 'h-3 text-[#C7BCA9]' : 'h-1 opacity-45'
                    }`}
                  />
                  <span
                    className={`w-[1.5px] bg-current transition-all duration-300 ${
                      soundEnabled ? 'h-1.5 text-[#C7BCA9]' : 'h-1 opacity-45'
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
                className="transition-colors hover:text-[#F5F1E9]"
              >
                Selection ({bagCount})
              </button>
            )}

            <button
              type="button"
              data-testid="menu-toggle"
              onClick={() => setMenuOpen(true)}
              className="transition-colors hover:text-[#F5F1E9]"
            >
              Menu
            </button>
          </div>
        </div>
      </header>

      {/* Whisper-subtle 1px scroll progress line on far right edge (Homepage 3D journey only) */}
      {activePage === 'home' && !isFallback2D && timeline.phase === 'ready' && (
        <div
          aria-hidden="true"
          className="pointer-events-none fixed top-1/2 right-5 z-30 hidden h-28 w-px -translate-y-1/2 bg-[#F5F1E9]/10 md:block"
        >
          <div
            className="w-full bg-[#C7BCA9] transition-all duration-150"
            style={{ height: `${Math.max(6, Math.round(timeline.scrollProgress * 100))}%` }}
          />
        </div>
      )}

      {/* Discreet Architectural Navigation Drawer */}
      {menuOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="ALPHA Navigation"
          className="fixed inset-0 z-50 flex justify-end"
        >
          <div
            onClick={() => setMenuOpen(false)}
            className="absolute inset-0 bg-[#0D0F11]/75 backdrop-blur-xs"
          />

          <div className="alpha-editorial-plane relative z-10 flex h-full w-full max-w-md flex-col justify-between overflow-y-auto border-l border-[#C7BCA9]/16 p-8 md:p-11">
            <div>
              <div className="flex items-center justify-between">
                <span className="text-[13px] tracking-[0.24em] text-[#9E968B]">ALPHA</span>
                <button
                  type="button"
                  onClick={() => setMenuOpen(false)}
                  aria-label="Close menu"
                  className="p-1 text-[#DDD6CA] hover:text-[#F5F1E9]"
                >
                  <X className="h-4 w-4 stroke-[1.5]" />
                </button>
              </div>

              {/* Primary Experiences */}
              <div className="mt-9 space-y-2">
                <button
                  type="button"
                  onClick={() => {
                    setMenuOpen(false);
                    onNavigateHome();
                  }}
                  className="block font-editorial text-[32px] leading-tight text-[#F5F1E9] transition-colors hover:text-[#C7BCA9]"
                >
                  The Listening Room
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setMenuOpen(false);
                    onNavigateCollections();
                  }}
                  className="block font-editorial text-[32px] leading-tight text-[#F5F1E9] transition-colors hover:text-[#C7BCA9]"
                >
                  Collections (8)
                </button>
              </div>

              {/* In the Residence Chapters */}
              <div className="mt-8 border-t border-[#F5F1E9]/10 pt-6">
                <p className="text-[11.5px] tracking-[0.12em] uppercase text-[#9E968B]">
                  In the residence
                </p>
                <ul className="mt-3 space-y-2 text-[15px]">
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
                          className="text-[#DDD6CA] transition-colors hover:text-[#F5F1E9]"
                        >
                          {prod.shortTitle}
                        </button>
                      </li>
                    );
                  })}
                </ul>
              </div>

              {/* Complete 8-Product Catalogue Direct Destinations */}
              <div className="mt-8 border-t border-[#F5F1E9]/10 pt-6">
                <p className="text-[11.5px] tracking-[0.12em] uppercase text-[#9E968B]">
                  All Instruments
                </p>
                <ul className="mt-3 grid grid-cols-2 gap-x-4 gap-y-2 text-[14px] text-[#DDD6CA]">
                  {CATALOG_PRODUCTS.map((prod) => (
                    <li key={prod.id}>
                      <button
                        type="button"
                        onClick={() => {
                          setMenuOpen(false);
                          onNavigateProduct(prod.id);
                        }}
                        className="text-left transition-colors hover:text-[#F5F1E9]"
                      >
                        {prod.shortTitle}
                      </button>
                    </li>
                  ))}
                </ul>
              </div>

              {/* Editorial Studies */}
              <div className="mt-8 border-t border-[#F5F1E9]/10 pt-6">
                <ul className="flex flex-wrap gap-x-6 gap-y-2 text-[13.5px] text-[#9E968B]">
                  {(
                    [
                      ['studio', 'ALPHA Studio'],
                      ['engineering', 'Acoustic Engineering'],
                      ['story', 'Brand Story'],
                    ] as [FutureDestinationId, string][]
                  ).map(([id, label]) => (
                    <li key={id}>
                      <button
                        type="button"
                        onClick={() => {
                          setMenuOpen(false);
                          onOpenDestination(id);
                        }}
                        className="transition-colors hover:text-[#F5F1E9]"
                      >
                        {label}
                      </button>
                    </li>
                  ))}
                </ul>
              </div>
            </div>

            {activePage === 'home' && (
              <div className="mt-8 flex items-center justify-between border-t border-[#F5F1E9]/10 pt-5 text-[13px] text-[#9E968B]">
                <button
                  type="button"
                  onClick={() => {
                    setMenuOpen(false);
                    window.scrollTo({ top: 0, behavior: 'auto' });
                    startIntroAndAssembly(false);
                  }}
                  className="hover:text-[#F5F1E9]"
                >
                  Replay installation
                </button>

                <button
                  type="button"
                  data-testid="toggle-2d-mode"
                  onClick={() => {
                    setMenuOpen(false);
                    onToggleFallback2D();
                  }}
                  className="hover:text-[#F5F1E9]"
                >
                  {isFallback2D ? '3D Room' : 'Editorial view'}
                </button>

                <button
                  type="button"
                  onClick={() => {
                    setMenuOpen(false);
                    scrollToClosing();
                  }}
                  className="hover:text-[#F5F1E9]"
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
