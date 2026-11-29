import { scrollToStop, TimelineSnapshot } from '../timeline/assemblyController';
import { FutureDestinationId } from './HeaderBar';

interface HomepageClosingProps {
  timeline: TimelineSnapshot;
  onOpenDestination: (dest: FutureDestinationId) => void;
}

/**
 * Part 14 — Closing Composition.
 * Wide room return, calm architectural moment, large refined editorial statement,
 * strong ALPHA identity, and minimal routes to future destinations — zero ecommerce grid.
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
      <div className="alpha-editorial-plane mx-auto max-w-6xl border-l border-[#C7BCA9]/25 px-8 py-10 md:px-14 md:py-12">
        <div className="flex flex-col justify-between gap-10 md:flex-row md:items-end">
          <div className="max-w-2xl">
            <p className="font-sans-brand text-[13px] font-medium tracking-[0.24em] uppercase text-[#C7BCA9]">
              ALPHA — HEAR THE UNSEEN.
            </p>
            <h2 className="alpha-closing-headline mt-3 text-[#F5F1E9]">
              Sound conceived as permanent architecture.
            </h2>
            <p className="mt-4 max-w-[46ch] text-[16px] leading-[1.64] text-[#DDD6CA] md:text-[17.5px]">
              Five instruments inhabit this residence. Continue into the complete ALPHA
              collection, material atelier, and acoustic engineering studies.
            </p>
          </div>

          <nav
            aria-label="Continue exploring ALPHA"
            className="flex flex-col items-start gap-3.5 text-[15px] text-[#DDD6CA] md:items-end"
          >
            <button
              type="button"
              data-testid="closing-collections-link"
              onClick={() => onOpenDestination('collections')}
              className="font-medium text-[#F5F1E9] underline-offset-4 hover:underline"
            >
              Explore Collections →
            </button>
            <button
              type="button"
              onClick={() => onOpenDestination('studio')}
              className="transition-colors hover:text-[#F5F1E9]"
            >
              ALPHA Studio →
            </button>
            <button
              type="button"
              onClick={() => onOpenDestination('engineering')}
              className="transition-colors hover:text-[#F5F1E9]"
            >
              Acoustic Engineering →
            </button>
            <button
              type="button"
              onClick={() => scrollToStop(0)}
              className="mt-1 text-[13.5px] text-[#9E968B] transition-colors hover:text-[#DDD6CA]"
            >
              Return to Monolith 01 ↑
            </button>
          </nav>
        </div>
      </div>
    </section>
  );
}
