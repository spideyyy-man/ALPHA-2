import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';

const roundedBoxCache = new Map<string, THREE.BufferGeometry>();
const coneLatheCache = new Map<string, THREE.BufferGeometry>();
const surroundLatheCache = new Map<string, THREE.BufferGeometry>();
const hornLatheCache = new Map<string, THREE.BufferGeometry>();
const frameHoleCache = new Map<string, THREE.BufferGeometry>();

export function getRoundedBoxGeometry(
  w: number,
  h: number,
  d: number,
  segments = 3,
  radius = 0.08
): THREE.BufferGeometry {
  const safeR = Math.min(radius, w * 0.48, h * 0.48, d * 0.48);
  const key = `${w.toFixed(3)}_${h.toFixed(3)}_${d.toFixed(3)}_${segments}_${safeR.toFixed(3)}`;
  const hit = roundedBoxCache.get(key);
  if (hit) return hit;

  const geo = new RoundedBoxGeometry(w, h, d, segments, safeR);
  roundedBoxCache.set(key, geo);
  return geo;
}

/**
 * Exponential curved woofer diaphragm rotated around Y (then rotate X PI/2 to face +Z).
 */
export function getWooferConeGeometry(
  innerR = 0.14,
  outerR = 0.48,
  depth = 0.16,
  radialSegments = 36
): THREE.BufferGeometry {
  const key = `${innerR}_${outerR}_${depth}_${radialSegments}`;
  const hit = coneLatheCache.get(key);
  if (hit) return hit;

  const pts: THREE.Vector2[] = [];
  const steps = 10;
  for (let i = 0; i <= steps; i++) {
    const t = i / steps;
    const r = THREE.MathUtils.lerp(innerR, outerR, t);
    // Concave exponential flare from throat (-depth) to rim (0)
    const y = -depth * Math.pow(1 - t, 1.55);
    pts.push(new THREE.Vector2(r, y));
  }
  const geo = new THREE.LatheGeometry(pts, radialSegments);
  coneLatheCache.set(key, geo);
  return geo;
}

/**
 * Half-roll butyl rubber surround around a woofer cone rim.
 */
export function getSurroundGeometry(
  innerR = 0.46,
  outerR = 0.56,
  rollHeight = 0.055,
  radialSegments = 40
): THREE.BufferGeometry {
  const key = `${innerR}_${outerR}_${rollHeight}_${radialSegments}`;
  const hit = surroundLatheCache.get(key);
  if (hit) return hit;

  const pts: THREE.Vector2[] = [];
  const steps = 10;
  const midR = (innerR + outerR) / 2;
  const halfSpan = (outerR - innerR) / 2;
  for (let i = 0; i <= steps; i++) {
    const angle = Math.PI - (i / steps) * Math.PI;
    const r = midR + Math.cos(angle) * halfSpan;
    const y = Math.sin(angle) * rollHeight;
    pts.push(new THREE.Vector2(r, y));
  }
  const geo = new THREE.LatheGeometry(pts, radialSegments);
  surroundLatheCache.set(key, geo);
  return geo;
}

/**
 * Exponential acoustic tweeter waveguide horn flare.
 */
export function getHornWaveguideGeometry(
  throatR = 0.11,
  mouthR = 0.34,
  depth = 0.14,
  radialSegments = 36
): THREE.BufferGeometry {
  const key = `${throatR}_${mouthR}_${depth}_${radialSegments}`;
  const hit = hornLatheCache.get(key);
  if (hit) return hit;

  const pts: THREE.Vector2[] = [];
  const steps = 12;
  for (let i = 0; i <= steps; i++) {
    const t = i / steps;
    const r = THREE.MathUtils.lerp(throatR, mouthR, Math.pow(t, 0.72));
    const y = -depth * (1 - Math.sin(t * Math.PI * 0.5));
    pts.push(new THREE.Vector2(r, y));
  }
  // Outer bevel lip
  pts.push(new THREE.Vector2(mouthR + 0.025, -0.01));
  pts.push(new THREE.Vector2(mouthR + 0.025, -0.04));

  const geo = new THREE.LatheGeometry(pts, radialSegments);
  hornLatheCache.set(key, geo);
  return geo;
}

/**
 * Rounded rectangular front baffle faceplate with circular acoustic driver cutouts
 * so recessed woofer/tweeter diaphragms are genuinely visible inside the cabinet.
 */
export function getPerforatedBaffleFrameGeometry(
  w: number,
  h: number,
  cornerR: number,
  depth: number,
  cutouts: { x: number; y: number; r: number }[]
): THREE.BufferGeometry {
  const cutKey = cutouts
    .map((c) => `${c.x.toFixed(2)}_${c.y.toFixed(2)}_${c.r.toFixed(2)}`)
    .join('|');
  const key = `${w.toFixed(2)}_${h.toFixed(2)}_${cornerR.toFixed(2)}_${depth.toFixed(2)}__${cutKey}`;
  const hit = frameHoleCache.get(key);
  if (hit) return hit;

  const hw = w / 2;
  const hh = h / 2;
  const r = Math.min(cornerR, hw * 0.45, hh * 0.45);

  const shape = new THREE.Shape();
  shape.moveTo(-hw + r, -hh);
  shape.lineTo(hw - r, -hh);
  shape.quadraticCurveTo(hw, -hh, hw, -hh + r);
  shape.lineTo(hw, hh - r);
  shape.quadraticCurveTo(hw, hh, hw - r, hh);
  shape.lineTo(-hw + r, hh);
  shape.quadraticCurveTo(-hw, hh, -hw, hh - r);
  shape.lineTo(-hw, -hh + r);
  shape.quadraticCurveTo(-hw, -hh, -hw + r, -hh);

  cutouts.forEach((c) => {
    const hole = new THREE.Path();
    hole.absarc(c.x, c.y, c.r, 0, Math.PI * 2, true);
    shape.holes.push(hole);
  });

  const geo = new THREE.ExtrudeGeometry(shape, {
    depth,
    bevelEnabled: true,
    bevelThickness: 0.018,
    bevelSize: 0.016,
    bevelSegments: 2,
    curveSegments: 20,
  });
  geo.center();
  frameHoleCache.set(key, geo);
  return geo;
}
