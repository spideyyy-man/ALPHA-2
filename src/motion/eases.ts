import gsap from 'gsap';
import { CustomEase } from 'gsap/CustomEase';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { SplitText } from 'gsap/SplitText';

let pluginsRegistered = false;

export const ALPHA_EASE_NAMES = {
  /** Curtain & route reveal — crisp acceleration into silk stop */
  curtain: 'alpha.curtain',
  /** Masked editorial headline / typography arrival */
  editorial: 'alpha.editorial',
  /** Architectural spatial glide / section reveal */
  spatial: 'alpha.spatial',
  /** Heavy architectural slab / floor / monolith mass (monotonic, zero overshoot) */
  massHeavy: 'alpha.massHeavy',
  /** Medium cabinet / sofa / console mass (monotonic, weighted deceleration) */
  massMedium: 'alpha.massMedium',
  /** Precision billet aluminum / small hardware placement */
  massLight: 'alpha.massLight',
  /** Camera orbital reframe */
  camera: 'alpha.camera',
} as const;

export const ALPHA_MOTION_CURVES = {
  curtain: [0.76, 0, 0.24, 1] as const,
  editorial: [0.16, 1, 0.3, 1] as const,
  micro: [0.22, 1, 0.36, 1] as const,
};

export function ensureGsapPlugins(): void {
  if (pluginsRegistered) return;
  pluginsRegistered = true;
  gsap.registerPlugin(ScrollTrigger, SplitText, CustomEase);

  try {
    CustomEase.create(ALPHA_EASE_NAMES.curtain, 'M0,0 C0.76,0 0.24,1 1,1');
    CustomEase.create(ALPHA_EASE_NAMES.editorial, 'M0,0 C0.16,1 0.3,1 1,1');
    CustomEase.create(ALPHA_EASE_NAMES.spatial, 'M0,0 C0.19,1 0.22,1 1,1');
    // Monotonic weighted curves (never overshoot 1.0, preventing floor/wall penetration)
    CustomEase.create(ALPHA_EASE_NAMES.massHeavy, 'M0,0 C0.12,0.02 0.14,0.92 0.56,0.985 0.78,1 0.92,1 1,1');
    CustomEase.create(ALPHA_EASE_NAMES.massMedium, 'M0,0 C0.18,0.04 0.18,0.88 0.54,0.975 0.76,1 0.9,1 1,1');
    CustomEase.create(ALPHA_EASE_NAMES.massLight, 'M0,0 C0.22,0.08 0.2,0.9 0.52,0.98 0.76,1 0.92,1 1,1');
    CustomEase.create(ALPHA_EASE_NAMES.camera, 'M0,0 C0.25,0.1 0.15,1 1,1');
  } catch {
    // Graceful fallback if CustomEase cannot initialize in constrained environments
  }
}

/**
 * Pure TypeScript monotonic mass evaluators mirroring the GSAP CustomEase profiles
 * for zero-allocation deterministic interpolation in R3F useFrame loops.
 */
export function evaluateMassEase(
  t: number,
  profile: 'heavy' | 'medium' | 'light' = 'medium'
): number {
  const c = Math.max(0, Math.min(1, t));
  if (profile === 'heavy') {
    // Heavy architectural slabs: decisive initial lift, long gravitational settle
    const inv = 1 - c;
    return 1 - inv * inv * inv * inv * inv;
  }
  if (profile === 'light') {
    // Precision small hardware: responsive glide into magnetic snap
    const inv = 1 - c;
    return 1 - inv * inv * inv;
  }
  // Medium furniture/cabinets: quartic weighted settle
  const inv = 1 - c;
  return 1 - inv * inv * inv * inv;
}

export { gsap, ScrollTrigger, SplitText, CustomEase };
