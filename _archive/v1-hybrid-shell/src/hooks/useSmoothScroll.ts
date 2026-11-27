import { useEffect } from 'react';
import Lenis from 'lenis';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { world } from '../world/state';

gsap.registerPlugin(ScrollTrigger);

export function useSmoothScroll(enabled: boolean = true) {
  useEffect(() => {
    if (
      !enabled ||
      window.matchMedia('(prefers-reduced-motion: reduce)').matches
    ) {
      world.scrollVelocity = 0;
      return;
    }

    // Weighted, liquid architectural inertia (Cartier / Lusion feel)
    const lenis = new Lenis({
      lerp: 0.068,
      wheelMultiplier: 0.82,
      touchMultiplier: 1.25,
      smoothWheel: true,
    });

    window.lenis = lenis;

    lenis.on('scroll', (e: { velocity?: number }) => {
      world.scrollVelocity = typeof e.velocity === 'number' ? e.velocity : 0;
      ScrollTrigger.update();
    });

    const updateTicker = (time: number) => {
      lenis.raf(time * 1000);
      // Smoothly decay velocity toward zero when user stops scrolling
      if (Math.abs(lenis.velocity) < 0.01) {
        world.scrollVelocity *= 0.85;
        if (Math.abs(world.scrollVelocity) < 0.001) world.scrollVelocity = 0;
      }
    };
    gsap.ticker.add(updateTicker);
    gsap.ticker.lagSmoothing(0);

    if (document.fonts && document.fonts.ready) {
      document.fonts.ready.then(() => {
        ScrollTrigger.refresh();
      });
    }

    return () => {
      world.scrollVelocity = 0;
      delete window.lenis;
      gsap.ticker.remove(updateTicker);
      lenis.destroy();
    };
  }, [enabled]);
}
