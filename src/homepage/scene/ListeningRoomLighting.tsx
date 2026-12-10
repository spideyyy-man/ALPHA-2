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
 * ALPHA 2.0 — Future-Facing Architectural Exhibition Pavilion Lighting:
 * - Layer A: Crisp Frost Sky to Soft-Graphite Floor Hemisphere Bounce (#E9EDF5 -> #283347)
 * - Layer B: Controlled Studio Cove & Optical Floor Luminaire Pools (#DCE8FC / #26C6DA)
 * - Layer C: High-Altitude West Glazing Architectural Daylight Key (#F4F7FC)
 * - Layer D: Dedicated Exhibition Product Photography Rig (Crisp Studio Key + Controlled Rim)
 * - Layer E: Architectural Grazing Wash Sculpting Right Brushed-Titanium Acoustic Louvers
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
  const workColorKey = useMemo(() => new THREE.Color('#F4F7FC'), []);
  const workColorRim = useMemo(() => new THREE.Color('#26C6DA'), []);

  useFrame((_, delta) => {
    const p = liveTimeline.smoothedAssemblyProgress;
    const damp = delta > 0.18 ? 1.0 : 1 - Math.exp(-delta * 6.5);

    const daylightBuild = evalStageProgress(p, 0.04, 0.62);
    const practicalActivation = evalStageProgress(p, 0.52, 0.98);
    const stageFocusDim = 1 - (liveTimeline.activeDepartProgress ?? 0) * 0.24;

    if (hemiRef.current) {
      hemiRef.current.intensity =
        (0.36 + daylightBuild * 0.28 + practicalActivation * 0.14) * stageFocusDim;
    }

    if (windowDirRef.current) {
      windowDirRef.current.intensity =
        (0.88 + daylightBuild * 1.28 + practicalActivation * 0.24) * stageFocusDim;
    }

    if (practicalNicheRef.current) {
      practicalNicheRef.current.intensity =
        (0.12 + practicalActivation * 1.25) * stageFocusDim;
    }

    if (materialGrazeRightRef.current) {
      materialGrazeRightRef.current.intensity =
        (0.12 + practicalActivation * 1.65) * stageFocusDim;
    }

    if (indirectSofaFillRef.current) {
      indirectSofaFillRef.current.intensity =
        (0.14 + daylightBuild * 0.42 + practicalActivation * 0.22) * stageFocusDim;
    }

    if (practicalLampRef.current) {
      practicalLampRef.current.intensity =
        (0.10 + practicalActivation * 1.65) * stageFocusDim;
    }

    const stopIdx = liveTimeline.activeStopIndex;
    if (stopIdx >= 0 && stopIdx < ROOM_PRODUCT_PLACEMENTS.length) {
      const stop = ROOM_PRODUCT_PLACEMENTS[stopIdx];
      const rig = stop.lightingRig;
      const livePos = liveTimeline.activeProductWorldPos ?? stop.position;
      const departBoost = 1 + (liveTimeline.activeDepartProgress ?? 0) * 0.45;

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
      workColorKey.set('#F4F7FC');
      workColorRim.set('#26C6DA');

      if (productKeySpotRef.current) {
        productKeySpotRef.current.position.lerp(desiredKeyPos, damp);
        productKeySpotRef.current.color.lerp(workColorKey, damp);
        productKeySpotRef.current.intensity = THREE.MathUtils.lerp(
          productKeySpotRef.current.intensity,
          0.55 + practicalActivation * 2.45,
          damp
        );
      }
      if (productRimRef.current) {
        productRimRef.current.position.lerp(desiredRimPos, damp);
        productRimRef.current.color.lerp(workColorRim, damp);
        productRimRef.current.intensity = THREE.MathUtils.lerp(
          productRimRef.current.intensity,
          0.35 + daylightBuild * 1.35,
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
        environmentIntensity={quality.envIntensity * 1.02}
      />

      {/* Layer A: Crisp Frost Sky to Soft-Graphite Floor Spatial Bounce */}
      <hemisphereLight ref={hemiRef} args={['#E9EDF5', '#283347', 0.92]} />

      {/* Layer C: West Glazing Natural Architectural Daylight */}
      <directionalLight
        ref={windowDirRef}
        position={[-6.6, 3.75, 0.55]}
        color="#F4F7FC"
        intensity={2.95}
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

      {/* Layer D: Dedicated Product Studio Key */}
      <spotLight
        ref={productKeySpotRef}
        position={[-0.35, 3.02, 0.75]}
        target={keyTargetObj}
        color="#F4F7FC"
        intensity={2.95}
        distance={10.0}
        angle={0.78}
        penumbra={0.92}
        decay={1.4}
      />

      {/* Layer D: Controlled Ion-Cyan / Studio Rim Light */}
      <pointLight
        ref={productRimRef}
        position={[-2.75, 1.75, -1.35]}
        color="#26C6DA"
        intensity={1.75}
        distance={6.2}
        decay={1.55}
      />

      {/* Layer B: Architectural Media Niche Cove Wash */}
      <pointLight
        ref={practicalNicheRef}
        position={[0.0, 2.08, -2.15]}
        color="#DCE8FC"
        intensity={1.55}
        distance={6.0}
        decay={1.6}
      />

      {/* Layer E: Grazing Wash Sculpting Right Titanium Acoustic Louvers */}
      <pointLight
        ref={materialGrazeRightRef}
        position={[2.35, 2.75, -2.52]}
        color="#DCE7FA"
        intensity={2.05}
        distance={7.0}
        decay={1.55}
      />

      {/* Layer C: Frost Capsule Lounge Fill */}
      <pointLight
        ref={indirectSofaFillRef}
        position={[1.85, 2.55, 2.35]}
        color="#E9EDF5"
        intensity={1.35}
        distance={8.2}
        decay={1.6}
      />

      {/* Layer B: Optical Floor Luminaire Pool */}
      <pointLight
        ref={practicalLampRef}
        position={[1.92, 1.82, 0.94]}
        color="#B8EBF5"
        intensity={2.10}
        distance={5.8}
        decay={1.6}
      />
    </group>
  );
}
