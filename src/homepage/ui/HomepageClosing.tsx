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
      className={`fixed inset-x-0 bottom-0 z-25 bg-gradient-to-t from-[#111827]/98 via-[#111827]/86 to-transparent px-6 pt-28 pb-10 transition-all duration-700 md:px-14 md:pt-36 md:pb-14 ${
        active
          ? 'pointer-events-auto translate-y-0 opacity-100'
          : 'pointer-events-none translate-y-6 opacity-0'
      }`}
    >
      <div className="mx-auto flex max-w-[1560px] flex-col justify-between gap-10 md:flex-row md:items-end">
        <div className="max-w-3xl">
          <div className="inline-flex items-center gap-2.5 font-mono-tech text-[12px] text-[#26C6DA]">
            <span className="h-2 w-2 rounded-full bg-[#4263FF]" aria-hidden="true" />
            <span>ALPHA — HEAR THE UNSEEN.</span>
          </div>
          <h2
            className="alpha-closing-headline mt-3 text-[#E9EDF5]"
            style={{ textShadow: '0 16px 46px rgba(6, 10, 20, 0.72)' }}
          >
            Engineered sound conceived as spatial architecture.
          </h2>
          <p className="mt-4 max-w-[50ch] text-[16.5px] leading-[1.64] text-[#AEB8CA] md:text-[18px]">
            Five instruments inhabit this architectural listening pavilion. Step into the
            Circular Spatial Gallery to inspect all eight ALPHA systems in 3D space.
          </p>
        </div>

        <nav
          aria-label="Continue exploring ALPHA"
          className="flex flex-col items-start gap-3.5 text-[15px] font-medium text-[#DCE3F0] md:items-end"
        >
          <button
            type="button"
            data-testid="closing-collections-link"
            onClick={onNavigateCollections}
            className="rounded-xl bg-[#4263FF] px-7 py-3.5 text-[15px] font-semibold text-white shadow-[0_10px_28px_rgba(66,99,255,0.38)] transition-colors hover:bg-[#5472FF]"
          >
            Enter Circular Spatial Gallery →
          </button>
          <button
            type="button"
            onClick={() => onOpenDestination('studio')}
            className="transition-colors hover:text-[#26C6DA]"
          >
            Engineered Material Systems →
          </button>
          <button
            type="button"
            onClick={() => onOpenDestination('engineering')}
            className="transition-colors hover:text-[#26C6DA]"
          >
            Acoustic Architecture →
          </button>
          <button
            type="button"
            onClick={() => scrollToStop(0)}
            className="mt-0.5 text-[14px] text-[#AEB8CA] transition-colors hover:text-[#E9EDF5]"
          >
            Return to Monolith 01 ↑
          </button>
        </nav>
      </div>
    </section>
  );
}
