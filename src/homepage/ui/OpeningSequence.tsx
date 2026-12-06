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
  // Stage C & Stage D run on a 100% unobstructed viewport — never leave opening text floating over assembly.
  if (
    timeline.phase === 'ready' ||
    timeline.phase === 'assembling' ||
    timeline.openingRetract >= 0.995
  ) {
    return null;
  }

  const retract = timeline.openingRetract;
  const textVisible = retract < 0.99;
  const veilOpacity = Math.max(0, (1 - retract) * 0.88);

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
            'linear-gradient(125deg, rgba(17, 24, 39, 0.96) 0%, rgba(28, 39, 64, 0.78) 50%, rgba(17, 24, 39, 0.97) 100%)',
        }}
      />

      <div className="relative z-10 flex items-center justify-between">
        <span className="font-mono-tech text-[11.5px] text-[#AEB8CA]">
          ALPHA · Spatial Audio Exhibition
        </span>
      </div>

      {/* Monumental Centered Campaign Phrase: HEAR THE UNSEEN. */}
      {textVisible && (
        <div className="relative z-10 mx-auto my-auto w-full max-w-[1620px] px-2 text-center">
          <div className="overflow-hidden py-6">
            <h1
              data-testid="campaign-headline"
              aria-label={CAMPAIGN_LINE}
              className="alpha-opening-title text-[#E9EDF5] will-change-transform"
              style={{
                transform: `translate3d(0, ${retract * -112}%, 0) scale(${1 + retract * 0.02})`,
                opacity: Math.max(0, 1 - retract * 1.12),
                textShadow: '0 24px 68px rgba(8, 12, 22, 0.75)',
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
                      filter: revealed ? 'blur(0px)' : 'blur(2.5px)',
                      color: isFresh ? '#26C6DA' : '#E9EDF5',
                    }}
                  >
                    {ch === ' ' ? '\u00A0' : ch}
                  </span>
                );
              })}
            </h1>
          </div>

          <div className="mt-3 overflow-hidden py-1">
            <p
              className="font-sans-brand text-[16px] font-medium tracking-[-0.01em] text-[#AEB8CA] transition-all duration-600 ease-out md:text-[18px]"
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

      <div className="relative z-10 flex items-center justify-between text-[14px] font-medium text-[#AEB8CA]">
        <div className="pointer-events-auto">
          {!installationSound.isEnabled() && (
            <button
              type="button"
              onClick={() => installationSound.setEnabled(true)}
              className="rounded-full border border-[#30394B] bg-[#182236]/80 px-4 py-1.5 text-[13px] text-[#DCE3F0] transition-colors hover:border-[#26C6DA] hover:text-[#26C6DA]"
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
            className="rounded-full border border-[#30394B] bg-[#182236]/80 px-4 py-1.5 text-[13px] text-[#DCE3F0] transition-colors hover:border-[#26C6DA] hover:text-[#E9EDF5]"
          >
            Skip intro
          </button>
        </div>
      </div>
    </div>
  );
}
