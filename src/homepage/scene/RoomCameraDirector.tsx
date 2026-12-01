import { useMemo } from 'react';
import * as THREE from 'three';
import { useFrame, useThree } from '@react-three/fiber';
import { ROOM_PRODUCT_PLACEMENTS } from '../../catalog/products';
import {
  CHAPTER_WINDOWS,
  evalStageProgress,
  liveTimeline,
  syncSnapshotFromSmoothedScroll,
} from '../timeline/assemblyController';

function smoothstep01(t: number): number {
  const c = Math.max(0, Math.min(1, t));
  return c * c * (3 - 2 * c);
}

function evalQuadraticBezier(
  out: THREE.Vector3,
  p0: THREE.Vector3,
  p1: THREE.Vector3,
  p2: THREE.Vector3,
  t: number
): THREE.Vector3 {
  const inv = 1 - t;
  out.set(
    inv * inv * p0.x + 2 * inv * t * p1.x + t * t * p2.x,
    inv * inv * p0.y + 2 * inv * t * p1.y + t * t * p2.y,
    inv * inv * p0.z + 2 * inv * t * p1.z + t * t * p2.z
  );
  return out;
}

/**
 * TIMELINE A — Scroll-Driven Spatial Camera Director.
 * Owns camera travel exclusively across the room, product zone approaches,
 * distinct room transitions between product pairs, and the wide architectural closing return.
 */
export function RoomCameraDirector() {
  const { camera, size } = useThree();

  const anchors = useMemo(() => {
    // Balanced 38.5° (~32mm Leica interior lens) framing glazing+drapery Left -> practical lamp Right!
    const masterPos = new THREE.Vector3(0.38, 1.46, 4.18);
    const masterLook = new THREE.Vector3(-0.06, 0.88, -1.65);

    const closingPos = new THREE.Vector3(-0.42, 1.44, 4.16);
    const closingLook = new THREE.Vector3(0.08, 0.90, -1.65);
    const closingViaPos = new THREE.Vector3(0.45, 1.32, 2.85);
    const closingViaLook = new THREE.Vector3(0.42, 0.80, -0.55);

    const stops = ROOM_PRODUCT_PLACEMENTS.map((s) => ({
      viaPos: new THREE.Vector3(...s.transitionViaPos),
      viaLook: new THREE.Vector3(...s.transitionViaLookAt),
      focusPos: new THREE.Vector3(...s.focusCameraPos),
      focusLook: new THREE.Vector3(...s.focusLookAt),
      fov: s.focusFov,
      placement: s,
    }));

    return {
      masterPos,
      masterLook,
      closingPos,
      closingLook,
      closingViaPos,
      closingViaLook,
      stops,
    };
  }, []);

  const workPos = useMemo(() => new THREE.Vector3(), []);
  const workLook = useMemo(() => new THREE.Vector3(), []);

  useFrame((_, delta) => {
    const persp = camera as THREE.PerspectiveCamera;
    const damp = delta > 0.18 ? 1.0 : 1 - Math.exp(-delta * 8.5);

    const scrollDiff = Math.abs(liveTimeline.scrollProgress - liveTimeline.smoothedScroll);
    if (scrollDiff < 0.0003) {
      liveTimeline.smoothedScroll = liveTimeline.scrollProgress;
    } else {
      liveTimeline.smoothedScroll = THREE.MathUtils.lerp(
        liveTimeline.smoothedScroll,
        liveTimeline.scrollProgress,
        damp
      );
    }
    syncSnapshotFromSmoothedScroll();

    if (typeof window !== 'undefined') {
      (window as unknown as { __ALPHA2_SMOOTHED_SCROLL__?: number }).__ALPHA2_SMOOTHED_SCROLL__ =
        liveTimeline.smoothedScroll;
    }

    const p = liveTimeline.assemblyProgress;
    const s = liveTimeline.smoothedScroll;

    let targetFov = 38.5;

    const firstCh = CHAPTER_WINDOWS[0];
    const lastCh = CHAPTER_WINDOWS[CHAPTER_WINDOWS.length - 1];

    // Multi-angle static interior verification presets (?camAngle=wide|diagonal|lounge)
    const camPreset =
      typeof window !== 'undefined'
        ? new URLSearchParams(window.location.search).get('camAngle')
        : null;

    if (camPreset === 'diagonal') {
      workPos.set(-2.38, 1.38, 3.05);
      workLook.set(0.76, 0.94, -1.92);
      targetFov = 40;
    } else if (camPreset === 'lounge') {
      workPos.set(2.42, 1.34, 2.75);
      workLook.set(-0.78, 0.88, -1.68);
      targetFov = 40;
    } else if (s < firstCh.start) {
      // Completed wide room composition hold
      const u = smoothstep01(s / Math.max(0.001, firstCh.start));
      workPos.copy(anchors.masterPos);
      workPos.z -= u * 0.16;
      workLook.copy(anchors.masterLook);
      targetFov = 38.5;
    } else if (s >= lastCh.end) {
      // Sweeping spatial pullback from Iso-Dock reading corner -> wide architectural finale
      const u = smoothstep01((s - lastCh.end) / Math.max(0.001, 1 - lastCh.end));
      const lastStop = anchors.stops[anchors.stops.length - 1];
      evalQuadraticBezier(workPos, lastStop.focusPos, anchors.closingViaPos, anchors.closingPos, u);
      evalQuadraticBezier(workLook, lastStop.focusLook, anchors.closingViaLook, anchors.closingLook, u);
      targetFov = THREE.MathUtils.lerp(lastStop.fov, 38.5, u);
    } else {
      // Inside one of the 5 product chapters
      const idx = Math.max(0, liveTimeline.activeStopIndex);
      const curr = anchors.stops[idx];
      const prevPos = idx === 0 ? anchors.masterPos : anchors.stops[idx - 1].focusPos;
      const prevLook = idx === 0 ? anchors.masterLook : anchors.stops[idx - 1].focusLook;
      const prevFov = idx === 0 ? 38.5 : anchors.stops[idx - 1].fov;

      const localU = liveTimeline.chapterLocalU;
      const approachFraction = 0.25;

      if (localU < approachFraction) {
        // Distinct spatial Quadratic Bézier room travel from previous zone -> current product zone
        const t = smoothstep01(localU / approachFraction);
        evalQuadraticBezier(workPos, prevPos, curr.viaPos, curr.focusPos, t);
        evalQuadraticBezier(workLook, prevLook, curr.viaLook, curr.focusLook, t);
        targetFov = THREE.MathUtils.lerp(prevFov, curr.fov, t);
      } else {
        // Subtle architectural camera drift during foreground product & editorial choreography
        const dwellT = (localU - approachFraction) / (1 - approachFraction);
        workPos.copy(curr.focusPos);
        workPos.x += (dwellT - 0.5) * 0.05;
        workPos.y += Math.sin(dwellT * Math.PI) * 0.015;
        workLook.copy(curr.focusLook);
        targetFov = curr.fov;
      }
    }

    // Stage C -> Stage D: Frame the structural shell & incoming assembly paths cleanly at p = 0..0.65,
    // then execute a deliberate architectural reveal into the master residential hero view across p = 0.55..1.00!
    if (p < 1.0 && !camPreset) {
      const revealEase = evalStageProgress(p, 0.18, 1.0);
      const inv = 1 - revealEase;
      workPos.x -= inv * 0.72;
      workPos.y -= inv * 0.14;
      workPos.z += inv * 0.22;
      workLook.x -= inv * 0.28;
      workLook.y += inv * 0.12;
      targetFov += inv * 3.0;
    }

    // Portrait mobile FOV adaptation so room context & upper-stage product breathe naturally
    const aspect = size.width / Math.max(1, size.height);
    if (aspect < 1.05) {
      targetFov += 11.5;
    }

    // Clamp strictly inside architectural room envelope
    workPos.x = Math.max(-3.35, Math.min(3.35, workPos.x));
    workPos.y = Math.max(0.24, Math.min(2.95, workPos.y));
    workPos.z = Math.max(-2.70, Math.min(4.45, workPos.z));

    persp.position.copy(workPos);
    persp.lookAt(workLook);

    if (Math.abs(persp.fov - targetFov) > 0.02) {
      persp.fov = THREE.MathUtils.lerp(persp.fov, targetFov, damp);
      persp.updateProjectionMatrix();
    }
  });

  return null;
}
