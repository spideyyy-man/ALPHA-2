import { scrollToStop, TimelineSnapshot } from '../timeline/assemblyController';

interface ScrollInvitationOverlayProps {
  timeline: TimelineSnapshot;
}

export function ScrollInvitationOverlay({ timeline }: ScrollInvitationOverlayProps) {
  const show =
    timeline.phase === 'ready' &&
    timeline.scrollProgress < 0.05 &&
    timeline.activeStopIndex < 0;

  return (
    <div
      data-testid="scroll-invitation"
      className={`pointer-events-none fixed inset-x-0 bottom-0 z-20 flex h-32 flex-col items-center justify-end bg-gradient-to-t from-[#111827]/88 via-[#111827]/32 to-transparent pb-7 transition-opacity duration-700 ${
        show ? 'opacity-100' : 'opacity-0'
      }`}
    >
      <button
        type="button"
        onClick={() => scrollToStop(0)}
        className={`group flex flex-col items-center gap-2 rounded-full border border-[#E9EDF5]/16 bg-[#111827]/76 px-5 py-2 font-mono-tech text-[11.5px] font-medium tracking-[0.16em] uppercase text-[#E9EDF5] backdrop-blur-md transition-colors hover:border-[#26C6DA] hover:text-[#26C6DA] ${
          show ? 'pointer-events-auto' : 'pointer-events-none'
        }`}
      >
        <span>SCROLL TO EXPLORE</span>
      </button>
    </div>
  );
}
