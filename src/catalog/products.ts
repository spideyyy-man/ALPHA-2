export type FinishId = 'carbon' | 'titanium' | 'olive' | 'vermilion' | 'brass';

export type CollectionCategoryId =
  | 'all'
  | 'home-stereo'
  | 'cinema-sub'
  | 'portable-event'
  | 'accessories';

export interface CollectionCategoryMeta {
  id: CollectionCategoryId;
  label: string;
  subtitle: string;
}

export const COLLECTION_CATEGORIES: CollectionCategoryMeta[] = [
  {
    id: 'all',
    label: 'All Instruments',
    subtitle: 'Complete eight-piece architectural & portable collection',
  },
  {
    id: 'home-stereo',
    label: 'Home & Stereo',
    subtitle: 'Wireless reference speakers & phase-matched audiophile pairs',
  },
  {
    id: 'cinema-sub',
    label: 'Cinema & Sub-Bass',
    subtitle: 'Spatial Dolby Atmos soundbar & force-cancelling low-end foundation',
  },
  {
    id: 'portable-event',
    label: 'Portable & High-SPL',
    subtitle: 'Sealed IP67 field capsules & architectural event towers',
  },
  {
    id: 'accessories',
    label: 'Accessories',
    subtitle: 'Precision CNC charging & acoustic decoupling hardware',
  },
];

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
  collectionCategory: Exclude<CollectionCategoryId, 'all'>;
  price: number;
  defaultFinish: FinishId;
  availableFinishes: FinishId[];
  modelUrl: string;
  studioPortraits: {
    primary: string;
    alternate: string;
  };
  studioScale: number;
  studioCamPos: [number, number, number];
  studioAltCamPos: [number, number, number];
  studioTargetY: number;
  description: string;
  essentialSpecs: { label: string; value: string }[];
  dimensions: string;
  /** Physical envelope [width, height, depth] in mm for proportional comparison scale */
  dimensionsMm: [number, number, number];
  weight: string;
  weightKg: number;
  powerOutput: string;
  /** Null when product is a non-transducer isolation/charging accessory */
  frequencyResponse: string;
  isAccessory: boolean;
  connectivity: string;
  powerSource: string;
  powerType: 'cordless' | 'ac' | 'hybrid' | 'usb-pd';
  environmentalRating: string;
  isWeatherproof: boolean;
  features: string[];
  compatibleIds: string[];
  inListeningRoom: boolean;
  listeningRoomStopIndex?: number;
  /** Curated layout role in the asymmetric editorial Collections grid */
  editorialSpan: 'feature-7' | 'tall-5' | 'panorama-8' | 'compact-4' | 'balanced-6';
}

export interface ProductLightingRig {
  keyOffset: [number, number, number];
  keyColor: string;
  keyIntensity: number;
  rimOffset: [number, number, number];
  rimColor: string;
  rimIntensity: number;
}

export type StageSide = 'left' | 'right';

export interface RoomProductPlacement {
  stopIndex: number;
  productId: string;
  modelUrl: string;
  /** Physical installed resting position [x, y, z] in room meters */
  position: [number, number, number];
  /** Natural room resting Euler rotation [x, y, z] in radians */
  rotation: [number, number, number];
  /** Calibrated residential scale matching physical dimensions & furniture */
  scale: number;
  /** Visual center height above base in world meters */
  centerHeightOffset: number;
  /** Contact shadow footprint [width, depth] in meters */
  shadowFootprint: [number, number];
  /** Parallel room-assembly start offset [dx, dy, dz] from resting position */
  assemblyOffset: [number, number, number];
  /** Starting Y rotation offset during room-assembly trajectory */
  assemblyRotY: number;
  /** Normalized [start, end] window within parallel room assembly (0..1) */
  assemblyWindow: [number, number];
  /** Distinct spatial camera transition waypoint [x, y, z] en route from previous stop */
  transitionViaPos: [number, number, number];
  transitionViaLookAt: [number, number, number];
  /** Camera position [x, y, z] framing the product's architectural zone */
  focusCameraPos: [number, number, number];
  /** Camera lookAt [x, y, z] framing the product's architectural zone */
  focusLookAt: [number, number, number];
  /** Camera vertical FOV in degrees during inspection */
  focusFov: number;
  /** Alternating foreground product hero position ('left' | 'right') */
  heroSide: StageSide;
  /** Intentional editorial entrance origin ('left' | 'right') — matches product side */
  editorialEnterFrom: StageSide;
  /** Intentional editorial resting side ('right' | 'left') — balances opposite product */
  editorialRestSide: StageSide;
  /** Distance (meters) in front of focusCameraPos when departed to foreground hero stage */
  stageDistance: number;
  /** Normalized horizontal screen placement (-1..+1 NDC-like fraction of half-frustum width) */
  stageHorizontalOffset: number;
  /** Subtle vertical framing offset (fraction of half-frustum height) on hero stage */
  stageVerticalOffset: number;
  /** Optional subtle forward base pitch (radians) on foreground stage (e.g. flat tabletop dock) */
  stageBasePitch: number;
  /** Time-driven departure & rotation duration in seconds (bespoke per product mass/character) */
  departDuration: number;
  /** Physical upward arc lift (meters) during departure from installed surface */
  departArcLift: number;
  /** Curated sculptural three-quarter final yaw offset (radians) relative to camera sightline */
  sculpturalRestYaw: number;
  /** Automated 360-degree spin direction (+1 or -1) */
  rotationDirection: 1 | -1;
  /** Secondary X-axis pitch variation amplitude (radians) during middle inspection */
  maxPitchX: number;
  /** Subtle sculptural Z-axis inclination amplitude (radians) during middle inspection */
  maxSlantZ: number;
  /** Short automated detail zoom depth (fraction of stage distance, e.g. 0.18) */
  inspectionZoomDepth: number;
  /** Subtle vertical focus shift (meters) during automated detail zoom */
  inspectionZoomFocusY: number;
  /** Interaction cue copy */
  interactionHint: 'DRAG TO EXPLORE' | 'ROTATE TO DISCOVER';
  /** Editorial surface tone */
  editorialTone: 'obsidian' | 'warm-obsidian';
  /** Dedicated product-photography softbox key + grazing rim light rig */
  lightingRig: ProductLightingRig;
}

/**
 * Calibrated industrial material finishes.
 * Machined trims default to raw satin titanium/stainless — never universal gold/copper.
 */
export const FINISH_SWATCHES: Record<FinishId, FinishSwatch> = {
  carbon: {
    id: 'carbon',
    name: 'Anodized Slate',
    chassisHex: '#282f34',
    baffleHex: '#15191c',
    trimHex: '#9ba4aa',
    roughness: 0.33,
    metalness: 0.86,
  },
  titanium: {
    id: 'titanium',
    name: 'Raw Titanium',
    chassisHex: '#9ea5a9',
    baffleHex: '#23292d',
    trimHex: '#c5cacd',
    roughness: 0.29,
    metalness: 0.90,
  },
  olive: {
    id: 'olive',
    name: 'Field Olive',
    chassisHex: '#3a473d',
    baffleHex: '#171c18',
    trimHex: '#969ea2',
    roughness: 0.36,
    metalness: 0.78,
  },
  vermilion: {
    id: 'vermilion',
    name: 'Signal Vermilion',
    chassisHex: '#9c321c',
    baffleHex: '#1b1413',
    trimHex: '#949b9f',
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

/**
 * Complete Verified Eight-Product ALPHA Catalogue Baseline.
 * Ordered deliberately for asymmetric editorial discovery rhythm when viewing "All Instruments".
 */
export const CATALOG_PRODUCTS: CatalogProduct[] = [
  // 1. ALPHA Monolith 01 ($599)
  {
    id: 'alpha-monolith-01',
    sku: 'ALP-MNL-01',
    name: 'ALPHA Monolith 01',
    shortTitle: 'Monolith 01',
    editorialHeadline: 'Architectural presence, milled from solid billet.',
    categoryLabel: 'Wireless Reference Speaker',
    collectionCategory: 'home-stereo',
    price: 599,
    defaultFinish: 'carbon',
    availableFinishes: ['carbon', 'titanium', 'brass', 'vermilion'],
    modelUrl: '/models/monolith_01.glb',
    studioPortraits: {
      primary: '/images/catalog/alpha-monolith-01-primary.webp',
      alternate: '/images/catalog/alpha-monolith-01-alternate.webp',
    },
    studioScale: 0.68,
    studioCamPos: [-1.15, 1.18, 2.55],
    studioAltCamPos: [1.35, 1.08, 2.25],
    studioTargetY: 0.76,
    description:
      'Extruded from a single block of aluminum with opposing force-cancelling bass radiators. Monolith 01 calibrates itself to room boundaries automatically, filling residential architecture without cabinet resonance.',
    essentialSpecs: [
      { label: 'Amplification', value: '320W Bi-Amplified Class-D' },
      { label: 'Frequency range', value: '36 Hz – 24,000 Hz' },
      { label: 'Operation', value: '18h Cordless / AC Mains' },
    ],
    dimensions: '290 × 185 × 140 mm',
    dimensionsMm: [185, 290, 140],
    weight: '4.6 kg',
    weightKg: 4.6,
    powerOutput: '320W Peak Bi-Amplified',
    frequencyResponse: '36 Hz — 24,000 Hz',
    isAccessory: false,
    connectivity: 'Wi-Fi 6, AirPlay 2, Spotify Connect, Bluetooth 5.4, USB-C DAC',
    powerSource: '18 Hours Cordless / AC Mains',
    powerType: 'hybrid',
    environmentalRating: 'IPX4 Splash Resistant',
    isWeatherproof: true,
    features: [
      'Automatic room boundary calibration via built-in microphone array',
      'Stereo and multi-room AuraCast pairing up to 8 units',
      'Weighted CNC rotary volume crown at base',
    ],
    compatibleIds: ['alpha-iso-dock', 'alpha-terra-sub'],
    inListeningRoom: true,
    listeningRoomStopIndex: 0,
    editorialSpan: 'feature-7',
  },

  // 2. ALPHA Reference Duo ($1,149)
  {
    id: 'alpha-studio-duo',
    sku: 'ALP-STD-DUO',
    name: 'ALPHA Reference Duo',
    shortTitle: 'Reference Duo',
    editorialHeadline: 'Two phase-matched monoliths, calibrated as one stereo stage.',
    categoryLabel: 'Active Stereo System',
    collectionCategory: 'home-stereo',
    price: 1149,
    defaultFinish: 'brass',
    availableFinishes: ['brass', 'carbon', 'titanium'],
    modelUrl: '/models/reference_duo.glb',
    studioPortraits: {
      primary: '/images/catalog/alpha-studio-duo-primary.webp',
      alternate: '/images/catalog/alpha-studio-duo-alternate.webp',
    },
    studioScale: 0.62,
    studioCamPos: [-0.95, 1.05, 2.75],
    studioAltCamPos: [1.25, 0.98, 2.55],
    studioTargetY: 0.48,
    description:
      'Two acoustically matched ALPHA reference monitors pre-calibrated as a phase-coherent Left/Right audiophile system—featuring an integrated Moving Magnet turntable phono stage and uncompressed inter-speaker link.',
    essentialSpecs: [
      { label: 'System power', value: '640W Combined Bi-Amplified' },
      { label: 'Frequency range', value: '32 Hz – 24,000 Hz' },
      { label: 'Analog & digital', value: 'Phono MM · HDMI ARC · 24-bit/192kHz' },
    ],
    dimensions: '2 × (290 × 185 × 140 mm)',
    dimensionsMm: [410, 290, 140],
    weight: '9.2 kg (Pair)',
    weightKg: 9.2,
    powerOutput: '640W Combined System Power',
    frequencyResponse: '32 Hz — 24,000 Hz',
    isAccessory: false,
    connectivity: 'Turntable Phono RCA, HDMI ARC, Optical, Wi-Fi, Bluetooth 5.4',
    powerSource: 'AC Mains + 18h Cordless Mode',
    powerType: 'hybrid',
    environmentalRating: 'Indoor / Covered Terrace',
    isWeatherproof: false,
    features: [
      'Direct Moving Magnet turntable connection—no external receiver required',
      'Wide holographic Left/Right stereo soundstage',
      'Uncompressed 24-bit/192kHz wireless inter-speaker synchronization',
    ],
    compatibleIds: ['alpha-iso-dock'],
    inListeningRoom: false,
    editorialSpan: 'tall-5',
  },

  // 3. ALPHA Arc Cinema Bar ($749)
  {
    id: 'alpha-arc-atmos',
    sku: 'ALP-ARC-712',
    name: 'ALPHA Arc Cinema Bar',
    shortTitle: 'Arc Cinema Bar',
    editorialHeadline: 'Eleven discrete channels in one quiet horizontal span.',
    categoryLabel: '7.1.2 Spatial Soundbar',
    collectionCategory: 'cinema-sub',
    price: 749,
    defaultFinish: 'carbon',
    availableFinishes: ['carbon', 'titanium', 'brass'],
    modelUrl: '/models/arc_cinema_bar.glb',
    studioPortraits: {
      primary: '/images/catalog/alpha-arc-atmos-primary.webp',
      alternate: '/images/catalog/alpha-arc-atmos-alternate.webp',
    },
    studioScale: 0.56,
    studioCamPos: [-0.88, 0.72, 2.38],
    studioAltCamPos: [1.18, 0.85, 2.08],
    studioTargetY: 0.16,
    description:
      'Designed to sit effortlessly along low architectural credenzas. Eleven angled transducers—including dual upward-firing height domes—project a three-dimensional soundstage with crystal-clear vocal focus.',
    essentialSpecs: [
      { label: 'Architecture', value: '7.1.2 Dolby Atmos · 11 Drivers' },
      { label: 'Amplification', value: '550W Total Output' },
      { label: 'Interface', value: 'HDMI eARC · Wi-Fi 6 · AirPlay 2' },
    ],
    dimensions: '1120 × 68 × 105 mm',
    dimensionsMm: [1120, 68, 105],
    weight: '5.4 kg',
    weightKg: 5.4,
    powerOutput: '550W Total across 11 Channels',
    frequencyResponse: '42 Hz — 24,000 Hz',
    isAccessory: false,
    connectivity: 'HDMI eARC, Optical, Wi-Fi 6, AirPlay 2, Bluetooth 5.4',
    powerSource: 'AC Powered',
    powerType: 'ac',
    environmentalRating: 'Indoor Architectural',
    isWeatherproof: false,
    features: [
      'Dedicated center dialogue waveguide for articulate film speech',
      'Wireless low-latency 5.8 GHz link with ALPHA Terra Sub',
      'Includes flush-mount steel wall bracket',
    ],
    compatibleIds: ['alpha-terra-sub'],
    inListeningRoom: true,
    listeningRoomStopIndex: 1,
    editorialSpan: 'panorama-8',
  },

  // 4. ALPHA Terra Sub ($499)
  {
    id: 'alpha-terra-sub',
    sku: 'ALP-TRA-SUB',
    name: 'ALPHA Terra Sub',
    shortTitle: 'Terra Sub',
    editorialHeadline: 'Seismic 22 Hz weight, mechanically still.',
    categoryLabel: 'Force-Cancelling Subwoofer',
    collectionCategory: 'cinema-sub',
    price: 499,
    defaultFinish: 'carbon',
    availableFinishes: ['carbon', 'titanium'],
    modelUrl: '/models/terra_sub.glb',
    studioPortraits: {
      primary: '/images/catalog/alpha-terra-sub-primary.webp',
      alternate: '/images/catalog/alpha-terra-sub-alternate.webp',
    },
    studioScale: 0.68,
    studioCamPos: [-1.15, 0.96, 2.25],
    studioAltCamPos: [1.22, 0.88, 2.15],
    studioTargetY: 0.52,
    description:
      'Grounded on four machined isolation cones, dual opposing 10-inch long-throw drivers cancel internal cabinet motion—delivering visceral low-frequency foundation with zero floor rattle.',
    essentialSpecs: [
      { label: 'Low-end extension', value: '22 Hz – 160 Hz Variable' },
      { label: 'Amplification', value: '450W Continuous Class-D' },
      { label: 'Dimensions & mass', value: '330 × 330 × 345 mm · 13.2 kg' },
    ],
    dimensions: '330 × 330 × 345 mm',
    dimensionsMm: [330, 345, 330],
    weight: '13.2 kg',
    weightKg: 13.2,
    powerOutput: '450W Continuous Class-D',
    frequencyResponse: '22 Hz — 160 Hz (Variable Crossover)',
    isAccessory: false,
    connectivity: '5.8 GHz Wireless Link, RCA LFE Input',
    powerSource: 'AC Powered',
    powerType: 'ac',
    environmentalRating: 'Indoor Architectural',
    isWeatherproof: false,
    features: [
      'Zero-latency 5.8 GHz wireless sync with Arc Cinema Bar or Monolith 01',
      'Phase and room-gain DSP tuning via physical rear rotary dial',
      'Four CNC-machined floor isolation cones',
    ],
    compatibleIds: ['alpha-arc-atmos', 'alpha-monolith-01'],
    inListeningRoom: true,
    listeningRoomStopIndex: 2,
    editorialSpan: 'compact-4',
  },

  // 5. ALPHA Nomad Pro ($229)
  {
    id: 'alpha-nomad-pro',
    sku: 'ALP-NMD-PRO',
    name: 'ALPHA Nomad Pro',
    shortTitle: 'Nomad Pro',
    editorialHeadline: 'Tactile portable acoustics built to leave the room.',
    categoryLabel: 'IP67 Portable Instrument',
    collectionCategory: 'portable-event',
    price: 229,
    defaultFinish: 'olive',
    availableFinishes: ['olive', 'carbon', 'titanium', 'vermilion'],
    modelUrl: '/models/nomad_pro.glb',
    studioPortraits: {
      primary: '/images/catalog/alpha-nomad-pro-primary.webp',
      alternate: '/images/catalog/alpha-nomad-pro-alternate.webp',
    },
    studioScale: 0.78,
    studioCamPos: [-0.96, 0.78, 2.05],
    studioAltCamPos: [1.12, 0.72, 1.92],
    studioTargetY: 0.34,
    description:
      'An anodized aluminum capsule sealed against rain, dust, and open air. Nomad Pro moves effortlessly from the living table to an exterior terrace with 24 hours of continuous playback.',
    essentialSpecs: [
      { label: 'Enclosure', value: 'IP67 Submersible Aluminum' },
      { label: 'Autonomy', value: '24 Hours + USB-C Power Out' },
      { label: 'Acoustic output', value: '80W Class-D · 48 Hz – 20 kHz' },
    ],
    dimensions: '215 × 88 × 88 mm',
    dimensionsMm: [215, 88, 88],
    weight: '1.15 kg',
    weightKg: 1.15,
    powerOutput: '80W Continuous Class-D',
    frequencyResponse: '48 Hz — 20,000 Hz',
    isAccessory: false,
    connectivity: 'Bluetooth 5.4, AuraCast PartyChain, USB-C Fast Charge',
    powerSource: '24 Hours + USB-C Powerbank Out',
    powerType: 'cordless',
    environmentalRating: 'IP67 Waterproof & Dustproof (1m / 30min)',
    isWeatherproof: true,
    features: [
      'Fully sealed IP67 waterproof & sandproof aluminum housing',
      'Dual end-cap passive radiators with vulcanized elastomer bumpers',
      'Integrated machined alloy carry handle',
    ],
    compatibleIds: ['alpha-iso-dock'],
    inListeningRoom: true,
    listeningRoomStopIndex: 3,
    editorialSpan: 'balanced-6',
  },

  // 6. ALPHA Pulse Go ($129)
  {
    id: 'alpha-pulse-mini',
    sku: 'ALP-PLS-MN',
    name: 'ALPHA Pulse Go',
    shortTitle: 'Pulse Go',
    editorialHeadline: 'Pocket-scale machined metal with surprising vocal authority.',
    categoryLabel: 'Compact Portable Speaker',
    collectionCategory: 'portable-event',
    price: 129,
    defaultFinish: 'vermilion',
    availableFinishes: ['vermilion', 'carbon', 'titanium', 'olive'],
    modelUrl: '/models/pulse_go.glb',
    studioPortraits: {
      primary: '/images/catalog/alpha-pulse-mini-primary.webp',
      alternate: '/images/catalog/alpha-pulse-mini-alternate.webp',
    },
    studioScale: 0.84,
    studioCamPos: [-0.86, 0.82, 1.88],
    studioAltCamPos: [0.98, 0.76, 1.82],
    studioTargetY: 0.46,
    description:
      'Engineered for everyday carry, studio desks, and travel without surrendering ALPHA’s solid anodized enclosure. Delivers 16 hours of articulate playback in a 480-gram IP67 waterproof cylinder.',
    essentialSpecs: [
      { label: 'Enclosure', value: 'IP67 Anodized · 0.48 kg' },
      { label: 'Autonomy', value: '16 Hours + Rapid Charge' },
      { label: 'Acoustic output', value: '40W Peak · 58 Hz – 20 kHz' },
    ],
    dimensions: '155 × 72 × 72 mm',
    dimensionsMm: [72, 155, 72],
    weight: '0.48 kg',
    weightKg: 0.48,
    powerOutput: '40W Peak',
    frequencyResponse: '58 Hz — 20,000 Hz',
    isAccessory: false,
    connectivity: 'Bluetooth 5.4, Stereo Pair Mode, USB-C',
    powerSource: '16 Hours Continuous',
    powerType: 'cordless',
    environmentalRating: 'IP67 Waterproof',
    isWeatherproof: true,
    features: [
      'True Wireless Stereo (TWS) pairing with a second Pulse Go',
      'Built-in noise-cancelling speakerphone microphone array',
      '15-minute rapid USB-C charge delivers 4 hours of playback',
    ],
    compatibleIds: ['alpha-iso-dock'],
    inListeningRoom: false,
    editorialSpan: 'balanced-6',
  },

  // 7. ALPHA Titan 800 ($849)
  {
    id: 'alpha-titan-800',
    sku: 'ALP-TTN-800',
    name: 'ALPHA Titan 800',
    shortTitle: 'Titan 800',
    editorialHeadline: 'Eight hundred watts of disciplined architectural scale.',
    categoryLabel: 'High-SPL Event Tower',
    collectionCategory: 'portable-event',
    price: 849,
    defaultFinish: 'carbon',
    availableFinishes: ['carbon', 'vermilion', 'titanium'],
    modelUrl: '/models/titan_800.glb',
    studioPortraits: {
      primary: '/images/catalog/alpha-titan-800-primary.webp',
      alternate: '/images/catalog/alpha-titan-800-alternate.webp',
    },
    studioScale: 0.62,
    studioCamPos: [-1.18, 1.18, 2.68],
    studioAltCamPos: [1.32, 1.10, 2.52],
    studioTargetY: 0.76,
    description:
      'High-output acoustic tower engineered for expansive lofts, courtyard gatherings, and live performance sets. Dual 8-inch long-throw woofers reach down to 28 Hz with dedicated XLR/TRS instrument inputs.',
    essentialSpecs: [
      { label: 'Amplification', value: '800W Peak · 118 dB SPL' },
      { label: 'Low-end extension', value: '28 Hz – 22,000 Hz' },
      { label: 'Operation', value: '15h Battery / AC Club Mode' },
    ],
    dimensions: '740 × 340 × 345 mm',
    dimensionsMm: [340, 740, 345],
    weight: '16.8 kg',
    weightKg: 16.8,
    powerOutput: '800W Peak (118 dB SPL)',
    frequencyResponse: '28 Hz — 22,000 Hz',
    isAccessory: false,
    connectivity: 'Bluetooth 5.4, Dual XLR/TRS Mic/Guitar Inputs, DJ Aux, USB',
    powerSource: '15 Hours Battery / AC Club Mode',
    powerType: 'hybrid',
    environmentalRating: 'IPX4 Splashproof',
    isWeatherproof: true,
    features: [
      'Dual 8-inch long-throw woofers with controlled halo studio presets',
      'Dedicated low-latency 1/4" & XLR inputs for live instruments or DJ decks',
      'Concealed telescopic handle and machined castor wheels',
    ],
    compatibleIds: [],
    inListeningRoom: false,
    editorialSpan: 'feature-7',
  },

  // 8. ALPHA Magnetic Iso-Dock & Strap ($79)
  {
    id: 'alpha-iso-dock',
    sku: 'ALP-ACC-DCK',
    name: 'ALPHA Magnetic Iso-Dock & Strap',
    shortTitle: 'Iso-Dock & Strap',
    editorialHeadline: 'Precision lathework, magnetic contact, silent decoupling.',
    categoryLabel: 'Charging & Isolation Plinth',
    collectionCategory: 'accessories',
    price: 79,
    defaultFinish: 'titanium',
    availableFinishes: ['titanium', 'carbon', 'olive'],
    modelUrl: '/models/room/iso_dock_residential.glb',
    studioPortraits: {
      primary: '/images/catalog/alpha-iso-dock-primary.webp',
      alternate: '/images/catalog/alpha-iso-dock-alternate.webp',
    },
    studioScale: 0.92,
    studioCamPos: [-0.72, 0.68, 1.32],
    studioAltCamPos: [0.82, 0.56, 1.25],
    studioTargetY: 0.10,
    description:
      'Turned from solid aluminum above a high-density Sorbothane base pad that isolates low-frequency vibration from timber tables, paired with gold-plated magnetic pogo pins and a ballistic carry strap.',
    essentialSpecs: [
      { label: 'Power delivery', value: '45W USB-C PD Magnetic Pogo' },
      { label: 'Isolation', value: 'Sorbothane Acoustic Base' },
      { label: 'Form & mass', value: '160 × 160 × 18 mm · 0.62 kg' },
    ],
    dimensions: '160 × 160 × 18 mm',
    dimensionsMm: [160, 18, 160],
    weight: '0.62 kg',
    weightKg: 0.62,
    powerOutput: '45W Fast Magnetic Charge',
    frequencyResponse: 'Passive Acoustic Decoupling (Non-Transducer)',
    isAccessory: true,
    connectivity: 'Gold-Plated Magnetic Pogo Pins + Braided 2m USB-C Cable',
    powerSource: '45W USB-C PD Pass-Through',
    powerType: 'usb-pd',
    environmentalRating: 'IPX4 Plinth / Weatherproof Strap',
    isWeatherproof: true,
    features: [
      'Decouples speaker bass resonance from stone and timber surfaces',
      'Instant magnetic snap-on charging without cable wear',
      'Compatible with Monolith 01, Nomad Pro, and Pulse Go',
    ],
    compatibleIds: ['alpha-monolith-01', 'alpha-nomad-pro', 'alpha-pulse-mini'],
    inListeningRoom: true,
    listeningRoomStopIndex: 4,
    editorialSpan: 'tall-5',
  },
];

export const PRODUCT_MAP: Record<string, CatalogProduct> = Object.fromEntries(
  CATALOG_PRODUCTS.map((product) => [product.id, product])
);

export const ROOM_PRODUCT_PLACEMENTS: RoomProductPlacement[] = [
  // 01. MONOLITH 01 — Product Final: LEFT | Description Entrance: FROM LEFT -> Final: RIGHT
  {
    stopIndex: 0,
    productId: 'alpha-monolith-01',
    modelUrl: '/models/monolith_01.glb',
    position: [-2.28, 0.52, -2.08],
    rotation: [0, 0.36, 0],
    scale: 0.26,
    centerHeightOffset: 0.29,
    shadowFootprint: [0.56, 0.38],
    assemblyOffset: [-1.45, 1.55, 1.05],
    assemblyRotY: -0.38,
    assemblyWindow: [0.42, 0.84],
    transitionViaPos: [-0.36, 1.26, 1.52],
    transitionViaLookAt: [-1.62, 0.78, -1.72],
    focusCameraPos: [-1.42, 0.90, -0.28],
    focusLookAt: [-2.12, 0.82, -2.02],
    focusFov: 31,
    heroSide: 'left',
    editorialEnterFrom: 'left',
    editorialRestSide: 'right',
    stageDistance: 1.54,
    stageHorizontalOffset: -0.45,
    stageVerticalOffset: -0.02,
    stageBasePitch: 0.0,
    departDuration: 2.35,
    departArcLift: 0.08,
    sculpturalRestYaw: -0.42,
    rotationDirection: 1,
    maxPitchX: 0.115,
    maxSlantZ: 0.042,
    inspectionZoomDepth: 0.18,
    inspectionZoomFocusY: 0.05,
    interactionHint: 'DRAG TO EXPLORE',
    editorialTone: 'obsidian',
    lightingRig: {
      keyOffset: [0.88, 1.22, 1.12],
      keyColor: '#F7F2E8',
      keyIntensity: 3.9,
      rimOffset: [-0.95, 0.68, -0.32],
      rimColor: '#C8D6DE',
      rimIntensity: 2.7,
    },
  },

  // 02. ARC CINEMA BAR — Product Final: RIGHT | Description Entrance: FROM RIGHT -> Final: LEFT
  {
    stopIndex: 1,
    productId: 'alpha-arc-atmos',
    modelUrl: '/models/arc_cinema_bar.glb',
    position: [0.0, 0.54, -2.62],
    rotation: [0, 0, 0],
    scale: 0.38,
    centerHeightOffset: 0.09,
    shadowFootprint: [1.34, 0.30],
    assemblyOffset: [0.0, 1.35, 1.45],
    assemblyRotY: 0.14,
    assemblyWindow: [0.46, 0.86],
    transitionViaPos: [-0.74, 0.96, -0.18],
    transitionViaLookAt: [-0.72, 0.70, -2.32],
    focusCameraPos: [-0.18, 0.86, -0.18],
    focusLookAt: [0.04, 0.66, -2.48],
    focusFov: 32,
    heroSide: 'right',
    editorialEnterFrom: 'right',
    editorialRestSide: 'left',
    stageDistance: 2.38,
    stageHorizontalOffset: 0.36,
    stageVerticalOffset: 0.02,
    stageBasePitch: 0.06,
    departDuration: 2.25,
    departArcLift: 0.05,
    sculpturalRestYaw: -0.42,
    rotationDirection: -1,
    maxPitchX: 0.135,
    maxSlantZ: 0.024,
    inspectionZoomDepth: 0.17,
    inspectionZoomFocusY: 0.01,
    interactionHint: 'ROTATE TO DISCOVER',
    editorialTone: 'warm-obsidian',
    lightingRig: {
      keyOffset: [-0.68, 1.28, 1.18],
      keyColor: '#F6F0E4',
      keyIntensity: 3.8,
      rimOffset: [0.92, 0.88, -0.25],
      rimColor: '#CEDAE0',
      rimIntensity: 2.5,
    },
  },

  // 03. TERRA SUB — Product Final: LEFT | Description Entrance: FROM LEFT -> Final: RIGHT
  {
    stopIndex: 2,
    productId: 'alpha-terra-sub',
    modelUrl: '/models/terra_sub.glb',
    position: [1.78, 0.0, -2.42],
    rotation: [0, -0.22, 0],
    scale: 0.27,
    centerHeightOffset: 0.21,
    shadowFootprint: [0.54, 0.54],
    assemblyOffset: [1.45, 1.15, 0.95],
    assemblyRotY: 0.30,
    assemblyWindow: [0.44, 0.86],
    transitionViaPos: [0.96, 0.78, -0.45],
    transitionViaLookAt: [1.18, 0.40, -2.42],
    focusCameraPos: [1.28, 0.56, -0.72],
    focusLookAt: [1.68, 0.26, -2.36],
    focusFov: 30,
    heroSide: 'left',
    editorialEnterFrom: 'left',
    editorialRestSide: 'right',
    stageDistance: 1.44,
    stageHorizontalOffset: -0.45,
    stageVerticalOffset: -0.02,
    stageBasePitch: 0.04,
    departDuration: 2.65,
    departArcLift: 0.04,
    sculpturalRestYaw: 0.48,
    rotationDirection: 1,
    maxPitchX: 0.085,
    maxSlantZ: 0.022,
    inspectionZoomDepth: 0.17,
    inspectionZoomFocusY: -0.02,
    interactionHint: 'DRAG TO EXPLORE',
    editorialTone: 'obsidian',
    lightingRig: {
      keyOffset: [-0.78, 0.96, 1.08],
      keyColor: '#F5EFE4',
      keyIntensity: 3.8,
      rimOffset: [0.78, 0.68, -0.42],
      rimColor: '#B8CBD2',
      rimIntensity: 3.1,
    },
  },

  // 04. NOMAD PRO — Product Final: RIGHT | Description Entrance: FROM RIGHT -> Final: LEFT
  {
    stopIndex: 3,
    productId: 'alpha-nomad-pro',
    modelUrl: '/models/nomad_pro.glb',
    position: [-0.30, 0.428, -0.22],
    rotation: [0, 0.28, 0],
    scale: 0.21,
    centerHeightOffset: 0.095,
    shadowFootprint: [0.42, 0.22],
    assemblyOffset: [-1.15, 1.35, 1.15],
    assemblyRotY: -0.45,
    assemblyWindow: [0.54, 0.92],
    transitionViaPos: [0.82, 0.92, 0.62],
    transitionViaLookAt: [0.16, 0.42, -0.78],
    focusCameraPos: [-0.08, 0.86, 0.94],
    focusLookAt: [-0.34, 0.48, -0.18],
    focusFov: 29,
    heroSide: 'right',
    editorialEnterFrom: 'right',
    editorialRestSide: 'left',
    stageDistance: 1.18,
    stageHorizontalOffset: 0.41,
    stageVerticalOffset: 0.10,
    stageBasePitch: 0.04,
    departDuration: 1.92,
    departArcLift: 0.10,
    sculpturalRestYaw: -0.44,
    rotationDirection: -1,
    maxPitchX: 0.145,
    maxSlantZ: 0.048,
    inspectionZoomDepth: 0.18,
    inspectionZoomFocusY: 0.02,
    interactionHint: 'ROTATE TO DISCOVER',
    editorialTone: 'warm-obsidian',
    lightingRig: {
      keyOffset: [-0.58, 0.92, 0.76],
      keyColor: '#F7F3EA',
      keyIntensity: 3.7,
      rimOffset: [0.68, 0.54, -0.36],
      rimColor: '#C4D4DA',
      rimIntensity: 2.6,
    },
  },

  // 05. MAGNETIC ISO-DOCK & STRAP — Product Final: LEFT | Description Entrance: FROM LEFT -> Final: RIGHT
  {
    stopIndex: 4,
    productId: 'alpha-iso-dock',
    modelUrl: '/models/room/iso_dock_residential.glb',
    position: [1.78, 0.52, 0.72],
    rotation: [0, -0.42, 0],
    scale: 0.19,
    centerHeightOffset: 0.035,
    shadowFootprint: [0.32, 0.32],
    assemblyOffset: [1.10, 1.25, 0.95],
    assemblyRotY: 0.52,
    assemblyWindow: [0.56, 0.94],
    transitionViaPos: [0.78, 0.96, 1.38],
    transitionViaLookAt: [0.92, 0.54, 0.38],
    focusCameraPos: [1.38, 0.88, 1.56],
    focusLookAt: [1.74, 0.56, 0.72],
    focusFov: 28,
    heroSide: 'left',
    editorialEnterFrom: 'left',
    editorialRestSide: 'right',
    stageDistance: 0.86,
    stageHorizontalOffset: -0.42,
    stageVerticalOffset: 0.08,
    stageBasePitch: 0.28,
    departDuration: 2.40,
    departArcLift: 0.06,
    sculpturalRestYaw: 0.48,
    rotationDirection: 1,
    maxPitchX: 0.095,
    maxSlantZ: 0.018,
    inspectionZoomDepth: 0.20,
    inspectionZoomFocusY: 0.01,
    interactionHint: 'DRAG TO EXPLORE',
    editorialTone: 'obsidian',
    lightingRig: {
      keyOffset: [-0.52, 0.78, 0.58],
      keyColor: '#F8F4EC',
      keyIntensity: 3.7,
      rimOffset: [0.58, 0.38, -0.46],
      rimColor: '#CAD8DC',
      rimIntensity: 2.9,
    },
  },
];
