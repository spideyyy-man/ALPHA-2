import React, { useEffect, useRef, useState } from 'react';
import gsap from 'gsap';

export function setWorldCursor(label: string | null) {
  if (typeof window === 'undefined') return;
  window.dispatchEvent(
    new CustomEvent('alpha:cursor', { detail: { label } })
  );
}

export const Cursor: React.FC = () => {
  const ringRef = useRef<HTMLDivElement>(null);
  const [label, setLabel] = useState<string | null>(null);
  const [enabled, setEnabled] = useState(false);

  useEffect(() => {
    const fine = window.matchMedia('(pointer: fine)').matches;
    const reduced = window.matchMedia(
      '(prefers-reduced-motion: reduce)'
    ).matches;
    if (!fine || reduced) {
      setEnabled(false);
      return;
    }
    setEnabled(true);

    const el = ringRef.current;
    if (!el) return;

    const qx = gsap.quickTo(el, 'x', { duration: 0.24, ease: 'power3.out' });
    const qy = gsap.quickTo(el, 'y', { duration: 0.24, ease: 'power3.out' });

    const onMove = (e: PointerEvent) => {
      qx(e.clientX);
      qy(e.clientY);
    };

    const onCursorEvent = (e: Event) => {
      const ce = e as CustomEvent<{ label: string | null }>;
      setLabel(ce.detail?.label ?? null);
    };

    window.addEventListener('pointermove', onMove, { passive: true });
    window.addEventListener('alpha:cursor', onCursorEvent);

    return () => {
      window.removeEventListener('pointermove', onMove);
      window.removeEventListener('alpha:cursor', onCursorEvent);
    };
  }, []);

  if (!enabled) return null;

  return (
    <div
      ref={ringRef}
      aria-hidden="true"
      className="fixed top-0 left-0 z-[70] pointer-events-none -translate-x-1/2 -translate-y-1/2 transition-opacity duration-200"
      style={{ opacity: 0.95 }}
    >
      <div
        className={`flex items-center justify-center rounded-full border transition-all duration-200 ${
          label
            ? 'px-3 py-1 bg-[#0b0e13]/85 border-[#f2a33a] text-[#f2a33a]'
            : 'w-7 h-7 border-[#f1ece2]/35 bg-transparent'
        }`}
      >
        {label && (
          <span className="mono-label text-[9px] whitespace-nowrap">
            {label}
          </span>
        )}
      </div>
    </div>
  );
};
