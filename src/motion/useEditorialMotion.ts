import { RefObject, useRef } from 'react';
import { useGSAP } from '@gsap/react';
import { ALPHA_EASE_NAMES, ensureGsapPlugins, gsap, ScrollTrigger } from './eases';
import { detectReducedMotion } from '../rendering/quality';

/**
 * ALPHA 2.0 — Unified Awwwards GSAP ScrollTrigger Choreography Hook (Lenis-synced).
 *
 * Declarative motion selectors scoped safely inside `rootRef` via `useGSAP()` (zero leaks!):
 * - `.fx-hero-item`:  Immediate architectural entrance stagger above the fold (runs once on mount)
 * - `.fx-reveal`:     Crisp ScrollTrigger upward reveal on scroll arrival (`top 90%`)
 * - `.fx-line-draw`:  1px architectural hairline drawing left-to-right (`scaleX: 0 -> 1`)
 * - `.fx-clip-plate`: Gallery studio plate mask unveil (`clip-path` + gentle scale settle)
 * - `.fx-parallax`:   Scrubbed Lenis-linked vertical depth parallax (`yPercent: -5 -> 5`)
 *
 * Respects `prefers-reduced-motion` and `?motion=reduced` with instant 0ms static readability.
 */
export function useEditorialMotion(
  rootRef: RefObject<HTMLElement | null>,
  deps: readonly unknown[] = []
): void {
  const hasPlayedHeroRef = useRef(false);

  useGSAP(
    () => {
      ensureGsapPlugins();
      const root = rootRef.current;
      if (!root || detectReducedMotion()) return;

      // 1. Immediate above-the-fold architectural entrance (only on first mount, never re-flashes on filter/tab change)
      if (!hasPlayedHeroRef.current) {
        hasPlayedHeroRef.current = true;
        const heroItems = gsap.utils.toArray<HTMLElement>('.fx-hero-item', root);
        if (heroItems.length > 0) {
          gsap.fromTo(
            heroItems,
            { y: 24, opacity: 0 },
            {
              y: 0,
              opacity: 1,
              duration: 0.85,
              stagger: 0.07,
              ease: ALPHA_EASE_NAMES.spatial,
              clearProps: 'transform,opacity',
            }
          );
        }
      }

      // 2. Scroll-triggered architectural section/module reveals
      const reveals = gsap.utils.toArray<HTMLElement>('.fx-reveal', root);
      reveals.forEach((el) => {
        gsap.fromTo(
          el,
          { y: 30, opacity: 0 },
          {
            y: 0,
            opacity: 1,
            duration: 0.82,
            ease: ALPHA_EASE_NAMES.spatial,
            clearProps: 'transform,opacity',
            scrollTrigger: {
              trigger: el,
              start: 'top 90%',
              once: true,
            },
          }
        );
      });

      // 3. Architectural 1px hairline draw
      const lines = gsap.utils.toArray<HTMLElement>('.fx-line-draw', root);
      lines.forEach((line) => {
        gsap.fromTo(
          line,
          { scaleX: 0, transformOrigin: '0% 50%' },
          {
            scaleX: 1,
            duration: 0.95,
            ease: ALPHA_EASE_NAMES.editorial,
            clearProps: 'transform',
            scrollTrigger: {
              trigger: line,
              start: 'top 92%',
              once: true,
            },
          }
        );
      });

      // 4. Studio photography plate clip-path unveil
      const plates = gsap.utils.toArray<HTMLElement>('.fx-clip-plate', root);
      plates.forEach((plate) => {
        gsap.fromTo(
          plate,
          { clipPath: 'inset(6% 0% 6% 0%)', scale: 1.04 },
          {
            clipPath: 'inset(0% 0% 0% 0%)',
            scale: 1,
            duration: 1.05,
            ease: ALPHA_EASE_NAMES.spatial,
            clearProps: 'clipPath,transform',
            scrollTrigger: {
              trigger: plate,
              start: 'top 88%',
              once: true,
            },
          }
        );
      });

      // 5. Continuous Lenis-scrubbed vertical depth parallax on studio photography
      const parallaxNodes = gsap.utils.toArray<HTMLElement>('.fx-parallax', root);
      parallaxNodes.forEach((node) => {
        gsap.fromTo(
          node,
          { yPercent: -5 },
          {
            yPercent: 5,
            ease: 'none',
            scrollTrigger: {
              trigger: node.parentElement ?? node,
              start: 'top bottom',
              end: 'bottom top',
              scrub: true,
            },
          }
        );
      });

      // Re-measure ScrollTrigger bounds cleanly after lazy mount layout settles
      const raf = requestAnimationFrame(() => ScrollTrigger.refresh());
      return () => cancelAnimationFrame(raf);
    },
    { scope: rootRef, dependencies: [...deps] }
  );
}
