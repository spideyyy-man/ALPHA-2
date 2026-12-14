import React, { createContext, useCallback, useContext, useEffect, useRef, useState } from 'react';
import { playRouteVeilCue } from '../audio/installationSound';
import { ensureGsapPlugins, gsap } from '../motion/eases';
import { resetScrollTopImmediate } from '../motion/motionEngine';
import { detectReducedMotion } from '../rendering/quality';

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
 * ALPHA 2.0 — Acoustic Sound-Wave Portal Transition.
 * Replaces generic black curtains with a 60fps perspective standing-wave tunnel:
 * concentric harmonic wavefront rings and phase-shifted frequency ribbons rush past
 * the camera as the visitor travels physically through the sound field between
 * Listening Space, Circular Spatial Gallery, and Product Monographs.
 */
export const RouteTransitionProvider: React.FC<RouteTransitionProviderProps> = ({ children }) => {
  const overlayRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const labelRef = useRef<HTMLSpanElement>(null);
  const freqRef = useRef<HTMLSpanElement>(null);
  const rafRef = useRef<number | null>(null);
  const commitTimerRef = useRef<number | null>(null);
  const [isTransitioning, setIsTransitioning] = useState(false);

  useEffect(() => {
    return () => {
      if (rafRef.current !== null) {
        cancelAnimationFrame(rafRef.current);
        rafRef.current = null;
      }
      if (commitTimerRef.current !== null) {
        window.clearTimeout(commitTimerRef.current);
        commitTimerRef.current = null;
      }
    };
  }, []);

  const transitionNavigate = useCallback(
    (onCommit: () => void, label?: string, direction: PortalDirection = 'in') => {
      ensureGsapPlugins();

      if (detectReducedMotion() || !overlayRef.current || !canvasRef.current) {
        onCommit();
        resetScrollTopImmediate();
        return;
      }

      if (rafRef.current !== null) {
        cancelAnimationFrame(rafRef.current);
        rafRef.current = null;
      }
      if (commitTimerRef.current !== null) {
        window.clearTimeout(commitTimerRef.current);
        commitTimerRef.current = null;
      }

      const overlay = overlayRef.current;
      const canvas = canvasRef.current;
      const ctx = canvas.getContext('2d');
      if (!ctx) {
        onCommit();
        resetScrollTopImmediate();
        return;
      }

      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const w = window.innerWidth;
      const h = window.innerHeight;
      canvas.width = Math.round(w * dpr);
      canvas.height = Math.round(h * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

      if (labelRef.current) {
        labelRef.current.textContent = label || 'ALPHA';
      }

      overlay.style.display = 'flex';
      setIsTransitioning(true);
      playRouteVeilCue(direction);

      const totalSec = 0.92;
      const commitAt = 0.42;
      let elapsedSec = 0;
      let lastMs = performance.now();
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
        // Reset frame clock right after synchronous route mount so WebGL compilation never skips wave emergence
        lastMs = performance.now();
        if (elapsedSec < totalSec * commitAt) {
          elapsedSec = totalSec * commitAt;
        }
      };

      // Hard wall-clock guarantee: route always commits within 380ms even if tab RAF is throttled
      commitTimerRef.current = window.setTimeout(commitRouteOnce, 380);
      const hardFinishTimer = window.setTimeout(() => {
        commitRouteOnce();
        if (rafRef.current !== null) {
          cancelAnimationFrame(rafRef.current);
          rafRef.current = null;
        }
        ctx.clearRect(0, 0, w, h);
        overlay.style.display = 'none';
        setIsTransitioning(false);
      }, 1600);

      const dirSign = direction === 'in' ? 1 : -1;

      const renderWavePortal = (nowMs: number) => {
        const dt = Math.min(0.065, Math.max(0.008, (nowMs - lastMs) / 1000));
        lastMs = nowMs;
        elapsedSec = Math.min(totalSec, elapsedSec + dt);
        const rawT = elapsedSec / totalSec;

        // Smooth bell envelope: builds rapidly into acoustic veil, holds peak through WebGL mount, dissolves cleanly
        const veilAlpha =
          rawT < 0.34
            ? gsap.parseEase('power3.out')(rawT / 0.34)
            : rawT < 0.56
              ? 1
              : 1 - gsap.parseEase('power3.inOut')((rawT - 0.56) / 0.44);

        // Energy curve drives harmonic amplitude & ring rush velocity
        const energy = Math.sin(rawT * Math.PI);
        const travel = gsap.parseEase('power2.inOut')(rawT) * 2.6 * dirSign;

        if (!committed && rawT >= commitAt) {
          commitRouteOnce();
        }

        ctx.clearRect(0, 0, w, h);

        // 1. Deep Obsidian Acoustic Field Backing
        ctx.fillStyle = `rgba(8, 9, 12, ${(veilAlpha * 0.97).toFixed(3)})`;
        ctx.fillRect(0, 0, w, h);

        const cx = w * 0.5;
        const cy = h * 0.5;
        const maxRadius = Math.hypot(cx, cy) * 1.18;

        // 2. Subtle Radial Acoustic Aperture Depth Gradient (restrained optical presence)
        const radGrad = ctx.createRadialGradient(cx, cy, 0, cx, cy, maxRadius * 0.72);
        radGrad.addColorStop(0, `rgba(66, 99, 255, ${(energy * 0.16).toFixed(3)})`);
        radGrad.addColorStop(0.42, `rgba(38, 198, 218, ${(energy * 0.08).toFixed(3)})`);
        radGrad.addColorStop(1, 'rgba(8, 9, 12, 0)');
        ctx.fillStyle = radGrad;
        ctx.fillRect(0, 0, w, h);

        // 3. 16 Perspective Harmonic Sound-Wave Rings rushing through Z-space
        const ringCount = 16;
        const segments = 96;
        const phaseBase = rawT * 10.5;

        for (let r = 0; r < ringCount; r++) {
          let depth = (r / ringCount + travel) % 1;
          if (depth < 0) depth += 1;

          // Perspective foreshortening: rings accelerate smoothly as they pass camera plane
          const persp = Math.pow(depth, 2.05);
          const baseRadius = 22 + persp * maxRadius;
          const ringFade = Math.sin(depth * Math.PI) * veilAlpha;
          if (ringFade < 0.015) continue;

          const harmonicAmp = (0.024 + energy * 0.056) * (0.45 + persp * 0.85);
          const isAccentRing = r % 3 === 0;

          ctx.beginPath();
          for (let s = 0; s <= segments; s++) {
            const theta = (s / segments) * Math.PI * 2;
            const mod =
              0.55 * Math.sin(theta * 3 + phaseBase + r * 0.65) +
              0.30 * Math.sin(theta * 5 - phaseBase * 1.3 + r * 1.1) +
              0.15 * Math.sin(theta * 8 + phaseBase * 0.8);
            const rad = baseRadius * (1 + mod * harmonicAmp);
            const x = cx + Math.cos(theta) * rad * 1.06;
            const y = cy + Math.sin(theta) * rad * 0.92;
            if (s === 0) ctx.moveTo(x, y);
            else ctx.lineTo(x, y);
          }
          ctx.closePath();

          if (isAccentRing) {
            ctx.strokeStyle = `rgba(38, 198, 218, ${(ringFade * 0.56).toFixed(3)})`;
            ctx.lineWidth = 1.25 + persp * 1.1;
          } else {
            ctx.strokeStyle = `rgba(243, 244, 246, ${(ringFade * (0.20 + persp * 0.32)).toFixed(3)})`;
            ctx.lineWidth = 0.85 + persp * 0.95;
          }
          ctx.stroke();
        }

        // 4. 5 Layered Horizontal Standing-Wave Oscilloscope Ribbons across Center Focal Axis
        const ribbons = [
          { color: 'rgba(66, 99, 255, 0.52)', freq: 2.2, speed: 10.5, amp: 66, width: 1.45 },
          { color: 'rgba(38, 198, 218, 0.62)', freq: 3.1, speed: -8.8, amp: 50, width: 1.35 },
          { color: 'rgba(243, 244, 246, 0.90)', freq: 4.0, speed: 12.2, amp: 34, width: 1.65 },
          { color: 'rgba(243, 244, 246, 0.34)', freq: 6.2, speed: -14.0, amp: 22, width: 0.95 },
          { color: 'rgba(243, 244, 246, 0.20)', freq: 8.5, speed: 16.5, amp: 14, width: 0.75 },
        ];

        const steps = 110;
        for (let b = 0; b < ribbons.length; b++) {
          const rb = ribbons[b];
          ctx.beginPath();
          for (let i = 0; i <= steps; i++) {
            const u = i / steps;
            const x = u * w;
            const hann = Math.sin(u * Math.PI);
            const windowGain = hann * hann;
            const wave =
              Math.sin(u * Math.PI * 2 * rb.freq + rawT * rb.speed * dirSign) * 0.68 +
              Math.sin(u * Math.PI * 2 * (rb.freq * 1.85) - rawT * rb.speed * 0.7 * dirSign) * 0.32;
            const y = cy + wave * rb.amp * energy * windowGain;
            if (i === 0) ctx.moveTo(x, y);
            else ctx.lineTo(x, y);
          }
          ctx.globalAlpha = veilAlpha;
          ctx.strokeStyle = rb.color;
          ctx.lineWidth = rb.width;
          ctx.stroke();
        }
        ctx.globalAlpha = 1;

        // 5. Sync crisp frequency readout & destination label opacity
        if (labelRef.current) {
          labelRef.current.style.opacity = Math.pow(energy, 0.55).toFixed(3);
          labelRef.current.style.transform = `translate3d(0, ${((0.5 - rawT) * 14 * dirSign).toFixed(1)}px, 0)`;
        }
        if (freqRef.current) {
          const liveHz = Math.round(40 + energy * 172);
          freqRef.current.textContent = `${liveHz} HZ`;
          freqRef.current.style.opacity = (Math.pow(energy, 0.65) * 0.85).toFixed(3);
        }

        if (rawT < 1) {
          rafRef.current = requestAnimationFrame(renderWavePortal);
        } else {
          window.clearTimeout(hardFinishTimer);
          ctx.clearRect(0, 0, w, h);
          overlay.style.display = 'none';
          rafRef.current = null;
          setIsTransitioning(false);
        }
      };

      // Paint initial frame synchronously so the wave tunnel appears at 0ms with zero blank frame!
      renderWavePortal(lastMs + 16);
      rafRef.current = requestAnimationFrame(renderWavePortal);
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
        className="pointer-events-none fixed inset-0 z-[92] flex flex-col items-center justify-center"
      >
        <canvas ref={canvasRef} className="absolute inset-0 h-full w-full" />
        <div className="relative z-10 flex flex-col items-center gap-2 text-center">
          <span
            ref={freqRef}
            className="font-mono-tech text-[10px] uppercase tracking-[0.32em] text-[#26C6DA]"
          >
            40 HZ
          </span>
          <span
            ref={labelRef}
            className="font-mono-tech text-[11.5px] uppercase tracking-[0.34em] text-[#F3F4F6]"
          >
            ALPHA
          </span>
        </div>
      </div>
    </RouteTransitionContext.Provider>
  );
};
