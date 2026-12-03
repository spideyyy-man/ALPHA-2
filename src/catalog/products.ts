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
  /** Product-specific Orbit Stage architecture & spatial scale (Part D1 & D2) */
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
 * PART B1 & B2 — ALPHA FUTURE Industrial Material Finishes.
 * Satin anodized alloys, ceramic frost mattes, deep obsidian enamels, and precision titanium details.
 */
export const FINISH_SWATCHES: Record<FinishId, FinishSwatch> = {
  ultramarine: {
    id: 'ultramarine',
    name: 'Electric Ultramarine',
    chassisHex: '#334EE0',
    secondaryHex: '#18245E',
    baffleHex: '#0D1226',
    trimHex: '#DCE3F2',
    accentSlitHex: '#50D9E8',
    roughness: 0.34,
    metalness: 0.84,
    clearcoat: 0.16,
  },
  frost: {
    id: 'frost',
    name: 'Ceramic Frost',
    chassisHex: '#D8E0F0',
    secondaryHex: '#232D54',
    baffleHex: '#131933',
    trimHex: '#F0F4FC',
    accentSlitHex: '#405CFF',
    roughness: 0.36,
    metalness: 0.42,
    clearcoat: 0.24,
  },
  obsidian: {
    id: 'obsidian',
    name: 'Obsidian Enamel',
    chassisHex: '#161E3F',
    secondaryHex: '#2A356B',
    baffleHex: '#0B0F21',
    trimHex: '#9875FF',
    accentSlitHex: '#50D9E8',
    roughness: 0.26,
    metalness: 0.72,
    clearcoat: 0.52,
  },
  cyan: {
    id: 'cyan',
    name: 'Ion Cyan Alloy',
    chassisHex: '#35B2C6',
    secondaryHex: '#14203E',
    baffleHex: '#0E152B',
    trimHex: '#E4EAF6',
    accentSlitHex: '#D5F36A',
    roughness: 0.33,
    metalness: 0.82,
    clearcoat: 0.14,
  },
  violet: {
    id: 'violet',
    name: 'Spectral Violet',
    chassisHex: '#684FD1',
    secondaryHex: '#DFDFFA',
    baffleHex: '#11152E',
    trimHex: '#E2E7F5',
    accentSlitHex: '#50D9E8',
    roughness: 0.32,
    metalness: 0.80,
    clearcoat: 0.22,
  },
  lime: {
    id: 'lime',
    name: 'Acid Lime Ceramic',
    chassisHex: '#C6E65A',
    secondaryHex: '#151C38',
    baffleHex: '#10152B',
    trimHex: '#E8ECF5',
    accentSlitHex: '#405CFF',
    roughness: 0.37,
    metalness: 0.54,
    clearcoat: 0.20,
  },
};

/**
 * PART B2 & D2 — Complete Eight-Product ALPHA Catalogue with Distinct Product-Specific
 * Future Material Identities & Bespoke Circular Orbit Stages.
 */
export const CATALOG_PRODUCTS: CatalogProduct[] = [
  // 0. ALPHA Monolith 01 ($599) — Electric Ultramarine Anodized Billet
  {
    id: 'alpha-monolith-01',
    sku: 'ALP-MNL-01',
    name: 'ALPHA Monolith 01',
    shortTitle: 'Monolith 01',
    editorialHeadline: 'Sculptural acoustic mass, milled in ultramarine billet.',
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
    orbitAccentHex: '#405CFF',
    orbitRimHex: '#50D9E8',
    description:
      'Extruded from a single block of aluminum with opposing force-cancelling bass radiators. Monolith 01 maps spatial room boundaries automatically, projecting wide reference clarity with zero cabinet vibration.',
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
      'Stereo and multi-zone AuraCast synchronization up to 8 units',
      'Precision-weighted CNC rotary crown at base',
    ],
    compatibleIds: ['alpha-iso-dock', 'alpha-terra-sub'],
    inListeningRoom: true,
    listeningRoomStopIndex: 0,
  },

  // 1. ALPHA Reference Duo ($1,149) — Spectral Violet & Ceramic Frost Stereo Pair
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
    availableFinishes: ['violet', 'ultramarine', 'frost'],
    modelUrl: '/models/reference_duo.glb',
    studioPortraits: {
      primary: '/images/catalog/alpha-studio-duo-primary.webp',
      alternate: '/images/catalog/alpha-studio-duo-alternate.webp',
    },
    orbitIndex: 1,
    orbitStageArchetype: 'stereo-alcove',
    orbitProductScale: 0.60,
    orbitPlinthHeight: 0.62,
    orbitAccentHex: '#9875FF',
    orbitRimHex: '#E8ECF5',
    description:
      'Two acoustically matched ALPHA reference monitors pre-calibrated as a phase-coherent Left/Right audiophile stage—combining satin violet-anodized cheeks, ceramic frost waveguides, and an uncompressed 24-bit/192kHz link.',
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
      'Holographic three-dimensional stereo imaging',
      'Uncompressed 24-bit/192kHz inter-speaker optical wireless link',
    ],
    compatibleIds: ['alpha-iso-dock'],
    inListeningRoom: false,
  },

  // 2. ALPHA Arc Cinema Bar ($749) — Ceramic Frost & Midnight Acoustic Span
  {
    id: 'alpha-arc-atmos',
    sku: 'ALP-ARC-712',
    name: 'ALPHA Arc Cinema Bar',
    shortTitle: 'Arc Cinema Bar',
    editorialHeadline: 'Eleven spatial channels poised in one ceramic-frost blade.',
    shortDiscoveryLine: '7.1.2 Dolby Atmos architectural soundbar.',
    categoryLabel: '7.1.2 Spatial Soundbar',
    price: 749,
    defaultFinish: 'frost',
    availableFinishes: ['frost', 'obsidian', 'ultramarine'],
    modelUrl: '/models/arc_cinema_bar.glb',
    studioPortraits: {
      primary: '/images/catalog/alpha-arc-atmos-primary.webp',
      alternate: '/images/catalog/alpha-arc-atmos-alternate.webp',
    },
    orbitIndex: 2,
    orbitStageArchetype: 'horizon-blade',
    orbitProductScale: 1.62,
    orbitPlinthHeight: 0.74,
    orbitAccentHex: '#50D9E8',
    orbitRimHex: '#405CFF',
    description:
      'Sculpted as a continuous ceramic-frost horizontal span. Eleven precision-angled transducers—including dual upward-firing height domes—project an enveloping spatial hemisphere with pinpoint dialogue focus.',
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
      'Dedicated center dialogue waveguide for articulate vocal projection',
      'Zero-latency 5.8 GHz link with ALPHA Terra Sub',
      'Includes flush-mount architectural steel wall bracket',
    ],
    compatibleIds: ['alpha-terra-sub'],
    inListeningRoom: true,
    listeningRoomStopIndex: 1,
  },

  // 3. ALPHA Terra Sub ($499) — Deep Obsidian Enamel & Violet Core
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
    availableFinishes: ['obsidian', 'violet', 'frost'],
    modelUrl: '/models/terra_sub.glb',
    studioPortraits: {
      primary: '/images/catalog/alpha-terra-sub-primary.webp',
      alternate: '/images/catalog/alpha-terra-sub-alternate.webp',
    },
    orbitIndex: 3,
    orbitStageArchetype: 'seismic-well',
    orbitProductScale: 0.68,
    orbitPlinthHeight: 0.42,
    orbitAccentHex: '#9875FF',
    orbitRimHex: '#50D9E8',
    description:
      'Finished in deep obsidian enamel on four machined titanium cones, dual opposing 10-inch long-throw drivers cancel internal reaction forces—delivering visceral 22 Hz weight while the enclosure stays completely motionless.',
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
      'Zero-latency 5.8 GHz wireless sync with Arc Cinema Bar or Monolith 01',
      'Continuous phase and room-gain DSP calibration dial',
      'Four CNC-machined titanium floor isolation cones',
    ],
    compatibleIds: ['alpha-arc-atmos', 'alpha-monolith-01'],
    inListeningRoom: true,
    listeningRoomStopIndex: 2,
  },

  // 4. ALPHA Titan 800 ($849) — Midnight Indigo & Spectral Violet Event Tower
  {
    id: 'alpha-titan-800',
    sku: 'ALP-TTN-800',
    name: 'ALPHA Titan 800',
    shortTitle: 'Titan 800',
    editorialHeadline: 'Eight hundred watts of monumental spatial projection.',
    shortDiscoveryLine: '800W dual-8" architectural performance tower.',
    categoryLabel: 'High-SPL Spatial Tower',
    price: 849,
    defaultFinish: 'violet',
    availableFinishes: ['violet', 'obsidian', 'ultramarine'],
    modelUrl: '/models/titan_800.glb',
    studioPortraits: {
      primary: '/images/catalog/alpha-titan-800-primary.webp',
      alternate: '/images/catalog/alpha-titan-800-alternate.webp',
    },
    orbitIndex: 4,
    orbitStageArchetype: 'tower-columns',
    orbitProductScale: 1.24,
    orbitPlinthHeight: 0.28,
    orbitAccentHex: '#405CFF',
    orbitRimHex: '#9875FF',
    description:
      'Engineered for expansive galleries, open terraces, and live electronic performance. Dual 8-inch long-throw drivers reach 118 dB SPL down to 28 Hz with studio XLR/TRS instrument routing.',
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
      'Dual 8-inch long-throw woofers with controlled optical ring presets',
      'Low-latency balanced XLR and 1/4-inch inputs for live decks',
      'Concealed telescopic handle and precision-machined castors',
    ],
    compatibleIds: [],
    inListeningRoom: false,
  },

  // 5. ALPHA Nomad Pro ($229) — Ion Cyan Anodized Field Capsule
  {
    id: 'alpha-nomad-pro',
    sku: 'ALP-NMD-PRO',
    name: 'ALPHA Nomad Pro',
    shortTitle: 'Nomad Pro',
    editorialHeadline: 'Ion-anodized portable acoustics sealed for open space.',
    shortDiscoveryLine: 'IP67 submersible 80W anodized capsule · 24h autonomy.',
    categoryLabel: 'IP67 Portable Instrument',
    price: 229,
    defaultFinish: 'cyan',
    availableFinishes: ['cyan', 'ultramarine', 'lime', 'frost'],
    modelUrl: '/models/nomad_pro.glb',
    studioPortraits: {
      primary: '/images/catalog/alpha-nomad-pro-primary.webp',
      alternate: '/images/catalog/alpha-nomad-pro-alternate.webp',
    },
    orbitIndex: 5,
    orbitStageArchetype: 'terrace-steps',
    orbitProductScale: 0.66,
    orbitPlinthHeight: 0.72,
    orbitAccentHex: '#50D9E8',
    orbitRimHex: '#E8ECF5',
    description:
      'An ion-cyan anodized aluminum capsule sealed against rain, dust, and open air. Nomad Pro transitions from interior architecture to open terrain with 24 hours of continuous high-excursion playback.',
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
    environmentalRating: 'IP67 Waterproof & Dustproof (1m / 30min)',
    features: [
      'Fully sealed IP67 waterproof & dustproof anodized housing',
      'Dual end-cap passive radiators with matte elastomer shock rings',
      'Machined frost-titanium carry handle',
    ],
    compatibleIds: ['alpha-iso-dock'],
    inListeningRoom: true,
    listeningRoomStopIndex: 3,
  },

  // 6. ALPHA Pulse Go ($129) — Acid Lime Experimental Pocket Edition
  {
    id: 'alpha-pulse-mini',
    sku: 'ALP-PLS-MN',
    name: 'ALPHA Pulse Go',
    shortTitle: 'Pulse Go',
    editorialHeadline: 'Compact kinetic form with unexpected vocal authority.',
    shortDiscoveryLine: '40W IP67 pocket ceramic-alloy transducer · 480g.',
    categoryLabel: 'Compact Portable Speaker',
    price: 129,
    defaultFinish: 'lime',
    availableFinishes: ['lime', 'cyan', 'ultramarine', 'frost'],
    modelUrl: '/models/pulse_go.glb',
    studioPortraits: {
      primary: '/images/catalog/alpha-pulse-mini-primary.webp',
      alternate: '/images/catalog/alpha-pulse-mini-alternate.webp',
    },
    orbitIndex: 6,
    orbitStageArchetype: 'elevated-needle',
    orbitProductScale: 0.64,
    orbitPlinthHeight: 0.88,
    orbitAccentHex: '#D5F36A',
    orbitRimHex: '#50D9E8',
    description:
      'Sculpted in tactile acid-lime ceramic-anodized alloy for studio desks, everyday carry, and travel. Delivers 16 hours of crisp dispersion inside a 480-gram waterproof housing.',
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
      'True Wireless Stereo (TWS) pairing with a second Pulse Go',
      'Beamforming noise-cancelling microphone array',
      '15-minute rapid USB-C charge yields 4 hours of playback',
    ],
    compatibleIds: ['alpha-iso-dock'],
    inListeningRoom: false,
  },

  // 7. ALPHA Magnetic Iso-Dock & Strap ($79) — Machined Frost Plinth
  {
    id: 'alpha-iso-dock',
    sku: 'ALP-ACC-DCK',
    name: 'ALPHA Magnetic Iso-Dock & Strap',
    shortTitle: 'Iso-Dock & Strap',
    editorialHeadline: 'Precision frost lathework, magnetic power, zero resonance.',
    shortDiscoveryLine: '45W magnetic charging & Sorbothane decoupling plinth.',
    categoryLabel: 'Charging & Isolation Plinth',
    price: 79,
    defaultFinish: 'frost',
    availableFinishes: ['frost', 'ultramarine', 'cyan'],
    modelUrl: '/models/room/iso_dock_residential.glb',
    studioPortraits: {
      primary: '/images/catalog/alpha-iso-dock-primary.webp',
      alternate: '/images/catalog/alpha-iso-dock-alternate.webp',
    },
    orbitIndex: 7,
    orbitStageArchetype: 'atelier-vitrine',
    orbitProductScale: 0.56,
    orbitPlinthHeight: 0.90,
    orbitAccentHex: '#D5F36A',
    orbitRimHex: '#405CFF',
    description:
      'Turned from solid frost-anodized aluminum above a high-density Sorbothane acoustic pad that decouples low-frequency vibration from architectural surfaces, paired with magnetic pogo contacts and a technical carry strap.',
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
      'Decouples bass resonance from glass, stone, and metal surfaces',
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
  // 01. MONOLITH 01 (Ultramarine) — Product: LEFT | Editorial: FROM LEFT -> RIGHT
  {
    stopIndex: 0,
    productId: 'alpha-monolith-01',
    modelUrl: '/models/monolith_01.glb',
    position: [-2.28, 0.52, -2.08],
    rotation: [0, 0.36, 0],
    scale: 0.26,
    centerHeightOffset: 0.29,
    shadowFootprint: [0.56, 0.38],
    assemblyOffset: [-1.85, 1.65, 1.15],
    assemblyRotY: -0.46,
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
    lightingRig: {
      keyOffset: [0.88, 1.22, 1.12],
      keyColor: '#EEF2FA',
      keyIntensity: 4.1,
      rimOffset: [-0.95, 0.68, -0.32],
      rimColor: '#50D9E8',
      rimIntensity: 3.4,
    },
  },

  // 02. ARC CINEMA BAR (Ceramic Frost) — Product: RIGHT | Editorial: FROM RIGHT -> LEFT
  {
    stopIndex: 1,
    productId: 'alpha-arc-atmos',
    modelUrl: '/models/arc_cinema_bar.glb',
    position: [0.0, 0.54, -2.62],
    rotation: [0, 0, 0],
    scale: 0.38,
    centerHeightOffset: 0.09,
    shadowFootprint: [1.34, 0.30],
    assemblyOffset: [0.45, 1.55, 1.65],
    assemblyRotY: 0.22,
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
    lightingRig: {
      keyOffset: [-0.68, 1.28, 1.18],
      keyColor: '#EEF2FA',
      keyIntensity: 3.9,
      rimOffset: [0.92, 0.88, -0.25],
      rimColor: '#405CFF',
      rimIntensity: 3.3,
    },
  },

  // 03. TERRA SUB (Obsidian Enamel + Violet) — Product: LEFT | Editorial: FROM LEFT -> RIGHT
  {
    stopIndex: 2,
    productId: 'alpha-terra-sub',
    modelUrl: '/models/terra_sub.glb',
    position: [1.78, 0.0, -2.42],
    rotation: [0, -0.22, 0],
    scale: 0.27,
    centerHeightOffset: 0.21,
    shadowFootprint: [0.54, 0.54],
    assemblyOffset: [1.85, 1.25, 1.05],
    assemblyRotY: 0.38,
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
    lightingRig: {
      keyOffset: [-0.78, 0.96, 1.08],
      keyColor: '#E8ECF5',
      keyIntensity: 4.0,
      rimOffset: [0.78, 0.68, -0.42],
      rimColor: '#9875FF',
      rimIntensity: 3.6,
    },
  },

  // 04. NOMAD PRO (Ion Cyan Alloy) — Product: RIGHT | Editorial: FROM RIGHT -> LEFT
  {
    stopIndex: 3,
    productId: 'alpha-nomad-pro',
    modelUrl: '/models/nomad_pro.glb',
    position: [-0.30, 0.428, -0.22],
    rotation: [0, 0.28, 0],
    scale: 0.21,
    centerHeightOffset: 0.095,
    shadowFootprint: [0.42, 0.22],
    assemblyOffset: [-1.45, 1.45, 1.35],
    assemblyRotY: -0.52,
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
    lightingRig: {
      keyOffset: [-0.58, 0.92, 0.76],
      keyColor: '#EEF2FA',
      keyIntensity: 3.9,
      rimOffset: [0.68, 0.54, -0.36],
      rimColor: '#50D9E8',
      rimIntensity: 3.4,
    },
  },

  // 05. MAGNETIC ISO-DOCK & STRAP (Machined Frost) — Product: LEFT | Editorial: FROM LEFT -> RIGHT
  {
    stopIndex: 4,
    productId: 'alpha-iso-dock',
    modelUrl: '/models/room/iso_dock_residential.glb',
    position: [1.78, 0.52, 0.72],
    rotation: [0, -0.42, 0],
    scale: 0.19,
    centerHeightOffset: 0.035,
    shadowFootprint: [0.32, 0.32],
    assemblyOffset: [1.35, 1.35, 1.15],
    assemblyRotY: 0.58,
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
    lightingRig: {
      keyOffset: [-0.52, 0.78, 0.58],
      keyColor: '#F0F4FC',
      keyIntensity: 3.9,
      rimOffset: [0.58, 0.38, -0.46],
      rimColor: '#405CFF',
      rimIntensity: 3.2,
    },
  },
];
