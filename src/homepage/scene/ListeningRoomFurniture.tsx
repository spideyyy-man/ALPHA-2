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
    mesh.castShadow = radius > 0.26;
    mesh.receiveShadow = true;

    const mats = Array.isArray(mesh.material) ? mesh.material : [mesh.material];
    const nextMats = mats.map((oldMat) => {
      const m = (oldMat as THREE.MeshStandardMaterial).clone();
      const matName = (m.name || mesh.name || '').toLowerCase();

      if (matName.includes('walnut') || matName.includes('oak') || matName.includes('shell')) {
        // Rich oiled Dark American Walnut with authentic woodgrain & satin sheen
        m.color.set('#6e4b35');
        m.map = textures.walnutColor;
        m.normalMap = textures.walnutNormal;
        m.normalScale = new THREE.Vector2(0.32, 0.32);
        m.roughness = 0.46;
        m.metalness = 0.03;
        m.envMapIntensity = 0.65;
      } else if (matName.includes('espresso')) {
        // Deep warm espresso-cognac wool lumbar throw pillows
        m.color.set('#4c362a');
        m.normalMap = textures.fabricNormal;
        m.normalScale = new THREE.Vector2(0.45, 0.45);
        m.roughness = 0.91;
        m.metalness = 0.0;
        m.envMapIntensity = 0.32;
      } else if (
        matName.includes('fabric') ||
        matName.includes('cushion') ||
        matName.includes('boucle') ||
        matName.includes('oatmeal') ||
        matName.includes('sand')
      ) {
        // Warm Cashmere-Oatmeal Kvadrat bouclé upholstery (never chalk-white or cold grey)
        if (matName.includes('chair_boucle')) {
          m.color.set('#8f8273');
        }
        m.normalMap = textures.fabricNormal;
        m.normalScale = new THREE.Vector2(0.50, 0.50);
        m.roughness = 0.92;
        m.metalness = 0.0;
        m.envMapIntensity = 0.36;
      } else if (matName.includes('travertine') || matName.includes('limestone') || matName.includes('urn') || matName.includes('planter')) {
        // Veined Italian Roman Travertine
        m.color.set('#cfc5b7');
        m.map = textures.travertineColor;
        m.normalMap = textures.stoneNormal;
        m.normalScale = new THREE.Vector2(0.26, 0.26);
        m.roughness = 0.70;
        m.metalness = 0.02;
        m.envMapIntensity = 0.48;
      } else if (matName.includes('pietra') || matName.includes('stone')) {
        // Honed Pietra Charcoal Stone
        m.normalMap = textures.stoneNormal;
        m.normalScale = new THREE.Vector2(0.28, 0.28);
        m.roughness = 0.66;
        m.metalness = 0.04;
        m.envMapIntensity = 0.52;
      } else if (matName.includes('bronze') || matName.includes('alloy') || matName.includes('steel') || matName.includes('brass')) {
        m.normalMap = textures.brushedAlloyNormal;
        m.normalScale = new THREE.Vector2(0.08, 0.08);
        m.envMapIntensity = 0.88;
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
        normalScale: new THREE.Vector2(0.55, 0.55),
        roughness: 0.94,
        metalness: 0.0,
        envMapIntensity: 0.30,
      }),
    [textures]
  );

  const shadowMat = useMemo(
    () =>
      new THREE.MeshBasicMaterial({
        map: textures.contactShadowDisc,
        transparent: true,
        opacity: 0.64,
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

  // Gate 3: Authored non-colliding interior installation paths with smooth acceleration & physical settling
  useFrame(() => {
    const p = liveTimeline.assemblyProgress;

    const tRug = evalStageProgress(p, 0.24, 0.52);
    const tConsole = evalStageProgress(p, 0.28, 0.62);
    const tSofa = evalStageProgress(p, 0.34, 0.68);
    const tCoffee = evalStageProgress(p, 0.38, 0.72);
    const tSide = evalStageProgress(p, 0.42, 0.75);
    const tChair = evalStageProgress(p, 0.44, 0.78);
    const tLamp = evalStageProgress(p, 0.48, 0.82);

    if (rugRef.current) {
      rugRef.current.visible = p > 0.23;
      const sx = Math.max(0.01, tRug);
      rugRef.current.scale.set(0.25 + 0.75 * sx, 1, sx);
      rugRef.current.position.y = (1 - tRug) * -0.08;
    }

    if (consoleRef.current) {
      const inv = 1 - tConsole;
      const settle = tConsole > 0.86 ? -Math.sin(((tConsole - 0.86) / 0.14) * Math.PI) * 0.008 : 0;
      consoleRef.current.visible = p > 0.27;
      consoleRef.current.position.set(inv * 1.65, inv * 0.48 + settle, -2.58 + inv * 0.85);
    }

    if (sofaRef.current) {
      const inv = 1 - tSofa;
      const settle = tSofa > 0.86 ? -Math.sin(((tSofa - 0.86) / 0.14) * Math.PI) * 0.01 : 0;
      sofaRef.current.visible = p > 0.33;
      sofaRef.current.position.set(0.05 + inv * 0.85, inv * 0.36 + settle, 1.58 + inv * 2.10);
    }

    if (coffeeRef.current) {
      const inv = 1 - tCoffee;
      const settle = tCoffee > 0.86 ? -Math.sin(((tCoffee - 0.86) / 0.14) * Math.PI) * 0.006 : 0;
      coffeeRef.current.visible = p > 0.37;
      coffeeRef.current.position.set(-0.22 - inv * 1.05, inv * 0.52 + settle, -0.25 + inv * 0.95);
    }

    if (sideTableRef.current) {
      const inv = 1 - tSide;
      sideTableRef.current.visible = p > 0.41;
      sideTableRef.current.position.set(1.78 + inv * 1.35, inv * 0.48, 0.72 + inv * 0.55);
    }

    if (chairRef.current) {
      const inv = 1 - tChair;
      chairRef.current.visible = p > 0.43;
      chairRef.current.position.set(-1.92 - inv * 1.35, inv * 0.40, 0.38 + inv * 0.85);
      chairRef.current.rotation.y = 0.88 - inv * 0.32;
    }

    if (lampRef.current) {
      const inv = 1 - tLamp;
      lampRef.current.visible = p > 0.47;
      lampRef.current.position.set(2.26 + inv * 1.10, inv * 0.75, 0.96);
    }

    if (planterRef.current) {
      const inv = 1 - tLamp;
      planterRef.current.visible = p > 0.47;
      planterRef.current.position.set(3.02 + inv * 0.85, inv * 0.55, -2.52);
    }
  });

  return (
    <group name="listening-room-furniture">
      {/* 1. Woven Raw-Wool & Oatmeal-Jute Area Rug */}
      <group ref={rugRef} position={[0.0, 0, 0.48]}>
        <mesh position={[0, 0.005, 0]} receiveShadow material={rugMat}>
          <boxGeometry args={[4.05, 0.012, 3.25]} />
        </mesh>
      </group>

      {/* 2. Oiled Dark Walnut & Roman Travertine Media Console (top exact y = 0.54m) */}
      <group ref={consoleRef} position={[0.0, 0, -2.58]}>
        <primitive object={scenes.console} />
        <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.003, 0]} material={shadowMat}>
          <planeGeometry args={[2.95, 0.82]} />
        </mesh>
      </group>

      {/* 3. Low-Slung 3-Seat Cashmere-Oatmeal Bouclé Sofa + Espresso Pillows */}
      <group ref={sofaRef} position={[0.05, 0, 1.58]} rotation={[0, Math.PI, 0]}>
        <primitive object={scenes.sofa} />
        <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.012, 0]} material={shadowMat}>
          <planeGeometry args={[2.95, 1.28]} />
        </mesh>
      </group>

      {/* 4. Veined Roman Travertine & Dark Walnut Coffee Table (top exact y = 0.35m) */}
      <group ref={coffeeRef} position={[-0.22, 0, -0.25]}>
        <primitive object={scenes.coffee} />
        <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.012, 0]} material={shadowMat}>
          <planeGeometry args={[1.68, 1.08]} />
        </mesh>
      </group>

      {/* 5. Turned Dark Walnut & Pietra Stone Side Table (top exact y = 0.52m) */}
      <group ref={sideTableRef} position={[1.78, 0, 0.72]}>
        <primitive object={scenes.sideTable} />
        <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.012, 0]} material={shadowMat}>
          <planeGeometry args={[0.68, 0.68]} />
        </mesh>
      </group>

      {/* 6. Dark Walnut & Cashmere-Oatmeal Bouclé Accent Lounge Chair */}
      <group ref={chairRef} position={[-1.92, 0, 0.38]} rotation={[0, 0.88, 0]} scale={0.84}>
        <primitive object={scenes.loungeChair} />
        <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.012, 0]} material={shadowMat}>
          <planeGeometry args={[1.08, 1.08]} />
        </mesh>
      </group>

      {/* 7. Brushed Champagne-Bronze & Pietra Stone Reading Floor Lamp */}
      <group ref={lampRef} position={[2.26, 0, 0.96]} rotation={[0, 0.36, 0]}>
        <primitive object={scenes.floorLamp} />
        <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.004, 0]} material={shadowMat}>
          <planeGeometry args={[0.54, 0.54]} />
        </mesh>
      </group>

      {/* 8. Honed Roman Travertine Architectural Corner Vessel */}
      <group ref={planterRef} position={[3.02, 0, -2.52]} scale={0.88}>
        <primitive object={scenes.planterUrn} />
        <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.004, 0]} material={shadowMat}>
          <planeGeometry args={[0.85, 0.85]} />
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
