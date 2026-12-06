import * as THREE from 'three';
import { FinishId, FINISH_SWATCHES } from '../catalog/products';
import { mergeSceneByMaterial } from './mergeModelByMaterial';
import { RoomTextureSet } from './roomTextures';

export interface BuiltHardwareRig {
  clonedScene: THREE.Group;
  localCenter: [number, number, number];
  localSize: [number, number, number];
  minY: number;
  chassisMat: THREE.MeshPhysicalMaterial;
  secondaryMat: THREE.MeshPhysicalMaterial;
  baffleMat: THREE.MeshPhysicalMaterial;
  trimMat: THREE.MeshPhysicalMaterial;
  slitMat: THREE.MeshStandardMaterial;
  dispose: () => void;
}

/**
 * ALPHA 2.0 — Marshall / JBL / Klipsch / Sonos Authentic Speaker Material Pipeline:
 * - `chassisMat`: Pebbled Tolex leatherette vinyl (`Monolith 01`, `Pulse Go`, `Iso-Dock`),
 *                 rugged matte stage polymer (`Titan 800`, `Nomad Pro`), or satin architectural shell (`Arc`, `Terra Sub`)
 * - `secondaryMat`: Oiled Smoked Walnut cabinet veneer / tactile silicone handle grip accent
 * - `fretGrilleMat`: Salt-and-pepper woven amplifier fret cloth (`Monolith 01`, `Nomad Pro`)
 * - `perfGrilleMat`: Micro-perforated hexagonal acoustic steel mesh (`Arc Cinema Bar`, `Titan 800`, `Pulse Go`)
 * - `trimMat`: Cold-rolled Brushed Marshall Brass / Champagne-Gold (`#CCA662`) for control plates, knobs, piping & badges
 * - `spunCopperMat`: Ribbed spun-copper / cerametallic woofer cone (`Reference Duo`, `Titan 800`, `Nomad Pro` radiators)
 */
export function buildManufacturedProductScene(
  sourceScene: THREE.Group,
  productId: string,
  textures: RoomTextureSet
): BuiltHardwareRig {
  const isTolexCabinet =
    productId === 'alpha-monolith-01' ||
    productId === 'alpha-pulse-mini' ||
    productId === 'alpha-iso-dock';
  const isSmoothSubOrBar =
    productId === 'alpha-terra-sub' || productId === 'alpha-arc-atmos';
  const isWoodMonitor = productId === 'alpha-studio-duo';
  const isWovenPortable = productId === 'alpha-nomad-pro';

  // 1. Primary Speaker Enclosure (Pebbled Tolex vs Wood Veneer vs Ballistic Mesh vs Satin Shell)
  const chassis = new THREE.MeshPhysicalMaterial({
    color: '#1C1B1A',
    map: isWoodMonitor ? textures.walnutColor : undefined,
    normalMap: isWoodMonitor
      ? textures.walnutNormal
      : isWovenPortable
        ? textures.fretGrilleNormal
        : isTolexCabinet
          ? textures.tolexNormal
          : textures.anodizedMicroNormal,
    roughnessMap: isWoodMonitor
      ? textures.walnutRoughness
      : isTolexCabinet || isWovenPortable
        ? undefined
        : textures.anodizedRoughness,
    normalScale: new THREE.Vector2(
      isWovenPortable ? 0.56 : isTolexCabinet ? 0.34 : isWoodMonitor ? 0.22 : 0.06,
      isWovenPortable ? 0.56 : isTolexCabinet ? 0.34 : isWoodMonitor ? 0.22 : 0.06
    ),
    roughness: isWovenPortable ? 0.80 : isTolexCabinet ? 0.68 : isSmoothSubOrBar ? 0.32 : 0.46,
    metalness: isWovenPortable || isTolexCabinet || isWoodMonitor ? 0.05 : 0.16,
    clearcoat: productId === 'alpha-terra-sub' ? 0.28 : isWoodMonitor ? 0.12 : 0.06,
    clearcoatRoughness: 0.32,
    envMapIntensity: isWovenPortable ? 0.42 : isTolexCabinet ? 0.58 : 0.82,
  });

  // 2. Oiled Walnut Studio Cabinet Veneer / Tactile Grip Accent
  const secondary = new THREE.MeshPhysicalMaterial({
    color: '#6E4C36',
    map: productId === 'alpha-nomad-pro' ? undefined : textures.walnutColor,
    normalMap:
      productId === 'alpha-nomad-pro' ? textures.tolexNormal : textures.walnutNormal,
    roughnessMap:
      productId === 'alpha-nomad-pro' ? undefined : textures.walnutRoughness,
    normalScale: new THREE.Vector2(0.24, 0.24),
    roughness: productId === 'alpha-nomad-pro' ? 0.64 : 0.44,
    metalness: 0.06,
    clearcoat: 0.10,
    clearcoatRoughness: 0.38,
    envMapIntensity: 0.68,
  });

  // 3. Matte-Black Acoustic Baffle, Horn Throat & Rear Amplifier Plate
  const baffle = new THREE.MeshPhysicalMaterial({
    color: '#151413',
    normalMap: textures.anodizedMicroNormal,
    roughnessMap: textures.anodizedRoughness,
    normalScale: new THREE.Vector2(0.06, 0.06),
    roughness: 0.68,
    metalness: 0.18,
    clearcoat: 0.04,
    envMapIntensity: 0.44,
  });

  // 4. Cold-Rolled Brushed Marshall Brass / Champagne-Gold Hardware (Control Decks, Knurled Knobs, Piping, Badges)
  const trim = new THREE.MeshPhysicalMaterial({
    color: '#CFA968',
    normalMap: textures.brushedAlloyNormal,
    roughnessMap: textures.brushedAlloyRoughness,
    normalScale: new THREE.Vector2(0.11, 0.11),
    roughness: 0.25,
    metalness: 0.91,
    clearcoat: 0.10,
    clearcoatRoughness: 0.24,
    envMapIntensity: 1.18,
  });

  // 5. Salt-and-Pepper Woven Amplifier Fret Grille Cloth (Marshall / JBL Ballistic Mesh)
  const fretGrilleMat = new THREE.MeshPhysicalMaterial({
    color: '#B8B0A2',
    map: textures.fretGrilleColor,
    normalMap: textures.fretGrilleNormal,
    normalScale: new THREE.Vector2(0.62, 0.62),
    roughness: 0.86,
    metalness: 0.06,
    sheen: 0.34,
    sheenRoughness: 0.80,
    sheenColor: new THREE.Color('#D8CEBE'),
    envMapIntensity: 0.38,
  });

  // 6. Micro-Perforated Acoustic Steel Speaker Grille (Arc Cinema Bar / PartyBox Titan 800 / Emberton Pulse Go)
  const perfGrilleMat = new THREE.MeshPhysicalMaterial({
    color: '#484643',
    map: textures.perfGrilleColor,
    normalMap: textures.perfGrilleNormal,
    normalScale: new THREE.Vector2(0.58, 0.58),
    roughness: 0.46,
    metalness: 0.68,
    envMapIntensity: 0.76,
  });

  // 7. Spun-Copper / Cerametallic Ribbed Woofer Cone & Passive Radiator Disc
  const spunCopperMat = new THREE.MeshPhysicalMaterial({
    color: '#C88954',
    normalMap: textures.driverConeNormal,
    roughnessMap: textures.driverConeRoughness,
    normalScale: new THREE.Vector2(0.24, 0.24),
    roughness: 0.28,
    metalness: 0.88,
    clearcoat: 0.10,
    envMapIntensity: 1.12,
    side: THREE.DoubleSide,
  });

  // 8. Pressed Carbon-Pulp Acoustic Woofer Cone
  const coneMat = new THREE.MeshPhysicalMaterial({
    color: '#1E1D1C',
    normalMap: textures.driverConeNormal,
    roughnessMap: textures.driverConeRoughness,
    normalScale: new THREE.Vector2(0.22, 0.22),
    roughness: 0.54,
    metalness: 0.18,
    envMapIntensity: 0.52,
    side: THREE.DoubleSide,
  });

  // 9. Molded Silicone Bumper Caps, Elastomer Surrounds & Non-Slip Feet
  const rubberMat = new THREE.MeshStandardMaterial({
    color: '#161514',
    normalMap: textures.anodizedMicroNormal,
    normalScale: new THREE.Vector2(0.08, 0.08),
    roughness: 0.86,
    metalness: 0.03,
    envMapIntensity: 0.24,
  });

  // 10. Brushed Forged Gunmetal / Aluminum Structural Handle & Bolts
  const forgedMetalMat = new THREE.MeshStandardMaterial({
    color: '#7A756E',
    normalMap: textures.brushedAlloyNormal,
    roughnessMap: textures.brushedAlloyRoughness,
    normalScale: new THREE.Vector2(0.10, 0.10),
    roughness: 0.30,
    metalness: 0.88,
    envMapIntensity: 0.96,
  });

  // 11. Gold-Plated Pogo Contacts
  const contactPinMat = new THREE.MeshPhysicalMaterial({
    color: '#E5C16C',
    normalMap: textures.brushedAlloyNormal,
    roughness: 0.20,
    metalness: 0.95,
    envMapIntensity: 1.2,
  });

  // 12. Warm Amber Power Jewel / PartyBox Figure-8 Light-Guide Ring / Battery LEDs
  const slitMat = new THREE.MeshStandardMaterial({
    color: '#FBE3B8',
    emissive: '#EEAD52',
    emissiveIntensity: 0.95,
    roughness: 0.26,
    metalness: 0.0,
  });

  const extraMats: THREE.Material[] = [
    fretGrilleMat,
    perfGrilleMat,
    spunCopperMat,
    coneMat,
    rubberMat,
    forgedMetalMat,
    contactPinMat,
  ];

  const merged = mergeSceneByMaterial(sourceScene, (mesh) => {
    const srcMat = (Array.isArray(mesh.material)
      ? mesh.material[0]
      : mesh.material) as THREE.MeshStandardMaterial;
    const matName = (srcMat?.name ?? '').toLowerCase();
    const meshName = (mesh.name ?? '').toLowerCase();
    const tag = `${matName} ${meshName}`;

    if (tag.includes('led') || tag.includes('light_guide') || tag.includes('jewel')) {
      return slitMat;
    }
    if (tag.includes('pin_pogo') || tag.includes('pin_gold')) {
      return contactPinMat;
    }
    if (tag.includes('fret_grille') || tag.includes('woven_grille')) {
      return fretGrilleMat;
    }
    if (tag.includes('perf_grille')) {
      return perfGrilleMat;
    }
    if (tag.includes('spun_copper')) {
      return spunCopperMat;
    }
    if (tag.includes('forged_metal') || tag.includes('bolt_hex')) {
      return forgedMetalMat;
    }
    if (tag.includes('walnut') || tag.includes('grip_accent') || tag.includes('veneer')) {
      return secondary;
    }
    if (
      tag.includes('surround') ||
      tag.includes('rubber') ||
      tag.includes('bumper') ||
      tag.includes('strap') ||
      tag.includes('pad')
    ) {
      return rubberMat;
    }
    if (tag.includes('_cone') || matName.includes('cone')) {
      return coneMat;
    }
    if (
      matName.includes('baffle') ||
      meshName.includes('baffle') ||
      meshName.includes('horn_flare') ||
      meshName.includes('port_flare') ||
      meshName.includes('backplate')
    ) {
      return baffle;
    }
    if (
      matName.includes('brass') ||
      meshName.includes('brass') ||
      meshName.includes('knob') ||
      meshName.includes('piping') ||
      meshName.includes('badge') ||
      meshName.includes('toggle')
    ) {
      return trim;
    }

    return chassis;
  });

  merged.traverse((n) => {
    const m = n as THREE.Mesh;
    if (m.isMesh) {
      m.castShadow = true;
      m.receiveShadow = true;
    }
  });

  const bbox = new THREE.Box3().setFromObject(merged);
  const ctr = new THREE.Vector3();
  const sz = new THREE.Vector3();
  bbox.getCenter(ctr);
  bbox.getSize(sz);

  return {
    clonedScene: merged,
    localCenter: [ctr.x, ctr.y, ctr.z],
    localSize: [sz.x, sz.y, sz.z],
    minY: bbox.min.y,
    chassisMat: chassis,
    secondaryMat: secondary,
    baffleMat: baffle,
    trimMat: trim,
    slitMat,
    dispose: () => {
      chassis.dispose();
      secondary.dispose();
      baffle.dispose();
      trim.dispose();
      slitMat.dispose();
      extraMats.forEach((m) => m.dispose());
    },
  };
}

export function applyProductFinishToMaterials(
  rig: Pick<
    BuiltHardwareRig,
    'chassisMat' | 'secondaryMat' | 'baffleMat' | 'trimMat' | 'slitMat'
  >,
  finishId: FinishId,
  productId: string
): void {
  const swatch = FINISH_SWATCHES[finishId] ?? FINISH_SWATCHES.obsidian;
  const isTolexCabinet =
    productId === 'alpha-monolith-01' ||
    productId === 'alpha-pulse-mini' ||
    productId === 'alpha-iso-dock';
  const isWoodMonitor = productId === 'alpha-studio-duo';
  const isWovenPortable = productId === 'alpha-nomad-pro';

  if (isWoodMonitor && finishId === 'violet') {
    // Rich Oiled Walnut Heritage Monitor finish (multiplied against walnutColor map)
    rig.chassisMat.color.set('#B68A66');
    rig.chassisMat.roughness = 0.44;
    rig.chassisMat.metalness = 0.05;
  } else if (isWovenPortable) {
    rig.chassisMat.color.set(swatch.chassisHex);
    rig.chassisMat.roughness = 0.80;
    rig.chassisMat.metalness = 0.05;
  } else {
    rig.chassisMat.color.set(swatch.chassisHex);
    rig.chassisMat.roughness = isTolexCabinet ? 0.68 : swatch.roughness;
    rig.chassisMat.metalness = isTolexCabinet ? 0.05 : swatch.metalness;
  }
  rig.chassisMat.clearcoat =
    productId === 'alpha-terra-sub' ? 0.28 : isTolexCabinet ? 0.06 : swatch.clearcoat;

  rig.secondaryMat.color.set(
    productId === 'alpha-nomad-pro' ? '#B85A3A' : swatch.secondaryHex
  );
  rig.baffleMat.color.set(swatch.baffleHex);
  rig.trimMat.color.set(swatch.trimHex);
  rig.slitMat.color.set(swatch.accentSlitHex);
  rig.slitMat.emissive.set(swatch.accentSlitHex);
}
