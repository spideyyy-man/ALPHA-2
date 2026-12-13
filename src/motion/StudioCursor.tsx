import React, { useEffect, useRef } from 'react';
import { gsap } from './eases';
import { pointerBus } from './motionEngine';
import { detectReducedMotion } from '../rendering/quality';

/**
 * Restrained Awwwards Studio Reticle Cursor (desktop fine pointers only).
 * Expands into a hairline monogram badge when hovering elements marked with
 * `data-cursor="DRAG" | "VIEW" | "INSPECT" | "360°"`.
 * Pure DOM + gsap.ticker updates (zero React re-renders).
 */
export const StudioCursor: React.FC = () => {
  const dotRef = useRef<HTMLDivElement>(null);
  const ringRef = useRef<HTMLDivElement>(null);
  const labelRef = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    if (typeof window === 'undefined') return;
    if (detectReducedMotion()) return;
    const isFinePointer = window.matchMedia?.('(pointer: fine) and (hover: hover)').matches;
    if (!isFinePointer) return;

    const dot = dotRef.current;
    const ring = ringRef.current;
    const label = labelRef.current;
    if (!dot || !ring || !label) return;

    let ringX = -120;
    let ringY = -120;
    let currentLabel = '';
    let visible = false;

    const updateModeFromTarget = (target: EventTarget | null) => {
      if (!(target instanceof Element)) return;
      const cursorEl = target.closest('[data-cursor]') as HTMLElement | null;
      const nextLabel = cursorEl?.getAttribute('data-cursor') || '';
      const isInteractive = Boolean(
        nextLabel || target.closest('a, button, [role="button"], input, select')
      );

      if (nextLabel !== currentLabel) {
        currentLabel = nextLabel;
        label.textContent = nextLabel;
      }

      if (nextLabel) {
        gsap.to(ring, {
          width: 68,
          height: 68,
          borderColor: 'rgba(243, 244, 246, 0.52)',
          backgroundColor: 'rgba(8, 9, 12, 0.72)',
          duration: 0.28,
          ease: 'power3.out',
          overwrite: 'auto',
        });
        gsap.to(label, { opacity: 1, scale: 1, duration: 0.22, overwrite: 'auto' });
        gsap.to(dot, { opacity: 0, duration: 0.16, overwrite: 'auto' });
      } else if (isInteractive) {
        gsap.to(ring, {
          width: 34,
          height: 34,
          borderColor: 'rgba(243, 244, 246, 0.45)',
          backgroundColor: 'rgba(243, 244, 246, 0.06)',
          duration: 0.24,
          ease: 'power3.out',
          overwrite: 'auto',
        });
        gsap.to(label, { opacity: 0, scale: 0.85, duration: 0.16, overwrite: 'auto' });
        gsap.to(dot, { opacity: 0.9, duration: 0.16, overwrite: 'auto' });
      } else {
        gsap.to(ring, {
          width: 24,
          height: 24,
          borderColor: 'rgba(243, 244, 246, 0.22)',
          backgroundColor: 'rgba(8, 9, 12, 0)',
          duration: 0.28,
          ease: 'power3.out',
          overwrite: 'auto',
        });
        gsap.to(label, { opacity: 0, scale: 0.85, duration: 0.16, overwrite: 'auto' });
        gsap.to(dot, { opacity: 0.85, duration: 0.16, overwrite: 'auto' });
      }
    };

    const onPointerOver = (e: PointerEvent) => {
      if (e.pointerType !== 'mouse') return;
      updateModeFromTarget(e.target);
    };

    const onPointerLeaveDoc = () => {
      visible = false;
      gsap.to([dot, ring], { opacity: 0, duration: 0.2, overwrite: 'auto' });
    };

    const tick = () => {
      if (!pointerBus.active) return;
      if (!visible) {
        visible = true;
        ringX = pointerBus.rawX;
        ringY = pointerBus.rawY;
        gsap.to(ring, { opacity: 1, duration: 0.24, overwrite: 'auto' });
        gsap.to(dot, { opacity: currentLabel ? 0 : 0.85, duration: 0.24, overwrite: 'auto' });
      }
      ringX += (pointerBus.rawX - ringX) * 0.16;
      ringY += (pointerBus.rawY - ringY) * 0.16;
      dot.style.transform = `translate3d(${pointerBus.rawX}px, ${pointerBus.rawY}px, 0) translate(-50%, -50%)`;
      ring.style.transform = `translate3d(${ringX}px, ${ringY}px, 0) translate(-50%, -50%)`;
    };

    window.addEventListener('pointerover', onPointerOver, { passive: true });
    document.addEventListener('mouseleave', onPointerLeaveDoc, { passive: true });
    gsap.ticker.add(tick);

    return () => {
      window.removeEventListener('pointerover', onPointerOver);
      document.removeEventListener('mouseleave', onPointerLeaveDoc);
      gsap.ticker.remove(tick);
    };
  }, []);

  return (
    <div
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-[95] hidden lg:block"
    >
      <div
        ref={dotRef}
        className="fixed left-0 top-0 h-1.5 w-1.5 rounded-full bg-[#F3F4F6] opacity-0 will-change-transform"
      />
      <div
        ref={ringRef}
        className="fixed left-0 top-0 flex h-6 w-6 items-center justify-center rounded-full border border-[#F3F4F6]/25 opacity-0 backdrop-blur-[1px] will-change-transform"
      >
        <span
          ref={labelRef}
          className="font-mono-tech text-[9px] tracking-[0.2em] text-[#F3F4F6] opacity-0"
        />
      </div>
    </div>
  );
};
