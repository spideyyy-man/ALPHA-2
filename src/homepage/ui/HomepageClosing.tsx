import { scrollToStop, TimelineSnapshot } from '../timeline/assemblyController';
import { FutureDestinationId } from './HeaderBar';

interface HomepageClosingProps {
  timeline: TimelineSnapshot;
  onNavigateCollections: () => void;
  onOpenDestination: (dest: FutureDestinationId) => void;
}

export function HomepageClosing({
  timeline,
  onNavigateCollections,
  onOpenDestination,
}: HomepageClosingProps) {
  const active = timeline.phase === 'ready' && timeline.isClosingSection;

  return (
    <section
      data-testid="homepage-closing"
      aria-label="ALPHA Closing Statement"
      className={`fixed inset-x-0 bottom-0 z-25 bg-gradient-to-t from-[#121110]/96 via-[#161513]/82 to-transparent px-7 pt-28 pb-10 transition-all duration-700 md:px-16 md:pt-36 md:pb-14 ${
        active
          ? 'pointer-events-auto translate-y-0 opacity-100'
          : 'pointer-events-none translate-y-6 opacity-0'
      }`}
    >
      <div className="mx-auto flex max-w-[1540px] flex-col justify-between gap-10 md:flex-row md:items-end">
        <div className="max-w-3xl">
          <div className="flex items-center gap-3.5">
            <span className="h-px w-8 bg-[#C8B294]/85" aria-hidden="true" />
            <p className="font-sans-brand text-[13.5px] font-normal tracking-[0.22em] uppercase text-[#D6BC96]">
              ALPHA — HEAR THE UNSEEN.
            </p>
          </div>
          <h2
            className="alpha-closing-headline mt-3 text-[#F4EFE6]"
            style={{ textShadow: '0 16px 46px rgba(10, 9, 8, 0.78)' }}
          >
            Sound conceived as spatial architecture.
          </h2>
          <p className="mt-4 max-w-[48ch] text-[17px] leading-[1.62] text-[#D0C8BC] md:text-[19px]">
            Five sculpted instruments inhabit this listening sanctuary. Step into the circular
            ALPHA Product Orbit to explore all eight architectural systems in 3D space.
          </p>
        </div>

        <nav
          aria-label="Continue exploring ALPHA"
          className="flex flex-col items-start gap-4 text-[15.5px] text-[#DDD5C8] md:items-end"
        >
          <button
            type="button"
            data-testid="closing-collections-link"
            onClick={onNavigateCollections}
            className="bg-[#EAE3D5] px-7 py-3.5 text-[15px] font-medium text-[#141312] transition-colors hover:bg-[#F7F2E9]"
          >
            Enter Spatial Collections →
          </button>
          <button
            type="button"
            onClick={() => onOpenDestination('studio')}
            className="transition-colors hover:text-[#D6BC96]"
          >
            Material Atelier →
          </button>
          <button
            type="button"
            onClick={() => onOpenDestination('engineering')}
            className="transition-colors hover:text-[#D6BC96]"
          >
            Acoustic Engineering →
          </button>
          <button
            type="button"
            onClick={() => scrollToStop(0)}
            className="mt-0.5 text-[14px] text-[#A89F92] transition-colors hover:text-[#F4EFE6]"
          >
            Return to Monolith 01 ↑
          </button>
        </nav>
      </div>
    </section>
  );
}
