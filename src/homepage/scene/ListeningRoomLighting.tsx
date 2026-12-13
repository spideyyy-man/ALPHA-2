import { useMemo, useRef } from 'react';
import * as THREE from 'three';
import { useFrame } from '@react-three/fiber';
import { QualitySettings } from '../../rendering/quality';
import { StudioEnvironmentRig } from '../../rendering/StudioEnvironmentRig';
import { ROOM_PRODUCT_PLACEMENTS } from '../../catalog/products';
import { evalStageProgress, liveTimeline } from '../timeline/assemblyController';
import { pointerBus } from '../../motion/motionEngine';

interface ListeningRoomLightingProps {
  quality: QualitySettings;
}

/**
 * ALPHA 2.0 — Calibrated Architectural & Studio Photography Lighting Rig:
 * - Procedural <StudioEnvironmentRig preset="room" /> (zero 1.58 MB HDRI fetch, crisp negative-fill contrast)
 * - 4 disciplined physical lights (decay={2}) with genuine dark-to-light contrast hierarchy:
 *   1. Neutral Gallery Hemisphere Bounce
 *   2. West Architectural Daylight Key (4600K warm-neutral, PCFSoft shadow caster)
 *   3. Dedicated Product Photography Key Spot (sweeps subtly with cursor for living brushed-metal glints)
 *   4. Warm 2700K Practical Alabaster Luminaire + Controlled Product Edge Rim
 */
export function ListeningRoomLighting({ quality }: ListeningRoomLightingProps) {
  const hemiRef = useRef<THREE.HemisphereLight>(null);
  const windowDirRef = useRef<THREE.DirectionalLight>(null);
  const practicalLampRef = useRef<THREE.PointLight>(null);
  const productKeySpotRef = useRef<THREE.SpotLight>(null);
  const productRimRef = useRef<THREE.PointLight>(null);

  const keyTargetObj = useMemo(() => {
    const obj = new THREE.Object3D();
    obj.position.set(-0.2, 0.65, -1.6);
    return obj;
  }, []);

  const desiredKeyPos = useMemo(() => new THREE.Vector3(), []);
  const desiredKeyTarget = useMemo(() => new THREE.Vector3(), []);
  const desiredRimPos = useMemo(() => new THREE.Vector3(), []);
  const workColorKey = useMemo(() => new THREE.Color('#F8F7F4'), []);
  const workColorRim = useMemo(() => new THREE.Color('#B8D8F8'), []);

  useFrame((_, delta) => {
    const p = liveTimeline.assemblyProgress;
    const damp = delta > 0.18 ? 1.0 : 1 - Math.exp(-delta * 6.5);

    const daylightBuild = evalStageProgress(p, 0.04, 0.64, 'heavy');
    const practicalActivation = evalStageProgress(p, 0.56, 0.98, 'medium');
    const stageFocusDim = 1 - (liveTimeline.activeDepartProgress ?? 0) * 0.34;

    if (hemiRef.current) {
      hemiRef.current.intensity =
        (0.24 + daylightBuild * 0.24 + practicalActivation * 0.10) * stageFocusDim;
    }

    if (windowDirRef.current) {
      windowDirRef.current.intensity =
        (0.75 + daylightBuild * 1.55 + practicalActivation * 0.22) * stageFocusDim;
    }

    if (practicalLampRef.current) {
      practicalLampRef.current.intensity =
        (0.15 + practicalActivation * 3.8) * stageFocusDim;
    }

    const stopIdx = liveTimeline.activeStopIndex;
    if (stopIdx >= 0 && stopIdx < ROOM_PRODUCT_PLACEMENTS.length) {
      const stop = ROOM_PRODUCT_PLACEMENTS[stopIdx];
      const rig = stop.lightingRig;
      const livePos = liveTimeline.activeProductWorldPos ?? stop.position;
      const departBoost = 1 + (liveTimeline.activeDepartProgress ?? 0) * 0.65;

      // Living studio key specular sweep driven by damped cursor bus
      const cursorSweepX = pointerBus.smoothX * 0.38 * (liveTimeline.activeDepartProgress ?? 0);
      const cursorSweepY = pointerBus.smoothY * 0.22 * (liveTimeline.activeDepartProgress ?? 0);

      desiredKeyPos.set(
        livePos[0] + rig.keyOffset[0] + cursorSweepX,
        livePos[1] + rig.keyOffset[1] + cursorSweepY,
        livePos[2] + rig.keyOffset[2]
      );
      desiredKeyTarget.set(
        livePos[0],
        livePos[1] + stop.centerHeightOffset,
        livePos[2]
      );
      desiredRimPos.set(
        livePos[0] + rig.rimOffset[0] - cursorSweepX * 0.45,
        livePos[1] + rig.rimOffset[1],
        livePos[2] + rig.rimOffset[2]
      );

      workColorKey.set('#F8F7F4');
      workColorRim.set(rig.rimColor);

      if (productKeySpotRef.current) {
        productKeySpotRef.current.position.lerp(desiredKeyPos, damp);
        productKeySpotRef.current.color.lerp(workColorKey, damp);
        productKeySpotRef.current.intensity = THREE.MathUtils.lerp(
          productKeySpotRef.current.intensity,
          rig.keyIntensity * 2.15 * departBoost,
          damp
        );
      }
      if (productRimRef.current) {
        productRimRef.current.position.lerp(desiredRimPos, damp);
        productRimRef.current.color.lerp(workColorRim, damp);
        productRimRef.current.intensity = THREE.MathUtils.lerp(
          productRimRef.current.intensity,
          rig.rimIntensity * 1.45 * departBoost,
          damp
        );
      }
    } else {
      desiredKeyPos.set(-0.35, 3.04, 0.82);
      desiredKeyTarget.set(-0.25, 0.62, -1.85);
      desiredRimPos.set(2.35, 2.68, -2.42);
      workColorKey.set('#F8F7F4');
      workColorRim.set('#DCE8FA');

      if (productKeySpotRef.current) {
        productKeySpotRef.current.position.lerp(desiredKeyPos, damp);
        productKeySpotRef.current.color.lerp(workColorKey, damp);
        productKeySpotRef.current.intensity = THREE.MathUtils.lerp(
          productKeySpotRef.current.intensity,
          1.4 + practicalActivation * 5.2,
          damp
        );
      }
      if (productRimRef.current) {
        productRimRef.current.position.lerp(desiredRimPos, damp);
        productRimRef.current.color.lerp(workColorRim, damp);
        productRimRef.current.intensity = THREE.MathUtils.lerp(
          productRimRef.current.intensity,
          0.4 + practicalActivation * 2.8,
          damp
        );
      }
    }

    keyTargetObj.position.lerp(desiredKeyTarget, damp);
    keyTargetObj.updateMatrixWorld();
  });

  return (
    <group name="layered-architectural-lighting">
      <primitive object={keyTargetObj} />

      <StudioEnvironmentRig preset="room" intensity={quality.envIntensity} />

      {/* 1. Neutral Gallery Sky -> Basalt Floor Hemisphere Bounce */}
      <hemisphereLight ref={hemiRef} args={['#EDEFF4', '#181B22', 0.54]} />

      {/* 2. West Architectural Glazing Daylight Key (Warm-Neutral 4600K, PCFSoft Shadow Caster) */}
      <directionalLight
        ref={windowDirRef}
        position={[-6.4, 3.85, 0.65]}
        color="#FFF3E2"
        intensity={2.45}
        castShadow={quality.shadows}
        shadow-mapSize-width={quality.shadowMapSize}
        shadow-mapSize-height={quality.shadowMapSize}
        shadow-camera-near={1.0}
        shadow-camera-far={15.0}
        shadow-camera-left={-4.4}
        shadow-camera-right={4.4}
        shadow-camera-top={3.5}
        shadow-camera-bottom={-3.5}
        shadow-bias={-0.0003}
        shadow-normalBias={0.024}
      />

      {/* 3. Dedicated Studio Product Photography Key Spot (Physical Inverse-Square Decay) */}
      <spotLight
        ref={productKeySpotRef}
        position={[-0.35, 3.04, 0.82]}
        target={keyTargetObj}
        color="#F8F7F4"
        intensity={6.2}
        distance={11.0}
        angle={0.76}
        penumbra={0.92}
        decay={2}
      />

      {/* 4A. Controlled Sculptural Edge Rim / Right Architectural Grazing Light */}
      <pointLight
        ref={productRimRef}
        position={[2.35, 2.68, -2.42]}
        color="#DCE8FA"
        intensity={2.8}
        distance={7.5}
        decay={2}
      />

      {/* 4B. Practical 2700K Warm Alabaster Floor Luminaire Pool */}
      <pointLight
        ref={practicalLampRef}
        position={[1.92, 1.78, 0.94]}
        color="#FFD4A0"
        intensity={3.6}
        distance={6.8}
        decay={2}
      />
    </group>
  );
}
