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
 * Section 2.5 & Section 5.2 — Five-Layer Residential & Studio Photography Lighting Architecture:
 * - Layer A: Architectural Ambient Bounce (Hemisphere sky-to-oak bounce — reveals shadow detail without flattening)
 * - Layer B: Practical Lights (Warm alabaster floor lamp + recessed media niche linear wash)
 * - Layer C: Indirect Lighting (Subtle perimeter ceiling cove + West window courtyard bounce)
 * - Layer D: Product Photography Rig (Bespoke soft key + controlled fill + edge rim per ALPHA instrument)
 * - Layer E: Material Definition Grazing (Angled architectural grazing across smoked walnut, Pietra stone & bouclé)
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
  const workColorKey = useMemo(() => new THREE.Color('#F5EFE5'), []);
  const workColorRim = useMemo(() => new THREE.Color('#C8D4DA'), []);

  useFrame((_, delta) => {
    const p = liveTimeline.assemblyProgress;
    const damp = delta > 0.18 ? 1.0 : 1 - Math.exp(-delta * 6.5);

    // At p = 0 (Gate C initial structural shell), natural twilight through the West opening makes
    // the incomplete architectural space clearly legible (never a pitch-black screen!).
    const daylightBuild = evalStageProgress(p, 0.05, 0.58);
    const practicalActivation = evalStageProgress(p, 0.58, 0.98);

    // Subtle interior focus attenuation when a product advances into the foreground stage
    const stageFocusDim = 1 - (liveTimeline.activeDepartProgress ?? 0) * 0.26;

    // Layer A — Restrained Architectural Ambient
    if (hemiRef.current) {
      hemiRef.current.intensity =
        (0.24 + daylightBuild * 0.22 + practicalActivation * 0.10) * stageFocusDim;
    }

    // Layer C & E — West Glazing Architectural Daylight & Grazing Floor Sheen
    if (windowDirRef.current) {
      windowDirRef.current.intensity =
        (0.95 + daylightBuild * 1.45 + practicalActivation * 0.35) * stageFocusDim;
    }

    // Layer B — Practical Recessed Walnut Media Niche Linear Wash
    if (practicalNicheRef.current) {
      practicalNicheRef.current.intensity =
        (0.10 + practicalActivation * 1.35) * stageFocusDim;
    }

    // Layer E — Material Grazing Across Right Smoked Walnut & Acoustic Textile Niche
    if (materialGrazeRightRef.current) {
      materialGrazeRightRef.current.intensity =
        (0.10 + practicalActivation * 2.45) * stageFocusDim;
    }

    // Layer C — Soft Indirect Lounge Bounce (reveals taupe bouclé seams without overexposing!)
    if (indirectSofaFillRef.current) {
      indirectSofaFillRef.current.intensity =
        (0.08 + daylightBuild * 0.28 + practicalActivation * 0.24) * stageFocusDim;
    }

    // Layer B — Practical Alabaster Floor Lamp Pool
    if (practicalLampRef.current) {
      practicalLampRef.current.intensity =
        (0.08 + practicalActivation * 2.25) * stageFocusDim;
    }

    // Layer D — Dedicated Product Photography Rig (tracks active product's live world position)
    const stopIdx = liveTimeline.activeStopIndex;
    if (stopIdx >= 0 && stopIdx < ROOM_PRODUCT_PLACEMENTS.length) {
      const stop = ROOM_PRODUCT_PLACEMENTS[stopIdx];
      const rig = stop.lightingRig;
      const livePos = liveTimeline.activeProductWorldPos ?? stop.position;
      const departBoost = 1 + (liveTimeline.activeDepartProgress ?? 0) * 0.38;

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
      workColorKey.set('#F5EFE4');
      workColorRim.set('#C8D4DA');

      if (productKeySpotRef.current) {
        productKeySpotRef.current.position.lerp(desiredKeyPos, damp);
        productKeySpotRef.current.color.lerp(workColorKey, damp);
        productKeySpotRef.current.intensity = THREE.MathUtils.lerp(
          productKeySpotRef.current.intensity,
          0.35 + practicalActivation * 2.15,
          damp
        );
      }
      if (productRimRef.current) {
        productRimRef.current.position.lerp(desiredRimPos, damp);
        productRimRef.current.color.lerp(workColorRim, damp);
        productRimRef.current.intensity = THREE.MathUtils.lerp(
          productRimRef.current.intensity,
          0.25 + daylightBuild * 1.15,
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

      {/* Controlled softbox studio environment reflections */}
      <Environment
        files="/hdri/studio_small_09_1k.hdr"
        environmentIntensity={quality.envIntensity * 1.05}
      />

      {/* Layer A: Restrained Sky-to-Smoked-Oak Architectural Ambient */}
      <hemisphereLight ref={hemiRef} args={['#c8c4bc', '#4a3320', 0.56]} />

      {/* Layer C & E: West Tall Glazing Natural Daylight (balanced neutral-warm 4700K) */}
      <directionalLight
        ref={windowDirRef}
        position={[-6.6, 3.65, 0.55]}
        color="#F4EEE3"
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

      {/* Layer D: Large Softbox Product Key Light */}
      <spotLight
        ref={productKeySpotRef}
        position={[-0.35, 3.02, 0.75]}
        target={keyTargetObj}
        color="#F5EFE4"
        intensity={2.5}
        distance={9.5}
        angle={0.76}
        penumbra={0.92}
        decay={1.45}
      />

      {/* Layer D: Controlled Product Edge Rim */}
      <pointLight
        ref={productRimRef}
        position={[-2.75, 1.75, -1.35]}
        color="#C8D4DA"
        intensity={1.45}
        distance={5.4}
        decay={1.65}
      />

      {/* Layer B: Practical Recessed Media Niche Linear Grazing Wash */}
      <pointLight
        ref={practicalNicheRef}
        position={[0.0, 2.08, -2.15]}
        color="#F4E5CE"
        intensity={1.45}
        distance={5.8}
        decay={1.7}
      />

      {/* Layer E: Grazing Wash Revealing Smoked Walnut Panels & Kvadrat Acoustic Textile */}
      <pointLight
        ref={materialGrazeRightRef}
        position={[2.35, 2.75, -2.52]}
        color="#F5E3C8"
        intensity={2.45}
        distance={6.8}
        decay={1.6}
      />

      {/* Layer C: Soft Indirect Lounge Bounce */}
      <pointLight
        ref={indirectSofaFillRef}
        position={[1.85, 2.45, 2.35]}
        color="#E8E0D4"
        intensity={1.15}
        distance={7.5}
        decay={1.75}
      />

      {/* Layer B: Practical Alabaster Floor Lamp Intimate Pool */}
      <pointLight
        ref={practicalLampRef}
        position={[1.92, 1.82, 0.94]}
        color="#F6DFBC"
        intensity={2.3}
        distance={5.6}
        decay={1.7}
      />
    </group>
  );
}
