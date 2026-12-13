import { useEffect, useMemo, useRef } from 'react';
import * as THREE from 'three';
import { useFrame } from '@react-three/fiber';
import { useGLTF } from '@react-three/drei';
import { RoomTextureSet } from '../../rendering/roomTextures';
import { applyArchitecturalAmbience } from '../../rendering/architecturalShader';
import { getOpticalHalationTexture } from '../../rendering/beveledGeometry';
import { evalStageProgress, liveTimeline } from '../timeline/assemblyController';

interface ListeningRoomFurnitureProps {
  textures: RoomTextureSet;
}

/**
 * ALPHA 2.0 — Photorealistic Kyoto-Gallery Architectural Pavilion Furniture Materials:
 * - Real Kvadrat woven fabric PBR maps (`fabricColor` + `fabricNormal` + `fabricRoughness`) on sofa & chairs
 *   (fixes the rug-border stripe bleed bug cleanly!)
 * - Real `stoneRoughness` + `stoneNormal` on honed basalt & limestone plinths/console
 * - Warm 2700K translucent alabaster diffuser on floor luminaire + subtle optical halation
 * - Full material disposal tracker to prevent VRAM leaks on unmount
 */
function applyArchitecturalFurnitureMaterials(
  root: THREE.Object3D,
  textures: RoomTextureSet,
  disposables: THREE.Material[]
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

      const track = <T extends THREE.Material>(m: T): T => {
        disposables.push(m);
        return m;
      };

      // 1. Warm Limestone Wool Bouclé Rug
      if (matName.includes('rug_pile')) {
        return track(
          applyArchitecturalAmbience(
            new THREE.MeshStandardMaterial({
              map: textures.rugWeaveColor,
              bumpMap: textures.rugWeaveBump,
              bumpScale: 0.004,
              roughnessMap: textures.fabricRoughness,
              roughness: 0.94,
              metalness: 0.0,
              envMapIntensity: 0.42,
            }),
            { aoStrength: 0.42, giStrength: 0.20 }
          )
        );
      }

      if (matName.includes('rug_selvedge')) {
        return track(
          applyArchitecturalAmbience(
            new THREE.MeshStandardMaterial({
              color: '#5B5E66',
              normalMap: textures.fabricNormal,
              roughnessMap: textures.fabricRoughness,
              normalScale: new THREE.Vector2(0.28, 0.28),
              roughness: 0.90,
              metalness: 0.0,
              envMapIntensity: 0.36,
            }),
            { aoStrength: 0.40, giStrength: 0.16 }
          )
        );
      }

      // 2. Restrained Warm Architectural Horizon Under-Glow under Cantilevered Credenza
      if (matName.includes('console_slit')) {
        return track(
          new THREE.MeshStandardMaterial({
            color: '#F5EFE6',
            emissive: '#FFE4C2',
            emissiveIntensity: 0.85,
            roughness: 0.28,
            metalness: 0.04,
          })
        );
      }

      if (matName.includes('joinery_gap')) {
        return track(
          new THREE.MeshStandardMaterial({
            color: '#0A0B0F',
            roughness: 0.94,
            metalness: 0.04,
          })
        );
      }

      // 3. Satin Anodized Dark-Cobalt Sculptural Beam (Coffee Table Spine — restrained 2% color accent)
      if (matName.includes('ultramarine_beam')) {
        return track(
          applyArchitecturalAmbience(
            new THREE.MeshPhysicalMaterial({
              color: '#2B42A8',
              normalMap: textures.anodizedMicroNormal,
              roughnessMap: textures.anodizedRoughness,
              normalScale: new THREE.Vector2(0.06, 0.06),
              roughness: 0.31,
              metalness: 0.82,
              anisotropy: 0.22,
              envMapIntensity: 1.05,
            }),
            { aoStrength: 0.38, giStrength: 0.18 }
          )
        );
      }

      // 4. Honed Basalt Architectural Decks (Credenza Deck, Side Table Top, Coffee Drum)
      if (
        matName.includes('frost_stone') ||
        matName.includes('pietra_top') ||
        matName.includes('pietra_drum')
      ) {
        return track(
          applyArchitecturalAmbience(
            new THREE.MeshStandardMaterial({
              color: '#F4F5F7',
              map: textures.pietraMarbleColor,
              normalMap: textures.stoneNormal,
              roughnessMap: textures.stoneRoughness,
              normalScale: new THREE.Vector2(0.15, 0.15),
              roughness: 0.56,
              metalness: 0.05,
              envMapIntensity: 0.64,
            }),
            { aoStrength: 0.40, giStrength: 0.18 }
          )
        );
      }

      // 5. Real Kvadrat Woven Bouclé Upholstery (fabricColor + fabricNormal + fabricRoughness — ZERO rug stripe!)
      if (
        matName.includes('upholstery') ||
        matName.includes('cushion') ||
        matName.includes('fabric') ||
        matName.includes('boucle')
      ) {
        let baseHex = '#D2CFC8'; // Warm Museum Stone Bouclé
        let sheenHex = '#EFECE6';
        if (matName.includes('warmgrey')) {
          baseHex = '#2C2F36'; // Charcoal Felt lumbar bolster
          sheenHex = '#626875';
        } else if (matName.includes('umber')) {
          baseHex = '#2B3B6B'; // Deep Midnight Indigo wool accent cushion
          sheenHex = '#5B70B0';
        } else if (matName.includes('chair_boucle') || matName.includes('charcoal')) {
          baseHex = '#C6C3BC'; // Warm Travertine Wool lounge chair
          sheenHex = '#E8E5DE';
        } else if (matName.includes('seam')) {
          baseHex = '#7F838C';
          sheenHex = '#B8BCC4';
        }

        return track(
          applyArchitecturalAmbience(
            new THREE.MeshPhysicalMaterial({
              color: baseHex,
              normalMap: textures.fabricNormal,
              roughnessMap: textures.fabricRoughness,
              normalScale: new THREE.Vector2(0.46, 0.46),
              roughness: 0.94,
              metalness: 0.0,
              sheen: 0.45,
              sheenRoughness: 0.82,
              sheenColor: new THREE.Color(sheenHex),
              envMapIntensity: 0.34,
            }),
            { aoStrength: 0.46, giStrength: 0.18 }
          )
        );
      }

      // 6. Warm 2700K Honed Translucent Alabaster Luminaire Diffuser
      if (matName.includes('alabaster') || matName.includes('shade') || matName.includes('halo')) {
        return track(
          new THREE.MeshPhysicalMaterial({
            color: '#F5EDE0',
            emissive: '#FFD099',
            emissiveIntensity: 0.72,
            roughness: 0.46,
            metalness: 0.0,
            sheen: 0.2,
            envMapIntensity: 0.44,
          })
        );
      }

      // 7. CNC-Brushed Titanium Hardware, Sleds, Stems & Caps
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
        return track(
          new THREE.MeshPhysicalMaterial({
            color: '#D4D9E2',
            normalMap: textures.brushedAlloyNormal,
            roughnessMap: textures.brushedAlloyRoughness,
            normalScale: new THREE.Vector2(0.08, 0.08),
            roughness: 0.24,
            metalness: 0.92,
            anisotropy: 0.65,
            envMapIntensity: 1.18,
          })
        );
      }

      // 8. Botanical Olive-Sage Foliage & Dark Mineral Soil (matched before 'planter'!)
      if (matName.includes('foliage') || matName.includes('leaf') || matName.includes('plant_leaf')) {
        return track(
          new THREE.MeshStandardMaterial({
            color: '#3D524A',
            roughness: 0.76,
            metalness: 0.0,
            envMapIntensity: 0.34,
          })
        );
      }

      if (matName.includes('soil') || matName.includes('earth') || matName.includes('bark')) {
        return track(
          new THREE.MeshStandardMaterial({
            color: '#191B20',
            roughness: 0.94,
            metalness: 0.0,
          })
        );
      }

      if (matName.includes('urn') || matName.includes('planter')) {
        return track(
          applyArchitecturalAmbience(
            new THREE.MeshStandardMaterial({
              color: '#E6E3DC',
              map: textures.travertineColor,
              normalMap: textures.stoneNormal,
              roughnessMap: textures.stoneRoughness,
              normalScale: new THREE.Vector2(0.11, 0.11),
              roughness: 0.70,
              metalness: 0.0,
              envMapIntensity: 0.48,
            }),
            { aoStrength: 0.40, giStrength: 0.18 }
          )
        );
      }

      // 9. Smoked Charcoal Architectural Walnut & Composite Carcass (Credenza Body, Sofa Cradle)
      if (
        matName.includes('walnut') ||
        matName.includes('oak') ||
        matName.includes('shell') ||
        matName.includes('polymer')
      ) {
        return track(
          applyArchitecturalAmbience(
            new THREE.MeshStandardMaterial({
              color: '#3A3836',
              map: textures.walnutColor,
              normalMap: textures.walnutNormal,
              roughnessMap: textures.walnutRoughness,
              normalScale: new THREE.Vector2(0.18, 0.18),
              roughness: 0.56,
              metalness: 0.04,
              envMapIntensity: 0.58,
            }),
            { aoStrength: 0.42, giStrength: 0.16 }
          )
        );
      }

      // 10. Honed Architectural Basalt Stone
      if (
        matName.includes('travertine') ||
        matName.includes('warmdark') ||
        matName.includes('pietra') ||
        matName.includes('stone')
      ) {
        return track(
          applyArchitecturalAmbience(
            new THREE.MeshStandardMaterial({
              color: '#F2F3F5',
              map: textures.pietraMarbleColor,
              normalMap: textures.stoneNormal,
              roughnessMap: textures.stoneRoughness,
              normalScale: new THREE.Vector2(0.15, 0.15),
              roughness: 0.56,
              metalness: 0.05,
              envMapIntensity: 0.62,
            }),
            { aoStrength: 0.40, giStrength: 0.16 }
          )
        );
      }

      return track(src.clone());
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

  const halationTex = useMemo(() => getOpticalHalationTexture(), []);

  const built = useMemo(() => {
    const disposables: THREE.Material[] = [];
    const scenes = {
      rug: applyArchitecturalFurnitureMaterials(rugGltf.scene, textures, disposables),
      sofa: applyArchitecturalFurnitureMaterials(sofaGltf.scene, textures, disposables),
      console: applyArchitecturalFurnitureMaterials(consoleGltf.scene, textures, disposables),
      coffee: applyArchitecturalFurnitureMaterials(coffeeGltf.scene, textures, disposables),
      sideTable: applyArchitecturalFurnitureMaterials(sideTableGltf.scene, textures, disposables),
      floorLamp: applyArchitecturalFurnitureMaterials(floorLampGltf.scene, textures, disposables),
      loungeChair: applyArchitecturalFurnitureMaterials(loungeChairGltf.scene, textures, disposables),
      planterUrn: applyArchitecturalFurnitureMaterials(planterUrnGltf.scene, textures, disposables),
    };
    return { scenes, disposables };
  }, [
    rugGltf.scene,
    sofaGltf.scene,
    consoleGltf.scene,
    coffeeGltf.scene,
    sideTableGltf.scene,
    floorLampGltf.scene,
    loungeChairGltf.scene,
    planterUrnGltf.scene,
    textures,
  ]);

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
      built.disposables.forEach((m) => m.dispose());
    };
  }, [shadowMat, built]);

  // Multi-Directional Monotonic Mass-Calibrated Furniture Assembly
  useFrame(() => {
    const p = liveTimeline.assemblyProgress;

    const tConsole = evalStageProgress(p, 0.16, 0.64, 'heavy');
    const tRug = evalStageProgress(p, 0.18, 0.62, 'medium');
    const tSofa = evalStageProgress(p, 0.24, 0.74, 'heavy');
    const tChair = evalStageProgress(p, 0.28, 0.76, 'medium');
    const tCoffee = evalStageProgress(p, 0.32, 0.78, 'medium');
    const tSide = evalStageProgress(p, 0.36, 0.80, 'light');
    const tLamp = evalStageProgress(p, 0.40, 0.84, 'light');
    const tPlanter = evalStageProgress(p, 0.42, 0.86, 'medium');

    if (consoleRef.current) {
      const inv = 1 - tConsole;
      consoleRef.current.visible = tConsole > 0.001;
      consoleRef.current.position.set(0, -inv * 0.68, -2.62 - inv * 0.78);
      consoleRef.current.scale.setScalar(0.92 + 0.08 * tConsole);
      consoleRef.current.rotation.y = 0;
    }

    if (rugRef.current) {
      const inv = 1 - tRug;
      rugRef.current.visible = tRug > 0.001;
      rugRef.current.scale.set(0.76 + 0.24 * tRug, 1, Math.max(0.02, tRug));
      rugRef.current.position.set(0, -inv * 0.02, 0.46 + inv * 1.55);
    }

    if (sofaRef.current) {
      const inv = 1 - tSofa;
      sofaRef.current.visible = tSofa > 0.001;
      sofaRef.current.position.set(0.05, -inv * 0.10, 1.58 + inv * 3.10);
      sofaRef.current.rotation.y = Math.PI + inv * 0.06;
    }

    if (chairRef.current) {
      const inv = 1 - tChair;
      chairRef.current.visible = tChair > 0.001;
      chairRef.current.position.set(-1.92 - inv * 2.95, inv * 0.16, 0.38 + inv * 0.85);
      chairRef.current.rotation.y = 0.88 - inv * 0.26;
    }

    if (coffeeRef.current) {
      const inv = 1 - tCoffee;
      coffeeRef.current.visible = tCoffee > 0.001;
      coffeeRef.current.position.set(-0.18 - inv * 2.45, inv * 0.22, -0.22 + inv * 1.65);
      coffeeRef.current.rotation.y = inv * 0.14;
    }

    if (sideTableRef.current) {
      const inv = 1 - tSide;
      sideTableRef.current.visible = tSide > 0.001;
      sideTableRef.current.position.set(1.78 + inv * 2.85, inv * 0.18, 0.72 + inv * 0.65);
    }

    if (lampRef.current) {
      const inv = 1 - tLamp;
      lampRef.current.visible = tLamp > 0.001;
      lampRef.current.position.set(2.14 + inv * 2.35, inv * 0.85, -0.36 - inv * 0.55);
      lampRef.current.rotation.y = 0.42 + inv * 0.22;
    }

    if (planterRef.current) {
      const inv = 1 - tPlanter;
      planterRef.current.visible = tPlanter > 0.001;
      planterRef.current.position.set(3.18 + inv * 2.25, inv * 0.35, -2.48 - inv * 0.65);
    }
  });

  return (
    <group name="listening-room-furniture">
      <group ref={rugRef} position={[0.0, 0, 0.46]}>
        <primitive object={built.scenes.rug} />
      </group>

      <group ref={consoleRef} position={[0.0, 0, -2.62]}>
        <primitive object={built.scenes.console} />
        <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.003, 0]} material={shadowMat}>
          <planeGeometry args={[3.05, 0.88]} />
        </mesh>
      </group>

      <group ref={sofaRef} position={[0.05, 0, 1.58]} rotation={[0, Math.PI, 0]}>
        <primitive object={built.scenes.sofa} />
        <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.019, 0]} material={shadowMat}>
          <planeGeometry args={[3.08, 1.34]} />
        </mesh>
      </group>

      <group ref={coffeeRef} position={[-0.18, 0, -0.22]}>
        <primitive object={built.scenes.coffee} />
        <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.019, 0]} material={shadowMat}>
          <planeGeometry args={[1.82, 1.14]} />
        </mesh>
      </group>

      <group ref={sideTableRef} position={[1.78, 0, 0.72]}>
        <primitive object={built.scenes.sideTable} />
        <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.019, 0]} material={shadowMat}>
          <planeGeometry args={[0.72, 0.72]} />
        </mesh>
      </group>

      <group ref={chairRef} position={[-1.92, 0, 0.38]} rotation={[0, 0.88, 0]} scale={0.84}>
        <primitive object={built.scenes.loungeChair} />
        <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.019, 0]} material={shadowMat}>
          <planeGeometry args={[1.12, 1.12]} />
        </mesh>
      </group>

      <group ref={lampRef} position={[2.14, 0, -0.36]} rotation={[0, 0.42, 0]} scale={0.88}>
        <primitive object={built.scenes.floorLamp} />
        {/* Soft warm alabaster optical halation glow */}
        <sprite position={[0, 1.62, 0]} scale={[0.72, 0.72, 1]}>
          <spriteMaterial
            map={halationTex}
            color="#FFD5A3"
            transparent
            opacity={0.34}
            depthWrite={false}
            blending={THREE.AdditiveBlending}
          />
        </sprite>
        <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.004, 0]} material={shadowMat}>
          <planeGeometry args={[0.58, 0.58]} />
        </mesh>
      </group>

      <group ref={planterRef} position={[3.18, 0, -2.48]} scale={0.84}>
        <primitive object={built.scenes.planterUrn} />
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
