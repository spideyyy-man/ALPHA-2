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

  const materials = useMemo(() => {
    const ashFloor = new THREE.MeshStandardMaterial({
      map: textures.ashPlankColor,
      bumpMap: textures.ashPlankBump,
      bumpScale: 0.01,
      roughness: 0.74,
      metalness: 0.03,
      envMapIntensity: 0.45,
    });

    // Warm architectural mineral plaster walls (unmultiplied by dark stone albedo so daylight gradient reads richly)
    const mineralPlaster = new THREE.MeshStandardMaterial({
      color: '#343b3e',
      normalMap: textures.stoneNormal,
      normalScale: new THREE.Vector2(0.22, 0.22),
      roughness: 0.87,
      metalness: 0.02,
      envMapIntensity: 0.45,
    });

    // Deep honed architectural slate hearth & window sill (#293236)
    const honedSlate = new THREE.MeshStandardMaterial({
      color: '#1f262a',
      normalMap: textures.stoneNormal,
      normalScale: new THREE.Vector2(0.30, 0.30),
      roughness: 0.70,
      metalness: 0.06,
      envMapIntensity: 0.58,
    });

    // Stained charcoal-ash vertical acoustic battens
    const stainedAshSlat = new THREE.MeshStandardMaterial({
      color: '#2c3032',
      map: textures.walnutColor,
      normalMap: textures.walnutNormal,
      normalScale: new THREE.Vector2(0.28, 0.28),
      roughness: 0.60,
      metalness: 0.04,
      envMapIntensity: 0.50,
    });

    const acousticFelt = new THREE.MeshStandardMaterial({
      color: '#111619',
      roughness: 0.96,
      metalness: 0.0,
    });

    const anodizedMullion = new THREE.MeshStandardMaterial({
      color: '#1a2124',
      normalMap: textures.anodizedMicroNormal,
      normalScale: new THREE.Vector2(0.06, 0.06),
      roughness: 0.38,
      metalness: 0.82,
      envMapIntensity: 0.75,
    });

    const brushedAlloyTrim = new THREE.MeshStandardMaterial({
      color: '#768085',
      normalMap: textures.brushedAlloyNormal,
      normalScale: new THREE.Vector2(0.09, 0.09),
      roughness: 0.34,
      metalness: 0.86,
      envMapIntensity: 0.85,
    });

    const recessedDisplayMatte = new THREE.MeshStandardMaterial({
      color: '#14191c',
      roughness: 0.46,
      metalness: 0.14,
      envMapIntensity: 0.35,
    });

    const ceilingPlaster = new THREE.MeshStandardMaterial({
      color: '#3c4040',
      roughness: 0.90,
      metalness: 0.01,
    });

    const daylightBackdropMat = new THREE.MeshBasicMaterial({
      map: textures.daylightBackdrop,
      toneMapped: true,
    });

    const windowGlass = new THREE.MeshStandardMaterial({
      color: '#9db0b5',
      transparent: true,
      opacity: 0.09,
      roughness: 0.12,
      metalness: 0.25,
    });

    const linenRelief = new THREE.MeshStandardMaterial({
      color: '#8c8a83',
      map: textures.fabricColor,
      normalMap: textures.fabricNormal,
      normalScale: new THREE.Vector2(0.35, 0.35),
      roughness: 0.92,
      metalness: 0.0,
    });

    return {
      ashFloor,
      mineralPlaster,
      honedSlate,
      stainedAshSlat,
      acousticFelt,
      anodizedMullion,
      brushedAlloyTrim,
      recessedDisplayMatte,
      ceilingPlaster,
      daylightBackdropMat,
      windowGlass,
      linenRelief,
    };
  }, [textures]);

  useEffect(() => {
    return () => {
      Object.values(materials).forEach((m) => m.dispose());
    };
  }, [materials]);

  useEffect(() => {
    const mesh = slatInstancedRef.current;
    if (!mesh) return;
    const count = quality.slatCount;
    const startX = 1.48;
    const endX = 3.68;
    const step = (endX - startX) / Math.max(1, count - 1);
    const dummy = new THREE.Object3D();

    for (let i = 0; i < count; i++) {
      dummy.position.set(startX + i * step, 1.625, -3.055);
      dummy.scale.set(1, 1, 1);
      dummy.updateMatrix();
      mesh.setMatrixAt(i, dummy.matrix);
    }
    mesh.instanceMatrix.needsUpdate = true;
  }, [quality.slatCount]);

  // Part 3: Unmistakable, physically grounded parallel architectural construction from an incomplete #111619 void
  useFrame(() => {
    const p = liveTimeline.assemblyProgress;

    const tFloor = evalStageProgress(p, 0.0, 0.34);
    const tNorth = evalStageProgress(p, 0.04, 0.42);
    const tHearth = evalStageProgress(p, 0.10, 0.46);
    const tWindow = evalStageProgress(p, 0.12, 0.48);
    const tEast = evalStageProgress(p, 0.14, 0.50);
    const tCeiling = evalStageProgress(p, 0.16, 0.52);
    const tCoveGlow = evalStageProgress(p, 0.70, 0.98);

    if (floorGroupRef.current) {
      floorGroupRef.current.position.y = (1 - tFloor) * -0.85;
      const s = 0.82 + 0.18 * tFloor;
      floorGroupRef.current.scale.set(s, 1, s);
    }
    if (northWallRef.current) {
      northWallRef.current.position.z = (1 - tNorth) * -2.25;
      northWallRef.current.position.y = (1 - tNorth) * 0.45;
    }
    if (hearthGroupRef.current) {
      hearthGroupRef.current.position.x = (1 - tHearth) * -1.45;
      hearthGroupRef.current.position.y = (1 - tHearth) * -0.42;
    }
    if (westWindowRef.current) {
      westWindowRef.current.position.x = (1 - tWindow) * -1.85;
      westWindowRef.current.position.y = (1 - tWindow) * 0.55;
    }
    if (eastWallRef.current) {
      eastWallRef.current.position.x = (1 - tEast) * 1.95;
    }
    if (ceilingGroupRef.current) {
      ceilingGroupRef.current.position.y = (1 - tCeiling) * 1.65;
    }
    if (coveMatRef.current) {
      coveMatRef.current.emissiveIntensity = 0.04 + tCoveGlow * 0.65;
    }
  });

  return (
    <group name="listening-room-architecture">
      {/* 1. SMOKED-ASH WIDE-PLANK TIMBER FLOOR */}
      <group ref={floorGroupRef}>
        <mesh
          rotation={[-Math.PI / 2, 0, 0]}
          position={[0, 0, 0.4]}
          receiveShadow
          material={materials.ashFloor}
        >
          <planeGeometry args={[8.0, 8.2]} />
        </mesh>
      </group>

      {/* 2. NORTH MINERAL LIMESTONE MEDIA & ACOUSTIC BATTEN WALL */}
      <group ref={northWallRef}>
        <mesh position={[0, 1.625, -3.14]} receiveShadow material={materials.mineralPlaster}>
          <boxGeometry args={[8.0, 3.3, 0.12]} />
        </mesh>

        {/* Recessed shadow baseboard */}
        <mesh position={[0, 0.03, -3.07]} material={materials.anodizedMullion}>
          <boxGeometry args={[7.8, 0.06, 0.03]} />
        </mesh>

        {/* Recessed architectural screen frame above credenza */}
        <mesh position={[0.0, 1.66, -3.065]} material={materials.anodizedMullion}>
          <boxGeometry args={[2.34, 1.32, 0.035]} />
        </mesh>
        <mesh position={[0.0, 1.66, -3.042]} material={materials.recessedDisplayMatte}>
          <planeGeometry args={[2.28, 1.26]} />
        </mesh>

        {/* East acoustic felt + stained charcoal-ash vertical battens */}
        <mesh position={[2.58, 1.625, -3.072]} material={materials.acousticFelt}>
          <boxGeometry args={[2.32, 3.25, 0.02]} />
        </mesh>
        <instancedMesh
          ref={slatInstancedRef}
          args={[undefined, undefined, quality.slatCount]}
          frustumCulled={false}
          castShadow
          receiveShadow
          material={materials.stainedAshSlat}
        >
          <boxGeometry args={[0.042, 3.18, 0.048]} />
        </instancedMesh>
      </group>

      {/* 2B. HONED ARCHITECTURAL SLATE HEARTH WALL & PLINTH (Monolith 01 Zone, top y = 0.52m) */}
      <group ref={hearthGroupRef}>
        <mesh
          position={[-2.42, 1.625, -3.04]}
          receiveShadow
          castShadow
          material={materials.honedSlate}
        >
          <boxGeometry args={[1.68, 3.25, 0.09]} />
        </mesh>

        {/* Precision satin stainless architectural reveal seam */}
        <mesh position={[-1.57, 1.625, -3.035]} material={materials.brushedAlloyTrim}>
          <boxGeometry args={[0.014, 3.25, 0.095]} />
        </mesh>

        {/* Recessed stainless shadow collar + Honed Slate Hearth Bench (top exact y = 0.52m) */}
        <mesh position={[-2.32, 0.02, -2.12]} material={materials.brushedAlloyTrim}>
          <boxGeometry args={[1.18, 0.04, 0.78]} />
        </mesh>
        <mesh
          position={[-2.32, 0.28, -2.12]}
          castShadow
          receiveShadow
          material={materials.honedSlate}
        >
          <boxGeometry args={[1.26, 0.48, 0.86]} />
        </mesh>
      </group>

      {/* 3. WEST FLOOR-TO-CEILING NORDIC DAYLIGHT GLAZING */}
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
          material={materials.honedSlate}
        >
          <planeGeometry args={[1.2, 6.8]} />
        </mesh>

        <mesh position={[-3.85, 1.625, -2.78]} receiveShadow material={materials.mineralPlaster}>
          <boxGeometry args={[0.18, 3.3, 0.88]} />
        </mesh>
        <mesh position={[-3.85, 1.625, 2.95]} receiveShadow material={materials.mineralPlaster}>
          <boxGeometry args={[0.18, 3.3, 2.6]} />
        </mesh>
        <mesh position={[-3.82, 0.07, -0.35]} receiveShadow material={materials.honedSlate}>
          <boxGeometry args={[0.24, 0.14, 4.05]} />
        </mesh>
        <mesh position={[-3.82, 3.12, -0.35]} receiveShadow material={materials.mineralPlaster}>
          <boxGeometry args={[0.24, 0.26, 4.05]} />
        </mesh>

        {[-2.34, -1.34, -0.35, 0.65, 1.64].map((mz) => (
          <mesh
            key={mz}
            position={[-3.8, 1.56, mz]}
            castShadow
            material={materials.anodizedMullion}
          >
            <boxGeometry args={[0.055, 2.86, 0.042]} />
          </mesh>
        ))}
        <mesh position={[-3.8, 2.38, -0.35]} castShadow material={materials.anodizedMullion}>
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

      {/* 4. EAST GALLERY WALL & ARCHITECTURAL LINEN BAS-RELIEF */}
      <group ref={eastWallRef}>
        <mesh position={[3.85, 1.625, 0.45]} receiveShadow material={materials.mineralPlaster}>
          <boxGeometry args={[0.16, 3.3, 7.6]} />
        </mesh>

        <group position={[3.75, 1.58, -0.35]}>
          <mesh material={materials.anodizedMullion}>
            <boxGeometry args={[0.04, 1.68, 1.24]} />
          </mesh>
          <mesh position={[-0.016, 0, 0]} material={materials.linenRelief}>
            <boxGeometry args={[0.025, 1.60, 1.16]} />
          </mesh>
          <mesh position={[-0.028, 0.12, -0.14]} material={materials.honedSlate}>
            <boxGeometry args={[0.02, 0.86, 0.52]} />
          </mesh>
        </group>

        <mesh position={[0, 1.625, 4.35]} material={materials.mineralPlaster}>
          <boxGeometry args={[8.0, 3.3, 0.16]} />
        </mesh>
      </group>

      {/* 5. COFFERED ARCHITECTURAL CEILING */}
      <group ref={ceilingGroupRef}>
        <mesh position={[0, 3.28, 0.4]} material={materials.ceilingPlaster}>
          <boxGeometry args={[8.0, 0.12, 8.0]} />
        </mesh>

        <mesh position={[0, 3.16, 0.2]} material={materials.ceilingPlaster}>
          <boxGeometry args={[6.5, 0.08, 6.2]} />
        </mesh>

        <mesh position={[0, 3.19, -2.96]}>
          <boxGeometry args={[6.6, 0.02, 0.035]} />
          <meshStandardMaterial
            ref={coveMatRef}
            color="#F0EEE8"
            emissive="#E8E4DA"
            emissiveIntensity={0.68}
            roughness={0.35}
          />
        </mesh>
      </group>
    </group>
  );
}
