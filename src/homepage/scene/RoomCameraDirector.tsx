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
import { getLenis, pointerBus, scrollMotionState } from '../../motion/motionEngine';
import { detectReducedMotion } from '../../rendering/quality';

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
 * TIMELINE A — C1-Continuous Scroll-Driven Spatial Camera Director.
 * - Zero jump seams between master hero hold -> Chapter 0 -> dwell -> subsequent chapters
 * - Velocity-sensitive Leica FOV breath & subtle micro-roll during transitions
 * - Critically damped cursor parallax for living architectural depth
 */
export function RoomCameraDirector() {
  const { camera, size } = useThree();

  const camPreset = useMemo(() => {
    if (typeof window === 'undefined') return null;
    return new URLSearchParams(window.location.search).get('camAngle');
  }, []);

  const reducedMotion = useMemo(() => detectReducedMotion(), []);

  const anchors = useMemo(() => {
    const masterPos = new THREE.Vector3(0.38, 1.46, 4.18);
    // Exact terminal anchor at s === firstCh.start (eliminates 16cm snap into Chapter 0!)
    const masterEndPos = new THREE.Vector3(0.38, 1.46, 4.02);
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
      masterEndPos,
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
    const hasLenis = Boolean(getLenis());
    // When Lenis smooth scroll is driving progress, track 1:1 without mushy double-damping;
    // when Lenis is bypassed (reduced motion / fallback), preserve smooth exponential damping.
    const damp = delta > 0.18 ? 1.0 : hasLenis ? 1 - Math.exp(-delta * 26) : 1 - Math.exp(-delta * 9.5);

    const scrollDiff = Math.abs(liveTimeline.scrollProgress - liveTimeline.smoothedScroll);
    if (scrollDiff < 0.00025 || (hasLenis && scrollDiff < 0.004)) {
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

    if (camPreset === 'diagonal') {
      workPos.set(-2.38, 1.38, 3.05);
      workLook.set(0.76, 0.94, -1.92);
      targetFov = 40;
    } else if (camPreset === 'lounge') {
      workPos.set(2.42, 1.34, 2.75);
      workLook.set(-0.78, 0.88, -1.68);
      targetFov = 40;
    } else if (s < firstCh.start) {
      const u = smoothstep01(s / Math.max(0.001, firstCh.start));
      workPos.lerpVectors(anchors.masterPos, anchors.masterEndPos, u);
      workLook.copy(anchors.masterLook);
      targetFov = 38.5;
    } else if (s >= lastCh.end) {
      const u = smoothstep01((s - lastCh.end) / Math.max(0.001, 1 - lastCh.end));
      const lastStop = anchors.stops[anchors.stops.length - 1];
      evalQuadraticBezier(workPos, lastStop.focusPos, anchors.closingViaPos, anchors.closingPos, u);
      evalQuadraticBezier(workLook, lastStop.focusLook, anchors.closingViaLook, anchors.closingLook, u);
      targetFov = THREE.MathUtils.lerp(lastStop.fov, 38.5, u);
    } else {
      const idx = Math.max(0, liveTimeline.activeStopIndex);
      const curr = anchors.stops[idx];
      const prevPos = idx === 0 ? anchors.masterEndPos : anchors.stops[idx - 1].focusPos;
      const prevLook = idx === 0 ? anchors.masterLook : anchors.stops[idx - 1].focusLook;
      const prevFov = idx === 0 ? 38.5 : anchors.stops[idx - 1].fov;

      const localU = liveTimeline.chapterLocalU;
      const approachFraction = 0.25;

      if (localU < approachFraction) {
        const t = smoothstep01(localU / approachFraction);
        evalQuadraticBezier(workPos, prevPos, curr.viaPos, curr.focusPos, t);
        evalQuadraticBezier(workLook, prevLook, curr.viaLook, curr.focusLook, t);
        targetFov = THREE.MathUtils.lerp(prevFov, curr.fov, t);
      } else {
        // C1-continuous sinusoidal dwell drift (0 at both ends — zero 2.5cm lateral jump!)
        const dwellT = (localU - approachFraction) / (1 - approachFraction);
        const swell = Math.sin(dwellT * Math.PI);
        workPos.copy(curr.focusPos);
        workPos.x += swell * 0.032;
        workPos.y += swell * 0.014;
        workLook.copy(curr.focusLook);
        targetFov = curr.fov;
      }
    }

    // Stage C -> Stage D: Continuous architectural reveal push across assembly sequence
    if (p < 1.0 && !camPreset) {
      const revealEase = evalStageProgress(p, 0.04, 1.0, 'heavy');
      const inv = 1 - revealEase;
      workPos.x -= inv * 0.42;
      workPos.y -= inv * 0.07;
      workPos.z += inv * 0.28;
      workLook.x -= inv * 0.16;
      workLook.y += inv * 0.05;
      targetFov += inv * 2.1;
    }

    // Living cursor micro-parallax + scroll velocity FOV breath (never fires in reduced motion or camPreset)
    if (!reducedMotion && !camPreset && p >= 0.98) {
      const isInspecting = liveTimeline.visibleEditorialStopIndex >= 0;
      const parallaxScale = isInspecting ? 0.35 : 1.0;
      workPos.x += pointerBus.smoothX * 0.06 * parallaxScale;
      workPos.y += pointerBus.smoothY * 0.028 * parallaxScale;

      const velMag = Math.min(1.0, Math.abs(scrollMotionState.smoothVelocity) / 38);
      targetFov += velMag * 1.45;
    }

    const aspect = size.width / Math.max(1, size.height);
    if (aspect < 1.05) {
      targetFov += 11.5;
    }

    workPos.x = Math.max(-3.35, Math.min(3.35, workPos.x));
    workPos.y = Math.max(0.24, Math.min(2.95, workPos.y));
    workPos.z = Math.max(-2.70, Math.min(4.45, workPos.z));

    persp.position.copy(workPos);
    persp.lookAt(workLook);

    // Subtle velocity bank roll during transitions, strictly zero at rest
    if (!reducedMotion && !camPreset) {
      const targetRoll = Math.max(
        -0.0075,
        Math.min(0.0075, scrollMotionState.smoothVelocity * 0.00018)
      );
      persp.rotation.z += targetRoll;
    }

    if (Math.abs(persp.fov - targetFov) > 0.015) {
      persp.fov = THREE.MathUtils.lerp(persp.fov, targetFov, damp);
      persp.updateProjectionMatrix();
    }
  });

  return null;
}
