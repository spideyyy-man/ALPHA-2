import { ArrowRight, ArrowUp } from 'lucide-react';
import { Magnetic } from '../../motion/Magnetic';
import { scrollToStop, TimelineSnapshot } from '../timeline/assemblyController';
import { FutureDestinationId } from './HeaderBar';

interface HomepageClosingProps {
  timeline: TimelineSnapshot;
  onNavigateCollections: () => void;
  onOpenDestination: (dest: FutureDestinationId) => void;
}

const TELEMETRY_ITEMS = [
  'ANODIZED BILLET ALUMINUM',
  '28 HZ — 24 KHZ REFERENCE RESPONSE',
  'EIGHT ARCHITECTURAL INSTRUMENTS',
  'CERAMETALLIC RADIATORS',
  'ZERO-COMPRESSION WIRELESS LINK',
  'KYOTO ACOUSTIC STANDARDS',
];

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
      className={`fixed inset-x-0 bottom-0 z-25 bg-gradient-to-t from-[#08090C] via-[#08090C]/92 to-transparent pt-28 pb-8 transition-all duration-700 md:pt-36 md:pb-12 ${
        active
          ? 'pointer-events-auto translate-y-0 opacity-100'
          : 'pointer-events-none translate-y-6 opacity-0'
      }`}
    >
      <div className="mx-auto flex max-w-[1560px] flex-col justify-between gap-10 px-6 md:flex-row md:items-end md:px-14">
        <div className="max-w-3xl">
          <p className="alpha-index-label text-[#F3F4F6]/48">
            ALPHA — HEAR THE UNSEEN.
          </p>
          <h2 className="alpha-closing-headline mt-3 text-[#F3F4F6]">
            Engineered sound conceived as{' '}
            <span className="italic">spatial architecture.</span>
          </h2>
          <p className="mt-4 max-w-[48ch] text-[16px] leading-[1.64] text-[#F3F4F6]/58 md:text-[17.5px]">
            Five instruments inhabit this listening pavilion. Enter the Circular
            Spatial Gallery to inspect all eight ALPHA systems in 3D space.
          </p>
        </div>

        <nav
          aria-label="Continue exploring ALPHA"
          className="flex flex-col items-start gap-4 md:items-end"
        >
          <Magnetic strength={8}>
            <button
              type="button"
              data-testid="closing-collections-link"
              onClick={onNavigateCollections}
              className="alpha-btn-monolith group px-7 py-3.5 text-[14.5px]"
            >
              <span className="alpha-btn-roll">
                <span>Enter Circular Spatial Gallery</span>
                <span aria-hidden="true">Enter Circular Spatial Gallery</span>
              </span>
              <ArrowRight className="h-4 w-4 transition-transform duration-300 group-hover:translate-x-1" />
            </button>
          </Magnetic>

          <div className="flex flex-wrap items-center gap-x-6 gap-y-2 pt-1 font-mono-tech text-[11px] uppercase tracking-[0.14em] text-[#F3F4F6]/56">
            <button
              type="button"
              onClick={() => onOpenDestination('studio')}
              className="transition-colors hover:text-[#F3F4F6]"
            >
              Material Systems
            </button>
            <button
              type="button"
              onClick={() => onOpenDestination('engineering')}
              className="transition-colors hover:text-[#F3F4F6]"
            >
              Acoustic Architecture
            </button>
            <button
              type="button"
              onClick={() => scrollToStop(0)}
              className="inline-flex items-center gap-1 transition-colors hover:text-[#F3F4F6]"
            >
              <span>Monolith 01</span>
              <ArrowUp className="h-3 w-3" />
            </button>
          </div>
        </nav>
      </div>

      {/* Restrained Architectural Telemetry Marquee Strip */}
      <div
        aria-hidden="true"
        className="mt-8 overflow-hidden border-t border-[#F3F4F6]/10 pt-3.5 md:mt-10"
      >
        <div className="alpha-marquee-track font-mono-tech text-[10.5px] uppercase tracking-[0.22em] text-[#F3F4F6]/34">
          {[...TELEMETRY_ITEMS, ...TELEMETRY_ITEMS].map((item, idx) => (
            <span key={idx} className="mx-8 shrink-0">
              {item} <span className="ml-8 opacity-40">/</span>
            </span>
          ))}
        </div>
      </div>
    </section>
  );
}
