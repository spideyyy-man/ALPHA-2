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
  const textVisible = retract < 0.99;
  // Dissolve atmospheric twilight veil completely before room assembly reaches 10%
  const veilOpacity = Math.max(0, (1 - retract * 1.18) * 0.88);

  return (
    <div
      data-testid="opening-sequence"
      className="pointer-events-none fixed inset-0 z-30 flex flex-col justify-between px-7 py-8 md:px-14 md:py-11"
    >
      {/*
       * Directional architectural twilight depth + fine filmic grain dither.
       * Zero concentric/radial circular color rings — light enters obliquely from West glazing.
       */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 transition-opacity duration-300"
        style={{
          opacity: veilOpacity,
          background:
            'linear-gradient(116deg, rgba(10, 12, 14, 0.72) 0%, rgba(16, 18, 20, 0.56) 38%, rgba(11, 13, 15, 0.92) 100%)',
        }}
      />
      <div
        aria-hidden="true"
        className="alpha-film-grain pointer-events-none absolute inset-0 mix-blend-overlay"
        style={{ opacity: veilOpacity * 0.045 }}
      />

      {/* Top balance spacer — no navbar during opening */}
      <div className="h-5" />

      {/* Monumental Centered Campaign Phrase: HEAR THE UNSEEN. */}
      {textVisible && (
        <div className="relative z-10 mx-auto my-auto w-full max-w-[1380px] px-2 text-center">
          <div className="overflow-hidden py-4">
            <h1
              data-testid="campaign-headline"
              aria-label={CAMPAIGN_LINE}
              className="alpha-opening-title text-[#F5F1E9] will-change-transform"
              style={{
                transform: `translate3d(0, ${retract * -112}%, 0) scale(${1 + retract * 0.025})`,
                opacity: Math.max(0, 1 - retract * 1.15),
                textShadow: '0 18px 54px rgba(0, 0, 0, 0.65)',
              }}
            >
              {CAMPAIGN_LINE.split('').map((ch, idx) => {
                const revealed = idx < timeline.typedCount;
                const isFresh = idx === timeline.typedCount - 1;
                return (
                  <span
                    key={idx}
                    aria-hidden="true"
                    className="inline-block transition-all duration-500 ease-out"
                    style={{
                      opacity: revealed ? 1 : 0,
                      transform: revealed
                        ? 'translate3d(0, 0%, 0)'
                        : 'translate3d(0, 46%, 0)',
                      filter: revealed ? 'blur(0px)' : 'blur(4px)',
                      color: isFresh ? '#FFFDF8' : '#F5F1E9',
                    }}
                  >
                    {ch === ' ' ? '\u00A0' : ch}
                  </span>
                );
              })}
            </h1>
          </div>

          {/* Restrained Secondary Line */}
          <div className="mt-5 overflow-hidden py-1">
            <p
              className="font-sans-brand text-[13px] font-medium tracking-[0.20em] uppercase text-[#C7BCA9]/85 transition-all duration-700 ease-out md:text-[14px]"
              style={{
                opacity: timeline.showSecondaryLine
                  ? Math.max(0, 1 - retract * 1.45)
                  : 0,
                transform: timeline.showSecondaryLine
                  ? `translate3d(0, ${retract * -120}%, 0)`
                  : 'translate3d(0, 105%, 0)',
              }}
            >
              {SECONDARY_OPENING_LINE}
            </p>
          </div>
        </div>
      )}

      {/* Discreet bottom actions: Sound & Skip */}
      <div className="relative z-10 flex items-center justify-between text-[13.5px] font-medium text-[#9E968B]">
        <div className="pointer-events-auto">
          {!installationSound.isEnabled() && (
            <button
              type="button"
              onClick={() => installationSound.setEnabled(true)}
              className="transition-colors hover:text-[#F5F1E9]"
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
            className="transition-colors hover:text-[#F5F1E9]"
          >
            Skip intro
          </button>
        </div>
      </div>
    </div>
  );
}
