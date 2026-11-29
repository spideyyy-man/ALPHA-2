import { scrollToStop, TimelineSnapshot } from '../timeline/assemblyController';
import { FutureDestinationId } from './HeaderBar';

interface HomepageClosingProps {
  timeline: TimelineSnapshot;
  onOpenDestination: (dest: FutureDestinationId) => void;
}

/**
 * Part 11 — Coherent Brand Finale.
 * As the camera returns to the wide architectural room, ALPHA receives a calm,
 * restrained closing moment with clear routes to future destinations—never a generic ecommerce grid.
 */
export function HomepageClosing({
  timeline,
  onOpenDestination,
}: HomepageClosingProps) {
  const active = timeline.phase === 'ready' && timeline.isClosingSection;

  return (
    <section
      data-testid="homepage-closing"
      aria-label="ALPHA Closing Statement"
      className={`fixed inset-x-0 bottom-0 z-25 px-6 pb-10 pt-16 transition-all duration-700 md:px-14 md:pb-14 ${
        active
          ? 'pointer-events-auto translate-y-0 opacity-100'
          : 'pointer-events-none translate-y-6 opacity-0'
      }`}
    >
      <div className="alpha-editorial-surface mx-auto max-w-5xl px-8 py-9 md:px-12 md:py-11">
        <div className="flex flex-col justify-between gap-8 md:flex-row md:items-end">
          <div className="max-w-xl">
            <p className="text-[12px] tracking-[0.24em] uppercase text-[#84999B]">
              ALPHA — HEAR THE UNSEEN.
            </p>
            <h2 className="font-editorial mt-3 text-[clamp(2.2rem,4.2vw,3.6rem)] leading-[1.05] text-[#F0EEE8]">
              Sound conceived as permanent architecture.
            </h2>
            <p className="mt-3 text-[15px] leading-[1.62] text-[#D9D7D0]/85">
              Five instruments inhabit this residence. Explore the complete ALPHA collection,
              material atelier, and acoustic engineering studies.
            </p>
          </div>

          <nav
            aria-label="Continue exploring ALPHA"
            className="flex flex-col items-start gap-3 text-[14px] text-[#D9D7D0] md:items-end"
          >
            <button
              type="button"
              data-testid="closing-collections-link"
              onClick={() => onOpenDestination('collections')}
              className="font-medium text-[#F0EEE8] underline-offset-4 hover:underline"
            >
              Explore Collections →
            </button>
            <button
              type="button"
              onClick={() => onOpenDestination('studio')}
              className="hover:text-[#F0EEE8]"
            >
              ALPHA Studio →
            </button>
            <button
              type="button"
              onClick={() => onOpenDestination('engineering')}
              className="hover:text-[#F0EEE8]"
            >
              Acoustic Engineering →
            </button>
            <button
              type="button"
              onClick={() => scrollToStop(0)}
              className="mt-1 text-[13px] text-[#77736B] hover:text-[#D9D7D0]"
            >
              Return to Monolith 01 ↑
            </button>
          </nav>
        </div>
      </div>
    </section>
  );
}
