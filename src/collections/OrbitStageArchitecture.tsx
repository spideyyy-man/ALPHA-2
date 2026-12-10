import { useEffect, useMemo, useRef } from 'react';
import * as THREE from 'three';
import { useFrame } from '@react-three/fiber';
import { Html, useGLTF } from '@react-three/drei';
import {
  CatalogProduct,
  FinishId,
  OrbitStageArchetype,
} from '../catalog/products';
import {
  applyProductFinishToMaterials,
  buildManufacturedProductScene,
} from '../rendering/productHardwareMaterial';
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
 * Museum-Grade Circular Exhibition Rotunda & Low-Profile Central Acoustic Compass Datum.
 * - Low-profile central datum (height <= 0.56m) NEVER collides with front or rear speakers.
 * - Curved architectural rotunda perimeter wall (r = 13.4m) with 16 brushed-titanium pilasters
 *   and overhead cove-lit skylight ring eliminates raw floating floor edges.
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

  const mats = useMemo(() => {
    const graphiteStone = new THREE.MeshStandardMaterial({
      color: '#FFFFFF',
      map: textures.pietraMarbleColor,
      normalMap: textures.stoneNormal,
      normalScale: new THREE.Vector2(0.14, 0.14),
      roughness: 0.48,
      metalness: 0.10,
      envMapIntensity: 0.68,
    });

    const frostSlab = new THREE.MeshStandardMaterial({
      color: '#E6ECF5',
      map: textures.travertineColor,
      normalMap: textures.stoneNormal,
      normalScale: new THREE.Vector2(0.10, 0.10),
      roughness: 0.48,
      metalness: 0.04,
      envMapIntensity: 0.68,
    });

    const frostTrackRing = new THREE.MeshStandardMaterial({
      color: '#DCE4F0',
      map: textures.travertineColor,
      roughness: 0.52,
      metalness: 0.05,
      envMapIntensity: 0.60,
    });

    const titaniumFin = new THREE.MeshStandardMaterial({
      color: '#D5DDEC',
      normalMap: textures.brushedAlloyNormal,
      roughnessMap: textures.brushedAlloyRoughness,
      roughness: 0.24,
      metalness: 0.88,
      envMapIntensity: 1.06,
    });

    const rotundaWall = new THREE.MeshStandardMaterial({
      color: '#1A2335',
      roughness: 0.86,
      metalness: 0.08,
      envMapIntensity: 0.35,
      side: THREE.BackSide,
    });

    const pilasterGraphite = new THREE.MeshStandardMaterial({
      color: '#263147',
      normalMap: textures.anodizedMicroNormal,
      normalScale: new THREE.Vector2(0.06, 0.06),
      roughness: 0.48,
      metalness: 0.22,
      envMapIntensity: 0.65,
    });

    const rotundaFloor = new THREE.MeshStandardMaterial({
      color: '#D4DDEC',
      map: textures.oakPlankColor,
      bumpMap: textures.oakPlankBump,
      bumpScale: 0.005,
      roughnessMap: textures.oakPlankRoughness,
      roughness: 0.52,
      metalness: 0.08,
      envMapIntensity: 0.54,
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
      coreRef.current.rotation.y = state.clock.elapsedTime * 0.28;
    }
  });

  const sectorIndices = useMemo(
    () => Array.from({ length: stageCount }, (_, i) => i),
    [stageCount]
  );

  return (
    <group name="central-orbit-anchor">
      {/* Honed Soft-Graphite Architectural Rotunda Floor */}
      <mesh
        rotation={[-Math.PI / 2, 0, 0]}
        position={[0, -0.006, 0]}
        receiveShadow
        material={mats.rotundaFloor}
      >
        <circleGeometry args={[13.6, 96]} />
      </mesh>

      {/* Curved Architectural Rotunda Wall Envelope (Eliminates raw floating circle edge!) */}
      <mesh position={[0, 2.55, 0]} material={mats.rotundaWall}>
        <cylinderGeometry args={[13.4, 13.4, 5.2, 72, 1, true]} />
      </mesh>

      {/* 16 Architectural Acoustic Pilasters & Brushed-Titanium Vertical Reveals Around Rotunda */}
      {Array.from({ length: 16 }, (_, i) => {
        const ang = ((i + 0.5) / 16) * Math.PI * 2;
        return (
          <group
            key={i}
            position={[Math.sin(ang) * 13.05, 0, Math.cos(ang) * 13.05]}
            rotation={[0, ang, 0]}
          >
            <mesh position={[0, 2.45, 0]} material={mats.pilasterGraphite}>
              <boxGeometry args={[0.46, 4.9, 0.24]} />
            </mesh>
            <mesh position={[0, 2.45, -0.13]} material={mats.titaniumFin}>
              <boxGeometry args={[0.035, 4.6, 0.02]} />
            </mesh>
          </group>
        );
      })}

      {/* Overhead Coffered Rotunda Skylight Cove Ring (y = 4.75m) */}
      <mesh rotation={[Math.PI / 2, 0, 0]} position={[0, 4.75, 0]} material={mats.pilasterGraphite}>
        <ringGeometry args={[4.4, 13.4, 72]} />
      </mesh>
      <mesh rotation={[Math.PI / 2, 0, 0]} position={[0, 4.72, 0]}>
        <ringGeometry args={[4.85, 5.25, 72]} />
        <meshStandardMaterial color="#EEF3FC" emissive="#DCE7FA" emissiveIntensity={1.15} roughness={0.3} />
      </mesh>

      {/* High-Contrast Ceramic Frost Circular Exhibition Track Ring Under All Product Stages */}
      <mesh
        rotation={[-Math.PI / 2, 0, 0]}
        position={[0, 0.001, 0]}
        receiveShadow
        material={mats.frostTrackRing}
      >
        <ringGeometry args={[3.92, 6.26, 96]} />
      </mesh>

      {/* Inner & Outer Precision Brushed Titanium Datum Rings */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.003, 0]} material={mats.titaniumFin}>
        <ringGeometry args={[3.88, 3.92, 96]} />
      </mesh>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.003, 0]} material={mats.titaniumFin}>
        <ringGeometry args={[6.26, 6.31, 96]} />
      </mesh>

      {/* Radial Brushed-Titanium Compass Spokes Connecting Center Datum to Every Stage */}
      {sectorIndices.map((i) => {
        const ang = (i / stageCount) * Math.PI * 2;
        return (
          <mesh
            key={i}
            position={[Math.sin(ang) * 2.68, 0.003, Math.cos(ang) * 2.68]}
            rotation={[0, ang, 0]}
            material={mats.titaniumFin}
          >
            <boxGeometry args={[0.020, 0.005, 2.44]} />
          </mesh>
        );
      })}

      {/* Low-Profile Sculpted Central Acoustic Compass Datum (height <= 0.46m — zero rear stage occlusion!) */}
      <mesh position={[0, 0.05, 0]} receiveShadow castShadow material={mats.graphiteStone}>
        <cylinderGeometry args={[1.42, 1.52, 0.10, 64]} />
      </mesh>
      <mesh position={[0, 0.13, 0]} receiveShadow castShadow material={mats.frostSlab}>
        <cylinderGeometry args={[1.04, 1.12, 0.06, 64]} />
      </mesh>
      <mesh position={[0, 0.18, 0]} receiveShadow material={mats.titaniumFin}>
        <cylinderGeometry args={[0.62, 0.68, 0.04, 64]} />
      </mesh>
      <mesh position={[0, 0.165, 0]} rotation={[Math.PI / 2, 0, 0]}>
        <torusGeometry args={[1.08, 0.009, 12, 64]} />
        <meshStandardMaterial color="#E9EDF5" emissive={activeAccentHex} emissiveIntensity={1.1} />
      </mesh>

      {/* Low Sculpted Dichroic Acoustic Waveguide Lens at Center (y = 0.28m) */}
      <mesh ref={coreRef} position={[0, 0.28, 0]}>
        <cylinderGeometry args={[0.24, 0.42, 0.16, 8]} />
        <meshPhysicalMaterial
          ref={coreMatRef}
          color="#DCE4F2"
          emissive={activeAccentHex}
          emissiveIntensity={0.75}
          roughness={0.22}
          metalness={0.35}
          clearcoat={0.6}
        />
      </mesh>
    </group>
  );
}

/**
 * 8 Unobstructed Lathe-Turned & Stepped Museum Pedestals Proportioned & Contrast-Paired per Product.
 * - Zero tall opaque walls or boxy goalposts blocking sightlines across the circular gallery!
 * - Light finishes (`frost`, `lime`) rest on a Honed Soft-Graphite pad; dark/colored finishes rest
 *   on a Honed Ceramic-Frost pad framed by CNC-Brushed Titanium.
 */
function StagePlinthGeometry({
  archetype,
  plinthHeight,
  accentHex,
  useDarkDeck,
  isSelected,
  isHovered,
  mats,
}: {
  archetype: OrbitStageArchetype;
  plinthHeight: number;
  accentHex: string;
  useDarkDeck: boolean;
  isSelected: boolean;
  isHovered: boolean;
  mats: {
    obsidian: THREE.Material;
    frost: THREE.Material;
    indigo: THREE.Material;
    titanium: THREE.Material;
  };
}) {
  const emissiveStrength = isSelected ? 1.45 : isHovered ? 1.05 : 0.45;
  const topDeckMat = useDarkDeck ? mats.obsidian : mats.frost;
  const bodySupportMat = useDarkDeck ? mats.indigo : mats.obsidian;

  switch (archetype) {
    case 'portal-monolith': {
      // Sculpted oval museum turntable podium for Monolith 01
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
            <torusGeometry args={[0.71, 0.009, 12, 56]} />
            <meshStandardMaterial color="#E9EDF5" emissive={accentHex} emissiveIntensity={emissiveStrength} />
          </mesh>
        </group>
      );
    }

    case 'stereo-alcove': {
      // Twin-column cantilevered oval bridge podium for Reference Duo (100% open sightline behind!)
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
              <torusGeometry args={[0.73, 0.008, 12, 56]} />
              <meshStandardMaterial color="#E9EDF5" emissive={accentHex} emissiveIntensity={emissiveStrength} />
            </mesh>
          </group>
        </group>
      );
    }

    case 'horizon-blade': {
      // Wide aerodynamic cantilevered stadium blade podium for Arc Cinema Bar (zero blocking wall!)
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
              <torusGeometry args={[0.71, 0.008, 12, 56]} />
              <meshStandardMaterial color="#E9EDF5" emissive={accentHex} emissiveIntensity={emissiveStrength} />
            </mesh>
          </group>
        </group>
      );
    }

    case 'seismic-well': {
      // Low stepped acoustic isolation podium for Terra Sub (zero tall vertical bars!)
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
            <torusGeometry args={[0.88, 0.010, 12, 56]} />
            <meshStandardMaterial color="#E9EDF5" emissive={accentHex} emissiveIntensity={emissiveStrength} />
          </mesh>
        </group>
      );
    }

    case 'tower-columns': {
      // Low heavy-duty octagonal/cylindrical stage deck for Titan 800
      return (
        <group>
          <mesh position={[0, plinthHeight * 0.42, 0]} castShadow receiveShadow material={bodySupportMat}>
            <cylinderGeometry args={[0.82, 0.88, plinthHeight * 0.84, 48]} />
          </mesh>
          <mesh position={[0, plinthHeight - 0.022, 0]} castShadow receiveShadow material={topDeckMat}>
            <cylinderGeometry args={[0.76, 0.78, 0.044, 48]} />
          </mesh>
          <mesh position={[0, plinthHeight - 0.048, 0]} rotation={[Math.PI / 2, 0, 0]}>
            <torusGeometry args={[0.80, 0.010, 12, 48]} />
            <meshStandardMaterial color="#E9EDF5" emissive={accentHex} emissiveIntensity={emissiveStrength} />
          </mesh>
        </group>
      );
    }

    case 'terrace-steps': {
      // Stepped concentric cylinder pedestal for Nomad Pro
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
            <torusGeometry args={[0.59, 0.008, 12, 48]} />
            <meshStandardMaterial color="#E9EDF5" emissive={accentHex} emissiveIntensity={emissiveStrength} />
          </mesh>
        </group>
      );
    }

    case 'elevated-needle': {
      // Precision lathe-turned titanium stem pedestal for Pulse Go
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
            <torusGeometry args={[0.51, 0.008, 12, 48]} />
            <meshStandardMaterial color="#E9EDF5" emissive={accentHex} emissiveIntensity={emissiveStrength} />
          </mesh>
        </group>
      );
    }

    case 'atelier-vitrine':
    default: {
      // Twin titanium blade & circular showcase turntable for Iso-Dock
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
            <torusGeometry args={[0.55, 0.008, 12, 48]} />
            <meshStandardMaterial color="#E9EDF5" emissive={accentHex} emissiveIntensity={emissiveStrength} />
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
  showOverviewBadges,
  isCategoryMatch,
  isSelected,
  isInspecting360,
  isHovered,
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
  const scaledHeight = rig.localSize[1] * normalizedScale;
  const stereoOffset = singleUnitWidth * 0.68;

  const theta = getOrbitStageAngle(stageIndex, totalStages);
  const worldPos = getOrbitStageWorldPos(stageIndex, totalStages);
  const useDarkDeck = finish === 'frost' || finish === 'lime';

  useFrame((state, delta) => {
    const damp = 1 - Math.exp(-delta * 8.0);
    const reduced = detectReducedMotion();

    let desiredYaw = 0;
    let desiredPitch = 0;

    if (isSelected && isInspecting360) {
      desiredYaw = inspectYaw;
      desiredPitch += inspectPitch;
    } else if (isSelected && !reduced) {
      const idleMode = product.studioFraming.idleMotion;
      const amp = idleMode === 'horizon-sweep' ? 0.11 : 0.14;
      desiredYaw = inspectYaw + Math.sin(state.clock.elapsedTime * 0.52) * amp;
      desiredPitch += inspectPitch;
    } else if (isHovered && !reduced) {
      desiredYaw = Math.sin(state.clock.elapsedTime * 0.9) * 0.08;
    }

    currentYaw.current = THREE.MathUtils.lerp(currentYaw.current, desiredYaw, damp);
    currentPitch.current = THREE.MathUtils.lerp(currentPitch.current, desiredPitch, damp);

    if (productSpinRef.current) {
      const tiltClearance =
        Math.abs(Math.sin(currentPitch.current)) * (rig.localSize[2] * normalizedScale * 0.55);
      productSpinRef.current.position.y = product.orbitPlinthHeight + tiltClearance;
      productSpinRef.current.rotation.set(currentPitch.current, currentYaw.current, 0);
    }
  });

  const shadowW = Math.max(0.44, singleUnitWidth * (isStereoPair ? 2.4 : 1.32));
  const shadowD = Math.max(0.40, rig.localSize[2] * normalizedScale * 1.36);
  const badgeY = product.orbitPlinthHeight + scaledHeight + 0.24;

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
        isHovered={isHovered}
        mats={stageMats}
      />

      <mesh
        rotation={[-Math.PI / 2, 0, 0]}
        position={[0, product.orbitPlinthHeight + 0.002, 0]}
        material={stageMats.shadow}
      >
        <planeGeometry args={[shadowW, shadowD]} />
      </mesh>

      {/* Spatial 3D Callout Marker Over Surrounding Stages in Overview Mode */}
      {showOverviewBadges && !isFrontInOverview && (
        <Html
          position={[0, badgeY, 0]}
          center
          distanceFactor={10.5}
          zIndexRange={[12, 0]}
          style={{ pointerEvents: 'auto' }}
        >
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              onSelectStage(stageIndex);
            }}
            onMouseEnter={() => onHoverStage(product.id)}
            onMouseLeave={() => onHoverStage(null)}
            className={`hidden items-center gap-1.5 rounded-full border px-2.5 py-1 font-mono-tech text-[10.5px] whitespace-nowrap shadow-[0_8px_20px_rgba(6,10,20,0.45)] backdrop-blur-md transition-all md:inline-flex ${
              isHovered
                ? 'scale-105 border-[#26C6DA] bg-[#111827]/95 text-[#E9EDF5]'
                : isCategoryMatch
                  ? 'border-[#E9EDF5]/20 bg-[#111827]/80 text-[#DCE3F0] hover:border-[#26C6DA]'
                  : 'border-[#30394B]/60 bg-[#111827]/55 text-[#AEB8CA]/65'
            }`}
          >
            <span
              className="h-1.5 w-1.5 rounded-full"
              style={{ backgroundColor: product.orbitAccentHex }}
            />
            <span>0{stageIndex + 1}</span>
            <span className="font-sans-brand font-medium">{product.shortTitle}</span>
          </button>
        </Html>
      )}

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
