import { useEffect, useRef, useState } from 'react';
import { ArrowRight } from 'lucide-react';
import { installationSound } from '../../audio/installationSound';
import { gsap } from '../../motion/eases';
import { Magnetic } from '../../motion/Magnetic';
import { detectReducedMotion } from '../../rendering/quality';
import { TimelineSnapshot } from '../timeline/assemblyController';

interface HomepageClosingProps {
  timeline: TimelineSnapshot;
  onNavigateCollections: () => void;
  onNavigateDiscover: () => void;
  onNavigateStudio: () => void;
  onNavigateEngineering: () => void;
  onNavigateOurWorld: () => void;
}

/**
 * Minimal architectural closing + Continuous Zero-Click Scroll-Through into Collections:
 * - Zero artificial oscilloscope squiggles or marquee strips.
 * - Continue scrolling past the floor of the Listening Space to draw a crisp 1px
 *   architectural tension line and glide directly through the Three.js liquid veil into Collections.
 */
export function HomepageClosing({
  timeline,
  onNavigateCollections,
  onNavigateDiscover,
  onNavigateStudio,
  onNavigateEngineering,
  onNavigateOurWorld,
}: HomepageClosingProps) {
  const active = timeline.phase === 'ready' && timeline.isClosingSection;
  const chargeRef = useRef(0);
  const launchedRef = useRef(false);
  const touchStartYRef = useRef<number | null>(null);
  const barRef = useRef<HTMLSpanElement>(null);
  const [chargePct, setChargePct] = useState(0);

  useEffect(() => {
    if (!active) {
      chargeRef.current = 0;
      launchedRef.current = false;
      setChargePct(0);
      if (barRef.current) {
        barRef.current.style.transform = 'scaleX(0)';
      }
    }
  }, [active]);

  // Continuous scroll-through charge at the bottom floor of the Listening Space
  useEffect(() => {
    if (!active || detectReducedMotion()) return;

    const syncBar = () => {
      if (barRef.current) {
        barRef.current.style.transform = `scaleX(${chargeRef.current.toFixed(4)})`;
      }
      const pct = Math.round(chargeRef.current * 100);
      setChargePct((prev) => (Math.abs(prev - pct) >= 3 || pct === 0 || pct === 100 ? pct : prev));
    };

    const addCharge = (deltaPx: number) => {
      if (launchedRef.current) return;
      const maxScroll = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
      const nearFloor = window.scrollY >= maxScroll - 42;
      if (!nearFloor) return;

      if (deltaPx > 0) {
        chargeRef.current = Math.min(1, chargeRef.current + deltaPx / 320);
        syncBar();
        if (chargeRef.current >= 1) {
          launchedRef.current = true;
          installationSound.triggerUiTick(760);
          onNavigateCollections();
        }
      } else if (deltaPx < -8) {
        chargeRef.current = Math.max(0, chargeRef.current + deltaPx / 240);
        syncBar();
      }
    };

    const onWheel = (e: WheelEvent) => addCharge(e.deltaY);
    const onTouchStart = (e: TouchEvent) => {
      touchStartYRef.current = e.touches[0]?.clientY ?? null;
    };
    const onTouchMove = (e: TouchEvent) => {
      if (touchStartYRef.current === null) return;
      const y = e.touches[0]?.clientY ?? touchStartYRef.current;
      const delta = touchStartYRef.current - y;
      touchStartYRef.current = y;
      addCharge(delta * 1.45);
    };

    // Smooth decay back toward 0 on GSAP ticker when user stops pushing downward
    const decayTick = (_time: number, deltaMs: number) => {
      if (!launchedRef.current && chargeRef.current > 0) {
        const dt = Math.min(0.05, deltaMs / 1000);
        chargeRef.current = Math.max(0, chargeRef.current - dt * 0.45);
        syncBar();
      }
    };

    window.addEventListener('wheel', onWheel, { passive: true });
    window.addEventListener('touchstart', onTouchStart, { passive: true });
    window.addEventListener('touchmove', onTouchMove, { passive: true });
    gsap.ticker.add(decayTick);

    return () => {
      window.removeEventListener('wheel', onWheel);
      window.removeEventListener('touchstart', onTouchStart);
      window.removeEventListener('touchmove', onTouchMove);
      gsap.ticker.remove(decayTick);
    };
  }, [active, onNavigateCollections]);

  return (
    <section
      data-testid="homepage-closing"
      aria-label="ALPHA Closing Statement"
      className={`fixed inset-x-0 bottom-0 z-25 bg-gradient-to-t from-[#08090C] via-[#08090C]/92 to-transparent pt-28 pb-7 transition-all duration-300 md:pt-36 md:pb-10 ${
        active
          ? 'pointer-events-auto translate-y-0 opacity-100'
          : 'pointer-events-none translate-y-6 opacity-0'
      }`}
    >
      <div className="mx-auto flex max-w-[1560px] flex-col justify-between gap-8 px-6 md:flex-row md:items-end md:px-14">
        <div className="max-w-3xl">
          <h2 className="alpha-closing-headline text-[#F3F4F6]">
            Engineered sound conceived as{' '}
            <span className="italic">spatial architecture.</span>
          </h2>
        </div>

        <nav
          aria-label="Enter ALPHA Flagship Destinations"
          className="flex flex-col items-start gap-4 md:items-end"
        >
          <Magnetic strength={8}>
            <button
              type="button"
              data-testid="closing-collections-link"
              onClick={onNavigateCollections}
              className="alpha-btn-monolith group px-7 py-3.5 text-[14px]"
            >
              <span className="alpha-btn-roll">
                <span>Collections</span>
                <span aria-hidden="true">Collections</span>
              </span>
              <ArrowRight className="h-4 w-4 transition-transform duration-300 group-hover:translate-x-1" />
            </button>
          </Magnetic>

          <div className="flex flex-wrap items-center gap-x-5 gap-y-2 font-mono-tech text-[10.5px] uppercase tracking-[0.16em] text-[#F3F4F6]/52">
            <button
              type="button"
              onClick={onNavigateDiscover}
              className="transition-colors hover:text-[#F3F4F6]"
            >
              Discover
            </button>
            <button
              type="button"
              onClick={onNavigateStudio}
              className="transition-colors hover:text-[#F3F4F6]"
            >
              Studio
            </button>
            <button
              type="button"
              onClick={onNavigateEngineering}
              className="transition-colors hover:text-[#F3F4F6]"
            >
              Engineering
            </button>
            <button
              type="button"
              onClick={onNavigateOurWorld}
              className="transition-colors hover:text-[#F3F4F6]"
            >
              Our World
            </button>
          </div>
        </nav>
      </div>

      {/* Restrained 1px Architectural Tension Hairline (Zero Cheesy Wireframes) */}
      <div className="mx-auto mt-8 max-w-[1560px] px-6 md:mt-10 md:px-14">
        <div className="relative h-[1px] w-full overflow-hidden bg-[#F3F4F6]/12">
          <span
            ref={barRef}
            aria-hidden="true"
            style={{ transform: 'scaleX(0)', transformOrigin: '50% 50%' }}
            className="absolute inset-0 block bg-gradient-to-r from-[#4263FF] via-[#F3F4F6] to-[#26C6DA] will-change-transform"
          />
        </div>
        <div className="mt-2.5 flex items-center justify-between font-mono-tech text-[10px] uppercase tracking-[0.2em] text-[#F3F4F6]/44">
          <span>
            {chargePct > 4 ? 'Entering Collections' : 'Scroll further to enter Collections'}
          </span>
          <span className="tabular-nums text-[#F3F4F6]/62">
            {chargePct > 0 ? `${chargePct}%` : '↓'}
          </span>
        </div>
      </div>
    </section>
  );
}
