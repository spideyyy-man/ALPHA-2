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
  const ceilingWashRef = useRef<THREE.PointLight>(null);
  const floorLampRef = useRef<THREE.PointLight>(null);

  const keyTargetObj = useMemo(() => {
    const obj = new THREE.Object3D();
    obj.position.set(-0.2, 0.65, -1.6);
    return obj;
  }, []);

  const desiredKeyPos = useMemo(() => new THREE.Vector3(), []);
  const desiredKeyTarget = useMemo(() => new THREE.Vector3(), []);
  const desiredRimPos = useMemo(() => new THREE.Vector3(), []);
  const workColorKey = useMemo(() => new THREE.Color('#F2EFE8'), []);
  const workColorRim = useMemo(() => new THREE.Color('#B8CCD2'), []);

  useFrame((_, delta) => {
    const p = liveTimeline.assemblyProgress;
    const phase = liveTimeline.phase;
    const damp = 1 - Math.exp(-delta * 6.0);

    // Stage 00 & 01: Extremely subtle environmental horizon depth in #111619 space
    // Part 3: Progressive daylight & architectural interior activation as walls & windows form
    const arrivalBase = phase === 'arrival' || phase === 'opening' ? 0.12 : 0.18;
    const daylightReveal = evalStageProgress(p, 0.10, 0.62);
    const roomActivation = evalStageProgress(p, 0.68, 0.98);

    if (hemiRef.current) {
      hemiRef.current.intensity = arrivalBase + daylightReveal * 0.42 + roomActivation * 0.22;
    }

    if (windowDirRef.current) {
      windowDirRef.current.intensity = 0.18 + daylightReveal * 1.45 + roomActivation * 0.35;
    }

    if (ceilingWashRef.current) {
      ceilingWashRef.current.intensity = 0.08 + roomActivation * 2.15;
    }

    if (floorLampRef.current) {
      floorLampRef.current.intensity = 0.04 + roomActivation * 1.45;
    }

    // Product-specific studio photography lighting (softbox key + controlled grazing rim)
    const stopIdx = liveTimeline.activeStopIndex;
    if (stopIdx >= 0 && stopIdx < ROOM_PRODUCT_PLACEMENTS.length) {
      const stop = ROOM_PRODUCT_PLACEMENTS[stopIdx];
      const rig = stop.lightingRig;

      desiredKeyPos.set(
        stop.position[0] + rig.keyOffset[0],
        stop.position[1] + rig.keyOffset[1],
        stop.position[2] + rig.keyOffset[2]
      );
      desiredKeyTarget.set(
        stop.position[0],
        stop.position[1] + stop.centerHeightOffset,
        stop.position[2]
      );
      desiredRimPos.set(
        stop.position[0] + rig.rimOffset[0],
        stop.position[1] + rig.rimOffset[1],
        stop.position[2] + rig.rimOffset[2]
      );

      workColorKey.set(rig.keyColor);
      workColorRim.set(rig.rimColor);

      if (keySpotRef.current) {
        keySpotRef.current.position.lerp(desiredKeyPos, damp);
        keySpotRef.current.color.lerp(workColorKey, damp);
        keySpotRef.current.intensity = THREE.MathUtils.lerp(
          keySpotRef.current.intensity,
          rig.keyIntensity,
          damp
        );
      }
      if (rimLightRef.current) {
        rimLightRef.current.position.lerp(desiredRimPos, damp);
        rimLightRef.current.color.lerp(workColorRim, damp);
        rimLightRef.current.intensity = THREE.MathUtils.lerp(
          rimLightRef.current.intensity,
          rig.rimIntensity,
          damp
        );
      }
    } else {
      desiredKeyPos.set(0.45, 3.02, 0.65);
      desiredKeyTarget.set(-0.35, 0.62, -1.85);
      desiredRimPos.set(-2.95, 1.85, -1.25);
      workColorKey.set('#F2EFE8');
      workColorRim.set('#B4C7CC');

      if (keySpotRef.current) {
        keySpotRef.current.position.lerp(desiredKeyPos, damp);
        keySpotRef.current.color.lerp(workColorKey, damp);
        keySpotRef.current.intensity = THREE.MathUtils.lerp(
          keySpotRef.current.intensity,
          0.25 + roomActivation * 2.2,
          damp
        );
      }
      if (rimLightRef.current) {
        rimLightRef.current.position.lerp(desiredRimPos, damp);
        rimLightRef.current.color.lerp(workColorRim, damp);
        rimLightRef.current.intensity = THREE.MathUtils.lerp(
          rimLightRef.current.intensity,
          0.15 + daylightReveal * 1.15,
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

      {/* Controlled studio HDRI for physically plausible satin metallic reflections */}
      <Environment
        files="/hdri/studio_small_09_1k.hdr"
        environmentIntensity={quality.envIntensity}
      />

      {/* 1. Ambient sky-to-limestone architectural bounce */}
      <hemisphereLight ref={hemiRef} args={['#9eb0b5', '#2a2e30', 0.72]} />

      {/* 2. West tall architectural glazing overcast Nordic daylight */}
      <directionalLight
        ref={windowDirRef}
        position={[-6.6, 3.7, 0.35]}
        color="#E4ECEE"
        intensity={1.95}
        castShadow={quality.shadows}
        shadow-mapSize-width={quality.shadowMapSize}
        shadow-mapSize-height={quality.shadowMapSize}
        shadow-camera-near={1.0}
        shadow-camera-far={15.0}
        shadow-camera-left={-4.6}
        shadow-camera-right={4.6}
        shadow-camera-top={3.6}
        shadow-camera-bottom={-3.6}
        shadow-bias={-0.0004}
      />

      {/* 3. Large softbox key spotlight (steers smoothly to each product's tailored angle) */}
      <spotLight
        ref={keySpotRef}
        position={[0.45, 3.02, 0.65]}
        target={keyTargetObj}
        color="#F2EFE8"
        intensity={2.45}
        distance={9.0}
        angle={0.72}
        penumbra={0.88}
        decay={1.5}
      />

      {/* 4. Controlled grazing / rim light revealing brushed metal & lathe construction */}
      <pointLight
        ref={rimLightRef}
        position={[-2.95, 1.85, -1.25]}
        color="#B8CCD2"
        intensity={1.35}
        distance={4.8}
        decay={1.7}
      />

      {/* 5. Neutral-warm 3600K concealed architectural ceiling cove wash */}
      <pointLight
        ref={ceilingWashRef}
        position={[-0.15, 2.95, -2.55]}
        color="#F0EBE1"
        intensity={2.2}
        distance={8.2}
        decay={1.6}
      />

      {/* 6. Reading lounge floor lamp soft porcelain pool */}
      <pointLight
        ref={floorLampRef}
        position={[1.92, 1.78, 0.92]}
        color="#F2EDE2"
        intensity={1.5}
        distance={5.4}
        decay={1.75}
      />
    </group>
  );
}
