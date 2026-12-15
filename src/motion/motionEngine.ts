import Lenis from 'lenis';
import { ensureGsapPlugins, gsap, ScrollTrigger } from './eases';
import { detectReducedMotion } from '../rendering/quality';

export interface PointerBus {
  /** Normalized cursor X in [-1, 1], left to right */
  x: number;
  /** Normalized cursor Y in [-1, 1], bottom to top */
  y: number;
  /** Critically damped normalized X for 3D camera & light specular parallax */
  smoothX: number;
  /** Critically damped normalized Y for 3D camera & light specular parallax */
  smoothY: number;
  /** Viewport clientX in pixels */
  rawX: number;
  /** Viewport clientY in pixels */
  rawY: number;
  /** True after first fine pointer movement */
  active: boolean;
}

export interface ScrollMotionState {
  scrollY: number;
  progress: number;
  velocity: number;
  smoothVelocity: number;
  direction: -1 | 0 | 1;
}

export const pointerBus: PointerBus = {
  x: 0,
  y: 0,
  smoothX: 0,
  smoothY: 0,
  rawX: -120,
  rawY: -120,
  active: false,
};

export const scrollMotionState: ScrollMotionState = {
  scrollY: 0,
  progress: 0,
  velocity: 0,
  smoothVelocity: 0,
  direction: 0,
};

let lenisInstance: Lenis | null = null;
let initialized = false;
let pauseRefCount = 0;
let lastUserInputTs = 0;
let lastNativeScrollY = 0;
let tickerCallback: ((time: number) => void) | null = null;
const scrollSubscribers = new Set<(state: ScrollMotionState) => void>();

function notifyScrollSubscribers(): void {
  scrollSubscribers.forEach((fn) => fn(scrollMotionState));
}

export function subscribeScrollMotion(fn: (state: ScrollMotionState) => void): () => void {
  scrollSubscribers.add(fn);
  return () => {
    scrollSubscribers.delete(fn);
  };
}

export function syncLenisBounds(): void {
  lenisInstance?.resize();
}

function computeDocProgress(scrollY: number): number {
  if (typeof document === 'undefined' || typeof window === 'undefined') return 0;
  const maxScroll = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
  return Math.max(0, Math.min(1, scrollY / maxScroll));
}

export function initMotionEngine(): () => void {
  ensureGsapPlugins();

  if (typeof window === 'undefined' || initialized) {
    return () => {};
  }
  initialized = true;

  const reduced = detectReducedMotion();

  if (!reduced) {
    lenisInstance = new Lenis({
      autoRaf: false,
      lerp: 0.064,
      smoothWheel: true,
      syncTouch: false,
      wheelMultiplier: 0.92,
      touchMultiplier: 1.3,
    });

    lenisInstance.on('scroll', (e) => {
      scrollMotionState.scrollY = e.scroll;
      scrollMotionState.progress = computeDocProgress(e.scroll);
      scrollMotionState.velocity = e.velocity;
      scrollMotionState.direction = (e.direction as -1 | 0 | 1) || 0;
      notifyScrollSubscribers();
      ScrollTrigger.update();
    });
  }

  const onUserWheelOrTouch = () => {
    lastUserInputTs = performance.now();
  };

  const onNativeScroll = () => {
    const y = window.scrollY;
    const now = performance.now();
    const isProgrammaticJump = now - lastUserInputTs > 180;

    if (lenisInstance) {
      // CRITICAL: Never kill Lenis while Lenis itself is smoothly coasting (`lenisInstance.isSmooth === true`)!
      // Only sync external programmatic `window.scrollTo()` jumps (e.g., anchor jump or Playwright tests)
      // when Lenis is NOT actively smoothing user wheel momentum.
      if (!lenisInstance.isSmooth) {
        const animDelta = Math.abs(y - lenisInstance.animatedScroll);
        const targetDelta = Math.abs(y - lenisInstance.targetScroll);
        if (isProgrammaticJump && (animDelta > 20 || targetDelta > 20)) {
          lenisInstance.scrollTo(y, { immediate: true, force: true });
          scrollMotionState.scrollY = y;
          scrollMotionState.progress = computeDocProgress(y);
          scrollMotionState.velocity = 0;
          scrollMotionState.smoothVelocity = 0;
          notifyScrollSubscribers();
          ScrollTrigger.update();
        }
      }
    } else {
      const delta = y - lastNativeScrollY;
      scrollMotionState.scrollY = y;
      scrollMotionState.progress = computeDocProgress(y);
      scrollMotionState.velocity = isProgrammaticJump ? 0 : delta;
      scrollMotionState.direction = delta > 0 ? 1 : delta < 0 ? -1 : 0;
      notifyScrollSubscribers();
      ScrollTrigger.update();
    }
    lastNativeScrollY = y;
  };

  const onPointerMove = (e: PointerEvent) => {
    if (e.pointerType === 'touch') return;
    const w = Math.max(1, window.innerWidth);
    const h = Math.max(1, window.innerHeight);
    pointerBus.rawX = e.clientX;
    pointerBus.rawY = e.clientY;
    pointerBus.x = (e.clientX / w) * 2 - 1;
    pointerBus.y = -((e.clientY / h) * 2 - 1);
    pointerBus.active = true;
  };

  const onPointerLeave = () => {
    pointerBus.x = 0;
    pointerBus.y = 0;
  };

  window.addEventListener('wheel', onUserWheelOrTouch, { passive: true });
  window.addEventListener('touchstart', onUserWheelOrTouch, { passive: true });
  window.addEventListener('scroll', onNativeScroll, { passive: true });
  window.addEventListener('pointermove', onPointerMove, { passive: true });
  window.addEventListener('pointerleave', onPointerLeave, { passive: true });

  gsap.ticker.lagSmoothing(0);
  tickerCallback = (timeSec: number) => {
    if (lenisInstance) {
      lenisInstance.raf(timeSec * 1000);
    }
    // Smooth pointer parallax bus at zero GC cost
    pointerBus.smoothX += (pointerBus.x - pointerBus.smoothX) * 0.075;
    pointerBus.smoothY += (pointerBus.y - pointerBus.smoothY) * 0.075;
    // Smooth scroll velocity envelope for FOV / roll / typographic skew
    scrollMotionState.smoothVelocity +=
      (scrollMotionState.velocity - scrollMotionState.smoothVelocity) * 0.12;
    if (Math.abs(scrollMotionState.smoothVelocity) < 0.005) {
      scrollMotionState.smoothVelocity = 0;
    }
    if (!lenisInstance) {
      scrollMotionState.velocity *= 0.84;
    }
  };
  gsap.ticker.add(tickerCallback);

  return () => {
    if (tickerCallback) {
      gsap.ticker.remove(tickerCallback);
      tickerCallback = null;
    }
    window.removeEventListener('wheel', onUserWheelOrTouch);
    window.removeEventListener('touchstart', onUserWheelOrTouch);
    window.removeEventListener('scroll', onNativeScroll);
    window.removeEventListener('pointermove', onPointerMove);
    window.removeEventListener('pointerleave', onPointerLeave);
    lenisInstance?.destroy();
    lenisInstance = null;
    initialized = false;
  };
}

export function getLenis(): Lenis | null {
  return lenisInstance;
}

export function pauseSmoothScroll(): void {
  pauseRefCount += 1;
  if (pauseRefCount === 1) {
    lenisInstance?.stop();
  }
}

export function resumeSmoothScroll(): void {
  pauseRefCount = Math.max(0, pauseRefCount - 1);
  if (pauseRefCount === 0) {
    lenisInstance?.start();
  }
}

export function scrollToY(
  targetY: number,
  options?: { immediate?: boolean; duration?: number }
): void {
  if (typeof window === 'undefined') return;
  const reduced = detectReducedMotion();
  if (options?.immediate || reduced || !lenisInstance) {
    if (lenisInstance) {
      lenisInstance.scrollTo(targetY, { immediate: true, force: true });
    }
    window.scrollTo({ top: targetY, behavior: 'auto' });
    scrollMotionState.scrollY = targetY;
    scrollMotionState.progress = computeDocProgress(targetY);
    scrollMotionState.velocity = 0;
    scrollMotionState.smoothVelocity = 0;
    ScrollTrigger.update();
    return;
  }

  lenisInstance.scrollTo(targetY, {
    duration: options?.duration ?? 1.1,
    easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
  });
}

export function resetScrollTopImmediate(): void {
  scrollToY(0, { immediate: true });
  // Resize Lenis bounds after route change settles
  requestAnimationFrame(() => {
    lenisInstance?.resize();
    ScrollTrigger.refresh();
  });
}
