import React, { useRef } from 'react';
import { gsap } from './eases';
import { detectReducedMotion } from '../rendering/quality';

interface MagneticProps {
  children: React.ReactElement;
  /** Maximum pull distance in pixels (kept subtle: 6–12px for flagship precision) */
  strength?: number;
  className?: string;
}

/**
 * Tactile Awwwards magnetic wrapper for primary monolith CTAs.
 * Uses gsap.quickTo so pointer interaction runs off React state at 60fps.
 * Automatically disabled on touch devices and prefers-reduced-motion.
 */
export const Magnetic: React.FC<MagneticProps> = ({
  children,
  strength = 8,
  className = 'inline-flex',
}) => {
  const wrapRef = useRef<HTMLDivElement>(null);

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (e.pointerType !== 'mouse' || detectReducedMotion()) return;
    const el = wrapRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    const relX = (e.clientX - (rect.left + rect.width / 2)) / (rect.width / 2);
    const relY = (e.clientY - (rect.top + rect.height / 2)) / (rect.height / 2);
    gsap.to(el, {
      x: Math.max(-1, Math.min(1, relX)) * strength,
      y: Math.max(-1, Math.min(1, relY)) * strength,
      duration: 0.36,
      ease: 'power3.out',
      overwrite: 'auto',
    });
  };

  const handlePointerLeave = () => {
    const el = wrapRef.current;
    if (!el) return;
    gsap.to(el, {
      x: 0,
      y: 0,
      duration: 0.52,
      ease: 'elastic.out(1, 0.55)',
      overwrite: 'auto',
    });
  };

  return (
    <div
      ref={wrapRef}
      onPointerMove={handlePointerMove}
      onPointerLeave={handlePointerLeave}
      className={className}
    >
      {children}
    </div>
  );
};
