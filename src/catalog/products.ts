export type FinishId = 'ultramarine' | 'frost' | 'obsidian' | 'cyan' | 'violet' | 'lime';

export type OrbitStageArchetype =
  | 'portal-monolith'
  | 'stereo-alcove'
  | 'horizon-blade'
  | 'seismic-well'
  | 'tower-columns'
  | 'terrace-steps'
  | 'elevated-needle'
  | 'atelier-vitrine';

export interface FinishSwatch {
  id: FinishId;
  name: string;
  chassisHex: string;
  secondaryHex: string;
  baffleHex: string;
  trimHex: string;
  accentSlitHex: string;
  roughness: number;
  metalness: number;
  clearcoat: number;
}

export interface CatalogProduct {
  id: string;
  sku: string;
  name: string;
  shortTitle: string;
  editorialHeadline: string;
  shortDiscoveryLine: string;
  categoryLabel: string;
  price: number;
  defaultFinish: FinishId;
  availableFinishes: FinishId[];
  modelUrl: string;
  studioPortraits: {
    primary: string;
    alternate: string;
  };
  orbitIndex: number;
  orbitStageArchetype: OrbitStageArchetype;
  orbitProductScale: number;
  orbitPlinthHeight: number;
  orbitAccentHex: string;
  orbitRimHex: string;
  description: string;
  essentialSpecs: { label: string; value: string }[];
  dimensions: string;
  dimensionsMm: [number, number, number];
  weight: string;
  weightKg: number;
  powerOutput: string;
  frequencyResponse: string;
  isAccessory: boolean;
  connectivity: string;
  powerSource: string;
  environmentalRating: string;
  features: string[];
  compatibleIds: string[];
  inListeningRoom: boolean;
  listeningRoomStopIndex?: number;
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
  position: [number, number, number];
  rotation: [number, number, number];
  scale: number;
  centerHeightOffset: number;
  shadowFootprint: [number, number];
  assemblyOffset: [number, number, number];
  assemblyRotY: number;
  assemblyWindow: [number, number];
  transitionViaPos: [number, number, number];
  transitionViaLookAt: [number, number, number];
  focusCameraPos: [number, number, number];
  focusLookAt: [number, number, number];
  focusFov: number;
  heroSide: StageSide;
  editorialEnterFrom: StageSide;
  editorialRestSide: StageSide;
  stageDistance: number;
  stageHorizontalOffset: number;
  stageVerticalOffset: number;
  stageBasePitch: number;
  departDuration: number;
  departArcLift: number;
  sculpturalRestYaw: number;
  rotationDirection: 1 | -1;
  maxPitchX: number;
  maxSlantZ: number;
  inspectionZoomDepth: number;
  inspectionZoomFocusY: number;
  interactionHint: 'DRAG TO EXPLORE' | 'ROTATE TO DISCOVER';
  lightingRig: ProductLightingRig;
}

/**
 * Curated Architectural Hardware Finishes (Norm Architects × Bang & Olufsen Contrast Collection Reference).
 * Low-saturation, haptic anodized metals, ceramic alabaster, oiled walnut lamellas & champagne-titanium trim.
 */
export const FINISH_SWATCHES: Record<FinishId, FinishSwatch> = {
  ultramarine: {
    id: 'ultramarine',
    name: 'Mineral Cobalt',
    chassisHex: '#233A63',
    secondaryHex: '#5E4431',
    baffleHex: '#151516',
    trimHex: '#DDD6C9',
    accentSlitHex: '#ECCE9E',
    roughness: 0.36,
    metalness: 0.80,
    clearcoat: 0.16,
  },
  frost: {
    id: 'frost',
    name: 'Ceramic Alabaster',
    chassisHex: '#DED8CD',
    secondaryHex: '#6B4E39',
    baffleHex: '#1C1B1A',
    trimHex: '#EAE4DA',
    accentSlitHex: '#E8C796',
    roughness: 0.38,
    metalness: 0.42,
    clearcoat: 0.20,
  },
  obsidian: {
    id: 'obsidian',
    name: 'Anthracite Billet',
    chassisHex: '#1F1E1D',
    secondaryHex: '#543D2C',
    baffleHex: '#121211',
    trimHex: '#CBB697',
    accentSlitHex: '#E8C592',
    roughness: 0.32,
    metalness: 0.82,
    clearcoat: 0.28,
  },
  cyan: {
    id: 'cyan',
    name: 'Nordic Sage',
    chassisHex: '#4A5D53',
    secondaryHex: '#6E513B',
    baffleHex: '#171817',
    trimHex: '#E2DBD0',
    accentSlitHex: '#ECD0A2',
    roughness: 0.36,
    metalness: 0.74,
    clearcoat: 0.16,
  },
  violet: {
    id: 'violet',
    name: 'Smoked Bronze',
    chassisHex: '#57473E',
    secondaryHex: '#D4CCC0',
    baffleHex: '#181615',
    trimHex: '#E0D7C8',
    accentSlitHex: '#ECCB98',
    roughness: 0.34,
    metalness: 0.80,
    clearcoat: 0.18,
  },
  lime: {
    id: 'lime',
    name: 'Terracotta Clay',
    chassisHex: '#A4573D',
    secondaryHex: '#2C2724',
    baffleHex: '#161514',
    trimHex: '#E4DDD2',
    accentSlitHex: '#F0D4A8',
    roughness: 0.38,
    metalness: 0.56,
    clearcoat: 0.20,
  },
};

export const CATALOG_PRODUCTS: CatalogProduct[] = [
  // 0. ALPHA Monolith 01 ($599) — Mineral Cobalt Tapered Billet + Walnut Side Lamellas
  {
    id: 'alpha-monolith-01',
    sku: 'ALP-MNL-01',
    name: 'ALPHA Monolith 01',
    shortTitle: 'Monolith 01',
    editorialHeadline: 'Sculptural acoustic mass, milled from solid billet.',
    shortDiscoveryLine: '320W bi-amplified flagship wireless monolith.',
    categoryLabel: 'Wireless Reference Speaker',
    price: 599,
    defaultFinish: 'ultramarine',
    availableFinishes: ['ultramarine', 'frost', 'obsidian', 'violet'],
    modelUrl: '/models/monolith_01.glb',
    studioPortraits: {
      primary: '/images/catalog/alpha-monolith-01-primary.webp',
      alternate: '/images/catalog/alpha-monolith-01-alternate.webp',
    },
    orbitIndex: 0,
    orbitStageArchetype: 'portal-monolith',
    orbitProductScale: 0.72,
    orbitPlinthHeight: 0.68,
    orbitAccentHex: '#C8B294',
    orbitRimHex: '#E6D8C3',
    description:
      'Shaped into a tapered boat-tail billet enclosure with louvered side bass chambers and radial waveguide vanes. Monolith 01 calibrates to room boundaries automatically with zero cabinet resonance.',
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
    environmentalRating: 'IPX4 Splash Resistant',
    features: [
      'Automatic spatial room boundary calibration via microphone array',
      'Louvered opposing force-cancelling bass chambers',
      'Recessed upper CNC rotary crown dial',
    ],
    compatibleIds: ['alpha-iso-dock', 'alpha-terra-sub'],
    inListeningRoom: true,
    listeningRoomStopIndex: 0,
  },

  // 1. ALPHA Reference Duo ($1,149) — Smoked Bronze & Limestone Lamella Stereo Pair
  {
    id: 'alpha-studio-duo',
    sku: 'ALP-STD-DUO',
    name: 'ALPHA Reference Duo',
    shortTitle: 'Reference Duo',
    editorialHeadline: 'Phase-locked stereo architecture across two matched towers.',
    shortDiscoveryLine: '640W matched active stereo pair with Phono stage.',
    categoryLabel: 'Active Stereo System',
    price: 1149,
    defaultFinish: 'violet',
    availableFinishes: ['violet', 'obsidian', 'frost', 'ultramarine'],
    modelUrl: '/models/reference_duo.glb',
    studioPortraits: {
      primary: '/images/catalog/alpha-studio-duo-primary.webp',
      alternate: '/images/catalog/alpha-studio-duo-alternate.webp',
    },
    orbitIndex: 1,
    orbitStageArchetype: 'stereo-alcove',
    orbitProductScale: 0.60,
    orbitPlinthHeight: 0.62,
    orbitAccentHex: '#D4B483',
    orbitRimHex: '#F0E6D6',
    description:
      'Two acoustically matched reference monitors wrapped in fluted architectural cheek lamellas—combining radial waveguide horns, direct Moving Magnet turntable input, and an uncompressed 24-bit/192kHz optical link.',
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
    environmentalRating: 'Indoor / Covered Terrace',
    features: [
      'Direct Moving Magnet turntable input—no external receiver required',
      'Fluted side acoustic lamellas diffuse early cabinet reflections',
      'Uncompressed 24-bit/192kHz inter-speaker optical wireless link',
    ],
    compatibleIds: ['alpha-iso-dock'],
    inListeningRoom: false,
  },

  // 2. ALPHA Arc Cinema Bar ($749) — Ceramic Alabaster Keel + Central Sphere + Walnut Lamellas
  {
    id: 'alpha-arc-atmos',
    sku: 'ALP-ARC-712',
    name: 'ALPHA Arc Cinema Bar',
    shortTitle: 'Arc Cinema Bar',
    editorialHeadline: 'Eleven spatial channels poised in one architectural keel.',
    shortDiscoveryLine: '7.1.2 Dolby Atmos soundbar with central coaxial sphere.',
    categoryLabel: '7.1.2 Spatial Soundbar',
    price: 749,
    defaultFinish: 'frost',
    availableFinishes: ['frost', 'obsidian', 'violet'],
    modelUrl: '/models/arc_cinema_bar.glb',
    studioPortraits: {
      primary: '/images/catalog/alpha-arc-atmos-primary.webp',
      alternate: '/images/catalog/alpha-arc-atmos-alternate.webp',
    },
    orbitIndex: 2,
    orbitStageArchetype: 'horizon-blade',
    orbitProductScale: 1.62,
    orbitPlinthHeight: 0.74,
    orbitAccentHex: '#C8B294',
    orbitRimHex: '#EAE0D0',
    description:
      'Sculpted as an aerodynamic sailboat keel anchored by a central gyroscopic dialogue sphere and vertical walnut acoustic lamellas. Eleven transducers project an enveloping 7.1.2 spatial hemisphere.',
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
    environmentalRating: 'Indoor Architectural',
    features: [
      'Central coaxial dialogue sphere with machined gimbal ring',
      'Hand-finished vertical acoustic lamellas & louvered Atmos wells',
      'Zero-latency 5.8 GHz link with ALPHA Terra Sub',
    ],
    compatibleIds: ['alpha-terra-sub'],
    inListeningRoom: true,
    listeningRoomStopIndex: 1,
  },

  // 3. ALPHA Terra Sub ($499) — Anthracite Billet Seismic Vessel on CNC Cross-Cradle
  {
    id: 'alpha-terra-sub',
    sku: 'ALP-TRA-SUB',
    name: 'ALPHA Terra Sub',
    shortTitle: 'Terra Sub',
    editorialHeadline: 'Twenty-two hertz of silent infrasonic gravity.',
    shortDiscoveryLine: '450W dual-opposing force-cancelling subwoofer.',
    categoryLabel: 'Force-Cancelling Subwoofer',
    price: 499,
    defaultFinish: 'obsidian',
    availableFinishes: ['obsidian', 'frost', 'violet'],
    modelUrl: '/models/terra_sub.glb',
    studioPortraits: {
      primary: '/images/catalog/alpha-terra-sub-primary.webp',
      alternate: '/images/catalog/alpha-terra-sub-alternate.webp',
    },
    orbitIndex: 3,
    orbitStageArchetype: 'seismic-well',
    orbitProductScale: 0.68,
    orbitPlinthHeight: 0.42,
    orbitAccentHex: '#C8B294',
    orbitRimHex: '#DFD2BE',
    description:
      'Suspended on a CNC-milled champagne-titanium cross cradle and four isolation spikes, dual opposing 10-inch concave drivers cancel internal cabinet reaction forces—delivering 22 Hz weight in complete mechanical silence.',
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
    environmentalRating: 'Indoor Architectural',
    features: [
      'Dual opposing 10-inch front & rear force-cancelling drivers',
      'Cross-beam CNC billet cradle on four floor isolation spikes',
      'Zero-latency 5.8 GHz wireless sync with Arc Cinema Bar or Monolith 01',
    ],
    compatibleIds: ['alpha-arc-atmos', 'alpha-monolith-01'],
    inListeningRoom: true,
    listeningRoomStopIndex: 2,
  },

  // 4. ALPHA Titan 800 ($849) — Tapered Acoustic Wing Tower w/ Crown Dispersion Lens
  {
    id: 'alpha-titan-800',
    sku: 'ALP-TTN-800',
    name: 'ALPHA Titan 800',
    shortTitle: 'Titan 800',
    editorialHeadline: 'Eight hundred watts of monumental acoustic projection.',
    shortDiscoveryLine: '800W dual-8" tower with crown dispersion lens.',
    categoryLabel: 'High-SPL Acoustic Tower',
    price: 849,
    defaultFinish: 'obsidian',
    availableFinishes: ['obsidian', 'violet', 'ultramarine'],
    modelUrl: '/models/titan_800.glb',
    studioPortraits: {
      primary: '/images/catalog/alpha-titan-800-primary.webp',
      alternate: '/images/catalog/alpha-titan-800-alternate.webp',
    },
    orbitIndex: 4,
    orbitStageArchetype: 'tower-columns',
    orbitProductScale: 1.24,
    orbitPlinthHeight: 0.28,
    orbitAccentHex: '#D4B483',
    orbitRimHex: '#EAE0D0',
    description:
      'Engineered with sculpted side acoustic wings and a top-mounted 180-degree acoustic dispersion lens. Dual 8-inch long-throw drivers reach 118 dB SPL down to 28 Hz with studio XLR/TRS routing.',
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
    environmentalRating: 'IPX4 Splashproof',
    features: [
      'Crown acoustic dispersion lens for wide horizontal treble clarity',
      'Sculpted walnut/anodized side acoustic wing blades',
      'Low-latency balanced XLR and 1/4-inch inputs for live performance',
    ],
    compatibleIds: [],
    inListeningRoom: false,
  },

  // 5. ALPHA Nomad Pro ($229) — Nordic Sage Wraparound Lamella Basket-Capsule
  {
    id: 'alpha-nomad-pro',
    sku: 'ALP-NMD-PRO',
    name: 'ALPHA Nomad Pro',
    shortTitle: 'Nomad Pro',
    editorialHeadline: 'Tactile lamella acoustics, sealed for open terrain.',
    shortDiscoveryLine: 'IP67 woven-lamella 80W portable · 24h autonomy.',
    categoryLabel: 'IP67 Portable Instrument',
    price: 229,
    defaultFinish: 'cyan',
    availableFinishes: ['cyan', 'frost', 'lime', 'obsidian'],
    modelUrl: '/models/nomad_pro.glb',
    studioPortraits: {
      primary: '/images/catalog/alpha-nomad-pro-primary.webp',
      alternate: '/images/catalog/alpha-nomad-pro-alternate.webp',
    },
    orbitIndex: 5,
    orbitStageArchetype: 'terrace-steps',
    orbitProductScale: 0.66,
    orbitPlinthHeight: 0.72,
    orbitAccentHex: '#C8B294',
    orbitRimHex: '#EFE6D8',
    description:
      'Sculpted into an oval stadium basket wrapped in alternating anodized sage and oiled timber acoustic ribs beneath a pivoting champagne-titanium arch handle—delivering 24 hours of IP67 weatherproof sound.',
    essentialSpecs: [
      { label: 'Enclosure', value: 'IP67 Anodized & Lamella Cage' },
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
    environmentalRating: 'IP67 Waterproof & Dustproof (1m / 30min)',
    features: [
      '360-degree wraparound anodized & oiled-walnut acoustic rib cage',
      'Pivoting CNC-machined champagne-titanium carry arch',
      'Fully sealed IP67 waterproof internal acoustic core',
    ],
    compatibleIds: ['alpha-iso-dock'],
    inListeningRoom: true,
    listeningRoomStopIndex: 3,
  },

  // 6. ALPHA Pulse Go ($129) — Terracotta Clay Concentric-Louver Pebble Monolith
  {
    id: 'alpha-pulse-mini',
    sku: 'ALP-PLS-MN',
    name: 'ALPHA Pulse Go',
    shortTitle: 'Pulse Go',
    editorialHeadline: 'Concentric radial precision in the palm of your hand.',
    shortDiscoveryLine: '40W IP67 radial-louver pebble transducer · 480g.',
    categoryLabel: 'Compact Portable Speaker',
    price: 129,
    defaultFinish: 'lime',
    availableFinishes: ['lime', 'frost', 'cyan', 'obsidian'],
    modelUrl: '/models/pulse_go.glb',
    studioPortraits: {
      primary: '/images/catalog/alpha-pulse-mini-primary.webp',
      alternate: '/images/catalog/alpha-pulse-mini-alternate.webp',
    },
    orbitIndex: 6,
    orbitStageArchetype: 'elevated-needle',
    orbitProductScale: 0.64,
    orbitPlinthHeight: 0.88,
    orbitAccentHex: '#D4B483',
    orbitRimHex: '#F2E8D8',
    description:
      'Lathe-sculpted into a tactile terracotta ceramic-alloy pebble with concentric acoustic louver rings and a machined billet strap eyelet. Projects 16 hours of articulate dispersion from a 480-gram body.',
    essentialSpecs: [
      { label: 'Enclosure', value: 'IP67 Ceramic-Alloy · 0.48 kg' },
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
    environmentalRating: 'IP67 Waterproof',
    features: [
      'Concentric radial acoustic protection rings over coaxial driver',
      'True Wireless Stereo (TWS) pairing with a second Pulse Go',
      '15-minute rapid USB-C charge yields 4 hours of playback',
    ],
    compatibleIds: ['alpha-iso-dock'],
    inListeningRoom: false,
  },

  // 7. ALPHA Magnetic Iso-Dock & Strap ($79) — Fluted 3-Tier Lathe Decoupling Plinth
  {
    id: 'alpha-iso-dock',
    sku: 'ALP-ACC-DCK',
    name: 'ALPHA Magnetic Iso-Dock & Strap',
    shortTitle: 'Iso-Dock & Strap',
    editorialHeadline: 'Fluted billet lathework, magnetic power, zero resonance.',
    shortDiscoveryLine: '45W fluted charging & Sorbothane decoupling plinth.',
    categoryLabel: 'Charging & Isolation Plinth',
    price: 79,
    defaultFinish: 'frost',
    availableFinishes: ['frost', 'obsidian', 'violet'],
    modelUrl: '/models/room/iso_dock_residential.glb',
    studioPortraits: {
      primary: '/images/catalog/alpha-iso-dock-primary.webp',
      alternate: '/images/catalog/alpha-iso-dock-alternate.webp',
    },
    orbitIndex: 7,
    orbitStageArchetype: 'atelier-vitrine',
    orbitProductScale: 0.58,
    orbitPlinthHeight: 0.90,
    orbitAccentHex: '#D4B483',
    orbitRimHex: '#F4ECE0',
    description:
      'Turned from solid ceramic-alabaster billet with 48 micro-fluted perimeter notches above a high-density Sorbothane acoustic pad—decoupling low-frequency vibration while delivering 45W magnetic pogo power.',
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
    environmentalRating: 'IPX4 Plinth / Weatherproof Strap',
    features: [
      '48-flute CNC-knurled perimeter collar over Sorbothane base',
      'Instant magnetic pogo-pin alignment without cable wear',
      'Compatible with Monolith 01, Nomad Pro, and Pulse Go',
    ],
    compatibleIds: ['alpha-monolith-01', 'alpha-nomad-pro', 'alpha-pulse-mini'],
    inListeningRoom: true,
    listeningRoomStopIndex: 4,
  },
];

export const PRODUCT_MAP: Record<string, CatalogProduct> = Object.fromEntries(
  CATALOG_PRODUCTS.map((product) => [product.id, product])
);

export const ROOM_PRODUCT_PLACEMENTS: RoomProductPlacement[] = [
  // 01. MONOLITH 01 — Glides smoothly from West off-frustum onto Honed Limestone Plinth (y = 0.52m)
  {
    stopIndex: 0,
    productId: 'alpha-monolith-01',
    modelUrl: '/models/monolith_01.glb',
    position: [-2.28, 0.52, -2.08],
    rotation: [0, 0.36, 0],
    scale: 0.26,
    centerHeightOffset: 0.29,
    shadowFootprint: [0.56, 0.38],
    assemblyOffset: [-2.65, 0.32, 0.45],
    assemblyRotY: -0.32,
    assemblyWindow: [0.40, 0.86],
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
    departArcLift: 0.07,
    sculpturalRestYaw: -0.42,
    rotationDirection: 1,
    maxPitchX: 0.115,
    maxSlantZ: 0.042,
    inspectionZoomDepth: 0.18,
    inspectionZoomFocusY: 0.05,
    interactionHint: 'DRAG TO EXPLORE',
    lightingRig: {
      keyOffset: [0.88, 1.22, 1.12],
      keyColor: '#F6EFE3',
      keyIntensity: 4.1,
      rimOffset: [-0.95, 0.68, -0.32],
      rimColor: '#E5D5BE',
      rimIntensity: 3.1,
    },
  },

  // 02. ARC CINEMA BAR — Descends smoothly from upper architectural soffit onto Credenza (y = 0.54m)
  {
    stopIndex: 1,
    productId: 'alpha-arc-atmos',
    modelUrl: '/models/arc_cinema_bar.glb',
    position: [0.0, 0.54, -2.62],
    rotation: [0, 0, 0],
    scale: 0.38,
    centerHeightOffset: 0.09,
    shadowFootprint: [1.34, 0.30],
    assemblyOffset: [0.0, 2.55, 0.38],
    assemblyRotY: 0.14,
    assemblyWindow: [0.44, 0.88],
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
    lightingRig: {
      keyOffset: [-0.68, 1.28, 1.18],
      keyColor: '#F6EFE3',
      keyIntensity: 3.9,
      rimOffset: [0.92, 0.88, -0.25],
      rimColor: '#DFCDAE',
      rimIntensity: 3.0,
    },
  },

  // 03. TERRA SUB — Glides smoothly from East gallery wing onto Smoked Oak Floor (y = 0.00m)
  {
    stopIndex: 2,
    productId: 'alpha-terra-sub',
    modelUrl: '/models/terra_sub.glb',
    position: [1.78, 0.0, -2.42],
    rotation: [0, -0.22, 0],
    scale: 0.27,
    centerHeightOffset: 0.21,
    shadowFootprint: [0.54, 0.54],
    assemblyOffset: [2.75, 0.24, 0.55],
    assemblyRotY: 0.28,
    assemblyWindow: [0.46, 0.90],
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
    lightingRig: {
      keyOffset: [-0.78, 0.96, 1.08],
      keyColor: '#F5EDE0',
      keyIntensity: 4.0,
      rimOffset: [0.78, 0.68, -0.42],
      rimColor: '#DFC7A4',
      rimIntensity: 3.2,
    },
  },

  // 04. NOMAD PRO — Glides smoothly from West lounge onto Honed Basalt Coffee Table (exact y = 0.35m!)
  {
    stopIndex: 3,
    productId: 'alpha-nomad-pro',
    modelUrl: '/models/nomad_pro.glb',
    position: [-0.28, 0.35, -0.22],
    rotation: [0, 0.28, 0],
    scale: 0.22,
    centerHeightOffset: 0.095,
    shadowFootprint: [0.42, 0.22],
    assemblyOffset: [-2.85, 0.22, 0.95],
    assemblyRotY: -0.38,
    assemblyWindow: [0.52, 0.94],
    transitionViaPos: [0.82, 0.92, 0.62],
    transitionViaLookAt: [0.16, 0.42, -0.78],
    focusCameraPos: [-0.08, 0.84, 0.94],
    focusLookAt: [-0.32, 0.42, -0.18],
    focusFov: 29,
    heroSide: 'right',
    editorialEnterFrom: 'right',
    editorialRestSide: 'left',
    stageDistance: 1.18,
    stageHorizontalOffset: 0.41,
    stageVerticalOffset: 0.10,
    stageBasePitch: 0.04,
    departDuration: 1.92,
    departArcLift: 0.09,
    sculpturalRestYaw: -0.44,
    rotationDirection: -1,
    maxPitchX: 0.145,
    maxSlantZ: 0.048,
    inspectionZoomDepth: 0.18,
    inspectionZoomFocusY: 0.02,
    interactionHint: 'ROTATE TO DISCOVER',
    lightingRig: {
      keyOffset: [-0.58, 0.92, 0.76],
      keyColor: '#F6EFE3',
      keyIntensity: 3.9,
      rimOffset: [0.68, 0.54, -0.36],
      rimColor: '#E4D3BA',
      rimIntensity: 3.1,
    },
  },

  // 05. MAGNETIC ISO-DOCK & STRAP — Glides smoothly from East lounge onto Side Pedestal (exact y = 0.52m)
  {
    stopIndex: 4,
    productId: 'alpha-iso-dock',
    modelUrl: '/models/room/iso_dock_residential.glb',
    position: [1.78, 0.52, 0.72],
    rotation: [0, -0.42, 0],
    scale: 0.19,
    centerHeightOffset: 0.035,
    shadowFootprint: [0.32, 0.32],
    assemblyOffset: [2.35, 0.28, 0.85],
    assemblyRotY: 0.42,
    assemblyWindow: [0.54, 0.96],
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
    lightingRig: {
      keyOffset: [-0.52, 0.78, 0.58],
      keyColor: '#F6F0E6',
      keyIntensity: 3.9,
      rimOffset: [0.58, 0.38, -0.46],
      rimColor: '#DFCDAE',
      rimIntensity: 3.0,
    },
  },
];
