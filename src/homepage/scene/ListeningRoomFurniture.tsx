import { useEffect, useMemo, useRef } from 'react';
import * as THREE from 'three';
import { useFrame } from '@react-three/fiber';
import { useGLTF } from '@react-three/drei';
import { RoomTextureSet } from '../../rendering/roomTextures';
import { applyArchitecturalAmbience } from '../../rendering/architecturalShader';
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
    mesh.castShadow = radius > 0.22;
    mesh.receiveShadow = true;

    const mats = Array.isArray(mesh.material) ? mesh.material : [mesh.material];
    const nextMats = mats.map((oldMat) => {
      const src = oldMat as THREE.MeshStandardMaterial;
      const matName = (src.name || mesh.name || '').toLowerCase();

      // 1. Hand-loomed Tibetan Wool & Raw Silk Mélange Rug
      if (matName.includes('rug_pile')) {
        return applyArchitecturalAmbience(
          new THREE.MeshStandardMaterial({
            map: textures.rugWeaveColor,
            bumpMap: textures.rugWeaveBump,
            bumpScale: 0.0045, // Subtle tactile wool weave — zero exaggerated bump!
            roughness: 0.95,
            metalness: 0.0,
            envMapIntensity: 0.30,
          }),
          { aoStrength: 0.52, giStrength: 0.16, cacheKey: 'furn_rug_pile' }
        );
      }

      if (matName.includes('rug_selvedge')) {
        return applyArchitecturalAmbience(
          new THREE.MeshStandardMaterial({
            color: '#2c2621',
            normalMap: textures.fabricNormal,
            normalScale: new THREE.Vector2(0.35, 0.35),
            roughness: 0.93,
            metalness: 0.0,
            envMapIntensity: 0.28,
          }),
          { aoStrength: 0.50, giStrength: 0.14, cacheKey: 'furn_rug_border' }
        );
      }

      // 2. Oiled Smoked Walnut Cabinetmaking (Credenza, Coffee Table Plinth, Side Table, Chair Arms)
      if (matName.includes('walnut') || matName.includes('oak') || matName.includes('shell')) {
        return applyArchitecturalAmbience(
          new THREE.MeshStandardMaterial({
            color: '#85583c',
            map: textures.walnutColor,
            normalMap: textures.walnutNormal,
            normalScale: new THREE.Vector2(0.30, 0.30),
            roughnessMap: textures.walnutRoughness,
            roughness: 0.42,
            metalness: 0.03,
            envMapIntensity: 0.74,
          }),
          { aoStrength: 0.44, giStrength: 0.15, cacheKey: 'furn_walnut' }
        );
      }

      if (matName.includes('joinery_gap')) {
        return new THREE.MeshStandardMaterial({
          color: '#0b0c0d',
          roughness: 0.96,
          metalness: 0.0,
        });
      }

      // 3. Designer Bouclé & Woven Upholstery w/ Cloth Sheen (Sofa, Cushions, Lounge Chair)
      if (
        matName.includes('upholstery') ||
        matName.includes('cushion') ||
        matName.includes('fabric') ||
        matName.includes('boucle')
      ) {
        let baseHex = '#574e46'; // Sumptuous dark taupe bouclé body
        if (matName.includes('warmgrey')) baseHex = '#62584f';
        else if (matName.includes('seam')) baseHex = '#433b34';
        else if (matName.includes('charcoal')) baseHex = '#292827';
        else if (matName.includes('umber')) baseHex = '#4c372a';
        else if (matName.includes('chair_boucle')) baseHex = '#5f554c';

        return applyArchitecturalAmbience(
          new THREE.MeshPhysicalMaterial({
            color: baseHex,
            normalMap: textures.fabricNormal,
            normalScale: new THREE.Vector2(0.45, 0.45),
            roughness: 0.94,
            metalness: 0.0,
            sheen: 0.36,
            sheenRoughness: 0.88,
            sheenColor: new THREE.Color('#7d7266'),
            envMapIntensity: 0.30,
          }),
          { aoStrength: 0.50, giStrength: 0.16, cacheKey: 'furn_upholstery' }
        );
      }

      // 4. Natural Honed Warm-Dark Stone & Travertine (Coffee Table Slab & Corner Vessel)
      if (matName.includes('warmdark') || matName.includes('travertine') || matName.includes('urn') || matName.includes('planter')) {
        return applyArchitecturalAmbience(
          new THREE.MeshStandardMaterial({
            color: matName.includes('urn') || matName.includes('planter') ? '#6e6459' : '#85796c',
            map: textures.travertineColor,
            normalMap: textures.stoneNormal,
            normalScale: new THREE.Vector2(0.24, 0.24),
            roughness: 0.66,
            metalness: 0.02,
            envMapIntensity: 0.50,
          }),
          { aoStrength: 0.46, giStrength: 0.15, cacheKey: 'furn_warm_stone' }
        );
      }

      // 5. Honed Pietra Dark Stone (Credenza Inset Tray, Side Table & Floor Lamp Base)
      if (matName.includes('pietra') || matName.includes('stone')) {
        return applyArchitecturalAmbience(
          new THREE.MeshStandardMaterial({
            map: textures.pietraMarbleColor,
            normalMap: textures.stoneNormal,
            normalScale: new THREE.Vector2(0.24, 0.24),
            roughness: 0.56,
            metalness: 0.05,
            envMapIntensity: 0.64,
          }),
          { aoStrength: 0.44, giStrength: 0.14, cacheKey: 'furn_pietra' }
        );
      }

      // 6. Warm Translucent Honed Alabaster / Parchment Floor Lamp Shade (never clipped pure white!)
      if (matName.includes('alabaster') || matName.includes('shade')) {
        return new THREE.MeshStandardMaterial({
          color: '#ddd0bc',
          emissive: '#dba96c',
          emissiveIntensity: 0.34,
          roughness: 0.84,
          metalness: 0.0,
          envMapIntensity: 0.22,
        });
      }

      // 7. Brushed Satin Gunmetal-Bronze Details
      if (matName.includes('gunmetal') || matName.includes('bronze') || matName.includes('alloy') || matName.includes('steel') || matName.includes('brass')) {
        return new THREE.MeshStandardMaterial({
          color: '#3c3e40',
          normalMap: textures.brushedAlloyNormal,
          roughnessMap: textures.brushedAlloyRoughness,
          normalScale: new THREE.Vector2(0.08, 0.08),
          roughness: 0.34,
          metalness: 0.86,
          envMapIntensity: 0.90,
        });
      }

      return src.clone();
    });

    mesh.material = Array.isArray(mesh.material) ? nextMats : nextMats[0];
  });
  return clone;
}

export function ListeningRoomFurniture({ textures }: ListeningRoomFurnitureProps) {
  const rugGltf = useGLTF('/models/room/residential_rug.glb');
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
      rug: applyResidentialFurnitureMaterials(rugGltf.scene, textures),
      sofa: applyResidentialFurnitureMaterials(sofaGltf.scene, textures),
      console: applyResidentialFurnitureMaterials(consoleGltf.scene, textures),
      coffee: applyResidentialFurnitureMaterials(coffeeGltf.scene, textures),
      sideTable: applyResidentialFurnitureMaterials(sideTableGltf.scene, textures),
      floorLamp: applyResidentialFurnitureMaterials(floorLampGltf.scene, textures),
      loungeChair: applyResidentialFurnitureMaterials(loungeChairGltf.scene, textures),
      planterUrn: applyResidentialFurnitureMaterials(planterUrnGltf.scene, textures),
    }),
    [
      rugGltf.scene,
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

  const shadowMat = useMemo(
    () =>
      new THREE.MeshBasicMaterial({
        map: textures.contactShadowDisc,
        transparent: true,
        opacity: 0.72,
        depthWrite: false,
        polygonOffset: true,
        polygonOffsetFactor: -1,
      }),
    [textures]
  );

  useEffect(() => {
    return () => {
      shadowMat.dispose();
    };
  }, [shadowMat]);

  // Stage C: Authored Collision-Free Overlapping Furniture Installation w/ Orientation & Physical Settling
  useFrame(() => {
    const p = liveTimeline.assemblyProgress;

    const tConsole = evalStageProgress(p, 0.24, 0.60);
    const tRug = evalStageProgress(p, 0.26, 0.58);
    const tSofa = evalStageProgress(p, 0.30, 0.68);
    const tChair = evalStageProgress(p, 0.34, 0.72);
    const tCoffee = evalStageProgress(p, 0.38, 0.74);
    const tSide = evalStageProgress(p, 0.42, 0.78);
    const tLamp = evalStageProgress(p, 0.44, 0.82);
    const tPlanter = evalStageProgress(p, 0.46, 0.84);

    if (consoleRef.current) {
      const inv = 1 - tConsole;
      const settle = tConsole > 0.86 ? -Math.sin(((tConsole - 0.86) / 0.14) * Math.PI) * 0.008 : 0;
      consoleRef.current.visible = p > 0.22;
      consoleRef.current.position.set(inv * 2.05, inv * 0.34 + settle, -2.62 + inv * 0.85);
      consoleRef.current.rotation.y = inv * -0.08;
    }

    if (rugRef.current) {
      const inv = 1 - tRug;
      rugRef.current.visible = p > 0.24;
      const sx = Math.max(0.12, tRug);
      rugRef.current.scale.set(0.62 + 0.38 * sx, 1, 0.28 + 0.72 * sx);
      rugRef.current.position.set(0, inv * -0.04, 0.46 + inv * 1.65);
    }

    if (sofaRef.current) {
      const inv = 1 - tSofa;
      const settle = tSofa > 0.86 ? -Math.sin(((tSofa - 0.86) / 0.14) * Math.PI) * 0.010 : 0;
      sofaRef.current.visible = p > 0.28;
      sofaRef.current.position.set(0.05 + inv * 0.95, inv * 0.26 + settle, 1.58 + inv * 1.95);
      sofaRef.current.rotation.y = Math.PI + inv * 0.10;
    }

    if (chairRef.current) {
      const inv = 1 - tChair;
      const settle = tChair > 0.86 ? -Math.sin(((tChair - 0.86) / 0.14) * Math.PI) * 0.007 : 0;
      chairRef.current.visible = p > 0.32;
      chairRef.current.position.set(-1.92 - inv * 1.55, inv * 0.28 + settle, 0.38 + inv * 0.95);
      chairRef.current.rotation.y = 0.88 - inv * 0.36;
    }

    if (coffeeRef.current) {
      const inv = 1 - tCoffee;
      const arc = Math.sin(tCoffee * Math.PI) * 0.12 * inv;
      const settle = tCoffee > 0.86 ? -Math.sin(((tCoffee - 0.86) / 0.14) * Math.PI) * 0.007 : 0;
      coffeeRef.current.visible = p > 0.36;
      coffeeRef.current.position.set(
        -0.18 - inv * 1.25,
        inv * 0.56 + arc + settle,
        -0.22 + inv * 0.95
      );
      coffeeRef.current.rotation.y = inv * 0.12;
    }

    if (sideTableRef.current) {
      const inv = 1 - tSide;
      const settle = tSide > 0.86 ? -Math.sin(((tSide - 0.86) / 0.14) * Math.PI) * 0.006 : 0;
      sideTableRef.current.visible = p > 0.40;
      sideTableRef.current.position.set(1.78 + inv * 1.45, inv * 0.38 + settle, 0.72 + inv * 0.65);
    }

    if (lampRef.current) {
      const inv = 1 - tLamp;
      lampRef.current.visible = p > 0.42;
      lampRef.current.position.set(2.14 + inv * 1.35, inv * 0.52, -0.36 + inv * 0.45);
      lampRef.current.rotation.y = 0.42 + inv * 0.25;
    }

    if (planterRef.current) {
      const inv = 1 - tPlanter;
      planterRef.current.visible = p > 0.44;
      planterRef.current.position.set(3.18 + inv * 0.95, inv * 0.38, -2.48 + inv * 0.65);
    }
  });

  return (
    <group name="listening-room-furniture">
      {/* 1. Sculpted 18mm Hand-Loomed Tibetan Wool Rug */}
      <group ref={rugRef} position={[0.0, 0, 0.46]}>
        <primitive object={scenes.rug} />
      </group>

      {/* 2. Integrated 2.80m Smoked Walnut 4-Panel Joinery Credenza (top exact y = 0.54m) */}
      <group ref={consoleRef} position={[0.0, 0, -2.62]}>
        <primitive object={scenes.console} />
        <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.003, 0]} material={shadowMat}>
          <planeGeometry args={[3.05, 0.88]} />
        </mesh>
      </group>

      {/* 3. Designer Tailored Taupe Bouclé Sofa w/ Welt Seams & Coordinated Cushions */}
      <group ref={sofaRef} position={[0.05, 0, 1.58]} rotation={[0, Math.PI, 0]}>
        <primitive object={scenes.sofa} />
        <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.019, 0]} material={shadowMat}>
          <planeGeometry args={[3.08, 1.34]} />
        </mesh>
      </group>

      {/* 4. Uncluttered Honed Warm-Dark Stone & Smoked Walnut Coffee Table (top exact y = 0.35m) */}
      <group ref={coffeeRef} position={[-0.18, 0, -0.22]}>
        <primitive object={scenes.coffee} />
        <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.019, 0]} material={shadowMat}>
          <planeGeometry args={[1.82, 1.14]} />
        </mesh>
      </group>

      {/* 5. Turned Smoked Walnut & Pietra Stone Side Pedestal (top exact y = 0.52m) */}
      <group ref={sideTableRef} position={[1.78, 0, 0.72]}>
        <primitive object={scenes.sideTable} />
        <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.019, 0]} material={shadowMat}>
          <planeGeometry args={[0.72, 0.72]} />
        </mesh>
      </group>

      {/* 6. Tailored Taupe Bouclé & Smoked Walnut Accent Lounge Chair */}
      <group ref={chairRef} position={[-1.92, 0, 0.38]} rotation={[0, 0.88, 0]} scale={0.84}>
        <primitive object={scenes.loungeChair} />
        <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.019, 0]} material={shadowMat}>
          <planeGeometry args={[1.12, 1.12]} />
        </mesh>
      </group>

      {/* 7. Practical Brushed Gunmetal & Warm Alabaster Architectural Floor Lamp */}
      <group ref={lampRef} position={[2.14, 0, -0.36]} rotation={[0, 0.42, 0]} scale={0.88}>
        <primitive object={scenes.floorLamp} />
        <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.004, 0]} material={shadowMat}>
          <planeGeometry args={[0.58, 0.58]} />
        </mesh>
      </group>

      {/* 8. Honed Stone Architectural Corner Vessel */}
      <group ref={planterRef} position={[3.18, 0, -2.48]} scale={0.84}>
        <primitive object={scenes.planterUrn} />
        <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.004, 0]} material={shadowMat}>
          <planeGeometry args={[0.88, 0.88]} />
        </mesh>
      </group>
    </group>
  );
}

useGLTF.preload('/models/room/residential_rug.glb');
useGLTF.preload('/models/room/residential_sofa.glb');
useGLTF.preload('/models/room/residential_console.glb');
useGLTF.preload('/models/room/residential_coffee_table.glb');
useGLTF.preload('/models/room/residential_side_table.glb');
useGLTF.preload('/models/room/residential_floor_lamp.glb');
useGLTF.preload('/models/lounge_chair.glb');
useGLTF.preload('/models/planter_urn.glb');
