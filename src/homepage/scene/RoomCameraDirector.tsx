import { useMemo } from 'react';
import * as THREE from 'three';
import { useFrame, useThree } from '@react-three/fiber';
import { ROOM_PRODUCT_PLACEMENTS } from '../../catalog/products';
import {
  CHAPTER_WINDOWS,
  evalSculpturalChoreography,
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

export function RoomCameraDirector() {
  const { camera, size } = useThree();

  const anchors = useMemo(() => {
    const masterPos = new THREE.Vector3(0.92, 1.58, 3.88);
    const masterLook = new THREE.Vector3(-0.18, 0.76, -1.48);

    const closingPos = new THREE.Vector3(-0.82, 1.54, 3.82);
    const closingLook = new THREE.Vector3(0.16, 0.76, -1.52);
    const closingViaPos = new THREE.Vector3(0.45, 1.38, 2.75);
    const closingViaLook = new THREE.Vector3(0.55, 0.66, -0.45);

    const stops = ROOM_PRODUCT_PLACEMENTS.map((s) => ({
      viaPos: new THREE.Vector3(...s.transitionViaPos),
      viaLook: new THREE.Vector3(...s.transitionViaLookAt),
      focusPos: new THREE.Vector3(...s.focusCameraPos),
      focusLook: new THREE.Vector3(...s.focusLookAt),
      fov: s.focusFov,
      rightShift: s.desktopRightShift,
      placement: s,
    }));

    return { masterPos, masterLook, closingPos, closingLook, closingViaPos, closingViaLook, stops };
  }, []);

  const workPos = useMemo(() => new THREE.Vector3(), []);
  const workLook = useMemo(() => new THREE.Vector3(), []);
  const forwardVec = useMemo(() => new THREE.Vector3(), []);
  const rightVec = useMemo(() => new THREE.Vector3(), []);
  const viewOffsetVec = useMemo(() => new THREE.Vector3(), []);
  const worldUp = useMemo(() => new THREE.Vector3(0, 1, 0), []);

  useFrame((_, delta) => {
    const persp = camera as THREE.PerspectiveCamera;
    // Silky exponential damping at interactive 60-120fps; immediate convergence after background tab wake (>180ms)
    const damp = delta > 0.18 ? 1.0 : 1 - Math.exp(-delta * 9.5);
    const manualDamp = delta > 0.18 ? 1.0 : 1 - Math.exp(-delta * 10.5);

    const scrollDiff = Math.abs(liveTimeline.scrollProgress - liveTimeline.smoothedScroll);
    if (scrollDiff < 0.0004) {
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

    liveTimeline.manualPitchOffset = THREE.MathUtils.lerp(
      liveTimeline.manualPitchOffset,
      liveTimeline.targetManualPitchOffset,
      manualDamp
    );
    liveTimeline.manualZoomFactor = THREE.MathUtils.lerp(
      liveTimeline.manualZoomFactor,
      liveTimeline.targetManualZoomFactor,
      manualDamp
    );

    const p = liveTimeline.assemblyProgress;
    const s = liveTimeline.smoothedScroll;

    let targetFov = 37.0;
    let baseRightShift = 0.0;
    let autoZoomPulse = 0.0;

    // 1. Evaluate continuous spatial camera path across room hold -> 5 distinct product arcs -> architectural finale
    const firstCh = CHAPTER_WINDOWS[0];
    const lastCh = CHAPTER_WINDOWS[CHAPTER_WINDOWS.length - 1];

    if (s < firstCh.start) {
      // Completed wide room hold
      const u = smoothstep01(s / Math.max(0.001, firstCh.start));
      workPos.copy(anchors.masterPos);
      workPos.z -= u * 0.14;
      workLook.copy(anchors.masterLook);
      targetFov = 37.0;
    } else if (s >= lastCh.end) {
      // Final return from Product 05 (Iso-Dock) back out to serene wide architectural finale
      const u = smoothstep01((s - lastCh.end) / Math.max(0.001, 1 - lastCh.end));
      const lastStop = anchors.stops[anchors.stops.length - 1];
      evalQuadraticBezier(workPos, lastStop.focusPos, anchors.closingViaPos, anchors.closingPos, u);
      evalQuadraticBezier(workLook, lastStop.focusLook, anchors.closingViaLook, anchors.closingLook, u);
      targetFov = THREE.MathUtils.lerp(lastStop.fov, 37.0, u);
      baseRightShift = THREE.MathUtils.lerp(lastStop.rightShift, 0, u);
    } else {
      // Inside one of the 5 product chapters
      const idx = Math.max(0, liveTimeline.activeStopIndex);
      const curr = anchors.stops[idx];
      const prevPos = idx === 0 ? anchors.masterPos : anchors.stops[idx - 1].focusPos;
      const prevLook = idx === 0 ? anchors.masterLook : anchors.stops[idx - 1].focusLook;
      const prevFov = idx === 0 ? 37.0 : anchors.stops[idx - 1].fov;
      const prevShift = idx === 0 ? 0.0 : anchors.stops[idx - 1].rightShift;

      const localU = liveTimeline.chapterLocalU;
      const approachFraction = 0.24;

      if (localU < approachFraction) {
        // Distinct spatial curved camera travel through the room via product-specific waypoint
        const t = smoothstep01(localU / approachFraction);
        evalQuadraticBezier(workPos, prevPos, curr.viaPos, curr.focusPos, t);
        evalQuadraticBezier(workLook, prevLook, curr.viaLook, curr.focusLook, t);
        targetFov = THREE.MathUtils.lerp(prevFov, curr.fov, t);
        baseRightShift = THREE.MathUtils.lerp(prevShift, curr.rightShift, t);
      } else {
        // Inspection dwell: subtle organic camera glide + short purposeful detail zoom
        const dwellT = (localU - approachFraction) / (1 - approachFraction);
        workPos.copy(curr.focusPos);
        workPos.x += (dwellT - 0.5) * 0.03;
        workLook.copy(curr.focusLook);
        targetFov = curr.fov;
        baseRightShift = curr.rightShift;

        const choreoR = Math.max(0, Math.min(1, (localU - 0.16) / 0.56));
        const exitFade = 1 - Math.max(0, Math.min(1, (localU - 0.88) / 0.12));
        const pose = evalSculpturalChoreography(
          choreoR,
          curr.placement.rotationDirection,
          curr.placement.sculpturalRestYaw,
          curr.placement.maxPitchX,
          curr.placement.maxSlantZ,
          curr.placement.inspectionZoomDepth
        );
        autoZoomPulse = pose.zoomPulse * exitFade;
      }
    }

    // 2. Stage 00 -> Part 3 Room Assembly Camera Reveal:
    // Begins slightly deeper & lower in the incomplete architectural void, slowly pulling back to reveal the complete room
    if (p < 1.0) {
      const revealEase = evalStageProgress(p, 0.0, 1.0);
      const inv = 1 - revealEase;
      workPos.x += inv * 0.38;
      workPos.y += inv * -0.24;
      workPos.z += inv * 0.52;
      workLook.y += inv * -0.10;
      targetFov += inv * 3.0;
    }

    // 3. Apply short automated inspection zoom pulse & user manual zoom / elevation
    const aspect = size.width / Math.max(1, size.height);
    if (liveTimeline.activeStopIndex >= 0) {
      viewOffsetVec.subVectors(workPos, workLook);
      const baseDist = viewOffsetVec.length();
      const mobilePullback = aspect < 1.08 ? 1.24 : 1.0;
      const combinedZoom = liveTimeline.manualZoomFactor * (1 - autoZoomPulse) * mobilePullback;
      const zoomedDist = Math.max(0.42, baseDist * combinedZoom);
      viewOffsetVec.normalize().multiplyScalar(zoomedDist);

      workPos.copy(workLook).add(viewOffsetVec);
      workPos.y = Math.max(0.24, Math.min(2.65, workPos.y + liveTimeline.manualPitchOffset * 0.45));
    }

    // 4. Physical Left-55% / Right-45% perspective framing (desktop) & Portrait reframing (mobile)
    forwardVec.subVectors(workLook, workPos).normalize();
    rightVec.crossVectors(forwardVec, worldUp).normalize();

    if (aspect >= 1.08) {
      const aspectScale = Math.min(1.15, Math.max(0.75, aspect / 1.778));
      workLook.addScaledVector(rightVec, baseRightShift * aspectScale);
    } else if (baseRightShift > 0.01) {
      // Portrait mobile: lift product cleanly into top 42% above editorial bottom surface
      workLook.y -= 0.24;
      targetFov += 10.5;
    } else {
      targetFov += 13.5;
    }

    // Keep camera strictly inside architectural room envelope
    workPos.x = Math.max(-3.35, Math.min(3.35, workPos.x));
    workPos.y = Math.max(0.22, Math.min(2.95, workPos.y));
    workPos.z = Math.max(-2.75, Math.min(4.25, workPos.z));

    persp.position.copy(workPos);
    persp.lookAt(workLook);

    if (Math.abs(persp.fov - targetFov) > 0.02) {
      persp.fov = THREE.MathUtils.lerp(persp.fov, targetFov, damp);
      persp.updateProjectionMatrix();
    }
  });

  return null;
}
