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

/**
 * ALPHA 2.0 — FUTURE DESIGN SYSTEM Spatial & Product Stage Lighting Architecture (Part B3 & Part C4):
 * - Layer A: Cool Frost-to-Obsidian-Navy Hemisphere Spatial Bounce (#CFD9F2 -> #141D42)
 * - Layer B: Practical Architectural Light Channels (Ultramarine horizon alcove + Ion-Cyan Optical Halo totem)
 * - Layer C: West Twilight Glazing Directional Key (sculpts contact shadows & Frost plinth contrast)
 * - Layer D: Dedicated Product Photography Rig (Neutral Frost softbox key + colored Ultramarine/Cyan/Violet rim)
 * - Layer E: Spectral-Violet Grazing Wash sculpting the angled acoustic diffuser blades
 */
export function ListeningRoomLighting({ quality }: ListeningRoomLightingProps) {
  const hemiRef = useRef<THREE.HemisphereLight>(null);
  const windowDirRef = useRef<THREE.DirectionalLight>(null);
  const practicalNicheRef = useRef<THREE.PointLight>(null);
  const practicalLampRef = useRef<THREE.PointLight>(null);
  const materialGrazeRightRef = useRef<THREE.PointLight>(null);
  const indirectSofaFillRef = useRef<THREE.PointLight>(null);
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
  const workColorKey = useMemo(() => new THREE.Color('#EEF2FA'), []);
  const workColorRim = useMemo(() => new THREE.Color('#50D9E8'), []);

  useFrame((_, delta) => {
    const p = liveTimeline.assemblyProgress;
    const damp = delta > 0.18 ? 1.0 : 1 - Math.exp(-delta * 6.5);

    const daylightBuild = evalStageProgress(p, 0.05, 0.58);
    const practicalActivation = evalStageProgress(p, 0.58, 0.98);
    const stageFocusDim = 1 - (liveTimeline.activeDepartProgress ?? 0) * 0.28;

    if (hemiRef.current) {
      hemiRef.current.intensity =
        (0.28 + daylightBuild * 0.24 + practicalActivation * 0.12) * stageFocusDim;
    }

    if (windowDirRef.current) {
      windowDirRef.current.intensity =
        (0.95 + daylightBuild * 1.45 + practicalActivation * 0.35) * stageFocusDim;
    }

    if (practicalNicheRef.current) {
      practicalNicheRef.current.intensity =
        (0.12 + practicalActivation * 1.55) * stageFocusDim;
    }

    if (materialGrazeRightRef.current) {
      materialGrazeRightRef.current.intensity =
        (0.12 + practicalActivation * 2.15) * stageFocusDim;
    }

    if (indirectSofaFillRef.current) {
      indirectSofaFillRef.current.intensity =
        (0.10 + daylightBuild * 0.32 + practicalActivation * 0.28) * stageFocusDim;
    }

    if (practicalLampRef.current) {
      practicalLampRef.current.intensity =
        (0.10 + practicalActivation * 2.35) * stageFocusDim;
    }

    const stopIdx = liveTimeline.activeStopIndex;
    if (stopIdx >= 0 && stopIdx < ROOM_PRODUCT_PLACEMENTS.length) {
      const stop = ROOM_PRODUCT_PLACEMENTS[stopIdx];
      const rig = stop.lightingRig;
      const livePos = liveTimeline.activeProductWorldPos ?? stop.position;
      const departBoost = 1 + (liveTimeline.activeDepartProgress ?? 0) * 0.42;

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

      if (productKeySpotRef.current) {
        productKeySpotRef.current.position.lerp(desiredKeyPos, damp);
        productKeySpotRef.current.color.lerp(workColorKey, damp);
        productKeySpotRef.current.intensity = THREE.MathUtils.lerp(
          productKeySpotRef.current.intensity,
          rig.keyIntensity * departBoost,
          damp
        );
      }
      if (productRimRef.current) {
        productRimRef.current.position.lerp(desiredRimPos, damp);
        productRimRef.current.color.lerp(workColorRim, damp);
        productRimRef.current.intensity = THREE.MathUtils.lerp(
          productRimRef.current.intensity,
          rig.rimIntensity * departBoost,
          damp
        );
      }
    } else {
      desiredKeyPos.set(-0.35, 3.02, 0.75);
      desiredKeyTarget.set(-0.45, 0.58, -1.85);
      desiredRimPos.set(-2.75, 1.75, -1.35);
      workColorKey.set('#EEF2FA');
      workColorRim.set('#50D9E8');

      if (productKeySpotRef.current) {
        productKeySpotRef.current.position.lerp(desiredKeyPos, damp);
        productKeySpotRef.current.color.lerp(workColorKey, damp);
        productKeySpotRef.current.intensity = THREE.MathUtils.lerp(
          productKeySpotRef.current.intensity,
          0.38 + practicalActivation * 2.25,
          damp
        );
      }
      if (productRimRef.current) {
        productRimRef.current.position.lerp(desiredRimPos, damp);
        productRimRef.current.color.lerp(workColorRim, damp);
        productRimRef.current.intensity = THREE.MathUtils.lerp(
          productRimRef.current.intensity,
          0.30 + daylightBuild * 1.35,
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

      <Environment
        files="/hdri/studio_small_09_1k.hdr"
        environmentIntensity={quality.envIntensity * 1.12}
      />

      {/* Layer A: Frost-Sky to Obsidian-Navy Spatial Bounce */}
      <hemisphereLight ref={hemiRef} args={['#CFD9F2', '#16204A', 0.62]} />

      {/* Layer C: West Light-Veil Glazing Clean Architectural Daylight */}
      <directionalLight
        ref={windowDirRef}
        position={[-6.6, 3.65, 0.55]}
        color="#DCE6FA"
        intensity={2.65}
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

      {/* Layer D: Dedicated Product Softbox Key */}
      <spotLight
        ref={productKeySpotRef}
        position={[-0.35, 3.02, 0.75]}
        target={keyTargetObj}
        color="#EEF2FA"
        intensity={2.65}
        distance={9.5}
        angle={0.76}
        penumbra={0.92}
        decay={1.45}
      />

      {/* Layer D: Sculpted Colored Rim Light */}
      <pointLight
        ref={productRimRef}
        position={[-2.75, 1.75, -1.35]}
        color="#50D9E8"
        intensity={1.65}
        distance={5.6}
        decay={1.6}
      />

      {/* Layer B: Electric-Ultramarine Horizon Alcove Wash */}
      <pointLight
        ref={practicalNicheRef}
        position={[0.0, 2.08, -2.15]}
        color="#6E85FF"
        intensity={1.55}
        distance={5.8}
        decay={1.65}
      />

      {/* Layer E: Spectral-Violet Grazing Wash Across Right Diffuser Array */}
      <pointLight
        ref={materialGrazeRightRef}
        position={[2.35, 2.75, -2.52]}
        color="#9875FF"
        intensity={2.15}
        distance={6.8}
        decay={1.6}
      />

      {/* Layer C: Soft Frost Lounge Fill */}
      <pointLight
        ref={indirectSofaFillRef}
        position={[1.85, 2.45, 2.35]}
        color="#DCE5FA"
        intensity={1.25}
        distance={7.5}
        decay={1.7}
      />

      {/* Layer B: Ion-Cyan & Frost Optical Halo Floor Totem Pool */}
      <pointLight
        ref={practicalLampRef}
        position={[1.92, 1.82, 0.94]}
        color="#64E0F0"
        intensity={2.35}
        distance={5.6}
        decay={1.65}
      />
    </group>
  );
}
