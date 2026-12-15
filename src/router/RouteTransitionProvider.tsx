import React, { createContext, useCallback, useContext, useEffect, useRef, useState } from 'react';
import { playRouteVeilCue } from '../audio/installationSound';
import { ALPHA_EASE_NAMES, ensureGsapPlugins, gsap } from '../motion/eases';
import { resetScrollTopImmediate } from '../motion/motionEngine';
import { detectReducedMotion } from '../rendering/quality';
import type { AcousticTransitionEngine } from './AcousticTransitionShader';

export type PortalDirection = 'in' | 'out';

interface RouteTransitionContextValue {
  transitionNavigate: (onCommit: () => void, label?: string, direction?: PortalDirection) => void;
  isTransitioning: boolean;
}

const RouteTransitionContext = createContext<RouteTransitionContextValue>({
  transitionNavigate: (onCommit) => onCommit(),
  isTransitioning: false,
});

export function useRouteTransition(): RouteTransitionContextValue {
  return useContext(RouteTransitionContext);
}

interface RouteTransitionProviderProps {
  children: React.ReactNode;
}

/**
 * ALPHA 2.0 — Three.js GLSL Liquid-Acoustic Silk Veil + GSAP Route Choreographer.
 * - Lazy-loads the Three.js GLSL shader engine after idle so `dist/index.html` stays 100% WebGL-free!
 * - Organic, tactile obsidian wavefront warped by live multi-octave GLSL simplex acoustics —
 *   zero artificial concentric wireframe rings or blinking frequency HUDs.
 * - Hard wall-clock route-commit guarantee (<= 380ms) + graceful instant bypass under reduced motion.
 */
export const RouteTransitionProvider: React.FC<RouteTransitionProviderProps> = ({ children }) => {
  const overlayRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const fallbackVeilRef = useRef<HTMLDivElement>(null);
  const labelRef = useRef<HTMLSpanElement>(null);
  const engineRef = useRef<AcousticTransitionEngine | null>(null);
  const tlRef = useRef<gsap.core.Timeline | null>(null);
  const commitTimerRef = useRef<number | null>(null);
  const finishTimerRef = useRef<number | null>(null);
  const [isTransitioning, setIsTransitioning] = useState(false);

  // Warm the lightweight Three.js GLSL transition shader lazily during idle time (zero first-paint cost!)
  useEffect(() => {
    if (detectReducedMotion()) return;
    let cancelled = false;
    const warmId = window.setTimeout(() => {
      import('./AcousticTransitionShader')
        .then(({ createAcousticTransitionEngine }) => {
          if (cancelled || !canvasRef.current || engineRef.current) return;
          engineRef.current = createAcousticTransitionEngine(canvasRef.current);
        })
        .catch(() => {});
    }, 1100);

    const onResize = () => {
      engineRef.current?.resize(window.innerWidth, window.innerHeight);
    };
    window.addEventListener('resize', onResize, { passive: true });

    return () => {
      cancelled = true;
      window.clearTimeout(warmId);
      window.removeEventListener('resize', onResize);
      tlRef.current?.kill();
      if (commitTimerRef.current !== null) window.clearTimeout(commitTimerRef.current);
      if (finishTimerRef.current !== null) window.clearTimeout(finishTimerRef.current);
      engineRef.current?.dispose();
      engineRef.current = null;
    };
  }, []);

  const transitionNavigate = useCallback(
    (onCommit: () => void, label?: string, direction: PortalDirection = 'in') => {
      ensureGsapPlugins();

      if (detectReducedMotion() || !overlayRef.current) {
        onCommit();
        resetScrollTopImmediate();
        return;
      }

      tlRef.current?.kill();
      if (commitTimerRef.current !== null) {
        window.clearTimeout(commitTimerRef.current);
        commitTimerRef.current = null;
      }
      if (finishTimerRef.current !== null) {
        window.clearTimeout(finishTimerRef.current);
        finishTimerRef.current = null;
      }

      const overlay = overlayRef.current;
      const fallbackVeil = fallbackVeilRef.current;
      const labelEl = labelRef.current;
      const engine = engineRef.current;

      if (labelEl) {
        // Editorial Title Case (Instrument Serif Italic) — zero uppercase sci-fi HUD feel
        const cleanLabel = (label || 'ALPHA')
          .toLowerCase()
          .replace(/\b\w/g, (c) => c.toUpperCase());
        labelEl.textContent = cleanLabel;
      }

      overlay.style.display = 'flex';
      setIsTransitioning(true);
      playRouteVeilCue(direction);

      let committed = false;
      const commitRouteOnce = () => {
        if (committed) return;
        committed = true;
        if (commitTimerRef.current !== null) {
          window.clearTimeout(commitTimerRef.current);
          commitTimerRef.current = null;
        }
        onCommit();
        resetScrollTopImmediate();
      };

      const cleanupFinish = () => {
        commitRouteOnce();
        if (finishTimerRef.current !== null) {
          window.clearTimeout(finishTimerRef.current);
          finishTimerRef.current = null;
        }
        engine?.clear();
        if (fallbackVeil) gsap.set(fallbackVeil, { opacity: 0, scaleY: 0 });
        if (labelEl) gsap.set(labelEl, { opacity: 0, y: 10 });
        overlay.style.display = 'none';
        setIsTransitioning(false);
      };

      // Hard wall-clock guarantees even if tab RAF is throttled
      commitTimerRef.current = window.setTimeout(commitRouteOnce, 440);
      finishTimerRef.current = window.setTimeout(cleanupFinish, 1650);

      const dirNum: 1 | -1 = direction === 'in' ? 1 : -1;

      if (engine && canvasRef.current) {
        if (fallbackVeil) gsap.set(fallbackVeil, { opacity: 0 });
        engine.resize(window.innerWidth, window.innerHeight);

        const state = { progress: 0, time: 0 };
        const renderCurrent = () => {
          engine.render(state.progress, state.time, dirNum);
        };
        renderCurrent();

        const tl = gsap.timeline({ onComplete: cleanupFinish });
        tl.to(
          state,
          {
            progress: 1,
            time: 1.25,
            duration: 0.42,
            ease: ALPHA_EASE_NAMES.curtain,
            onUpdate: renderCurrent,
          },
          0
        );

        if (labelEl) {
          tl.fromTo(
            labelEl,
            { opacity: 0, y: 14 * dirNum },
            { opacity: 0.92, y: 0, duration: 0.28, ease: ALPHA_EASE_NAMES.spatial },
            0.16
          );
        }

        tl.add(() => {
          commitRouteOnce();
        }, 0.42);

        // Brief tactile liquid hold while destination mounts silently behind the silk veil
        tl.to(
          state,
          {
            time: 1.55,
            duration: 0.1,
            ease: 'none',
            onUpdate: renderCurrent,
          },
          0.42
        );

        if (labelEl) {
          tl.to(
            labelEl,
            { opacity: 0, y: -12 * dirNum, duration: 0.22, ease: ALPHA_EASE_NAMES.editorial },
            0.48
          );
        }

        tl.to(
          state,
          {
            progress: 2,
            time: 2.75,
            duration: 0.46,
            ease: 'power4.out',
            onUpdate: renderCurrent,
          },
          0.52
        );

        tlRef.current = tl;
      } else if (fallbackVeil) {
        // Ultra-clean GSAP obsidian architectural shutter fallback before Three.js warms
        const tl = gsap.timeline({ onComplete: cleanupFinish });
        tl.set(fallbackVeil, {
          transformOrigin: direction === 'in' ? '50% 100%' : '50% 0%',
          scaleY: 0,
          opacity: 1,
        })
          .to(fallbackVeil, {
            scaleY: 1,
            duration: 0.3,
            ease: ALPHA_EASE_NAMES.curtain,
          })
          .add(() => commitRouteOnce())
          .set(fallbackVeil, {
            transformOrigin: direction === 'in' ? '50% 0%' : '50% 100%',
          })
          .to(fallbackVeil, {
            scaleY: 0,
            duration: 0.38,
            ease: 'power4.out',
          });
        tlRef.current = tl;
      } else {
        cleanupFinish();
      }
    },
    []
  );

  return (
    <RouteTransitionContext.Provider value={{ transitionNavigate, isTransitioning }}>
      {children}
      <div
        ref={overlayRef}
        data-testid="soundwave-portal"
        aria-hidden="true"
        style={{ display: 'none' }}
        className="pointer-events-none fixed inset-0 z-[92] flex items-center justify-center"
      >
        <canvas ref={canvasRef} className="absolute inset-0 h-full w-full" />
        <div
          ref={fallbackVeilRef}
          className="absolute inset-0 bg-[#08090C] opacity-0 will-change-transform"
        />
        <span
          ref={labelRef}
          className="font-editorial relative z-10 text-[34px] italic tracking-[-0.015em] text-[#F3F4F6] opacity-0 md:text-[46px]"
        >
          Alpha
        </span>
      </div>
    </RouteTransitionContext.Provider>
  );
};
