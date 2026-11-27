import React, { useEffect, useMemo, useRef, Suspense } from 'react';
import { useFrame } from '@react-three/fiber';
import { useGLTF } from '@react-three/drei';
import * as THREE from 'three';
import { MaterialFinish } from '../../../types';
import { FINISH_CONFIGS } from '../../../data/productData';
import {
  getBrushedNormalTexture,
  getConeRibNormalMap,
  getWovenFabricMaps,
  getWoodGrainMaps,
} from '../../../world/materials/acousticTextures';

const PRODUCT_GLB_PATHS: Record<string, string> = {
  'alpha-monolith-01': '/models/monolith_01.glb',
  'alpha-nomad-pro': '/models/nomad_pro.glb',
  'alpha-pulse-mini': '/models/pulse_go.glb',
  'alpha-titan-800': '/models/titan_800.glb',
  'alpha-arc-atmos': '/models/arc_cinema_bar.glb',
  'alpha-terra-sub': '/models/terra_sub.glb',
  'alpha-studio-duo': '/models/reference_duo.glb',
  'alpha-iso-dock': '/models/iso_dock.glb',
};

interface SubMeshExplosionEntry {
  obj: THREE.Object3D;
  restPos: THREE.Vector3;
  explodeDelta: THREE.Vector3;
}

interface CachedPbrEntry {
  mat: THREE.MeshStandardMaterial;
  baseColor: THREE.Color;
  baseEnvIntensity: number;
  baseEmissiveIntensity: number;
  isEmissive: boolean;
}

function computeExplosionDelta(nameRaw: string, restPos: THREE.Vector3): THREE.Vector3 {
  const n = nameRaw.toLowerCase();
  const d = new THREE.Vector3(0, 0, 0);

  // Front-most acoustic phase plugs, tweeter domes, trim rings, status slit & rotary dial (+Z)
  if (
    n.includes('plug') ||
    n.includes('dome') ||
    n.includes('dustcap') ||
    n.includes('slit') ||
    n.includes('dial')
  ) {
    d.z += 0.48;
  } else if (n.includes('trim') || n.includes('inner_ring') || n.includes('rib') || n.includes('divider') || n.includes('rail')) {
    d.z += 0.38;
  } else if (
    n.includes('cone') ||
    n.includes('waveguide') ||
    n.includes('horn') ||
    n.includes('surround') ||
    n.includes('surr')
  ) {
    d.z += 0.28;
  } else if (n.includes('baffle') || n.includes('fascia')) {
    d.z += 0.15;
  }

  // Side force-cancelling radiators, smoked-walnut cheeks, end bumpers & grab handles (±X)
  if (
    n.includes('radiator') ||
    n.includes('cheek') ||
    n.includes('bumper') ||
    n.includes('titan_handle')
  ) {
    const dirX = n.includes('left') || n.includes('_-')
      ? -1
      : n.includes('right')
      ? 1
      : Math.sign(restPos.x) || 1;
    d.x += dirX * 0.3;
  }

  // Top Atmos ports, carry handles, lugs, straps, pogo pins & control decks (+Y)
  if (
    n.includes('atmos') ||
    n.includes('handle_bar') ||
    n.includes('lug') ||
    n.includes('btn') ||
    n.includes('top_deck') ||
    n.includes('knob') ||
    n.includes('strap') ||
    n.includes('loop') ||
    n.includes('pin') ||
    n.includes('mag_ring')
  ) {
    d.y += 0.24;
  }

  // Rear CNC heatsinks, I/O plates, binding posts & ports (-Z)
  if (
    n.includes('heatsink') ||
    n.includes('rear_io') ||
    n.includes('binding_post') ||
    n.includes('port')
  ) {
    d.z -= 0.28;
  }

  // Chassis lifts subtly during cutaway while isolation bases stay firmly planted on stand
  if (n.includes('body')) {
    d.y += 0.05;
  }

  return d;
}

function upgradeCloneMaterials(
  root: THREE.Object3D,
  finish: MaterialFinish,
  brushedNormal: THREE.Texture,
  fabricMaps: { normalMap: THREE.Texture; roughnessMap: THREE.Texture },
  woodMaps: { map: THREE.Texture; roughnessMap: THREE.Texture; normalMap: THREE.Texture },
  coneNormal: THREE.Texture
): { mats: CachedPbrEntry[]; parts: SubMeshExplosionEntry[] } {
  const cfg = FINISH_CONFIGS.find((f) => f.id === finish) ?? FINISH_CONFIGS[0];
  const chassisCol = new THREE.Color(cfg.chassisColor);
  const ringCol = new THREE.Color(cfg.ringColor);

  const mats: CachedPbrEntry[] = [];
  const parts: SubMeshExplosionEntry[] = [];

  root.traverse((obj) => {
    if (obj !== root && obj.name) {
      const delta = computeExplosionDelta(obj.name, obj.position);
      if (delta.lengthSq() > 0.0001) {
        parts.push({
          obj,
          restPos: obj.position.clone(),
          explodeDelta: delta,
        });
      }
    }

    if (!(obj instanceof THREE.Mesh) || !obj.material) return;
    obj.castShadow = false;
    obj.receiveShadow = true;

    const srcMat = obj.material as THREE.MeshStandardMaterial;
    const mat = srcMat.clone();
    const mName = (mat.name || '').toLowerCase();
    const oName = (obj.name || '').toLowerCase();

    if (mName.includes('chassis')) {
      mat.color.copy(chassisCol);
      mat.metalness = cfg.metalness;
      mat.roughness = cfg.roughness;
      mat.normalMap = brushedNormal;
      mat.normalScale.set(0.16, 0.16);
      mat.envMapIntensity = 1.25;
    } else if (mName.includes('walnut')) {
      mat.map = woodMaps.map;
      mat.roughnessMap = woodMaps.roughnessMap;
      mat.normalMap = woodMaps.normalMap;
      mat.color.set('#563722');
      mat.roughness = 0.56;
      mat.metalness = 0.04;
      mat.envMapIntensity = 0.95;
    } else if (mName.includes('fabric') || oName.includes('fascia')) {
      mat.normalMap = fabricMaps.normalMap;
      mat.roughnessMap = fabricMaps.roughnessMap;
      mat.normalScale.set(0.35, 0.35);
      mat.roughness = 0.82;
      mat.metalness = 0.08;
      mat.envMapIntensity = 0.65;
    } else if (mName.includes('brass')) {
      // Preserve authentic champagne gold on pogo pins & magnetic dock contacts
      const isGoldContact = oName.includes('dock_pin') || oName.includes('dock_mag') || oName.includes('dock_strap_clasp');
      mat.color.copy(isGoldContact ? new THREE.Color('#d4ab6a') : ringCol);
      mat.metalness = 0.94;
      mat.roughness = 0.21;
      mat.emissive.setHex(0x000000);
      mat.emissiveIntensity = 0;
      mat.envMapIntensity = 1.45;
    } else if (mName.includes('copper')) {
      mat.metalness = 0.95;
      mat.roughness = 0.18;
      mat.envMapIntensity = 1.5;
    } else if (mName.includes('cone')) {
      mat.normalMap = coneNormal;
      mat.normalScale.set(0.22, 0.22);
      mat.side = THREE.DoubleSide;
      mat.envMapIntensity = 1.05;
    } else {
      mat.envMapIntensity = 1.0;
    }

    if (
      oName.includes('cone') ||
      oName.includes('waveguide') ||
      oName.includes('horn') ||
      oName.includes('surround') ||
      oName.includes('surr')
    ) {
      mat.side = THREE.DoubleSide;
    }

    mat.needsUpdate = true;
    obj.material = mat;

    const isEmissive = Boolean(mat.emissive && mat.emissive.getHex() !== 0x000000);
    mats.push({
      mat,
      baseColor: mat.color.clone(),
      baseEnvIntensity: mat.envMapIntensity,
      baseEmissiveIntensity: mat.emissiveIntensity,
      isEmissive,
    });
  });

  return { mats, parts };
}

interface SingleGlbUnitProps {
  glbPath: string;
  finish: MaterialFinish;
  unitScale?: number;
  position?: [number, number, number];
  rotation?: [number, number, number];
  illuminationRef?: React.MutableRefObject<number[]>;
  plinthIndex?: number;
  isFocused: boolean;
  cutaway: boolean;
}

const SingleGlbUnit: React.FC<SingleGlbUnitProps> = ({
  glbPath,
  finish,
  unitScale = 1,
  position = [0, 0, 0],
  rotation = [0, 0, 0],
  illuminationRef,
  plinthIndex,
  isFocused,
  cutaway,
}) => {
  const { scene } = useGLTF(glbPath);
  const brushedNormal = useMemo(() => getBrushedNormalTexture(), []);
  const fabricMaps = useMemo(() => getWovenFabricMaps(), []);
  const woodMaps = useMemo(() => getWoodGrainMaps(), []);
  const coneNormal = useMemo(() => getConeRibNormalMap(), []);

  const lastIllumRef = useRef<number>(-1);
  const explosionRef = useRef<number>(0);

  const { cloned, mats, parts } = useMemo(() => {
    const c = scene.clone(true);
    const res = upgradeCloneMaterials(
      c,
      finish,
      brushedNormal,
      fabricMaps,
      woodMaps,
      coneNormal
    );
    return { cloned: c, mats: res.mats, parts: res.parts };
  }, [scene, finish, brushedNormal, fabricMaps, woodMaps, coneNormal]);

  useEffect(() => {
    lastIllumRef.current = -1;
    return () => {
      for (let i = 0; i < mats.length; i++) {
        mats[i].mat.dispose();
      }
    };
  }, [mats]);

  useFrame((_, rawDelta) => {
    const dt = Math.min(rawDelta, 0.05);

    // 1. Subtle lighting hierarchy modulation (preserves authentic material hue — never muddy!)
    if (illuminationRef && plinthIndex !== undefined) {
      const illum = isFocused ? 1.18 : illuminationRef.current[plinthIndex] ?? 1.0;
      if (Math.abs(illum - lastIllumRef.current) > 0.004) {
        lastIllumRef.current = illum;
        // Neighbors retain rich physical color (0.72..1.05) while specular envMap rolloff establishes hierarchy
        const diffuseMult = Math.min(1.06, 0.7 + illum * 0.34);
        const envMult = 0.42 + illum * 0.88;
        const emissiveMult = 0.35 + illum * 0.75;

        for (let i = 0; i < mats.length; i++) {
          const entry = mats[i];
          entry.mat.envMapIntensity = entry.baseEnvIntensity * envMult;
          if (entry.isEmissive) {
            entry.mat.emissiveIntensity = entry.baseEmissiveIntensity * emissiveMult;
          } else {
            entry.mat.color.copy(entry.baseColor).multiplyScalar(diffuseMult);
          }
        }
      }
    }

    // 2. Smooth axial sub-mesh cutaway disassembly during 360° Inspection
    const targetExp = isFocused && cutaway ? 1 : 0;
    if (Math.abs(explosionRef.current - targetExp) > 0.001) {
      explosionRef.current = THREE.MathUtils.damp(
        explosionRef.current,
        targetExp,
        7.5,
        dt
      );
      const e = explosionRef.current;
      for (let i = 0; i < parts.length; i++) {
        const p = parts[i];
        p.obj.position.set(
          p.restPos.x + p.explodeDelta.x * e,
          p.restPos.y + p.explodeDelta.y * e,
          p.restPos.z + p.explodeDelta.z * e
        );
      }
    } else if (targetExp === 0 && explosionRef.current !== 0) {
      explosionRef.current = 0;
      for (let i = 0; i < parts.length; i++) {
        parts[i].obj.position.copy(parts[i].restPos);
      }
    }
  });

  return (
    <primitive
      object={cloned}
      scale={unitScale}
      position={position}
      rotation={rotation}
    />
  );
};

export interface GalleryProductModelProps {
  productId: string;
  finish: MaterialFinish;
  scale: number;
  illuminationRef?: React.MutableRefObject<number[]>;
  plinthIndex?: number;
  isFocused?: boolean;
  cutaway?: boolean;
  dragRotationRef?: React.MutableRefObject<{ x: number; y: number }>;
  presentationTiltX?: number;
}

/**
 * Per-product Error Boundary so a single failed GLB fetch falls back to a clean
 * architectural silhouette without unmounting the gallery or neighboring products.
 */
class ProductGlbErrorBoundary extends React.Component<
  { fallback: React.ReactNode; resetKey: string; children: React.ReactNode },
  { hasError: boolean }
> {
  constructor(props: {
    fallback: React.ReactNode;
    resetKey: string;
    children: React.ReactNode;
  }) {
    super(props);
    this.state = { hasError: false };
  }
  static getDerivedStateFromError() {
    return { hasError: true };
  }
  componentDidUpdate(prevProps: { resetKey: string }) {
    if (prevProps.resetKey !== this.props.resetKey && this.state.hasError) {
      this.setState({ hasError: false });
    }
  }
  render() {
    if (this.state.hasError) return this.props.fallback;
    return this.props.children;
  }
}

const ProductGlbFallbackSilhouette: React.FC<{ finish: MaterialFinish }> = ({
  finish,
}) => {
  const cfg = FINISH_CONFIGS.find((f) => f.id === finish) ?? FINISH_CONFIGS[0];
  return (
    <mesh position={[0, 0.55, 0]}>
      <boxGeometry args={[0.95, 1.1, 0.62]} />
      <meshStandardMaterial
        color={cfg.chassisColor}
        metalness={cfg.metalness}
        roughness={cfg.roughness}
      />
    </mesh>
  );
};

/**
 * Unified High-Craft GLB Product Model Renderer (Sections 05, 07, 10)
 * Renders the authentic Blender 5.3 industrial GLB hardware in BOTH the 5-product
 * gallery stage AND 360° Product Inspection (eliminating procedural box morphing),
 * complete with live finish switching, pointer/touch orbit, and axial cutaway disassembly.
 */
export const GalleryProductModel: React.FC<GalleryProductModelProps> = ({
  productId,
  finish,
  scale,
  illuminationRef,
  plinthIndex,
  isFocused = false,
  cutaway = false,
  dragRotationRef,
  presentationTiltX = 0,
}) => {
  const orbitGroupRef = useRef<THREE.Group>(null);
  const glbPath = PRODUCT_GLB_PATHS[productId] ?? PRODUCT_GLB_PATHS['alpha-monolith-01'];

  useFrame((_, rawDelta) => {
    if (!orbitGroupRef.current) return;
    const dt = Math.min(rawDelta, 0.05);
    const targetRotY = isFocused && dragRotationRef ? dragRotationRef.current.y : 0;
    const targetRotX =
      isFocused && dragRotationRef
        ? dragRotationRef.current.x
        : presentationTiltX;

    orbitGroupRef.current.rotation.y = THREE.MathUtils.damp(
      orbitGroupRef.current.rotation.y,
      targetRotY,
      12,
      dt
    );
    orbitGroupRef.current.rotation.x = THREE.MathUtils.damp(
      orbitGroupRef.current.rotation.x,
      targetRotX,
      12,
      dt
    );
  });

  const isStereoDuo = productId === 'alpha-studio-duo';

  return (
    <group ref={orbitGroupRef} scale={scale}>
      <ProductGlbErrorBoundary
        resetKey={glbPath}
        fallback={<ProductGlbFallbackSilhouette finish={finish} />}
      >
        <Suspense fallback={null}>
          {isStereoDuo ? (
            <>
              <SingleGlbUnit
                glbPath={glbPath}
                finish={finish}
                unitScale={1.06}
                position={[-0.64, 0, 0]}
                rotation={[0, 0.14, 0]}
                illuminationRef={illuminationRef}
                plinthIndex={plinthIndex}
                isFocused={isFocused}
                cutaway={cutaway}
              />
              <SingleGlbUnit
                glbPath={glbPath}
                finish={finish}
                unitScale={1.06}
                position={[0.64, 0, 0]}
                rotation={[0, -0.14, 0]}
                illuminationRef={illuminationRef}
                plinthIndex={plinthIndex}
                isFocused={isFocused}
                cutaway={cutaway}
              />
            </>
          ) : (
            <SingleGlbUnit
              glbPath={glbPath}
              finish={finish}
              unitScale={1.0}
              illuminationRef={illuminationRef}
              plinthIndex={plinthIndex}
              isFocused={isFocused}
              cutaway={cutaway}
            />
          )}
        </Suspense>
      </ProductGlbErrorBoundary>
    </group>
  );
};

// Prioritize initial hero product asset on load (Section 13.4)
useGLTF.preload('/models/monolith_01.glb');
