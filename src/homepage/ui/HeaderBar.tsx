import { useEffect, useState } from 'react';
import { Volume2, VolumeX, ShoppingBag, Layers, RotateCcw } from 'lucide-react';
import { ROOM_PRODUCT_PLACEMENTS } from '../../catalog/products';
import { QualityTier } from '../../rendering/quality';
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
  qualityTier: QualityTier;
  onChangeQuality: (tier: QualityTier) => void;
}

export function HeaderBar({
  timeline,
  bagCount,
  onOpenBag,
  onOpenDestination,
  isFallback2D,
  onToggleFallback2D,
  qualityTier,
  onChangeQuality,
}: HeaderBarProps) {
  const [soundEnabled, setSoundEnabled] = useState(() => installationSound.isEnabled());
  const [showQualityMenu, setShowQualityMenu] = useState(false);

  useEffect(() => {
    return installationSound.subscribe(() => {
      setSoundEnabled(installationSound.isEnabled());
    });
  }, []);

  const isVisible = isFallback2D || timeline.openingFade < 0.85;

  return (
    <header
      className={`fixed top-0 left-0 right-0 z-40 transition-opacity duration-700 ${
        isVisible ? 'opacity-100' : 'opacity-0 pointer-events-none'
      }`}
    >
      <div className="mx-auto flex max-w-[1520px] items-center justify-between gap-4 px-5 py-4 md:px-9 md:py-4.5">
        {/* Brand Identity + Future Architectural Destinations */}
        <div className="flex shrink-0 items-center gap-6">
          <button
            type="button"
            onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
            className="group flex shrink-0 items-baseline gap-2.5 whitespace-nowrap text-left"
            aria-label="ALPHA Home"
          >
            <span className="font-display text-[17px] font-semibold tracking-[0.28em] text-[#f2ede4]">
              ALPHA
            </span>
            <span className="hidden font-telemetry text-[10px] tracking-[0.18em] text-[#9c9386] 2xl:inline">
              RESIDENCE 02
            </span>
          </button>

          <nav
            aria-label="Primary navigation"
            className="hidden items-center gap-5 border-l border-white/10 pl-6 lg:flex"
          >
            {(
              [
                ['collections', 'Collections'],
                ['studio', 'Studio'],
                ['engineering', 'Engineering'],
                ['story', 'Story'],
              ] as [FutureDestinationId, string][]
            ).map(([id, label]) => (
              <button
                key={id}
                type="button"
                onClick={() => onOpenDestination(id)}
                className="whitespace-nowrap text-[11px] font-medium tracking-[0.14em] uppercase text-[#b8afa2] transition-colors hover:text-[#f2ede4]"
              >
                {label}
              </button>
            ))}
          </nav>
        </div>

        {/* Center Compact Room Index (Desktop, single-line without wrapping) */}
        {!isFallback2D && timeline.phase === 'ready' && (
          <div
            aria-label="Listening room systems"
            className="hidden items-center gap-0.5 rounded-full border border-white/10 bg-[#151412]/82 px-1.5 py-1 backdrop-blur-md xl:flex"
          >
            {ROOM_PRODUCT_PLACEMENTS.map((stop) => {
              const active = timeline.activeStopIndex === stop.stopIndex;
              const shortLabel =
                stop.productId === 'alpha-monolith-01'
                  ? 'Monolith'
                  : stop.productId === 'alpha-arc-atmos'
                    ? 'Arc Bar'
                    : stop.productId === 'alpha-terra-sub'
                      ? 'Terra Sub'
                      : stop.productId === 'alpha-nomad-pro'
                        ? 'Nomad'
                        : 'Iso-Dock';
              return (
                <button
                  key={stop.productId}
                  type="button"
                  onClick={() => scrollToStop(stop.stopIndex)}
                  className={`whitespace-nowrap rounded-full px-2.5 py-1 text-[11px] tracking-[0.04em] transition-all ${
                    active
                      ? 'bg-[#f2ede4] font-medium text-[#11100f]'
                      : 'text-[#a9a093] hover:text-[#f2ede4]'
                  }`}
                >
                  <span className="font-telemetry mr-1 text-[10px] opacity-70">
                    0{stop.stopIndex + 1}
                  </span>
                  {shortLabel}
                </button>
              );
            })}
            <button
              type="button"
              onClick={() => scrollToClosing()}
              className={`whitespace-nowrap rounded-full px-2.5 py-1 text-[11px] tracking-[0.04em] transition-all ${
                timeline.isClosingSection
                  ? 'bg-[#f2ede4] font-medium text-[#11100f]'
                  : 'text-[#a9a093] hover:text-[#f2ede4]'
              }`}
            >
              Catalog
            </button>
          </div>
        )}

        {/* Right Controls: Sound, View/Quality, Residence Bag */}
        <div className="flex items-center gap-2.5">
          {!isFallback2D && (
            <button
              type="button"
              data-testid="sound-toggle"
              onClick={() => installationSound.toggle()}
              className={`flex items-center gap-2 rounded-full border px-3.5 py-1.5 text-[11px] tracking-[0.1em] uppercase transition-all backdrop-blur-md ${
                soundEnabled
                  ? 'border-[#e4c391]/50 bg-[#e4c391]/15 text-[#f2ede4]'
                  : 'border-white/12 bg-[#161513]/80 text-[#b4aba0] hover:border-white/25 hover:text-[#f2ede4]'
              }`}
              aria-pressed={soundEnabled}
              aria-label={soundEnabled ? 'Mute room sound' : 'Enable room sound'}
            >
              {soundEnabled ? (
                <Volume2 className="h-3.5 w-3.5 text-[#e4c391]" />
              ) : (
                <VolumeX className="h-3.5 w-3.5" />
              )}
              <span className="hidden sm:inline">{soundEnabled ? 'Sound On' : 'Muted'}</span>
            </button>
          )}

          {/* Render Quality & 2D Editorial Mode Popover */}
          <div className="relative">
            <button
              type="button"
              data-testid="view-settings-btn"
              onClick={() => setShowQualityMenu((v) => !v)}
              className="flex items-center gap-1.5 rounded-full border border-white/12 bg-[#161513]/80 px-3 py-1.5 text-[11px] tracking-[0.08em] uppercase text-[#b4aba0] backdrop-blur-md transition-colors hover:border-white/25 hover:text-[#f2ede4]"
              aria-label="Display and quality settings"
            >
              <Layers className="h-3.5 w-3.5" />
              <span className="hidden md:inline">{isFallback2D ? '2D Editorial' : qualityTier}</span>
            </button>

            {showQualityMenu && (
              <div className="alpha-folio-panel absolute right-0 mt-2 w-56 rounded-xl p-3 text-xs">
                <div className="mb-2 font-telemetry text-[10px] tracking-[0.16em] uppercase text-[#938b7f]">
                  Experience Mode
                </div>
                <button
                  type="button"
                  data-testid="toggle-2d-mode"
                  onClick={() => {
                    onToggleFallback2D();
                    setShowQualityMenu(false);
                  }}
                  className="mb-2 flex w-full items-center justify-between rounded-lg border border-white/10 px-3 py-2 text-left text-[#f2ede4] hover:bg-white/5"
                >
                  <span>{isFallback2D ? 'Switch to 3D Room' : 'Switch to 2D Editorial'}</span>
                </button>

                {!isFallback2D && (
                  <>
                    <div className="mt-2 mb-1.5 font-telemetry text-[10px] tracking-[0.16em] uppercase text-[#938b7f]">
                      3D Render Tier
                    </div>
                    <div className="grid grid-cols-3 gap-1">
                      {(['low', 'medium', 'high'] as QualityTier[]).map((t) => (
                        <button
                          key={t}
                          type="button"
                          onClick={() => {
                            onChangeQuality(t);
                            setShowQualityMenu(false);
                          }}
                          className={`rounded-md py-1.5 font-telemetry text-[10px] uppercase transition-colors ${
                            qualityTier === t
                              ? 'bg-[#f2ede4] text-[#11100f] font-medium'
                              : 'bg-white/5 text-[#b4aba0] hover:text-[#f2ede4]'
                          }`}
                        >
                          {t}
                        </button>
                      ))}
                    </div>

                    <button
                      type="button"
                      onClick={() => {
                        window.scrollTo({ top: 0, behavior: 'auto' });
                        startIntroAndAssembly(false);
                        setShowQualityMenu(false);
                      }}
                      className="mt-2.5 flex w-full items-center gap-2 rounded-lg border border-white/10 px-3 py-1.5 text-[11px] text-[#cfc7ba] hover:bg-white/5"
                    >
                      <RotateCcw className="h-3 w-3" />
                      Replay Room Installation
                    </button>
                  </>
                )}
              </div>
            )}
          </div>

          {/* Residence Bag Trigger */}
          <button
            type="button"
            data-testid="bag-button"
            onClick={onOpenBag}
            className="flex items-center gap-2 rounded-full border border-[#e4c391]/35 bg-[#1b1916]/90 px-4 py-1.5 text-[11px] font-medium tracking-[0.1em] uppercase text-[#f2ede4] backdrop-blur-md transition-all hover:border-[#e4c391] hover:bg-[#25211c]"
          >
            <ShoppingBag className="h-3.5 w-3.5 text-[#e4c391]" />
            <span>Bag</span>
            <span
              data-testid="bag-count"
              className="font-telemetry rounded-full bg-[#e4c391]/20 px-1.5 py-0.2 text-[10px] text-[#e4c391]"
            >
              {bagCount}
            </span>
          </button>
        </div>
      </div>
    </header>
  );
}
