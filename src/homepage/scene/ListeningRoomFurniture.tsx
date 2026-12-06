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

/**
 * Norm Architects × Bang & Olufsen Contrast Collection Furniture Material Palette:
 * - Hand-Loomed Oatmeal & Cashmere Wool Rug (#B8AEA0) w/ Warm Taupe Linen Selvedge
 * - Curved Capsule Sofa in Raw Oatmeal Kvadrat Bouclé (#C6BDB0) cradled in Oiled Smoked Walnut
 * - Chalk Ivory (#DCD5C9) & Warm Terracotta-Umber (#7D5947) Accent Cushions
 * - Cantilevered Oiled Walnut & Honed Warm Limestone Credenza w/ 2700K Architectural Under-Glow
 * - Honed Dark Basalt & Warm Limestone Coffee Table on Oiled Walnut Beam
 * - Brushed Pewter-Titanium & Warm Translucent Alabaster Capsule Floor Luminaire
 */
function applyArchitecturalFurnitureMaterials(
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

      // 1. Hand-Loomed Oatmeal & Cashmere Acoustic Wool Rug
      if (matName.includes('rug_pile')) {
        return applyArchitecturalAmbience(
          new THREE.MeshStandardMaterial({
            map: textures.rugWeaveColor,
            bumpMap: textures.rugWeaveBump,
            bumpScale: 0.004,
            roughness: 0.94,
            metalness: 0.01,
            envMapIntensity: 0.34,
          }),
          { aoStrength: 0.48, giStrength: 0.16, cacheKey: 'arch_furn_rug_pile' }
        );
      }

      if (matName.includes('rug_selvedge')) {
        return applyArchitecturalAmbience(
          new THREE.MeshStandardMaterial({
            color: '#6E655B',
            normalMap: textures.fabricNormal,
            normalScale: new THREE.Vector2(0.32, 0.32),
            roughness: 0.90,
            metalness: 0.02,
            envMapIntensity: 0.30,
          }),
          { aoStrength: 0.46, giStrength: 0.14, cacheKey: 'arch_furn_rug_border' }
        );
      }

      // 2. Warm 2700K Architectural Linear Grazing Slit under Cantilevered Credenza
      if (matName.includes('console_slit')) {
        return new THREE.MeshStandardMaterial({
          color: '#F8ECD6',
          emissive: '#E8C38E',
          emissiveIntensity: 0.85,
          roughness: 0.32,
          metalness: 0.06,
        });
      }

      if (matName.includes('joinery_gap')) {
        return new THREE.MeshStandardMaterial({
          color: '#151311',
          roughness: 0.95,
          metalness: 0.04,
        });
      }

      // 3. Oiled Smoked Walnut Sculptural Beam (Coffee Table Structural Spine)
      if (matName.includes('ultramarine_beam')) {
        return applyArchitecturalAmbience(
          new THREE.MeshStandardMaterial({
            color: '#7A543B',
            map: textures.walnutColor,
            normalMap: textures.walnutNormal,
            roughnessMap: textures.walnutRoughness,
            normalScale: new THREE.Vector2(0.20, 0.20),
            roughness: 0.44,
            metalness: 0.04,
            envMapIntensity: 0.56,
          }),
          { aoStrength: 0.42, giStrength: 0.16, cacheKey: 'arch_furn_walnut_beam' }
        );
      }

      // 4. Honed Warm Limestone (Credenza Deck, Side Table Top, Coffee Drum)
      if (
        matName.includes('frost_stone') ||
        matName.includes('pietra_top') ||
        matName.includes('pietra_drum')
      ) {
        return applyArchitecturalAmbience(
          new THREE.MeshStandardMaterial({
            color: '#D2CABE',
            map: textures.travertineColor,
            normalMap: textures.stoneNormal,
            normalScale: new THREE.Vector2(0.18, 0.18),
            roughness: 0.58,
            metalness: 0.03,
            envMapIntensity: 0.52,
          }),
          { aoStrength: 0.44, giStrength: 0.15, cacheKey: 'arch_furn_limestone' }
        );
      }

      // 5. Kvadrat Bouclé & Natural Linen Upholstery
      if (
        matName.includes('upholstery') ||
        matName.includes('cushion') ||
        matName.includes('fabric') ||
        matName.includes('boucle')
      ) {
        let baseHex = '#C6BDB0'; // Raw Oatmeal / Cashmere Kvadrat Bouclé capsule sofa
        let sheenHex = '#E2DACD';
        if (matName.includes('warmgrey')) {
          baseHex = '#DCD5C9'; // Chalk Ivory lumbar bolster
          sheenHex = '#EFE9DF';
        } else if (matName.includes('umber')) {
          baseHex = '#7D5947'; // Warm Terracotta-Umber accent pillow
          sheenHex = '#A27863';
        } else if (matName.includes('chair_boucle') || matName.includes('charcoal')) {
          baseHex = '#968C80'; // Warm Stone-Greige lounge chair upholstery
          sheenHex = '#B8AEA2';
        } else if (matName.includes('seam')) {
          baseHex = '#8A8074';
          sheenHex = '#ABA195';
        }

        return applyArchitecturalAmbience(
          new THREE.MeshPhysicalMaterial({
            color: baseHex,
            normalMap: textures.fabricNormal,
            normalScale: new THREE.Vector2(0.42, 0.42),
            roughness: 0.90,
            metalness: 0.01,
            sheen: 0.36,
            sheenRoughness: 0.84,
            sheenColor: new THREE.Color(sheenHex),
            envMapIntensity: 0.32,
          }),
          { aoStrength: 0.48, giStrength: 0.16, cacheKey: 'arch_furn_upholstery' }
        );
      }

      // 6. Warm Translucent Honed Alabaster Capsule Diffuser on Floor Luminaire
      if (matName.includes('alabaster') || matName.includes('shade') || matName.includes('halo')) {
        return new THREE.MeshStandardMaterial({
          color: '#F4E8D4',
          emissive: '#E5B476',
          emissiveIntensity: 0.54,
          roughness: 0.62,
          metalness: 0.04,
          envMapIntensity: 0.32,
        });
      }

      // 7. Brushed Champagne-Bronze Caps & Accents
      if (matName.includes('bronze') || matName.includes('brass')) {
        return new THREE.MeshStandardMaterial({
          color: '#A8947A',
          normalMap: textures.brushedAlloyNormal,
          roughnessMap: textures.brushedAlloyRoughness,
          normalScale: new THREE.Vector2(0.08, 0.08),
          roughness: 0.30,
          metalness: 0.84,
          envMapIntensity: 0.88,
        });
      }

      // 8. Brushed Pewter-Titanium Sleds, Stems & Spines
      if (
        matName.includes('titanium') ||
        matName.includes('gunmetal') ||
        matName.includes('blade') ||
        matName.includes('stem') ||
        matName.includes('spine') ||
        matName.includes('alloy') ||
        matName.includes('steel')
      ) {
        return new THREE.MeshStandardMaterial({
          color: '#7E7870',
          normalMap: textures.brushedAlloyNormal,
          roughnessMap: textures.brushedAlloyRoughness,
          normalScale: new THREE.Vector2(0.08, 0.08),
          roughness: 0.30,
          metalness: 0.86,
          envMapIntensity: 0.88,
        });
      }

      // 9. Corner Honed Travertine Planter Vessel & Botanical Olive Foliage
      if (matName.includes('urn') || matName.includes('planter')) {
        return applyArchitecturalAmbience(
          new THREE.MeshStandardMaterial({
            color: '#A89D8F',
            map: textures.travertineColor,
            normalMap: textures.stoneNormal,
            normalScale: new THREE.Vector2(0.20, 0.20),
            roughness: 0.68,
            metalness: 0.04,
            envMapIntensity: 0.48,
          }),
          { aoStrength: 0.46, giStrength: 0.15, cacheKey: 'arch_furn_vessel' }
        );
      }

      if (matName.includes('foliage') || matName.includes('leaf') || matName.includes('plant')) {
        return new THREE.MeshStandardMaterial({
          color: '#434D3E',
          roughness: 0.82,
          metalness: 0.02,
          envMapIntensity: 0.32,
        });
      }

      if (matName.includes('soil') || matName.includes('earth') || matName.includes('bark')) {
        return new THREE.MeshStandardMaterial({
          color: '#26211D',
          roughness: 0.94,
          metalness: 0.02,
        });
      }

      // 10. Oiled Smoked Walnut Joinery (Credenza Body, Sofa Shell, Wood Bases)
      if (
        matName.includes('walnut') ||
        matName.includes('oak') ||
        matName.includes('shell') ||
        matName.includes('polymer')
      ) {
        return applyArchitecturalAmbience(
          new THREE.MeshStandardMaterial({
            color: '#78533A',
            map: textures.walnutColor,
            normalMap: textures.walnutNormal,
            roughnessMap: textures.walnutRoughness,
            normalScale: new THREE.Vector2(0.20, 0.20),
            roughness: 0.44,
            metalness: 0.04,
            envMapIntensity: 0.56,
          }),
          { aoStrength: 0.44, giStrength: 0.15, cacheKey: 'arch_furn_walnut_body' }
        );
      }

      // 11. Honed Dark Basalt Architectural Stone (Coffee Table Top, Lamp Plinth, Shadow Base)
      if (
        matName.includes('travertine') ||
        matName.includes('warmdark') ||
        matName.includes('pietra') ||
        matName.includes('stone')
      ) {
        return applyArchitecturalAmbience(
          new THREE.MeshStandardMaterial({
            color: '#292725',
            map: textures.pietraMarbleColor,
            normalMap: textures.stoneNormal,
            normalScale: new THREE.Vector2(0.16, 0.16),
            roughness: 0.54,
            metalness: 0.05,
            envMapIntensity: 0.58,
          }),
          { aoStrength: 0.46, giStrength: 0.14, cacheKey: 'arch_furn_dark_basalt' }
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
      rug: applyArchitecturalFurnitureMaterials(rugGltf.scene, textures),
      sofa: applyArchitecturalFurnitureMaterials(sofaGltf.scene, textures),
      console: applyArchitecturalFurnitureMaterials(consoleGltf.scene, textures),
      coffee: applyArchitecturalFurnitureMaterials(coffeeGltf.scene, textures),
      sideTable: applyArchitecturalFurnitureMaterials(sideTableGltf.scene, textures),
      floorLamp: applyArchitecturalFurnitureMaterials(floorLampGltf.scene, textures),
      loungeChair: applyArchitecturalFurnitureMaterials(loungeChairGltf.scene, textures),
      planterUrn: applyArchitecturalFurnitureMaterials(planterUrnGltf.scene, textures),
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

  // Silky-Smooth Hydraulic Furniture Choreography — Zero mid-air boolean pops, zero end-bounce twitches
  useFrame(() => {
    const p = liveTimeline.smoothedAssemblyProgress;

    const tConsole = evalStageProgress(p, 0.16, 0.64);
    const tRug = evalStageProgress(p, 0.18, 0.62);
    const tSofa = evalStageProgress(p, 0.24, 0.74);
    const tChair = evalStageProgress(p, 0.28, 0.76);
    const tCoffee = evalStageProgress(p, 0.32, 0.78);
    const tSide = evalStageProgress(p, 0.36, 0.80);
    const tLamp = evalStageProgress(p, 0.40, 0.84);
    const tPlanter = evalStageProgress(p, 0.42, 0.86);

    if (consoleRef.current) {
      const inv = 1 - tConsole;
      consoleRef.current.visible = tConsole > 0.001;
      consoleRef.current.position.set(0, -inv * 0.62, -2.62 - inv * 0.65);
      consoleRef.current.scale.setScalar(0.92 + 0.08 * tConsole);
      consoleRef.current.rotation.y = 0;
    }

    if (rugRef.current) {
      const inv = 1 - tRug;
      rugRef.current.visible = tRug > 0.001;
      rugRef.current.scale.set(0.76 + 0.24 * tRug, 1, Math.max(0.02, tRug));
      rugRef.current.position.set(0, -inv * 0.02, 0.46 + inv * 1.45);
    }

    if (sofaRef.current) {
      const inv = 1 - tSofa;
      sofaRef.current.visible = tSofa > 0.001;
      sofaRef.current.position.set(0.05, -inv * 0.08, 1.58 + inv * 2.85);
      sofaRef.current.rotation.y = Math.PI + inv * 0.04;
    }

    if (chairRef.current) {
      const inv = 1 - tChair;
      chairRef.current.visible = tChair > 0.001;
      chairRef.current.position.set(-1.92 - inv * 2.85, -inv * 0.06, 0.38 + inv * 0.65);
      chairRef.current.rotation.y = 0.88 - inv * 0.18;
    }

    if (coffeeRef.current) {
      const inv = 1 - tCoffee;
      coffeeRef.current.visible = tCoffee > 0.001;
      coffeeRef.current.position.set(-0.18 - inv * 2.65, -inv * 0.06, -0.22 + inv * 1.45);
      coffeeRef.current.rotation.y = inv * 0.08;
    }

    if (sideTableRef.current) {
      const inv = 1 - tSide;
      sideTableRef.current.visible = tSide > 0.001;
      sideTableRef.current.position.set(1.78 + inv * 2.65, -inv * 0.06, 0.72 + inv * 0.55);
    }

    if (lampRef.current) {
      const inv = 1 - tLamp;
      lampRef.current.visible = tLamp > 0.001;
      lampRef.current.position.set(2.14 + inv * 2.45, -inv * 0.08, -0.36 + inv * 0.40);
      lampRef.current.rotation.y = 0.42 + inv * 0.14;
    }

    if (planterRef.current) {
      const inv = 1 - tPlanter;
      planterRef.current.visible = tPlanter > 0.001;
      planterRef.current.position.set(3.18 + inv * 2.15, -inv * 0.08, -2.48 + inv * 0.35);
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
