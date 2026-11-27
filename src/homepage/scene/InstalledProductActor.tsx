import { useEffect, useMemo, useRef, useState } from 'react';
import * as THREE from 'three';
import { ThreeEvent, useFrame } from '@react-three/fiber';
import { useGLTF } from '@react-three/drei';
import {
  FinishId,
  FINISH_SWATCHES,
  RoomProductPlacement,
} from '../../catalog/products';
import { mergeSceneByMaterial } from '../../rendering/mergeModelByMaterial';
import { RoomTextureSet } from '../../rendering/roomTextures';
import {
  evalStageProgress,
  liveTimeline,
  scrollToStop,
} from '../timeline/assemblyController';

interface InstalledProductActorProps {
  placement: RoomProductPlacement;
  selectedFinish: FinishId;
  textures: RoomTextureSet;
}

export function InstalledProductActor({
  placement,
  selectedFinish,
  textures,
}: InstalledProductActorProps) {
  const gltf = useGLTF(placement.modelUrl);
  const outerGroupRef = useRef<THREE.Group>(null);
  const spinGroupRef = useRef<THREE.Group>(null);
  const shadowRef = useRef<THREE.Mesh>(null);
  const [hovered, setHovered] = useState(false);

  // Merge static GLB sub-meshes into 3 shared material buckets (chassis, accent, acoustic dark)
  // reducing 140+ speaker sub-mesh draw calls down to ~15 total across all 5 room systems!
  const { clonedScene, chassisMaterials, accentMaterials } = useMemo(() => {
    const chassisMat = new THREE.MeshStandardMaterial({
      color: '#27292e',
      roughness: 0.30,
      metalness: 0.84,
      envMapIntensity: 1.0,
    });

    const accentMat = new THREE.MeshStandardMaterial({
      color: '#c88b4b',
      roughness: 0.24,
      metalness: 0.92,
      envMapIntensity: 1.05,
    });

    const darkMatsByKey = new Map<string, THREE.MeshStandardMaterial>();

    const merged = mergeSceneByMaterial(gltf.scene, (mesh) => {
      const srcMat = (Array.isArray(mesh.material)
        ? mesh.material[0]
        : mesh.material) as THREE.MeshStandardMaterial;
      const tag = `${srcMat?.name ?? ''} ${mesh.name}`.toLowerCase();

      const isAcousticSoft =
        tag.includes('cone') ||
        tag.includes('surround') ||
        tag.includes('rubber') ||
        tag.includes('pad') ||
        tag.includes('strap') ||
        tag.includes('baffle') ||
        tag.includes('grille') ||
        tag.includes('weave') ||
        tag.includes('fabric') ||
        tag.includes('port') ||
        tag.includes('bumper');

      const isHardwareAccent =
        tag.includes('brass') ||
        tag.includes('copper') ||
        tag.includes('gold') ||
        tag.includes('pin') ||
        tag.includes('plug') ||
        tag.includes('ring') ||
        tag.includes('clasp') ||
        tag.includes('slit') ||
        tag.includes('foot') ||
        tag.includes('cone_foot');

      if (isAcousticSoft) {
        const hex = srcMat?.color ? srcMat.color.getHexString() : '1b1c1f';
        const hasWeave =
          tag.includes('weave') || tag.includes('grille') || tag.includes('strap');
        const key = `${hex}_${hasWeave ? 'w' : 's'}`;
        let dm = darkMatsByKey.get(key);
        if (!dm) {
          dm = srcMat.clone();
          if (dm.emissiveIntensity && dm.emissiveIntensity > 0.14) {
            dm.emissiveIntensity = 0.08;
          }
          if (hasWeave) {
            dm.normalMap = textures.fabricNormal;
            dm.normalScale = new THREE.Vector2(0.35, 0.35);
          }
          dm.roughness = Math.max(0.68, dm.roughness);
          dm.envMapIntensity = 0.45;
          darkMatsByKey.set(key, dm);
        }
        return dm;
      }

      if (isHardwareAccent) {
        return accentMat;
      }

      if (
        tag.includes('chassis') ||
        tag.includes('body') ||
        tag.includes('frame') ||
        tag.includes('enclosure') ||
        tag.includes('shell') ||
        tag.includes('housing') ||
        tag.includes('top') ||
        tag.includes('cap') ||
        (srcMat?.metalness ?? 0) >= 0.5
      ) {
        return chassisMat;
      }

      const fallbackKey = srcMat?.uuid ?? 'default';
      let fm = darkMatsByKey.get(fallbackKey);
      if (!fm) {
        fm = srcMat.clone();
        if (fm.emissiveIntensity && fm.emissiveIntensity > 0.14) {
          fm.emissiveIntensity = 0.08;
        }
        darkMatsByKey.set(fallbackKey, fm);
      }
      return fm;
    });

    return {
      clonedScene: merged,
      chassisMaterials: [chassisMat],
      accentMaterials: [accentMat],
    };
  }, [gltf.scene, textures.fabricNormal]);

  // Apply verified finish palette immediately whenever selectedFinish changes
  useEffect(() => {
    const swatch = FINISH_SWATCHES[selectedFinish] ?? FINISH_SWATCHES.carbon;
    chassisMaterials.forEach((mat) => {
      mat.color.set(swatch.chassisHex);
      mat.roughness = swatch.roughness;
      mat.metalness = swatch.metalness;
      mat.needsUpdate = true;
    });
    accentMaterials.forEach((mat) => {
      mat.color.set(swatch.accentHex);
      mat.roughness = 0.24;
      mat.metalness = 0.92;
      mat.needsUpdate = true;
    });
  }, [selectedFinish, chassisMaterials, accentMaterials]);

  useEffect(() => {
    if (!hovered) return;
    document.body.style.cursor = 'pointer';
    return () => {
      document.body.style.cursor = '';
    };
  }, [hovered]);

  // Stage C (0.46 -> 0.89): Individual curated installation trajectory + Phase 8 360° turntable rotation
  useFrame((_, delta) => {
    const p = liveTimeline.assemblyProgress;
    const [wStart, wEnd] = placement.assemblyWindow;
    const t = evalStageProgress(p, wStart, wEnd);
    const inv = 1 - t;

    if (outerGroupRef.current) {
      // Smooth curved arc glide into final residential resting coordinates
      const arcLift = Math.sin(t * Math.PI) * 0.08 * inv;
      outerGroupRef.current.position.set(
        placement.position[0] + placement.assemblyOffset[0] * inv,
        placement.position[1] + placement.assemblyOffset[1] * inv + arcLift,
        placement.position[2] + placement.assemblyOffset[2] * inv
      );

      // Subtle visibility scale-in at trajectory start so objects don't sit frozen mid-air before Stage C
      const visibilityScale = p < wStart - 0.05 ? 0.0001 : 0.86 + 0.14 * t;
      outerGroupRef.current.scale.setScalar(placement.scale * visibilityScale);
    }

    // Contact shadow grounds progressively as product approaches surface
    if (shadowRef.current) {
      const mat = shadowRef.current.material as THREE.MeshBasicMaterial;
      mat.opacity = t * 0.68;
      shadowRef.current.scale.setScalar(0.65 + 0.35 * t);
    }

    // Smoothly damp 360° inspection rotation only when this product is the active focused stop
    if (spinGroupRef.current) {
      const isFocused = liveTimeline.activeStopIndex === placement.stopIndex;
      const desiredYaw =
        placement.rotation[1] + (isFocused ? liveTimeline.targetYawOffset : 0);
      const damp = 1 - Math.exp(-delta * 10);
      spinGroupRef.current.rotation.y = THREE.MathUtils.lerp(
        spinGroupRef.current.rotation.y,
        desiredYaw,
        damp
      );
    }
  });

  const handleClick = (e: ThreeEvent<MouseEvent>) => {
    e.stopPropagation();
    if (liveTimeline.phase !== 'ready') return;
    if (liveTimeline.activeStopIndex !== placement.stopIndex) {
      scrollToStop(placement.stopIndex);
    }
  };

  return (
    <group name={`installed-product-${placement.productId}`}>
      {/* Grounded surface contact shadow at exact resting surface height */}
      <mesh
        ref={shadowRef}
        position={[
          placement.position[0],
          placement.position[1] + 0.003,
          placement.position[2],
        ]}
        rotation={[-Math.PI / 2, 0, placement.rotation[1]]}
      >
        <planeGeometry args={placement.shadowFootprint} />
        <meshBasicMaterial
          map={textures.contactShadowDisc}
          transparent
          opacity={0.68}
          depthWrite={false}
          polygonOffset
          polygonOffsetFactor={-2}
        />
      </mesh>

      {/* Moving product actor */}
      <group
        ref={outerGroupRef}
        position={placement.position}
        scale={placement.scale}
        onClick={handleClick}
        onPointerOver={(e) => {
          e.stopPropagation();
          setHovered(true);
        }}
        onPointerOut={() => setHovered(false)}
      >
        <group
          ref={spinGroupRef}
          rotation={[placement.rotation[0], placement.rotation[1], placement.rotation[2]]}
        >
          <primitive object={clonedScene} />
        </group>
      </group>
    </group>
  );
}

useGLTF.preload('/models/monolith_01.glb');
useGLTF.preload('/models/arc_cinema_bar.glb');
useGLTF.preload('/models/terra_sub.glb');
useGLTF.preload('/models/nomad_pro.glb');
useGLTF.preload('/models/room/iso_dock_residential.glb');
