import { ArrowDown } from 'lucide-react';
import { scrollToStop, TimelineSnapshot } from '../timeline/assemblyController';

interface ScrollInvitationOverlayProps {
  timeline: TimelineSnapshot;
}

export function ScrollInvitationOverlay({ timeline }: ScrollInvitationOverlayProps) {
  const show =
    timeline.phase === 'ready' &&
    timeline.scrollProgress < 0.055 &&
    timeline.activeStopIndex < 0;

  return (
    <div
      data-testid="scroll-invitation"
      className={`pointer-events-none fixed inset-x-0 bottom-7 z-20 flex flex-col items-center justify-center px-6 transition-all duration-700 ${
        show
          ? 'translate-y-0 opacity-100'
          : 'translate-y-3 opacity-0'
      }`}
    >
      {/* Subtle architectural master-view caption */}
      <div className="mb-4 text-center">
        <p className="font-editorial text-xl italic text-[#f2ede4]/90 md:text-2xl">
          Five acoustic instruments. One living space.
        </p>
      </div>

      <button
        type="button"
        onClick={() => scrollToStop(0)}
        className={`flex items-center gap-3 rounded-full border border-white/15 bg-[#151412]/82 px-5 py-2.5 text-[11px] font-medium tracking-[0.26em] uppercase text-[#f2ede4] backdrop-blur-md transition-all hover:border-[#e4c391] hover:text-[#e4c391] ${
          show ? 'pointer-events-auto' : 'pointer-events-none'
        }`}
      >
        <span>SCROLL TO EXPLORE</span>
        <ArrowDown className="h-3.5 w-3.5 text-[#e4c391]" />
      </button>
    </div>
  );
}
