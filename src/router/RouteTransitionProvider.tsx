import React, { createContext, useCallback, useContext, useRef, useState } from 'react';
import { ALPHA_EASE_NAMES, ensureGsapPlugins, gsap } from '../motion/eases';
import { resetScrollTopImmediate } from '../motion/motionEngine';
import { detectReducedMotion } from '../rendering/quality';
import { playRouteVeilCue } from '../audio/installationSound';

interface RouteTransitionContextValue {
  transitionNavigate: (onCommit: () => void, label?: string) => void;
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
 * Architectural obsidian curtain veil for seamless SPA transitions across
 * Listening Room (/), Spatial Orbit (/collections), and Product Monographs (/products/:id).
 * Instant 0ms bypass under reduced-motion; never leaves pointer-events locked.
 */
export const RouteTransitionProvider: React.FC<RouteTransitionProviderProps> = ({ children }) => {
  const veilRef = useRef<HTMLDivElement>(null);
  const labelRef = useRef<HTMLSpanElement>(null);
  const tlRef = useRef<gsap.core.Timeline | null>(null);
  const [isTransitioning, setIsTransitioning] = useState(false);

  const transitionNavigate = useCallback((onCommit: () => void, label?: string) => {
    ensureGsapPlugins();

    if (detectReducedMotion() || !veilRef.current) {
      onCommit();
      resetScrollTopImmediate();
      return;
    }

    tlRef.current?.kill();
    const veil = veilRef.current;
    const labelEl = labelRef.current;
    if (labelEl) {
      labelEl.textContent = label || 'ALPHA';
    }

    setIsTransitioning(true);
    playRouteVeilCue();

    const tl = gsap.timeline({
      onComplete: () => {
        gsap.set(veil, { display: 'none', scaleY: 0 });
        setIsTransitioning(false);
      },
    });

    tl.set(veil, {
      display: 'flex',
      transformOrigin: '50% 100%',
      scaleY: 0,
      opacity: 1,
    })
      .to(veil, {
        scaleY: 1,
        duration: 0.24,
        ease: ALPHA_EASE_NAMES.curtain,
      })
      .add(() => {
        onCommit();
        resetScrollTopImmediate();
      })
      .set(veil, {
        transformOrigin: '50% 0%',
      })
      .to(veil, {
        scaleY: 0,
        duration: 0.44,
        delay: 0.04,
        ease: ALPHA_EASE_NAMES.curtain,
      });

    tlRef.current = tl;
  }, []);

  return (
    <RouteTransitionContext.Provider value={{ transitionNavigate, isTransitioning }}>
      {children}
      <div
        ref={veilRef}
        aria-hidden="true"
        style={{ display: 'none' }}
        className="pointer-events-none fixed inset-0 z-[92] items-center justify-center bg-[#08090C] border-y border-[#F3F4F6]/12 will-change-transform"
      >
        <span
          ref={labelRef}
          className="font-mono-tech text-[11px] uppercase tracking-[0.34em] text-[#F3F4F6]/55"
        >
          ALPHA
        </span>
      </div>
    </RouteTransitionContext.Provider>
  );
};
