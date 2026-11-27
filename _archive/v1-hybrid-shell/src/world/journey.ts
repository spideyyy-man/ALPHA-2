import * as THREE from 'three';
import { ALPHA_PRODUCTS, getProductBounds } from '../data/productData';

export type StationId =
  | 'silence'
  | 'monolith'
  | 'worlds'
  | 'exhibition'
  | 'atelier';

export type StudioViewPreset =
  | 'hero'
  | 'angle'
  | 'driver'
  | 'rear'
  | 'cutaway';

export const STATIONS = [
  { id: 'silence', code: '01', label: 'Intro', start: 0, end: 0.068, rest: 0.0 },
  { id: 'monolith', code: '02', label: 'Flagship', start: 0.068, end: 0.3, rest: 0.22 },
  { id: 'worlds', code: '03', label: 'Worlds', start: 0.3, end: 0.62, rest: 0.34 },
  { id: 'exhibition', code: '04', label: 'Collection', start: 0.62, end: 0.84, rest: 0.628 },
  { id: 'atelier', code: '05', label: 'Studio', start: 0.84, end: 1.0, rest: 0.905 },
] as const;

export interface CameraPose {
  pos: THREE.Vector3;
  target: THREE.Vector3;
  fov: number;
  roll?: number;
}

export const EXHIBITION_START = 0.62;
export const EXHIBITION_END = 0.84;
export const EXHIBITION_SPAN = EXHIBITION_END - EXHIBITION_START;
export const EXHIBITION_CENTER = new THREE.Vector3(0, 0, -52);
export const EXHIBITION_PLINTH_RADIUS = 6.6;

export const WORLDS_START = 0.3;
export const WORLDS_END = 0.62;
export const WORLDS_SPAN = WORLDS_END - WORLDS_START;

export const FLAGSHIP_START = 0.0;
export const FLAGSHIP_END = 0.3;
export const FLAGSHIP_SPAN = FLAGSHIP_END - FLAGSHIP_START;

function smootherstep(x: number): number {
  const t = Math.max(0, Math.min(1, x));
  return t * t * t * (t * (t * 6 - 15) + 10);
}

function subProgress(u: number, u0: number, u1: number): number {
  return smootherstep((u - u0) / Math.max(1e-5, u1 - u0));
}

function lerpVec3(
  out: THREE.Vector3,
  a: [number, number, number],
  b: [number, number, number],
  t: number
) {
  out.set(
    THREE.MathUtils.lerp(a[0], b[0], t),
    THREE.MathUtils.lerp(a[1], b[1], t),
    THREE.MathUtils.lerp(a[2], b[2], t)
  );
}

/**
 * Normalized Flagship local progress u in [0..1] across global progress p in [0.00..0.30].
 */
export function flagshipLocalProgress(p: number): number {
  return Math.max(0, Math.min(1, (p - FLAGSHIP_START) / FLAGSHIP_SPAN));
}

/**
 * 10-Frame Engineered Flagship Luxury Showroom Camera Choreography (u = 0.00..1.00)
 * - 0.00..0.12: Frame 01 — Existing Hero Preservation (Monolith 01 at [0, 2.38, 16.4])
 * - 0.12..0.23: Frame 02 — Showroom Expansion (pullback + gradual architectural room reveal)
 * - 0.23..0.36: Frame 03 — Reference Duo Audiophile Reveal (left listening bay [-3.85, 1.72, -1.85])
 * - 0.36..0.46: Frame 04 — Reference Duo Material & Craftsmanship Inspection (3-part close-up & orbit)
 * - 0.46..0.59: Frame 05 — Arc Cinema Bar Cinematic Reveal (right cinema bay [+3.95, 1.26, -1.85])
 * - 0.59..0.69: Frame 06 — Arc Cinema Bar Horizontal Inspection (3-part lateral glide & return)
 * - 0.69..0.84: Frame 07 — Three Flagships Master Showroom Composition (all 3 flagships framed)
 * - 0.84..0.93: Frame 08 & 09 — Brand Statement & Interactive Discovery ("Three expressions. One pursuit of sound.")
 * - 0.93..1.00: Frame 10 — Architectural Portal Exit Transition into Explorer World
 */
export function getFlagshipPose(
  uRaw: number,
  out: CameraPose,
  isMobile = false
): CameraPose {
  const u = Math.max(0, Math.min(1, uRaw));

  const P_HERO: [number, number, number] = [0, 2.38, 16.4];
  const T_HERO: [number, number, number] = [0, 2.42, 0];

  const P_PULLBACK: [number, number, number] = [0.22, 2.48, 17.55]; // ~7% measured pullback
  const T_PULLBACK: [number, number, number] = [0, 2.4, -0.15];

  const P_ROOM: [number, number, number] = [0.42, 2.42, 11.2];
  const T_ROOM: [number, number, number] = [0, 2.28, -0.45];

  const P_DUO_REV: [number, number, number] = [-3.95, 2.02, 3.65];
  const T_DUO_REV: [number, number, number] = [-5.15, 1.72, -2.0];

  const P_DUO_CLOSE: [number, number, number] = [-4.25, 1.92, 2.85];
  const T_DUO_CLOSE: [number, number, number] = [-5.15, 1.76, -2.0];

  const P_DUO_ORBIT: [number, number, number] = [-3.55, 1.88, 2.75];
  const T_DUO_ORBIT: [number, number, number] = [-5.18, 1.76, -2.0];

  const P_ARC_REV: [number, number, number] = [4.05, 1.74, 3.55];
  const T_ARC_REV: [number, number, number] = [5.25, 1.24, -2.0];

  const P_ARC_LEFT: [number, number, number] = [4.05, 1.6, 2.65];
  const T_ARC_LEFT: [number, number, number] = [4.8, 1.22, -2.0];

  const P_ARC_RIGHT: [number, number, number] = [5.15, 1.6, 2.65];
  const T_ARC_RIGHT: [number, number, number] = [5.75, 1.22, -2.0];

  const P_TRIO: [number, number, number] = [0.0, 2.55, 13.6];
  const T_TRIO: [number, number, number] = [0.0, 2.75, -0.8];

  const P_BRAND: [number, number, number] = [0.0, 2.68, 14.1];
  const T_BRAND: [number, number, number] = [0.0, 2.85, -0.8];

  const P_EXIT: [number, number, number] = [11.2, 2.55, -21.5];
  const T_EXIT: [number, number, number] = [17.4, 1.4, -33.2];

  out.roll = 0;

  if (u <= 0.12) {
    // FRAME 01: Existing Flagship Hero Preservation (zero extra zoom or orbit)
    out.pos.set(...P_HERO);
    out.target.set(...T_HERO);
    out.fov = 34;
  } else if (u <= 0.23) {
    // FRAME 02: Showroom Expansion (25% pullback, 45% room depth reveal, 30% settle)
    const localU = (u - 0.12) / (0.23 - 0.12);
    if (localU <= 0.28) {
      const t = subProgress(localU, 0, 0.28);
      lerpVec3(out.pos, P_HERO, P_PULLBACK, t);
      lerpVec3(out.target, T_HERO, T_PULLBACK, t);
      out.fov = THREE.MathUtils.lerp(34, 35, t);
    } else {
      const t = subProgress(localU, 0.28, 1.0);
      lerpVec3(out.pos, P_PULLBACK, P_ROOM, t);
      lerpVec3(out.target, T_PULLBACK, T_ROOM, t);
      out.fov = THREE.MathUtils.lerp(35, 36.5, t);
    }
  } else if (u <= 0.36) {
    // FRAME 03: Reference Duo Audiophile Reveal
    const t = subProgress(u, 0.23, 0.36);
    lerpVec3(out.pos, P_ROOM, P_DUO_REV, t);
    lerpVec3(out.target, T_ROOM, T_DUO_REV, t);
    out.fov = THREE.MathUtils.lerp(36.5, 35, t);
  } else if (u <= 0.46) {
    // FRAME 04: Reference Duo Material & Craftsmanship Inspection (20% enter, 55% detail orbit, 25% return)
    const localU = (u - 0.36) / (0.46 - 0.36);
    if (localU <= 0.2) {
      const t = subProgress(localU, 0, 0.2);
      lerpVec3(out.pos, P_DUO_REV, P_DUO_CLOSE, t);
      lerpVec3(out.target, T_DUO_REV, T_DUO_CLOSE, t);
      out.fov = THREE.MathUtils.lerp(35, 34, t);
    } else if (localU <= 0.75) {
      const t = subProgress(localU, 0.2, 0.75);
      lerpVec3(out.pos, P_DUO_CLOSE, P_DUO_ORBIT, t);
      lerpVec3(out.target, T_DUO_CLOSE, T_DUO_ORBIT, t);
      out.fov = 34;
    } else {
      const t = subProgress(localU, 0.75, 1.0);
      lerpVec3(out.pos, P_DUO_ORBIT, P_DUO_REV, t);
      lerpVec3(out.target, T_DUO_ORBIT, T_DUO_REV, t);
      out.fov = THREE.MathUtils.lerp(34, 35, t);
    }
  } else if (u <= 0.59) {
    // FRAME 05: Arc Cinema Bar Cinematic Reveal
    const t = subProgress(u, 0.46, 0.59);
    lerpVec3(out.pos, P_DUO_REV, P_ARC_REV, t);
    lerpVec3(out.target, T_DUO_REV, T_ARC_REV, t);
    out.fov = 35;
  } else if (u <= 0.69) {
    // FRAME 06: Arc Cinema Bar Horizontal Inspection (20% enter, 55% horizontal traverse, 25% return)
    const localU = (u - 0.59) / (0.69 - 0.59);
    if (localU <= 0.2) {
      const t = subProgress(localU, 0, 0.2);
      lerpVec3(out.pos, P_ARC_REV, P_ARC_LEFT, t);
      lerpVec3(out.target, T_ARC_REV, T_ARC_LEFT, t);
      out.fov = THREE.MathUtils.lerp(35, 34, t);
    } else if (localU <= 0.75) {
      const t = subProgress(localU, 0.2, 0.75);
      lerpVec3(out.pos, P_ARC_LEFT, P_ARC_RIGHT, t);
      lerpVec3(out.target, T_ARC_LEFT, T_ARC_RIGHT, t);
      out.fov = 34;
    } else {
      const t = subProgress(localU, 0.75, 1.0);
      lerpVec3(out.pos, P_ARC_RIGHT, P_ARC_REV, t);
      lerpVec3(out.target, T_ARC_RIGHT, T_ARC_REV, t);
      out.fov = THREE.MathUtils.lerp(34, 35, t);
    }
  } else if (u <= 0.84) {
    // FRAME 07: Three Flagships Master Showroom Composition (slow pullback + stable viewing hold)
    const localU = (u - 0.69) / (0.84 - 0.69);
    const t = subProgress(Math.min(1, localU / 0.62), 0, 1);
    lerpVec3(out.pos, P_ARC_REV, P_TRIO, t);
    lerpVec3(out.target, T_ARC_REV, T_TRIO, t);
    out.fov = THREE.MathUtils.lerp(35, 42, t);
  } else if (u <= 0.93) {
    // FRAME 08 & 09: ALPHA Brand Statement & Interactive Discovery
    const t = subProgress(u, 0.84, 0.93);
    lerpVec3(out.pos, P_TRIO, P_BRAND, t);
    lerpVec3(out.target, T_TRIO, T_BRAND, t);
    out.fov = 42;
  } else {
    // FRAME 10: Architectural Portal Exit Transition into Explorer World
    const t = subProgress(u, 0.93, 1.0);
    lerpVec3(out.pos, P_BRAND, P_EXIT, t);
    lerpVec3(out.target, T_BRAND, T_EXIT, t);
    out.fov = THREE.MathUtils.lerp(42, 39, t);
  }

  if (isMobile) {
    if (u <= 0.23) {
      out.target.y -= 0.48;
      out.pos.z += 1.6;
      out.fov += 7;
    } else {
      out.pos.z += 0.9;
      out.target.y -= 0.35;
      out.fov += 10;
    }
  }

  return out;
}

/**
 * FRAME 09: Dedicated Flagship Showroom Click Inspection Camera Pose (calculated from actual model bounds)
 */
export function getFlagshipInspectPose(
  productId: string,
  out: CameraPose,
  isMobile = false
): CameraPose {
  const mobileShiftY = isMobile ? -0.35 : 0;
  if (productId === 'alpha-studio-duo') {
    out.pos.set(isMobile ? -4.8 : -3.85, 1.92, isMobile ? 3.55 : 2.95);
    out.target.set(isMobile ? -5.15 : -4.75, 1.72 + mobileShiftY, -2.0);
    out.fov = isMobile ? 42 : 34;
  } else if (productId === 'alpha-arc-atmos') {
    out.pos.set(isMobile ? 4.95 : 4.05, 1.66, isMobile ? 3.45 : 2.85);
    out.target.set(isMobile ? 5.25 : 5.45, 1.24 + mobileShiftY, -2.0);
    out.fov = isMobile ? 42 : 34;
  } else {
    // alpha-monolith-01
    out.pos.set(isMobile ? 0.35 : 2.1, 2.45, isMobile ? 11.2 : 9.6);
    out.target.set(isMobile ? 0 : 0.65, 2.35 + mobileShiftY, 0);
    out.fov = isMobile ? 40 : 34;
  }
  out.roll = 0;
  return out;
}

const EXHIBIT_REST_MIN = EXHIBITION_START + 0.008; // 0.628 (well inside exhibition)
const EXHIBIT_REST_MAX = EXHIBITION_END - 0.018;   // 0.822 (never crosses 0.84 Studio boundary)
const EXHIBIT_REST_SPAN = EXHIBIT_REST_MAX - EXHIBIT_REST_MIN;

/**
 * Continuous progress-to-product coordinate [0..7] inside Collections Gallery.
 */
export function exhibitProgressAt(p: number): number {
  const clamped = Math.max(EXHIBIT_REST_MIN, Math.min(EXHIBIT_REST_MAX, p));
  return ((clamped - EXHIBIT_REST_MIN) / EXHIBIT_REST_SPAN) * 7;
}

export function progressForExhibit(index: number): number {
  const idx = Math.max(0, Math.min(7, index));
  return EXHIBIT_REST_MIN + (idx / 7) * EXHIBIT_REST_SPAN;
}

export function exhibitIndexAt(p: number): number {
  return Math.min(7, Math.max(0, Math.round(exhibitProgressAt(p))));
}

export function orbitPose(
  p: number,
  isMobile = false,
  isTablet = false
): { pos: THREE.Vector3; target: THREE.Vector3; fov: number } {
  // Distance & lower target aim lift the 5-product gallery cleanly above the lower editorial zone
  const baseRc = isMobile ? 13.05 : isTablet ? 12.75 : 12.48;
  const Rp = EXHIBITION_PLINTH_RADIUS;
  const theta0 = Math.PI / 2;
  const s = exhibitProgressAt(p);
  const i = Math.min(6, Math.max(0, Math.floor(s)));
  const frac = Math.max(0, Math.min(1, s - i));
  const e = i + smootherstep(frac);
  const theta = theta0 + e * ((2 * Math.PI) / 8);

  const b0 = getProductBounds(ALPHA_PRODUCTS[i]?.id);
  const b1 = getProductBounds(ALPHA_PRODUCTS[Math.min(7, i + 1)]?.id);
  const targetAimY = THREE.MathUtils.lerp(
    b0.galleryTargetY,
    b1.galleryTargetY,
    smootherstep(frac)
  );

  const transit = Math.sin(Math.PI * frac);
  const Rc = baseRc + transit * (isMobile ? 0.2 : 0.26);
  const camFov = (isMobile ? 44 : isTablet ? 39.5 : 38.2) + transit * 0.6;

  const pos = new THREE.Vector3(
    EXHIBITION_CENTER.x + Rc * Math.cos(theta),
    isMobile ? 1.88 : 1.9 + transit * 0.04,
    EXHIBITION_CENTER.z + Rc * Math.sin(theta)
  );
  const target = new THREE.Vector3(
    EXHIBITION_CENTER.x + Rp * Math.cos(theta),
    isMobile
      ? targetAimY - 0.52
      : isTablet
      ? targetAimY - 0.36
      : targetAimY - 0.31,
    EXHIBITION_CENTER.z + Rp * Math.sin(theta)
  );
  return { pos, target, fov: camFov };
}

interface Keyframe {
  p: number;
  pos: [number, number, number];
  target: [number, number, number];
  fov: number;
  roll?: number;
}

const kPlazaStart = orbitPose(EXHIBITION_START);
const kPlazaEnd = orbitPose(EXHIBITION_END);

const KEYFRAMES: Keyframe[] = [
  // ACT 01: Homepage Sanctuary — Flagship Monolith 01 framed centrally with generous architectural breathing room
  { p: 0.0, pos: [0, 2.38, 16.4], target: [0, 2.42, 0], fov: 34, roll: 0 },
  { p: 0.075, pos: [0.25, 2.34, 12.6], target: [0, 2.42, 0], fov: 35, roll: -0.012 },
  // Unfolding glide into sculptural 3/4 Flagship Monolith reveal (completely clear of all colonnade fins)
  { p: 0.14, pos: [2.4, 2.45, 9.2], target: [-0.45, 2.42, 0], fov: 35, roll: 0.012 },
  // ACT 02: Flagship Monolith 01 Showcase (clean unobstructed 3/4 silhouette; product right-of-center, copy left)
  { p: 0.22, pos: [4.65, 2.65, 6.7], target: [-1.25, 2.35, 0], fov: 34, roll: 0 },
  { p: 0.265, pos: [5.6, 2.55, 2.4], target: [0.4, 2.25, -4.0], fov: 37, roll: -0.018 },

  // Progressive establishing approach into Coastal Headland (World 01: reveals cliff landscape before focusing product)
  { p: 0.298, pos: [11.2, 2.55, -21.5], target: [17.4, 1.4, -33.2], fov: 39, roll: -0.018 },

  // ACT 03 — World 01: The Explorer (Coastal Basalt Headland & Expedition Shelter, center [18, 0, -34])
  { p: 0.34, pos: [14.2, 2.02, -26.8], target: [18.1, 1.22, -34.0], fov: 37, roll: 0 },
  { p: 0.375, pos: [16.5, 1.88, -28.4], target: [18.4, 1.15, -34.2], fov: 36, roll: 0.012 },

  // Spatial turn into World 02: The Creator (Midnight Drafting & Vinyl Loft, center [34, 0, -42])
  { p: 0.402, pos: [26.2, 2.08, -36.2], target: [33.8, 1.32, -41.8], fov: 37, roll: 0.016 },
  { p: 0.425, pos: [29.1, 1.96, -39.0], target: [34.1, 1.28, -42.0], fov: 37, roll: -0.01 },
  { p: 0.455, pos: [29.8, 2.02, -40.2], target: [34.2, 1.24, -42.2], fov: 37, roll: 0 },

  // Spatial turn into World 03: The Social One (Twilight Rooftop Terrace, center [30, 0, -58])
  { p: 0.482, pos: [24.2, 2.38, -53.2], target: [30.0, 1.32, -58.0], fov: 39, roll: 0.018 },
  { p: 0.505, pos: [23.8, 2.92, -61.0], target: [30.2, 1.32, -57.6], fov: 39, roll: -0.014 },
  { p: 0.535, pos: [24.8, 2.65, -62.2], target: [29.4, 1.28, -58.2], fov: 39, roll: 0 },

  // Spatial turn into World 04: The Sanctuary Builder (Home Cinema Sanctuary, center [16, 0, -64])
  // Pulled slightly back & symmetrically angled so projection screen, Terra Sub, and lounge chair clear HUD
  { p: 0.562, pos: [16.6, 2.2, -71.0], target: [16.0, 1.56, -63.4], fov: 39, roll: 0.014 },
  { p: 0.585, pos: [12.7, 2.22, -71.4], target: [15.9, 1.56, -63.5], fov: 39, roll: 0 },

  // Smooth elevated approach glide into Sound Plaza rotunda
  { p: 0.608, pos: [4.2, 3.05, -42.4], target: [0.0, 1.55, -52.0], fov: 37, roll: 0 },

  // ACT 04: Sound Plaza (circular 8-product carousel 0.62..0.84 driven by orbitPose)
  {
    p: EXHIBITION_START,
    pos: [kPlazaStart.pos.x, kPlazaStart.pos.y, kPlazaStart.pos.z],
    target: [kPlazaStart.target.x, kPlazaStart.target.y, kPlazaStart.target.z],
    fov: 35,
    roll: 0,
  },
  {
    p: EXHIBITION_END,
    pos: [kPlazaEnd.pos.x, kPlazaEnd.pos.y, kPlazaEnd.pos.z],
    target: [kPlazaEnd.target.x, kPlazaEnd.target.y, kPlazaEnd.target.z],
    fov: 35,
    roll: 0,
  },

  // ACT 05: Bespoke Studio (full uncropped speaker framed with generous negative space, Studio lab console on right)
  { p: 0.87, pos: [2.6, 2.18, -63.4], target: [0.92, 1.42, -72], fov: 35, roll: 0 },
  { p: 0.905, pos: [0.85, 1.94, -63.5], target: [1.02, 1.42, -72], fov: 35, roll: 0 },
  { p: 0.96, pos: [-0.85, 1.92, -63.6], target: [1.0, 1.42, -72], fov: 35, roll: 0 },
  { p: 1.0, pos: [0, 44, -14], target: [0, 0, -44], fov: 40, roll: 0 },
];

const posCurve = new THREE.CatmullRomCurve3(
  KEYFRAMES.map((k) => new THREE.Vector3(...k.pos)),
  false,
  'centripetal'
);

const targetCurve = new THREE.CatmullRomCurve3(
  KEYFRAMES.map((k) => new THREE.Vector3(...k.target)),
  false,
  'centripetal'
);

const _tmpVec = new THREE.Vector3();

export function getCameraPose(
  rawP: number,
  out: CameraPose,
  isMobile = false,
  isTablet = false
): CameraPose {
  const p = Math.max(0, Math.min(1, rawP));

  if (p <= FLAGSHIP_END) {
    return getFlagshipPose(flagshipLocalProgress(p), out, isMobile);
  }

  if (p >= EXHIBITION_START && p <= EXHIBITION_END) {
    const orbit = orbitPose(p, isMobile, isTablet);
    out.pos.copy(orbit.pos);
    out.target.copy(orbit.target);
    out.fov = orbit.fov;
    out.roll = 0;
    return out;
  }

  const n = KEYFRAMES.length;
  let seg = 0;
  for (let i = 0; i < n - 1; i++) {
    if (p >= KEYFRAMES[i].p && p <= KEYFRAMES[i + 1].p) {
      seg = i;
      break;
    }
    if (p > KEYFRAMES[i + 1].p) {
      seg = i + 1;
    }
  }
  seg = Math.min(n - 2, seg);

  const k0 = KEYFRAMES[seg];
  const k1 = KEYFRAMES[seg + 1];
  const span = Math.max(1e-5, k1.p - k0.p);
  const alpha = Math.max(0, Math.min(1, (p - k0.p) / span));
  const u = (seg + alpha) / (n - 1);

  posCurve.getPoint(u, out.pos);
  targetCurve.getPoint(u, out.target);
  out.fov = THREE.MathUtils.lerp(k0.fov, k1.fov, alpha);
  out.roll = isMobile ? 0 : THREE.MathUtils.lerp(k0.roll ?? 0, k1.roll ?? 0, alpha);

  if (isMobile) {
    // Frame primary 3D subject cleanly in the upper portrait half above compact mobile HUD cards
    let pullBack = 1.26;
    if (p < 0.16) {
      out.target.y -= 0.48;
      out.pos.z += 1.6;
    } else if (p >= 0.16 && p < 0.3) {
      // Keep mobile Flagship camera cleanly inside gallery (z < 7.4, well in front of z = 8.4 arch pier)
      out.pos.x *= 0.62;
      out.pos.z = Math.min(7.1, out.pos.z);
      out.target.x *= 0.1;
      out.target.y -= 0.85;
      pullBack = 1.04;
      out.fov += 9;
    } else if (p >= 0.3 && p < 0.62) {
      out.target.y -= 0.38;
    } else if (p >= 0.84 && p <= 0.98) {
      out.pos.x = THREE.MathUtils.lerp(out.pos.x, 0.35, 0.72);
      out.pos.z = Math.max(-63.8, out.pos.z + 0.8);
      out.target.x *= 0.08;
      out.target.y -= 0.72;
    }
    _tmpVec.copy(out.pos).sub(out.target).multiplyScalar(pullBack);
    out.pos.copy(out.target).add(_tmpVec);
    out.fov += 6;
  }

  return out;
}

export function getStudioPresetPose(
  preset: StudioViewPreset,
  out: CameraPose,
  isMobile = false
): CameraPose {
  const offsetX = isMobile ? 0 : 1.05;
  const mobileY = isMobile ? -0.68 : 0;

  switch (preset) {
    case 'angle':
      out.pos.set(isMobile ? 3.8 : 4.1, 2.25, -65.8);
      out.target.set(offsetX * 0.6, 1.55 + mobileY, -72.0);
      out.fov = isMobile ? 42 : 34;
      break;
    case 'driver':
      out.pos.set(isMobile ? 0.2 : 0.45, 1.68, -68.2);
      out.target.set(offsetX * 0.42, 1.58 + mobileY * 0.45, -72.0);
      out.fov = isMobile ? 38 : 30;
      break;
    case 'rear':
      out.pos.set(isMobile ? -0.4 : -1.5, 2.1, -78.2);
      out.target.set(isMobile ? 0 : -0.6, 1.48 + mobileY * 0.6, -72.0);
      out.fov = isMobile ? 42 : 35;
      break;
    case 'cutaway':
      out.pos.set(isMobile ? 4.8 : 5.65, 2.55, -66.8);
      out.target.set(offsetX * 0.62, 1.56 + mobileY * 0.65, -72.0);
      out.fov = isMobile ? 46 : 38;
      break;
    case 'hero':
    default:
      out.pos.set(isMobile ? 0.35 : 0.85, 1.94, isMobile ? -63.0 : -63.5);
      out.target.set(offsetX, 1.42 + mobileY, -72.0);
      out.fov = isMobile ? 42 : 35;
      break;
  }
  out.roll = 0;
  return out;
}

export function getFocusPose(
  index: number,
  out: CameraPose,
  isMobile = false,
  cutaway = false,
  zoom = 1.0
): CameraPose {
  const phi = Math.PI / 2 + index * (Math.PI / 4);
  const cos = Math.cos(phi);
  const sin = Math.sin(phi);

  const product = ALPHA_PRODUCTS[index];
  const bounds = getProductBounds(product?.id);

  const Px = EXHIBITION_CENTER.x + EXHIBITION_PLINTH_RADIUS * cos;
  const Py = bounds.inspectTargetY;
  const Pz = EXHIBITION_CENTER.z + EXHIBITION_PLINTH_RADIUS * sin;

  const nx = cos;
  const nz = sin;
  const tx = sin;
  const tz = -cos;

  const clampedZoom = THREE.MathUtils.clamp(zoom, 0.72, 1.32);
  const baseDist = isMobile ? bounds.inspectDistance[1] : bounds.inspectDistance[0];
  const dist =
    (cutaway ? baseDist + (isMobile ? 0.95 : 0.85) : baseDist) * clampedZoom;

  if (isMobile) {
    const mobDist = dist * 1.14;
    out.pos.set(Px + nx * mobDist, Py + 0.85 * clampedZoom, Pz + nz * mobDist);
    out.target.set(Px, Py - 0.46, Pz);
    out.fov = cutaway ? 45 : 42;
  } else {
    const sideShift = (cutaway ? 0.98 : 0.66) * Math.min(1.06, clampedZoom);
    out.pos.set(
      Px + nx * dist + tx * (cutaway ? 0.96 : 0.28),
      Py + (cutaway ? 0.98 : 0.78) * clampedZoom,
      Pz + nz * dist + tz * (cutaway ? 0.96 : 0.28)
    );
    out.target.set(Px + tx * sideShift, Py + 0.12, Pz + tz * sideShift);
    out.fov = cutaway ? 38 : 34;
  }
  out.roll = 0;
  return out;
}

export function stationAt(p: number): StationId {
  for (let i = 0; i < STATIONS.length; i++) {
    const st = STATIONS[i];
    if (p < st.end || i === STATIONS.length - 1) {
      return st.id;
    }
  }
  return 'silence';
}

export function local(p: number, id: StationId): number {
  const st = STATIONS.find((s) => s.id === id);
  if (!st) return 0;
  return Math.max(0, Math.min(1, (p - st.start) / (st.end - st.start)));
}

/**
 * Returns 0..3 for the four human environments inside station 'worlds' (p in 0.30..0.62).
 */
export function worldPhaseAt(p: number): number {
  const clamped = Math.max(WORLDS_START, Math.min(WORLDS_END - 0.0001, p));
  const norm = (clamped - WORLDS_START) / WORLDS_SPAN;
  return Math.min(3, Math.max(0, Math.floor(norm * 4)));
}

export function progressForWorldPhase(phaseIdx: number): number {
  const idx = Math.min(3, Math.max(0, phaseIdx));
  const stops = [0.34, 0.425, 0.505, 0.585];
  return stops[idx] ?? 0.34;
}

export function scrollYFor(p: number): number {
  const journey = document.getElementById('journey');
  if (!journey) return 0;
  const rect = journey.getBoundingClientRect();
  const journeyTop = rect.top + window.scrollY;
  const maxScroll = Math.max(1, journey.offsetHeight - window.innerHeight);
  return journeyTop + Math.max(0, Math.min(1, p)) * maxScroll;
}
