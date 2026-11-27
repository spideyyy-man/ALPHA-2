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
  const duskDirRef = useRef<THREE.DirectionalLight>(null);
  const keySpotRef = useRef<THREE.SpotLight>(null);
  const northCoveRef = useRef<THREE.PointLight>(null);
  const floorLampRef = useRef<THREE.PointLight>(null);

  const keyTargetObj = useMemo(() => {
    const obj = new THREE.Object3D();
    obj.position.set(-0.2, 0.65, -1.6);
    return obj;
  }, []);

  const desiredSpotPos = useMemo(() => new THREE.Vector3(), []);
  const desiredSpotTarget = useMemo(() => new THREE.Vector3(), []);

  useFrame((_, delta) => {
    const p = liveTimeline.assemblyProgress;
    const damp = 1 - Math.exp(-delta * 6.5);

    // Stage A -> D gradual lighting calibration:
    // Soft twilight structural light appears first, followed by warm 2700K residential equilibrium in Stage D.
    const archReveal = evalStageProgress(p, 0.02, 0.45);
    const warmActivation = evalStageProgress(p, 0.68, 0.98);

    if (hemiRef.current) {
      hemiRef.current.intensity = 0.24 + archReveal * 0.22 + warmActivation * 0.16;
    }

    if (duskDirRef.current) {
      duskDirRef.current.intensity = 0.35 + archReveal * 0.95;
    }

    if (northCoveRef.current) {
      northCoveRef.current.intensity = 0.3 + warmActivation * 2.35;
    }

    if (floorLampRef.current) {
      floorLampRef.current.intensity = 0.15 + warmActivation * 1.95;
    }

    // Smoothly steer the architectural ceiling key spotlight toward the active focused product
    const stopIdx = liveTimeline.activeStopIndex;
    if (stopIdx >= 0 && stopIdx < ROOM_PRODUCT_PLACEMENTS.length) {
      const stop = ROOM_PRODUCT_PLACEMENTS[stopIdx];
      desiredSpotPos.set(
        stop.position[0] + stop.keyLightOffset[0],
        stop.position[1] + stop.keyLightOffset[1],
        stop.position[2] + stop.keyLightOffset[2]
      );
      desiredSpotTarget.set(
        stop.position[0],
        stop.position[1] + stop.centerHeightOffset,
        stop.position[2]
      );
    } else {
      desiredSpotPos.set(0.35, 3.05, 0.45);
      desiredSpotTarget.set(-0.35, 0.62, -1.85);
    }

    if (keySpotRef.current) {
      keySpotRef.current.position.lerp(desiredSpotPos, damp);
      keyTargetObj.position.lerp(desiredSpotTarget, damp);
      keyTargetObj.updateMatrixWorld();

      const focusBoost = stopIdx >= 0 ? 1.35 : 1.0;
      keySpotRef.current.intensity = (0.4 + warmActivation * 2.8) * focusBoost;
    }
  });

  return (
    <group name="listening-room-lighting">
      <primitive object={keyTargetObj} />

      {/* Controlled 1K studio HDRI solely for realistic metallic specular rolloff on anodized aluminum & brass */}
      <Environment
        files="/hdri/studio_small_09_1k.hdr"
        environmentIntensity={quality.envIntensity}
      />

      {/* 1. Ambient room bounce (warm taupe ceiling / smoked oak floor) */}
      <hemisphereLight
        ref={hemiRef}
        args={['#4a3f35', '#1d1712', 0.62]}
      />

      {/* 2. West architectural window twilight directional light */}
      <directionalLight
        ref={duskDirRef}
        position={[-6.4, 3.4, 0.25]}
        color="#9db5d8"
        intensity={1.3}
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

      {/* 3. Ceiling recessed low-glare 2700K architectural key spotlight */}
      <spotLight
        ref={keySpotRef}
        position={[0.35, 3.05, 0.45]}
        target={keyTargetObj}
        color="#f6dec0"
        intensity={3.2}
        distance={8.5}
        angle={0.68}
        penumbra={0.82}
        decay={1.55}
      />

      {/* 4. Concealed 2700K North media & hearth ceiling cove wash */}
      <pointLight
        ref={northCoveRef}
        position={[-0.25, 2.95, -2.65]}
        color="#efc794"
        intensity={2.65}
        distance={7.8}
        decay={1.65}
      />

      {/* 5. Reading lounge blackened-brass floor lamp warm pool */}
      <pointLight
        ref={floorLampRef}
        position={[1.92, 1.78, 0.92]}
        color="#f5ca8f"
        intensity={2.1}
        distance={5.6}
        decay={1.75}
      />
    </group>
  );
}
