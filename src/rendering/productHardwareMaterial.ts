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
  baffleMat: THREE.MeshPhysicalMaterial;
  trimMat: THREE.MeshPhysicalMaterial;
  dispose: () => void;
}

/**
 * Shared ALPHA 2.0 Manufactured Hardware Material Pipeline.
 * Used identically across the Homepage Listening Room, On-Demand Product Destination 3D Stage,
 * and Studio GLB Portrait Renderer so every product displays consistent physical craftsmanship.
 */
export function buildManufacturedProductScene(
  sourceScene: THREE.Group,
  productId: string,
  textures: RoomTextureSet
): BuiltHardwareRig {
  const isLathedAccessory = productId === 'alpha-iso-dock';

  // 1. Bead-blasted / CNC-brushed hard-anodized billet aluminum enclosure
  const chassis = new THREE.MeshPhysicalMaterial({
    color: '#262b2f',
    normalMap: isLathedAccessory ? textures.brushedAlloyNormal : textures.anodizedMicroNormal,
    roughnessMap: isLathedAccessory
      ? textures.brushedAlloyRoughness
      : textures.anodizedRoughness,
    normalScale: new THREE.Vector2(
      isLathedAccessory ? 0.13 : 0.11,
      isLathedAccessory ? 0.13 : 0.11
    ),
    roughness: isLathedAccessory ? 0.34 : 0.42,
    metalness: 0.85,
    clearcoat: 0.07,
    clearcoatRoughness: 0.48,
    envMapIntensity: 0.98,
  });

  // 2. Matte bead-blasted polymer / anodized acoustic front baffle & horn
  const baffle = new THREE.MeshPhysicalMaterial({
    color: '#15181b',
    normalMap: textures.anodizedMicroNormal,
    roughnessMap: textures.anodizedRoughness,
    normalScale: new THREE.Vector2(0.07, 0.07),
    roughness: 0.68,
    metalness: 0.15,
    clearcoat: 0.02,
    envMapIntensity: 0.44,
  });

  // 3. CNC-brushed satin titanium / stainless trim rings, waveguides, handles & isolation cones
  const trim = new THREE.MeshPhysicalMaterial({
    color: '#9ea6ac',
    normalMap: textures.brushedAlloyNormal,
    roughnessMap: textures.brushedAlloyRoughness,
    normalScale: new THREE.Vector2(0.13, 0.13),
    roughness: 0.34,
    metalness: 0.90,
    clearcoat: 0.04,
    clearcoatRoughness: 0.36,
    envMapIntensity: 1.06,
  });

  // 4. Pressed woven carbon-mineral transducer cone membrane
  const coneMat = new THREE.MeshPhysicalMaterial({
    color: '#1e2125',
    normalMap: textures.driverConeNormal,
    roughnessMap: textures.driverConeRoughness,
    normalScale: new THREE.Vector2(0.20, 0.20),
    roughness: 0.60,
    metalness: 0.14,
    envMapIntensity: 0.45,
  });

  // 5. Matte vulcanized butyl elastomer surround & bumpers
  const rubberMat = new THREE.MeshStandardMaterial({
    color: '#121416',
    roughnessMap: textures.anodizedRoughness,
    roughness: 0.88,
    metalness: 0.02,
    envMapIntensity: 0.24,
  });

  // 6. Kvadrat-grade woven acoustic textile fascia & strap with realistic cloth sheen
  const fabricMat = new THREE.MeshPhysicalMaterial({
    color: isLathedAccessory ? '#34302c' : '#242527',
    map: textures.acousticTextileColor,
    normalMap: textures.fabricNormal,
    normalScale: new THREE.Vector2(0.54, 0.54),
    roughness: 0.92,
    metalness: 0.0,
    sheen: 0.58,
    sheenRoughness: 0.85,
    sheenColor: new THREE.Color('#524d47'),
    envMapIntensity: 0.32,
  });

  // 7. Oiled Smoked Walnut acoustic stand / trim (Reference Duo damped isolation stands)
  const walnutStandMat = new THREE.MeshStandardMaterial({
    color: '#82563a',
    map: textures.walnutColor,
    normalMap: textures.walnutNormal,
    normalScale: new THREE.Vector2(0.28, 0.28),
    roughnessMap: textures.walnutRoughness,
    roughness: 0.44,
    metalness: 0.03,
    envMapIntensity: 0.72,
  });

  // 8. Genuine satin gold-plated electrical contacts (strictly pogo pins & rear binding posts)
  const electricalGoldMat = new THREE.MeshPhysicalMaterial({
    color: '#bca16d',
    normalMap: textures.brushedAlloyNormal,
    roughnessMap: textures.brushedAlloyRoughness,
    normalScale: new THREE.Vector2(0.08, 0.08),
    roughness: 0.32,
    metalness: 0.92,
    envMapIntensity: 1.02,
  });

  // 9. Restrained warm-ivory status micro-indicator (zero neon glow)
  const statusIndicatorMat = new THREE.MeshStandardMaterial({
    color: '#EAE3D8',
    emissive: '#E0D6C6',
    emissiveIntensity: 0.12,
    roughness: 0.42,
    metalness: 0.0,
  });

  const extraMats: THREE.Material[] = [
    coneMat,
    rubberMat,
    fabricMat,
    walnutStandMat,
    electricalGoldMat,
    statusIndicatorMat,
  ];

  const merged = mergeSceneByMaterial(sourceScene, (mesh) => {
    const srcMat = (Array.isArray(mesh.material)
      ? mesh.material[0]
      : mesh.material) as THREE.MeshStandardMaterial;
    const matName = (srcMat?.name ?? '').toLowerCase();
    const meshName = (mesh.name ?? '').toLowerCase();
    const tag = `${matName} ${meshName}`;

    if (tag.includes('led') || tag.includes('status_slit')) {
      return statusIndicatorMat;
    }
    if (tag.includes('dock_gold_pin') || tag.includes('dock_pin') || tag.includes('binding_post')) {
      return electricalGoldMat;
    }
    if (tag.includes('walnut')) {
      return walnutStandMat;
    }
    if (
      tag.includes('fabric') ||
      tag.includes('fascia') ||
      tag.includes('atmos_0') ||
      tag.includes('atmos_-') ||
      tag.includes('strap')
    ) {
      if (tag.includes('clasp') || tag.includes('ring')) return trim;
      return fabricMat;
    }
    if (
      tag.includes('surr') ||
      tag.includes('rubber') ||
      tag.includes('bumper') ||
      tag.includes('pad') ||
      tag.includes('btn') ||
      tag.includes('lug')
    ) {
      return rubberMat;
    }
    if (tag.includes('cone') || tag.includes('waveguide') || tag.includes('dustcap')) {
      return coneMat;
    }
    if (
      tag.includes('baffle') ||
      tag.includes('horn') ||
      tag.includes('port') ||
      tag.includes('io_plate') ||
      tag.includes('basket')
    ) {
      if (tag.includes('trim')) return trim;
      return baffle;
    }
    if (
      tag.includes('brass') ||
      tag.includes('copper') ||
      tag.includes('trim') ||
      tag.includes('plug') ||
      tag.includes('dome') ||
      tag.includes('rib') ||
      tag.includes('ring') ||
      tag.includes('foot') ||
      tag.includes('handle')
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
    baffleMat: baffle,
    trimMat: trim,
    dispose: () => {
      chassis.dispose();
      baffle.dispose();
      trim.dispose();
      extraMats.forEach((m) => m.dispose());
    },
  };
}

export function applyProductFinishToMaterials(
  rig: Pick<BuiltHardwareRig, 'chassisMat' | 'baffleMat' | 'trimMat'>,
  finishId: FinishId,
  productId: string
): void {
  const swatch = FINISH_SWATCHES[finishId] ?? FINISH_SWATCHES.carbon;
  const isLathedAccessory = productId === 'alpha-iso-dock';
  rig.chassisMat.color.set(swatch.chassisHex);
  rig.chassisMat.roughness = isLathedAccessory
    ? Math.min(0.40, swatch.roughness + 0.03)
    : Math.min(0.46, swatch.roughness + 0.07);
  rig.chassisMat.metalness = swatch.metalness;
  rig.baffleMat.color.set(swatch.baffleHex);
  rig.trimMat.color.set(swatch.trimHex);
}
