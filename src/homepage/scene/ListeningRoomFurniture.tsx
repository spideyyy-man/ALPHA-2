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

function applyFutureFurnitureMaterials(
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

      // 1. Technical Indigo-Frost Acoustic Rug
      if (matName.includes('rug_pile')) {
        return applyArchitecturalAmbience(
          new THREE.MeshStandardMaterial({
            map: textures.rugWeaveColor,
            bumpMap: textures.rugWeaveBump,
            bumpScale: 0.004,
            roughness: 0.92,
            metalness: 0.02,
            envMapIntensity: 0.34,
          }),
          { aoStrength: 0.48, giStrength: 0.16, cacheKey: 'future_furn_rug_pile' }
        );
      }

      if (matName.includes('rug_selvedge')) {
        return applyArchitecturalAmbience(
          new THREE.MeshStandardMaterial({
            color: '#17214A',
            normalMap: textures.fabricNormal,
            normalScale: new THREE.Vector2(0.32, 0.32),
            roughness: 0.88,
            metalness: 0.04,
            envMapIntensity: 0.32,
          }),
          { aoStrength: 0.46, giStrength: 0.14, cacheKey: 'future_furn_rug_border' }
        );
      }

      // 2. Selective Electric-Ultramarine Horizon Slit under Cantilevered Console
      if (matName.includes('console_slit')) {
        return new THREE.MeshStandardMaterial({
          color: '#E8ECF5',
          emissive: '#405CFF',
          emissiveIntensity: 1.15,
          roughness: 0.25,
          metalness: 0.10,
        });
      }

      if (matName.includes('joinery_gap')) {
        return new THREE.MeshStandardMaterial({
          color: '#080B1C',
          roughness: 0.94,
          metalness: 0.05,
        });
      }

      // 3. Satin Anodized Electric-Ultramarine Monolith Beam (Coffee Table Base)
      if (matName.includes('ultramarine_beam')) {
        return applyArchitecturalAmbience(
          new THREE.MeshPhysicalMaterial({
            color: '#3550E6',
            normalMap: textures.anodizedMicroNormal,
            roughnessMap: textures.anodizedRoughness,
            normalScale: new THREE.Vector2(0.12, 0.12),
            roughness: 0.32,
            metalness: 0.84,
            clearcoat: 0.28,
            clearcoatRoughness: 0.24,
            envMapIntensity: 0.95,
          }),
          { aoStrength: 0.40, giStrength: 0.16, cacheKey: 'future_furn_ultramarine' }
        );
      }

      // 4. Honed Ceramic-Frost Architectural Stone (Console Deck, Side Table Top, Coffee Drum)
      if (
        matName.includes('frost_stone') ||
        matName.includes('pietra_top') ||
        matName.includes('pietra_drum')
      ) {
        return applyArchitecturalAmbience(
          new THREE.MeshStandardMaterial({
            color: '#D8E0F0',
            map: textures.travertineColor,
            normalMap: textures.stoneNormal,
            normalScale: new THREE.Vector2(0.16, 0.16),
            roughness: 0.34,
            metalness: 0.14,
            envMapIntensity: 0.72,
          }),
          { aoStrength: 0.42, giStrength: 0.15, cacheKey: 'future_furn_frost_stone' }
        );
      }

      // 5. Sculpted Capsule Upholstery & Coordinated Future Cushions
      if (
        matName.includes('upholstery') ||
        matName.includes('cushion') ||
        matName.includes('fabric') ||
        matName.includes('boucle')
      ) {
        let baseHex = '#202E63'; // Deep Ultramarine-Navy technical bouclé capsule sofa
        let sheenHex = '#405CFF';
        if (matName.includes('warmgrey')) {
          baseHex = '#D2DCF0'; // Crisp Frost center lumbar bolster
          sheenHex = '#E8ECF5';
        } else if (matName.includes('umber')) {
          baseHex = '#7254DE'; // Spectral Violet asymmetric accent cushion
          sheenHex = '#9875FF';
        } else if (matName.includes('chair_boucle') || matName.includes('charcoal')) {
          baseHex = '#233669'; // Ion-Indigo lounge chair upholstery
          sheenHex = '#50D9E8';
        } else if (matName.includes('seam')) {
          baseHex = '#151F47';
          sheenHex = '#405CFF';
        }

        return applyArchitecturalAmbience(
          new THREE.MeshPhysicalMaterial({
            color: baseHex,
            normalMap: textures.fabricNormal,
            normalScale: new THREE.Vector2(0.42, 0.42),
            roughness: 0.88,
            metalness: 0.02,
            sheen: 0.46,
            sheenRoughness: 0.80,
            sheenColor: new THREE.Color(sheenHex),
            envMapIntensity: 0.36,
          }),
          { aoStrength: 0.48, giStrength: 0.16, cacheKey: 'future_furn_upholstery' }
        );
      }

      // 6. Luminous Optical Torus Halo on Twin-Blade Floor Lamp Totem
      if (matName.includes('alabaster') || matName.includes('shade') || matName.includes('halo')) {
        return new THREE.MeshStandardMaterial({
          color: '#E8ECF5',
          emissive: '#50D9E8',
          emissiveIntensity: 0.92,
          roughness: 0.24,
          metalness: 0.05,
          envMapIntensity: 0.35,
        });
      }

      // 7. Precision Brushed Frost-Titanium Sleds, Blades & Spines
      if (
        matName.includes('titanium') ||
        matName.includes('gunmetal') ||
        matName.includes('blade') ||
        matName.includes('stem') ||
        matName.includes('spine') ||
        matName.includes('bronze') ||
        matName.includes('alloy') ||
        matName.includes('steel') ||
        matName.includes('brass')
      ) {
        return new THREE.MeshStandardMaterial({
          color: '#9BA8C7',
          normalMap: textures.brushedAlloyNormal,
          roughnessMap: textures.brushedAlloyRoughness,
          normalScale: new THREE.Vector2(0.08, 0.08),
          roughness: 0.26,
          metalness: 0.88,
          envMapIntensity: 0.96,
        });
      }

      // 8. Sculptural Glazed Indigo-Cyan Architectural Vessel (Corner Urn)
      if (matName.includes('urn') || matName.includes('planter')) {
        return applyArchitecturalAmbience(
          new THREE.MeshPhysicalMaterial({
            color: '#263875',
            normalMap: textures.stoneNormal,
            normalScale: new THREE.Vector2(0.18, 0.18),
            roughness: 0.34,
            metalness: 0.26,
            clearcoat: 0.42,
            clearcoatRoughness: 0.22,
            envMapIntensity: 0.82,
          }),
          { aoStrength: 0.44, giStrength: 0.15, cacheKey: 'future_furn_vessel' }
        );
      }

      // 9. Satin Midnight-Indigo Polymer & Honed Sapphire Slab (Console Body, Sofa Cradle, Coffee Top)
      if (
        matName.includes('polymer') ||
        matName.includes('travertine') ||
        matName.includes('warmdark') ||
        matName.includes('pietra') ||
        matName.includes('stone') ||
        matName.includes('walnut') ||
        matName.includes('oak') ||
        matName.includes('shell')
      ) {
        return applyArchitecturalAmbience(
          new THREE.MeshPhysicalMaterial({
            color: '#19244F',
            map: textures.pietraMarbleColor,
            normalMap: textures.anodizedMicroNormal,
            normalScale: new THREE.Vector2(0.10, 0.10),
            roughness: 0.36,
            metalness: 0.38,
            clearcoat: 0.26,
            clearcoatRoughness: 0.28,
            envMapIntensity: 0.78,
          }),
          { aoStrength: 0.44, giStrength: 0.15, cacheKey: 'future_furn_midnight_polymer' }
        );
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
      rug: applyFutureFurnitureMaterials(rugGltf.scene, textures),
      sofa: applyFutureFurnitureMaterials(sofaGltf.scene, textures),
      console: applyFutureFurnitureMaterials(consoleGltf.scene, textures),
      coffee: applyFutureFurnitureMaterials(coffeeGltf.scene, textures),
      sideTable: applyFutureFurnitureMaterials(sideTableGltf.scene, textures),
      floorLamp: applyFutureFurnitureMaterials(floorLampGltf.scene, textures),
      loungeChair: applyFutureFurnitureMaterials(loungeChairGltf.scene, textures),
      planterUrn: applyFutureFurnitureMaterials(planterUrnGltf.scene, textures),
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

  // Part C3: Multi-Vector Collision-Free Overlapping Furniture Assembly w/ Physical Settling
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
      <group ref={rugRef} position={[0.0, 0, 0.46]}>
        <primitive object={scenes.rug} />
      </group>

      <group ref={consoleRef} position={[0.0, 0, -2.62]}>
        <primitive object={scenes.console} />
        <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.003, 0]} material={shadowMat}>
          <planeGeometry args={[3.05, 0.88]} />
        </mesh>
      </group>

      <group ref={sofaRef} position={[0.05, 0, 1.58]} rotation={[0, Math.PI, 0]}>
        <primitive object={scenes.sofa} />
        <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.019, 0]} material={shadowMat}>
          <planeGeometry args={[3.08, 1.34]} />
        </mesh>
      </group>

      <group ref={coffeeRef} position={[-0.18, 0, -0.22]}>
        <primitive object={scenes.coffee} />
        <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.019, 0]} material={shadowMat}>
          <planeGeometry args={[1.82, 1.14]} />
        </mesh>
      </group>

      <group ref={sideTableRef} position={[1.78, 0, 0.72]}>
        <primitive object={scenes.sideTable} />
        <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.019, 0]} material={shadowMat}>
          <planeGeometry args={[0.72, 0.72]} />
        </mesh>
      </group>

      <group ref={chairRef} position={[-1.92, 0, 0.38]} rotation={[0, 0.88, 0]} scale={0.84}>
        <primitive object={scenes.loungeChair} />
        <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.019, 0]} material={shadowMat}>
          <planeGeometry args={[1.12, 1.12]} />
        </mesh>
      </group>

      <group ref={lampRef} position={[2.14, 0, -0.36]} rotation={[0, 0.42, 0]} scale={0.88}>
        <primitive object={scenes.floorLamp} />
        <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.004, 0]} material={shadowMat}>
          <planeGeometry args={[0.58, 0.58]} />
        </mesh>
      </group>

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
