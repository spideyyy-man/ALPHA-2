import { useEffect, useMemo, useRef } from 'react';
import * as THREE from 'three';
import { useFrame } from '@react-three/fiber';
import { RoomTextureSet } from '../../rendering/roomTextures';
import { QualitySettings } from '../../rendering/quality';
import { evalStageProgress, liveTimeline } from '../timeline/assemblyController';

interface ListeningRoomArchitectureProps {
  textures: RoomTextureSet;
  quality: QualitySettings;
}

export function ListeningRoomArchitecture({
  textures,
  quality,
}: ListeningRoomArchitectureProps) {
  const floorGroupRef = useRef<THREE.Group>(null);
  const northWallRef = useRef<THREE.Group>(null);
  const hearthGroupRef = useRef<THREE.Group>(null);
  const westWindowRef = useRef<THREE.Group>(null);
  const eastWallRef = useRef<THREE.Group>(null);
  const ceilingGroupRef = useRef<THREE.Group>(null);
  const slatInstancedRef = useRef<THREE.InstancedMesh>(null);
  const coveMatRef = useRef<THREE.MeshStandardMaterial>(null);

  const slatDummy = useMemo(() => new THREE.Object3D(), []);

  const materials = useMemo(() => {
    // 1. Satin-oiled Smoked European Oak wide-plank timber floor
    const oakFloor = new THREE.MeshStandardMaterial({
      map: textures.oakPlankColor,
      bumpMap: textures.oakPlankBump,
      bumpScale: 0.012,
      roughnessMap: textures.oakPlankRoughness,
      roughness: 0.52,
      metalness: 0.04,
      envMapIntensity: 0.65,
    });

    // 2. Hand-troweled charcoal Venetian limewash feature wall
    const northLimewash = new THREE.MeshStandardMaterial({
      map: textures.northLimewashColor,
      normalMap: textures.stoneNormal,
      normalScale: new THREE.Vector2(0.18, 0.18),
      roughness: 0.84,
      metalness: 0.02,
      envMapIntensity: 0.48,
    });

    // 3. Warm architectural sandstone-mineral plaster for East & South perimeter walls
    const warmSandstonePlaster = new THREE.MeshStandardMaterial({
      map: textures.eastSandstoneColor,
      normalMap: textures.stoneNormal,
      normalScale: new THREE.Vector2(0.16, 0.16),
      roughness: 0.86,
      metalness: 0.02,
      envMapIntensity: 0.45,
    });

    // 4. Veined Pietra Charcoal architectural marble hearth & window sill
    const pietraStone = new THREE.MeshStandardMaterial({
      map: textures.pietraMarbleColor,
      normalMap: textures.stoneNormal,
      normalScale: new THREE.Vector2(0.28, 0.28),
      roughness: 0.56,
      metalness: 0.06,
      envMapIntensity: 0.68,
    });

    // 5.Honest Oiled Dark American Walnut vertical acoustic battens (contrasting dark felt)
    const oiledWalnutSlat = new THREE.MeshStandardMaterial({
      color: '#6b4934',
      map: textures.walnutColor,
      normalMap: textures.walnutNormal,
      normalScale: new THREE.Vector2(0.32, 0.32),
      roughness: 0.48,
      metalness: 0.03,
      envMapIntensity: 0.62,
    });

    const acousticFelt = new THREE.MeshStandardMaterial({
      color: '#111214',
      roughness: 0.96,
      metalness: 0.0,
    });

    // 6. Blackened architectural steel window mullions & shadow baseboards
    const blackenedSteel = new THREE.MeshStandardMaterial({
      color: '#17191b',
      normalMap: textures.anodizedMicroNormal,
      normalScale: new THREE.Vector2(0.05, 0.05),
      roughness: 0.36,
      metalness: 0.82,
      envMapIntensity: 0.78,
    });

    // 7. Brushed warm champagne-bronze architectural reveal seam
    const brushedChampagneTrim = new THREE.MeshStandardMaterial({
      color: '#9c8b75',
      normalMap: textures.brushedAlloyNormal,
      normalScale: new THREE.Vector2(0.08, 0.08),
      roughness: 0.32,
      metalness: 0.86,
      envMapIntensity: 0.90,
    });

    // 8. Museum anti-reflective smoked architectural glass artwork (zero harsh specular hotspots)
    const smokedGlassPanel = new THREE.MeshStandardMaterial({
      map: textures.ambientGlassArt,
      roughness: 0.52,
      metalness: 0.06,
      envMapIntensity: 0.38,
    });

    // 9. Warm matte architectural ceiling plaster
    const ceilingPlaster = new THREE.MeshStandardMaterial({
      color: '#48433d',
      roughness: 0.88,
      metalness: 0.01,
      envMapIntensity: 0.35,
    });

    const daylightBackdropMat = new THREE.MeshBasicMaterial({
      map: textures.daylightBackdrop,
      toneMapped: true,
    });

    const windowGlass = new THREE.MeshStandardMaterial({
      color: '#cad4d8',
      transparent: true,
      opacity: 0.07,
      roughness: 0.08,
      metalness: 0.30,
      envMapIntensity: 0.90,
    });

    const travertineRelief = new THREE.MeshStandardMaterial({
      map: textures.travertineColor,
      normalMap: textures.stoneNormal,
      normalScale: new THREE.Vector2(0.26, 0.26),
      roughness: 0.74,
      metalness: 0.02,
      envMapIntensity: 0.45,
    });

    return {
      oakFloor,
      northLimewash,
      warmSandstonePlaster,
      pietraStone,
      oiledWalnutSlat,
      acousticFelt,
      blackenedSteel,
      brushedChampagneTrim,
      smokedGlassPanel,
      ceilingPlaster,
      daylightBackdropMat,
      windowGlass,
      travertineRelief,
    };
  }, [textures]);

  useEffect(() => {
    return () => {
      Object.values(materials).forEach((m) => m.dispose());
    };
  }, [materials]);

  // Gate 3: Genuine incomplete architectural void at p = 0 -> unmistakable structured construction to p = 1
  useFrame(() => {
    const p = liveTimeline.assemblyProgress;

    const tFloor = evalStageProgress(p, 0.00, 0.36);
    const tNorth = evalStageProgress(p, 0.10, 0.48);
    const tHearth = evalStageProgress(p, 0.18, 0.56);
    const tWindow = evalStageProgress(p, 0.22, 0.60);
    const tEast = evalStageProgress(p, 0.26, 0.64);
    const tCeiling = evalStageProgress(p, 0.30, 0.68);
    const tCoveGlow = evalStageProgress(p, 0.68, 0.98);

    if (floorGroupRef.current) {
      floorGroupRef.current.visible = p > 0.002;
      floorGroupRef.current.position.y = (1 - tFloor) * -1.35;
      floorGroupRef.current.position.z = (1 - tFloor) * 1.10;
      const sx = 0.55 + 0.45 * tFloor;
      floorGroupRef.current.scale.set(sx, 1, sx);
    }

    if (northWallRef.current) {
      northWallRef.current.visible = p > 0.05;
      northWallRef.current.position.z = (1 - tNorth) * -3.40;
      northWallRef.current.position.y = (1 - tNorth) * 0.95;
      northWallRef.current.scale.set(1, Math.max(0.05, tNorth), 1);
    }

    if (hearthGroupRef.current) {
      hearthGroupRef.current.visible = p > 0.11;
      hearthGroupRef.current.position.x = (1 - tHearth) * -2.20;
      hearthGroupRef.current.position.y = (1 - tHearth) * -0.90;
    }

    if (westWindowRef.current) {
      westWindowRef.current.visible = p > 0.14;
      westWindowRef.current.position.x = (1 - tWindow) * -2.60;
      westWindowRef.current.position.y = (1 - tWindow) * 0.85;
    }

    if (eastWallRef.current) {
      eastWallRef.current.visible = p > 0.19;
      eastWallRef.current.position.x = (1 - tEast) * 2.50;
    }

    if (ceilingGroupRef.current) {
      ceilingGroupRef.current.visible = p > 0.23;
      ceilingGroupRef.current.position.y = (1 - tCeiling) * 2.10;
    }

    // Ripple 32 oiled walnut acoustic battens cleanly into place across p in [0.16 .. 0.56]
    const mesh = slatInstancedRef.current;
    if (mesh) {
      const count = quality.slatCount;
      const startX = 1.48;
      const endX = 3.68;
      const step = (endX - startX) / Math.max(1, count - 1);

      for (let i = 0; i < count; i++) {
        const staggerStart = 0.16 + (i / Math.max(1, count - 1)) * 0.18;
        const ts = p >= 0.999 ? 1 : evalStageProgress(p, staggerStart, staggerStart + 0.22);
        const inv = 1 - ts;
        slatDummy.position.set(
          startX + i * step,
          1.625 + inv * 1.45,
          -3.052 - inv * 0.45
        );
        slatDummy.scale.set(1, Math.max(0.001, ts), 1);
        slatDummy.updateMatrix();
        mesh.setMatrixAt(i, slatDummy.matrix);
      }
      mesh.instanceMatrix.needsUpdate = true;
    }

    if (coveMatRef.current) {
      coveMatRef.current.emissiveIntensity = 0.05 + tCoveGlow * 1.15;
    }
  });

  return (
    <group name="listening-room-architecture">
      {/* 1. SMOKED EUROPEAN OAK WIDE-PLANK TIMBER FLOOR */}
      <group ref={floorGroupRef}>
        <mesh
          rotation={[-Math.PI / 2, 0, 0]}
          position={[0, 0, 0.4]}
          receiveShadow
          material={materials.oakFloor}
        >
          <planeGeometry args={[8.2, 8.4]} />
        </mesh>
      </group>

      {/* 2. NORTH VENETIAN LIMEWASH WALL & OILED WALNUT ACOUSTIC BATTENS */}
      <group ref={northWallRef}>
        <mesh position={[0, 1.625, -3.14]} receiveShadow material={materials.northLimewash}>
          <boxGeometry args={[8.0, 3.3, 0.12]} />
        </mesh>

        {/* Recessed blackened steel shadow baseboard */}
        <mesh position={[0, 0.03, -3.07]} material={materials.blackenedSteel}>
          <boxGeometry args={[7.8, 0.06, 0.03]} />
        </mesh>

        {/* Razor-thin blackened-steel architectural shadow frame + moody Sugimoto horizon study */}
        <mesh position={[0.0, 1.66, -3.066]} material={materials.blackenedSteel}>
          <boxGeometry args={[2.32, 1.30, 0.030]} />
        </mesh>
        <mesh position={[0.0, 1.66, -3.048]} material={materials.smokedGlassPanel}>
          <planeGeometry args={[2.28, 1.26]} />
        </mesh>

        {/* East acoustic charcoal felt + Oiled American Walnut vertical battens */}
        <mesh position={[2.58, 1.625, -3.072]} material={materials.acousticFelt}>
          <boxGeometry args={[2.34, 3.25, 0.02]} />
        </mesh>
        <instancedMesh
          ref={slatInstancedRef}
          args={[undefined, undefined, quality.slatCount]}
          frustumCulled={false}
          castShadow
          receiveShadow
          material={materials.oiledWalnutSlat}
        >
          <boxGeometry args={[0.044, 3.18, 0.052]} />
        </instancedMesh>
      </group>

      {/* 2B. PIETRA CHARCOAL STONE HEARTH WALL & PLINTH (Monolith 01 Zone, top exact y = 0.52m) */}
      <group ref={hearthGroupRef}>
        <mesh
          position={[-2.42, 1.625, -3.04]}
          receiveShadow
          castShadow
          material={materials.pietraStone}
        >
          <boxGeometry args={[1.68, 3.25, 0.09]} />
        </mesh>

        {/* Brushed warm champagne-bronze vertical architectural reveal seam */}
        <mesh position={[-1.57, 1.625, -3.034]} material={materials.brushedChampagneTrim}>
          <boxGeometry args={[0.014, 3.25, 0.096]} />
        </mesh>

        {/* Architectural Cantilevered Pietra Marble Bench over Recessed Dark Walnut Base (top exact y = 0.52m) */}
        <mesh
          position={[-2.32, 0.205, -2.18]}
          castShadow
          receiveShadow
          material={materials.oiledWalnutSlat}
        >
          <boxGeometry args={[1.04, 0.41, 0.66]} />
        </mesh>
        <mesh position={[-2.32, 0.415, -2.15]} material={materials.blackenedSteel}>
          <boxGeometry args={[1.18, 0.014, 0.74]} />
        </mesh>
        <mesh
          position={[-2.32, 0.47, -2.12]}
          castShadow
          receiveShadow
          material={materials.pietraStone}
        >
          <boxGeometry args={[1.44, 0.10, 0.86]} />
        </mesh>
      </group>

      {/* 3. WEST FLOOR-TO-CEILING ARCHITECTURAL DAYLIGHT GLAZING */}
      <group ref={westWindowRef}>
        <mesh
          position={[-4.75, 1.68, -0.35]}
          rotation={[0, Math.PI / 2, 0]}
          material={materials.daylightBackdropMat}
        >
          <planeGeometry args={[7.4, 3.9]} />
        </mesh>

        <mesh
          position={[-4.35, -0.01, -0.35]}
          rotation={[-Math.PI / 2, 0, 0]}
          material={materials.pietraStone}
        >
          <planeGeometry args={[1.2, 6.8]} />
        </mesh>

        <mesh position={[-3.85, 1.625, -2.78]} receiveShadow material={materials.northLimewash}>
          <boxGeometry args={[0.18, 3.3, 0.88]} />
        </mesh>
        <mesh position={[-3.85, 1.625, 2.95]} receiveShadow material={materials.northLimewash}>
          <boxGeometry args={[0.18, 3.3, 2.6]} />
        </mesh>
        <mesh position={[-3.82, 0.07, -0.35]} receiveShadow material={materials.pietraStone}>
          <boxGeometry args={[0.24, 0.14, 4.05]} />
        </mesh>
        <mesh position={[-3.82, 3.12, -0.35]} receiveShadow material={materials.warmSandstonePlaster}>
          <boxGeometry args={[0.24, 0.26, 4.05]} />
        </mesh>

        {[-2.34, -1.34, -0.35, 0.65, 1.64].map((mz) => (
          <mesh
            key={mz}
            position={[-3.8, 1.56, mz]}
            castShadow
            material={materials.blackenedSteel}
          >
            <boxGeometry args={[0.055, 2.86, 0.042]} />
          </mesh>
        ))}
        <mesh position={[-3.8, 2.38, -0.35]} castShadow material={materials.blackenedSteel}>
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

      {/* 4. EAST WARM SANDSTONE GALLERY WALL & ROMAN TRAVERTINE BAS-RELIEF */}
      <group ref={eastWallRef}>
        <mesh position={[3.85, 1.625, 0.45]} receiveShadow material={materials.warmSandstonePlaster}>
          <boxGeometry args={[0.16, 3.3, 7.6]} />
        </mesh>

        <group position={[3.75, 1.58, -0.35]}>
          <mesh material={materials.blackenedSteel}>
            <boxGeometry args={[0.04, 1.68, 1.24]} />
          </mesh>
          <mesh position={[-0.016, 0, 0]} material={materials.travertineRelief}>
            <boxGeometry args={[0.025, 1.60, 1.16]} />
          </mesh>
          <mesh position={[-0.028, 0.12, -0.14]} material={materials.pietraStone}>
            <boxGeometry args={[0.02, 0.86, 0.52]} />
          </mesh>
        </group>

        <mesh position={[0, 1.625, 4.35]} material={materials.warmSandstonePlaster}>
          <boxGeometry args={[8.0, 3.3, 0.16]} />
        </mesh>
      </group>

      {/* 5. COFFERED ARCHITECTURAL CEILING & WARM 3000K PERIMETER COVE */}
      <group ref={ceilingGroupRef}>
        <mesh position={[0, 3.28, 0.4]} material={materials.ceilingPlaster}>
          <boxGeometry args={[8.0, 0.12, 8.0]} />
        </mesh>

        <mesh position={[0, 3.16, 0.2]} material={materials.ceilingPlaster}>
          <boxGeometry args={[6.5, 0.08, 6.2]} />
        </mesh>

        {/* Warm architectural grazing cove slot illuminating North limewash & walnut slats */}
        <mesh position={[0, 3.185, -2.96]}>
          <boxGeometry args={[6.8, 0.022, 0.04]} />
          <meshStandardMaterial
            ref={coveMatRef}
            color="#F8ECDA"
            emissive="#F6DFBE"
            emissiveIntensity={1.2}
            roughness={0.30}
          />
        </mesh>
      </group>
    </group>
  );
}
