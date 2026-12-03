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
  const plinthCyanMatRef = useRef<THREE.MeshStandardMaterial>(null);

  const materials = useMemo(() => {
    // 0. Structural Obsidian-Navy datum sub-slab (visible in incomplete shell at p = 0)
    const structuralSubslab = applyArchitecturalAmbience(
      new THREE.MeshStandardMaterial({
        color: '#0D1229',
        normalMap: textures.stoneNormal,
        normalScale: new THREE.Vector2(0.16, 0.16),
        roughness: 0.82,
        metalness: 0.08,
        envMapIntensity: 0.34,
      }),
      { aoStrength: 0.48, giStrength: 0.22, cacheKey: 'future_arch_subslab' }
    );

    // 1. Honed Obsidian-Indigo Architectural Terrazzo & Titanium Joint Flooring
    const darkOakFloor = applyArchitecturalAmbience(
      new THREE.MeshStandardMaterial({
        color: '#8e9fc8',
        map: textures.oakPlankColor,
        bumpMap: textures.oakPlankBump,
        bumpScale: 0.010,
        roughnessMap: textures.oakPlankRoughness,
        roughness: 0.46,
        metalness: 0.12,
        envMapIntensity: 0.38,
      }),
      { aoStrength: 0.50, giStrength: 0.22, cacheKey: 'future_arch_floor' }
    );

    // 2. Main Architectural Wall — Sculpted Obsidian-Navy Composite Panels
    const charcoalMineral = applyArchitecturalAmbience(
      new THREE.MeshStandardMaterial({
        map: textures.charcoalMineralColor,
        normalMap: textures.stoneNormal,
        normalScale: new THREE.Vector2(0.14, 0.14),
        roughness: 0.58,
        metalness: 0.16,
        envMapIntensity: 0.58,
      }),
      { aoStrength: 0.46, giStrength: 0.18, cacheKey: 'future_arch_obsidian_panel' }
    );

    // 3. Secondary Architectural Wall — Satin Indigo-Slate Composite
    const warmTexturedPlaster = applyArchitecturalAmbience(
      new THREE.MeshStandardMaterial({
        map: textures.warmPlasterColor,
        normalMap: textures.stoneNormal,
        normalScale: new THREE.Vector2(0.16, 0.16),
        roughness: 0.64,
        metalness: 0.12,
        envMapIntensity: 0.54,
      }),
      { aoStrength: 0.46, giStrength: 0.18, cacheKey: 'future_arch_indigo_wall' }
    );

    // 4. Anodized Ultramarine-Indigo Architectural Blades & Recessed Horizon Frame
    const smokedWalnut = applyArchitecturalAmbience(
      new THREE.MeshStandardMaterial({
        color: '#22316B',
        normalMap: textures.anodizedMicroNormal,
        roughnessMap: textures.anodizedRoughness,
        normalScale: new THREE.Vector2(0.08, 0.08),
        roughness: 0.46,
        metalness: 0.56,
        envMapIntensity: 0.64,
      }),
      { aoStrength: 0.42, giStrength: 0.16, cacheKey: 'future_arch_anodized_indigo' }
    );

    // 5. Honed Sapphire-Obsidian Pier Slabs
    const pietraStone = applyArchitecturalAmbience(
      new THREE.MeshStandardMaterial({
        map: textures.pietraMarbleColor,
        normalMap: textures.stoneNormal,
        normalScale: new THREE.Vector2(0.22, 0.22),
        roughness: 0.44,
        metalness: 0.18,
        envMapIntensity: 0.74,
      }),
      { aoStrength: 0.44, giStrength: 0.16, cacheKey: 'future_arch_sapphire_stone' }
    );

    // 5B. Honed Ceramic-Frost Architectural Plinth Slab (#D6E0F2 — Monolith 01 stage contrast!)
    const ceramicFrostSlab = applyArchitecturalAmbience(
      new THREE.MeshStandardMaterial({
        color: '#D8E2F4',
        map: textures.travertineColor,
        normalMap: textures.stoneNormal,
        normalScale: new THREE.Vector2(0.16, 0.16),
        roughness: 0.34,
        metalness: 0.14,
        envMapIntensity: 0.72,
      }),
      { aoStrength: 0.40, giStrength: 0.16, cacheKey: 'future_arch_frost_slab' }
    );

    // 6. Technical Ultramarine Acoustic Textile Backing
    const acousticTextile = applyArchitecturalAmbience(
      new THREE.MeshStandardMaterial({
        map: textures.acousticTextileColor,
        normalMap: textures.fabricNormal,
        normalScale: new THREE.Vector2(0.42, 0.42),
        roughness: 0.90,
        metalness: 0.04,
        envMapIntensity: 0.36,
      }),
      { aoStrength: 0.44, giStrength: 0.14, cacheKey: 'future_arch_acoustic_textile' }
    );

    // 7. Deep Obsidian Shadow Reveal Seam
    const shadowReveal = new THREE.MeshStandardMaterial({
      color: '#070A18',
      roughness: 0.92,
      metalness: 0.10,
    });

    // 8. Precision Brushed Frost-Titanium Mullions & Structural Columns
    const brushedGunmetal = new THREE.MeshStandardMaterial({
      color: '#8896B5',
      normalMap: textures.brushedAlloyNormal,
      roughnessMap: textures.brushedAlloyRoughness,
      normalScale: new THREE.Vector2(0.08, 0.08),
      roughness: 0.28,
      metalness: 0.88,
      envMapIntensity: 0.94,
    });

    // 8B. Anodized Electric-Ultramarine Architectural Reveal Accent
    const warmSatinBronze = new THREE.MeshStandardMaterial({
      color: '#405CFF',
      normalMap: textures.brushedAlloyNormal,
      roughnessMap: textures.brushedAlloyRoughness,
      normalScale: new THREE.Vector2(0.07, 0.07),
      roughness: 0.28,
      metalness: 0.84,
      envMapIntensity: 0.92,
    });

    // 9. Sculptural Spatial Acoustic Horizon Display
    const integratedScreenGlass = new THREE.MeshStandardMaterial({
      map: textures.ambientGlassArt,
      emissive: '#283EA8',
      emissiveMap: textures.ambientGlassArt,
      emissiveIntensity: 0.55,
      roughness: 0.48,
      metalness: 0.08,
      envMapIntensity: 0.24,
    });

    // 10. Floating Obsidian-Slate Architectural Ceiling Canopy
    const ceilingSoffit = applyArchitecturalAmbience(
      new THREE.MeshStandardMaterial({
        color: '#172045',
        roughness: 0.74,
        metalness: 0.10,
        envMapIntensity: 0.42,
      }),
      { aoStrength: 0.42, giStrength: 0.15, cacheKey: 'future_arch_ceiling' }
    );

    const daylightBackdropMat = new THREE.MeshBasicMaterial({
      map: textures.daylightBackdrop,
      toneMapped: true,
    });

    const windowGlass = new THREE.MeshStandardMaterial({
      color: '#A8DCED',
      transparent: true,
      opacity: 0.09,
      roughness: 0.06,
      metalness: 0.36,
      envMapIntensity: 0.95,
    });

    return {
      structuralSubslab,
      darkOakFloor,
      charcoalMineral,
      warmTexturedPlaster,
      smokedWalnut,
      pietraStone,
      ceramicFrostSlab,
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
          color: '#3B4E8A',
          normalMap: textures.fabricNormal,
          normalScale: new THREE.Vector2(0.32, 0.32),
          roughness: 0.86,
          metalness: 0.06,
          transparent: true,
          opacity: 0.88,
          envMapIntensity: 0.42,
        }),
        { aoStrength: 0.36, giStrength: 0.24, cacheKey: 'future_arch_veil' }
      );
    });
    return clone;
  }, [draperyGltf.scene, textures.fabricNormal]);

  useEffect(() => {
    return () => {
      Object.values(materials).forEach((m) => m.dispose());
    };
  }, [materials]);

  // Part C3: Multi-Directional Parallel Spatial Room Construction (p = 0 -> 1)
  useFrame(() => {
    const p = liveTimeline.assemblyProgress;

    const tFloor = evalStageProgress(p, 0.00, 0.30);
    const tCenterBay = evalStageProgress(p, 0.06, 0.44);
    const tStonePier = evalStageProgress(p, 0.10, 0.48);
    const tWalnutWall = evalStageProgress(p, 0.14, 0.52);
    const tCeiling = evalStageProgress(p, 0.18, 0.54);
    const tGlazing = evalStageProgress(p, 0.20, 0.56);
    const tEast = evalStageProgress(p, 0.22, 0.58);
    const tDrapery = evalStageProgress(p, 0.26, 0.64);
    const tPracticalLights = evalStageProgress(p, 0.68, 1.00);

    if (floorGroupRef.current) {
      const inv = 1 - tFloor;
      floorGroupRef.current.visible = p > 0.005;
      floorGroupRef.current.position.y = inv * -0.48;
      floorGroupRef.current.position.z = inv * 2.35;
      floorGroupRef.current.scale.set(0.84 + 0.16 * tFloor, 1, 0.82 + 0.18 * tFloor);
    }

    if (centerBayRef.current) {
      const inv = 1 - tCenterBay;
      const settle = tCenterBay > 0.88 ? -Math.sin(((tCenterBay - 0.88) / 0.12) * Math.PI) * 0.006 : 0;
      centerBayRef.current.visible = p > 0.04;
      centerBayRef.current.position.z = inv * -1.95;
      centerBayRef.current.position.y = inv * 0.58 + settle;
    }

    if (stonePierRef.current) {
      const inv = 1 - tStonePier;
      stonePierRef.current.visible = p > 0.08;
      stonePierRef.current.position.x = inv * -2.35;
      stonePierRef.current.position.y = inv * 0.36;
      stonePierRef.current.position.z = inv * -0.55;
      stonePierRef.current.rotation.y = inv * 0.09;
    }

    if (walnutAcousticRef.current) {
      const inv = 1 - tWalnutWall;
      walnutAcousticRef.current.visible = p > 0.12;
      walnutAcousticRef.current.position.x = inv * 2.35;
      walnutAcousticRef.current.position.y = inv * 0.32;
      walnutAcousticRef.current.position.z = inv * -0.55;
      walnutAcousticRef.current.rotation.y = inv * -0.09;
    }

    if (westGlazingRef.current) {
      const inv = 1 - tGlazing;
      westGlazingRef.current.visible = p > 0.18;
      westGlazingRef.current.position.x = inv * -1.75;
    }

    if (draperyRef.current) {
      const inv = 1 - tDrapery;
      draperyRef.current.visible = p > 0.24;
      draperyRef.current.position.x = -3.56 - inv * 0.85;
      draperyRef.current.position.z = -1.85 - inv * 0.55;
      draperyRef.current.scale.set(1, Math.max(0.18, tDrapery), 0.35 + 0.65 * tDrapery);
    }

    if (eastWallRef.current) {
      const inv = 1 - tEast;
      eastWallRef.current.visible = p > 0.20;
      eastWallRef.current.position.x = inv * 1.95;
    }

    if (ceilingGroupRef.current) {
      const inv = 1 - tCeiling;
      ceilingGroupRef.current.visible = p > 0.16;
      ceilingGroupRef.current.position.y = inv * 1.55;
      ceilingGroupRef.current.position.z = inv * -0.65;
    }

    if (nicheLedMatRef.current) {
      nicheLedMatRef.current.emissiveIntensity = 0.06 + tPracticalLights * 1.65;
    }
    if (coveLedMatRef.current) {
      coveLedMatRef.current.emissiveIntensity = 0.05 + tPracticalLights * 1.45;
    }
    if (acousticSlotMatRef.current) {
      acousticSlotMatRef.current.emissiveIntensity = 0.05 + tPracticalLights * 1.55;
    }
    if (plinthCyanMatRef.current) {
      plinthCyanMatRef.current.emissiveIntensity = 0.05 + tPracticalLights * 1.35;
    }
  });

  return (
    <group name="listening-room-architecture">
      {/* =====================================================================
          0. PERMANENT STRUCTURAL SHELL (Visible at p = 0 — Legible Spatial Datum)
          ===================================================================== */}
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

        {/* Exterior Futuristic Twilight Horizon Plane */}
        <mesh
          position={[-4.85, 1.68, -0.35]}
          rotation={[0, Math.PI / 2, 0]}
          material={materials.daylightBackdropMat}
        >
          <planeGeometry args={[7.6, 4.0]} />
        </mesh>

        {/* Precision Titanium Architectural Frame Columns & Joists */}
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

      {/* =====================================================================
          1. HONED OBSIDIAN-INDIGO TERRAZZO & TITANIUM JOINT FLOORING
          ===================================================================== */}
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

      {/* =====================================================================
          2A. CENTER SPATIAL HORIZON BAY — Obsidian-Navy Panels + Anodized
              Ultramarine Alcove & Harmonic Acoustic Field Screen
          ===================================================================== */}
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

        {/* Anodized Ultramarine-Indigo Recessed Horizon Box */}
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

        {/* Electric-Ultramarine & Frost Linear Light Channel Recessed into Top of Horizon Niche */}
        <mesh position={[0, 2.305, -3.11]}>
          <boxGeometry args={[2.46, 0.012, 0.02]} />
          <meshStandardMaterial
            ref={nicheLedMatRef}
            color="#E8ECF5"
            emissive="#405CFF"
            emissiveIntensity={1.55}
            roughness={0.28}
          />
        </mesh>

        {/* Flush Sculptural Spatial Acoustic Horizon Display */}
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

      {/* =====================================================================
          2B. LEFT ARCHITECTURAL STAGE — Sapphire-Obsidian Pier + Cantilevered
              Ceramic-Frost Plinth w/ Ion-Cyan Horizon Line (Monolith 01, y = 0.52m)
          ===================================================================== */}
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
            material={materials.pietraStone}
          >
            <boxGeometry args={[2.26, ch, 0.12]} />
          </mesh>
        ))}

        {/* Vertical Electric-Ultramarine Architectural Reveal */}
        <mesh position={[-1.535, 1.625, -3.05]} material={materials.warmSatinBronze}>
          <boxGeometry args={[0.014, 3.25, 0.13]} />
        </mesh>

        {/* Cantilevered Ceramic-Frost Monolith Plinth (exact top y = 0.52m!) */}
        <mesh
          position={[-2.32, 0.20, -2.20]}
          castShadow
          receiveShadow
          material={materials.smokedWalnut}
        >
          <boxGeometry args={[1.02, 0.40, 0.64]} />
        </mesh>
        <mesh position={[-2.32, 0.412, -1.78]}>
          <boxGeometry args={[1.24, 0.012, 0.02]} />
          <meshStandardMaterial
            ref={plinthCyanMatRef}
            color="#E8ECF5"
            emissive="#50D9E8"
            emissiveIntensity={1.35}
            roughness={0.28}
          />
        </mesh>
        <mesh
          position={[-2.32, 0.47, -2.12]}
          castShadow
          receiveShadow
          material={materials.ceramicFrostSlab}
        >
          <boxGeometry args={[1.48, 0.10, 0.88]} />
        </mesh>
      </group>

      {/* =====================================================================
          2C. RIGHT ACOUSTIC DIFFUSER ZONE — Anodized Ultramarine Blades
              + Spectral-Violet Vertical Grazing Channel (Terra Sub Zone)
          ===================================================================== */}
      <group ref={walnutAcousticRef}>
        <mesh position={[2.68, 1.625, -3.16]} material={materials.shadowReveal}>
          <boxGeometry args={[2.30, 3.26, 0.04]} />
        </mesh>

        <mesh position={[1.82, 2.22, -3.065]} receiveShadow castShadow material={materials.charcoalMineral}>
          <boxGeometry args={[0.56, 2.04, 0.13]} />
        </mesh>
        <mesh position={[1.82, 0.59, -3.065]} receiveShadow castShadow material={materials.charcoalMineral}>
          <boxGeometry args={[0.56, 1.18, 0.13]} />
        </mesh>

        <mesh position={[3.52, 2.22, -3.065]} receiveShadow castShadow material={materials.charcoalMineral}>
          <boxGeometry args={[0.60, 2.04, 0.13]} />
        </mesh>
        <mesh position={[3.52, 0.59, -3.065]} receiveShadow castShadow material={materials.charcoalMineral}>
          <boxGeometry args={[0.60, 1.18, 0.13]} />
        </mesh>

        {/* Center Recessed Technical Acoustic Textile Bay */}
        <mesh position={[2.66, 1.625, -3.115]} receiveShadow material={materials.acousticTextile}>
          <boxGeometry args={[1.08, 3.18, 0.05]} />
        </mesh>
        <mesh position={[2.66, 3.16, -3.065]} material={materials.smokedWalnut}>
          <boxGeometry args={[1.08, 0.16, 0.13]} />
        </mesh>
        <mesh position={[2.66, 0.12, -3.065]} material={materials.smokedWalnut}>
          <boxGeometry args={[1.08, 0.24, 0.13]} />
        </mesh>

        {/* 5 Angled Anodized Ultramarine Acoustic Diffuser Blades */}
        {[2.26, 2.46, 2.66, 2.86, 3.06].map((fx, i) => (
          <mesh
            key={fx}
            position={[fx, 1.64, -3.055]}
            rotation={[0, 0.22 - i * 0.04, 0]}
            castShadow
            receiveShadow
            material={materials.smokedWalnut}
          >
            <boxGeometry args={[0.022, 2.86, 0.095]} />
          </mesh>
        ))}

        {/* Concealed Spectral-Violet Grazing Light Slot Along Acoustic Diffuser Array */}
        <mesh position={[2.115, 1.64, -3.078]}>
          <boxGeometry args={[0.014, 2.84, 0.02]} />
          <meshStandardMaterial
            ref={acousticSlotMatRef}
            color="#E8ECF5"
            emissive="#9875FF"
            emissiveIntensity={1.45}
            roughness={0.28}
          />
        </mesh>
      </group>

      {/* =====================================================================
          3. WEST ARCHITECTURAL LIGHT-VEIL GLAZING & TRANSLUCENT DRAPERY
          ===================================================================== */}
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
        <mesh position={[-3.82, 0.07, -0.35]} receiveShadow material={materials.ceramicFrostSlab}>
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

      {/* =====================================================================
          4. EAST SECONDARY WALL — Sculpted Indigo-Slate & Frost Relief
          ===================================================================== */}
      <group ref={eastWallRef}>
        <mesh position={[3.85, 1.625, 0.45]} receiveShadow material={materials.warmTexturedPlaster}>
          <boxGeometry args={[0.16, 3.3, 7.6]} />
        </mesh>

        <group position={[3.75, 1.58, -0.35]}>
          <mesh material={materials.brushedGunmetal}>
            <boxGeometry args={[0.04, 1.74, 1.28]} />
          </mesh>
          <mesh position={[-0.016, 0, 0]} material={materials.ceramicFrostSlab}>
            <boxGeometry args={[0.025, 1.66, 1.20]} />
          </mesh>
          <mesh position={[-0.028, 0.12, -0.14]} material={materials.warmSatinBronze}>
            <boxGeometry args={[0.02, 0.88, 0.54]} />
          </mesh>
        </group>

        <mesh position={[0, 1.625, 4.75]} material={materials.warmTexturedPlaster}>
          <boxGeometry args={[8.0, 3.3, 0.16]} />
        </mesh>
      </group>

      {/* =====================================================================
          5. FLOATING ARCHITECTURAL CEILING CANOPY & INDIRECT LIGHT CHANNELS
          ===================================================================== */}
      <group ref={ceilingGroupRef}>
        <mesh position={[0, 3.24, 0.4]} material={materials.ceilingSoffit}>
          <boxGeometry args={[8.2, 0.12, 8.2]} />
        </mesh>

        <mesh position={[0, 2.98, -0.45]} receiveShadow material={materials.ceilingSoffit}>
          <boxGeometry args={[6.95, 0.09, 5.9]} />
        </mesh>
        <mesh position={[0, 2.932, -3.02]} material={materials.brushedGunmetal}>
          <boxGeometry args={[6.96, 0.012, 0.04]} />
        </mesh>

        {/* Indirect Ion-Cyan & Frost Ceiling Perimeter Cove */}
        <mesh position={[0, 3.035, -3.00]}>
          <boxGeometry args={[6.85, 0.018, 0.035]} />
          <meshStandardMaterial
            ref={coveLedMatRef}
            color="#E8ECF5"
            emissive="#50D9E8"
            emissiveIntensity={1.45}
            roughness={0.28}
          />
        </mesh>

        {/* Precision Trimless Frost Architectural Downlight Apertures */}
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
                color="#E8ECF5"
                emissive="#DCE8FF"
                emissiveIntensity={1.65}
                roughness={0.28}
              />
            </mesh>
          </group>
        ))}
      </group>
    </group>
  );
}

useGLTF.preload('/models/room/residential_drapery.glb');
