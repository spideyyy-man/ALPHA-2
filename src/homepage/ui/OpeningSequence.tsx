import { Volume2, ArrowRight } from 'lucide-react';
import { installationSound } from '../../audio/installationSound';
import {
  CAMPAIGN_LINE,
  skipIntroAndCompleteRoom,
  TimelineSnapshot,
} from '../timeline/assemblyController';

interface OpeningSequenceProps {
  timeline: TimelineSnapshot;
}

function getStageCaption(p: number): string {
  if (p < 0.02) return 'ARCHITECTURAL ACOUSTIC SYSTEMS';
  if (p < 0.32) return 'STAGE I · ARCHITECTURAL ENVELOPE & DUSK GLAZING';
  if (p < 0.58) return 'STAGE II · SMOKED WALNUT & BOUCLÉ INTERIOR';
  if (p < 0.86) return 'STAGE III · FIVE-SYSTEM ACOUSTIC INSTALLATION';
  return 'STAGE IV · 2700K ROOM CALIBRATION';
}

export function OpeningSequence({ timeline }: OpeningSequenceProps) {
  if (timeline.phase === 'ready') return null;

  const visibleText = CAMPAIGN_LINE.slice(0, timeline.typedCount);
  const untypedText = CAMPAIGN_LINE.slice(timeline.typedCount);
  const veilOpacity = timeline.openingFade;

  return (
    <div
      data-testid="opening-sequence"
      className="pointer-events-none fixed inset-0 z-30 flex flex-col justify-between px-6 py-8 md:px-14 md:py-11"
    >
      {/* Atmospheric architectural threshold veil that parts cleanly into the assembling 3D room */}
      <div
        className="pointer-events-none absolute inset-0 bg-[#11100f] transition-opacity duration-300"
        style={{
          opacity: veilOpacity * 0.94,
          background:
            'radial-gradient(circle at 46% 48%, rgba(36, 30, 24, 0.88) 0%, rgba(17, 16, 15, 0.98) 72%)',
        }}
      />

      {/* Top Campaign Masthead */}
      <div className="relative z-10 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <span className="font-display text-xs font-semibold tracking-[0.32em] uppercase text-[#f2ede4]/90">
            ALPHA
          </span>
          <span className="h-3 w-px bg-white/15" />
          <span className="font-telemetry text-[10px] tracking-[0.22em] uppercase text-[#9e9588]">
            THE LISTENING RESIDENCE
          </span>
        </div>

        <div className="pointer-events-auto flex items-center gap-2.5">
          {!installationSound.isEnabled() && (
            <button
              type="button"
              onClick={() => installationSound.setEnabled(true)}
              className="flex items-center gap-1.5 rounded-full border border-white/15 bg-white/[0.04] px-3.5 py-1.5 text-[11px] tracking-[0.12em] uppercase text-[#cfc7ba] backdrop-blur-md transition-colors hover:border-[#e4c391]/60 hover:text-[#f2ede4]"
            >
              <Volume2 className="h-3.5 w-3.5 text-[#e4c391]" />
              Enable Sound
            </button>
          )}

          <button
            type="button"
            data-testid="skip-intro-btn"
            onClick={() => skipIntroAndCompleteRoom()}
            className="flex items-center gap-1.5 rounded-full border border-white/20 bg-[#1b1916]/90 px-4 py-1.5 text-[11px] font-medium tracking-[0.14em] uppercase text-[#f2ede4] backdrop-blur-md transition-all hover:border-[#e4c391] hover:bg-[#27231e]"
          >
            Skip Intro
            <ArrowRight className="h-3.5 w-3.5" />
          </button>
        </div>
      </div>

      {/* Center Campaign Typography: "HEAR THE UNSEEN." */}
      <div
        className="relative z-10 mx-auto my-auto max-w-4xl text-center transition-all duration-500"
        style={{
          opacity: Math.max(0, veilOpacity * 1.15 - 0.12),
          transform: `translateY(${(1 - veilOpacity) * -14}px)`,
        }}
      >
        <p className="font-telemetry mb-5 text-[11px] tracking-[0.34em] uppercase text-[#b8925a]">
          ARCHITECTURAL SOUND OBJECTS
        </p>

        <h1
          data-testid="campaign-headline"
          aria-label={CAMPAIGN_LINE}
          className="font-editorial text-[clamp(2.8rem,7.2vw,6.4rem)] leading-[0.98] font-normal tracking-[-0.015em] text-[#f2ede4]"
        >
          <span>{visibleText}</span>
          {/* Reserve exact character layout width without any terminal cursor */}
          <span className="opacity-0 select-none" aria-hidden="true">
            {untypedText}
          </span>
        </h1>

        <div className="mx-auto mt-7 h-px w-28 overflow-hidden bg-white/12">
          <div
            className="h-full bg-[#e4c391] transition-all duration-150"
            style={{
              width: `${(timeline.typedCount / CAMPAIGN_LINE.length) * 100}%`,
            }}
          />
        </div>
      </div>

      {/* Bottom Parallel Assembly Telemetry Bar */}
      <div className="relative z-10 flex flex-col items-center justify-between gap-3 border-t border-white/10 pt-4 sm:flex-row">
        <span className="font-telemetry text-[10px] tracking-[0.22em] uppercase text-[#cfc7ba]">
          {getStageCaption(timeline.assemblyProgress)}
        </span>

        <div className="flex items-center gap-3">
          <div className="h-[2px] w-40 overflow-hidden rounded-full bg-white/12">
            <div
              className="h-full bg-[#e4c391] transition-all duration-150"
              style={{ width: `${Math.round(timeline.assemblyProgress * 100)}%` }}
            />
          </div>
          <span className="font-telemetry w-9 text-right text-[10px] text-[#9e9588]">
            {Math.round(timeline.assemblyProgress * 100)}%
          </span>
        </div>
      </div>
    </div>
  );
}
