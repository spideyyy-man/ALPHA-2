import { useEffect, useMemo, useRef } from 'react';
import * as THREE from 'three';
import { useFrame } from '@react-three/fiber';
import { useGLTF } from '@react-three/drei';
import {
  CatalogProduct,
  FinishId,
  OrbitStageArchetype,
} from '../catalog/products';
import {
  applyProductFinishToMaterials,
  buildManufacturedProductScene,
} from '../rendering/productHardwareMaterial';
import { getOpticalHalationTexture } from '../rendering/beveledGeometry';
import { detectReducedMotion } from '../rendering/quality';
import { RoomTextureSet } from '../rendering/roomTextures';

export const ORBIT_RADIUS = 5.10;

export function getOrbitStageAngle(index: number, total: number): number {
  return (index / Math.max(1, total)) * Math.PI * 2;
}

export function getOrbitStageWorldPos(
  index: number,
  total: number,
  radius = ORBIT_RADIUS
): [number, number, number] {
  const theta = getOrbitStageAngle(index, total);
  return [Math.sin(theta) * radius, 0, Math.cos(theta) * radius];
}

/**
 * Museum-Grade Obsidian & Limestone Circular Exhibition Rotunda + Low-Profile Optical Compass Datum.
 * - Real granite/stone PBR roughness & normal maps on honed floor and gallery plinths.
 * - Smooth 64-segment optical glass & brushed titanium central waveguide lens (replaces chunky 8-sided cylinder).
 * - Low-profile central datum (height <= 0.44m) preserves 100% open sightlines across all 8 stages.
 */
export function CentralArchitecturalAnchor({
  textures,
  activeAccentHex,
  stageCount = 8,
}: {
  textures: RoomTextureSet;
  activeAccentHex: string;
  stageCount?: number;
}) {
  const coreRef = useRef<THREE.Mesh>(null);
  const coreMatRef = useRef<THREE.MeshPhysicalMaterial>(null);
  const targetColor = useMemo(() => new THREE.Color(activeAccentHex), [activeAccentHex]);
  const halationTex = useMemo(() => getOpticalHalationTexture(), []);

  const mats = useMemo(() => {
    // Unified Warm Obsidian & Honed Volcanic Basalt Gallery Architecture
    const graphiteStone = new THREE.MeshStandardMaterial({
      color: '#211E1A',
      normalMap: textures.stoneNormal,
      roughnessMap: textures.stoneRoughness,
      normalScale: new THREE.Vector2(0.12, 0.12),
      roughness: 0.64,
      metalness: 0.04,
      envMapIntensity: 0.55,
    });

    const frostSlab = new THREE.MeshStandardMaterial({
      color: '#2C2823',
      normalMap: textures.stoneNormal,
      roughnessMap: textures.stoneRoughness,
      normalScale: new THREE.Vector2(0.10, 0.10),
      roughness: 0.58,
      metalness: 0.04,
      envMapIntensity: 0.62,
    });

    const frostTrackRing = new THREE.MeshStandardMaterial({
      color: '#201D19',
      normalMap: textures.graniteNormal,
      roughnessMap: textures.graniteRoughness,
      normalScale: new THREE.Vector2(0.08, 0.08),
      roughness: 0.56,
      metalness: 0.05,
      envMapIntensity: 0.68,
    });

    const titaniumFin = new THREE.MeshPhysicalMaterial({
      color: '#6E5F4B',
      normalMap: textures.brushedAlloyNormal,
      roughnessMap: textures.brushedAlloyRoughness,
      roughness: 0.34,
      metalness: 0.86,
      anisotropy: 0.5,
      envMapIntensity: 0.95,
    });

    const rotundaWall = new THREE.MeshStandardMaterial({
      color: '#12110F',
      normalMap: textures.stoneNormal,
      normalScale: new THREE.Vector2(0.06, 0.06),
      roughness: 0.92,
      metalness: 0.02,
      envMapIntensity: 0.24,
      side: THREE.BackSide,
    });

    const pilasterGraphite = new THREE.MeshStandardMaterial({
      color: '#191714',
      normalMap: textures.graniteNormal,
      roughnessMap: textures.graniteRoughness,
      normalScale: new THREE.Vector2(0.08, 0.08),
      roughness: 0.74,
      metalness: 0.05,
      envMapIntensity: 0.38,
    });

    const rotundaFloor = new THREE.MeshStandardMaterial({
      color: '#181613',
      normalMap: textures.graniteNormal,
      normalScale: new THREE.Vector2(0.10, 0.10),
      roughnessMap: textures.graniteRoughness,
      roughness: 0.60,
      metalness: 0.04,
      envMapIntensity: 0.58,
    });

    return {
      graphiteStone,
      frostSlab,
      frostTrackRing,
      titaniumFin,
      rotundaWall,
      pilasterGraphite,
      rotundaFloor,
    };
  }, [textures]);

  useEffect(() => {
    return () => {
      Object.values(mats).forEach((m) => m.dispose());
    };
  }, [mats]);

  useFrame((state, delta) => {
    targetColor.set(activeAccentHex);
    if (coreMatRef.current) {
      coreMatRef.current.emissive.lerp(targetColor, 1 - Math.exp(-delta * 4.5));
    }
    if (coreRef.current && !detectReducedMotion()) {
      coreRef.current.rotation.y = state.clock.elapsedTime * 0.16;
    }
  });

  void stageCount;

  return (
    <group name="central-orbit-anchor">
      {/* Honed Warm Obsidian Basalt Rotunda Floor */}
      <mesh
        rotation={[-Math.PI / 2, 0, 0]}
        position={[0, -0.006, 0]}
        receiveShadow
        material={mats.rotundaFloor}
      >
        <circleGeometry args={[14.0, 96]} />
      </mesh>

      {/* Curved Warm-Obsidian Architectural Rotunda Envelope */}
      <mesh position={[0, 2.55, 0]} material={mats.rotundaWall}>
        <cylinderGeometry args={[13.6, 13.6, 5.2, 72, 1, true]} />
      </mesh>

      {/* Quiet Sculptural Fluted Pilasters (No Glaring Vertical White Wall Stripes) */}
      {Array.from({ length: 16 }, (_, i) => {
        const ang = ((i + 0.5) / 16) * Math.PI * 2;
        return (
          <group
            key={i}
            position={[Math.sin(ang) * 13.25, 0, Math.cos(ang) * 13.25]}
            rotation={[0, ang, 0]}
          >
            <mesh position={[0, 2.45, 0]} material={mats.pilasterGraphite}>
              <boxGeometry args={[0.52, 4.9, 0.24]} />
            </mesh>
          </group>
        );
      })}

      {/* Overhead Coffered Rotunda Skylight Oculus Ring (Soft Warm Museum Diffuser) */}
      <mesh rotation={[Math.PI / 2, 0, 0]} position={[0, 4.75, 0]} material={mats.pilasterGraphite}>
        <ringGeometry args={[4.4, 13.6, 72]} />
      </mesh>
      <mesh rotation={[Math.PI / 2, 0, 0]} position={[0, 4.72, 0]}>
        <ringGeometry args={[4.88, 5.14, 72]} />
        <meshStandardMaterial color="#EFE8DC" emissive="#E7DBC7" emissiveIntensity={0.62} roughness={0.4} />
      </mesh>

      {/* Subtle Tonal Recessed Circular Exhibition Promenade Ring (No Loud Cream Disc) */}
      <mesh
        rotation={[-Math.PI / 2, 0, 0]}
        position={[0, 0.001, 0]}
        receiveShadow
        material={mats.frostTrackRing}
      >
        <ringGeometry args={[3.95, 6.24, 96]} />
      </mesh>

      {/* Whisper-Fine Brushed Bronze Circular Floor Inlays */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.003, 0]} material={mats.titaniumFin}>
        <ringGeometry args={[3.93, 3.955, 96]} />
      </mesh>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.003, 0]} material={mats.titaniumFin}>
        <ringGeometry args={[6.24, 6.265, 96]} />
      </mesh>

      {/* Quiet Low-Profile Honed Stone & Brushed Bronze Central Anchor */}
      <mesh position={[0, 0.038, 0]} receiveShadow castShadow material={mats.graphiteStone}>
        <cylinderGeometry args={[1.38, 1.46, 0.076, 64]} />
      </mesh>
      <mesh position={[0, 0.095, 0]} receiveShadow castShadow material={mats.frostSlab}>
        <cylinderGeometry args={[0.96, 1.04, 0.044, 64]} />
      </mesh>
      <mesh position={[0, 0.125, 0]} receiveShadow material={mats.titaniumFin}>
        <cylinderGeometry args={[0.52, 0.56, 0.022, 64]} />
      </mesh>
      <mesh position={[0, 0.118, 0]} rotation={[Math.PI / 2, 0, 0]}>
        <torusGeometry args={[0.98, 0.006, 16, 72]} />
        <meshStandardMaterial color="#C9B28B" emissive="#C9B28B" emissiveIntensity={0.28} roughness={0.35} />
      </mesh>

      {/* Refined Smoked-Bronze Central Acoustic Core (Zero Bright White Glowing Disc) */}
      <mesh ref={coreRef} position={[0, 0.168, 0]}>
        <cylinderGeometry args={[0.20, 0.30, 0.072, 64]} />
        <meshPhysicalMaterial
          ref={coreMatRef}
          color="#2E2A25"
          emissive="#C9B28B"
          emissiveIntensity={0.14}
          roughness={0.22}
          metalness={0.82}
          clearcoat={0.5}
          clearcoatRoughness={0.16}
          envMapIntensity={1.1}
        />
      </mesh>
      <sprite position={[0, 0.22, 0]} scale={[0.95, 0.55, 1]}>
        <spriteMaterial
          map={halationTex}
          color="#C9B28B"
          transparent
          opacity={0.07}
          depthWrite={false}
          blending={THREE.AdditiveBlending}
        />
      </sprite>
    </group>
  );
}

/**
 * 8 Unobstructed Lathe-Turned & Stepped Museum Pedestals Proportioned & Contrast-Paired per Product.
 */
function StagePlinthGeometry({
  archetype,
  plinthHeight,
  accentHex,
  useDarkDeck,
  isSelected,
  isFront,
  isHovered,
  isCategoryMatch,
  mats,
}: {
  archetype: OrbitStageArchetype;
  plinthHeight: number;
  accentHex: string;
  useDarkDeck: boolean;
  isSelected: boolean;
  isFront: boolean;
  isHovered: boolean;
  isCategoryMatch: boolean;
  mats: {
    obsidian: THREE.Material;
    frost: THREE.Material;
    indigo: THREE.Material;
    titanium: THREE.Material;
  };
}) {
  const ringMatRef = useRef<THREE.MeshStandardMaterial>(null);
  const targetEmissive = isSelected
    ? 0.85
    : isHovered
      ? 0.68
      : isFront
        ? 0.28
        : isCategoryMatch
          ? 0.06
          : 0.01;

  useFrame((_, delta) => {
    if (!ringMatRef.current) return;
    const damp = 1 - Math.exp(-delta * 9.0);
    ringMatRef.current.emissiveIntensity = THREE.MathUtils.lerp(
      ringMatRef.current.emissiveIntensity,
      targetEmissive,
      damp
    );
  });

  const topDeckMat = useDarkDeck ? mats.obsidian : mats.frost;
  const bodySupportMat = useDarkDeck ? mats.indigo : mats.obsidian;
  const ringEl = (
    <meshStandardMaterial
      ref={ringMatRef}
      color="#C9B28B"
      emissive="#C9B28B"
      emissiveIntensity={targetEmissive}
      roughness={0.32}
      metalness={0.65}
    />
  );
  void accentHex;

  switch (archetype) {
    case 'portal-monolith': {
      const bodyH = Math.max(0.12, plinthHeight - 0.08);
      return (
        <group scale={[1.15, 1, 0.92]}>
          <mesh position={[0, bodyH * 0.5, 0]} castShadow receiveShadow material={bodySupportMat}>
            <cylinderGeometry args={[0.62, 0.68, bodyH, 56]} />
          </mesh>
          <mesh position={[0, plinthHeight - 0.06, 0]} receiveShadow material={mats.titanium}>
            <cylinderGeometry args={[0.72, 0.73, 0.028, 56]} />
          </mesh>
          <mesh position={[0, plinthHeight - 0.024, 0]} castShadow receiveShadow material={topDeckMat}>
            <cylinderGeometry args={[0.69, 0.70, 0.048, 56]} />
          </mesh>
          <mesh position={[0, plinthHeight - 0.076, 0]} rotation={[Math.PI / 2, 0, 0]}>
            <torusGeometry args={[0.71, 0.008, 12, 56]} />
            {ringEl}
          </mesh>
        </group>
      );
    }

    case 'stereo-alcove': {
      const legH = Math.max(0.14, plinthHeight - 0.08);
      return (
        <group>
          <mesh position={[-0.64, legH * 0.5, 0]} castShadow receiveShadow material={bodySupportMat}>
            <cylinderGeometry args={[0.16, 0.20, legH, 36]} />
          </mesh>
          <mesh position={[0.64, legH * 0.5, 0]} castShadow receiveShadow material={bodySupportMat}>
            <cylinderGeometry args={[0.16, 0.20, legH, 36]} />
          </mesh>
          <group scale={[1.48, 1, 0.76]}>
            <mesh position={[0, plinthHeight - 0.062, 0]} receiveShadow material={mats.titanium}>
              <cylinderGeometry args={[0.74, 0.75, 0.026, 56]} />
            </mesh>
            <mesh position={[0, plinthHeight - 0.025, 0]} castShadow receiveShadow material={topDeckMat}>
              <cylinderGeometry args={[0.71, 0.72, 0.05, 56]} />
            </mesh>
            <mesh position={[0, plinthHeight - 0.076, 0]} rotation={[Math.PI / 2, 0, 0]}>
              <torusGeometry args={[0.73, 0.007, 12, 56]} />
              {ringEl}
            </mesh>
          </group>
        </group>
      );
    }

    case 'horizon-blade': {
      const stemH = Math.max(0.14, plinthHeight - 0.07);
      return (
        <group>
          <mesh position={[0, 0.04, 0]} receiveShadow material={bodySupportMat}>
            <cylinderGeometry args={[0.64, 0.70, 0.08, 48]} />
          </mesh>
          <mesh position={[-0.52, stemH * 0.5, 0]} castShadow material={mats.titanium}>
            <cylinderGeometry args={[0.07, 0.09, stemH, 28]} />
          </mesh>
          <mesh position={[0.52, stemH * 0.5, 0]} castShadow material={mats.titanium}>
            <cylinderGeometry args={[0.07, 0.09, stemH, 28]} />
          </mesh>
          <group scale={[1.82, 1, 0.62]}>
            <mesh position={[0, plinthHeight - 0.056, 0]} receiveShadow material={mats.titanium}>
              <cylinderGeometry args={[0.72, 0.73, 0.024, 56]} />
            </mesh>
            <mesh position={[0, plinthHeight - 0.022, 0]} castShadow receiveShadow material={topDeckMat}>
              <cylinderGeometry args={[0.69, 0.70, 0.044, 56]} />
            </mesh>
            <mesh position={[0, plinthHeight - 0.070, 0]} rotation={[Math.PI / 2, 0, 0]}>
              <torusGeometry args={[0.71, 0.007, 12, 56]} />
              {ringEl}
            </mesh>
          </group>
        </group>
      );
    }

    case 'seismic-well': {
      return (
        <group>
          <mesh position={[0, plinthHeight * 0.36, 0]} castShadow receiveShadow material={bodySupportMat}>
            <cylinderGeometry args={[0.84, 0.90, plinthHeight * 0.72, 56]} />
          </mesh>
          <mesh position={[0, plinthHeight - 0.046, 0]} receiveShadow material={mats.titanium}>
            <cylinderGeometry args={[0.78, 0.80, 0.028, 56]} />
          </mesh>
          <mesh position={[0, plinthHeight - 0.018, 0]} receiveShadow material={topDeckMat}>
            <cylinderGeometry args={[0.73, 0.75, 0.036, 56]} />
          </mesh>
          <mesh position={[0, 0.03, 0]} rotation={[Math.PI / 2, 0, 0]}>
            <torusGeometry args={[0.88, 0.008, 12, 56]} />
            {ringEl}
          </mesh>
        </group>
      );
    }

    case 'tower-columns': {
      return (
        <group>
          <mesh position={[0, plinthHeight * 0.42, 0]} castShadow receiveShadow material={bodySupportMat}>
            <cylinderGeometry args={[0.82, 0.88, plinthHeight * 0.84, 48]} />
          </mesh>
          <mesh position={[0, plinthHeight - 0.022, 0]} castShadow receiveShadow material={topDeckMat}>
            <cylinderGeometry args={[0.76, 0.78, 0.044, 48]} />
          </mesh>
          <mesh position={[0, plinthHeight - 0.048, 0]} rotation={[Math.PI / 2, 0, 0]}>
            <torusGeometry args={[0.80, 0.008, 12, 48]} />
            {ringEl}
          </mesh>
        </group>
      );
    }

    case 'terrace-steps': {
      const midH = Math.max(0.16, plinthHeight - 0.18);
      return (
        <group>
          <mesh position={[0, 0.07, 0]} receiveShadow material={bodySupportMat}>
            <cylinderGeometry args={[0.72, 0.78, 0.14, 48]} />
          </mesh>
          <mesh position={[0, 0.14 + midH * 0.5, 0]} castShadow receiveShadow material={mats.indigo}>
            <cylinderGeometry args={[0.50, 0.54, midH, 48]} />
          </mesh>
          <mesh position={[0, plinthHeight - 0.056, 0]} receiveShadow material={mats.titanium}>
            <cylinderGeometry args={[0.60, 0.61, 0.024, 48]} />
          </mesh>
          <mesh position={[0, plinthHeight - 0.022, 0]} castShadow receiveShadow material={topDeckMat}>
            <cylinderGeometry args={[0.57, 0.58, 0.044, 48]} />
          </mesh>
          <mesh position={[0, plinthHeight - 0.070, 0]} rotation={[Math.PI / 2, 0, 0]}>
            <torusGeometry args={[0.59, 0.007, 12, 48]} />
            {ringEl}
          </mesh>
        </group>
      );
    }

    case 'elevated-needle': {
      return (
        <group>
          <mesh position={[0, 0.05, 0]} receiveShadow material={bodySupportMat}>
            <cylinderGeometry args={[0.52, 0.58, 0.10, 48]} />
          </mesh>
          <mesh position={[0, plinthHeight * 0.5, 0]} castShadow material={mats.titanium}>
            <cylinderGeometry args={[0.085, 0.13, plinthHeight - 0.08, 36]} />
          </mesh>
          <mesh position={[0, plinthHeight - 0.052, 0]} receiveShadow material={mats.titanium}>
            <cylinderGeometry args={[0.52, 0.53, 0.022, 48]} />
          </mesh>
          <mesh position={[0, plinthHeight - 0.022, 0]} castShadow receiveShadow material={topDeckMat}>
            <cylinderGeometry args={[0.49, 0.50, 0.044, 48]} />
          </mesh>
          <mesh position={[0, plinthHeight - 0.064, 0]} rotation={[Math.PI / 2, 0, 0]}>
            <torusGeometry args={[0.51, 0.007, 12, 48]} />
            {ringEl}
          </mesh>
        </group>
      );
    }

    case 'atelier-vitrine':
    default: {
      const stemH = Math.max(0.16, plinthHeight - 0.07);
      return (
        <group>
          <mesh position={[0, 0.04, 0]} receiveShadow material={bodySupportMat}>
            <cylinderGeometry args={[0.50, 0.54, 0.08, 48]} />
          </mesh>
          <mesh position={[-0.24, stemH * 0.5, 0]} castShadow material={mats.titanium}>
            <boxGeometry args={[0.045, stemH, 0.36]} />
          </mesh>
          <mesh position={[0.24, stemH * 0.5, 0]} castShadow material={mats.titanium}>
            <boxGeometry args={[0.045, stemH, 0.36]} />
          </mesh>
          <mesh position={[0, plinthHeight - 0.052, 0]} receiveShadow material={mats.titanium}>
            <cylinderGeometry args={[0.56, 0.57, 0.022, 48]} />
          </mesh>
          <mesh position={[0, plinthHeight - 0.022, 0]} castShadow receiveShadow material={topDeckMat}>
            <cylinderGeometry args={[0.53, 0.54, 0.044, 48]} />
          </mesh>
          <mesh position={[0, plinthHeight - 0.064, 0]} rotation={[Math.PI / 2, 0, 0]}>
            <torusGeometry args={[0.55, 0.007, 12, 48]} />
            {ringEl}
          </mesh>
        </group>
      );
    }
  }
}

export interface OrbitProductStageNodeProps {
  product: CatalogProduct;
  stageIndex: number;
  totalStages: number;
  finish: FinishId;
  textures: RoomTextureSet;
  isFrontInOverview: boolean;
  showOverviewBadges: boolean;
  isCategoryMatch: boolean;
  isSelected: boolean;
  isInspecting360: boolean;
  isHovered: boolean;
  isAutoSpin?: boolean;
  inspectYaw: number;
  inspectPitch: number;
  onHoverStage: (productId: string | null) => void;
  onSelectStage: (stageIndex: number) => void;
  stageMats: {
    obsidian: THREE.Material;
    frost: THREE.Material;
    indigo: THREE.Material;
    titanium: THREE.Material;
    shadow: THREE.Material;
  };
}

export function OrbitProductStageNode({
  product,
  stageIndex,
  totalStages,
  finish,
  textures,
  isFrontInOverview,
  isCategoryMatch,
  isSelected,
  isInspecting360,
  isHovered,
  isAutoSpin = false,
  inspectYaw,
  inspectPitch,
  onHoverStage,
  onSelectStage,
  stageMats,
}: OrbitProductStageNodeProps) {
  const gltf = useGLTF(product.modelUrl);
  const productSpinRef = useRef<THREE.Group>(null);
  const currentYaw = useRef(0);
  const currentPitch = useRef(0);
  const currentHoverLift = useRef(0);
  const currentHoverScale = useRef(1);
  const autoSpinAccum = useRef(0);

  const rig = useMemo(
    () => buildManufacturedProductScene(gltf.scene, product.id, textures),
    [gltf.scene, product.id, textures]
  );

  useEffect(() => {
    return () => rig.dispose();
  }, [rig]);

  useEffect(() => {
    applyProductFinishToMaterials(rig, finish, product.id);
  }, [rig, finish, product.id]);

  const isStereoPair = product.id === 'alpha-studio-duo';
  const twinScene = useMemo(
    () => (isStereoPair ? rig.clonedScene.clone(true) : null),
    [isStereoPair, rig.clonedScene]
  );

  const normalizedScale = useMemo(() => {
    const [sx, sy, sz] = rig.localSize;
    const maxDim = Math.max(0.01, sx, sy, sz);
    return product.orbitProductScale / maxDim;
  }, [rig.localSize, product.orbitProductScale]);

  const singleUnitWidth = rig.localSize[0] * normalizedScale;
  const stereoOffset = singleUnitWidth * 0.68;

  const theta = getOrbitStageAngle(stageIndex, totalStages);
  const worldPos = getOrbitStageWorldPos(stageIndex, totalStages);
  const useDarkDeck = finish === 'frost' || finish === 'lime';

  useFrame((state, delta) => {
    const damp = 1 - Math.exp(-delta * 8.5);
    const reduced = detectReducedMotion();

    if (isSelected && isAutoSpin && !reduced) {
      autoSpinAccum.current += delta * 0.42;
    } else if (!isSelected) {
      autoSpinAccum.current = THREE.MathUtils.lerp(autoSpinAccum.current, 0, damp);
    }

    let desiredYaw = 0;
    let desiredPitch = 0;

    if (isSelected && isInspecting360) {
      desiredYaw = inspectYaw + autoSpinAccum.current;
      desiredPitch += inspectPitch;
    } else if (isSelected && !reduced) {
      const idleMode = product.studioFraming.idleMotion;
      const amp = isAutoSpin ? 0 : idleMode === 'horizon-sweep' ? 0.085 : 0.11;
      desiredYaw = inspectYaw + autoSpinAccum.current + Math.sin(state.clock.elapsedTime * 0.48) * amp;
      desiredPitch += inspectPitch;
    } else if (isHovered && !reduced) {
      desiredYaw = 0.22 + Math.sin(state.clock.elapsedTime * 1.15) * 0.07;
      desiredPitch = -0.02;
    } else if (isFrontInOverview && !reduced) {
      desiredYaw = Math.sin(state.clock.elapsedTime * 0.36) * 0.06;
    }

    const desiredLift = isHovered && !isSelected ? 0.068 : 0;
    const desiredScale = isHovered && !isSelected ? 1.04 : isCategoryMatch ? 1.0 : 0.93;

    currentYaw.current = THREE.MathUtils.lerp(currentYaw.current, desiredYaw, damp);
    currentPitch.current = THREE.MathUtils.lerp(currentPitch.current, desiredPitch, damp);
    currentHoverLift.current = THREE.MathUtils.lerp(currentHoverLift.current, desiredLift, damp);
    currentHoverScale.current = THREE.MathUtils.lerp(currentHoverScale.current, desiredScale, damp);

    if (productSpinRef.current) {
      const tiltClearance =
        Math.abs(Math.sin(currentPitch.current)) * (rig.localSize[2] * normalizedScale * 0.55);
      productSpinRef.current.position.y =
        product.orbitPlinthHeight + tiltClearance + currentHoverLift.current;
      productSpinRef.current.rotation.set(currentPitch.current, currentYaw.current, 0);
      productSpinRef.current.scale.setScalar(currentHoverScale.current);
    }
  });

  const shadowW = Math.max(0.44, singleUnitWidth * (isStereoPair ? 2.4 : 1.32));
  const shadowD = Math.max(0.40, rig.localSize[2] * normalizedScale * 1.36);

  return (
    <group
      name={`orbit-stage-${product.id}`}
      position={worldPos}
      rotation={[0, theta, 0]}
      onPointerOver={(e) => {
        e.stopPropagation();
        onHoverStage(product.id);
      }}
      onPointerOut={(e) => {
        e.stopPropagation();
        onHoverStage(null);
      }}
      onClick={(e) => {
        e.stopPropagation();
        onSelectStage(stageIndex);
      }}
    >
      <StagePlinthGeometry
        archetype={product.orbitStageArchetype}
        plinthHeight={product.orbitPlinthHeight}
        accentHex={product.orbitAccentHex}
        useDarkDeck={useDarkDeck}
        isSelected={isSelected}
        isFront={isFrontInOverview}
        isHovered={isHovered}
        isCategoryMatch={isCategoryMatch}
        mats={stageMats}
      />

      <mesh
        rotation={[-Math.PI / 2, 0, 0]}
        position={[0, product.orbitPlinthHeight + 0.002, 0]}
        material={stageMats.shadow}
      >
        <planeGeometry args={[shadowW, shadowD]} />
      </mesh>

      <group ref={productSpinRef} position={[0, product.orbitPlinthHeight, 0]}>
        {isStereoPair && twinScene ? (
          <>
            <group position={[-stereoOffset, 0, 0]} rotation={[0, 0.14, 0]}>
              <group
                scale={normalizedScale}
                position={[
                  -rig.localCenter[0] * normalizedScale,
                  -rig.minY * normalizedScale,
                  -rig.localCenter[2] * normalizedScale,
                ]}
              >
                <primitive object={rig.clonedScene} />
              </group>
            </group>
            <group position={[stereoOffset, 0, 0]} rotation={[0, -0.14, 0]}>
              <group
                scale={normalizedScale}
                position={[
                  -rig.localCenter[0] * normalizedScale,
                  -rig.minY * normalizedScale,
                  -rig.localCenter[2] * normalizedScale,
                ]}
              >
                <primitive object={twinScene} />
              </group>
            </group>
          </>
        ) : (
          <group
            scale={normalizedScale}
            position={[
              -rig.localCenter[0] * normalizedScale,
              -rig.minY * normalizedScale,
              -rig.localCenter[2] * normalizedScale,
            ]}
          >
            <primitive object={rig.clonedScene} />
          </group>
        )}
      </group>
    </group>
  );
}
