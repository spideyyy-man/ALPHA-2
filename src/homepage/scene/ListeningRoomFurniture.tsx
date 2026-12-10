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
 * ALPHA 2.0 — Future-Facing Architectural Pavilion Furniture Material System:
 * - Technical Frost-Silver Acoustic Bouclé Rug (#DCE3F0) contrasting Deep-Space Terra Sub
 * - Frost-Alabaster Kvadrat Bouclé Capsule Sofa (#E4E9F3) in Soft-Graphite Shell (#2B3548)
 *   with Selective Electric-Blue (#4263FF) & Soft-Graphite (#30394B) Accent Bolsters
 * - Honed Soft-Graphite Cantilevered Credenza (#232D40) contrasting Ceramic-Frost Arc Cinema Bar
 * - Honed Soft-Graphite Coffee Table (#252F43) on Satin Electric-Blue Spine (#4263FF)
 * - Honed Soft-Graphite & Brushed Titanium Side Pedestal contrasting Ceramic-Frost Iso-Dock
 * - Brushed Titanium & Dichroic Frost/Ion-Cyan Optical Floor Luminaire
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

      // 1. Technical Frost-Silver Acoustic Bouclé Rug
      if (matName.includes('rug_pile')) {
        return applyArchitecturalAmbience(
          new THREE.MeshStandardMaterial({
            map: textures.rugWeaveColor,
            bumpMap: textures.rugWeaveBump,
            bumpScale: 0.004,
            roughness: 0.90,
            metalness: 0.02,
            envMapIntensity: 0.48,
          }),
          { aoStrength: 0.38, giStrength: 0.20, cacheKey: 'future_furn_rug_pile' }
        );
      }

      if (matName.includes('rug_selvedge')) {
        return applyArchitecturalAmbience(
          new THREE.MeshStandardMaterial({
            color: '#6E7C95',
            normalMap: textures.fabricNormal,
            normalScale: new THREE.Vector2(0.28, 0.28),
            roughness: 0.86,
            metalness: 0.04,
            envMapIntensity: 0.40,
          }),
          { aoStrength: 0.38, giStrength: 0.16, cacheKey: 'future_furn_rug_border' }
        );
      }

      // 2. Controlled Ion-Cyan / Frost Linear Under-Glow under Cantilevered Credenza
      if (matName.includes('console_slit')) {
        return new THREE.MeshStandardMaterial({
          color: '#E9EDF5',
          emissive: '#26C6DA',
          emissiveIntensity: 0.92,
          roughness: 0.28,
          metalness: 0.06,
        });
      }

      if (matName.includes('joinery_gap')) {
        return new THREE.MeshStandardMaterial({
          color: '#0E1422',
          roughness: 0.92,
          metalness: 0.06,
        });
      }

      // 3. Satin Anodized Electric-Blue Sculptural Beam (Coffee Table Structural Spine)
      if (matName.includes('ultramarine_beam')) {
        return applyArchitecturalAmbience(
          new THREE.MeshStandardMaterial({
            color: '#4263FF',
            normalMap: textures.anodizedMicroNormal,
            roughnessMap: textures.anodizedRoughness,
            normalScale: new THREE.Vector2(0.06, 0.06),
            roughness: 0.32,
            metalness: 0.46,
            envMapIntensity: 0.92,
          }),
          { aoStrength: 0.36, giStrength: 0.18, cacheKey: 'future_furn_blue_beam' }
        );
      }

      // 4. Honed Soft-Graphite Architectural Decks (Credenza Deck, Side Table Top, Coffee Drum)
      //    Provides high contrast underneath Ceramic-Frost Arc Cinema Bar & Iso-Dock!
      if (
        matName.includes('frost_stone') ||
        matName.includes('pietra_top') ||
        matName.includes('pietra_drum')
      ) {
        return applyArchitecturalAmbience(
          new THREE.MeshStandardMaterial({
            color: '#FFFFFF',
            map: textures.pietraMarbleColor,
            normalMap: textures.stoneNormal,
            normalScale: new THREE.Vector2(0.14, 0.14),
            roughness: 0.48,
            metalness: 0.10,
            envMapIntensity: 0.68,
          }),
          { aoStrength: 0.38, giStrength: 0.18, cacheKey: 'future_furn_graphite_deck' }
        );
      }

      // 5. Cool Platinum-Frost Kvadrat Bouclé Upholstery & Deep Ultramarine Wool Accent Cushion
      if (
        matName.includes('upholstery') ||
        matName.includes('cushion') ||
        matName.includes('fabric') ||
        matName.includes('boucle')
      ) {
        let baseHex = '#C4CDDC'; // Sculpted Platinum-Frost Kvadrat Bouclé (never blown-out flat white)
        let sheenHex = '#E9EDF5';
        let useWeaveMap = true;
        if (matName.includes('warmgrey')) {
          baseHex = '#2D384D'; // Soft Graphite lumbar bolster
          sheenHex = '#5F6E88';
          useWeaveMap = false;
        } else if (matName.includes('umber')) {
          baseHex = '#2D4382'; // Deep Ultramarine Kvadrat wool accent pillow
          sheenHex = '#5C77CC';
          useWeaveMap = false;
        } else if (matName.includes('chair_boucle') || matName.includes('charcoal')) {
          baseHex = '#B8C2D4'; // Cool Silver-Stone lounge chair upholstery
          sheenHex = '#E1E7F2';
        } else if (matName.includes('seam')) {
          baseHex = '#8C98AE';
          sheenHex = '#C8D2E2';
          useWeaveMap = false;
        }

        return applyArchitecturalAmbience(
          new THREE.MeshPhysicalMaterial({
            color: baseHex,
            map: useWeaveMap ? textures.rugWeaveColor : undefined,
            bumpMap: useWeaveMap ? textures.rugWeaveBump : undefined,
            bumpScale: useWeaveMap ? 0.004 : 0,
            normalMap: textures.fabricNormal,
            normalScale: new THREE.Vector2(0.44, 0.44),
            roughness: 0.90,
            metalness: 0.01,
            sheen: 0.32,
            sheenRoughness: 0.82,
            sheenColor: new THREE.Color(sheenHex),
            envMapIntensity: 0.36,
          }),
          { aoStrength: 0.44, giStrength: 0.18, cacheKey: 'future_furn_upholstery' }
        );
      }

      // 6. Translucent Ceramic-Frost & Ion-Cyan Optical Capsule Diffuser on Floor Luminaire
      if (matName.includes('alabaster') || matName.includes('shade') || matName.includes('halo')) {
        return new THREE.MeshStandardMaterial({
          color: '#E9EDF5',
          emissive: '#6EDBE8',
          emissiveIntensity: 0.48,
          roughness: 0.44,
          metalness: 0.06,
          envMapIntensity: 0.46,
        });
      }

      // 7. Precision Brushed Titanium Caps, Stems, Sleds & Hardware (replaces all bronze/brass)
      if (
        matName.includes('bronze') ||
        matName.includes('brass') ||
        matName.includes('titanium') ||
        matName.includes('gunmetal') ||
        matName.includes('blade') ||
        matName.includes('stem') ||
        matName.includes('spine') ||
        matName.includes('alloy') ||
        matName.includes('steel')
      ) {
        return new THREE.MeshStandardMaterial({
          color: '#DCE3F0',
          normalMap: textures.brushedAlloyNormal,
          roughnessMap: textures.brushedAlloyRoughness,
          normalScale: new THREE.Vector2(0.08, 0.08),
          roughness: 0.24,
          metalness: 0.88,
          envMapIntensity: 1.04,
        });
      }

      // 8. Botanical Foliage & Soil (MUST match BEFORE 'planter' since material names are planter_foliage / planter_soil!)
      if (matName.includes('foliage') || matName.includes('leaf') || matName.includes('plant_leaf')) {
        return new THREE.MeshStandardMaterial({
          color: '#48605E',
          roughness: 0.78,
          metalness: 0.03,
          envMapIntensity: 0.38,
        });
      }

      if (matName.includes('soil') || matName.includes('earth') || matName.includes('bark')) {
        return new THREE.MeshStandardMaterial({
          color: '#1D2534',
          roughness: 0.92,
          metalness: 0.03,
        });
      }

      if (matName.includes('urn') || matName.includes('planter')) {
        return applyArchitecturalAmbience(
          new THREE.MeshStandardMaterial({
            color: '#DCE3F0',
            map: textures.travertineColor,
            normalMap: textures.stoneNormal,
            normalScale: new THREE.Vector2(0.10, 0.10),
            roughness: 0.56,
            metalness: 0.04,
            envMapIntensity: 0.56,
          }),
          { aoStrength: 0.38, giStrength: 0.18, cacheKey: 'future_furn_vessel' }
        );
      }

      // 9. Satin Soft-Graphite Architectural Shells (Credenza Body, Sofa Cradle, Structural Bases)
      if (
        matName.includes('walnut') ||
        matName.includes('oak') ||
        matName.includes('shell') ||
        matName.includes('polymer')
      ) {
        return applyArchitecturalAmbience(
          new THREE.MeshStandardMaterial({
            color: '#2F3A50',
            normalMap: textures.anodizedMicroNormal,
            roughnessMap: textures.anodizedRoughness,
            normalScale: new THREE.Vector2(0.06, 0.06),
            roughness: 0.40,
            metalness: 0.26,
            envMapIntensity: 0.72,
          }),
          { aoStrength: 0.38, giStrength: 0.16, cacheKey: 'future_furn_graphite_body' }
        );
      }

      // 10. Honed Soft-Graphite Stone (Coffee Table Top, Lamp Plinth, Shadow Base)
      if (
        matName.includes('travertine') ||
        matName.includes('warmdark') ||
        matName.includes('pietra') ||
        matName.includes('stone')
      ) {
        return applyArchitecturalAmbience(
          new THREE.MeshStandardMaterial({
            color: '#FFFFFF',
            map: textures.pietraMarbleColor,
            normalMap: textures.stoneNormal,
            normalScale: new THREE.Vector2(0.14, 0.14),
            roughness: 0.48,
            metalness: 0.10,
            envMapIntensity: 0.64,
          }),
          { aoStrength: 0.38, giStrength: 0.16, cacheKey: 'future_furn_graphite_stone' }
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
        opacity: 0.65,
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

  // Multi-Directional Hydraulic Furniture Assembly — Every piece enters from a distinct vector & settle angle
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

    // Cantilevered credenza rises & locks forward out of media bay
    if (consoleRef.current) {
      const inv = 1 - tConsole;
      consoleRef.current.visible = tConsole > 0.001;
      consoleRef.current.position.set(0, -inv * 0.68, -2.62 - inv * 0.78);
      consoleRef.current.scale.setScalar(0.92 + 0.08 * tConsole);
      consoleRef.current.rotation.y = 0;
    }

    // Technical Frost acoustic rug unfurls cleanly from foreground
    if (rugRef.current) {
      const inv = 1 - tRug;
      rugRef.current.visible = tRug > 0.001;
      rugRef.current.scale.set(0.76 + 0.24 * tRug, 1, Math.max(0.02, tRug));
      rugRef.current.position.set(0, -inv * 0.02, 0.46 + inv * 1.55);
    }

    // Capsule sofa glides in from rear-south axis
    if (sofaRef.current) {
      const inv = 1 - tSofa;
      sofaRef.current.visible = tSofa > 0.001;
      sofaRef.current.position.set(0.05, -inv * 0.10, 1.58 + inv * 3.10);
      sofaRef.current.rotation.y = Math.PI + inv * 0.06;
    }

    // Lounge chair enters diagonally from front-west with rotational settle
    if (chairRef.current) {
      const inv = 1 - tChair;
      chairRef.current.visible = tChair > 0.001;
      chairRef.current.position.set(-1.92 - inv * 2.95, inv * 0.16, 0.38 + inv * 0.85);
      chairRef.current.rotation.y = 0.88 - inv * 0.26;
    }

    // Coffee table glides in diagonally from south-west
    if (coffeeRef.current) {
      const inv = 1 - tCoffee;
      coffeeRef.current.visible = tCoffee > 0.001;
      coffeeRef.current.position.set(-0.18 - inv * 2.45, inv * 0.22, -0.22 + inv * 1.65);
      coffeeRef.current.rotation.y = inv * 0.14;
    }

    // Side pedestal enters horizontally from east
    if (sideTableRef.current) {
      const inv = 1 - tSide;
      sideTableRef.current.visible = tSide > 0.001;
      sideTableRef.current.position.set(1.78 + inv * 2.85, inv * 0.18, 0.72 + inv * 0.65);
    }

    // Optical floor luminaire descends & glides from north-east
    if (lampRef.current) {
      const inv = 1 - tLamp;
      lampRef.current.visible = tLamp > 0.001;
      lampRef.current.position.set(2.14 + inv * 2.35, inv * 0.85, -0.36 - inv * 0.55);
      lampRef.current.rotation.y = 0.42 + inv * 0.22;
    }

    // Architectural vessel enters from rear-east corner
    if (planterRef.current) {
      const inv = 1 - tPlanter;
      planterRef.current.visible = tPlanter > 0.001;
      planterRef.current.position.set(3.18 + inv * 2.25, inv * 0.35, -2.48 - inv * 0.65);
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
