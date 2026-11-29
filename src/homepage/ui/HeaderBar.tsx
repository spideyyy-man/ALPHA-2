import { useEffect, useState } from 'react';
import { X } from 'lucide-react';
import { ROOM_PRODUCT_PLACEMENTS, PRODUCT_MAP } from '../../catalog/products';
import { installationSound } from '../../audio/installationSound';
import {
  scrollToClosing,
  scrollToStop,
  startIntroAndAssembly,
  TimelineSnapshot,
} from '../timeline/assemblyController';

export type FutureDestinationId = 'collections' | 'studio' | 'engineering' | 'story';

interface HeaderBarProps {
  timeline: TimelineSnapshot;
  bagCount: number;
  onOpenBag: () => void;
  onOpenDestination: (dest: FutureDestinationId) => void;
  isFallback2D: boolean;
  onToggleFallback2D: () => void;
}

export function HeaderBar({
  timeline,
  bagCount,
  onOpenBag,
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

  // Stage 00 & Stage 01 show NO navigation bar; header enters quietly once the room forms
  const isVisible =
    isFallback2D ||
    timeline.phase === 'ready' ||
    (timeline.phase === 'assembling' && timeline.assemblyProgress > 0.72);

  return (
    <>
      <header
        className={`fixed top-0 left-0 right-0 z-40 transition-opacity duration-700 ${
          isVisible ? 'opacity-100' : 'pointer-events-none opacity-0'
        }`}
      >
        <div className="mx-auto flex max-w-[1560px] items-center justify-between px-6 py-6 md:px-12 md:py-7">
          {/* Minimal ALPHA Brand Identity */}
          <button
            type="button"
            onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
            className="font-sans-brand text-[15px] font-medium tracking-[0.26em] text-[#F0EEE8] transition-opacity hover:opacity-75"
            aria-label="ALPHA Home"
          >
            ALPHA
          </button>

          {/* Discreet Supporting Controls (No pills, no outlines, no quality numbers) */}
          <div className="flex items-center gap-7 text-[13px] font-normal text-[#D9D7D0]">
            {!isFallback2D && (
              <button
                type="button"
                data-testid="sound-toggle"
                onClick={() => installationSound.toggle()}
                aria-pressed={soundEnabled}
                aria-label={soundEnabled ? 'Mute sound' : 'Enable sound'}
                className="flex items-center gap-2 transition-colors hover:text-[#F0EEE8]"
              >
                <span className="flex items-end gap-[2px] h-3" aria-hidden="true">
                  <span
                    className={`w-[1.5px] bg-current transition-all duration-300 ${
                      soundEnabled ? 'h-2.5 text-[#84999B]' : 'h-1 opacity-45'
                    }`}
                  />
                  <span
                    className={`w-[1.5px] bg-current transition-all duration-300 ${
                      soundEnabled ? 'h-3 text-[#84999B]' : 'h-1 opacity-45'
                    }`}
                  />
                  <span
                    className={`w-[1.5px] bg-current transition-all duration-300 ${
                      soundEnabled ? 'h-1.5 text-[#84999B]' : 'h-1 opacity-45'
                    }`}
                  />
                </span>
                <span>{soundEnabled ? 'Sound on' : 'Sound'}</span>
              </button>
            )}

            {bagCount > 0 && (
              <button
                type="button"
                data-testid="bag-button"
                onClick={onOpenBag}
                className="transition-colors hover:text-[#F0EEE8]"
              >
                Selection ({bagCount})
              </button>
            )}

            <button
              type="button"
              data-testid="menu-toggle"
              onClick={() => setMenuOpen(true)}
              className="transition-colors hover:text-[#F0EEE8]"
            >
              Menu
            </button>
          </div>
        </div>
      </header>

      {/* Whisper-minimal 1px scroll orientation line on far right edge */}
      {!isFallback2D && timeline.phase === 'ready' && (
        <div
          aria-hidden="true"
          className="pointer-events-none fixed right-5 top-1/2 z-30 hidden h-28 w-px -translate-y-1/2 bg-[#F0EEE8]/10 md:block"
        >
          <div
            className="w-full bg-[#84999B] transition-all duration-150"
            style={{ height: `${Math.max(6, Math.round(timeline.scrollProgress * 100))}%` }}
          />
        </div>
      )}

      {/* Discreet Architectural Navigation Sheet */}
      {menuOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="ALPHA Navigation"
          className="fixed inset-0 z-50 flex justify-end"
        >
          <div
            onClick={() => setMenuOpen(false)}
            className="absolute inset-0 bg-[#111619]/70 backdrop-blur-xs"
          />

          <div className="alpha-editorial-surface relative z-10 flex h-full w-full max-w-sm flex-col justify-between border-l border-[#F0EEE8]/10 p-8 md:p-11">
            <div>
              <div className="flex items-center justify-between">
                <span className="text-[13px] tracking-[0.22em] text-[#77736B]">ALPHA</span>
                <button
                  type="button"
                  onClick={() => setMenuOpen(false)}
                  aria-label="Close menu"
                  className="p-1 text-[#D9D7D0] hover:text-[#F0EEE8]"
                >
                  <X className="h-4 w-4 stroke-[1.5]" />
                </button>
              </div>

              <div className="mt-10">
                <p className="text-[12px] text-[#77736B]">In the listening room</p>
                <ul className="mt-4 space-y-2.5">
                  {ROOM_PRODUCT_PLACEMENTS.map((stop) => {
                    const prod = PRODUCT_MAP[stop.productId];
                    return (
                      <li key={stop.productId}>
                        <button
                          type="button"
                          onClick={() => {
                            setMenuOpen(false);
                            scrollToStop(stop.stopIndex);
                          }}
                          className="font-editorial text-[26px] leading-tight text-[#D9D7D0] transition-colors hover:text-[#F0EEE8]"
                        >
                          {prod.shortTitle}
                        </button>
                      </li>
                    );
                  })}
                </ul>
              </div>

              <div className="mt-10 border-t border-[#F0EEE8]/10 pt-7">
                <p className="text-[12px] text-[#77736B]">Destinations</p>
                <ul className="mt-3 space-y-2 text-[15px] text-[#D9D7D0]">
                  {(
                    [
                      ['collections', 'Collections'],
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
                        className="transition-colors hover:text-[#F0EEE8]"
                      >
                        {label}
                      </button>
                    </li>
                  ))}
                </ul>
              </div>
            </div>

            <div className="flex items-center justify-between border-t border-[#F0EEE8]/10 pt-5 text-[13px] text-[#77736B]">
              <button
                type="button"
                onClick={() => {
                  setMenuOpen(false);
                  window.scrollTo({ top: 0, behavior: 'auto' });
                  startIntroAndAssembly(false);
                }}
                className="hover:text-[#F0EEE8]"
              >
                Replay room installation
              </button>

              <button
                type="button"
                data-testid="toggle-2d-mode"
                onClick={() => {
                  setMenuOpen(false);
                  onToggleFallback2D();
                }}
                className="hover:text-[#F0EEE8]"
              >
                {isFallback2D ? '3D Room' : 'Editorial view'}
              </button>

              <button
                type="button"
                onClick={() => {
                  setMenuOpen(false);
                  scrollToClosing();
                }}
                className="hover:text-[#F0EEE8]"
              >
                Finale
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
