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
  const veilOpacity = Math.max(0, (1 - retract) * 0.82);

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
            'linear-gradient(118deg, rgba(11, 15, 36, 0.88) 0%, rgba(22, 33, 82, 0.56) 46%, rgba(10, 14, 32, 0.94) 100%)',
        }}
      />
      <div
        aria-hidden="true"
        className="alpha-film-grain pointer-events-none absolute inset-0 mix-blend-overlay"
        style={{ opacity: veilOpacity * 0.04 }}
      />

      <div className="h-5" />

      {/* Monumental Centered Campaign Phrase: HEAR THE UNSEEN. */}
      {textVisible && (
        <div className="relative z-10 mx-auto my-auto w-full max-w-[1620px] px-2 text-center">
          <div className="overflow-hidden py-6">
            <h1
              data-testid="campaign-headline"
              aria-label={CAMPAIGN_LINE}
              className="alpha-opening-title text-[#E8ECF5] will-change-transform"
              style={{
                transform: `translate3d(0, ${retract * -112}%, 0) scale(${1 + retract * 0.025})`,
                opacity: Math.max(0, 1 - retract * 1.12),
                textShadow: '0 24px 72px rgba(7, 10, 26, 0.82)',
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
                        : 'translate3d(0, 44%, 0)',
                      filter: revealed ? 'blur(0px)' : 'blur(3px)',
                      color: isFresh ? '#50D9E8' : '#E8ECF5',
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
              className="font-sans-brand text-[14px] font-normal tracking-[0.18em] uppercase text-[#9AA9CE] transition-all duration-600 ease-out md:text-[15.5px]"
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

      <div className="relative z-10 flex items-center justify-between text-[14px] font-normal text-[#8E9DC4]">
        <div className="pointer-events-auto">
          {!installationSound.isEnabled() && (
            <button
              type="button"
              onClick={() => installationSound.setEnabled(true)}
              className="transition-colors hover:text-[#E8ECF5]"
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
            className="transition-colors hover:text-[#E8ECF5]"
          >
            Skip intro
          </button>
        </div>
      </div>
    </div>
  );
}
