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
    mesh.castShadow = radius > 0.30;
    mesh.receiveShadow = true;

    const mats = Array.isArray(mesh.material) ? mesh.material : [mesh.material];
    const nextMats = mats.map((oldMat) => {
      const m = (oldMat as THREE.MeshStandardMaterial).clone();
      const matName = (m.name || mesh.name || '').toLowerCase();

      if (matName.includes('walnut') || matName.includes('ash') || matName.includes('shell')) {
        // Stained architectural charcoal-ash veneer (eliminating orange-brown walnut)
        if (matName.includes('walnut') || matName.includes('shell')) {
          m.color.set('#282d30');
        }
        m.normalMap = textures.walnutNormal;
        m.normalScale = new THREE.Vector2(0.28, 0.28);
        m.roughness = 0.58;
        m.metalness = 0.03;
        m.envMapIntensity = 0.50;
      } else if (
        matName.includes('fabric') ||
        matName.includes('cushion') ||
        matName.includes('boucle') ||
        matName.includes('porcelain') ||
        matName.includes('stone') && matName.includes('fabric')
      ) {
        if (matName.includes('chair_boucle')) {
          m.color.set('#b8b4ab');
        }
        m.normalMap = textures.fabricNormal;
        m.normalScale = new THREE.Vector2(0.45, 0.45);
        m.roughness = 0.93;
        m.metalness = 0.0;
        m.envMapIntensity = 0.32;
      } else if (matName.includes('stone') || matName.includes('limestone') || matName.includes('travertine')) {
        m.normalMap = textures.stoneNormal;
        m.normalScale = new THREE.Vector2(0.28, 0.28);
        m.roughness = 0.76;
        m.metalness = 0.03;
        m.envMapIntensity = 0.45;
      } else if (matName.includes('alloy') || matName.includes('steel') || matName.includes('anodized')) {
        m.normalMap = textures.brushedAlloyNormal;
        m.normalScale = new THREE.Vector2(0.08, 0.08);
        m.envMapIntensity = 0.85;
      }
      return m;
    });

    mesh.material = Array.isArray(mesh.material) ? nextMats : nextMats[0];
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
        envMapIntensity: 0.28,
      }),
    [textures]
  );

  const shadowMat = useMemo(
    () =>
      new THREE.MeshBasicMaterial({
        map: textures.contactShadowDisc,
        transparent: true,
        opacity: 0.58,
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

  // Part 3: Parallel interior installation along deliberate, non-colliding architectural paths
  useFrame(() => {
    const p = liveTimeline.assemblyProgress;

    const tRug = evalStageProgress(p, 0.20, 0.50);
    const tConsole = evalStageProgress(p, 0.24, 0.58);
    const tSofa = evalStageProgress(p, 0.28, 0.64);
    const tCoffee = evalStageProgress(p, 0.34, 0.68);
    const tSide = evalStageProgress(p, 0.38, 0.71);
    const tChair = evalStageProgress(p, 0.40, 0.74);
    const tLamp = evalStageProgress(p, 0.44, 0.77);

    if (rugRef.current) {
      const sx = Math.max(0.001, tRug);
      rugRef.current.scale.set(0.35 + 0.65 * sx, 1, sx);
      rugRef.current.position.y = (1 - tRug) * -0.06;
      rugRef.current.visible = p > 0.18;
    }

    if (consoleRef.current) {
      const inv = 1 - tConsole;
      const settle = Math.sin(tConsole * Math.PI) * 0.015 * inv;
      consoleRef.current.visible = p > 0.22;
      consoleRef.current.position.set(inv * 1.45, inv * 0.32 + settle, -2.58 + inv * 0.65);
    }

    if (sofaRef.current) {
      const inv = 1 - tSofa;
      sofaRef.current.visible = p > 0.26;
      sofaRef.current.position.set(0.05 + inv * 0.65, inv * 0.28, 1.58 + inv * 1.65);
    }

    if (coffeeRef.current) {
      const inv = 1 - tCoffee;
      coffeeRef.current.visible = p > 0.32;
      coffeeRef.current.position.set(-0.22 - inv * 0.85, inv * 0.42, -0.25 + inv * 0.75);
    }

    if (sideTableRef.current) {
      const inv = 1 - tSide;
      sideTableRef.current.visible = p > 0.36;
      sideTableRef.current.position.set(1.78 + inv * 1.15, inv * 0.38, 0.72 + inv * 0.45);
    }

    if (chairRef.current) {
      const inv = 1 - tChair;
      chairRef.current.visible = p > 0.38;
      chairRef.current.position.set(-1.92 - inv * 1.15, inv * 0.32, 0.38 + inv * 0.65);
      chairRef.current.rotation.y = 0.88 - inv * 0.28;
    }

    if (lampRef.current) {
      const inv = 1 - tLamp;
      lampRef.current.visible = p > 0.42;
      lampRef.current.position.set(2.26 + inv * 0.95, inv * 0.65, 0.96);
    }

    if (planterRef.current) {
      const inv = 1 - tLamp;
      planterRef.current.visible = p > 0.42;
      planterRef.current.position.set(3.02 + inv * 0.65, inv * 0.45, -2.52);
    }
  });

  return (
    <group name="listening-room-furniture">
      {/* 1. Warm-Stone Woven Wool Bouclé Area Rug */}
      <group ref={rugRef} position={[0.0, 0, 0.48]}>
        <mesh position={[0, 0.005, 0]} receiveShadow material={rugMat}>
          <boxGeometry args={[4.05, 0.01, 3.25]} />
        </mesh>
      </group>

      {/* 2. Stained-Ash & Honed Warm-Limestone Media Console (top exact y = 0.54m) */}
      <group ref={consoleRef} position={[0.0, 0, -2.58]}>
        <primitive object={scenes.console} />
        <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.003, 0]} material={shadowMat}>
          <planeGeometry args={[2.95, 0.78]} />
        </mesh>
      </group>

      {/* 3. Low-Slung 3-Seat Warm-Stone Bouclé Sofa */}
      <group ref={sofaRef} position={[0.05, 0, 1.58]} rotation={[0, Math.PI, 0]}>
        <primitive object={scenes.sofa} />
        <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.012, 0]} material={shadowMat}>
          <planeGeometry args={[2.9, 1.24]} />
        </mesh>
      </group>

      {/* 4. Honed Warm-Limestone & Ash Coffee Table (top exact y = 0.35m) */}
      <group ref={coffeeRef} position={[-0.22, 0, -0.25]}>
        <primitive object={scenes.coffee} />
        <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.012, 0]} material={shadowMat}>
          <planeGeometry args={[1.65, 1.05]} />
        </mesh>
      </group>

      {/* 5. Turned Ash & Honed Slate Side Table (top exact y = 0.52m) */}
      <group ref={sideTableRef} position={[1.78, 0, 0.72]}>
        <primitive object={scenes.sideTable} />
        <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.012, 0]} material={shadowMat}>
          <planeGeometry args={[0.66, 0.66]} />
        </mesh>
      </group>

      {/* 6. Stained-Ash & Warm-Stone Bouclé Accent Lounge Chair */}
      <group ref={chairRef} position={[-1.92, 0, 0.38]} rotation={[0, 0.88, 0]} scale={0.84}>
        <primitive object={scenes.loungeChair} />
        <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.012, 0]} material={shadowMat}>
          <planeGeometry args={[1.05, 1.05]} />
        </mesh>
      </group>

      {/* 7. Anodized-Slate Cantilever Reading Floor Lamp */}
      <group ref={lampRef} position={[2.26, 0, 0.96]} rotation={[0, 0.36, 0]}>
        <primitive object={scenes.floorLamp} />
        <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.004, 0]} material={shadowMat}>
          <planeGeometry args={[0.52, 0.52]} />
        </mesh>
      </group>

      {/* 8. Architectural Travertine Corner Vessel */}
      <group ref={planterRef} position={[3.02, 0, -2.52]} scale={0.88}>
        <primitive object={scenes.planterUrn} />
        <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.004, 0]} material={shadowMat}>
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
