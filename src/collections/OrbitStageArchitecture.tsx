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

export const ORBIT_RADIUS = 6.35;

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
 * Central Sculptural Architectural Focal Anchor at [0, 0, 0] (Part D1 & D2).
 * Gives the circular 3D gallery unmistakable spatial scale, depth orientation, and identity
 * without concentric neon floor rings or cyberpunk clutter.
 */
export function CentralArchitecturalAnchor({
  textures,
  activeAccentHex,
}: {
  textures: RoomTextureSet;
  activeAccentHex: string;
}) {
  const coreRef = useRef<THREE.Mesh>(null);
  const coreMatRef = useRef<THREE.MeshPhysicalMaterial>(null);
  const targetColor = useMemo(() => new THREE.Color(activeAccentHex), [activeAccentHex]);

  const mats = useMemo(() => {
    const obsidianBase = new THREE.MeshStandardMaterial({
      color: '#141C3D',
      map: textures.pietraMarbleColor,
      normalMap: textures.stoneNormal,
      normalScale: new THREE.Vector2(0.18, 0.18),
      roughness: 0.44,
      metalness: 0.22,
      envMapIntensity: 0.72,
    });

    const frostSlab = new THREE.MeshStandardMaterial({
      color: '#D6E0F2',
      map: textures.travertineColor,
      roughness: 0.34,
      metalness: 0.16,
      envMapIntensity: 0.76,
    });

    const titaniumFin = new THREE.MeshStandardMaterial({
      color: '#8E9CC0',
      normalMap: textures.brushedAlloyNormal,
      roughnessMap: textures.brushedAlloyRoughness,
      roughness: 0.26,
      metalness: 0.88,
      envMapIntensity: 0.96,
    });

    const ultramarinePillar = new THREE.MeshPhysicalMaterial({
      color: '#233478',
      normalMap: textures.anodizedMicroNormal,
      roughnessMap: textures.anodizedRoughness,
      roughness: 0.34,
      metalness: 0.78,
      clearcoat: 0.24,
      clearcoatRoughness: 0.25,
      envMapIntensity: 0.92,
    });

    const rotundaFloor = new THREE.MeshStandardMaterial({
      color: '#889AC6',
      map: textures.oakPlankColor,
      bumpMap: textures.oakPlankBump,
      bumpScale: 0.008,
      roughnessMap: textures.oakPlankRoughness,
      roughness: 0.48,
      metalness: 0.14,
      envMapIntensity: 0.42,
    });

    return { obsidianBase, frostSlab, titaniumFin, ultramarinePillar, rotundaFloor };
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
      coreRef.current.rotation.y = state.clock.elapsedTime * 0.22;
      coreRef.current.position.y = 2.08 + Math.sin(state.clock.elapsedTime * 0.9) * 0.04;
    }
  });

  return (
    <group name="central-orbit-anchor">
      {/* Honed Obsidian-Indigo Spatial Gallery Floor Plane */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.005, 0]} receiveShadow material={mats.rotundaFloor}>
        <circleGeometry args={[18.5, 72]} />
      </mesh>

      {/* Architectural Radial Titanium Joint Lines Connecting Center Datum to Stage Sector */}
      {[0, 1, 2, 3, 4, 5, 6, 7].map((i) => {
        const ang = (i / 8) * Math.PI * 2;
        return (
          <mesh
            key={i}
            position={[Math.sin(ang) * 3.85, 0.002, Math.cos(ang) * 3.85]}
            rotation={[0, ang, 0]}
            material={mats.titaniumFin}
          >
            <boxGeometry args={[0.014, 0.004, 4.3]} />
          </mesh>
        );
      })}

      {/* Central Stepped Architectural Anchor Plinth */}
      <mesh position={[0, 0.09, 0]} receiveShadow castShadow material={mats.obsidianBase}>
        <boxGeometry args={[2.35, 0.18, 2.35]} />
      </mesh>
      <mesh position={[0, 0.22, 0]} receiveShadow castShadow material={mats.frostSlab}>
        <boxGeometry args={[1.68, 0.08, 1.68]} />
      </mesh>

      {/* 4 Sculptural Vertical Acoustic Monolith Blades Framing the Central Light Core */}
      {[
        [-0.44, -0.44, 0.25],
        [0.44, -0.44, -0.25],
        [-0.44, 0.44, -0.25],
        [0.44, 0.44, 0.25],
      ].map(([px, pz, rot], idx) => (
        <mesh
          key={idx}
          position={[px, 1.92, pz]}
          rotation={[0, rot, 0]}
          castShadow
          receiveShadow
          material={mats.ultramarinePillar}
        >
          <boxGeometry args={[0.16, 3.32, 0.42]} />
        </mesh>
      ))}

      {/* Suspended Sculptural Polyhedral Acoustic Light Core */}
      <mesh ref={coreRef} position={[0, 2.08, 0]}>
        <octahedronGeometry args={[0.38, 0]} />
        <meshPhysicalMaterial
          ref={coreMatRef}
          color="#E8ECF5"
          emissive={activeAccentHex}
          emissiveIntensity={1.15}
          roughness={0.18}
          metalness={0.22}
          clearcoat={0.65}
        />
      </mesh>

      {/* Upper Architectural Crown Cap */}
      <mesh position={[0, 3.64, 0]} castShadow material={mats.frostSlab}>
        <boxGeometry args={[1.54, 0.09, 1.54]} />
      </mesh>

      {/* Perimeter Architectural Columns Establishing Outer Spatial Depth (r = 10.6m) */}
      {[0, 1, 2, 3, 4, 5, 6, 7].map((i) => {
        const ang = ((i + 0.5) / 8) * Math.PI * 2;
        return (
          <group
            key={i}
            position={[Math.sin(ang) * 10.6, 0, Math.cos(ang) * 10.6]}
            rotation={[0, ang, 0]}
          >
            <mesh position={[0, 2.2, 0]} material={mats.obsidianBase}>
              <boxGeometry args={[0.52, 4.4, 0.16]} />
            </mesh>
            <mesh position={[0, 2.2, -0.09]} material={mats.titaniumFin}>
              <boxGeometry args={[0.024, 4.2, 0.03]} />
            </mesh>
          </group>
        );
      })}
    </group>
  );
}

/**
 * Custom Architectural Stage Geometry Proportioned to Each Product's Archetype (Part D2).
 * Top resting plane is strictly at y = plinthHeight so every speaker sits with physical contact!
 */
function StagePlinthGeometry({
  archetype,
  plinthHeight,
  accentHex,
  isSelected,
  isHovered,
  mats,
}: {
  archetype: OrbitStageArchetype;
  plinthHeight: number;
  accentHex: string;
  isSelected: boolean;
  isHovered: boolean;
  mats: {
    obsidian: THREE.Material;
    frost: THREE.Material;
    indigo: THREE.Material;
    titanium: THREE.Material;
  };
}) {
  const emissiveStrength = isSelected ? 1.55 : isHovered ? 1.05 : 0.42;

  switch (archetype) {
    case 'portal-monolith': {
      // Tall architectural portal frame + cantilevered Ceramic-Frost slab (Monolith 01)
      return (
        <group>
          <mesh position={[0, (plinthHeight - 0.08) * 0.5, -0.06]} castShadow receiveShadow material={mats.indigo}>
            <boxGeometry args={[0.96, plinthHeight - 0.08, 0.78]} />
          </mesh>
          <mesh position={[0, plinthHeight - 0.04, 0]} castShadow receiveShadow material={mats.frost}>
            <boxGeometry args={[1.34, 0.08, 1.02]} />
          </mesh>
          {/* Architectural Portal Frame Behind Monolith 01 */}
          <mesh position={[-0.64, 1.18, -0.46]} castShadow material={mats.obsidian}>
            <boxGeometry args={[0.10, 2.36, 0.14]} />
          </mesh>
          <mesh position={[0.64, 1.18, -0.46]} castShadow material={mats.obsidian}>
            <boxGeometry args={[0.10, 2.36, 0.14]} />
          </mesh>
          <mesh position={[0, 2.32, -0.46]} castShadow material={mats.frost}>
            <boxGeometry args={[1.38, 0.08, 0.16]} />
          </mesh>
          <mesh position={[0, plinthHeight - 0.085, 0.48]}>
            <boxGeometry args={[1.08, 0.012, 0.02]} />
            <meshStandardMaterial color="#E8ECF5" emissive={accentHex} emissiveIntensity={emissiveStrength} />
          </mesh>
        </group>
      );
    }

    case 'stereo-alcove': {
      // Wide phase-matched stereo acoustic bench + curved rear acoustic wall (Reference Duo)
      return (
        <group>
          <mesh position={[-0.68, (plinthHeight - 0.07) * 0.5, 0]} castShadow receiveShadow material={mats.obsidian}>
            <boxGeometry args={[0.24, plinthHeight - 0.07, 0.72]} />
          </mesh>
          <mesh position={[0.68, (plinthHeight - 0.07) * 0.5, 0]} castShadow receiveShadow material={mats.obsidian}>
            <boxGeometry args={[0.24, plinthHeight - 0.07, 0.72]} />
          </mesh>
          <mesh position={[0, plinthHeight - 0.035, 0]} castShadow receiveShadow material={mats.frost}>
            <boxGeometry args={[1.92, 0.07, 0.92]} />
          </mesh>
          <mesh position={[0, 1.12, -0.48]} receiveShadow material={mats.indigo}>
            <boxGeometry args={[1.86, 1.48, 0.08]} />
          </mesh>
          <mesh position={[0, plinthHeight - 0.075, 0.44]}>
            <boxGeometry args={[1.64, 0.012, 0.02]} />
            <meshStandardMaterial color="#E8ECF5" emissive={accentHex} emissiveIntensity={emissiveStrength} />
          </mesh>
        </group>
      );
    }

    case 'horizon-blade': {
      // 2.36m Cantilevered Architectural Horizon Blade + Low Screen Backdrop (Arc Cinema Bar)
      return (
        <group>
          <mesh position={[0, (plinthHeight - 0.06) * 0.5, -0.06]} castShadow receiveShadow material={mats.obsidian}>
            <boxGeometry args={[1.28, plinthHeight - 0.06, 0.52]} />
          </mesh>
          <mesh position={[0, plinthHeight - 0.03, 0.04]} castShadow receiveShadow material={mats.frost}>
            <boxGeometry args={[2.36, 0.06, 0.76]} />
          </mesh>
          <mesh position={[0, plinthHeight + 0.58, -0.34]} receiveShadow material={mats.indigo}>
            <boxGeometry args={[2.24, 0.92, 0.06]} />
          </mesh>
          <mesh position={[0, plinthHeight - 0.065, 0.40]}>
            <boxGeometry args={[2.06, 0.012, 0.02]} />
            <meshStandardMaterial color="#E8ECF5" emissive={accentHex} emissiveIntensity={emissiveStrength} />
          </mesh>
        </group>
      );
    }

    case 'seismic-well': {
      // Grounded Seismic Mass Plinth + Angled Vertical Diffuser Fins (Terra Sub)
      return (
        <group>
          <mesh position={[0, plinthHeight * 0.5, 0]} castShadow receiveShadow material={mats.obsidian}>
            <boxGeometry args={[1.48, plinthHeight, 1.24]} />
          </mesh>
          <mesh position={[0, plinthHeight - 0.015, 0]} receiveShadow material={mats.frost}>
            <boxGeometry args={[1.16, 0.032, 0.96]} />
          </mesh>
          {[-0.52, -0.26, 0, 0.26, 0.52].map((fx, idx) => (
            <mesh
              key={idx}
              position={[fx, 1.05, -0.58]}
              rotation={[0, 0.18 - idx * 0.08, 0]}
              castShadow
              material={mats.indigo}
            >
              <boxGeometry args={[0.04, 1.88, 0.14]} />
            </mesh>
          ))}
          <mesh position={[0, 0.02, 0.625]}>
            <boxGeometry args={[1.18, 0.014, 0.02]} />
            <meshStandardMaterial color="#E8ECF5" emissive={accentHex} emissiveIntensity={emissiveStrength} />
          </mesh>
        </group>
      );
    }

    case 'tower-columns': {
      // Low Stepped Architectural Base + Twin Brushed Titanium Framing Columns (Titan 800)
      return (
        <group>
          <mesh position={[0, plinthHeight * 0.5, 0]} castShadow receiveShadow material={mats.frost}>
            <boxGeometry args={[1.36, plinthHeight, 1.12]} />
          </mesh>
          <mesh position={[-0.62, 1.24, -0.42]} castShadow material={mats.titanium}>
            <boxGeometry args={[0.065, 2.48, 0.065]} />
          </mesh>
          <mesh position={[0.62, 1.24, -0.42]} castShadow material={mats.titanium}>
            <boxGeometry args={[0.065, 2.48, 0.065]} />
          </mesh>
          <mesh position={[0, plinthHeight - 0.02, 0.56]}>
            <boxGeometry args={[1.04, 0.014, 0.02]} />
            <meshStandardMaterial color="#E8ECF5" emissive={accentHex} emissiveIntensity={emissiveStrength} />
          </mesh>
        </group>
      );
    }

    case 'terrace-steps': {
      // Sculpted Stepped Architectural Terrace Pedestal (Nomad Pro)
      return (
        <group>
          <mesh position={[0, 0.12, -0.06]} receiveShadow material={mats.obsidian}>
            <boxGeometry args={[1.24, 0.24, 1.04]} />
          </mesh>
          <mesh position={[0, plinthHeight * 0.5 + 0.06, 0]} castShadow receiveShadow material={mats.indigo}>
            <boxGeometry args={[0.78, plinthHeight - 0.12, 0.72]} />
          </mesh>
          <mesh position={[0, plinthHeight - 0.03, 0]} castShadow receiveShadow material={mats.frost}>
            <boxGeometry args={[0.96, 0.06, 0.86]} />
          </mesh>
          <mesh position={[0, plinthHeight - 0.065, 0.42]}>
            <boxGeometry args={[0.76, 0.012, 0.02]} />
            <meshStandardMaterial color="#E8ECF5" emissive={accentHex} emissiveIntensity={emissiveStrength} />
          </mesh>
        </group>
      );
    }

    case 'elevated-needle': {
      // Slender CNC-Milled Titanium Column Raising Compact Pulse Go to Eye Level
      return (
        <group>
          <mesh position={[0, 0.05, 0]} receiveShadow material={mats.obsidian}>
            <boxGeometry args={[0.88, 0.10, 0.88]} />
          </mesh>
          <mesh position={[0, plinthHeight * 0.5, 0]} castShadow material={mats.titanium}>
            <cylinderGeometry args={[0.075, 0.115, plinthHeight - 0.08, 32]} />
          </mesh>
          <mesh position={[0, plinthHeight - 0.025, 0]} castShadow receiveShadow material={mats.frost}>
            <cylinderGeometry args={[0.42, 0.38, 0.05, 48]} />
          </mesh>
          <mesh position={[0, plinthHeight - 0.052, 0]} rotation={[Math.PI / 2, 0, 0]}>
            <torusGeometry args={[0.39, 0.007, 12, 48]} />
            <meshStandardMaterial color="#E8ECF5" emissive={accentHex} emissiveIntensity={emissiveStrength} />
          </mesh>
        </group>
      );
    }

    case 'atelier-vitrine':
    default: {
      // Precision Industrial-Design Atelier Table for Magnetic Iso-Dock & Strap
      return (
        <group>
          <mesh position={[-0.38, (plinthHeight - 0.05) * 0.5, 0]} castShadow material={mats.titanium}>
            <boxGeometry args={[0.04, plinthHeight - 0.05, 0.58]} />
          </mesh>
          <mesh position={[0.38, (plinthHeight - 0.05) * 0.5, 0]} castShadow material={mats.titanium}>
            <boxGeometry args={[0.04, plinthHeight - 0.05, 0.58]} />
          </mesh>
          <mesh position={[0, plinthHeight - 0.025, 0]} castShadow receiveShadow material={mats.frost}>
            <boxGeometry args={[0.98, 0.05, 0.76]} />
          </mesh>
          <mesh position={[0, plinthHeight - 0.055, 0.36]}>
            <boxGeometry args={[0.78, 0.012, 0.02]} />
            <meshStandardMaterial color="#E8ECF5" emissive={accentHex} emissiveIntensity={emissiveStrength} />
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

  useFrame((state, delta) => {
    const damp = 1 - Math.exp(-delta * 8.0);
    const reduced = detectReducedMotion();

    let desiredYaw = 0;
    let desiredPitch = product.id === 'alpha-iso-dock' ? 0.14 : 0;

    if (isSelected && isInspecting360) {
      desiredYaw = inspectYaw;
      desiredPitch += inspectPitch;
    } else if (isSelected && !reduced) {
      desiredYaw = inspectYaw + Math.sin(state.clock.elapsedTime * 0.55) * 0.14;
      desiredPitch += inspectPitch;
    } else if (isHovered && !reduced) {
      desiredYaw = Math.sin(state.clock.elapsedTime * 0.9) * 0.08;
    }

    currentYaw.current = THREE.MathUtils.lerp(currentYaw.current, desiredYaw, damp);
    currentPitch.current = THREE.MathUtils.lerp(currentPitch.current, desiredPitch, damp);

    if (productSpinRef.current) {
      productSpinRef.current.rotation.set(currentPitch.current, currentYaw.current, 0);
    }
  });

  const shadowW = Math.max(0.42, singleUnitWidth * (isStereoPair ? 2.4 : 1.3));
  const shadowD = Math.max(0.38, rig.localSize[2] * normalizedScale * 1.35);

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
      {/* Product-Specific Architectural Stage Plinth */}
      <StagePlinthGeometry
        archetype={product.orbitStageArchetype}
        plinthHeight={product.orbitPlinthHeight}
        accentHex={product.orbitAccentHex}
        isSelected={isSelected}
        isHovered={isHovered}
        mats={stageMats}
      />

      {/* Grounded Contact Shadow on Stage Deck */}
      <mesh
        rotation={[-Math.PI / 2, 0, 0]}
        position={[0, product.orbitPlinthHeight + 0.002, 0]}
        material={stageMats.shadow}
      >
        <planeGeometry args={[shadowW, shadowD]} />
      </mesh>

      {/* Manufactured Future Hardware Actor Resting Flush at y = orbitPlinthHeight */}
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
