import { useEffect, useRef, useState } from 'react';
import { ArrowRight } from 'lucide-react';
import { installationSound } from '../../audio/installationSound';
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
 * Minimal architectural closing + Continuous Zero-Click Sound-Wave Portal:
 * - Zero AI-slop marquee strips or filler copy.
 * - Keep scrolling at the bottom of the Listening Space to charge the live
 *   harmonic waveform and glide straight through the sound waves into Collections.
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
  const waveCanvasRef = useRef<HTMLCanvasElement>(null);
  const chargeRef = useRef(0);
  const launchedRef = useRef(false);
  const touchStartYRef = useRef<number | null>(null);
  const [chargePct, setChargePct] = useState(0);

  // Reset charge cleanly whenever closing deactivates
  useEffect(() => {
    if (!active) {
      chargeRef.current = 0;
      launchedRef.current = false;
      setChargePct(0);
    }
  }, [active]);

  // Continuous scroll-through acoustic portal charge (wheel & touch pull at page floor)
  useEffect(() => {
    if (!active || detectReducedMotion()) return;

    const addCharge = (deltaPx: number) => {
      if (launchedRef.current) return;
      const maxScroll = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
      const nearFloor = window.scrollY >= maxScroll - 36;
      if (!nearFloor) return;

      if (deltaPx > 0) {
        const next = Math.min(1, chargeRef.current + deltaPx / 340);
        chargeRef.current = next;
        setChargePct(Math.round(next * 100));
        if (next >= 1) {
          launchedRef.current = true;
          installationSound.triggerUiTick(780);
          onNavigateCollections();
        }
      } else if (deltaPx < -8) {
        chargeRef.current = Math.max(0, chargeRef.current + deltaPx / 260);
        setChargePct(Math.round(chargeRef.current * 100));
      }
    };

    const onWheel = (e: WheelEvent) => {
      addCharge(e.deltaY);
    };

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

    window.addEventListener('wheel', onWheel, { passive: true });
    window.addEventListener('touchstart', onTouchStart, { passive: true });
    window.addEventListener('touchmove', onTouchMove, { passive: true });
    return () => {
      window.removeEventListener('wheel', onWheel);
      window.removeEventListener('touchstart', onTouchStart);
      window.removeEventListener('touchmove', onTouchMove);
    };
  }, [active, onNavigateCollections]);

  // Live calm acoustic standing-wave ribbon at the base of the closing frame
  useEffect(() => {
    if (!active || !waveCanvasRef.current) return;
    const canvas = waveCanvasRef.current;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let rafId = 0;
    let lastTs = performance.now();
    let phase = 0;

    const draw = (now: number) => {
      const dt = Math.min(0.05, (now - lastTs) / 1000);
      lastTs = now;

      // Gently decay charge back toward 0 when user stops pushing downward
      if (!launchedRef.current && chargeRef.current > 0) {
        chargeRef.current = Math.max(0, chargeRef.current - dt * 0.42);
        const pct = Math.round(chargeRef.current * 100);
        setChargePct((prev) => (Math.abs(prev - pct) >= 2 || pct === 0 ? pct : prev));
      }

      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const rect = canvas.getBoundingClientRect();
      const w = Math.max(240, rect.width);
      const h = Math.max(36, rect.height);
      if (canvas.width !== Math.round(w * dpr) || canvas.height !== Math.round(h * dpr)) {
        canvas.width = Math.round(w * dpr);
        canvas.height = Math.round(h * dpr);
      }
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, w, h);

      const c = chargeRef.current;
      phase += dt * (2.6 + c * 9.5);
      const cy = h * 0.5;
      const baseAmp = 4.5 + c * 15.5;

      const layers = [
        { stroke: `rgba(38, 198, 218, ${(0.18 + c * 0.52).toFixed(2)})`, freq: 3.0, mul: 1.0, lw: 1.1 },
        { stroke: `rgba(243, 244, 246, ${(0.34 + c * 0.58).toFixed(2)})`, freq: 4.5, mul: 0.72, lw: 1.25 },
      ];

      const steps = 96;
      for (const layer of layers) {
        ctx.beginPath();
        for (let i = 0; i <= steps; i++) {
          const u = i / steps;
          const x = u * w;
          const env = Math.sin(u * Math.PI);
          const windowGain = env * env;
          const y =
            cy +
            (Math.sin(u * Math.PI * 2 * layer.freq + phase) * 0.65 +
              Math.sin(u * Math.PI * 2 * (layer.freq * 1.9) - phase * 1.25) * 0.35) *
              baseAmp *
              layer.mul *
              windowGain;
          if (i === 0) ctx.moveTo(x, y);
          else ctx.lineTo(x, y);
        }
        ctx.strokeStyle = layer.stroke;
        ctx.lineWidth = layer.lw;
        ctx.stroke();
      }

      rafId = requestAnimationFrame(draw);
    };

    rafId = requestAnimationFrame(draw);
    return () => cancelAnimationFrame(rafId);
  }, [active]);

  return (
    <section
      data-testid="homepage-closing"
      aria-label="ALPHA Closing Statement"
      className={`fixed inset-x-0 bottom-0 z-25 bg-gradient-to-t from-[#08090C] via-[#08090C]/90 to-transparent pt-28 pb-7 transition-all duration-300 md:pt-36 md:pb-10 ${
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

      {/* Continuous Scroll-Through Acoustic Wave Horizon */}
      <div className="mx-auto mt-7 max-w-[1560px] px-6 md:mt-9 md:px-14">
        <div className="relative flex flex-col items-center">
          <canvas
            ref={waveCanvasRef}
            aria-hidden="true"
            className="h-10 w-full cursor-pointer"
            onClick={onNavigateCollections}
          />
          <div className="mt-1 flex w-full items-center justify-between font-mono-tech text-[10px] uppercase tracking-[0.22em] text-[#F3F4F6]/44">
            <span>{chargePct > 4 ? 'Entering Sound Field' : 'Keep scrolling to enter Collections'}</span>
            <span className="tabular-nums text-[#26C6DA]/80">
              {chargePct > 0 ? `${chargePct}%` : '40 HZ'}
            </span>
          </div>
        </div>
      </div>
    </section>
  );
}
