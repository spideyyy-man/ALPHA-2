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
  // Stage C & Stage D must run on a 100% unobstructed viewport — never leave opening text floating over assembly!
  if (
    timeline.phase === 'ready' ||
    timeline.phase === 'assembling' ||
    timeline.openingRetract >= 0.995
  ) {
    return null;
  }

  const retract = timeline.openingRetract;
  const textVisible = retract < 0.99;
  // Stage A dark architectural environment with subtle environmental depth, parting cleanly during Stage B
  const veilOpacity = Math.max(0, (1 - retract) * 0.78);

  return (
    <div
      data-testid="opening-sequence"
      className="pointer-events-none fixed inset-0 z-30 flex flex-col justify-between px-7 py-8 md:px-14 md:py-11"
    >
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 transition-opacity duration-300"
        style={{
          opacity: veilOpacity,
          background:
            'linear-gradient(112deg, rgba(9, 10, 12, 0.62) 0%, rgba(14, 15, 17, 0.42) 44%, rgba(9, 10, 12, 0.84) 100%)',
        }}
      />
      <div
        aria-hidden="true"
        className="alpha-film-grain pointer-events-none absolute inset-0 mix-blend-overlay"
        style={{ opacity: veilOpacity * 0.05 }}
      />

      <div className="h-5" />

      {/* Monumental Centered Campaign Phrase: HEAR THE UNSEEN. */}
      {textVisible && (
        <div className="relative z-10 mx-auto my-auto w-full max-w-[1540px] px-2 text-center">
          <div className="overflow-hidden py-5">
            <h1
              data-testid="campaign-headline"
              aria-label={CAMPAIGN_LINE}
              className="alpha-opening-title text-[#F7F3EB] will-change-transform"
              style={{
                transform: `translate3d(0, ${retract * -110}%, 0) scale(${1 + retract * 0.02})`,
                opacity: Math.max(0, 1 - retract * 1.12),
                textShadow: '0 22px 64px rgba(0, 0, 0, 0.72)',
              }}
            >
              {CAMPAIGN_LINE.split('').map((ch, idx) => {
                const revealed = idx < timeline.typedCount;
                const isFresh = idx === timeline.typedCount - 1;
                return (
                  <span
                    key={idx}
                    aria-hidden="true"
                    className="inline-block transition-all duration-400 ease-out"
                    style={{
                      opacity: revealed ? 1 : 0,
                      transform: revealed
                        ? 'translate3d(0, 0%, 0)'
                        : 'translate3d(0, 42%, 0)',
                      filter: revealed ? 'blur(0px)' : 'blur(3px)',
                      color: isFresh ? '#FFFDF9' : '#F7F3EB',
                    }}
                  >
                    {ch === ' ' ? '\u00A0' : ch}
                  </span>
                );
              })}
            </h1>
          </div>

          <div className="mt-4 overflow-hidden py-1">
            <p
              className="font-sans-brand text-[14px] font-normal tracking-[0.14em] uppercase text-[#C7BCA9]/90 transition-all duration-600 ease-out md:text-[15px]"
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

      <div className="relative z-10 flex items-center justify-between text-[14px] font-normal text-[#A69C90]">
        <div className="pointer-events-auto">
          {!installationSound.isEnabled() && (
            <button
              type="button"
              onClick={() => installationSound.setEnabled(true)}
              className="transition-colors hover:text-[#F7F3EB]"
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
            className="transition-colors hover:text-[#F7F3EB]"
          >
            Skip intro
          </button>
        </div>
      </div>
    </div>
  );
}
