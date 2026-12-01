import { scrollToStop, TimelineSnapshot } from '../timeline/assemblyController';
import { FutureDestinationId } from './HeaderBar';

interface HomepageClosingProps {
  timeline: TimelineSnapshot;
  onNavigateCollections: () => void;
  onOpenDestination: (dest: FutureDestinationId) => void;
}

/**
 * Section 11 — Closing Experience.
 * Preserves the full visual beauty of the illuminated residential room (no opaque card covering
 * the architecture), pairing a seamless bottom tonal vignette with a monumental closing statement.
 */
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
      className={`fixed inset-x-0 bottom-0 z-25 bg-gradient-to-t from-[#0D0E10]/96 via-[#0D0E10]/78 to-transparent px-7 pt-28 pb-10 transition-all duration-700 md:px-16 md:pt-36 md:pb-14 ${
        active
          ? 'pointer-events-auto translate-y-0 opacity-100'
          : 'pointer-events-none translate-y-6 opacity-0'
      }`}
    >
      <div className="mx-auto flex max-w-[1520px] flex-col justify-between gap-10 md:flex-row md:items-end">
        <div className="max-w-3xl">
          <div className="flex items-center gap-3.5">
            <span className="h-px w-8 bg-[#C7BCA9]/65" aria-hidden="true" />
            <p className="font-sans-brand text-[13.5px] font-normal tracking-[0.20em] uppercase text-[#C7BCA9]">
              ALPHA — HEAR THE UNSEEN.
            </p>
          </div>
          <h2
            className="alpha-closing-headline mt-3 text-[#F7F3EB]"
            style={{ textShadow: '0 14px 42px rgba(0, 0, 0, 0.60)' }}
          >
            Sound conceived as permanent architecture.
          </h2>
          <p className="mt-4 max-w-[46ch] text-[16.5px] leading-[1.62] text-[#DDD5C8] md:text-[18.5px]">
            Five instruments inhabit this residence. Continue into the complete ALPHA
            collection, material atelier, and acoustic engineering studies.
          </p>
        </div>

        <nav
          aria-label="Continue exploring ALPHA"
          className="flex flex-col items-start gap-3.5 text-[15.5px] text-[#DDD5C8] md:items-end"
        >
          <button
            type="button"
            data-testid="closing-collections-link"
            onClick={onNavigateCollections}
            className="font-medium text-[#F7F3EB] underline-offset-4 hover:underline"
          >
            Explore Collections →
          </button>
          <button
            type="button"
            onClick={() => onOpenDestination('studio')}
            className="transition-colors hover:text-[#F7F3EB]"
          >
            ALPHA Studio →
          </button>
          <button
            type="button"
            onClick={() => onOpenDestination('engineering')}
            className="transition-colors hover:text-[#F7F3EB]"
          >
            Acoustic Engineering →
          </button>
          <button
            type="button"
            onClick={() => scrollToStop(0)}
            className="mt-1 text-[14px] text-[#A69C90] transition-colors hover:text-[#DDD5C8]"
          >
            Return to Monolith 01 ↑
          </button>
        </nav>
      </div>
    </section>
  );
}
