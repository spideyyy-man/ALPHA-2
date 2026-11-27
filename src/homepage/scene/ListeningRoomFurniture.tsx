import { useEffect, useMemo, useRef } from 'react';
import * as THREE from 'three';
import { useFrame } from '@react-three/fiber';
import { useGLTF } from '@react-three/drei';
import { RoomTextureSet } from '../../rendering/roomTextures';
import { evalStageProgress, liveTimeline } from '../timeline/assemblyController';

interface ListeningRoomFurnitureProps {
  textures: RoomTextureSet;
}

function applyResidentialFurnitureMaterials(
  root: THREE.Object3D,
  textures: RoomTextureSet
): THREE.Object3D {
  const clone = root.clone(true);
  clone.traverse((node) => {
    const mesh = node as THREE.Mesh;
    if (!mesh.isMesh) return;
    mesh.geometry.computeBoundingSphere();
    const radius = mesh.geometry.boundingSphere?.radius ?? 0;
    mesh.castShadow = radius > 0.32;
    mesh.receiveShadow = true;

    const oldMat = Array.isArray(mesh.material) ? mesh.material[0] : mesh.material;
    const matName = (oldMat?.name || mesh.name || '').toLowerCase();

    if (matName.includes('walnut') || matName.includes('oak') || matName.includes('wood') || matName.includes('shell')) {
      const m = (oldMat as THREE.MeshStandardMaterial).clone();
      m.map = textures.walnutColor;
      m.normalMap = textures.walnutNormal;
      m.normalScale = new THREE.Vector2(0.32, 0.32);
      m.roughness = 0.52;
      m.metalness = 0.04;
      m.envMapIntensity = 0.6;
      mesh.material = m;
    } else if (matName.includes('fabric') || matName.includes('cushion') || matName.includes('boucle') || matName.includes('linen')) {
      const m = (oldMat as THREE.MeshStandardMaterial).clone();
      m.normalMap = textures.fabricNormal;
      m.normalScale = new THREE.Vector2(0.45, 0.45);
      m.roughness = 0.92;
      m.metalness = 0.0;
      m.envMapIntensity = 0.32;
      mesh.material = m;
    } else if (matName.includes('stone') || matName.includes('travertine')) {
      const m = (oldMat as THREE.MeshStandardMaterial).clone();
      m.normalMap = textures.stoneNormal;
      m.normalScale = new THREE.Vector2(0.28, 0.28);
      m.roughness = 0.74;
      m.metalness = 0.04;
      m.envMapIntensity = 0.48;
      mesh.material = m;
    }
  });
  return clone;
}

export function ListeningRoomFurniture({ textures }: ListeningRoomFurnitureProps) {
  const sofaGltf = useGLTF('/models/room/residential_sofa.glb');
  const consoleGltf = useGLTF('/models/room/residential_console.glb');
  const coffeeGltf = useGLTF('/models/room/residential_coffee_table.glb');
  const sideTableGltf = useGLTF('/models/room/residential_side_table.glb');
  const floorLampGltf = useGLTF('/models/room/residential_floor_lamp.glb');
  const loungeChairGltf = useGLTF('/models/lounge_chair.glb');
  const planterUrnGltf = useGLTF('/models/planter_urn.glb');

  const rugRef = useRef<THREE.Group>(null);
  const consoleRef = useRef<THREE.Group>(null);
  const sofaRef = useRef<THREE.Group>(null);
  const coffeeRef = useRef<THREE.Group>(null);
  const sideTableRef = useRef<THREE.Group>(null);
  const lampRef = useRef<THREE.Group>(null);
  const chairRef = useRef<THREE.Group>(null);
  const planterRef = useRef<THREE.Group>(null);

  const scenes = useMemo(
    () => ({
      sofa: applyResidentialFurnitureMaterials(sofaGltf.scene, textures),
      console: applyResidentialFurnitureMaterials(consoleGltf.scene, textures),
      coffee: applyResidentialFurnitureMaterials(coffeeGltf.scene, textures),
      sideTable: applyResidentialFurnitureMaterials(sideTableGltf.scene, textures),
      floorLamp: applyResidentialFurnitureMaterials(floorLampGltf.scene, textures),
      loungeChair: applyResidentialFurnitureMaterials(loungeChairGltf.scene, textures),
      planterUrn: applyResidentialFurnitureMaterials(planterUrnGltf.scene, textures),
    }),
    [
      sofaGltf.scene,
      consoleGltf.scene,
      coffeeGltf.scene,
      sideTableGltf.scene,
      floorLampGltf.scene,
      loungeChairGltf.scene,
      planterUrnGltf.scene,
      textures,
    ]
  );

  const rugMat = useMemo(
    () =>
      new THREE.MeshStandardMaterial({
        map: textures.rugWeaveColor,
        normalMap: textures.fabricNormal,
        normalScale: new THREE.Vector2(0.5, 0.5),
        roughness: 0.95,
        metalness: 0.0,
        envMapIntensity: 0.25,
      }),
    [textures]
  );

  const shadowMat = useMemo(
    () =>
      new THREE.MeshBasicMaterial({
        map: textures.contactShadowDisc,
        transparent: true,
        opacity: 0.62,
        depthWrite: false,
        polygonOffset: true,
        polygonOffsetFactor: -1,
      }),
    [textures]
  );

  useEffect(() => {
    return () => {
      rugMat.dispose();
      shadowMat.dispose();
    };
  }, [rugMat, shadowMat]);

  // Stage B (0.20 -> 0.66): Overlapping parallel furniture installation with physical weight
  useFrame(() => {
    const p = liveTimeline.assemblyProgress;

    const tRug = evalStageProgress(p, 0.20, 0.46);
    const tConsole = evalStageProgress(p, 0.24, 0.52);
    const tSofa = evalStageProgress(p, 0.28, 0.56);
    const tCoffee = evalStageProgress(p, 0.33, 0.59);
    const tSide = evalStageProgress(p, 0.36, 0.62);
    const tChair = evalStageProgress(p, 0.38, 0.64);
    const tLamp = evalStageProgress(p, 0.40, 0.66);

    if (rugRef.current) {
      rugRef.current.scale.set(0.88 + 0.12 * tRug, 1, 0.88 + 0.12 * tRug);
      rugRef.current.position.y = (1 - tRug) * -0.04;
    }

    if (consoleRef.current) {
      consoleRef.current.position.set(0.0, (1 - tConsole) * 0.28, -2.58 + (1 - tConsole) * 0.35);
      consoleRef.current.scale.setScalar(0.94 + 0.06 * tConsole);
    }

    if (sofaRef.current) {
      sofaRef.current.position.set(0.05, (1 - tSofa) * 0.26, 1.58 + (1 - tSofa) * 0.48);
      sofaRef.current.scale.setScalar(0.95 + 0.05 * tSofa);
    }

    if (coffeeRef.current) {
      coffeeRef.current.position.set(-0.22, (1 - tCoffee) * 0.30, -0.25 + (1 - tCoffee) * 0.28);
      coffeeRef.current.scale.setScalar(0.92 + 0.08 * tCoffee);
    }

    if (sideTableRef.current) {
      sideTableRef.current.position.set(1.78 + (1 - tSide) * 0.32, (1 - tSide) * 0.28, 0.72);
      sideTableRef.current.scale.setScalar(0.92 + 0.08 * tSide);
    }

    if (chairRef.current) {
      chairRef.current.position.set(-1.92 - (1 - tChair) * 0.36, (1 - tChair) * 0.26, 0.38);
      chairRef.current.scale.setScalar(0.84 * (0.92 + 0.08 * tChair));
    }

    if (lampRef.current) {
      lampRef.current.position.set(2.26 + (1 - tLamp) * 0.28, (1 - tLamp) * 0.38, 0.96);
    }

    if (planterRef.current) {
      planterRef.current.position.set(3.02, (1 - tLamp) * 0.30, -2.52);
      planterRef.current.scale.setScalar(0.88 * (0.9 + 0.1 * tLamp));
    }
  });

  return (
    <group name="listening-room-furniture">
      {/* 1. Woven Wool Bouclé Area Rug (3.95m x 3.15m, grounded 7mm slab) */}
      <group ref={rugRef} position={[0.0, 0, 0.48]}>
        <mesh position={[0, 0.005, 0]} receiveShadow material={rugMat}>
          <boxGeometry args={[4.05, 0.01, 3.25]} />
        </mesh>
      </group>

      {/* 2. 2.72m Smoked-Walnut & Honed Bluestone Media Console (top exact y = 0.54m) */}
      <group ref={consoleRef} position={[0.0, 0, -2.58]}>
        <primitive object={scenes.console} />
        <mesh
          rotation={[-Math.PI / 2, 0, 0]}
          position={[0, 0.003, 0]}
          material={shadowMat}
        >
          <planeGeometry args={[2.95, 0.78]} />
        </mesh>
      </group>

      {/* 3. Low-Slung 3-Seat Architectural Bouclé Sofa (facing -Z toward the media wall) */}
      <group ref={sofaRef} position={[0.05, 0, 1.58]} rotation={[0, Math.PI, 0]}>
        <primitive object={scenes.sofa} />
        <mesh
          rotation={[-Math.PI / 2, 0, 0]}
          position={[0, 0.012, 0]}
          material={shadowMat}
        >
          <planeGeometry args={[2.9, 1.24]} />
        </mesh>
      </group>

      {/* 4. Honed Travertine & Smoked-Oak Coffee Table + Art Monographs (top exact y = 0.35m) */}
      <group ref={coffeeRef} position={[-0.22, 0, -0.25]}>
        <primitive object={scenes.coffee} />
        <mesh
          rotation={[-Math.PI / 2, 0, 0]}
          position={[0, 0.012, 0]}
          material={shadowMat}
        >
          <planeGeometry args={[1.65, 1.05]} />
        </mesh>
      </group>

      {/* 5. Turned Smoked-Walnut & Bronze Side Table (top exact y = 0.52m) */}
      <group ref={sideTableRef} position={[1.78, 0, 0.72]}>
        <primitive object={scenes.sideTable} />
        <mesh
          rotation={[-Math.PI / 2, 0, 0]}
          position={[0, 0.012, 0]}
          material={shadowMat}
        >
          <planeGeometry args={[0.66, 0.66]} />
        </mesh>
      </group>

      {/* 6. Molded Walnut & Bouclé Accent Lounge Chair near West Dusk Window */}
      <group ref={chairRef} position={[-1.92, 0, 0.38]} rotation={[0, 0.88, 0]} scale={0.84}>
        <primitive object={scenes.loungeChair} />
        <mesh
          rotation={[-Math.PI / 2, 0, 0]}
          position={[0, 0.012, 0]}
          material={shadowMat}
        >
          <planeGeometry args={[1.05, 1.05]} />
        </mesh>
      </group>

      {/* 7. Blackened-Brass Cantilever Reading Floor Lamp */}
      <group ref={lampRef} position={[2.26, 0, 0.96]} rotation={[0, 0.36, 0]}>
        <primitive object={scenes.floorLamp} />
        <mesh
          rotation={[-Math.PI / 2, 0, 0]}
          position={[0, 0.004, 0]}
          material={shadowMat}
        >
          <planeGeometry args={[0.52, 0.52]} />
        </mesh>
      </group>

      {/* 8. Architectural Travertine Corner Vessel */}
      <group ref={planterRef} position={[3.02, 0, -2.52]} scale={0.88}>
        <primitive object={scenes.planterUrn} />
        <mesh
          rotation={[-Math.PI / 2, 0, 0]}
          position={[0, 0.004, 0]}
          material={shadowMat}
        >
          <planeGeometry args={[0.82, 0.82]} />
        </mesh>
      </group>
    </group>
  );
}

useGLTF.preload('/models/room/residential_sofa.glb');
useGLTF.preload('/models/room/residential_console.glb');
useGLTF.preload('/models/room/residential_coffee_table.glb');
useGLTF.preload('/models/room/residential_side_table.glb');
useGLTF.preload('/models/room/residential_floor_lamp.glb');
useGLTF.preload('/models/lounge_chair.glb');
useGLTF.preload('/models/planter_urn.glb');
