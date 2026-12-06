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
import { detectReducedMotion } from '../rendering/quality';
import { RoomTextureSet } from '../rendering/roomTextures';

export const ORBIT_RADIUS = 5.05;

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
 * Central Sculptural Architectural Focal Anchor & High-Contrast Circular Exhibition Floor.
 * - Ceramic Frost concentric gallery ring at r = ORBIT_RADIUS makes circular spatial organization
 *   unmistakable within 2 seconds.
 * - Low-profile central datum (2.28m) never occludes products across the gallery ring.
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
      color: '#252F42',
      map: textures.pietraMarbleColor,
      normalMap: textures.stoneNormal,
      normalScale: new THREE.Vector2(0.12, 0.12),
      roughness: 0.48,
      metalness: 0.10,
      envMapIntensity: 0.72,
    });

    const frostSlab = new THREE.MeshStandardMaterial({
      color: '#E9EDF5',
      map: textures.travertineColor,
      normalMap: textures.stoneNormal,
      normalScale: new THREE.Vector2(0.10, 0.10),
      roughness: 0.44,
      metalness: 0.05,
      envMapIntensity: 0.80,
    });

    const frostTrackRing = new THREE.MeshStandardMaterial({
      color: '#D8E0EE',
      map: textures.travertineColor,
      roughness: 0.50,
      metalness: 0.06,
      envMapIntensity: 0.72,
    });

    const titaniumFin = new THREE.MeshStandardMaterial({
      color: '#DCE3F0',
      normalMap: textures.brushedAlloyNormal,
      roughnessMap: textures.brushedAlloyRoughness,
      roughness: 0.24,
      metalness: 0.88,
      envMapIntensity: 1.15,
    });

    const structuralGraphite = new THREE.MeshStandardMaterial({
      color: '#30394B',
      normalMap: textures.anodizedMicroNormal,
      normalScale: new THREE.Vector2(0.06, 0.06),
      roughness: 0.40,
      metalness: 0.30,
      envMapIntensity: 0.82,
    });

    const rotundaFloor = new THREE.MeshStandardMaterial({
      color: '#283246',
      map: textures.oakPlankColor,
      bumpMap: textures.oakPlankBump,
      bumpScale: 0.005,
      roughnessMap: textures.oakPlankRoughness,
      roughness: 0.50,
      metalness: 0.08,
      envMapIntensity: 0.62,
    });

    return {
      graphiteStone,
      frostSlab,
      frostTrackRing,
      titaniumFin,
      structuralGraphite,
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
      coreRef.current.rotation.y = state.clock.elapsedTime * 0.24;
      coreRef.current.position.y = 1.38 + Math.sin(state.clock.elapsedTime * 0.85) * 0.035;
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
        <circleGeometry args={[18.5, 84]} />
      </mesh>

      {/* High-Contrast Ceramic Frost Circular Exhibition Ring Under All Product Stages */}
      <mesh
        rotation={[-Math.PI / 2, 0, 0]}
        position={[0, 0.001, 0]}
        receiveShadow
        material={mats.frostTrackRing}
      >
        <ringGeometry args={[3.95, 6.18, 96]} />
      </mesh>

      {/* Inner & Outer Precision Brushed Titanium Datum Rings */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.003, 0]} material={mats.titaniumFin}>
        <ringGeometry args={[3.91, 3.95, 96]} />
      </mesh>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.003, 0]} material={mats.titaniumFin}>
        <ringGeometry args={[6.18, 6.23, 96]} />
      </mesh>

      {/* Radial Brushed-Titanium Sector Lines Connecting Central Anchor to Every Product Stage */}
      {sectorIndices.map((i) => {
        const ang = (i / stageCount) * Math.PI * 2;
        return (
          <mesh
            key={i}
            position={[Math.sin(ang) * 2.55, 0.003, Math.cos(ang) * 2.55]}
            rotation={[0, ang, 0]}
            material={mats.titaniumFin}
          >
            <boxGeometry args={[0.022, 0.005, 2.85]} />
          </mesh>
        );
      })}

      {/* Central Stepped Soft-Graphite & Ceramic-Frost Exhibition Datum */}
      <mesh position={[0, 0.07, 0]} receiveShadow castShadow material={mats.graphiteStone}>
        <cylinderGeometry args={[1.25, 1.34, 0.14, 48]} />
      </mesh>
      <mesh position={[0, 0.18, 0]} receiveShadow castShadow material={mats.frostSlab}>
        <cylinderGeometry args={[0.92, 0.96, 0.08, 48]} />
      </mesh>

      {/* 4 Sculptural Titanium & Soft-Graphite Acoustic Stanchions (Low-profile so rear stages stay clear) */}
      {[
        [-0.38, -0.38, 0.25],
        [0.38, -0.38, -0.25],
        [-0.38, 0.38, -0.25],
        [0.38, 0.38, 0.25],
      ].map(([px, pz, rot], idx) => (
        <mesh
          key={idx}
          position={[px, 1.22, pz]}
          rotation={[0, rot, 0]}
          castShadow
          receiveShadow
          material={mats.structuralGraphite}
        >
          <boxGeometry args={[0.11, 2.02, 0.28]} />
        </mesh>
      ))}

      {/* Suspended Sculptural Dichroic Frost / Ion-Cyan Core */}
      <mesh ref={coreRef} position={[0, 1.38, 0]}>
        <octahedronGeometry args={[0.32, 0]} />
        <meshPhysicalMaterial
          ref={coreMatRef}
          color="#E9EDF5"
          emissive={activeAccentHex}
          emissiveIntensity={0.95}
          roughness={0.24}
          metalness={0.12}
          clearcoat={0.55}
        />
      </mesh>

      {/* Upper Ceramic-Frost Crown Ring */}
      <mesh position={[0, 2.26, 0]} castShadow material={mats.frostSlab}>
        <cylinderGeometry args={[0.84, 0.84, 0.06, 48]} />
      </mesh>

      {/* Outer Architectural Gallery Fins Establishing Spatial Perimeter (r = 11.8m) */}
      {[0, 1, 2, 3, 4, 5, 6, 7].map((i) => {
        const ang = ((i + 0.5) / 8) * Math.PI * 2;
        return (
          <group
            key={i}
            position={[Math.sin(ang) * 11.8, 0, Math.cos(ang) * 11.8]}
            rotation={[0, ang, 0]}
          >
            <mesh position={[0, 2.1, 0]} material={mats.structuralGraphite}>
              <boxGeometry args={[0.58, 4.2, 0.14]} />
            </mesh>
            <mesh position={[0, 2.1, -0.08]} material={mats.frostSlab}>
              <boxGeometry args={[0.08, 3.9, 0.03]} />
            </mesh>
          </group>
        );
      })}
    </group>
  );
}

/**
 * Custom Architectural Stage Geometry Proportioned & Contrast-Paired to Each Product.
 * - Light finishes (`frost`, `lime`) sit on a Soft-Graphite top deck framed by Ceramic Frost.
 * - Dark/colored finishes (`cobalt`, `obsidian`, `violet`, `cyan`) sit on a Ceramic Frost top deck
 *   framed by Soft Graphite & Brushed Titanium — guaranteeing 100% silhouette legibility.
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
  const emissiveStrength = isSelected ? 1.35 : isHovered ? 0.95 : 0.45;
  const topDeckMat = useDarkDeck ? mats.obsidian : mats.frost;
  const bodySupportMat = useDarkDeck ? mats.frost : mats.indigo;
  const backdropMat = useDarkDeck ? mats.obsidian : mats.frost;

  switch (archetype) {
    case 'portal-monolith': {
      return (
        <group>
          <mesh position={[0, (plinthHeight - 0.08) * 0.5, -0.04]} castShadow receiveShadow material={bodySupportMat}>
            <boxGeometry args={[1.14, plinthHeight - 0.08, 0.92]} />
          </mesh>
          <mesh position={[0, plinthHeight - 0.04, 0]} castShadow receiveShadow material={topDeckMat}>
            <boxGeometry args={[1.48, 0.08, 1.14]} />
          </mesh>
          <mesh position={[-0.70, 1.24, -0.52]} castShadow material={mats.titanium}>
            <boxGeometry args={[0.08, 2.48, 0.12]} />
          </mesh>
          <mesh position={[0.70, 1.24, -0.52]} castShadow material={mats.titanium}>
            <boxGeometry args={[0.08, 2.48, 0.12]} />
          </mesh>
          <mesh position={[0, 2.46, -0.52]} castShadow material={topDeckMat}>
            <boxGeometry args={[1.48, 0.07, 0.14]} />
          </mesh>
          <mesh position={[0, plinthHeight - 0.085, 0.56]}>
            <boxGeometry args={[1.22, 0.016, 0.024]} />
            <meshStandardMaterial color="#E9EDF5" emissive={accentHex} emissiveIntensity={emissiveStrength} />
          </mesh>
        </group>
      );
    }

    case 'stereo-alcove': {
      return (
        <group>
          <mesh position={[-0.72, (plinthHeight - 0.07) * 0.5, 0]} castShadow receiveShadow material={bodySupportMat}>
            <boxGeometry args={[0.28, plinthHeight - 0.07, 0.80]} />
          </mesh>
          <mesh position={[0.72, (plinthHeight - 0.07) * 0.5, 0]} castShadow receiveShadow material={bodySupportMat}>
            <boxGeometry args={[0.28, plinthHeight - 0.07, 0.80]} />
          </mesh>
          <mesh position={[0, plinthHeight - 0.035, 0]} castShadow receiveShadow material={topDeckMat}>
            <boxGeometry args={[2.06, 0.07, 1.02]} />
          </mesh>
          <mesh position={[0, 1.18, -0.52]} receiveShadow material={backdropMat}>
            <boxGeometry args={[1.96, 1.56, 0.07]} />
          </mesh>
          <mesh position={[0, plinthHeight - 0.075, 0.50]}>
            <boxGeometry args={[1.76, 0.016, 0.024]} />
            <meshStandardMaterial color="#E9EDF5" emissive={accentHex} emissiveIntensity={emissiveStrength} />
          </mesh>
        </group>
      );
    }

    case 'horizon-blade': {
      return (
        <group>
          <mesh position={[0, (plinthHeight - 0.07) * 0.5, -0.04]} castShadow receiveShadow material={bodySupportMat}>
            <boxGeometry args={[1.46, plinthHeight - 0.07, 0.62]} />
          </mesh>
          <mesh position={[0, plinthHeight - 0.035, 0.04]} castShadow receiveShadow material={topDeckMat}>
            <boxGeometry args={[2.46, 0.07, 0.88]} />
          </mesh>
          <mesh position={[0, plinthHeight + 0.52, -0.38]} receiveShadow material={backdropMat}>
            <boxGeometry args={[2.32, 0.84, 0.06]} />
          </mesh>
          <mesh position={[0, plinthHeight - 0.072, 0.47]}>
            <boxGeometry args={[2.16, 0.016, 0.024]} />
            <meshStandardMaterial color="#E9EDF5" emissive={accentHex} emissiveIntensity={emissiveStrength} />
          </mesh>
        </group>
      );
    }

    case 'seismic-well': {
      return (
        <group>
          <mesh position={[0, plinthHeight * 0.5, 0]} castShadow receiveShadow material={bodySupportMat}>
            <boxGeometry args={[1.56, plinthHeight, 1.32]} />
          </mesh>
          <mesh position={[0, plinthHeight - 0.018, 0]} receiveShadow material={topDeckMat}>
            <boxGeometry args={[1.28, 0.038, 1.08]} />
          </mesh>
          {[-0.54, -0.27, 0, 0.27, 0.54].map((fx, idx) => (
            <mesh
              key={idx}
              position={[fx, 1.08, -0.62]}
              rotation={[0, 0.16 - idx * 0.08, 0]}
              castShadow
              material={mats.titanium}
            >
              <boxGeometry args={[0.045, 1.92, 0.14]} />
            </mesh>
          ))}
          <mesh position={[0, 0.03, 0.66]}>
            <boxGeometry args={[1.24, 0.016, 0.024]} />
            <meshStandardMaterial color="#E9EDF5" emissive={accentHex} emissiveIntensity={emissiveStrength} />
          </mesh>
        </group>
      );
    }

    case 'tower-columns': {
      return (
        <group>
          <mesh position={[0, plinthHeight * 0.5, 0]} castShadow receiveShadow material={topDeckMat}>
            <boxGeometry args={[1.46, plinthHeight, 1.20]} />
          </mesh>
          <mesh position={[-0.66, 1.32, -0.46]} castShadow material={mats.titanium}>
            <boxGeometry args={[0.075, 2.64, 0.075]} />
          </mesh>
          <mesh position={[0.66, 1.32, -0.46]} castShadow material={mats.titanium}>
            <boxGeometry args={[0.075, 2.64, 0.075]} />
          </mesh>
          <mesh position={[0, plinthHeight - 0.02, 0.60]}>
            <boxGeometry args={[1.14, 0.016, 0.024]} />
            <meshStandardMaterial color="#E9EDF5" emissive={accentHex} emissiveIntensity={emissiveStrength} />
          </mesh>
        </group>
      );
    }

    case 'terrace-steps': {
      return (
        <group>
          <mesh position={[0, 0.12, -0.05]} receiveShadow material={mats.obsidian}>
            <boxGeometry args={[1.34, 0.24, 1.10]} />
          </mesh>
          <mesh position={[0, plinthHeight * 0.5 + 0.06, 0]} castShadow receiveShadow material={bodySupportMat}>
            <boxGeometry args={[0.92, plinthHeight - 0.12, 0.84]} />
          </mesh>
          <mesh position={[0, plinthHeight - 0.035, 0]} castShadow receiveShadow material={topDeckMat}>
            <boxGeometry args={[1.12, 0.07, 0.96]} />
          </mesh>
          <mesh position={[0, plinthHeight - 0.072, 0.47]}>
            <boxGeometry args={[0.88, 0.016, 0.024]} />
            <meshStandardMaterial color="#E9EDF5" emissive={accentHex} emissiveIntensity={emissiveStrength} />
          </mesh>
        </group>
      );
    }

    case 'elevated-needle': {
      return (
        <group>
          <mesh position={[0, 0.06, 0]} receiveShadow material={bodySupportMat}>
            <boxGeometry args={[0.98, 0.12, 0.98]} />
          </mesh>
          <mesh position={[0, plinthHeight * 0.5, 0]} castShadow material={mats.titanium}>
            <cylinderGeometry args={[0.09, 0.13, plinthHeight - 0.08, 32]} />
          </mesh>
          <mesh position={[0, plinthHeight - 0.03, 0]} castShadow receiveShadow material={topDeckMat}>
            <cylinderGeometry args={[0.52, 0.46, 0.06, 48]} />
          </mesh>
          <mesh position={[0, plinthHeight - 0.06, 0]} rotation={[Math.PI / 2, 0, 0]}>
            <torusGeometry args={[0.48, 0.009, 12, 48]} />
            <meshStandardMaterial color="#E9EDF5" emissive={accentHex} emissiveIntensity={emissiveStrength} />
          </mesh>
        </group>
      );
    }

    case 'atelier-vitrine':
    default: {
      return (
        <group>
          <mesh position={[-0.44, (plinthHeight - 0.06) * 0.5, 0]} castShadow material={mats.titanium}>
            <boxGeometry args={[0.055, plinthHeight - 0.06, 0.68]} />
          </mesh>
          <mesh position={[0.44, (plinthHeight - 0.06) * 0.5, 0]} castShadow material={mats.titanium}>
            <boxGeometry args={[0.055, plinthHeight - 0.06, 0.68]} />
          </mesh>
          <mesh position={[0, plinthHeight - 0.03, 0]} castShadow receiveShadow material={topDeckMat}>
            <boxGeometry args={[1.14, 0.06, 0.88]} />
          </mesh>
          <mesh position={[0, plinthHeight - 0.064, 0.43]}>
            <boxGeometry args={[0.92, 0.016, 0.024]} />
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
