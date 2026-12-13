import { scrollToStop, TimelineSnapshot } from '../timeline/assemblyController';

interface ScrollInvitationOverlayProps {
  timeline: TimelineSnapshot;
}

export function ScrollInvitationOverlay({ timeline }: ScrollInvitationOverlayProps) {
  const show =
    timeline.phase === 'ready' &&
    timeline.scrollProgress < 0.05 &&
    timeline.activeStopIndex < 0 &&
    timeline.visibleEditorialStopIndex < 0;

  if (!show) return null;

  return (
    <div
      data-testid="scroll-invitation"
      className="pointer-events-none fixed inset-x-0 bottom-0 z-20 flex h-36 flex-col items-center justify-end bg-gradient-to-t from-[#08090C]/84 via-[#08090C]/28 to-transparent pb-7"
    >
      <button
        type="button"
        onClick={() => scrollToStop(0)}
        className="pointer-events-auto group flex flex-col items-center gap-3 font-mono-tech text-[10.5px] font-medium tracking-[0.24em] uppercase text-[#F3F4F6]/82 transition-colors hover:text-[#FFFFFF]"
      >
        <span>SCROLL TO EXPLORE</span>
        <span
          aria-hidden="true"
          className="relative block h-8 w-[1px] overflow-hidden bg-[#F3F4F6]/18"
        >
          <span className="alpha-scroll-drop absolute inset-0 block bg-[#F3F4F6]" />
        </span>
      </button>
    </div>
  );
}
