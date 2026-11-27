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
  const westWindowRef = useRef<THREE.Group>(null);
  const eastWallRef = useRef<THREE.Group>(null);
  const ceilingGroupRef = useRef<THREE.Group>(null);
  const slatInstancedRef = useRef<THREE.InstancedMesh>(null);
  const coveMatRef = useRef<THREE.MeshStandardMaterial>(null);

  // Calibrated architectural PBR materials (memoized once, disposed on unmount)
  const materials = useMemo(() => {
    const oakFloor = new THREE.MeshStandardMaterial({
      map: textures.oakPlankColor,
      bumpMap: textures.oakPlankBump,
      bumpScale: 0.012,
      roughness: 0.75,
      metalness: 0.04,
      envMapIntensity: 0.45,
    });

    const venetianPlaster = new THREE.MeshStandardMaterial({
      color: '#252320',
      normalMap: textures.stoneNormal,
      normalScale: new THREE.Vector2(0.18, 0.18),
      roughness: 0.85,
      metalness: 0.02,
      envMapIntensity: 0.42,
    });

    const honedBluestone = new THREE.MeshStandardMaterial({
      color: '#32302d',
      map: textures.stoneColor,
      normalMap: textures.stoneNormal,
      normalScale: new THREE.Vector2(0.32, 0.32),
      roughness: 0.70,
      metalness: 0.05,
      envMapIntensity: 0.55,
    });

    const smokedWalnutSlat = new THREE.MeshStandardMaterial({
      color: '#5c402c',
      map: textures.walnutColor,
      normalMap: textures.walnutNormal,
      normalScale: new THREE.Vector2(0.35, 0.35),
      roughness: 0.56,
      metalness: 0.04,
      envMapIntensity: 0.55,
    });

    const acousticFelt = new THREE.MeshStandardMaterial({
      color: '#0e0d0c',
      roughness: 0.96,
      metalness: 0.0,
    });

    const blackenedAluminum = new THREE.MeshStandardMaterial({
      color: '#17181b',
      roughness: 0.34,
      metalness: 0.86,
      envMapIntensity: 0.8,
    });

    const satinBronze = new THREE.MeshStandardMaterial({
      color: '#8e6f47',
      roughness: 0.30,
      metalness: 0.88,
      envMapIntensity: 0.9,
    });

    const cinemaScreenMatte = new THREE.MeshStandardMaterial({
      color: '#111317',
      roughness: 0.42,
      metalness: 0.18,
      envMapIntensity: 0.38,
    });

    const ceilingPlaster = new THREE.MeshStandardMaterial({
      color: '#191816',
      roughness: 0.9,
      metalness: 0.01,
    });

    const duskBackdropMat = new THREE.MeshBasicMaterial({
      map: textures.duskBackdrop,
      toneMapped: true,
    });

    const windowGlass = new THREE.MeshStandardMaterial({
      color: '#8ca2be',
      transparent: true,
      opacity: 0.11,
      roughness: 0.12,
      metalness: 0.3,
    });

    const linenRelief = new THREE.MeshStandardMaterial({
      color: '#34302b',
      map: textures.fabricColor,
      normalMap: textures.fabricNormal,
      normalScale: new THREE.Vector2(0.35, 0.35),
      roughness: 0.92,
      metalness: 0.0,
    });

    return {
      oakFloor,
      venetianPlaster,
      honedBluestone,
      smokedWalnutSlat,
      acousticFelt,
      blackenedAluminum,
      satinBronze,
      cinemaScreenMatte,
      ceilingPlaster,
      duskBackdropMat,
      windowGlass,
      linenRelief,
    };
  }, [textures]);

  useEffect(() => {
    return () => {
      Object.values(materials).forEach((m) => m.dispose());
    };
  }, [materials]);

  // Populate fluted smoked-walnut acoustic wall battens on the right side of the North wall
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

  // Stage A (0.00 -> 0.42): Parallel architectural shell installation
  useFrame(() => {
    const p = liveTimeline.assemblyProgress;

    const tFloor = evalStageProgress(p, 0.0, 0.28);
    const tNorth = evalStageProgress(p, 0.04, 0.34);
    const tWindow = evalStageProgress(p, 0.08, 0.38);
    const tEast = evalStageProgress(p, 0.10, 0.40);
    const tCeiling = evalStageProgress(p, 0.12, 0.42);
    const tCoveGlow = evalStageProgress(p, 0.72, 0.98);

    if (floorGroupRef.current) {
      floorGroupRef.current.position.y = (1 - tFloor) * -0.28;
    }
    if (northWallRef.current) {
      northWallRef.current.position.z = (1 - tNorth) * -0.55;
    }
    if (westWindowRef.current) {
      westWindowRef.current.position.x = (1 - tWindow) * -0.52;
    }
    if (eastWallRef.current) {
      eastWallRef.current.position.x = (1 - tEast) * 0.52;
    }
    if (ceilingGroupRef.current) {
      ceilingGroupRef.current.position.y = (1 - tCeiling) * 0.44;
    }
    if (coveMatRef.current) {
      coveMatRef.current.emissiveIntensity = 0.08 + tCoveGlow * 0.82;
    }
  });

  return (
    <group name="listening-room-architecture">
      {/* 1. SMOKED-OAK WIDE-PLANK FLOOR (7.8m x 7.8m) */}
      <group ref={floorGroupRef}>
        <mesh
          rotation={[-Math.PI / 2, 0, 0]}
          position={[0, 0, 0.4]}
          receiveShadow
          material={materials.oakFloor}
        >
          <planeGeometry args={[8.0, 8.2]} />
        </mesh>
      </group>

      {/* 2. NORTH FOCAL ARCHITECTURAL MEDIA & HEARTH WALL (z = -3.12m) */}
      <group ref={northWallRef}>
        {/* Primary deep charcoal Venetian plaster wall */}
        <mesh position={[0, 1.625, -3.14]} receiveShadow material={materials.venetianPlaster}>
          <boxGeometry args={[8.0, 3.3, 0.12]} />
        </mesh>

        {/* Recessed architectural shadow baseboard */}
        <mesh position={[0, 0.03, -3.07]} material={materials.blackenedAluminum}>
          <boxGeometry args={[7.8, 0.06, 0.03]} />
        </mesh>

        {/* West Architectural Hearth Back Panel & Built-In Honed Bluestone Plinth (for ALPHA Monolith 01, top y = 0.52m) */}
        <mesh
          position={[-2.42, 1.625, -3.04]}
          receiveShadow
          castShadow
          material={materials.honedBluestone}
        >
          <boxGeometry args={[1.68, 3.25, 0.09]} />
        </mesh>

        {/* Satin-bronze vertical reveal strip separating hearth stone from central plaster */}
        <mesh position={[-1.57, 1.625, -3.035]} material={materials.satinBronze}>
          <boxGeometry args={[0.016, 3.25, 0.095]} />
        </mesh>

        {/* Monolithic Honed Belgian Bluestone Hearth Plinth (top surface exact y = 0.52m) */}
        <mesh position={[-2.32, 0.02, -2.12]} material={materials.satinBronze}>
          <boxGeometry args={[1.18, 0.04, 0.78]} />
        </mesh>
        <mesh
          position={[-2.32, 0.28, -2.12]}
          castShadow
          receiveShadow
          material={materials.honedBluestone}
        >
          <boxGeometry args={[1.26, 0.48, 0.86]} />
        </mesh>

        {/* Recessed Architectural Cinema Display above Console (ultra-matte obsidian glass + bronze bezel) */}
        <mesh position={[0.0, 1.66, -3.065]} material={materials.blackenedAluminum}>
          <boxGeometry args={[2.34, 1.32, 0.035]} />
        </mesh>
        <mesh position={[0.0, 1.66, -3.042]} material={materials.cinemaScreenMatte}>
          <planeGeometry args={[2.28, 1.26]} />
        </mesh>

        {/* East Acoustic Felt Backing + Fluted Quarter-Sawn Smoked-Walnut Battens */}
        <mesh position={[2.58, 1.625, -3.072]} material={materials.acousticFelt}>
          <boxGeometry args={[2.32, 3.25, 0.02]} />
        </mesh>
        <instancedMesh
          ref={slatInstancedRef}
          args={[undefined, undefined, quality.slatCount]}
          frustumCulled={false}
          castShadow
          receiveShadow
          material={materials.smokedWalnutSlat}
        >
          <boxGeometry args={[0.042, 3.18, 0.048]} />
        </instancedMesh>
      </group>

      {/* 3. WEST FLOOR-TO-CEILING DUSK ARCHITECTURAL WINDOW (x = -3.82m) */}
      <group ref={westWindowRef}>
        {/* Exterior twilight architectural landscape & sky backdrop */}
        <mesh
          position={[-4.75, 1.68, -0.35]}
          rotation={[0, Math.PI / 2, 0]}
          material={materials.duskBackdropMat}
        >
          <planeGeometry args={[7.4, 3.9]} />
        </mesh>

        {/* Exterior stone terrace floor outside glazing */}
        <mesh
          position={[-4.35, -0.01, -0.35]}
          rotation={[-Math.PI / 2, 0, 0]}
          material={materials.honedBluestone}
        >
          <planeGeometry args={[1.2, 6.8]} />
        </mesh>

        {/* Solid charcoal wall segments framing the tall window aperture (window spans z = -2.35 .. +1.65) */}
        <mesh position={[-3.85, 1.625, -2.78]} receiveShadow material={materials.venetianPlaster}>
          <boxGeometry args={[0.18, 3.3, 0.88]} />
        </mesh>
        <mesh position={[-3.85, 1.625, 2.95]} receiveShadow material={materials.venetianPlaster}>
          <boxGeometry args={[0.18, 3.3, 2.6]} />
        </mesh>
        {/* Low stone window sill & upper lintel */}
        <mesh position={[-3.82, 0.07, -0.35]} receiveShadow material={materials.honedBluestone}>
          <boxGeometry args={[0.24, 0.14, 4.05]} />
        </mesh>
        <mesh position={[-3.82, 3.12, -0.35]} material={materials.venetianPlaster}>
          <boxGeometry args={[0.24, 0.26, 4.05]} />
        </mesh>

        {/* Blackened-aluminum architectural window mullions */}
        {[-2.34, -1.34, -0.35, 0.65, 1.64].map((mz) => (
          <mesh
            key={mz}
            position={[-3.8, 1.56, mz]}
            castShadow
            material={materials.blackenedAluminum}
          >
            <boxGeometry args={[0.06, 2.86, 0.045]} />
          </mesh>
        ))}
        {/* Horizontal transom bar */}
        <mesh position={[-3.8, 2.38, -0.35]} castShadow material={materials.blackenedAluminum}>
          <boxGeometry args={[0.055, 0.04, 4.02]} />
        </mesh>

        {/* Subtle architectural glazing reflection plane */}
        <mesh
          position={[-3.81, 1.56, -0.35]}
          rotation={[0, Math.PI / 2, 0]}
          material={materials.windowGlass}
        >
          <planeGeometry args={[3.98, 2.84]} />
        </mesh>
      </group>

      {/* 4. EAST GALLERY WALL & FRAMED ACOUSTIC TEXTILE BAS-RELIEF (x = +3.82m) + SOUTH BACK WALL */}
      <group ref={eastWallRef}>
        <mesh position={[3.85, 1.625, 0.45]} receiveShadow material={materials.venetianPlaster}>
          <boxGeometry args={[0.16, 3.3, 7.6]} />
        </mesh>

        {/* Minimalist framed architectural acoustic textile bas-relief panel */}
        <group position={[3.75, 1.58, -0.35]}>
          <mesh material={materials.blackenedAluminum}>
            <boxGeometry args={[0.04, 1.68, 1.24]} />
          </mesh>
          <mesh position={[-0.016, 0, 0]} material={materials.linenRelief}>
            <boxGeometry args={[0.025, 1.60, 1.16]} />
          </mesh>
          <mesh position={[-0.028, 0.12, -0.14]} material={materials.honedBluestone}>
            <boxGeometry args={[0.02, 0.86, 0.52]} />
          </mesh>
        </group>

        {/* Rear South wall behind master camera so reflections & wide angles stay enclosed */}
        <mesh position={[0, 1.625, 4.35]} material={materials.venetianPlaster}>
          <boxGeometry args={[8.0, 3.3, 0.16]} />
        </mesh>
      </group>

      {/* 5. COFFERED ARCHITECTURAL CEILING WITH CONCEALED 2700K INDIRECT PERIMETER COVES (y = 3.25m) */}
      <group ref={ceilingGroupRef}>
        <mesh position={[0, 3.28, 0.4]} material={materials.ceilingPlaster}>
          <boxGeometry args={[8.0, 0.12, 8.0]} />
        </mesh>

        {/* Dropped central architectural ceiling coffer plane */}
        <mesh position={[0, 3.16, 0.2]} material={materials.ceilingPlaster}>
          <boxGeometry args={[6.5, 0.08, 6.2]} />
        </mesh>

        {/* Warm 2700K concealed indirect cove light strips along North & East shadow gaps */}
        <mesh position={[0, 3.19, -2.96]}>
          <boxGeometry args={[6.6, 0.025, 0.04]} />
          <meshStandardMaterial
            ref={coveMatRef}
            color="#f5d6ab"
            emissive="#f2c488"
            emissiveIntensity={0.88}
            roughness={0.3}
          />
        </mesh>
      </group>
    </group>
  );
}
