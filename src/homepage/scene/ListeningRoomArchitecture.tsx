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

  const materials = useMemo(() => {
    // Structural architectural concrete sub-slab (visible in incomplete shell at p = 0!)
    const structuralSubslab = applyArchitecturalAmbience(
      new THREE.MeshStandardMaterial({
        color: '#19191a',
        normalMap: textures.stoneNormal,
        normalScale: new THREE.Vector2(0.18, 0.18),
        roughness: 0.88,
        metalness: 0.04,
        envMapIntensity: 0.30,
      }),
      { aoStrength: 0.50, giStrength: 0.22, cacheKey: 'arch_subslab' }
    );

    // 1. Natural Dark Smoked European Oak Wide-Plank Flooring
    const darkOakFloor = applyArchitecturalAmbience(
      new THREE.MeshStandardMaterial({
        color: '#9c6b46',
        map: textures.oakPlankColor,
        bumpMap: textures.oakPlankBump,
        bumpScale: 0.014,
        roughnessMap: textures.oakPlankRoughness,
        roughness: 0.64,
        metalness: 0.01,
        envMapIntensity: 0.14,
      }),
      { aoStrength: 0.54, giStrength: 0.20, cacheKey: 'arch_oak_floor' }
    );

    // 2. Main Architectural Wall — Deep Charcoal Mineral Finish
    const charcoalMineral = applyArchitecturalAmbience(
      new THREE.MeshStandardMaterial({
        map: textures.charcoalMineralColor,
        normalMap: textures.stoneNormal,
        normalScale: new THREE.Vector2(0.16, 0.16),
        roughness: 0.84,
        metalness: 0.02,
        envMapIntensity: 0.45,
      }),
      { aoStrength: 0.48, giStrength: 0.16, cacheKey: 'arch_charcoal_mineral' }
    );

    // 3. Secondary Wall — Warm Dark Textured Plaster
    const warmTexturedPlaster = applyArchitecturalAmbience(
      new THREE.MeshStandardMaterial({
        map: textures.warmPlasterColor,
        normalMap: textures.stoneNormal,
        normalScale: new THREE.Vector2(0.20, 0.20),
        roughness: 0.85,
        metalness: 0.02,
        envMapIntensity: 0.46,
      }),
      { aoStrength: 0.48, giStrength: 0.18, cacheKey: 'arch_warm_plaster' }
    );

    // 4. Feature Wall & Millwork — Book-Matched Oiled Smoked Walnut w/ Wood-Pore Roughness
    const smokedWalnut = applyArchitecturalAmbience(
      new THREE.MeshStandardMaterial({
        color: '#875a3d',
        map: textures.walnutColor,
        normalMap: textures.walnutNormal,
        normalScale: new THREE.Vector2(0.30, 0.30),
        roughnessMap: textures.walnutRoughness,
        roughness: 0.44,
        metalness: 0.03,
        envMapIntensity: 0.74,
      }),
      { aoStrength: 0.44, giStrength: 0.15, cacheKey: 'arch_smoked_walnut' }
    );

    // 5. Honed Dark Pietra Stone Pier, Hearth & Window Sill
    const pietraStone = applyArchitecturalAmbience(
      new THREE.MeshStandardMaterial({
        map: textures.pietraMarbleColor,
        normalMap: textures.stoneNormal,
        normalScale: new THREE.Vector2(0.26, 0.26),
        roughness: 0.58,
        metalness: 0.05,
        envMapIntensity: 0.64,
      }),
      { aoStrength: 0.46, giStrength: 0.15, cacheKey: 'arch_pietra_stone' }
    );

    // 6. Premium Woven Acoustic Textile Treatment
    const acousticTextile = applyArchitecturalAmbience(
      new THREE.MeshStandardMaterial({
        map: textures.acousticTextileColor,
        normalMap: textures.fabricNormal,
        normalScale: new THREE.Vector2(0.45, 0.45),
        roughness: 0.94,
        metalness: 0.0,
        envMapIntensity: 0.30,
      }),
      { aoStrength: 0.44, giStrength: 0.12, cacheKey: 'arch_acoustic_textile' }
    );

    // 7. Recessed Architectural Shadow Reveal Seam
    const shadowReveal = new THREE.MeshStandardMaterial({
      color: '#0c0d0e',
      roughness: 0.94,
      metalness: 0.05,
    });

    // 8. Brushed Satin Gunmetal-Bronze Architectural Trim & Mullions
    const brushedGunmetal = new THREE.MeshStandardMaterial({
      color: '#343638',
      normalMap: textures.brushedAlloyNormal,
      roughnessMap: textures.brushedAlloyRoughness,
      normalScale: new THREE.Vector2(0.08, 0.08),
      roughness: 0.34,
      metalness: 0.86,
      envMapIntensity: 0.88,
    });

    const warmSatinBronze = new THREE.MeshStandardMaterial({
      color: '#7e6e5c',
      normalMap: textures.brushedAlloyNormal,
      roughnessMap: textures.brushedAlloyRoughness,
      normalScale: new THREE.Vector2(0.07, 0.07),
      roughness: 0.33,
      metalness: 0.85,
      envMapIntensity: 0.85,
    });

    // 9. Integrated Architectural Display Glass (anti-reflective matte museum glass — zero point-light hotspot)
    const integratedScreenGlass = new THREE.MeshStandardMaterial({
      map: textures.ambientGlassArt,
      roughness: 0.72,
      metalness: 0.02,
      envMapIntensity: 0.16,
    });

    // 10. Architectural Ceiling Soffit Plaster
    const ceilingSoffit = applyArchitecturalAmbience(
      new THREE.MeshStandardMaterial({
        color: '#3c3834',
        roughness: 0.88,
        metalness: 0.01,
        envMapIntensity: 0.34,
      }),
      { aoStrength: 0.44, giStrength: 0.14, cacheKey: 'arch_ceiling' }
    );

    const daylightBackdropMat = new THREE.MeshBasicMaterial({
      map: textures.daylightBackdrop,
      toneMapped: true,
    });

    const windowGlass = new THREE.MeshStandardMaterial({
      color: '#cdd4d6',
      transparent: true,
      opacity: 0.07,
      roughness: 0.08,
      metalness: 0.32,
      envMapIntensity: 0.90,
    });

    const warmStoneRelief = applyArchitecturalAmbience(
      new THREE.MeshStandardMaterial({
        map: textures.travertineColor,
        normalMap: textures.stoneNormal,
        normalScale: new THREE.Vector2(0.28, 0.28),
        roughness: 0.72,
        metalness: 0.02,
        envMapIntensity: 0.44,
      }),
      { aoStrength: 0.42, giStrength: 0.14, cacheKey: 'arch_travertine' }
    );

    return {
      structuralSubslab,
      darkOakFloor,
      charcoalMineral,
      warmTexturedPlaster,
      smokedWalnut,
      pietraStone,
      acousticTextile,
      shadowReveal,
      brushedGunmetal,
      warmSatinBronze,
      integratedScreenGlass,
      ceilingSoffit,
      daylightBackdropMat,
      windowGlass,
      warmStoneRelief,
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
          color: '#6e655b',
          normalMap: textures.fabricNormal,
          normalScale: new THREE.Vector2(0.35, 0.35),
          roughness: 0.92,
          metalness: 0.0,
          transparent: true,
          opacity: 0.93,
          envMapIntensity: 0.35,
        }),
        { aoStrength: 0.36, giStrength: 0.22, cacheKey: 'arch_drapery' }
      );
    });
    return clone;
  }, [draperyGltf.scene, textures.fabricNormal]);

  useEffect(() => {
    return () => {
      Object.values(materials).forEach((m) => m.dispose());
    };
  }, [materials]);

  // Stage C & Stage D: Genuinely Visible 10-Stage Overlapping Architectural Construction (p = 0 -> 1)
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
    const tPracticalLights = evalStageProgress(p, 0.70, 1.00);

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
      nicheLedMatRef.current.emissiveIntensity = 0.05 + tPracticalLights * 1.50;
    }
    if (coveLedMatRef.current) {
      coveLedMatRef.current.emissiveIntensity = 0.04 + tPracticalLights * 1.25;
    }
    if (acousticSlotMatRef.current) {
      acousticSlotMatRef.current.emissiveIntensity = 0.04 + tPracticalLights * 1.30;
    }
  });

  return (
    <group name="listening-room-architecture">
      {/* =====================================================================
          0. PERMANENT STRUCTURAL SHELL (Visible at p = 0 — Legible Architectural Space!)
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

        {/* Raw architectural concrete perimeter datum wall in shadow (behind finished panels) */}
        <mesh position={[0, 1.62, -3.28]} receiveShadow material={materials.structuralSubslab}>
          <boxGeometry args={[8.0, 3.30, 0.06]} />
        </mesh>

        {/* Exterior Architectural Daylight Courtyard Plane */}
        <mesh
          position={[-4.85, 1.68, -0.35]}
          rotation={[0, Math.PI / 2, 0]}
          material={materials.daylightBackdropMat}
        >
          <planeGeometry args={[7.6, 4.0]} />
        </mesh>

        {/* Structural Architectural Steel Columns, Window Frame & Ceiling Joists */}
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
          1. NATURAL DARK SMOKED OAK WIDE-PLANK FLOORING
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
          2A. CENTER ARCHITECTURAL MEDIA WALL — Deep Charcoal Mineral Panels
              + Recessed Smoked-Walnut Millwork Niche & Integrated Display
          ===================================================================== */}
      <group ref={centerBayRef}>
        {/* Deep backing wall + shadow reveal channel */}
        <mesh position={[0, 1.625, -3.22]} material={materials.shadowReveal}>
          <boxGeometry args={[3.12, 3.28, 0.06]} />
        </mesh>

        {/* Upper & Lower Proportioned Deep Charcoal Mineral Panels around Media Niche */}
        <mesh position={[0, 2.79, -3.08]} receiveShadow material={materials.charcoalMineral}>
          <boxGeometry args={[3.02, 0.90, 0.14]} />
        </mesh>
        <mesh position={[0, 0.34, -3.08]} receiveShadow material={materials.charcoalMineral}>
          <boxGeometry args={[3.02, 0.68, 0.14]} />
        </mesh>
        {/* Left & Right Mineral Cheeks framing the 2.66m Recessed Media Niche */}
        <mesh position={[-1.42, 1.51, -3.08]} receiveShadow material={materials.charcoalMineral}>
          <boxGeometry args={[0.18, 1.64, 0.14]} />
        </mesh>
        <mesh position={[1.42, 1.51, -3.08]} receiveShadow material={materials.charcoalMineral}>
          <boxGeometry args={[0.18, 1.64, 0.14]} />
        </mesh>

        {/* Smoked-Walnut Lined Interior Niche Box (x in -1.33..+1.33, y in 0.69..2.33) */}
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

        {/* Practical Warm Linear LED Grazing Strip Recessed into Top of Walnut Niche */}
        <mesh position={[0, 2.305, -3.11]}>
          <boxGeometry args={[2.46, 0.01, 0.02]} />
          <meshStandardMaterial
            ref={nicheLedMatRef}
            color="#F8E9D0"
            emissive="#F4D8B0"
            emissiveIntensity={1.4}
            roughness={0.35}
          />
        </mesh>

        {/* Flush Integrated Architectural Screen w/ Ultra-Thin Satin Gunmetal Bezel */}
        <mesh position={[0, 1.51, -3.128]} material={materials.brushedGunmetal}>
          <boxGeometry args={[2.36, 1.32, 0.026]} />
        </mesh>
        <mesh position={[0, 1.51, -3.112]} material={materials.integratedScreenGlass}>
          <planeGeometry args={[2.32, 1.28]} />
        </mesh>

        {/* Architectural Shadow Baseboard */}
        <mesh position={[0, 0.025, -3.005]} material={materials.brushedGunmetal}>
          <boxGeometry args={[7.8, 0.05, 0.02]} />
        </mesh>
      </group>

      {/* =====================================================================
          2B. LEFT ARCHITECTURAL ZONE — Coursed Pietra Stone Pier & Cantilevered
              Hearth Plinth (Monolith 01 Zone, Top Exact y = 0.52m)
          ===================================================================== */}
      <group ref={stonePierRef}>
        <mesh position={[-2.68, 1.625, -3.15]} material={materials.shadowReveal}>
          <boxGeometry args={[2.30, 3.26, 0.04]} />
        </mesh>

        {/* 3 Monumental Coursed Pietra Stone Wall Slabs separated by 8mm Horizontal Shadow Reveals */}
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

        {/* Vertical Satin-Bronze Architectural Reveal Dividing Stone Pier from Media Wall */}
        <mesh position={[-1.535, 1.625, -3.05]} material={materials.warmSatinBronze}>
          <boxGeometry args={[0.012, 3.25, 0.13]} />
        </mesh>

        {/* Architectural Hearth Bench: Matte Recessed Shadow-Plinth + Cantilevered Pietra Slab (top y = 0.52m) */}
        <mesh
          position={[-2.32, 0.20, -2.20]}
          castShadow
          receiveShadow
          material={materials.brushedGunmetal}
        >
          <boxGeometry args={[1.02, 0.40, 0.64]} />
        </mesh>
        <mesh position={[-2.32, 0.41, -2.15]} material={materials.brushedGunmetal}>
          <boxGeometry args={[1.22, 0.018, 0.76]} />
        </mesh>
        <mesh
          position={[-2.32, 0.47, -2.12]}
          castShadow
          receiveShadow
          material={materials.pietraStone}
        >
          <boxGeometry args={[1.48, 0.10, 0.88]} />
        </mesh>
      </group>

      {/* =====================================================================
          2C. RIGHT FEATURE WALL — Proportioned Smoked Walnut Joinery Panels
              + Recessed Kvadrat Acoustic Textile Niche (Replaces Repetitive Slats!)
          ===================================================================== */}
      <group ref={walnutAcousticRef}>
        <mesh position={[2.68, 1.625, -3.16]} material={materials.shadowReveal}>
          <boxGeometry args={[2.30, 3.26, 0.04]} />
        </mesh>

        {/* Left Book-Matched Smoked Walnut Architectural Panel (Upper + Lower Joinery Division) */}
        <mesh position={[1.82, 2.22, -3.065]} receiveShadow castShadow material={materials.smokedWalnut}>
          <boxGeometry args={[0.56, 2.04, 0.13]} />
        </mesh>
        <mesh position={[1.82, 0.59, -3.065]} receiveShadow castShadow material={materials.smokedWalnut}>
          <boxGeometry args={[0.56, 1.18, 0.13]} />
        </mesh>

        {/* Right Book-Matched Smoked Walnut Architectural Panel */}
        <mesh position={[3.52, 2.22, -3.065]} receiveShadow castShadow material={materials.smokedWalnut}>
          <boxGeometry args={[0.60, 2.04, 0.13]} />
        </mesh>
        <mesh position={[3.52, 0.59, -3.065]} receiveShadow castShadow material={materials.smokedWalnut}>
          <boxGeometry args={[0.60, 1.18, 0.13]} />
        </mesh>

        {/* Center Recessed Kvadrat Acoustic Textile Niche (x in 2.11 .. 3.21) */}
        <mesh position={[2.66, 1.625, -3.115]} receiveShadow material={materials.acousticTextile}>
          <boxGeometry args={[1.08, 3.18, 0.05]} />
        </mesh>
        {/* Top & Bottom Smoked-Walnut Trim Headers Framing Acoustic Textile */}
        <mesh position={[2.66, 3.16, -3.065]} material={materials.smokedWalnut}>
          <boxGeometry args={[1.08, 0.16, 0.13]} />
        </mesh>
        <mesh position={[2.66, 0.12, -3.065]} material={materials.smokedWalnut}>
          <boxGeometry args={[1.08, 0.24, 0.13]} />
        </mesh>

        {/* 5 Sculptural Spaced Architectural Walnut Acoustic Fins Inside the Textile Niche */}
        {[2.26, 2.46, 2.66, 2.86, 3.06].map((fx) => (
          <mesh
            key={fx}
            position={[fx, 1.64, -3.065]}
            castShadow
            receiveShadow
            material={materials.smokedWalnut}
          >
            <boxGeometry args={[0.024, 2.86, 0.075]} />
          </mesh>
        ))}

        {/* Concealed Vertical Architectural Grazing Light Slot Along Left Edge of Acoustic Niche */}
        <mesh position={[2.115, 1.64, -3.078]}>
          <boxGeometry args={[0.012, 2.84, 0.02]} />
          <meshStandardMaterial
            ref={acousticSlotMatRef}
            color="#F8EAD4"
            emissive="#F2D4A8"
            emissiveIntensity={1.25}
            roughness={0.35}
          />
        </mesh>
      </group>

      {/* =====================================================================
          3. WEST ARCHITECTURAL GLAZING & SHEER LINEN DRAPERY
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
        <mesh position={[-3.82, 0.07, -0.35]} receiveShadow material={materials.pietraStone}>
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

      {/* Sculpted Floor-to-Ceiling S-Fold Sheer Linen Drapery */}
      <group ref={draperyRef} position={[-3.56, 0, -1.85]}>
        <primitive object={draperyScene} />
      </group>

      {/* =====================================================================
          4. EAST SECONDARY WALL — Warm Dark Textured Plaster & Architectural Relief
          ===================================================================== */}
      <group ref={eastWallRef}>
        <mesh position={[3.85, 1.625, 0.45]} receiveShadow material={materials.warmTexturedPlaster}>
          <boxGeometry args={[0.16, 3.3, 7.6]} />
        </mesh>

        {/* Recessed Monolithic Stone & Smoked-Walnut Relief on East Wall */}
        <group position={[3.75, 1.58, -0.35]}>
          <mesh material={materials.brushedGunmetal}>
            <boxGeometry args={[0.04, 1.74, 1.28]} />
          </mesh>
          <mesh position={[-0.016, 0, 0]} material={materials.warmStoneRelief}>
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

      {/* =====================================================================
          5. ARCHITECTURAL CEILING COFFER, PERIMETER INDIRECT COVE & DOWNLIGHTS
          ===================================================================== */}
      <group ref={ceilingGroupRef}>
        <mesh position={[0, 3.24, 0.4]} material={materials.ceilingSoffit}>
          <boxGeometry args={[8.2, 0.12, 8.2]} />
        </mesh>

        {/* Sculpted Dropped Ceiling Coffer Framing Top of 38.5° Wide Shot */}
        <mesh position={[0, 2.98, -0.45]} receiveShadow material={materials.ceilingSoffit}>
          <boxGeometry args={[6.95, 0.09, 5.9]} />
        </mesh>
        {/* Satin-Bronze Perimeter Shadow-Lip Along Front Edge of Ceiling Coffer */}
        <mesh position={[0, 2.932, -3.02]} material={materials.warmSatinBronze}>
          <boxGeometry args={[6.96, 0.012, 0.04]} />
        </mesh>

        {/* Layer C Indirect Ceiling Cove Strip */}
        <mesh position={[0, 3.035, -3.00]}>
          <boxGeometry args={[6.85, 0.018, 0.035]} />
          <meshStandardMaterial
            ref={coveLedMatRef}
            color="#F8EBD6"
            emissive="#F4D8AE"
            emissiveIntensity={1.25}
            roughness={0.30}
          />
        </mesh>

        {/* Layer B Visible Trimless Recessed Architectural Downlight Apertures */}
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
                emissive="#F8DEC0"
                emissiveIntensity={1.6}
                roughness={0.3}
              />
            </mesh>
          </group>
        ))}
      </group>
    </group>
  );
}

useGLTF.preload('/models/room/residential_drapery.glb');
