import { useEffect, useMemo, useRef } from 'react';
import * as THREE from 'three';
import { useFrame } from '@react-three/fiber';
import { useGLTF } from '@react-three/drei';
import { RoomTextureSet } from '../../rendering/roomTextures';
import { QualitySettings } from '../../rendering/quality';
import { applyArchitecturalAmbience } from '../../rendering/architecturalShader';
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

  const materials = useMemo(() => {
    // 0. Deep Space Structural Datum Sub-Slab (#141D2E)
    const structuralSubslab = applyArchitecturalAmbience(
      new THREE.MeshStandardMaterial({
        color: '#141D2E',
        normalMap: textures.stoneNormal,
        normalScale: new THREE.Vector2(0.10, 0.10),
        roughness: 0.80,
        metalness: 0.08,
        envMapIntensity: 0.36,
      }),
      { aoStrength: 0.42, giStrength: 0.18, cacheKey: 'future_subslab' }
    );

    // 1. Honed Soft-Graphite Architectural Stone Floor Slabs (#2A3448)
    const slateGalleryFloor = applyArchitecturalAmbience(
      new THREE.MeshStandardMaterial({
        color: '#8C97AC',
        map: textures.oakPlankColor,
        bumpMap: textures.oakPlankBump,
        bumpScale: 0.006,
        roughnessMap: textures.oakPlankRoughness,
        roughness: 0.50,
        metalness: 0.08,
        envMapIntensity: 0.48,
      }),
      { aoStrength: 0.42, giStrength: 0.22, cacheKey: 'future_slate_floor' }
    );

    // 2. Center Media Wall — Soft Graphite Architectural Matte Composite (#252F42)
    const graphiteMediaWall = applyArchitecturalAmbience(
      new THREE.MeshStandardMaterial({
        color: '#2B364B',
        map: textures.charcoalMineralColor,
        normalMap: textures.stoneNormal,
        normalScale: new THREE.Vector2(0.10, 0.10),
        roughness: 0.68,
        metalness: 0.10,
        envMapIntensity: 0.56,
      }),
      { aoStrength: 0.40, giStrength: 0.18, cacheKey: 'future_graphite_media' }
    );

    // 3. Secondary East & Rear Envelope — Bright Architectural Frost Plaster (#DCE3F0)
    const frostGalleryPlaster = applyArchitecturalAmbience(
      new THREE.MeshStandardMaterial({
        color: '#DFE5F2',
        map: textures.warmPlasterColor,
        normalMap: textures.stoneNormal,
        normalScale: new THREE.Vector2(0.08, 0.08),
        roughness: 0.72,
        metalness: 0.02,
        envMapIntensity: 0.58,
      }),
      { aoStrength: 0.36, giStrength: 0.22, cacheKey: 'future_frost_plaster' }
    );

    // 4. Precision Brushed Titanium & Satin Anodized Acoustic Louvers (#C4CEDF)
    const titaniumLouvers = applyArchitecturalAmbience(
      new THREE.MeshStandardMaterial({
        color: '#C2CDDF',
        normalMap: textures.brushedAlloyNormal,
        roughnessMap: textures.brushedAlloyRoughness,
        normalScale: new THREE.Vector2(0.09, 0.09),
        roughness: 0.30,
        metalness: 0.76,
        envMapIntensity: 1.05,
      }),
      { aoStrength: 0.36, giStrength: 0.18, cacheKey: 'future_titanium_louvers' }
    );

    // 5. Honed Soft-Graphite Architectural Base Stone (#222B3D)
    const softGraphiteStone = applyArchitecturalAmbience(
      new THREE.MeshStandardMaterial({
        color: '#263044',
        map: textures.pietraMarbleColor,
        normalMap: textures.stoneNormal,
        normalScale: new THREE.Vector2(0.12, 0.12),
        roughness: 0.48,
        metalness: 0.12,
        envMapIntensity: 0.66,
      }),
      { aoStrength: 0.40, giStrength: 0.16, cacheKey: 'future_graphite_stone' }
    );

    // 5B. Honed Ceramic Frost Coursed Wall & Cantilevered Plinth (#E9EDF5)
    const ceramicFrostStone = applyArchitecturalAmbience(
      new THREE.MeshStandardMaterial({
        color: '#E9EDF5',
        map: textures.travertineColor,
        normalMap: textures.stoneNormal,
        normalScale: new THREE.Vector2(0.10, 0.10),
        roughness: 0.52,
        metalness: 0.04,
        envMapIntensity: 0.68,
      }),
      { aoStrength: 0.36, giStrength: 0.22, cacheKey: 'future_ceramic_frost' }
    );

    // 6. Kvadrat Soft-Graphite Acoustic Felt Backing (#1B2436)
    const acousticTextile = applyArchitecturalAmbience(
      new THREE.MeshStandardMaterial({
        map: textures.acousticTextileColor,
        normalMap: textures.fabricNormal,
        normalScale: new THREE.Vector2(0.36, 0.36),
        roughness: 0.90,
        metalness: 0.02,
        envMapIntensity: 0.32,
      }),
      { aoStrength: 0.40, giStrength: 0.14, cacheKey: 'future_acoustic_felt' }
    );

    // 7. Deep Space Architectural Shadow Reveal Channel
    const shadowReveal = new THREE.MeshStandardMaterial({
      color: '#0D1320',
      roughness: 0.92,
      metalness: 0.08,
    });

    // 8. Brushed Muted-Silver Structural Mullions & Columns (#9AA6BC)
    const brushedMullion = new THREE.MeshStandardMaterial({
      color: '#9BA7BD',
      normalMap: textures.brushedAlloyNormal,
      roughnessMap: textures.brushedAlloyRoughness,
      normalScale: new THREE.Vector2(0.08, 0.08),
      roughness: 0.28,
      metalness: 0.86,
      envMapIntensity: 1.04,
    });

    // 8B. Satin Anodized Electric-Blue / Titanium Architectural Accent Trim
    const titaniumTrim = new THREE.MeshStandardMaterial({
      color: '#DCE3F0',
      normalMap: textures.brushedAlloyNormal,
      roughnessMap: textures.brushedAlloyRoughness,
      normalScale: new THREE.Vector2(0.06, 0.06),
      roughness: 0.24,
      metalness: 0.90,
      envMapIntensity: 1.15,
    });

    // 9. Recessed Dichroic Architectural Light-Plane Study
    const integratedScreenGlass = new THREE.MeshStandardMaterial({
      map: textures.ambientGlassArt,
      roughness: 0.42,
      metalness: 0.08,
      envMapIntensity: 0.32,
    });

    // 10. Bright Architectural Frost Acoustic Ceiling Coffer (#DCE3F0)
    const ceilingSoffit = applyArchitecturalAmbience(
      new THREE.MeshStandardMaterial({
        color: '#D8E0EE',
        roughness: 0.78,
        metalness: 0.02,
        envMapIntensity: 0.52,
      }),
      { aoStrength: 0.34, giStrength: 0.18, cacheKey: 'future_ceiling' }
    );

    const daylightBackdropMat = new THREE.MeshBasicMaterial({
      map: textures.daylightBackdrop,
      toneMapped: true,
    });

    const windowGlass = new THREE.MeshStandardMaterial({
      color: '#E9EDF5',
      transparent: true,
      opacity: 0.06,
      roughness: 0.06,
      metalness: 0.24,
      envMapIntensity: 0.95,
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

  const draperyScene = useMemo(() => {
    const clone = draperyGltf.scene.clone(true);
    clone.traverse((n) => {
      const mesh = n as THREE.Mesh;
      if (!mesh.isMesh) return;
      mesh.castShadow = true;
      mesh.receiveShadow = true;
      mesh.material = applyArchitecturalAmbience(
        new THREE.MeshStandardMaterial({
          color: '#DCE3F0',
          normalMap: textures.fabricNormal,
          normalScale: new THREE.Vector2(0.28, 0.28),
          roughness: 0.88,
          metalness: 0.0,
          transparent: true,
          opacity: 0.88,
          envMapIntensity: 0.46,
        }),
        { aoStrength: 0.32, giStrength: 0.24, cacheKey: 'future_frost_drapery' }
      );
    });
    return clone;
  }, [draperyGltf.scene, textures.fabricNormal]);

  useEffect(() => {
    return () => {
      Object.values(materials).forEach((m) => m.dispose());
    };
  }, [materials]);

  // Multi-Directional Hydraulic Architectural Assembly (visibly distinct vectors & rotations)
  useFrame(() => {
    const p = liveTimeline.smoothedAssemblyProgress;

    const tFloor = evalStageProgress(p, 0.00, 0.36);
    const tCenterBay = evalStageProgress(p, 0.04, 0.46);
    const tStonePier = evalStageProgress(p, 0.08, 0.52);
    const tWalnutWall = evalStageProgress(p, 0.12, 0.56);
    const tCeiling = evalStageProgress(p, 0.16, 0.58);
    const tGlazing = evalStageProgress(p, 0.18, 0.60);
    const tEast = evalStageProgress(p, 0.20, 0.62);
    const tDrapery = evalStageProgress(p, 0.24, 0.68);
    const tPracticalLights = evalStageProgress(p, 0.62, 1.00);

    // 1. Floor slabs rise & expand forward from datum
    if (floorGroupRef.current) {
      const inv = 1 - tFloor;
      floorGroupRef.current.visible = tFloor > 0.001;
      floorGroupRef.current.position.y = inv * -0.42;
      floorGroupRef.current.position.z = inv * 1.65;
      floorGroupRef.current.scale.set(0.90 + 0.10 * tFloor, 1, 0.86 + 0.14 * tFloor);
    }

    // 2. Center media bay descends from above & locks forward
    if (centerBayRef.current) {
      const inv = 1 - tCenterBay;
      centerBayRef.current.visible = tCenterBay > 0.001;
      centerBayRef.current.position.z = inv * -1.60;
      centerBayRef.current.position.y = inv * 1.95;
    }

    // 3. Left Ceramic-Frost monolith pier glides horizontally from left with slight yaw settle
    if (stonePierRef.current) {
      const inv = 1 - tStonePier;
      stonePierRef.current.visible = tStonePier > 0.001;
      stonePierRef.current.position.x = inv * -3.95;
      stonePierRef.current.position.y = inv * 0.22;
      stonePierRef.current.position.z = inv * -0.45;
      stonePierRef.current.rotation.y = inv * 0.06;
    }

    // 4. Right Brushed-Titanium acoustic louver wall glides from right with opposite yaw settle
    if (walnutAcousticRef.current) {
      const inv = 1 - tWalnutWall;
      walnutAcousticRef.current.visible = tWalnutWall > 0.001;
      walnutAcousticRef.current.position.x = inv * 3.95;
      walnutAcousticRef.current.position.y = inv * -0.18;
      walnutAcousticRef.current.position.z = inv * -0.45;
      walnutAcousticRef.current.rotation.y = inv * -0.06;
    }

    // 5. West architectural glazing slides in from west perimeter
    if (westGlazingRef.current) {
      const inv = 1 - tGlazing;
      westGlazingRef.current.visible = tGlazing > 0.001;
      westGlazingRef.current.position.x = inv * -2.95;
      westGlazingRef.current.position.z = inv * 0.55;
    }

    // 6. Sheer Frost architectural textile unfolds vertically along glazing
    if (draperyRef.current) {
      const inv = 1 - tDrapery;
      draperyRef.current.visible = tDrapery > 0.001;
      draperyRef.current.position.x = -3.56 - inv * 1.75;
      draperyRef.current.position.z = -1.85 - inv * 0.45;
      draperyRef.current.scale.set(1, 0.22 + 0.78 * tDrapery, 0.45 + 0.55 * tDrapery);
    }

    // 7. East Frost gallery wall glides in from east
    if (eastWallRef.current) {
      const inv = 1 - tEast;
      eastWallRef.current.visible = tEast > 0.001;
      eastWallRef.current.position.x = inv * 2.95;
      eastWallRef.current.position.y = inv * 0.24;
    }

    // 8. Dropped Frost acoustic ceiling coffer lowers cleanly from overhead
    if (ceilingGroupRef.current) {
      const inv = 1 - tCeiling;
      ceilingGroupRef.current.visible = tCeiling > 0.001;
      ceilingGroupRef.current.position.y = inv * 2.10;
      ceilingGroupRef.current.position.z = inv * -0.55;
    }

    if (nicheLedMatRef.current) {
      nicheLedMatRef.current.emissiveIntensity = 0.06 + tPracticalLights * 1.45;
    }
    if (coveLedMatRef.current) {
      coveLedMatRef.current.emissiveIntensity = 0.06 + tPracticalLights * 1.30;
    }
    if (acousticSlotMatRef.current) {
      acousticSlotMatRef.current.emissiveIntensity = 0.06 + tPracticalLights * 1.35;
    }
    if (plinthWarmMatRef.current) {
      plinthWarmMatRef.current.emissiveIntensity = 0.06 + tPracticalLights * 1.25;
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

      {/* 1. HONED SOFT-GRAPHITE ARCHITECTURAL STONE FLOOR */}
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

      {/* 2A. CENTER MEDIA BAY — Soft Graphite Surround + Brushed Titanium Recess */}
      <group ref={centerBayRef}>
        <mesh position={[0, 1.625, -3.22]} material={materials.shadowReveal}>
          <boxGeometry args={[3.12, 3.28, 0.06]} />
        </mesh>

        <mesh position={[0, 2.79, -3.08]} receiveShadow material={materials.graphiteMediaWall}>
          <boxGeometry args={[3.02, 0.90, 0.14]} />
        </mesh>
        <mesh position={[0, 0.34, -3.08]} receiveShadow material={materials.graphiteMediaWall}>
          <boxGeometry args={[3.02, 0.68, 0.14]} />
        </mesh>
        <mesh position={[-1.42, 1.51, -3.08]} receiveShadow material={materials.graphiteMediaWall}>
          <boxGeometry args={[0.18, 1.64, 0.14]} />
        </mesh>
        <mesh position={[1.42, 1.51, -3.08]} receiveShadow material={materials.graphiteMediaWall}>
          <boxGeometry args={[0.18, 1.64, 0.14]} />
        </mesh>

        {/* Deep-Space Anodized & Brushed-Titanium Recessed Frame */}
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

        {/* Controlled Cool-Frost / Ion-Cyan Linear Architectural Niche Cove */}
        <mesh position={[0, 2.305, -3.11]}>
          <boxGeometry args={[2.46, 0.010, 0.02]} />
          <meshStandardMaterial
            ref={nicheLedMatRef}
            color="#E9EDF5"
            emissive="#26C6DA"
            emissiveIntensity={1.45}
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

      {/* 2B. LEFT MONOLITH ZONE — Coursed Ceramic Frost Wall & Cantilevered Frost Plinth (y = 0.52m) */}
      <group ref={stonePierRef}>
        <mesh position={[-2.68, 1.625, -3.15]} material={materials.shadowReveal}>
          <boxGeometry args={[2.30, 3.26, 0.04]} />
        </mesh>

        {[
          [0.54, 1.06],
          [1.62, 1.08],
          [2.71, 1.08],
        ].map(([cy, ch], i) => (
          <mesh
            key={i}
            position={[-2.68, cy, -3.07]}
            receiveShadow
            castShadow
            material={materials.ceramicFrostStone}
          >
            <boxGeometry args={[2.26, ch, 0.12]} />
          </mesh>
        ))}

        {/* Vertical Brushed Titanium Architectural Reveal */}
        <mesh position={[-1.535, 1.625, -3.05]} material={materials.titaniumTrim}>
          <boxGeometry args={[0.014, 3.25, 0.13]} />
        </mesh>

        {/* Cantilevered Ceramic Frost Plinth over Soft-Graphite Base (exact top y = 0.52m) */}
        <mesh
          position={[-2.32, 0.20, -2.20]}
          castShadow
          receiveShadow
          material={materials.softGraphiteStone}
        >
          <boxGeometry args={[1.02, 0.40, 0.64]} />
        </mesh>
        <mesh position={[-2.32, 0.412, -1.78]}>
          <boxGeometry args={[1.22, 0.012, 0.02]} />
          <meshStandardMaterial
            ref={plinthWarmMatRef}
            color="#E9EDF5"
            emissive="#4263FF"
            emissiveIntensity={1.25}
            roughness={0.28}
          />
        </mesh>
        <mesh
          position={[-2.32, 0.47, -2.12]}
          castShadow
          receiveShadow
          material={materials.ceramicFrostStone}
        >
          <boxGeometry args={[1.48, 0.10, 0.88]} />
        </mesh>
      </group>

      {/* 2C. RIGHT ACOUSTIC FEATURE WALL — Brushed Titanium Louvers & Ceramic Frost Panels */}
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

        {/* Crisp Frost / Ion-Cyan Grazing Slot Washing the Titanium Acoustic Louvers */}
        <mesh position={[2.115, 1.64, -3.078]}>
          <boxGeometry args={[0.012, 2.84, 0.02]} />
          <meshStandardMaterial
            ref={acousticSlotMatRef}
            color="#E9EDF5"
            emissive="#26C6DA"
            emissiveIntensity={1.35}
            roughness={0.28}
          />
        </mesh>
      </group>

      {/* 3. WEST ARCHITECTURAL GLAZING & SHEER FROST TEXTILE */}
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
        <primitive object={draperyScene} />
      </group>

      {/* 4. EAST ARCHITECTURAL FROST WALL & TITANIUM-GRAPHITE RELIEF */}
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

      {/* 5. ARCHITECTURAL FROST CEILING COFFER & LINEAR STUDIO COVE */}
      <group ref={ceilingGroupRef}>
        <mesh position={[0, 3.24, 0.4]} material={materials.graphiteMediaWall}>
          <boxGeometry args={[8.2, 0.12, 8.2]} />
        </mesh>

        <mesh position={[0, 2.98, -0.45]} receiveShadow material={materials.ceilingSoffit}>
          <boxGeometry args={[6.95, 0.09, 5.9]} />
        </mesh>
        <mesh position={[0, 2.932, -3.02]} material={materials.titaniumTrim}>
          <boxGeometry args={[6.96, 0.012, 0.04]} />
        </mesh>

        <mesh position={[0, 3.035, -3.00]}>
          <boxGeometry args={[6.85, 0.018, 0.035]} />
          <meshStandardMaterial
            ref={coveLedMatRef}
            color="#EEF3FC"
            emissive="#DCE7FA"
            emissiveIntensity={1.30}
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
              <ringGeometry args={[0.038, 0.052, 24]} />
            </mesh>
            <mesh rotation={[Math.PI / 2, 0, 0]} position={[0, 0.002, 0]}>
              <circleGeometry args={[0.038, 24]} />
              <meshStandardMaterial
                color="#F4F7FC"
                emissive="#E9EDF5"
                emissiveIntensity={1.65}
                roughness={0.26}
              />
            </mesh>
          </group>
        ))}
      </group>
    </group>
  );
}

useGLTF.preload('/models/room/residential_drapery.glb');
