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
  forgedMat: THREE.MeshPhysicalMaterial;
  fretMat: THREE.MeshPhysicalMaterial;
  slitMat: THREE.MeshStandardMaterial;
  dispose: () => void;
}

/**
 * ALPHA 2.0 — 8K Photorealistic Industrial Audio Hardware Material Pipeline:
 * - True physical dielectric vs metal separation (anodized aluminum 0.82–0.88 metalness w/ anisotropy;
 *   ceramic & polymer finishes 0.0 metalness w/ satin sheen; Terra Sub deep acoustic clearcoat lacquer 0.94)
 * - 4-map CNC micro-perforated grille (color + normal + roughness + metalness) so holes stay optically black
 * - Orthonormal tangents from mergeSceneByMaterial enable genuine brushed titanium & spun cone anisotropy
 * - Full geometry + material VRAM disposal inside rig.dispose()
 */
export function buildManufacturedProductScene(
  sourceScene: THREE.Group,
  productId: string,
  textures: RoomTextureSet
): BuiltHardwareRig {
  const isWovenPortable = productId === 'alpha-nomad-pro';
  const isLacquerSub = productId === 'alpha-terra-sub';

  // 1. Primary Engineered Enclosure (Satin Anodized Aluminum / Matte Ceramic / Acoustic Lacquer)
  const chassis = new THREE.MeshPhysicalMaterial({
    color: '#1B1F29',
    normalMap: isWovenPortable ? textures.fretGrilleNormal : textures.anodizedMicroNormal,
    roughnessMap: isWovenPortable ? undefined : textures.anodizedRoughness,
    normalScale: new THREE.Vector2(
      isWovenPortable ? 0.34 : 0.06,
      isWovenPortable ? 0.34 : 0.06
    ),
    roughness: isWovenPortable ? 0.62 : isLacquerSub ? 0.18 : 0.31,
    metalness: isWovenPortable ? 0.04 : isLacquerSub ? 0.08 : 0.86,
    clearcoat: isLacquerSub ? 0.94 : 0.04,
    clearcoatRoughness: isLacquerSub ? 0.06 : 0.22,
    anisotropy: isWovenPortable || isLacquerSub ? 0.0 : 0.24,
    anisotropyRotation: Math.PI * 0.25,
    sheen: isWovenPortable ? 0.32 : 0.0,
    sheenRoughness: 0.72,
    sheenColor: new THREE.Color('#DCE2EC'),
    envMapIntensity: 1.15,
  });

  // 2. Secondary Architectural Shell / Precision Polymer Grip Accent
  const secondary = new THREE.MeshPhysicalMaterial({
    color: '#222631',
    normalMap:
      productId === 'alpha-nomad-pro'
        ? textures.tolexNormal
        : textures.anodizedMicroNormal,
    roughnessMap:
      productId === 'alpha-nomad-pro' ? undefined : textures.anodizedRoughness,
    normalScale: new THREE.Vector2(0.08, 0.08),
    roughness: productId === 'alpha-nomad-pro' ? 0.64 : 0.38,
    metalness: productId === 'alpha-nomad-pro' ? 0.0 : 0.62,
    clearcoat: 0.02,
    envMapIntensity: 0.95,
  });

  // 3. Deep Matte Anodized Acoustic Baffle, Waveguide Throat & Amplifier Backplate
  const baffle = new THREE.MeshPhysicalMaterial({
    color: '#0D1017',
    normalMap: textures.anodizedMicroNormal,
    roughnessMap: textures.anodizedRoughness,
    normalScale: new THREE.Vector2(0.05, 0.05),
    roughness: 0.56,
    metalness: 0.32,
    clearcoat: 0.0,
    envMapIntensity: 0.62,
  });

  // 4. CNC-Brushed Titanium & Muted Silver Hardware (Control Decks, Knobs, Bezels, Waveguide Rings)
  const trim = new THREE.MeshPhysicalMaterial({
    color: '#DCE2EC',
    normalMap: textures.brushedAlloyNormal,
    roughnessMap: textures.brushedAlloyRoughness,
    normalScale: new THREE.Vector2(0.10, 0.10),
    roughness: 0.22,
    metalness: 0.94,
    anisotropy: 0.78,
    anisotropyRotation: 0.0,
    clearcoat: 0.02,
    envMapIntensity: 1.38,
  });

  // 5. Kvadrat-Grade Deep Charcoal Technical Acoustic Weave (behind Monolith 01's 21 vertical lamellae)
  const fretGrilleMat = new THREE.MeshPhysicalMaterial({
    color: '#2A2E37',
    map: textures.fretGrilleColor,
    normalMap: textures.fretGrilleNormal,
    normalScale: new THREE.Vector2(0.46, 0.46),
    roughness: 0.88,
    metalness: 0.0,
    sheen: 0.34,
    sheenRoughness: 0.78,
    sheenColor: new THREE.Color('#B5BCC8'),
    envMapIntensity: 0.45,
  });

  // 6. 4-Map CNC Micro-Perforated Satin Anodized Acoustic Mesh (Arc Cinema Bar / Pulse Go)
  const perfGrilleMat = new THREE.MeshPhysicalMaterial({
    color: '#6E7686',
    map: textures.perfGrilleColor,
    normalMap: textures.perfGrilleNormal,
    roughnessMap: textures.perfGrilleRoughness,
    metalnessMap: textures.perfGrilleMetalness,
    normalScale: new THREE.Vector2(0.45, 0.45),
    roughness: 1.0,
    metalness: 1.0,
    envMapIntensity: 1.08,
  });

  // 7. Spun Titanium-Alloy Woofer Cone & Passive Radiator Disc (Centered Radial Anisotropy)
  const cerametallicConeMat = new THREE.MeshPhysicalMaterial({
    color: '#D4DAE4',
    normalMap: textures.driverConeNormal,
    roughnessMap: textures.driverConeRoughness,
    normalScale: new THREE.Vector2(0.24, 0.24),
    roughness: 0.22,
    metalness: 0.94,
    anisotropy: 0.84,
    anisotropyRotation: Math.PI * 0.5,
    envMapIntensity: 1.38,
    side: THREE.DoubleSide,
  });

  // 8. Woven Carbon-Graphite Acoustic Driver Cone
  const coneMat = new THREE.MeshPhysicalMaterial({
    color: '#1D222D',
    normalMap: textures.driverConeNormal,
    roughnessMap: textures.driverConeRoughness,
    normalScale: new THREE.Vector2(0.20, 0.20),
    roughness: 0.42,
    metalness: 0.28,
    anisotropy: 0.36,
    envMapIntensity: 0.82,
    side: THREE.DoubleSide,
  });

  // 9. Precision Molded Soft-Graphite Elastomer Surrounds, Bumpers & Sorbothane Rings (True Dielectric)
  const rubberMat = new THREE.MeshStandardMaterial({
    color: '#181B22',
    normalMap: textures.tolexNormal,
    normalScale: new THREE.Vector2(0.08, 0.08),
    roughness: 0.86,
    metalness: 0.0,
    envMapIntensity: 0.34,
  });

  // 10. Bead-Blasted Forged Aluminum (Lamella Fins, Atmos Louvers, Carry Arch, Bolts, Waveguide Vanes)
  const forgedMetalMat = new THREE.MeshPhysicalMaterial({
    color: '#C2C8D4',
    normalMap: textures.brushedAlloyNormal,
    roughnessMap: textures.brushedAlloyRoughness,
    normalScale: new THREE.Vector2(0.09, 0.09),
    roughness: 0.24,
    metalness: 0.94,
    anisotropy: 0.70,
    envMapIntensity: 1.34,
  });

  // 11. 24K Satin Gold Pogo Contacts (Iso-Dock) / Raw Titanium Contacts
  const contactPinMat = new THREE.MeshPhysicalMaterial({
    color: productId === 'alpha-iso-dock' ? '#DEC37B' : '#DCE2EC',
    normalMap: textures.brushedAlloyNormal,
    roughness: 0.16,
    metalness: 0.96,
    anisotropy: 0.5,
    envMapIntensity: 1.42,
  });

  // 12. Surgical Pinpoint Warm-Alabaster Optical Status Indicator (Zero Neon Glare!)
  const slitMat = new THREE.MeshStandardMaterial({
    color: '#F4EFE4',
    emissive: '#EDE2CE',
    emissiveIntensity: 0.85,
    roughness: 0.22,
    metalness: 0.0,
  });

  const extraMats: THREE.Material[] = [
    fretGrilleMat,
    perfGrilleMat,
    cerametallicConeMat,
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
      return cerametallicConeMat;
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
    forgedMat: forgedMetalMat,
    fretMat: fretGrilleMat,
    slitMat,
    dispose: () => {
      // Dispose all merged BufferGeometries to prevent GPU VRAM leaks on route/product unmount
      merged.traverse((obj) => {
        const mesh = obj as THREE.Mesh;
        if (mesh.isMesh && mesh.geometry) {
          mesh.geometry.dispose();
        }
      });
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
  > &
    Partial<Pick<BuiltHardwareRig, 'forgedMat' | 'fretMat'>>,
  finishId: FinishId,
  productId: string
): void {
  const swatch = FINISH_SWATCHES[finishId] ?? FINISH_SWATCHES.obsidian;
  const isWovenPortable = productId === 'alpha-nomad-pro';
  const isLacquerSub = productId === 'alpha-terra-sub';
  const isDielectricFinish = swatch.metalness < 0.05;

  // Lift Terra Sub's Obsidian Satin-Lacquer slightly so double-chamfered curves gleam cleanly
  const resolvedChassisHex =
    isLacquerSub && finishId === 'obsidian' ? '#20242E' : swatch.chassisHex;

  rig.chassisMat.color.set(resolvedChassisHex);
  rig.chassisMat.roughness = isWovenPortable
    ? Math.max(0.58, swatch.roughness)
    : isLacquerSub && !isDielectricFinish
      ? 0.20
      : swatch.roughness;
  rig.chassisMat.metalness = isWovenPortable
    ? 0.06
    : isLacquerSub && !isDielectricFinish
      ? 0.24
      : swatch.metalness;
  rig.chassisMat.clearcoat = isLacquerSub ? 0.90 : swatch.clearcoat;
  rig.chassisMat.clearcoatRoughness = isLacquerSub ? 0.07 : 0.20;
  rig.chassisMat.anisotropy =
    isWovenPortable || isLacquerSub || isDielectricFinish ? 0.0 : 0.26;
  rig.chassisMat.sheen = isDielectricFinish || isWovenPortable ? 0.24 : 0.0;
  rig.chassisMat.sheenRoughness = 0.70;

  rig.secondaryMat.color.set(swatch.secondaryHex);
  rig.baffleMat.color.set(swatch.baffleHex);
  rig.trimMat.color.set(swatch.trimHex);

  if (rig.forgedMat) {
    // Architectural metal accents (lamellae, Atmos louvers, forged end-bells, phase diffusers)
    rig.forgedMat.color.set(finishId === 'frost' ? '#8C93A0' : '#C2C8D4');
  }
  if (rig.fretMat) {
    rig.fretMat.color.set(finishId === 'frost' ? '#585D66' : '#262A33');
  }

  rig.slitMat.color.set(swatch.accentSlitHex);
  rig.slitMat.emissive.set(swatch.accentSlitHex);
}
