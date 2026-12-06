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
    // 0. Structural Raw Cast Basalt-Concrete Datum Sub-Slab
    const structuralSubslab = applyArchitecturalAmbience(
      new THREE.MeshStandardMaterial({
        color: '#1A1918',
        normalMap: textures.stoneNormal,
        normalScale: new THREE.Vector2(0.16, 0.16),
        roughness: 0.86,
        metalness: 0.04,
        envMapIntensity: 0.28,
      }),
      { aoStrength: 0.48, giStrength: 0.20, cacheKey: 'sanctuary_subslab' }
    );

    // 1. Wide-Plank Dinesen Smoked Oak Timber Flooring
    const darkOakFloor = applyArchitecturalAmbience(
      new THREE.MeshStandardMaterial({
        color: '#9E856E',
        map: textures.oakPlankColor,
        bumpMap: textures.oakPlankBump,
        bumpScale: 0.011,
        roughnessMap: textures.oakPlankRoughness,
        roughness: 0.62,
        metalness: 0.02,
        envMapIntensity: 0.20,
      }),
      { aoStrength: 0.50, giStrength: 0.20, cacheKey: 'sanctuary_smoked_oak' }
    );

    // 2. Center Media Wall — Hand-Troweled Warm Anthracite Tadelakt Plaster
    const charcoalMineral = applyArchitecturalAmbience(
      new THREE.MeshStandardMaterial({
        map: textures.charcoalMineralColor,
        normalMap: textures.stoneNormal,
        normalScale: new THREE.Vector2(0.16, 0.16),
        roughness: 0.84,
        metalness: 0.02,
        envMapIntensity: 0.42,
      }),
      { aoStrength: 0.46, giStrength: 0.16, cacheKey: 'sanctuary_anthracite_plaster' }
    );

    // 3. Secondary East & Rear Envelope — Warm Chalk / Pale Limestone Limewash Plaster
    const warmTexturedPlaster = applyArchitecturalAmbience(
      new THREE.MeshStandardMaterial({
        color: '#8E867B',
        map: textures.warmPlasterColor,
        normalMap: textures.stoneNormal,
        normalScale: new THREE.Vector2(0.18, 0.18),
        roughness: 0.86,
        metalness: 0.01,
        envMapIntensity: 0.38,
      }),
      { aoStrength: 0.46, giStrength: 0.18, cacheKey: 'sanctuary_limestone_plaster' }
    );

    // 4. Oiled Smoked Walnut Architectural Joinery & Vertical Acoustic Slats
    const smokedWalnut = applyArchitecturalAmbience(
      new THREE.MeshStandardMaterial({
        color: '#7D573E',
        map: textures.walnutColor,
        normalMap: textures.walnutNormal,
        normalScale: new THREE.Vector2(0.28, 0.28),
        roughnessMap: textures.walnutRoughness,
        roughness: 0.46,
        metalness: 0.03,
        envMapIntensity: 0.68,
      }),
      { aoStrength: 0.44, giStrength: 0.15, cacheKey: 'sanctuary_oiled_walnut' }
    );

    // 5. Honed Dark Basalt Shadow Base & Hearth Support
    const pietraStone = applyArchitecturalAmbience(
      new THREE.MeshStandardMaterial({
        map: textures.pietraMarbleColor,
        normalMap: textures.stoneNormal,
        normalScale: new THREE.Vector2(0.22, 0.22),
        roughness: 0.56,
        metalness: 0.05,
        envMapIntensity: 0.58,
      }),
      { aoStrength: 0.46, giStrength: 0.15, cacheKey: 'sanctuary_dark_basalt' }
    );

    // 5B. Honed Warm Limestone / Roman Travertine Coursed Wall & Hearth Slab (#D2CABE)
    const honedLimestone = applyArchitecturalAmbience(
      new THREE.MeshStandardMaterial({
        color: '#D2CABE',
        map: textures.travertineColor,
        normalMap: textures.stoneNormal,
        normalScale: new THREE.Vector2(0.20, 0.20),
        roughness: 0.68,
        metalness: 0.02,
        envMapIntensity: 0.44,
      }),
      { aoStrength: 0.44, giStrength: 0.16, cacheKey: 'sanctuary_honed_limestone' }
    );

    // 6. Kvadrat Charcoal-Taupe Acoustic Felt Backing
    const acousticTextile = applyArchitecturalAmbience(
      new THREE.MeshStandardMaterial({
        map: textures.acousticTextileColor,
        normalMap: textures.fabricNormal,
        normalScale: new THREE.Vector2(0.44, 0.44),
        roughness: 0.94,
        metalness: 0.0,
        envMapIntensity: 0.26,
      }),
      { aoStrength: 0.44, giStrength: 0.12, cacheKey: 'sanctuary_acoustic_felt' }
    );

    // 7. Deep Architectural Shadow Reveal Channel
    const shadowReveal = new THREE.MeshStandardMaterial({
      color: '#0E0D0C',
      roughness: 0.94,
      metalness: 0.04,
    });

    // 8. Brushed Pewter-Titanium Structural Mullions & Columns
    const brushedGunmetal = new THREE.MeshStandardMaterial({
      color: '#524E49',
      normalMap: textures.brushedAlloyNormal,
      roughnessMap: textures.brushedAlloyRoughness,
      normalScale: new THREE.Vector2(0.08, 0.08),
      roughness: 0.32,
      metalness: 0.86,
      envMapIntensity: 0.88,
    });

    // 8B. Brushed Champagne-Bronze Architectural Reveal Trim
    const warmSatinBronze = new THREE.MeshStandardMaterial({
      color: '#A8947A',
      normalMap: textures.brushedAlloyNormal,
      roughnessMap: textures.brushedAlloyRoughness,
      normalScale: new THREE.Vector2(0.07, 0.07),
      roughness: 0.30,
      metalness: 0.86,
      envMapIntensity: 0.90,
    });

    // 9. Flush Museum-Matte Dusk Horizon Architectural Glass
    const integratedScreenGlass = new THREE.MeshStandardMaterial({
      map: textures.ambientGlassArt,
      roughness: 0.68,
      metalness: 0.03,
      envMapIntensity: 0.18,
    });

    // 10. Warm Chalk-Umber Ceiling Coffer Plaster
    const ceilingSoffit = applyArchitecturalAmbience(
      new THREE.MeshStandardMaterial({
        color: '#34302C',
        roughness: 0.88,
        metalness: 0.01,
        envMapIntensity: 0.32,
      }),
      { aoStrength: 0.42, giStrength: 0.14, cacheKey: 'sanctuary_ceiling' }
    );

    const daylightBackdropMat = new THREE.MeshBasicMaterial({
      map: textures.daylightBackdrop,
      toneMapped: true,
    });

    const windowGlass = new THREE.MeshStandardMaterial({
      color: '#DFDAD0',
      transparent: true,
      opacity: 0.07,
      roughness: 0.08,
      metalness: 0.28,
      envMapIntensity: 0.85,
    });

    return {
      structuralSubslab,
      darkOakFloor,
      charcoalMineral,
      warmTexturedPlaster,
      smokedWalnut,
      pietraStone,
      honedLimestone,
      acousticTextile,
      shadowReveal,
      brushedGunmetal,
      warmSatinBronze,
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
          color: '#ADA396',
          normalMap: textures.fabricNormal,
          normalScale: new THREE.Vector2(0.34, 0.34),
          roughness: 0.92,
          metalness: 0.0,
          transparent: true,
          opacity: 0.91,
          envMapIntensity: 0.32,
        }),
        { aoStrength: 0.36, giStrength: 0.22, cacheKey: 'sanctuary_linen_drapery' }
      );
    });
    return clone;
  }, [draperyGltf.scene, textures.fabricNormal]);

  useEffect(() => {
    return () => {
      Object.values(materials).forEach((m) => m.dispose());
    };
  }, [materials]);

  // Silky-Smooth C2 Zero-Pop Architectural Assembly (driven by smoothedAssemblyProgress)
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

    if (floorGroupRef.current) {
      const inv = 1 - tFloor;
      floorGroupRef.current.visible = tFloor > 0.001;
      floorGroupRef.current.position.y = inv * -0.36;
      floorGroupRef.current.position.z = inv * 1.45;
      floorGroupRef.current.scale.set(0.92 + 0.08 * tFloor, 1, 0.88 + 0.12 * tFloor);
    }

    if (centerBayRef.current) {
      const inv = 1 - tCenterBay;
      centerBayRef.current.visible = tCenterBay > 0.001;
      centerBayRef.current.position.z = inv * -1.45;
      centerBayRef.current.position.y = inv * 1.65;
    }

    if (stonePierRef.current) {
      const inv = 1 - tStonePier;
      stonePierRef.current.visible = tStonePier > 0.001;
      stonePierRef.current.position.x = inv * -3.65;
      stonePierRef.current.position.y = inv * 0.16;
      stonePierRef.current.position.z = inv * -0.35;
    }

    if (walnutAcousticRef.current) {
      const inv = 1 - tWalnutWall;
      walnutAcousticRef.current.visible = tWalnutWall > 0.001;
      walnutAcousticRef.current.position.x = inv * 3.65;
      walnutAcousticRef.current.position.y = inv * 0.16;
      walnutAcousticRef.current.position.z = inv * -0.35;
    }

    if (westGlazingRef.current) {
      const inv = 1 - tGlazing;
      westGlazingRef.current.visible = tGlazing > 0.001;
      westGlazingRef.current.position.x = inv * -2.65;
    }

    if (draperyRef.current) {
      const inv = 1 - tDrapery;
      draperyRef.current.visible = tDrapery > 0.001;
      draperyRef.current.position.x = -3.56 - inv * 1.65;
      draperyRef.current.position.z = -1.85 - inv * 0.45;
      draperyRef.current.scale.set(1, 0.25 + 0.75 * tDrapery, 0.45 + 0.55 * tDrapery);
    }

    if (eastWallRef.current) {
      const inv = 1 - tEast;
      eastWallRef.current.visible = tEast > 0.001;
      eastWallRef.current.position.x = inv * 2.65;
    }

    if (ceilingGroupRef.current) {
      const inv = 1 - tCeiling;
      ceilingGroupRef.current.visible = tCeiling > 0.001;
      ceilingGroupRef.current.position.y = inv * 1.85;
      ceilingGroupRef.current.position.z = inv * -0.45;
    }

    if (nicheLedMatRef.current) {
      nicheLedMatRef.current.emissiveIntensity = 0.04 + tPracticalLights * 1.35;
    }
    if (coveLedMatRef.current) {
      coveLedMatRef.current.emissiveIntensity = 0.04 + tPracticalLights * 1.20;
    }
    if (acousticSlotMatRef.current) {
      acousticSlotMatRef.current.emissiveIntensity = 0.04 + tPracticalLights * 1.25;
    }
    if (plinthWarmMatRef.current) {
      plinthWarmMatRef.current.emissiveIntensity = 0.04 + tPracticalLights * 1.10;
    }
  });

  return (
    <group name="listening-room-architecture">
      {/* 0. PERMANENT STRUCTURAL SHELL (Legible Architectural Datum at p = 0) */}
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
          <mesh key={idx} position={[cx, 1.62, cz]} material={materials.brushedGunmetal}>
            <boxGeometry args={[0.07, 3.26, 0.07]} />
          </mesh>
        ))}
        {[-2.4, -1.2, 0.0, 1.2, 2.4].map((jz) => (
          <mesh key={jz} position={[0, 3.22, jz]} material={materials.brushedGunmetal}>
            <boxGeometry args={[7.68, 0.06, 0.05]} />
          </mesh>
        ))}
        <mesh position={[0, 3.24, -3.12]} material={materials.brushedGunmetal}>
          <boxGeometry args={[7.72, 0.08, 0.08]} />
        </mesh>
        <mesh position={[-3.82, 3.24, 0.4]} material={materials.brushedGunmetal}>
          <boxGeometry args={[0.08, 0.08, 7.2]} />
        </mesh>
      </group>

      {/* 1. WIDE-PLANK DINESEN SMOKED OAK FLOORING */}
      <group ref={floorGroupRef}>
        <mesh
          rotation={[-Math.PI / 2, 0, 0]}
          position={[0, 0, 0.4]}
          receiveShadow
          material={materials.darkOakFloor}
        >
          <planeGeometry args={[8.2, 8.4]} />
        </mesh>
      </group>

      {/* 2A. CENTER ARCHITECTURAL MEDIA BAY — Warm Anthracite Plaster + Oiled Walnut Recess */}
      <group ref={centerBayRef}>
        <mesh position={[0, 1.625, -3.22]} material={materials.shadowReveal}>
          <boxGeometry args={[3.12, 3.28, 0.06]} />
        </mesh>

        <mesh position={[0, 2.79, -3.08]} receiveShadow material={materials.charcoalMineral}>
          <boxGeometry args={[3.02, 0.90, 0.14]} />
        </mesh>
        <mesh position={[0, 0.34, -3.08]} receiveShadow material={materials.charcoalMineral}>
          <boxGeometry args={[3.02, 0.68, 0.14]} />
        </mesh>
        <mesh position={[-1.42, 1.51, -3.08]} receiveShadow material={materials.charcoalMineral}>
          <boxGeometry args={[0.18, 1.64, 0.14]} />
        </mesh>
        <mesh position={[1.42, 1.51, -3.08]} receiveShadow material={materials.charcoalMineral}>
          <boxGeometry args={[0.18, 1.64, 0.14]} />
        </mesh>

        {/* Oiled Smoked Walnut Recessed Niche */}
        <mesh position={[0, 1.51, -3.16]} receiveShadow material={materials.smokedWalnut}>
          <boxGeometry args={[2.66, 1.64, 0.03]} />
        </mesh>
        <mesh position={[0, 2.32, -3.085]} material={materials.smokedWalnut}>
          <boxGeometry args={[2.66, 0.022, 0.14]} />
        </mesh>
        <mesh position={[0, 0.70, -3.085]} material={materials.smokedWalnut}>
          <boxGeometry args={[2.66, 0.022, 0.14]} />
        </mesh>
        <mesh position={[-1.32, 1.51, -3.085]} material={materials.smokedWalnut}>
          <boxGeometry args={[0.022, 1.64, 0.14]} />
        </mesh>
        <mesh position={[1.32, 1.51, -3.085]} material={materials.smokedWalnut}>
          <boxGeometry args={[0.022, 1.64, 0.14]} />
        </mesh>

        {/* Warm 2700K Linear Cove Light Recessed into Top of Walnut Niche */}
        <mesh position={[0, 2.305, -3.11]}>
          <boxGeometry args={[2.46, 0.010, 0.02]} />
          <meshStandardMaterial
            ref={nicheLedMatRef}
            color="#F8EBD4"
            emissive="#F2D4A6"
            emissiveIntensity={1.35}
            roughness={0.35}
          />
        </mesh>

        <mesh position={[0, 1.51, -3.128]} material={materials.brushedGunmetal}>
          <boxGeometry args={[2.36, 1.32, 0.026]} />
        </mesh>
        <mesh position={[0, 1.51, -3.112]} material={materials.integratedScreenGlass}>
          <planeGeometry args={[2.32, 1.28]} />
        </mesh>

        <mesh position={[0, 0.025, -3.005]} material={materials.brushedGunmetal}>
          <boxGeometry args={[7.8, 0.05, 0.02]} />
        </mesh>
      </group>

      {/* 2B. LEFT MONOLITH ZONE — Coursed Honed Warm Limestone Wall & Cantilevered Hearth Plinth (y = 0.52m) */}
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
            material={materials.honedLimestone}
          >
            <boxGeometry args={[2.26, ch, 0.12]} />
          </mesh>
        ))}

        {/* Vertical Brushed Champagne-Bronze Architectural Reveal */}
        <mesh position={[-1.535, 1.625, -3.05]} material={materials.warmSatinBronze}>
          <boxGeometry args={[0.012, 3.25, 0.13]} />
        </mesh>

        {/* Cantilevered Honed Limestone Hearth Plinth over Dark Basalt Base (exact top y = 0.52m!) */}
        <mesh
          position={[-2.32, 0.20, -2.20]}
          castShadow
          receiveShadow
          material={materials.pietraStone}
        >
          <boxGeometry args={[1.02, 0.40, 0.64]} />
        </mesh>
        <mesh position={[-2.32, 0.412, -1.78]}>
          <boxGeometry args={[1.22, 0.010, 0.02]} />
          <meshStandardMaterial
            ref={plinthWarmMatRef}
            color="#F8EBD4"
            emissive="#F0CFA0"
            emissiveIntensity={1.10}
            roughness={0.35}
          />
        </mesh>
        <mesh
          position={[-2.32, 0.47, -2.12]}
          castShadow
          receiveShadow
          material={materials.honedLimestone}
        >
          <boxGeometry args={[1.48, 0.10, 0.88]} />
        </mesh>
      </group>

      {/* 2C. RIGHT ACOUSTIC FEATURE WALL — Oiled Walnut Slats over Kvadrat Charcoal Felt */}
      <group ref={walnutAcousticRef}>
        <mesh position={[2.68, 1.625, -3.16]} material={materials.shadowReveal}>
          <boxGeometry args={[2.30, 3.26, 0.04]} />
        </mesh>

        <mesh position={[1.82, 2.22, -3.065]} receiveShadow castShadow material={materials.smokedWalnut}>
          <boxGeometry args={[0.56, 2.04, 0.13]} />
        </mesh>
        <mesh position={[1.82, 0.59, -3.065]} receiveShadow castShadow material={materials.smokedWalnut}>
          <boxGeometry args={[0.56, 1.18, 0.13]} />
        </mesh>

        <mesh position={[3.52, 2.22, -3.065]} receiveShadow castShadow material={materials.smokedWalnut}>
          <boxGeometry args={[0.60, 2.04, 0.13]} />
        </mesh>
        <mesh position={[3.52, 0.59, -3.065]} receiveShadow castShadow material={materials.smokedWalnut}>
          <boxGeometry args={[0.60, 1.18, 0.13]} />
        </mesh>

        <mesh position={[2.66, 1.625, -3.115]} receiveShadow material={materials.acousticTextile}>
          <boxGeometry args={[1.08, 3.18, 0.05]} />
        </mesh>
        <mesh position={[2.66, 3.16, -3.065]} material={materials.smokedWalnut}>
          <boxGeometry args={[1.08, 0.16, 0.13]} />
        </mesh>
        <mesh position={[2.66, 0.12, -3.065]} material={materials.smokedWalnut}>
          <boxGeometry args={[1.08, 0.24, 0.13]} />
        </mesh>

        {[2.20, 2.35, 2.50, 2.65, 2.80, 2.95, 3.10].map((fx) => (
          <mesh
            key={fx}
            position={[fx, 1.64, -3.060]}
            castShadow
            receiveShadow
            material={materials.smokedWalnut}
          >
            <boxGeometry args={[0.028, 2.86, 0.085]} />
          </mesh>
        ))}

        {/* Warm 2700K Concealed Grazing Slot Washing the Walnut Acoustic Slats */}
        <mesh position={[2.115, 1.64, -3.078]}>
          <boxGeometry args={[0.012, 2.84, 0.02]} />
          <meshStandardMaterial
            ref={acousticSlotMatRef}
            color="#F8EAD4"
            emissive="#F2D2A2"
            emissiveIntensity={1.25}
            roughness={0.35}
          />
        </mesh>
      </group>

      {/* 3. WEST ARCHITECTURAL GLAZING & SHEER OATMEAL LINEN DRAPERY */}
      <group ref={westGlazingRef}>
        <mesh
          position={[-4.35, -0.01, -0.35]}
          rotation={[-Math.PI / 2, 0, 0]}
          material={materials.pietraStone}
        >
          <planeGeometry args={[1.2, 6.8]} />
        </mesh>

        <mesh position={[-3.85, 1.625, -2.78]} receiveShadow material={materials.charcoalMineral}>
          <boxGeometry args={[0.18, 3.3, 0.88]} />
        </mesh>
        <mesh position={[-3.85, 1.625, 2.95]} receiveShadow material={materials.charcoalMineral}>
          <boxGeometry args={[0.18, 3.3, 2.6]} />
        </mesh>
        <mesh position={[-3.82, 0.07, -0.35]} receiveShadow material={materials.honedLimestone}>
          <boxGeometry args={[0.24, 0.14, 4.05]} />
        </mesh>
        <mesh position={[-3.82, 3.12, -0.35]} receiveShadow material={materials.charcoalMineral}>
          <boxGeometry args={[0.24, 0.26, 4.05]} />
        </mesh>

        {[-2.34, -1.34, -0.35, 0.65, 1.64].map((mz) => (
          <mesh
            key={mz}
            position={[-3.80, 1.56, mz]}
            castShadow
            material={materials.brushedGunmetal}
          >
            <boxGeometry args={[0.055, 2.86, 0.042]} />
          </mesh>
        ))}
        <mesh position={[-3.80, 2.38, -0.35]} castShadow material={materials.brushedGunmetal}>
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

      {/* 4. EAST LIMESTONE LIMEWASH WALL & TRAVERTINE ARCHITECTURAL RELIEF */}
      <group ref={eastWallRef}>
        <mesh position={[3.85, 1.625, 0.45]} receiveShadow material={materials.warmTexturedPlaster}>
          <boxGeometry args={[0.16, 3.3, 7.6]} />
        </mesh>

        <group position={[3.75, 1.58, -0.35]}>
          <mesh material={materials.brushedGunmetal}>
            <boxGeometry args={[0.04, 1.74, 1.28]} />
          </mesh>
          <mesh position={[-0.016, 0, 0]} material={materials.honedLimestone}>
            <boxGeometry args={[0.025, 1.66, 1.20]} />
          </mesh>
          <mesh position={[-0.028, 0.12, -0.14]} material={materials.pietraStone}>
            <boxGeometry args={[0.02, 0.88, 0.54]} />
          </mesh>
        </group>

        <mesh position={[0, 1.625, 4.75]} material={materials.warmTexturedPlaster}>
          <boxGeometry args={[8.0, 3.3, 0.16]} />
        </mesh>
      </group>

      {/* 5. DROPPED CEILING COFFER, WARM 2700K PERIMETER COVE & TRIMLESS DOWNLIGHTS */}
      <group ref={ceilingGroupRef}>
        <mesh position={[0, 3.24, 0.4]} material={materials.ceilingSoffit}>
          <boxGeometry args={[8.2, 0.12, 8.2]} />
        </mesh>

        <mesh position={[0, 2.98, -0.45]} receiveShadow material={materials.ceilingSoffit}>
          <boxGeometry args={[6.95, 0.09, 5.9]} />
        </mesh>
        <mesh position={[0, 2.932, -3.02]} material={materials.warmSatinBronze}>
          <boxGeometry args={[6.96, 0.012, 0.04]} />
        </mesh>

        <mesh position={[0, 3.035, -3.00]}>
          <boxGeometry args={[6.85, 0.018, 0.035]} />
          <meshStandardMaterial
            ref={coveLedMatRef}
            color="#F8EBD6"
            emissive="#F4D8AE"
            emissiveIntensity={1.20}
            roughness={0.32}
          />
        </mesh>

        {[
          [-2.25, -1.85],
          [0.0, -1.95],
          [1.95, -1.85],
          [-0.2, 0.15],
        ].map(([dx, dz], idx) => (
          <group key={idx} position={[dx, 2.933, dz]}>
            <mesh rotation={[Math.PI / 2, 0, 0]} material={materials.brushedGunmetal}>
              <ringGeometry args={[0.038, 0.052, 24]} />
            </mesh>
            <mesh rotation={[Math.PI / 2, 0, 0]} position={[0, 0.002, 0]}>
              <circleGeometry args={[0.038, 24]} />
              <meshStandardMaterial
                color="#FFF3DF"
                emissive="#F6DCBA"
                emissiveIntensity={1.55}
                roughness={0.30}
              />
            </mesh>
          </group>
        ))}
      </group>
    </group>
  );
}

useGLTF.preload('/models/room/residential_drapery.glb');
