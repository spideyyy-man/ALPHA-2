import { useEffect, useMemo, useRef } from 'react';
import * as THREE from 'three';
import { useFrame } from '@react-three/fiber';
import { useGLTF } from '@react-three/drei';
import { RoomTextureSet } from '../../rendering/roomTextures';
import { QualitySettings } from '../../rendering/quality';
import { applyArchitecturalAmbience } from '../../rendering/architecturalShader';
import {
  createBeveledBoxGeometry,
  getOpticalHalationTexture,
} from '../../rendering/beveledGeometry';
import { evalStageProgress, liveTimeline } from '../timeline/assemblyController';

interface ListeningRoomArchitectureProps {
  textures: RoomTextureSet;
  quality: QualitySettings;
}

export function ListeningRoomArchitecture({
  textures,
}: ListeningRoomArchitectureProps) {
  const draperyGltf = useGLTF('/models/room/residential_drapery.glb');

  const floorGroupRef = useRef<THREE.Group>(null);
  const centerBayRef = useRef<THREE.Group>(null);
  const stonePierRef = useRef<THREE.Group>(null);
  const walnutAcousticRef = useRef<THREE.Group>(null);
  const westGlazingRef = useRef<THREE.Group>(null);
  const draperyRef = useRef<THREE.Group>(null);
  const eastWallRef = useRef<THREE.Group>(null);
  const ceilingGroupRef = useRef<THREE.Group>(null);

  const nicheLedMatRef = useRef<THREE.MeshStandardMaterial>(null);
  const coveLedMatRef = useRef<THREE.MeshStandardMaterial>(null);
  const acousticSlotMatRef = useRef<THREE.MeshStandardMaterial>(null);
  const plinthWarmMatRef = useRef<THREE.MeshStandardMaterial>(null);

  const halationTex = useMemo(() => getOpticalHalationTexture(), []);

  // Chamfered architectural hero geometries (real bevel edges catch crisp grazing highlights)
  const beveledGeoms = useMemo(
    () => ({
      plinthSlab: createBeveledBoxGeometry(1.48, 0.10, 0.88, 0.012, 2),
      plinthBase: createBeveledBoxGeometry(1.02, 0.40, 0.64, 0.01, 2),
      pierCourseLow: createBeveledBoxGeometry(2.26, 1.06, 0.12, 0.008, 2),
      pierCourseHigh: createBeveledBoxGeometry(2.26, 1.08, 0.12, 0.008, 2),
      mediaTop: createBeveledBoxGeometry(3.02, 0.90, 0.14, 0.009, 2),
      mediaBottom: createBeveledBoxGeometry(3.02, 0.68, 0.14, 0.009, 2),
      soffitDrop: createBeveledBoxGeometry(6.95, 0.09, 5.9, 0.012, 2),
    }),
    []
  );

  const materials = useMemo(() => {
    // 0. Obsidian Architectural Sub-Slab (#0E1015)
    const structuralSubslab = applyArchitecturalAmbience(
      new THREE.MeshStandardMaterial({
        color: '#111319',
        normalMap: textures.graniteNormal,
        normalScale: new THREE.Vector2(0.12, 0.12),
        roughnessMap: textures.graniteRoughness,
        roughness: 0.86,
        metalness: 0.04,
        envMapIntensity: 0.34,
      }),
      { aoStrength: 0.44, giStrength: 0.16 }
    );

    // 1. Honed Architectural Basalt / Warm-Charcoal Gallery Stone Floor (Fresnel + West sunbeam gobo!)
    const slateGalleryFloor = applyArchitecturalAmbience(
      new THREE.MeshStandardMaterial({
        color: '#E6E8ED',
        map: textures.oakPlankColor,
        normalMap: textures.graniteNormal,
        normalScale: new THREE.Vector2(0.16, 0.16),
        bumpMap: textures.oakPlankBump,
        bumpScale: 0.004,
        roughnessMap: textures.graniteRoughness,
        roughness: 0.56,
        metalness: 0.05,
        envMapIntensity: 0.68,
      }),
      { aoStrength: 0.46, giStrength: 0.24, isFloor: true }
    );

    // 2. Center Media Wall — Honed Charcoal Architectural Mineral Plaster
    const graphiteMediaWall = applyArchitecturalAmbience(
      new THREE.MeshStandardMaterial({
        color: '#F2F3F5',
        map: textures.charcoalMineralColor,
        normalMap: textures.stoneNormal,
        normalScale: new THREE.Vector2(0.14, 0.14),
        roughnessMap: textures.stoneRoughness,
        roughness: 0.82,
        metalness: 0.02,
        envMapIntensity: 0.44,
      }),
      { aoStrength: 0.40, giStrength: 0.18 }
    );

    // 3. Secondary East & Rear Envelope — Warm Kyoto Gallery Limestone Plaster (#DFDDD6)
    const frostGalleryPlaster = applyArchitecturalAmbience(
      new THREE.MeshStandardMaterial({
        color: '#F2F0EC',
        map: textures.warmPlasterColor,
        normalMap: textures.stoneNormal,
        normalScale: new THREE.Vector2(0.09, 0.09),
        roughnessMap: textures.stoneRoughness,
        roughness: 0.86,
        metalness: 0.0,
        envMapIntensity: 0.40,
      }),
      { aoStrength: 0.38, giStrength: 0.18 }
    );

    // 4. Smoked Architectural Gunmetal-Titanium Acoustic Louvers (subtle gallery contrast, zero zebra glare)
    const titaniumLouvers = applyArchitecturalAmbience(
      new THREE.MeshPhysicalMaterial({
        color: '#525763',
        normalMap: textures.brushedAlloyNormal,
        roughnessMap: textures.brushedAlloyRoughness,
        normalScale: new THREE.Vector2(0.11, 0.11),
        roughness: 0.38,
        metalness: 0.72,
        anisotropy: 0.55,
        envMapIntensity: 0.72,
      }),
      { aoStrength: 0.42, giStrength: 0.18 }
    );

    // 5. Honed Basalt Architectural Stone (#2B2E36)
    const softGraphiteStone = applyArchitecturalAmbience(
      new THREE.MeshStandardMaterial({
        color: '#F5F6F8',
        map: textures.pietraMarbleColor,
        normalMap: textures.stoneNormal,
        normalScale: new THREE.Vector2(0.16, 0.16),
        roughnessMap: textures.stoneRoughness,
        roughness: 0.62,
        metalness: 0.04,
        envMapIntensity: 0.54,
      }),
      { aoStrength: 0.40, giStrength: 0.16 }
    );

    // 5B. Honed Warm Limestone / Alabaster Coursed Pier & Cantilevered Plinth (#E5E2DB)
    const ceramicFrostStone = applyArchitecturalAmbience(
      new THREE.MeshStandardMaterial({
        color: '#EFECE6',
        map: textures.travertineColor,
        normalMap: textures.stoneNormal,
        normalScale: new THREE.Vector2(0.14, 0.14),
        roughnessMap: textures.stoneRoughness,
        roughness: 0.72,
        metalness: 0.0,
        envMapIntensity: 0.48,
      }),
      { aoStrength: 0.40, giStrength: 0.18 }
    );

    // 6. Kvadrat-Grade Architectural Charcoal Acoustic Felt Backing
    const acousticTextile = applyArchitecturalAmbience(
      new THREE.MeshStandardMaterial({
        map: textures.acousticTextileColor,
        normalMap: textures.fabricNormal,
        roughnessMap: textures.fabricRoughness,
        normalScale: new THREE.Vector2(0.38, 0.38),
        roughness: 0.94,
        metalness: 0.0,
        envMapIntensity: 0.28,
      }),
      { aoStrength: 0.42, giStrength: 0.14 }
    );

    // 7. Recessed Architectural Shadow Reveal Channel
    const shadowReveal = new THREE.MeshStandardMaterial({
      color: '#090A0E',
      roughness: 0.94,
      metalness: 0.04,
    });

    // 8. Brushed Gunmetal / Titanium Structural Mullions
    const brushedMullion = new THREE.MeshPhysicalMaterial({
      color: '#8D95A5',
      normalMap: textures.brushedAlloyNormal,
      roughnessMap: textures.brushedAlloyRoughness,
      normalScale: new THREE.Vector2(0.08, 0.08),
      roughness: 0.26,
      metalness: 0.90,
      envMapIntensity: 1.12,
    });

    // 8B. Satin Machined Titanium Architectural Datum Trim
    const titaniumTrim = new THREE.MeshPhysicalMaterial({
      color: '#D8DDE6',
      normalMap: textures.brushedAlloyNormal,
      roughnessMap: textures.brushedAlloyRoughness,
      normalScale: new THREE.Vector2(0.06, 0.06),
      roughness: 0.22,
      metalness: 0.94,
      envMapIntensity: 1.24,
    });

    // 9. Recessed Optical Anti-Reflective Gallery Light-Plane Study
    const integratedScreenGlass = new THREE.MeshPhysicalMaterial({
      map: textures.ambientGlassArt,
      roughness: 0.18,
      metalness: 0.04,
      clearcoat: 0.88,
      clearcoatRoughness: 0.05,
      envMapIntensity: 0.56,
    });

    // 10. Matte Warm-Alabaster Acoustic Ceiling Coffer
    const ceilingSoffit = applyArchitecturalAmbience(
      new THREE.MeshStandardMaterial({
        color: '#E5E3DD',
        normalMap: textures.stoneNormal,
        normalScale: new THREE.Vector2(0.04, 0.04),
        roughness: 0.88,
        metalness: 0.0,
        envMapIntensity: 0.42,
      }),
      { aoStrength: 0.36, giStrength: 0.18 }
    );

    const daylightBackdropMat = new THREE.MeshBasicMaterial({
      map: textures.daylightBackdrop,
      toneMapped: true,
    });

    const windowGlass = new THREE.MeshPhysicalMaterial({
      color: '#F3F4F6',
      transparent: true,
      opacity: 0.07,
      roughness: 0.05,
      metalness: 0.1,
      reflectivity: 0.9,
      envMapIntensity: 1.1,
    });

    return {
      structuralSubslab,
      slateGalleryFloor,
      graphiteMediaWall,
      frostGalleryPlaster,
      titaniumLouvers,
      softGraphiteStone,
      ceramicFrostStone,
      acousticTextile,
      shadowReveal,
      brushedMullion,
      titaniumTrim,
      integratedScreenGlass,
      ceilingSoffit,
      daylightBackdropMat,
      windowGlass,
    };
  }, [textures]);

  const draperyRig = useMemo(() => {
    const clone = draperyGltf.scene.clone(true);
    const createdMats: THREE.Material[] = [];
    clone.traverse((n) => {
      const mesh = n as THREE.Mesh;
      if (!mesh.isMesh) return;
      mesh.castShadow = true;
      mesh.receiveShadow = true;
      const mat = applyArchitecturalAmbience(
        new THREE.MeshPhysicalMaterial({
          color: '#E6E3DC',
          normalMap: textures.fabricNormal,
          roughnessMap: textures.fabricRoughness,
          normalScale: new THREE.Vector2(0.26, 0.26),
          roughness: 0.92,
          metalness: 0.0,
          sheen: 0.28,
          sheenRoughness: 0.8,
          transparent: true,
          opacity: 0.86,
          envMapIntensity: 0.40,
        }),
        { aoStrength: 0.32, giStrength: 0.24 }
      );
      createdMats.push(mat);
      mesh.material = mat;
    });
    return { scene: clone, createdMats };
  }, [draperyGltf.scene, textures.fabricNormal, textures.fabricRoughness]);

  useEffect(() => {
    return () => {
      Object.values(materials).forEach((m) => m.dispose());
      Object.values(beveledGeoms).forEach((g) => g.dispose());
      draperyRig.createdMats.forEach((m) => m.dispose());
    };
  }, [materials, beveledGeoms, draperyRig]);

  // Multi-Directional Monotonic Mass-Calibrated Architectural Assembly
  useFrame(() => {
    const p = liveTimeline.assemblyProgress;

    const tFloor = evalStageProgress(p, 0.00, 0.36, 'heavy');
    const tCenterBay = evalStageProgress(p, 0.04, 0.46, 'heavy');
    const tStonePier = evalStageProgress(p, 0.08, 0.52, 'heavy');
    const tWalnutWall = evalStageProgress(p, 0.12, 0.56, 'medium');
    const tCeiling = evalStageProgress(p, 0.16, 0.58, 'heavy');
    const tGlazing = evalStageProgress(p, 0.18, 0.60, 'medium');
    const tEast = evalStageProgress(p, 0.20, 0.62, 'heavy');
    const tDrapery = evalStageProgress(p, 0.24, 0.68, 'light');
    const tPracticalLights = evalStageProgress(p, 0.62, 1.00, 'medium');

    if (floorGroupRef.current) {
      const inv = 1 - tFloor;
      floorGroupRef.current.visible = tFloor > 0.001;
      floorGroupRef.current.position.y = inv * -0.42;
      floorGroupRef.current.position.z = inv * 1.65;
      floorGroupRef.current.scale.set(0.90 + 0.10 * tFloor, 1, 0.86 + 0.14 * tFloor);
    }

    if (centerBayRef.current) {
      const inv = 1 - tCenterBay;
      centerBayRef.current.visible = tCenterBay > 0.001;
      centerBayRef.current.position.z = inv * -1.60;
      centerBayRef.current.position.y = inv * 1.95;
    }

    if (stonePierRef.current) {
      const inv = 1 - tStonePier;
      stonePierRef.current.visible = tStonePier > 0.001;
      stonePierRef.current.position.x = inv * -3.95;
      stonePierRef.current.position.y = inv * 0.22;
      stonePierRef.current.position.z = inv * -0.45;
      stonePierRef.current.rotation.y = inv * 0.06;
    }

    if (walnutAcousticRef.current) {
      const inv = 1 - tWalnutWall;
      walnutAcousticRef.current.visible = tWalnutWall > 0.001;
      walnutAcousticRef.current.position.x = inv * 3.95;
      walnutAcousticRef.current.position.y = inv * -0.18;
      walnutAcousticRef.current.position.z = inv * -0.45;
      walnutAcousticRef.current.rotation.y = inv * -0.06;
    }

    if (westGlazingRef.current) {
      const inv = 1 - tGlazing;
      westGlazingRef.current.visible = tGlazing > 0.001;
      westGlazingRef.current.position.x = inv * -2.95;
      westGlazingRef.current.position.z = inv * 0.55;
    }

    if (draperyRef.current) {
      const inv = 1 - tDrapery;
      draperyRef.current.visible = tDrapery > 0.001;
      draperyRef.current.position.x = -3.56 - inv * 1.75;
      draperyRef.current.position.z = -1.85 - inv * 0.45;
      draperyRef.current.scale.set(1, 0.22 + 0.78 * tDrapery, 0.45 + 0.55 * tDrapery);
    }

    if (eastWallRef.current) {
      const inv = 1 - tEast;
      eastWallRef.current.visible = tEast > 0.001;
      eastWallRef.current.position.x = inv * 2.95;
      eastWallRef.current.position.y = inv * 0.24;
    }

    if (ceilingGroupRef.current) {
      const inv = 1 - tCeiling;
      ceilingGroupRef.current.visible = tCeiling > 0.001;
      ceilingGroupRef.current.position.y = inv * 2.10;
      ceilingGroupRef.current.position.z = inv * -0.55;
    }

    if (nicheLedMatRef.current) {
      nicheLedMatRef.current.emissiveIntensity = 0.06 + tPracticalLights * 1.15;
    }
    if (coveLedMatRef.current) {
      coveLedMatRef.current.emissiveIntensity = 0.06 + tPracticalLights * 1.15;
    }
    if (acousticSlotMatRef.current) {
      acousticSlotMatRef.current.emissiveIntensity = 0.06 + tPracticalLights * 1.10;
    }
    if (plinthWarmMatRef.current) {
      plinthWarmMatRef.current.emissiveIntensity = 0.06 + tPracticalLights * 0.95;
    }
  });

  return (
    <group name="listening-room-architecture">
      {/* 0. PERMANENT STRUCTURAL DATUM FRAME */}
      <group name="structural-shell-datum">
        <mesh
          rotation={[-Math.PI / 2, 0, 0]}
          position={[0, -0.006, 0.5]}
          receiveShadow
          material={materials.structuralSubslab}
        >
          <planeGeometry args={[8.8, 9.4]} />
        </mesh>

        <mesh position={[0, 1.62, -3.28]} receiveShadow material={materials.structuralSubslab}>
          <boxGeometry args={[8.0, 3.30, 0.06]} />
        </mesh>

        <mesh
          position={[-4.85, 1.68, -0.35]}
          rotation={[0, Math.PI / 2, 0]}
          material={materials.daylightBackdropMat}
        >
          <planeGeometry args={[7.6, 4.0]} />
        </mesh>

        {[
          [-3.82, -3.12],
          [-1.52, -3.12],
          [1.52, -3.12],
          [3.82, -3.12],
          [-3.82, -1.65],
          [-3.82, -0.35],
          [-3.82, 0.95],
          [-3.82, 2.15],
          [3.82, 2.15],
        ].map(([cx, cz], idx) => (
          <mesh key={idx} position={[cx, 1.62, cz]} material={materials.brushedMullion}>
            <boxGeometry args={[0.07, 3.26, 0.07]} />
          </mesh>
        ))}
        {[-2.4, -1.2, 0.0, 1.2, 2.4].map((jz) => (
          <mesh key={jz} position={[0, 3.22, jz]} material={materials.brushedMullion}>
            <boxGeometry args={[7.68, 0.06, 0.05]} />
          </mesh>
        ))}
        <mesh position={[0, 3.24, -3.12]} material={materials.brushedMullion}>
          <boxGeometry args={[7.72, 0.08, 0.08]} />
        </mesh>
        <mesh position={[-3.82, 3.24, 0.4]} material={materials.brushedMullion}>
          <boxGeometry args={[0.08, 0.08, 7.2]} />
        </mesh>
      </group>

      {/* 1. HONED ARCHITECTURAL BASALT FLOOR SLABS */}
      <group ref={floorGroupRef}>
        <mesh
          rotation={[-Math.PI / 2, 0, 0]}
          position={[0, 0, 0.4]}
          receiveShadow
          material={materials.slateGalleryFloor}
        >
          <planeGeometry args={[8.2, 8.4]} />
        </mesh>
      </group>

      {/* 2A. CENTER MEDIA BAY — Chamfered Mineral Surround + Brushed Titanium Recess */}
      <group ref={centerBayRef}>
        <mesh position={[0, 1.625, -3.22]} material={materials.shadowReveal}>
          <boxGeometry args={[3.12, 3.28, 0.06]} />
        </mesh>

        <mesh
          position={[0, 2.79, -3.08]}
          receiveShadow
          geometry={beveledGeoms.mediaTop}
          material={materials.graphiteMediaWall}
        />
        <mesh
          position={[0, 0.34, -3.08]}
          receiveShadow
          geometry={beveledGeoms.mediaBottom}
          material={materials.graphiteMediaWall}
        />
        <mesh position={[-1.42, 1.51, -3.08]} receiveShadow material={materials.graphiteMediaWall}>
          <boxGeometry args={[0.18, 1.64, 0.14]} />
        </mesh>
        <mesh position={[1.42, 1.51, -3.08]} receiveShadow material={materials.graphiteMediaWall}>
          <boxGeometry args={[0.18, 1.64, 0.14]} />
        </mesh>

        <mesh position={[0, 1.51, -3.16]} receiveShadow material={materials.softGraphiteStone}>
          <boxGeometry args={[2.66, 1.64, 0.03]} />
        </mesh>
        <mesh position={[0, 2.32, -3.085]} material={materials.titaniumTrim}>
          <boxGeometry args={[2.66, 0.022, 0.14]} />
        </mesh>
        <mesh position={[0, 0.70, -3.085]} material={materials.titaniumTrim}>
          <boxGeometry args={[2.66, 0.022, 0.14]} />
        </mesh>
        <mesh position={[-1.32, 1.51, -3.085]} material={materials.titaniumTrim}>
          <boxGeometry args={[0.022, 1.64, 0.14]} />
        </mesh>
        <mesh position={[1.32, 1.51, -3.085]} material={materials.titaniumTrim}>
          <boxGeometry args={[0.022, 1.64, 0.14]} />
        </mesh>

        {/* Restrained Warm-Alabaster Architectural Linear Cove */}
        <mesh position={[0, 2.305, -3.11]}>
          <boxGeometry args={[2.46, 0.010, 0.02]} />
          <meshStandardMaterial
            ref={nicheLedMatRef}
            color="#F5EFE6"
            emissive="#FFE4C2"
            emissiveIntensity={1.15}
            roughness={0.28}
          />
        </mesh>

        <mesh position={[0, 1.51, -3.128]} material={materials.brushedMullion}>
          <boxGeometry args={[2.36, 1.32, 0.026]} />
        </mesh>
        <mesh position={[0, 1.51, -3.112]} material={materials.integratedScreenGlass}>
          <planeGeometry args={[2.32, 1.28]} />
        </mesh>

        <mesh position={[0, 0.025, -3.005]} material={materials.brushedMullion}>
          <boxGeometry args={[7.8, 0.05, 0.02]} />
        </mesh>
      </group>

      {/* 2B. LEFT MONOLITH ZONE — Chamfered Limestone Courses & Cantilevered Plinth (exact top y = 0.52m) */}
      <group ref={stonePierRef}>
        <mesh position={[-2.68, 1.625, -3.15]} material={materials.shadowReveal}>
          <boxGeometry args={[2.30, 3.26, 0.04]} />
        </mesh>

        <mesh
          position={[-2.68, 0.54, -3.07]}
          receiveShadow
          castShadow
          geometry={beveledGeoms.pierCourseLow}
          material={materials.ceramicFrostStone}
        />
        <mesh
          position={[-2.68, 1.62, -3.07]}
          receiveShadow
          castShadow
          geometry={beveledGeoms.pierCourseHigh}
          material={materials.ceramicFrostStone}
        />
        <mesh
          position={[-2.68, 2.71, -3.07]}
          receiveShadow
          castShadow
          geometry={beveledGeoms.pierCourseHigh}
          material={materials.ceramicFrostStone}
        />

        <mesh position={[-1.535, 1.625, -3.05]} material={materials.titaniumTrim}>
          <boxGeometry args={[0.014, 3.25, 0.13]} />
        </mesh>

        {/* Chamfered Cantilevered Limestone Plinth over Honed Basalt Base (exact top y = 0.52m) */}
        <mesh
          position={[-2.32, 0.20, -2.20]}
          castShadow
          receiveShadow
          geometry={beveledGeoms.plinthBase}
          material={materials.softGraphiteStone}
        />
        <mesh position={[-2.32, 0.412, -1.78]}>
          <boxGeometry args={[1.22, 0.010, 0.02]} />
          <meshStandardMaterial
            ref={plinthWarmMatRef}
            color="#F5EFE6"
            emissive="#FFE3BE"
            emissiveIntensity={0.95}
            roughness={0.28}
          />
        </mesh>
        <mesh
          position={[-2.32, 0.47, -2.12]}
          castShadow
          receiveShadow
          geometry={beveledGeoms.plinthSlab}
          material={materials.ceramicFrostStone}
        />
      </group>

      {/* 2C. RIGHT ACOUSTIC FEATURE WALL — Brushed Titanium Louvers & Honed Limestone */}
      <group ref={walnutAcousticRef}>
        <mesh position={[2.68, 1.625, -3.16]} material={materials.shadowReveal}>
          <boxGeometry args={[2.30, 3.26, 0.04]} />
        </mesh>

        <mesh position={[1.82, 2.22, -3.065]} receiveShadow castShadow material={materials.ceramicFrostStone}>
          <boxGeometry args={[0.56, 2.04, 0.13]} />
        </mesh>
        <mesh position={[1.82, 0.59, -3.065]} receiveShadow castShadow material={materials.softGraphiteStone}>
          <boxGeometry args={[0.56, 1.18, 0.13]} />
        </mesh>

        <mesh position={[3.52, 2.22, -3.065]} receiveShadow castShadow material={materials.ceramicFrostStone}>
          <boxGeometry args={[0.60, 2.04, 0.13]} />
        </mesh>
        <mesh position={[3.52, 0.59, -3.065]} receiveShadow castShadow material={materials.softGraphiteStone}>
          <boxGeometry args={[0.60, 1.18, 0.13]} />
        </mesh>

        <mesh position={[2.66, 1.625, -3.115]} receiveShadow material={materials.acousticTextile}>
          <boxGeometry args={[1.08, 3.18, 0.05]} />
        </mesh>
        <mesh position={[2.66, 3.16, -3.065]} material={materials.titaniumTrim}>
          <boxGeometry args={[1.08, 0.16, 0.13]} />
        </mesh>
        <mesh position={[2.66, 0.12, -3.065]} material={materials.softGraphiteStone}>
          <boxGeometry args={[1.08, 0.24, 0.13]} />
        </mesh>

        {[2.20, 2.35, 2.50, 2.65, 2.80, 2.95, 3.10].map((fx) => (
          <mesh
            key={fx}
            position={[fx, 1.64, -3.060]}
            castShadow
            receiveShadow
            material={materials.titaniumLouvers}
          >
            <boxGeometry args={[0.028, 2.86, 0.085]} />
          </mesh>
        ))}

        {/* Restrained Warm-Daylight Architectural Grazing Slot Washing Titanium Acoustic Louvers */}
        <mesh position={[2.115, 1.64, -3.078]}>
          <boxGeometry args={[0.012, 2.84, 0.02]} />
          <meshStandardMaterial
            ref={acousticSlotMatRef}
            color="#F5F3EE"
            emissive="#E8EDF7"
            emissiveIntensity={1.10}
            roughness={0.28}
          />
        </mesh>
      </group>

      {/* 3. WEST ARCHITECTURAL GLAZING & SHEER LINEN DRAPERY */}
      <group ref={westGlazingRef}>
        <mesh
          position={[-4.35, -0.01, -0.35]}
          rotation={[-Math.PI / 2, 0, 0]}
          material={materials.softGraphiteStone}
        >
          <planeGeometry args={[1.2, 6.8]} />
        </mesh>

        <mesh position={[-3.85, 1.625, -2.78]} receiveShadow material={materials.graphiteMediaWall}>
          <boxGeometry args={[0.18, 3.3, 0.88]} />
        </mesh>
        <mesh position={[-3.85, 1.625, 2.95]} receiveShadow material={materials.frostGalleryPlaster}>
          <boxGeometry args={[0.18, 3.3, 2.6]} />
        </mesh>
        <mesh position={[-3.82, 0.07, -0.35]} receiveShadow material={materials.ceramicFrostStone}>
          <boxGeometry args={[0.24, 0.14, 4.05]} />
        </mesh>
        <mesh position={[-3.82, 3.12, -0.35]} receiveShadow material={materials.graphiteMediaWall}>
          <boxGeometry args={[0.24, 0.26, 4.05]} />
        </mesh>

        {[-2.34, -1.34, -0.35, 0.65, 1.64].map((mz) => (
          <mesh
            key={mz}
            position={[-3.80, 1.56, mz]}
            castShadow
            material={materials.brushedMullion}
          >
            <boxGeometry args={[0.055, 2.86, 0.042]} />
          </mesh>
        ))}
        <mesh position={[-3.80, 2.38, -0.35]} castShadow material={materials.brushedMullion}>
          <boxGeometry args={[0.05, 0.038, 4.02]} />
        </mesh>

        <mesh
          position={[-3.81, 1.56, -0.35]}
          rotation={[0, Math.PI / 2, 0]}
          material={materials.windowGlass}
        >
          <planeGeometry args={[3.98, 2.84]} />
        </mesh>
      </group>

      <group ref={draperyRef} position={[-3.56, 0, -1.85]}>
        <primitive object={draperyRig.scene} />
      </group>

      {/* 4. EAST ARCHITECTURAL LIMESTONE WALL & TITANIUM-BASALT RELIEF */}
      <group ref={eastWallRef}>
        <mesh position={[3.85, 1.625, 0.45]} receiveShadow material={materials.frostGalleryPlaster}>
          <boxGeometry args={[0.16, 3.3, 7.6]} />
        </mesh>

        <group position={[3.75, 1.58, -0.35]}>
          <mesh material={materials.brushedMullion}>
            <boxGeometry args={[0.04, 1.74, 1.28]} />
          </mesh>
          <mesh position={[-0.016, 0, 0]} material={materials.softGraphiteStone}>
            <boxGeometry args={[0.025, 1.66, 1.20]} />
          </mesh>
          <mesh position={[-0.028, 0.12, -0.14]} material={materials.ceramicFrostStone}>
            <boxGeometry args={[0.02, 0.88, 0.54]} />
          </mesh>
        </group>

        <mesh position={[0, 1.625, 4.75]} material={materials.frostGalleryPlaster}>
          <boxGeometry args={[8.0, 3.3, 0.16]} />
        </mesh>
      </group>

      {/* 5. CHAMFERED ACOUSTIC CEILING COFFER & RECESSED ARCHITECTURAL DOWNLIGHTS */}
      <group ref={ceilingGroupRef}>
        <mesh position={[0, 3.24, 0.4]} material={materials.graphiteMediaWall}>
          <boxGeometry args={[8.2, 0.12, 8.2]} />
        </mesh>

        <mesh
          position={[0, 2.98, -0.45]}
          receiveShadow
          geometry={beveledGeoms.soffitDrop}
          material={materials.ceilingSoffit}
        />
        <mesh position={[0, 2.932, -3.02]} material={materials.titaniumTrim}>
          <boxGeometry args={[6.96, 0.012, 0.04]} />
        </mesh>

        <mesh position={[0, 3.035, -3.00]}>
          <boxGeometry args={[6.85, 0.018, 0.035]} />
          <meshStandardMaterial
            ref={coveLedMatRef}
            color="#F7F3EC"
            emissive="#FFF0D8"
            emissiveIntensity={1.15}
            roughness={0.28}
          />
        </mesh>

        {[
          [-2.25, -1.85],
          [0.0, -1.95],
          [1.95, -1.85],
          [-0.2, 0.15],
        ].map(([dx, dz], idx) => (
          <group key={idx} position={[dx, 2.933, dz]}>
            <mesh rotation={[Math.PI / 2, 0, 0]} material={materials.brushedMullion}>
              <ringGeometry args={[0.036, 0.054, 28]} />
            </mesh>
            <mesh rotation={[Math.PI / 2, 0, 0]} position={[0, 0.002, 0]}>
              <circleGeometry args={[0.036, 28]} />
              <meshStandardMaterial
                color="#FFF8EE"
                emissive="#FFEAD0"
                emissiveIntensity={1.4}
                roughness={0.26}
              />
            </mesh>
            {/* Zero-FBO soft additive optical halation sprite */}
            <sprite position={[0, -0.02, 0]} scale={[0.38, 0.38, 1]}>
              <spriteMaterial
                map={halationTex}
                color="#FFEAD0"
                transparent
                opacity={0.26}
                depthWrite={false}
                blending={THREE.AdditiveBlending}
              />
            </sprite>
          </group>
        ))}
      </group>
    </group>
  );
}

useGLTF.preload('/models/room/residential_drapery.glb');
