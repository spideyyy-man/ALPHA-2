import { scrollToStop, TimelineSnapshot } from '../timeline/assemblyController';

interface ScrollInvitationOverlayProps {
  timeline: TimelineSnapshot;
}

export function ScrollInvitationOverlay({ timeline }: ScrollInvitationOverlayProps) {
  const show =
    timeline.phase === 'ready' &&
    timeline.scrollProgress < 0.045 &&
    timeline.activeStopIndex < 0;

  return (
    <div
      data-testid="scroll-invitation"
      className={`pointer-events-none fixed inset-x-0 bottom-0 z-20 flex h-28 flex-col items-center justify-end bg-gradient-to-t from-[#111619]/80 via-[#111619]/35 to-transparent pb-7 transition-opacity duration-700 ${
        show ? 'opacity-100' : 'opacity-0'
      }`}
    >
      <button
        type="button"
        onClick={() => scrollToStop(0)}
        className={`group flex flex-col items-center gap-2.5 text-[11px] font-normal tracking-[0.26em] uppercase text-[#F0EEE8]/90 transition-colors hover:text-[#F0EEE8] ${
          show ? 'pointer-events-auto' : 'pointer-events-none'
        }`}
      >
        <span>SCROLL TO EXPLORE</span>
        <span className="h-5 w-px bg-gradient-to-b from-[#F0EEE8]/75 to-transparent" />
      </button>
    </div>
  );
}
