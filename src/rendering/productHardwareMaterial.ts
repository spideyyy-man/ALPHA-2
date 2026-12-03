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
 * PART B — ALPHA FUTURE Manufactured Hardware Material Pipeline.
 * Transforms existing Blender speaker geometry into distinctive future-facing industrial objects:
 * - Colored satin anodized aluminum & ceramic-matte finishes
 * - Deep automotive/industrial obsidian enamel with clearcoat
 * - Precision CNC-machined frost titanium details
 * - Selective optical status horizons (zero fake wireframe neon)
 */
export function buildManufacturedProductScene(
  sourceScene: THREE.Group,
  productId: string,
  textures: RoomTextureSet
): BuiltHardwareRig {
  const isLathedAccessory = productId === 'alpha-iso-dock';

  // 1. Primary Anodized Billet / Ceramic / Enamel Enclosure
  const chassis = new THREE.MeshPhysicalMaterial({
    color: '#334EE0',
    normalMap: isLathedAccessory ? textures.brushedAlloyNormal : textures.anodizedMicroNormal,
    roughnessMap: isLathedAccessory
      ? textures.brushedAlloyRoughness
      : textures.anodizedRoughness,
    normalScale: new THREE.Vector2(
      isLathedAccessory ? 0.12 : 0.09,
      isLathedAccessory ? 0.12 : 0.09
    ),
    roughness: 0.34,
    metalness: 0.82,
    clearcoat: 0.18,
    clearcoatRoughness: 0.36,
    iridescence: productId === 'alpha-studio-duo' ? 0.18 : 0.06,
    iridescenceIOR: 1.3,
    envMapIntensity: 1.08,
  });

  // 2. Secondary Architectural Cheek / Contrast Shell (e.g. Reference Duo side cheeks)
  const secondary = new THREE.MeshPhysicalMaterial({
    color: '#18245E',
    normalMap: textures.anodizedMicroNormal,
    roughnessMap: textures.anodizedRoughness,
    normalScale: new THREE.Vector2(0.08, 0.08),
    roughness: 0.38,
    metalness: 0.65,
    clearcoat: 0.22,
    clearcoatRoughness: 0.32,
    envMapIntensity: 0.94,
  });

  // 3. Matte Polymer / Ceramic Acoustic Front Baffle & Waveguide Horn
  const baffle = new THREE.MeshPhysicalMaterial({
    color: '#0D1226',
    normalMap: textures.anodizedMicroNormal,
    roughnessMap: textures.anodizedRoughness,
    normalScale: new THREE.Vector2(0.06, 0.06),
    roughness: 0.62,
    metalness: 0.18,
    clearcoat: 0.06,
    envMapIntensity: 0.50,
  });

  // 4. Precision-Machined Frost Titanium / Colored Alloy Trim Rings, Handles & Isolation Cones
  const trim = new THREE.MeshPhysicalMaterial({
    color: '#DCE3F2',
    normalMap: textures.brushedAlloyNormal,
    roughnessMap: textures.brushedAlloyRoughness,
    normalScale: new THREE.Vector2(0.11, 0.11),
    roughness: 0.28,
    metalness: 0.90,
    clearcoat: 0.08,
    clearcoatRoughness: 0.30,
    envMapIntensity: 1.15,
  });

  // 5. Pressed Carbon-Mineral Transducer Cone Membrane
  const coneMat = new THREE.MeshPhysicalMaterial({
    color: '#131933',
    normalMap: textures.driverConeNormal,
    roughnessMap: textures.driverConeRoughness,
    normalScale: new THREE.Vector2(0.20, 0.20),
    roughness: 0.56,
    metalness: 0.18,
    envMapIntensity: 0.52,
  });

  // 6. Refined Dark Midnight Elastomer Surrounds, Sorbothane Pads & Tactile Controls
  const rubberMat = new THREE.MeshStandardMaterial({
    color: '#0C1022',
    roughnessMap: textures.anodizedRoughness,
    roughness: 0.86,
    metalness: 0.04,
    envMapIntensity: 0.28,
  });

  // 7. Future Technical Acoustic Weave & Ballistic Strap (Deep Midnight-Indigo w/ Ultramarine Sheen)
  const fabricMat = new THREE.MeshPhysicalMaterial({
    color: isLathedAccessory ? '#1B2347' : '#131936',
    map: textures.acousticTextileColor,
    normalMap: textures.fabricNormal,
    normalScale: new THREE.Vector2(0.50, 0.50),
    roughness: 0.88,
    metalness: 0.0,
    sheen: 0.62,
    sheenRoughness: 0.78,
    sheenColor: new THREE.Color('#405CFF'),
    envMapIntensity: 0.36,
  });

  // 8. Precision Pogo & Binding Contact Alloy
  const contactPinMat = new THREE.MeshPhysicalMaterial({
    color: '#D5F36A',
    normalMap: textures.brushedAlloyNormal,
    roughness: 0.28,
    metalness: 0.88,
    envMapIntensity: 1.05,
  });

  // 9. Selective Optical Horizon Indicator (Controlled emissive — never overwhelming)
  const slitMat = new THREE.MeshStandardMaterial({
    color: '#50D9E8',
    emissive: '#50D9E8',
    emissiveIntensity: 0.55,
    roughness: 0.30,
    metalness: 0.0,
  });

  const extraMats: THREE.Material[] = [coneMat, rubberMat, fabricMat, contactPinMat];

  const merged = mergeSceneByMaterial(sourceScene, (mesh) => {
    const srcMat = (Array.isArray(mesh.material)
      ? mesh.material[0]
      : mesh.material) as THREE.MeshStandardMaterial;
    const matName = (srcMat?.name ?? '').toLowerCase();
    const meshName = (mesh.name ?? '').toLowerCase();
    const tag = `${matName} ${meshName}`;

    if (tag.includes('led') || tag.includes('status_slit')) {
      return slitMat;
    }
    if (tag.includes('dock_gold_pin') || tag.includes('dock_pin') || tag.includes('binding_post')) {
      return contactPinMat;
    }
    if (tag.includes('walnut')) {
      // Transform Reference Duo's side cheeks into sculpted Future Secondary Ceramic/Alloy!
      return secondary;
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
  const swatch = FINISH_SWATCHES[finishId] ?? FINISH_SWATCHES.ultramarine;
  const isLathedAccessory = productId === 'alpha-iso-dock';

  rig.chassisMat.color.set(swatch.chassisHex);
  rig.chassisMat.roughness = isLathedAccessory
    ? Math.min(0.32, swatch.roughness)
    : swatch.roughness;
  rig.chassisMat.metalness = isLathedAccessory ? 0.88 : swatch.metalness;
  rig.chassisMat.clearcoat = swatch.clearcoat;

  rig.secondaryMat.color.set(swatch.secondaryHex);
  rig.baffleMat.color.set(swatch.baffleHex);
  rig.trimMat.color.set(swatch.trimHex);
  rig.slitMat.color.set(swatch.accentSlitHex);
  rig.slitMat.emissive.set(swatch.accentSlitHex);
}
