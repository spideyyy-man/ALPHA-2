import { useMemo } from 'react';
import * as THREE from 'three';
import { useFrame, useThree } from '@react-three/fiber';
import { ROOM_PRODUCT_PLACEMENTS } from '../../catalog/products';
import {
  evalStageProgress,
  liveTimeline,
  STOP_WINDOWS,
} from '../timeline/assemblyController';

interface CameraWaypoint {
  s: number;
  pos: THREE.Vector3;
  lookAt: THREE.Vector3;
  fov: number;
  rightShift: number;
}

function smoothstep01(t: number): number {
  const c = Math.max(0, Math.min(1, t));
  return c * c * (3 - 2 * c);
}

export function RoomCameraDirector() {
  const { camera, size } = useThree();

  // Piecewise dwell-aware camera keyframes across the continuous 0..1 scroll journey:
  // Wide Master Room -> Stop 01 -> Stop 02 -> Stop 03 -> Stop 04 -> Stop 05 -> Closing Architectural Pullback
  const waypoints = useMemo<CameraWaypoint[]>(() => {
    const masterWide: CameraWaypoint = {
      s: 0.0,
      pos: new THREE.Vector3(0.92, 1.62, 3.88),
      lookAt: new THREE.Vector3(-0.18, 0.76, -1.45),
      fov: 37,
      rightShift: 0,
    };

    const masterHoldEnd: CameraWaypoint = {
      s: 0.055,
      pos: new THREE.Vector3(0.84, 1.56, 3.68),
      lookAt: new THREE.Vector3(-0.28, 0.76, -1.55),
      fov: 36.5,
      rightShift: 0,
    };

    const list: CameraWaypoint[] = [masterWide, masterHoldEnd];

    STOP_WINDOWS.forEach((win, idx) => {
      const stop = ROOM_PRODUCT_PLACEMENTS[idx];
      const basePos = new THREE.Vector3(...stop.focusCameraPos);
      const baseLook = new THREE.Vector3(...stop.focusLookAt);

      // Gentle breathing drift (< 3cm) across the dwell plateau so the space feels alive yet steady for inspection
      const driftPos = basePos.clone().add(new THREE.Vector3(0.02, 0.01, -0.025));

      list.push({
        s: win.dwellStart,
        pos: basePos,
        lookAt: baseLook,
        fov: stop.focusFov,
        rightShift: stop.desktopRightShift,
      });

      list.push({
        s: win.dwellEnd,
        pos: driftPos,
        lookAt: baseLook.clone(),
        fov: stop.focusFov,
        rightShift: stop.desktopRightShift,
      });
    });

    // Closing serene wide architectural composition
    list.push({
      s: 0.955,
      pos: new THREE.Vector3(-0.78, 1.54, 3.76),
      lookAt: new THREE.Vector3(0.14, 0.74, -1.52),
      fov: 37,
      rightShift: 0,
    });
    list.push({
      s: 1.0,
      pos: new THREE.Vector3(-0.78, 1.54, 3.76),
      lookAt: new THREE.Vector3(0.14, 0.74, -1.52),
      fov: 37,
      rightShift: 0,
    });

    return list;
  }, []);

  const workPos = useMemo(() => new THREE.Vector3(), []);
  const workLook = useMemo(() => new THREE.Vector3(), []);
  const forwardVec = useMemo(() => new THREE.Vector3(), []);
  const rightVec = useMemo(() => new THREE.Vector3(), []);
  const viewOffsetVec = useMemo(() => new THREE.Vector3(), []);
  const worldUp = useMemo(() => new THREE.Vector3(0, 1, 0), []);

  useFrame((state, delta) => {
    const persp = camera as THREE.PerspectiveCamera;
    const damp = 1 - Math.exp(-delta * 7.5);
    const inspectDamp = 1 - Math.exp(-delta * 9.0);

    // Smooth scroll & inspection accumulators
    liveTimeline.smoothedScroll = THREE.MathUtils.lerp(
      liveTimeline.smoothedScroll,
      liveTimeline.scrollProgress,
      damp
    );
    liveTimeline.pitchOffset = THREE.MathUtils.lerp(
      liveTimeline.pitchOffset,
      liveTimeline.targetPitchOffset,
      inspectDamp
    );
    liveTimeline.zoomFactor = THREE.MathUtils.lerp(
      liveTimeline.zoomFactor,
      liveTimeline.targetZoomFactor,
      inspectDamp
    );

    const p = liveTimeline.assemblyProgress;
    const s = liveTimeline.smoothedScroll;

    // 1. Sample piecewise smoothstep camera path
    let segIdx = 0;
    for (let i = 0; i < waypoints.length - 1; i++) {
      if (s >= waypoints[i].s && s <= waypoints[i + 1].s) {
        segIdx = i;
        break;
      }
      if (s > waypoints[i + 1].s) {
        segIdx = i;
      }
    }

    const a = waypoints[segIdx];
    const b = waypoints[Math.min(waypoints.length - 1, segIdx + 1)];
    const span = Math.max(0.0001, b.s - a.s);
    const localT = smoothstep01((s - a.s) / span);

    workPos.lerpVectors(a.pos, b.pos, localT);
    workLook.lerpVectors(a.lookAt, b.lookAt, localT);
    let targetFov = THREE.MathUtils.lerp(a.fov, b.fov, localT);
    const baseRightShift = THREE.MathUtils.lerp(a.rightShift, b.rightShift, localT);

    // 2. During Stage A -> D parallel room assembly (before scroll), slowly glide from architectural threshold into wide master hold
    if (p < 1.0) {
      const introEase = evalStageProgress(p, 0.0, 1.0);
      workPos.z += (1 - introEase) * 0.62;
      workPos.y += (1 - introEase) * -0.14;
      targetFov += (1 - introEase) * 2.5;
    }

    // 3. Apply interactive zoom & vertical elevation pitch around the focused product
    if (liveTimeline.activeStopIndex >= 0) {
      viewOffsetVec.subVectors(workPos, workLook);
      const baseDist = viewOffsetVec.length();
      const zoomedDist = Math.max(0.46, baseDist * liveTimeline.zoomFactor);
      viewOffsetVec.normalize().multiplyScalar(zoomedDist);

      workPos.copy(workLook).add(viewOffsetVec);
      workPos.y = Math.max(0.24, Math.min(2.65, workPos.y + liveTimeline.pitchOffset * 0.55));
    }

    // 4. Responsive Left-3D / Right-Editorial framing!
    // On desktop viewports (aspect >= 1.08), shift camera lookAt along camera-right so the real 3D product
    // naturally occupies the LEFT HALF of the viewport without CSS hacks or distortion.
    // On mobile portrait viewports (aspect < 1.08), center horizontally and lift product into the top half above the bottom card.
    const aspect = size.width / Math.max(1, size.height);
    forwardVec.subVectors(workLook, workPos).normalize();
    rightVec.crossVectors(forwardVec, worldUp).normalize();

    if (aspect >= 1.08) {
      const aspectScale = Math.min(1.15, Math.max(0.75, aspect / 1.778));
      workLook.addScaledVector(rightVec, baseRightShift * aspectScale);
    } else if (baseRightShift > 0.01) {
      // Portrait / narrow viewport: frame product cleanly in upper 48% of screen above mobile editorial sheet
      workLook.y -= baseRightShift * 0.62;
      targetFov += 9.5;
    } else {
      // Portrait wide room hold: widen FOV so the architectural room breathes naturally on mobile
      targetFov += 14.0;
    }

    // 5. Subtle organic handheld breath in wide hold (disabled in reduced motion or close inspection)
    if (!liveTimeline.isInspecting && liveTimeline.activeStopIndex < 0 && p >= 1.0) {
      const t = state.clock.elapsedTime;
      workPos.x += Math.sin(t * 0.35) * 0.012;
      workPos.y += Math.cos(t * 0.28) * 0.008;
    }

    // Keep camera strictly inside architectural room envelope
    workPos.x = Math.max(-3.35, Math.min(3.35, workPos.x));
    workPos.y = Math.max(0.22, Math.min(2.95, workPos.y));
    workPos.z = Math.max(-2.75, Math.min(4.10, workPos.z));

    persp.position.copy(workPos);
    persp.lookAt(workLook);

    if (Math.abs(persp.fov - targetFov) > 0.02) {
      persp.fov = THREE.MathUtils.lerp(persp.fov, targetFov, damp);
      persp.updateProjectionMatrix();
    }
  });

  return null;
}
