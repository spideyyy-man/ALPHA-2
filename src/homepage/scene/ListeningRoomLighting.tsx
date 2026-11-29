import { useMemo, useRef } from 'react';
import * as THREE from 'three';
import { useFrame } from '@react-three/fiber';
import { Environment } from '@react-three/drei';
import { QualitySettings } from '../../rendering/quality';
import { ROOM_PRODUCT_PLACEMENTS } from '../../catalog/products';
import { evalStageProgress, liveTimeline } from '../timeline/assemblyController';

interface ListeningRoomLightingProps {
  quality: QualitySettings;
}

export function ListeningRoomLighting({ quality }: ListeningRoomLightingProps) {
  const hemiRef = useRef<THREE.HemisphereLight>(null);
  const windowDirRef = useRef<THREE.DirectionalLight>(null);
  const keySpotRef = useRef<THREE.SpotLight>(null);
  const rimLightRef = useRef<THREE.PointLight>(null);
  const northCoveLeftRef = useRef<THREE.PointLight>(null);
  const northCoveRightRef = useRef<THREE.PointLight>(null);
  const eastFillRef = useRef<THREE.PointLight>(null);
  const floorLampRef = useRef<THREE.PointLight>(null);

  const keyTargetObj = useMemo(() => {
    const obj = new THREE.Object3D();
    obj.position.set(-0.2, 0.65, -1.6);
    return obj;
  }, []);

  const desiredKeyPos = useMemo(() => new THREE.Vector3(), []);
  const desiredKeyTarget = useMemo(() => new THREE.Vector3(), []);
  const desiredRimPos = useMemo(() => new THREE.Vector3(), []);
  const workColorKey = useMemo(() => new THREE.Color('#F6F2EA'), []);
  const workColorRim = useMemo(() => new THREE.Color('#C8D6DE'), []);

  useFrame((_, delta) => {
    const p = liveTimeline.assemblyProgress;
    const phase = liveTimeline.phase;
    const damp = delta > 0.18 ? 1.0 : 1 - Math.exp(-delta * 6.5);

    // During intro ("HEAR THE UNSEEN."), keep a dramatic directional twilight gradient across the dark void.
    // During room-assembly, progressively activate natural window daylight, warm 3000K cove grazing, and lamp glow.
    const isIntro = phase === 'arrival' || phase === 'opening';
    const daylightReveal = evalStageProgress(p, 0.08, 0.60);
    const roomActivation = evalStageProgress(p, 0.62, 0.98);

    // Subtle interior dimming when a product departs into the foreground studio stage so product commands 55-60% focus
    const stageFocusDim = 1 - (liveTimeline.activeDepartProgress ?? 0) * 0.24;

    if (hemiRef.current) {
      const baseHemi = isIntro ? 0.10 : 0.14;
      hemiRef.current.intensity =
        (baseHemi + daylightReveal * 0.22 + roomActivation * 0.12) * stageFocusDim;
    }

    if (windowDirRef.current) {
      const baseWin = isIntro ? 0.65 : 0.55;
      windowDirRef.current.intensity =
        (baseWin + daylightReveal * 1.75 + roomActivation * 0.55) * stageFocusDim;
    }

    if (northCoveLeftRef.current) {
      northCoveLeftRef.current.intensity = (0.06 + roomActivation * 2.15) * stageFocusDim;
    }

    if (northCoveRightRef.current) {
      // Warm architectural grazing wash across the oiled American walnut vertical slats
      northCoveRightRef.current.intensity = (0.06 + roomActivation * 2.95) * stageFocusDim;
    }

    if (eastFillRef.current) {
      eastFillRef.current.intensity = (0.05 + daylightReveal * 0.65 + roomActivation * 0.55) * stageFocusDim;
    }

    if (floorLampRef.current) {
      floorLampRef.current.intensity = (0.04 + roomActivation * 2.05) * stageFocusDim;
    }

    // Dedicated Product Studio Photography Rig (tracks active product's live world coordinates!)
    const stopIdx = liveTimeline.activeStopIndex;
    if (stopIdx >= 0 && stopIdx < ROOM_PRODUCT_PLACEMENTS.length) {
      const stop = ROOM_PRODUCT_PLACEMENTS[stopIdx];
      const rig = stop.lightingRig;
      const livePos = liveTimeline.activeProductWorldPos ?? stop.position;
      const departBoost = 1 + (liveTimeline.activeDepartProgress ?? 0) * 0.35;

      desiredKeyPos.set(
        livePos[0] + rig.keyOffset[0],
        livePos[1] + rig.keyOffset[1],
        livePos[2] + rig.keyOffset[2]
      );
      desiredKeyTarget.set(
        livePos[0],
        livePos[1] + stop.centerHeightOffset,
        livePos[2]
      );
      desiredRimPos.set(
        livePos[0] + rig.rimOffset[0],
        livePos[1] + rig.rimOffset[1],
        livePos[2] + rig.rimOffset[2]
      );

      workColorKey.set(rig.keyColor);
      workColorRim.set(rig.rimColor);

      if (keySpotRef.current) {
        keySpotRef.current.position.lerp(desiredKeyPos, damp);
        keySpotRef.current.color.lerp(workColorKey, damp);
        keySpotRef.current.intensity = THREE.MathUtils.lerp(
          keySpotRef.current.intensity,
          rig.keyIntensity * departBoost,
          damp
        );
      }
      if (rimLightRef.current) {
        rimLightRef.current.position.lerp(desiredRimPos, damp);
        rimLightRef.current.color.lerp(workColorRim, damp);
        rimLightRef.current.intensity = THREE.MathUtils.lerp(
          rimLightRef.current.intensity,
          rig.rimIntensity * departBoost,
          damp
        );
      }
    } else {
      desiredKeyPos.set(0.35, 3.05, 0.85);
      desiredKeyTarget.set(-0.25, 0.60, -1.75);
      desiredRimPos.set(-2.85, 1.90, -1.15);
      workColorKey.set('#F7F1E6');
      workColorRim.set('#C8D6DE');

      if (keySpotRef.current) {
        keySpotRef.current.position.lerp(desiredKeyPos, damp);
        keySpotRef.current.color.lerp(workColorKey, damp);
        keySpotRef.current.intensity = THREE.MathUtils.lerp(
          keySpotRef.current.intensity,
          0.30 + roomActivation * 2.35,
          damp
        );
      }
      if (rimLightRef.current) {
        rimLightRef.current.position.lerp(desiredRimPos, damp);
        rimLightRef.current.color.lerp(workColorRim, damp);
        rimLightRef.current.intensity = THREE.MathUtils.lerp(
          rimLightRef.current.intensity,
          0.20 + daylightReveal * 1.25,
          damp
        );
      }
    }

    keyTargetObj.position.lerp(desiredKeyTarget, damp);
    keyTargetObj.updateMatrixWorld();
  });

  return (
    <group name="architectural-lighting">
      <primitive object={keyTargetObj} />

      {/* Controlled studio HDRI for authentic satin metal & smoked oak reflections */}
      <Environment
        files="/hdri/studio_small_09_1k.hdr"
        environmentIntensity={quality.envIntensity * 1.08}
      />

      {/* 1. Sky-to-Smoked-Oak Ambient Bounce */}
      <hemisphereLight ref={hemiRef} args={['#bac8d0', '#3d2f24', 0.72]} />

      {/* 2. West Tall Glazing Natural Architectural Daylight */}
      <directionalLight
        ref={windowDirRef}
        position={[-6.8, 3.85, 0.45]}
        color="#E2EAF0"
        intensity={2.45}
        castShadow={quality.shadows}
        shadow-mapSize-width={quality.shadowMapSize}
        shadow-mapSize-height={quality.shadowMapSize}
        shadow-camera-near={1.0}
        shadow-camera-far={15.5}
        shadow-camera-left={-4.6}
        shadow-camera-right={4.6}
        shadow-camera-top={3.6}
        shadow-camera-bottom={-3.6}
        shadow-bias={-0.0004}
      />

      {/* 3. Dedicated Product Softbox Key Spotlight */}
      <spotLight
        ref={keySpotRef}
        position={[0.35, 3.05, 0.85]}
        target={keyTargetObj}
        color="#F7F1E6"
        intensity={2.65}
        distance={9.5}
        angle={0.74}
        penumbra={0.90}
        decay={1.45}
      />

      {/* 4. Product Grazing Edge Rim Light */}
      <pointLight
        ref={rimLightRef}
        position={[-2.85, 1.90, -1.15]}
        color="#C8D6DE"
        intensity={1.55}
        distance={5.2}
        decay={1.65}
      />

      {/* 5A. Warm 3100K Ceiling Cove Wash — Pietra Hearth & Limewash Wall */}
      <pointLight
        ref={northCoveLeftRef}
        position={[-1.65, 2.94, -2.48]}
        color="#F4E3CA"
        intensity={2.2}
        distance={7.5}
        decay={1.6}
      />

      {/* 5B. Warm 3000K Ceiling Cove Wash — Oiled Walnut Acoustic Battens & Travertine Credenza */}
      <pointLight
        ref={northCoveRightRef}
        position={[1.95, 2.94, -2.52]}
        color="#F7DFBC"
        intensity={2.95}
        distance={7.8}
        decay={1.55}
      />

      {/* 6. Soft Warm-Stone Indirect Foreground Fill (Sofa & Rug) */}
      <pointLight
        ref={eastFillRef}
        position={[2.15, 2.35, 2.45]}
        color="#EAE0D2"
        intensity={1.2}
        distance={7.5}
        decay={1.7}
      />

      {/* 7. Intimate Reading Lounge Floor Lamp Warm Pool */}
      <pointLight
        ref={floorLampRef}
        position={[1.88, 1.80, 0.92]}
        color="#F8DFB8"
        intensity={2.05}
        distance={5.6}
        decay={1.7}
      />
    </group>
  );
}
