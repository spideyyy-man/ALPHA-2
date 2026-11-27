export interface ProductLightingProfile {
  /** Key spotlight height & radial forward offset from plinth */
  keyHeight: number;
  keyForward: number;
  keyLateral: number;
  keyColor: string;
  keyIntensity: number;
  /** Eye-level modeling fill offsets & color */
  fillHeight: number;
  fillForward: number;
  fillLateral: number;
  fillColor: string;
  fillIntensity: number;
  /** Secondary side-grazing fill (when no neighbor is hovered) */
  sideHeight: number;
  sideForward: number;
  sideLateral: number;
  sideColor: string;
  sideIntensity: number;
  /** Architectural rim separation behind product */
  rimHeight: number;
  rimBack: number;
  rimColor: string;
  rimIntensity: number;
  /** Target vertical aim on plinth */
  aimY: number;
}

/**
 * Calibrated 3-point + grazing lighting signatures tailored to each ALPHA product's
 * physical dimensions, silhouette, and surface materials (anodized aluminum, walnut,
 * Grade-5 titanium, woven acoustic fascia, copper domes, and tactile elastomer).
 */
export const PRODUCT_LIGHTING_PROFILES: Record<string, ProductLightingProfile> = {
  // 01. Monolith 01 — Raking vertical key sculpts tall billet chamfers & copper dome
  'alpha-monolith-01': {
    keyHeight: 8.5,
    keyForward: 3.5,
    keyLateral: 0.45,
    keyColor: '#fff7ec',
    keyIntensity: 132,
    fillHeight: 2.55,
    fillForward: 3.85,
    fillLateral: 1.35,
    fillColor: '#eef3fc',
    fillIntensity: 38,
    sideHeight: 3.6,
    sideForward: 2.6,
    sideLateral: -2.6,
    sideColor: '#dce6f7',
    sideIntensity: 28,
    rimHeight: 4.3,
    rimBack: 2.9,
    rimColor: '#f0b865',
    rimIntensity: 30,
    aimY: 1.52,
  },

  // 02. Nomad Pro — Crisp outdoor daylight key + warm copper modeling fill on rugged olive alloy
  'alpha-nomad-pro': {
    keyHeight: 7.6,
    keyForward: 3.4,
    keyLateral: -0.55,
    keyColor: '#f4f7fc',
    keyIntensity: 126,
    fillHeight: 2.25,
    fillForward: 3.55,
    fillLateral: 1.45,
    fillColor: '#ffdbb0',
    fillIntensity: 38,
    sideHeight: 3.2,
    sideForward: 2.5,
    sideLateral: -2.4,
    sideColor: '#cde0fa',
    sideIntensity: 27,
    rimHeight: 3.8,
    rimBack: 2.6,
    rimColor: '#e6a655',
    rimIntensity: 28,
    aimY: 1.18,
  },

  // 03. Pulse Go — Intimate jewel-box key + close front fill for compact vermilion construction
  'alpha-pulse-mini': {
    keyHeight: 7.0,
    keyForward: 3.15,
    keyLateral: 0.35,
    keyColor: '#fff5eb',
    keyIntensity: 122,
    fillHeight: 2.2,
    fillForward: 3.3,
    fillLateral: 1.15,
    fillColor: '#fff0de',
    fillIntensity: 40,
    sideHeight: 3.1,
    sideForward: 2.3,
    sideLateral: -2.1,
    sideColor: '#dce7f8',
    sideIntensity: 26,
    rimHeight: 3.7,
    rimBack: 2.4,
    rimColor: '#f5cfa0',
    rimIntensity: 26,
    aimY: 1.28,
  },

  // 04. Titan 800 — Steep monumental key + low architectural uplight emphasizing 740mm tower power
  'alpha-titan-800': {
    keyHeight: 9.2,
    keyForward: 3.7,
    keyLateral: 0.65,
    keyColor: '#fff6ea',
    keyIntensity: 140,
    fillHeight: 1.95,
    fillForward: 3.95,
    fillLateral: -1.5,
    fillColor: '#e6effd',
    fillIntensity: 36,
    sideHeight: 3.9,
    sideForward: 2.8,
    sideLateral: 2.7,
    sideColor: '#ffd9a8',
    sideIntensity: 28,
    rimHeight: 4.6,
    rimBack: 3.1,
    rimColor: '#efa244',
    rimIntensity: 34,
    aimY: 1.48,
  },

  // 05. Arc Cinema Bar — Wide oblique horizontal sweep across 1120mm brushed aluminum rail & Atmos ports
  'alpha-arc-atmos': {
    keyHeight: 7.3,
    keyForward: 3.5,
    keyLateral: 1.45,
    keyColor: '#fff8ef',
    keyIntensity: 134,
    fillHeight: 2.15,
    fillForward: 3.7,
    fillLateral: -1.65,
    fillColor: '#e4edfb',
    fillIntensity: 39,
    sideHeight: 3.4,
    sideForward: 2.7,
    sideLateral: 2.6,
    sideColor: '#f8e6ce',
    sideIntensity: 28,
    rimHeight: 3.7,
    rimBack: 2.7,
    rimColor: '#ebba78',
    rimIntensity: 28,
    aimY: 1.04,
  },

  // 06. Terra Sub — Low-angle oblique sculpt revealing cubic density & deep 10" elastomer surround
  'alpha-terra-sub': {
    keyHeight: 6.8,
    keyForward: 3.45,
    keyLateral: -0.95,
    keyColor: '#fff4e6',
    keyIntensity: 128,
    fillHeight: 1.78,
    fillForward: 3.55,
    fillLateral: 1.4,
    fillColor: '#e8effa',
    fillIntensity: 36,
    sideHeight: 3.2,
    sideForward: 2.5,
    sideLateral: -2.4,
    sideColor: '#f4dfbe',
    sideIntensity: 26,
    rimHeight: 3.8,
    rimBack: 2.8,
    rimColor: '#c8d6ee',
    rimIntensity: 28,
    aimY: 1.2,
  },

  // 07. Reference Duo — Warm audiophile spread illuminating natural walnut cheeks & matched stereo pair
  'alpha-studio-duo': {
    keyHeight: 8.0,
    keyForward: 3.6,
    keyLateral: 0.25,
    keyColor: '#fff3e2',
    keyIntensity: 136,
    fillHeight: 2.4,
    fillForward: 3.75,
    fillLateral: -1.6,
    fillColor: '#faebd7',
    fillIntensity: 40,
    sideHeight: 3.5,
    sideForward: 2.7,
    sideLateral: 2.5,
    sideColor: '#dde8fa',
    sideIntensity: 28,
    rimHeight: 4.1,
    rimBack: 2.8,
    rimColor: '#f5c276',
    rimIntensity: 32,
    aimY: 1.32,
  },

  // 08. Magnetic Iso-Dock & Strap — High-clarity macro angle for titanium bevels, pogo pins & strap weave
  'alpha-iso-dock': {
    keyHeight: 6.6,
    keyForward: 2.95,
    keyLateral: 0.4,
    keyColor: '#f7f9fd',
    keyIntensity: 126,
    fillHeight: 2.15,
    fillForward: 3.15,
    fillLateral: -1.1,
    fillColor: '#fff6eb',
    fillIntensity: 40,
    sideHeight: 3.0,
    sideForward: 2.2,
    sideLateral: 2.0,
    sideColor: '#dbe7f9',
    sideIntensity: 26,
    rimHeight: 3.5,
    rimBack: 2.3,
    rimColor: '#b8cef2',
    rimIntensity: 28,
    aimY: 1.12,
  },
};

export function getProductLightingProfile(productId?: string): ProductLightingProfile {
  if (productId && PRODUCT_LIGHTING_PROFILES[productId]) {
    return PRODUCT_LIGHTING_PROFILES[productId];
  }
  return PRODUCT_LIGHTING_PROFILES['alpha-monolith-01'];
}

export interface ArchitecturalDetailNote {
  id: string;
  code: string;
  title: string;
  material: string;
  note: string;
}

export const ARCHITECTURAL_DETAILS: Record<string, ArchitecturalDetailNote> = {
  'oculus-louvers': {
    id: 'oculus-louvers',
    code: 'ARCH // 01',
    title: 'Zenithal Daylight Oculus',
    material: 'Warm Cast Concrete · Brushed Titanium Louvers',
    note: '42° acoustic daylight baffles admit directional north light while eliminating harsh specular cabinet glare.',
  },
  'walnut-alcoves': {
    id: 'walnut-alcoves',
    code: 'ARCH // 02',
    title: 'Helmholtz Fluted Timber Bays',
    material: 'Quarter-Sawn Smoked Walnut · Smoked Glass',
    note: 'Deep-milled timber slats and low-iron smoked glass sightlines damp rotunda standing waves below 250 Hz.',
  },
  'travertine-datum': {
    id: 'travertine-datum',
    code: 'ARCH // 03',
    title: 'Decoupled Stone & Brass Datum',
    material: 'Honed Dark Travertine · Satin Champagne Bronze',
    note: '60mm isolated limestone slabs with machined bronze expansion joints prevent mechanical sub-bass transfer.',
  },
};
