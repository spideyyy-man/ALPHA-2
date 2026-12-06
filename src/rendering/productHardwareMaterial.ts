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
 * ALPHA 2.0 — Sculptural Manufactured Hardware Material Pipeline.
 * Shades the refined multi-part Blender 5.3 speaker assemblies with:
 * - Bead-blasted anodized aluminum & ceramic-matte enclosures (`chassisMat`)
 * - Handcrafted architectural walnut/limestone acoustic lamellas & side wings (`secondaryMat`)
 * - Matte acoustic baffles & carbon-mineral cones
 * - Precision CNC-brushed champagne-titanium / pewter bezels, handles & waveguides (`trimMat`)
 */
export function buildManufacturedProductScene(
  sourceScene: THREE.Group,
  productId: string,
  textures: RoomTextureSet
): BuiltHardwareRig {
  const isLathedAccessory = productId === 'alpha-iso-dock';

  // 1. Primary Bead-Blasted Anodized Aluminum / Ceramic Enclosure
  const chassis = new THREE.MeshPhysicalMaterial({
    color: '#243B67',
    normalMap: isLathedAccessory ? textures.brushedAlloyNormal : textures.anodizedMicroNormal,
    roughnessMap: isLathedAccessory
      ? textures.brushedAlloyRoughness
      : textures.anodizedRoughness,
    normalScale: new THREE.Vector2(
      isLathedAccessory ? 0.11 : 0.08,
      isLathedAccessory ? 0.11 : 0.08
    ),
    roughness: 0.36,
    metalness: 0.78,
    clearcoat: 0.16,
    clearcoatRoughness: 0.34,
    envMapIntensity: 1.05,
  });

  // 2. Architectural Lamella Fins & Sculpted Side Cheeks (Oiled Walnut / Honed Limestone / Contrast Alloy)
  const secondary = new THREE.MeshPhysicalMaterial({
    color: '#5C4332',
    map: textures.walnutColor,
    normalMap: textures.walnutNormal,
    roughnessMap: textures.walnutRoughness,
    normalScale: new THREE.Vector2(0.22, 0.22),
    roughness: 0.44,
    metalness: 0.12,
    clearcoat: 0.14,
    clearcoatRoughness: 0.36,
    envMapIntensity: 0.82,
  });

  // 3. Matte Acoustic Front Baffle & Recessed Driver Wells
  const baffle = new THREE.MeshPhysicalMaterial({
    color: '#171615',
    normalMap: textures.anodizedMicroNormal,
    roughnessMap: textures.anodizedRoughness,
    normalScale: new THREE.Vector2(0.05, 0.05),
    roughness: 0.66,
    metalness: 0.16,
    clearcoat: 0.05,
    envMapIntensity: 0.46,
  });

  // 4. Precision CNC-Brushed Champagne-Titanium / Natural Aluminum Trim, Gimbal Rings & Handles
  const trim = new THREE.MeshPhysicalMaterial({
    color: '#D8D0C3',
    normalMap: textures.brushedAlloyNormal,
    roughnessMap: textures.brushedAlloyRoughness,
    normalScale: new THREE.Vector2(0.10, 0.10),
    roughness: 0.27,
    metalness: 0.90,
    clearcoat: 0.08,
    clearcoatRoughness: 0.28,
    envMapIntensity: 1.14,
  });

  // 5. Pressed Carbon-Mineral Concave Transducer Cone & Waveguide Horn
  const coneMat = new THREE.MeshPhysicalMaterial({
    color: '#1E1D1C',
    normalMap: textures.driverConeNormal,
    roughnessMap: textures.driverConeRoughness,
    normalScale: new THREE.Vector2(0.20, 0.20),
    roughness: 0.54,
    metalness: 0.20,
    envMapIntensity: 0.54,
  });

  // 6. Damped Sorbothane Pads & Half-Roll Elastomer Surrounds
  const rubberMat = new THREE.MeshStandardMaterial({
    color: '#141312',
    roughnessMap: textures.anodizedRoughness,
    roughness: 0.86,
    metalness: 0.04,
    envMapIntensity: 0.26,
  });

  // 7. Kvadrat-Grade Woven Acoustic Fascia & Braided Carry Cord
  const fabricMat = new THREE.MeshPhysicalMaterial({
    color: isLathedAccessory ? '#332E29' : '#1D1B19',
    map: textures.acousticTextileColor,
    normalMap: textures.fabricNormal,
    normalScale: new THREE.Vector2(0.46, 0.46),
    roughness: 0.90,
    metalness: 0.0,
    sheen: 0.42,
    sheenRoughness: 0.82,
    sheenColor: new THREE.Color('#8A7E70'),
    envMapIntensity: 0.32,
  });

  // 8. Brushed Gold-Champagne Magnetic Pogo Contacts
  const contactPinMat = new THREE.MeshPhysicalMaterial({
    color: '#DFC084',
    normalMap: textures.brushedAlloyNormal,
    roughness: 0.22,
    metalness: 0.94,
    envMapIntensity: 1.15,
  });

  // 9. Warm Optical Calibration Micro-Horizon
  const slitMat = new THREE.MeshStandardMaterial({
    color: '#F5E4C8',
    emissive: '#E8C38E',
    emissiveIntensity: 0.65,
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

    if (tag.includes('led') || tag.includes('status_slit') || tag.includes('front_slit')) {
      return slitMat;
    }
    if (tag.includes('pin_pogo') || tag.includes('pin_gold') || tag.includes('binding_post')) {
      return contactPinMat;
    }
    if (tag.includes('walnut') || tag.includes('lamella') || tag.includes('cheek') || tag.includes('wing_')) {
      if (tag.includes('trim')) return trim;
      return secondary;
    }
    if (
      matName.includes('fabric') ||
      matName.includes('strap') ||
      meshName.includes('strap_loop') ||
      meshName.includes('cord_loop')
    ) {
      return fabricMat;
    }
    if (
      matName.includes('surround') ||
      matName.includes('rubber') ||
      matName.includes('pad') ||
      meshName.includes('sorbothane') ||
      meshName.includes('surround')
    ) {
      return rubberMat;
    }
    if (
      matName.includes('cone') ||
      meshName.includes('waveguide_cone') ||
      meshName.includes('_cone')
    ) {
      return coneMat;
    }
    if (
      matName.includes('baffle') ||
      meshName.includes('baffle') ||
      meshName.includes('back_cap') ||
      meshName.includes('well_back')
    ) {
      return baffle;
    }
    if (
      matName.includes('brass') ||
      matName.includes('copper') ||
      meshName.includes('trim') ||
      meshName.includes('plug') ||
      meshName.includes('dome') ||
      meshName.includes('vane') ||
      meshName.includes('gimbal') ||
      meshName.includes('spike') ||
      meshName.includes('cradle') ||
      meshName.includes('handle') ||
      meshName.includes('hinge') ||
      meshName.includes('clasp') ||
      meshName.includes('eyelet') ||
      meshName.includes('lens_hood') ||
      meshName.includes('lens_core') ||
      meshName.includes('rotary_dial')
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
    ? Math.min(0.30, swatch.roughness)
    : swatch.roughness;
  rig.chassisMat.metalness = isLathedAccessory ? 0.86 : swatch.metalness;
  rig.chassisMat.clearcoat = swatch.clearcoat;

  rig.secondaryMat.color.set(swatch.secondaryHex);
  rig.baffleMat.color.set(swatch.baffleHex);
  rig.trimMat.color.set(swatch.trimHex);
  rig.slitMat.color.set(swatch.accentSlitHex);
  rig.slitMat.emissive.set(swatch.accentSlitHex);
}
