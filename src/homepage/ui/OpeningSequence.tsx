import { installationSound } from '../../audio/installationSound';
import {
  CAMPAIGN_LINE,
  SECONDARY_OPENING_LINE,
  skipIntroAndCompleteRoom,
  TimelineSnapshot,
} from '../timeline/assemblyController';

interface OpeningSequenceProps {
  timeline: TimelineSnapshot;
}

export function OpeningSequence({ timeline }: OpeningSequenceProps) {
  if (timeline.phase === 'ready') return null;

  const retract = timeline.openingRetract;
  // Once typographic retraction finishes (retract >= 0.98), the 3D room assembly runs 100% unobstructed!
  const textVisible = retract < 0.99;
  const veilOpacity = Math.max(0, (1 - retract) * 0.78);

  return (
    <div
      data-testid="opening-sequence"
      className="pointer-events-none fixed inset-0 z-30 flex flex-col justify-between px-7 py-7 md:px-14 md:py-10"
    >
      {/* Subtle deep-slate atmospheric depth that dissolves completely before room assembly peaks */}
      <div
        className="pointer-events-none absolute inset-0 transition-opacity duration-300"
        style={{
          opacity: veilOpacity,
          background:
            'radial-gradient(circle at 50% 48%, rgba(22, 29, 33, 0.62) 0%, rgba(17, 22, 25, 0.94) 76%)',
        }}
      />

      {/* Top spacer — Stage 00 & 01 intentionally show NO navbar */}
      <div className="h-4" />

      {/* STAGE 01: Exact Visual-Center Masked Character-by-Character Typography */}
      {textVisible && (
        <div className="relative z-10 mx-auto my-auto max-w-4xl text-center">
          <div className="overflow-hidden py-2">
            <h1
              data-testid="campaign-headline"
              aria-label={CAMPAIGN_LINE}
              className="font-editorial text-[clamp(3.1rem,7.2vw,6.2rem)] leading-[1.02] font-normal tracking-[-0.02em] text-[#F0EEE8] transition-transform duration-500 ease-out"
              style={{
                transform: `translateY(${retract * -115}%)`,
                opacity: 1 - retract * 0.85,
              }}
            >
              {CAMPAIGN_LINE.split('').map((ch, idx) => {
                const revealed = idx < timeline.typedCount;
                const isFresh = idx === timeline.typedCount - 1;
                return (
                  <span
                    key={idx}
                    aria-hidden="true"
                    className="inline-block transition-all duration-300 ease-out"
                    style={{
                      opacity: revealed ? 1 : 0,
                      transform: revealed ? 'translateY(0%)' : 'translateY(36%)',
                      color: isFresh ? '#D9D7D0' : '#F0EEE8',
                    }}
                  >
                    {ch === ' ' ? '\u00A0' : ch}
                  </span>
                );
              })}
            </h1>
          </div>

          {/* Secondary Masked Line: "A ROOM. A SOUND. A NEW PERSPECTIVE." */}
          <div className="mt-4 overflow-hidden py-1">
            <p
              className="font-sans-brand text-[12px] font-normal tracking-[0.22em] uppercase text-[#84999B] transition-all duration-600 ease-out md:text-[13px]"
              style={{
                opacity: timeline.showSecondaryLine ? Math.max(0, 1 - retract * 1.4) : 0,
                transform: timeline.showSecondaryLine
                  ? `translateY(${retract * -120}%)`
                  : 'translateY(100%)',
              }}
            >
              {SECONDARY_OPENING_LINE}
            </p>
          </div>
        </div>
      )}

      {/* Whisper-quiet bottom corners: Sound permission & Skip intro (no pill borders or HUD boxes) */}
      <div className="relative z-10 flex items-center justify-between text-[13px] text-[#77736B]">
        <div className="pointer-events-auto">
          {!installationSound.isEnabled() && (
            <button
              type="button"
              onClick={() => installationSound.setEnabled(true)}
              className="transition-colors hover:text-[#F0EEE8]"
            >
              Enable sound
            </button>
          )}
        </div>

        <div className="pointer-events-auto">
          <button
            type="button"
            data-testid="skip-intro-btn"
            onClick={() => skipIntroAndCompleteRoom()}
            className="transition-colors hover:text-[#F0EEE8]"
          >
            Skip intro
          </button>
        </div>
      </div>
    </div>
  );
}
