import { useEffect, useRef } from 'react';
import { installationSound } from '../../audio/installationSound';
import { ALPHA_EASE_NAMES, ensureGsapPlugins, gsap } from '../../motion/eases';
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
  const veilRef = useRef<HTMLDivElement>(null);
  const headlineRef = useRef<HTMLHeadingElement>(null);
  const sublineRef = useRef<HTMLParagraphElement>(null);
  const chromeRef = useRef<HTMLDivElement>(null);

  const isExiting = timeline.phase === 'opening-exit';

  // GPU-composited Stage B masked exit via GSAP (zero 60fps React state updates!)
  useEffect(() => {
    if (!isExiting) return;
    ensureGsapPlugins();

    const tl = gsap.timeline();
    if (headlineRef.current) {
      tl.to(
        headlineRef.current,
        {
          yPercent: -115,
          opacity: 0,
          duration: 0.62,
          ease: ALPHA_EASE_NAMES.curtain,
        },
        0
      );
    }
    if (sublineRef.current) {
      tl.to(
        sublineRef.current,
        {
          yPercent: -130,
          opacity: 0,
          duration: 0.48,
          ease: ALPHA_EASE_NAMES.curtain,
        },
        0.04
      );
    }
    if (chromeRef.current) {
      tl.to(chromeRef.current, { opacity: 0, duration: 0.36, ease: 'power2.out' }, 0.05);
    }
    if (veilRef.current) {
      tl.to(
        veilRef.current,
        {
          opacity: 0,
          duration: 0.72,
          ease: ALPHA_EASE_NAMES.curtain,
        },
        0.06
      );
    }

    return () => {
      tl.kill();
    };
  }, [isExiting]);

  // Stage C & Stage D run on a 100% unobstructed viewport
  if (
    timeline.phase === 'ready' ||
    timeline.phase === 'assembling' ||
    timeline.openingRetract >= 0.995
  ) {
    return null;
  }

  const pct = Math.min(
    100,
    Math.round((timeline.typedCount / Math.max(1, CAMPAIGN_LINE.length)) * 100)
  );

  return (
    <div
      data-testid="opening-sequence"
      className="pointer-events-none fixed inset-0 z-30 flex flex-col justify-between px-6 py-7 md:px-14 md:py-10"
    >
      {/* Pure obsidian-carbon architectural veil (strictly zero radial-gradient(circle)) */}
      <div
        ref={veilRef}
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-[#08090C]/94"
      />

      {/* Top 1px Asset Hydration Telemetry Hairline */}
      <div aria-hidden="true" className="pointer-events-none fixed inset-x-0 top-0 z-20 h-[1px] bg-[#F3F4F6]/10">
        <div
          className="h-full bg-[#F3F4F6]/65 transition-[width] duration-300 ease-out"
          style={{ width: `${Math.max(12, pct)}%` }}
        />
      </div>

      {/* Top Exhibition Datum */}
      <div className="relative z-10 flex items-center justify-between">
        <span className="alpha-index-label text-[#F3F4F6]/52">
          ALPHA · Spatial Audio Architecture
        </span>
        <span className="alpha-index-label hidden text-[#F3F4F6]/38 sm:inline">
          {String(pct).padStart(3, '0')}%
        </span>
      </div>

      {/* Monumental Centered Campaign Phrase: HEAR THE UNSEEN. (Instrument Serif + Italic emphasis) */}
      <div className="relative z-10 mx-auto my-auto w-full max-w-[1620px] px-2 text-center">
        <div className="overflow-hidden py-5 md:py-7">
          <h1
            ref={headlineRef}
            data-testid="campaign-headline"
            aria-label={CAMPAIGN_LINE}
            className="alpha-opening-title text-[#F3F4F6] will-change-transform"
          >
            {CAMPAIGN_LINE.split('').map((ch, idx) => {
              const revealed = idx < timeline.typedCount;
              const isItalicWord = idx >= 9; // "UNSEEN."
              return (
                <span
                  key={idx}
                  aria-hidden="true"
                  className={`inline-block transition-all duration-500 ease-[cubic-bezier(0.16,1,0.3,1)] ${
                    isItalicWord ? 'italic' : ''
                  }`}
                  style={{
                    opacity: revealed ? 1 : 0,
                    transform: revealed
                      ? 'translate3d(0, 0%, 0)'
                      : 'translate3d(0, 52%, 0)',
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
            ref={sublineRef}
            className="font-mono-tech text-[11px] uppercase tracking-[0.26em] text-[#F3F4F6]/52 transition-all duration-700 ease-[cubic-bezier(0.16,1,0.3,1)] md:text-[12px]"
            style={{
              opacity: timeline.showSecondaryLine ? 1 : 0,
              transform: timeline.showSecondaryLine
                ? 'translate3d(0, 0%, 0)'
                : 'translate3d(0, 110%, 0)',
            }}
          >
            {SECONDARY_OPENING_LINE}
          </p>
        </div>
      </div>

      {/* Bottom Frameless Hairline Controls */}
      <div ref={chromeRef} className="relative z-10 flex items-center justify-between">
        <div className="pointer-events-auto">
          {!installationSound.isEnabled() && (
            <button
              type="button"
              onClick={() => installationSound.setEnabled(true)}
              className="group inline-flex items-center gap-2 border-b border-[#F3F4F6]/25 pb-1 font-mono-tech text-[11px] uppercase tracking-[0.16em] text-[#F3F4F6]/68 transition-colors hover:border-[#F3F4F6] hover:text-[#F3F4F6]"
            >
              <span>Enable Sound</span>
            </button>
          )}
        </div>

        <div className="pointer-events-auto">
          <button
            type="button"
            data-testid="skip-intro-btn"
            onClick={() => skipIntroAndCompleteRoom()}
            className="group inline-flex items-center gap-2 border-b border-[#F3F4F6]/25 pb-1 font-mono-tech text-[11px] uppercase tracking-[0.16em] text-[#F3F4F6]/68 transition-colors hover:border-[#F3F4F6] hover:text-[#F3F4F6]"
          >
            <span>Skip Intro</span>
          </button>
        </div>
      </div>
    </div>
  );
}
