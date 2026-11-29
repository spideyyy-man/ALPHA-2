export type FinishId = 'carbon' | 'titanium' | 'olive' | 'vermilion' | 'brass';

export interface FinishSwatch {
  id: FinishId;
  name: string;
  chassisHex: string;
  baffleHex: string;
  trimHex: string;
  roughness: number;
  metalness: number;
}

export interface CatalogProduct {
  id: string;
  sku: string;
  name: string;
  shortTitle: string;
  editorialHeadline: string;
  categoryLabel: string;
  price: number;
  defaultFinish: FinishId;
  availableFinishes: FinishId[];
  description: string;
  essentialSpecs: { label: string; value: string }[];
  dimensions: string;
  weight: string;
  powerOutput: string;
  frequencyResponse: string;
  connectivity: string;
  powerSource: string;
  environmentalRating: string;
  features: string[];
  compatibleIds: string[];
  inListeningRoom: boolean;
}

export interface ProductLightingRig {
  keyOffset: [number, number, number];
  keyColor: string;
  keyIntensity: number;
  rimOffset: [number, number, number];
  rimColor: string;
  rimIntensity: number;
}

export interface RoomProductPlacement {
  stopIndex: number;
  productId: string;
  modelUrl: string;
  /** Physical resting position [x, y, z] in room meters */
  position: [number, number, number];
  /** Natural room resting Euler rotation [x, y, z] in radians */
  rotation: [number, number, number];
  /** Calibrated residential scale matching physical dimensions & furniture */
  scale: number;
  /** Visual center height above base in world meters */
  centerHeightOffset: number;
  /** Contact shadow footprint [width, depth] in meters */
  shadowFootprint: [number, number];
  /** Parallel installation start offset [dx, dy, dz] from resting position (wide visible trajectory) */
  assemblyOffset: [number, number, number];
  /** Subtle starting rotation offset during installation trajectory */
  assemblyRotY: number;
  /** Normalized [start, end] window within parallel room assembly (0..1) */
  assemblyWindow: [number, number];
  /** Distinct spatial transition waypoint [x, y, z] en route from previous view */
  transitionViaPos: [number, number, number];
  transitionViaLookAt: [number, number, number];
  /** Close inspection camera position [x, y, z] */
  focusCameraPos: [number, number, number];
  /** Product anchor lookAt [x, y, z] */
  focusLookAt: [number, number, number];
  /** Camera vertical FOV in degrees during inspection */
  focusFov: number;
  /** Desktop camera-right framing offset so product occupies 52-58% Left composition */
  desktopRightShift: number;
  /** Curated sculptural three-quarter final yaw offset (radians) after 360° reveal */
  sculpturalRestYaw: number;
  /** Spin direction (+1 or -1) */
  rotationDirection: 1 | -1;
  /** Subtle X-axis depth reveal amplitude (radians) during middle 60% inspection */
  maxPitchX: number;
  /** Subtle sculptural Z-axis inclination amplitude (radians) during middle 60% inspection */
  maxSlantZ: number;
  /** Short purposeful detail zoom depth (fraction of camera distance, e.g. 0.16) */
  inspectionZoomDepth: number;
  /** Editorial surface variant ('mineral-dark' | 'mineral-light') */
  editorialTone: 'mineral-dark' | 'mineral-light';
  /** Dedicated product-photography softbox key + grazing rim light rig */
  lightingRig: ProductLightingRig;
}

/**
 * Physically credible industrial material finishes.
 * Machined trims default to raw satin stainless/titanium (#7d878d) — zero universal copper/gold.
 */
export const FINISH_SWATCHES: Record<FinishId, FinishSwatch> = {
  carbon: {
    id: 'carbon',
    name: 'Anodized Slate',
    chassisHex: '#1d2327',
    baffleHex: '#13171a',
    trimHex: '#7d878d',
    roughness: 0.36,
    metalness: 0.84,
  },
  titanium: {
    id: 'titanium',
    name: 'Raw Titanium',
    chassisHex: '#9aa1a5',
    baffleHex: '#23292d',
    trimHex: '#c0c5c8',
    roughness: 0.30,
    metalness: 0.89,
  },
  olive: {
    id: 'olive',
    name: 'Field Olive',
    chassisHex: '#344037',
    baffleHex: '#171c18',
    trimHex: '#838b8e',
    roughness: 0.38,
    metalness: 0.76,
  },
  vermilion: {
    id: 'vermilion',
    name: 'Signal Vermilion',
    chassisHex: '#9c321c',
    baffleHex: '#1b1413',
    trimHex: '#82898d',
    roughness: 0.34,
    metalness: 0.78,
  },
  brass: {
    id: 'brass',
    name: 'Brushed Brass',
    chassisHex: '#9b845c',
    baffleHex: '#1e1b16',
    trimHex: '#b9a37c',
    roughness: 0.33,
    metalness: 0.86,
  },
};

export const CATALOG_PRODUCTS: CatalogProduct[] = [
  {
    id: 'alpha-monolith-01',
    sku: 'ALP-MNL-01',
    name: 'ALPHA Monolith 01',
    shortTitle: 'Monolith 01',
    editorialHeadline: 'Architectural presence, milled from solid billet.',
    categoryLabel: 'Wireless Reference Speaker',
    price: 599,
    defaultFinish: 'carbon',
    availableFinishes: ['carbon', 'titanium', 'brass', 'vermilion'],
    description:
      'Extruded from a single block of aluminum with opposing force-cancelling bass radiators. Monolith 01 calibrates itself to room boundaries automatically, filling residential architecture without cabinet resonance.',
    essentialSpecs: [
      { label: 'Amplification', value: '320W Bi-Amplified Class-D' },
      { label: 'Response', value: '36 Hz – 24,000 Hz' },
      { label: 'Autonomy', value: '18h Cordless / AC Mains' },
    ],
    dimensions: '290 × 185 × 140 mm',
    weight: '4.6 kg',
    powerOutput: '320W Peak Bi-Amplified',
    frequencyResponse: '36 Hz — 24,000 Hz',
    connectivity: 'Wi-Fi 6, AirPlay 2, Spotify Connect, Bluetooth 5.4, USB-C DAC',
    powerSource: '18 Hours Cordless / AC Mains',
    environmentalRating: 'IPX4 Splash Resistant',
    features: [
      'Automatic room boundary calibration via built-in microphone array',
      'Stereo and multi-room AuraCast pairing up to 8 units',
      'Weighted CNC rotary volume crown at base',
    ],
    compatibleIds: ['alpha-iso-dock'],
    inListeningRoom: true,
  },
  {
    id: 'alpha-arc-atmos',
    sku: 'ALP-ARC-712',
    name: 'ALPHA Arc Cinema Bar',
    shortTitle: 'Arc Cinema Bar',
    editorialHeadline: 'Eleven discrete channels in one quiet horizontal span.',
    categoryLabel: '7.1.2 Spatial Soundbar',
    price: 749,
    defaultFinish: 'carbon',
    availableFinishes: ['carbon', 'titanium', 'brass'],
    description:
      'Designed to sit effortlessly along low architectural credenzas. Eleven angled transducers—including dual upward-firing height domes—project a three-dimensional soundstage with crystal-clear vocal focus.',
    essentialSpecs: [
      { label: 'Architecture', value: '7.1.2 Dolby Atmos · 11 Drivers' },
      { label: 'Output', value: '550W Total Amplification' },
      { label: 'Interface', value: 'HDMI eARC · Wi-Fi 6 · AirPlay 2' },
    ],
    dimensions: '1120 × 68 × 105 mm',
    weight: '5.4 kg',
    powerOutput: '550W Total across 11 Channels',
    frequencyResponse: '42 Hz — 24,000 Hz',
    connectivity: 'HDMI eARC, Optical, Wi-Fi 6, AirPlay 2, Bluetooth 5.4',
    powerSource: 'AC Powered',
    environmentalRating: 'Indoor Architectural',
    features: [
      'Dedicated center dialogue waveguide for articulate film speech',
      'Wireless low-latency 5.8 GHz link with ALPHA Terra Sub',
      'Includes flush-mount steel wall bracket',
    ],
    compatibleIds: ['alpha-terra-sub'],
    inListeningRoom: true,
  },
  {
    id: 'alpha-terra-sub',
    sku: 'ALP-TRA-SUB',
    name: 'ALPHA Terra Sub',
    shortTitle: 'Terra Sub',
    editorialHeadline: 'Seismic 22 Hz weight, mechanically still.',
    categoryLabel: 'Force-Cancelling Subwoofer',
    price: 499,
    defaultFinish: 'carbon',
    availableFinishes: ['carbon', 'titanium'],
    description:
      'Grounded on four machined isolation cones, dual opposing 10-inch long-throw drivers cancel internal cabinet motion—delivering visceral low-frequency foundation with zero floor rattle.',
    essentialSpecs: [
      { label: 'Extension', value: '22 Hz – 160 Hz Variable' },
      { label: 'Power', value: '450W Continuous Class-D' },
      { label: 'Mass', value: '13.2 kg · 330 × 330 × 345 mm' },
    ],
    dimensions: '330 × 330 × 345 mm',
    weight: '13.2 kg',
    powerOutput: '450W Continuous Class-D',
    frequencyResponse: '22 Hz — 160 Hz (Variable Crossover)',
    connectivity: '5.8 GHz Wireless Link, RCA LFE Input',
    powerSource: 'AC Powered',
    environmentalRating: 'Indoor Architectural',
    features: [
      'Zero-latency 5.8 GHz wireless sync with Arc Cinema Bar',
      'Phase and room-gain DSP tuning via physical rear rotary dial',
      'Four CNC-machined floor isolation cones',
    ],
    compatibleIds: ['alpha-arc-atmos'],
    inListeningRoom: true,
  },
  {
    id: 'alpha-nomad-pro',
    sku: 'ALP-NMD-PRO',
    name: 'ALPHA Nomad Pro',
    shortTitle: 'Nomad Pro',
    editorialHeadline: 'Tactile portable acoustics built to leave the room.',
    categoryLabel: 'IP67 Portable Instrument',
    price: 229,
    defaultFinish: 'olive',
    availableFinishes: ['olive', 'carbon', 'titanium', 'vermilion'],
    description:
      'An anodized aluminum capsule sealed against rain, dust, and open air. Nomad Pro moves effortlessly from the living table to an exterior terrace with 24 hours of continuous playback.',
    essentialSpecs: [
      { label: 'Protection', value: 'IP67 Submersible Enclosure' },
      { label: 'Battery', value: '24 Hours + USB-C Power Out' },
      { label: 'Output', value: '80W Continuous · 48 Hz – 20 kHz' },
    ],
    dimensions: '215 × 88 × 88 mm',
    weight: '1.15 kg',
    powerOutput: '80W Continuous Class-D',
    frequencyResponse: '48 Hz — 20,000 Hz',
    connectivity: 'Bluetooth 5.4, AuraCast PartyChain, USB-C Fast Charge',
    powerSource: '24 Hours + USB-C Powerbank Out',
    environmentalRating: 'IP67 Waterproof & Dustproof (1m / 30min)',
    features: [
      'Fully sealed IP67 waterproof & dustproof aluminum housing',
      'Dual end-cap passive radiators with vulcanized elastomer bumpers',
      'Machined alloy carry handle',
    ],
    compatibleIds: ['alpha-iso-dock'],
    inListeningRoom: true,
  },
  {
    id: 'alpha-iso-dock',
    sku: 'ALP-ACC-DCK',
    name: 'ALPHA Magnetic Iso-Dock & Strap',
    shortTitle: 'Iso-Dock & Strap',
    editorialHeadline: 'Precision lathework, magnetic contact, silent decoupling.',
    categoryLabel: 'Charging & Isolation Plinth',
    price: 79,
    defaultFinish: 'titanium',
    availableFinishes: ['titanium', 'carbon', 'olive'],
    description:
      'Turned from solid aluminum above a high-density Sorbothane base pad that isolates low-frequency vibration from timber tables, paired with gold-plated magnetic pogo pins and a woven carry strap.',
    essentialSpecs: [
      { label: 'Delivery', value: '45W USB-C PD Magnetic Pogo' },
      { label: 'Decoupling', value: 'Sorbothane Acoustic Base' },
      { label: 'Dimensions', value: '160 × 160 × 18 mm · 0.62 kg' },
    ],
    dimensions: '160 × 160 × 18 mm',
    weight: '0.62 kg',
    powerOutput: '45W Fast Magnetic Charge',
    frequencyResponse: 'Acoustic Isolation Accessory',
    connectivity: 'Gold-Plated Magnetic Pogo Pins + Braided 2m USB-C Cable',
    powerSource: '45W USB-C PD Pass-Through',
    environmentalRating: 'IPX4 Plinth / Weatherproof Strap',
    features: [
      'Decouples speaker bass resonance from stone and timber surfaces',
      'Instant magnetic snap-on charging without cable wear',
      'Compatible with Monolith 01, Nomad Pro, and Pulse Go',
    ],
    compatibleIds: ['alpha-monolith-01', 'alpha-nomad-pro'],
    inListeningRoom: true,
  },
];

export const PRODUCT_MAP: Record<string, CatalogProduct> = Object.fromEntries(
  CATALOG_PRODUCTS.map((product) => [product.id, product])
);

export const ROOM_PRODUCT_PLACEMENTS: RoomProductPlacement[] = [
  {
    stopIndex: 0,
    productId: 'alpha-monolith-01',
    modelUrl: '/models/monolith_01.glb',
    position: [-2.28, 0.52, -2.08],
    rotation: [0, 0.36, 0],
    scale: 0.26,
    centerHeightOffset: 0.29,
    shadowFootprint: [0.56, 0.38],
    assemblyOffset: [-1.15, 1.35, 0.85],
    assemblyRotY: -0.35,
    assemblyWindow: [0.18, 0.72],
    // Sweeps diagonally past the warm-stone lounge chair toward the slate hearth
    transitionViaPos: [-0.42, 1.24, 1.48],
    transitionViaLookAt: [-1.65, 0.78, -1.75],
    focusCameraPos: [-1.54, 0.87, -0.64],
    focusLookAt: [-2.28, 0.82, -2.08],
    focusFov: 31,
    desktopRightShift: 0.35,
    sculpturalRestYaw: -0.18, // Heroic three-quarter angle catching West daylight on side radiator & chamfer
    rotationDirection: 1,
    maxPitchX: 0.095,
    maxSlantZ: 0.042,
    inspectionZoomDepth: 0.16,
    editorialTone: 'mineral-dark',
    lightingRig: {
      keyOffset: [0.85, 1.25, 1.10],
      keyColor: '#F4F1EA',
      keyIntensity: 3.6,
      rimOffset: [-0.95, 0.65, -0.35],
      rimColor: '#B8CCD2',
      rimIntensity: 2.4,
    },
  },
  {
    stopIndex: 1,
    productId: 'alpha-arc-atmos',
    modelUrl: '/models/arc_cinema_bar.glb',
    position: [0.0, 0.54, -2.58],
    rotation: [0, 0, 0],
    scale: 0.38,
    centerHeightOffset: 0.09,
    shadowFootprint: [1.34, 0.30],
    assemblyOffset: [0.0, 1.15, 1.25],
    assemblyRotY: 0.12,
    assemblyWindow: [0.24, 0.78],
    // Lateral tracking glide across the North architectural wall seam
    transitionViaPos: [-0.78, 0.94, -0.58],
    transitionViaLookAt: [-0.65, 0.68, -2.38],
    focusCameraPos: [0.34, 0.82, -0.42],
    focusLookAt: [0.0, 0.63, -2.58],
    focusFov: 32,
    desktopRightShift: 0.54,
    sculpturalRestYaw: -0.26, // -15° subtle architectural perspective preserving horizontal span
    rotationDirection: -1,
    maxPitchX: 0.05,
    maxSlantZ: 0.020,
    inspectionZoomDepth: 0.14,
    editorialTone: 'mineral-dark',
    lightingRig: {
      keyOffset: [-0.55, 1.35, 1.15],
      keyColor: '#F2EFE8',
      keyIntensity: 3.4,
      rimOffset: [0.85, 0.95, -0.25],
      rimColor: '#C8D6DA',
      rimIntensity: 2.1,
    },
  },
  {
    stopIndex: 2,
    productId: 'alpha-terra-sub',
    modelUrl: '/models/terra_sub.glb',
    position: [1.78, 0.0, -2.42],
    rotation: [0, -0.22, 0],
    scale: 0.27,
    centerHeightOffset: 0.21,
    shadowFootprint: [0.54, 0.54],
    assemblyOffset: [1.25, 0.92, 0.78],
    assemblyRotY: 0.28,
    assemblyWindow: [0.28, 0.82],
    // Descending crane-down past the right corner of the limestone console down to floor height
    transitionViaPos: [1.12, 0.72, -0.78],
    transitionViaLookAt: [1.22, 0.38, -2.48],
    focusCameraPos: [1.44, 0.45, -1.10],
    focusLookAt: [1.78, 0.22, -2.42],
    focusFov: 30,
    desktopRightShift: 0.30,
    sculpturalRestYaw: 0.34, // +26° grounded three-quarter stance relative to camera sightline
    rotationDirection: 1,
    maxPitchX: 0.055,
    maxSlantZ: 0.016,
    inspectionZoomDepth: 0.14,
    editorialTone: 'mineral-dark',
    lightingRig: {
      keyOffset: [-0.75, 0.95, 1.05],
      keyColor: '#EFECE4',
      keyIntensity: 3.5,
      rimOffset: [0.72, 0.65, -0.45],
      rimColor: '#AFC2C7',
      rimIntensity: 2.2,
    },
  },
  {
    stopIndex: 3,
    productId: 'alpha-nomad-pro',
    modelUrl: '/models/nomad_pro.glb',
    position: [-0.38, 0.35, -0.22],
    rotation: [0, 0.28, 0],
    scale: 0.21,
    centerHeightOffset: 0.095,
    shadowFootprint: [0.42, 0.22],
    assemblyOffset: [-0.95, 1.18, 0.95],
    assemblyRotY: -0.42,
    assemblyWindow: [0.32, 0.86],
    // Sweeping pivot across the central wool rug with foreground coffee-table depth
    transitionViaPos: [0.84, 0.88, 0.52],
    transitionViaLookAt: [0.18, 0.38, -0.85],
    focusCameraPos: [-0.02, 0.70, 0.74],
    focusLookAt: [-0.38, 0.43, -0.22],
    focusFov: 29,
    desktopRightShift: 0.25,
    sculpturalRestYaw: -0.36, // Dynamic three-quarter capsule angle showing both drivers, handle & end radiator
    rotationDirection: -1,
    maxPitchX: 0.115,
    maxSlantZ: 0.045,
    inspectionZoomDepth: 0.17,
    editorialTone: 'mineral-light',
    lightingRig: {
      keyOffset: [0.55, 0.95, 0.72],
      keyColor: '#F5F3EC',
      keyIntensity: 3.3,
      rimOffset: [-0.68, 0.52, -0.38],
      rimColor: '#BDD0D4',
      rimIntensity: 2.3,
    },
  },
  {
    stopIndex: 4,
    productId: 'alpha-iso-dock',
    modelUrl: '/models/room/iso_dock_residential.glb',
    position: [1.78, 0.52, 0.72],
    rotation: [0, -0.42, 0],
    scale: 0.19,
    centerHeightOffset: 0.035,
    shadowFootprint: [0.32, 0.32],
    assemblyOffset: [0.92, 1.05, 0.82],
    assemblyRotY: 0.5,
    assemblyWindow: [0.36, 0.90],
    // Rising diagonal pass over the bouclé seating corner into steep grazing-light macro
    transitionViaPos: [0.76, 0.92, 1.32],
    transitionViaLookAt: [0.88, 0.52, 0.35],
    focusCameraPos: [1.44, 0.84, 1.42],
    focusLookAt: [1.78, 0.55, 0.72],
    focusFov: 27.5,
    desktopRightShift: 0.18,
    sculpturalRestYaw: 0.54, // +31° tactile lathe-reflection angle revealing pins & coiled strap
    rotationDirection: 1,
    maxPitchX: 0.145,
    maxSlantZ: 0.032,
    inspectionZoomDepth: 0.20,
    editorialTone: 'mineral-dark',
    lightingRig: {
      keyOffset: [-0.52, 0.78, 0.58],
      keyColor: '#F6F4EE',
      keyIntensity: 3.4,
      rimOffset: [0.58, 0.36, -0.48],
      rimColor: '#C4D5D8',
      rimIntensity: 2.6,
    },
  },
];
