export type FinishId =
  | 'ultramarine'
  | 'frost'
  | 'obsidian'
  | 'cyan'
  | 'violet'
  | 'lime';

export interface FinishSwatch {
  id: FinishId;
  name: string;
  materialNote: string;
  chassisHex: string;
  secondaryHex: string;
  baffleHex: string;
  trimHex: string;
  accentSlitHex: string;
  roughness: number;
  metalness: number;
  clearcoat: number;
}

export interface ProductSpecLine {
  label: string;
  value: string;
}

export interface ProductBenefitModule {
  metric: string;
  title: string;
  detail: string;
}

export interface ProductSpecGroup {
  groupTitle: string;
  items: ProductSpecLine[];
}

export type StudioCameraFrameId = 'hero' | 'macro' | 'front' | 'profile';

export interface StudioCameraFramePreset {
  id: StudioCameraFrameId;
  shortLabel: string;
  frameTitle: string;
  /** Additional yaw (radians) applied relative to baseYaw */
  yawDelta: number;
  /** Additional pitch (radians) applied relative to basePitch */
  pitchDelta: number;
  /** Camera zoom factor (>1 zooms cleanly into macro craft details) */
  zoom: number;
  /** Camera azimuth multiplier (x offset ratio on camera orbit) */
  camAzimuth: number;
  /** Camera vertical elevation offset (meters in normalized studio space) */
  camHeightBias: number;
  /** Normalized focus target shift [x, y, z] so macro frames land dead-center on dials/horns/louvers */
  targetOffset: [number, number, number];
}

export interface ProductStudioFraming {
  /** Wide horizontal bars vs tall towers vs low-profile accessories get tailored framing */
  layoutArchetype: 'monolith' | 'wide-horizon' | 'stereo-pair' | 'tower' | 'compact' | 'low-profile';
  cameraDistanceMultiplier: number;
  cameraElevationOffset: number;
  baseYaw: number;
  basePitch: number;
  idleMotion: 'sculptural-arc' | 'horizon-sweep' | 'portal-turn' | 'top-tilt';
  plinthTheme: 'frost' | 'graphite';
  cameraFrames: Record<StudioCameraFrameId, StudioCameraFramePreset>;
}

export type OrbitStageArchetype =
  | 'portal-monolith'
  | 'stereo-alcove'
  | 'horizon-blade'
  | 'seismic-well'
  | 'tower-columns'
  | 'terrace-steps'
  | 'elevated-needle'
  | 'atelier-vitrine';

export interface CatalogProduct {
  id: string;
  sku: string;
  name: string;
  shortTitle: string;
  positioningStatement: string;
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
  keyBenefits: ProductBenefitModule[];
  specGroups: ProductSpecGroup[];
  studioFraming: ProductStudioFraming;
  essentialSpecs: ProductSpecLine[];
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

export type StageSide = 'left' | 'right';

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
  interactionHint: 'Drag to rotate' | 'Drag to inspect';
  lightingRig: ProductLightingRig;
}

/**
 * ALPHA 2.0 — Curated Museum-Grade Industrial Audio Hardware Finishes.
 * Bead-blasted anodized metals, warm mineral ceramics, and architectural alloys
 * inspired by Bang & Olufsen, Leica, Braun, and Teenage Engineering hardware craft.
 */
export const FINISH_SWATCHES: Record<FinishId, FinishSwatch> = {
  obsidian: {
    id: 'obsidian',
    name: 'Obsidian Titanium',
    materialNote: 'Bead-blasted obsidian aluminum · Brushed champagne bronze trim',
    chassisHex: '#181B21',
    secondaryHex: '#252932',
    baffleHex: '#0C0E13',
    trimHex: '#C6AE87',
    accentSlitHex: '#F1E6D2',
    roughness: 0.28,
    metalness: 0.88,
    clearcoat: 0.04,
  },
  frost: {
    id: 'frost',
    name: 'Ceramic Frost',
    materialNote: 'Warm limestone mineral ceramic · Raw brushed aluminum',
    chassisHex: '#E4E0D8',
    secondaryHex: '#9FA6B2',
    baffleHex: '#14171E',
    trimHex: '#CBD1DA',
    accentSlitHex: '#EEF2F7',
    roughness: 0.46,
    metalness: 0.0,
    clearcoat: 0.0,
  },
  ultramarine: {
    id: 'ultramarine',
    name: 'Midnight Cobalt',
    materialNote: 'Deep marine-slate anodized alloy · Satin brushed titanium',
    chassisHex: '#1B2844',
    secondaryHex: '#222836',
    baffleHex: '#0D1119',
    trimHex: '#D5DBE5',
    accentSlitHex: '#DCE8F8',
    roughness: 0.29,
    metalness: 0.86,
    clearcoat: 0.04,
  },
  cyan: {
    id: 'cyan',
    name: 'Glacier Slate',
    materialNote: 'Nordic anodized fjord-slate · Forged raw titanium arch',
    chassisHex: '#4E6B78',
    secondaryHex: '#222730',
    baffleHex: '#0E1218',
    trimHex: '#DCE2EA',
    accentSlitHex: '#E5F0F4',
    roughness: 0.34,
    metalness: 0.78,
    clearcoat: 0.03,
  },
  violet: {
    id: 'violet',
    name: 'Smoked Graphite',
    materialNote: 'Architectural pewter gunmetal · Warm champagne hardware',
    chassisHex: '#2C2F3A',
    secondaryHex: '#1F222B',
    baffleHex: '#0D0F15',
    trimHex: '#CBB798',
    accentSlitHex: '#EFE5D4',
    roughness: 0.25,
    metalness: 0.90,
    clearcoat: 0.05,
  },
  lime: {
    id: 'lime',
    name: 'Field Olive',
    materialNote: 'Muted expedition anodized aluminum · Warm brass crown',
    chassisHex: '#5D6857',
    secondaryHex: '#252925',
    baffleHex: '#0F1210',
    trimHex: '#C8B088',
    accentSlitHex: '#EFE8D8',
    roughness: 0.42,
    metalness: 0.48,
    clearcoat: 0.02,
  },
};

export const CATALOG_PRODUCTS: CatalogProduct[] = [
  // 0. ALPHA Monolith 01 ($599) — Flagship Wireless Reference Speaker
  {
    id: 'alpha-monolith-01',
    sku: 'ALP-MNL-01',
    name: 'ALPHA Monolith 01',
    shortTitle: 'Monolith 01',
    positioningStatement:
      'A 320W bi-amplified architectural instrument milled for room-calibrated clarity, on or off the cord.',
    editorialHeadline: 'Sculpted mass. Uncolored reference sound.',
    shortDiscoveryLine: '320W bi-amplified architectural reference · 18h cordless.',
    categoryLabel: 'Wireless Reference Speaker',
    price: 599,
    defaultFinish: 'obsidian',
    availableFinishes: ['obsidian', 'frost', 'ultramarine', 'violet'],
    modelUrl: '/models/monolith_01.glb',
    studioPortraits: {
      primary: '/images/catalog/alpha-monolith-01-primary.webp',
      alternate: '/images/catalog/alpha-monolith-01-alternate.webp',
    },
    orbitIndex: 0,
    orbitStageArchetype: 'portal-monolith',
    orbitProductScale: 1.08,
    orbitPlinthHeight: 0.68,
    orbitAccentHex: '#C6AE87',
    orbitRimHex: '#E6E2DA',
    description:
      'Conceived for rooms where sound belongs to the architecture. Monolith 01 unites a bead-blasted unibody chassis, twenty-one milled vertical acoustic lamellae over woven wool cloth, and weighted diamond-knurled EQ dials—automatically tuning its low-frequency output to surrounding walls.',
    keyBenefits: [
      {
        metric: '320W Class-D',
        title: 'Bi-amplified authority',
        detail: 'Dedicated amplification for high and low drivers preserves effortless micro-dynamics from midnight listening to room-filling scale.',
      },
      {
        metric: '36 Hz – 24 kHz',
        title: 'Room-boundary calibration',
        detail: 'Built-in measurement microphones sense wall distance and sculpt bass balance automatically.',
      },
      {
        metric: '18h / AC Mains',
        title: 'Untethered listening',
        detail: 'Move cleanly from desk to terrace on battery, or anchor permanently on AC mains or Magnetic Iso-Dock.',
      },
    ],
    specGroups: [
      {
        groupTitle: 'Acoustic Performance',
        items: [
          { label: 'Amplification', value: '320W Peak Bi-Amplified Class-D' },
          { label: 'Frequency response', value: '36 Hz – 24,000 Hz' },
        ],
      },
      {
        groupTitle: 'Physical Architecture',
        items: [
          { label: 'Dimensions', value: '290 × 185 × 140 mm' },
          { label: 'Mass', value: '4.6 kg' },
          { label: 'Environmental rating', value: 'IPX4 Splash Resistant' },
        ],
      },
      {
        groupTitle: 'Connectivity & Power',
        items: [
          { label: 'Wireless & wired', value: 'Wi-Fi 6, AirPlay 2, Spotify Connect, Bluetooth 5.4, USB-C DAC' },
          { label: 'Power', value: '18 Hours Cordless / AC Mains' },
        ],
      },
    ],
    studioFraming: {
      layoutArchetype: 'monolith',
      cameraDistanceMultiplier: 0.88,
      cameraElevationOffset: 0.08,
      baseYaw: 0.34,
      basePitch: 0.02,
      idleMotion: 'sculptural-arc',
      plinthTheme: 'frost',
      cameraFrames: {
        hero: {
          id: 'hero',
          shortLabel: '01 Hero',
          frameTitle: 'Sculptural 3/4 Architecture',
          yawDelta: 0,
          pitchDelta: 0,
          zoom: 1.0,
          camAzimuth: -0.44,
          camHeightBias: 0.14,
          targetOffset: [0, 0.0, 0],
        },
        macro: {
          id: 'macro',
          shortLabel: '02 Detail',
          frameTitle: 'Milled Rotary Terrace & Lamellae',
          yawDelta: -0.58,
          pitchDelta: 0.0,
          zoom: 1.62,
          camAzimuth: 0.32,
          camHeightBias: 0.56,
          targetOffset: [0.08, 0.24, -0.05],
        },
        front: {
          id: 'front',
          shortLabel: '03 Front',
          frameTitle: '21-Blade Vertical Lamella Fascia',
          yawDelta: -0.34,
          pitchDelta: -0.02,
          zoom: 1.06,
          camAzimuth: 0.0,
          camHeightBias: 0.04,
          targetOffset: [0, 0.0, 0],
        },
        profile: {
          id: 'profile',
          shortLabel: '04 Profile',
          frameTitle: 'Unibody Chamfer & Perimeter Seam',
          yawDelta: 1.08,
          pitchDelta: 0.0,
          zoom: 1.04,
          camAzimuth: -0.18,
          camHeightBias: 0.08,
          targetOffset: [0, 0.0, 0],
        },
      },
    },
    essentialSpecs: [
      { label: 'Amplification', value: '320W Bi-Amplified' },
      { label: 'Frequency', value: '36 Hz – 24 kHz' },
      { label: 'Autonomy', value: '18h Cordless / AC' },
    ],
    dimensions: '290 × 185 × 140 mm',
    dimensionsMm: [290, 185, 140],
    weight: '4.6 kg',
    weightKg: 4.6,
    powerOutput: '320W Peak Bi-Amplified',
    frequencyResponse: '36 Hz — 24,000 Hz',
    isAccessory: false,
    connectivity: 'Wi-Fi 6, AirPlay 2, Spotify Connect, Bluetooth 5.4, USB-C DAC',
    powerSource: '18 Hours Cordless / AC Mains',
    environmentalRating: 'IPX4 Splash Resistant',
    features: [
      'Automatic room-boundary acoustic calibration via built-in microphone array',
      'Weighted diamond-knurled rotary controls and billet power toggle on top terrace',
      'Direct USB-C lossless DAC input alongside Wi-Fi 6 and AirPlay 2 streaming',
    ],
    compatibleIds: ['alpha-iso-dock', 'alpha-terra-sub'],
    inListeningRoom: true,
    listeningRoomStopIndex: 0,
  },

  // 1. ALPHA Reference Duo ($1,149) — Active Stereo Monitor Pair
  {
    id: 'alpha-studio-duo',
    sku: 'ALP-STD-DUO',
    name: 'ALPHA Reference Duo',
    shortTitle: 'Reference Duo',
    positioningStatement:
      'Matched 640W active studio monitors locked over uncompressed 24-bit/192kHz optical sync, ready for direct vinyl playback.',
    editorialHeadline: 'True stereo separation, freed from cables.',
    shortDiscoveryLine: '640W matched active monitors · Phono MM & HDMI ARC.',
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
    orbitProductScale: 0.88,
    orbitPlinthHeight: 0.64,
    orbitAccentHex: '#CBB798',
    orbitRimHex: '#E6E9F0',
    description:
      'Engineered for mastering rooms, vinyl shelves, and open living architecture. Each monitor pairs a vaned constant-directivity acoustic horn with a 6.5-inch spun-alloy driver and solid billet phase plug—communicating over a phase-locked 24-bit/192kHz link with zero external amplifier rack.',
    keyBenefits: [
      {
        metric: '640W System',
        title: 'Pinpoint stereo imaging',
        detail: 'Independent bi-amplified power inside both Left and Right enclosures locks vocal center and stage width cleanly.',
      },
      {
        metric: 'Phono MM + ARC',
        title: 'Direct vinyl & screen inputs',
        detail: 'Built-in Moving Magnet turntable preamplifier and HDMI ARC eliminate bulky external receivers.',
      },
      {
        metric: '24-bit / 192 kHz',
        title: 'Lossless stereo bridge',
        detail: 'Uncompressed optical wireless link keeps Left and Right timing phase-aligned down to sub-microseconds.',
      },
    ],
    specGroups: [
      {
        groupTitle: 'Acoustic Performance',
        items: [
          { label: 'System power', value: '640W Combined Bi-Amplified' },
          { label: 'Frequency response', value: '32 Hz – 24,000 Hz' },
        ],
      },
      {
        groupTitle: 'Physical Architecture',
        items: [
          { label: 'Dimensions', value: '2 × (290 × 185 × 140 mm)' },
          { label: 'Combined mass', value: '9.2 kg (Pair)' },
          { label: 'Placement', value: 'Indoor / Covered Terrace' },
        ],
      },
      {
        groupTitle: 'Connectivity & Power',
        items: [
          { label: 'Inputs', value: 'Turntable Phono RCA, HDMI ARC, Optical, Wi-Fi, Bluetooth 5.4' },
          { label: 'Power', value: 'AC Mains + 18h Cordless Mode' },
        ],
      },
    ],
    studioFraming: {
      layoutArchetype: 'stereo-pair',
      cameraDistanceMultiplier: 0.90,
      cameraElevationOffset: 0.04,
      baseYaw: 0.22,
      basePitch: 0.01,
      idleMotion: 'sculptural-arc',
      plinthTheme: 'frost',
      cameraFrames: {
        hero: {
          id: 'hero',
          shortLabel: '01 Hero',
          frameTitle: 'Matched Stereo Pair Elevation',
          yawDelta: 0,
          pitchDelta: 0,
          zoom: 1.0,
          camAzimuth: -0.38,
          camHeightBias: 0.08,
          targetOffset: [0, 0.02, 0],
        },
        macro: {
          id: 'macro',
          shortLabel: '02 Detail',
          frameTitle: 'Vaned Waveguide & Billet Phase Plug',
          yawDelta: -0.44,
          pitchDelta: 0.0,
          zoom: 1.72,
          camAzimuth: 0.34,
          camHeightBias: 0.08,
          targetOffset: [-0.36, 0.08, 0.04],
        },
        front: {
          id: 'front',
          shortLabel: '03 Front',
          frameTitle: 'Symmetric Acoustic Baffle',
          yawDelta: -0.22,
          pitchDelta: -0.01,
          zoom: 1.05,
          camAzimuth: 0.0,
          camHeightBias: 0.02,
          targetOffset: [0, 0.02, 0],
        },
        profile: {
          id: 'profile',
          shortLabel: '04 Profile',
          frameTitle: 'Chamfered Cabinet Depth',
          yawDelta: 0.95,
          pitchDelta: 0.0,
          zoom: 1.02,
          camAzimuth: -0.15,
          camHeightBias: 0.06,
          targetOffset: [0, 0.0, 0],
        },
      },
    },
    essentialSpecs: [
      { label: 'System power', value: '640W Combined' },
      { label: 'Frequency', value: '32 Hz – 24 kHz' },
      { label: 'Inputs', value: 'Phono MM · HDMI ARC' },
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
      'Integrated Moving Magnet Phono stage connects directly to turntables',
      'Vaned constant-directivity waveguide and spun-alloy woofer with billet phase plug',
      'Uncompressed 24-bit/192kHz wireless link between Left and Right monitors',
    ],
    compatibleIds: ['alpha-iso-dock'],
    inListeningRoom: false,
  },

  // 2. ALPHA Arc Cinema Bar ($749) — 7.1.2 Spatial Soundbar
  {
    id: 'alpha-arc-atmos',
    sku: 'ALP-ARC-712',
    name: 'ALPHA Arc Cinema Bar',
    shortTitle: 'Arc Cinema Bar',
    positioningStatement:
      'A 550W 7.1.2 Dolby Atmos architectural blade engineered to project height, width, and crystal-clear dialogue from a 68 mm span.',
    editorialHeadline: 'Eleven drivers folded into a single horizon.',
    shortDiscoveryLine: '550W 7.1.2 Dolby Atmos blade · 11 discrete drivers.',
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
    orbitProductScale: 1.96,
    orbitPlinthHeight: 0.74,
    orbitAccentHex: '#CBD1DA',
    orbitRimHex: '#E8ECF4',
    description:
      'Sculpted to rest beneath contemporary screens with quiet architectural discipline. Arc Cinema Bar folds eleven discrete transducers behind a 270-degree micro-perforated wrap and twin recessed aluminum louver bays—directing overhead Dolby Atmos height channels cleanly into the room.',
    keyBenefits: [
      {
        metric: '7.1.2 · 11 Drivers',
        title: 'Overhead spatial precision',
        detail: 'Dedicated dialogue array, wide side channels, and louvered up-firing Atmos height waveguides.',
      },
      {
        metric: '550W Output',
        title: 'Composed theatrical dynamics',
        detail: 'High-headroom Class-D power holds whisper-quiet voices distinct even during full cinematic crescendos.',
      },
      {
        metric: '68 mm Profile',
        title: 'Knife-edge architectural fit',
        detail: 'Low 1120 × 68 × 105 mm span glides flush beneath wall-mounted or console screens without blocking sensors.',
      },
    ],
    specGroups: [
      {
        groupTitle: 'Acoustic Performance',
        items: [
          { label: 'Channel architecture', value: '7.1.2 Dolby Atmos (11 Drivers)' },
          { label: 'Total amplification', value: '550W Total Output' },
          { label: 'Frequency response', value: '42 Hz – 24,000 Hz' },
        ],
      },
      {
        groupTitle: 'Physical Architecture',
        items: [
          { label: 'Dimensions', value: '1120 × 68 × 105 mm' },
          { label: 'Mass', value: '5.4 kg' },
          { label: 'Environment', value: 'Indoor Architectural' },
        ],
      },
      {
        groupTitle: 'Connectivity & Power',
        items: [
          { label: 'Interfaces', value: 'HDMI eARC, Optical, Wi-Fi 6, AirPlay 2, Bluetooth 5.4' },
          { label: 'Power', value: 'AC Powered' },
        ],
      },
    ],
    studioFraming: {
      layoutArchetype: 'wide-horizon',
      cameraDistanceMultiplier: 0.74,
      cameraElevationOffset: 0.16,
      baseYaw: -0.34,
      basePitch: 0.04,
      idleMotion: 'horizon-sweep',
      plinthTheme: 'graphite',
      cameraFrames: {
        hero: {
          id: 'hero',
          shortLabel: '01 Hero',
          frameTitle: 'Low Architectural Horizon Sweep',
          yawDelta: 0,
          pitchDelta: 0,
          zoom: 1.0,
          camAzimuth: -0.38,
          camHeightBias: 0.24,
          targetOffset: [0, 0.02, 0],
        },
        macro: {
          id: 'macro',
          shortLabel: '02 Detail',
          frameTitle: 'Louvered Atmos Fins & Fluted Roller',
          yawDelta: 0.62,
          pitchDelta: 0.04,
          zoom: 1.88,
          camAzimuth: 0.26,
          camHeightBias: 0.44,
          targetOffset: [0.30, 0.06, 0.0],
        },
        front: {
          id: 'front',
          shortLabel: '03 Front',
          frameTitle: '270° Micro-Perforated Fascia',
          yawDelta: 0.34,
          pitchDelta: -0.04,
          zoom: 1.06,
          camAzimuth: 0.0,
          camHeightBias: 0.06,
          targetOffset: [0, 0.01, 0],
        },
        profile: {
          id: 'profile',
          shortLabel: '04 Profile',
          frameTitle: '68 mm Knife-Edge Elevation',
          yawDelta: 1.38,
          pitchDelta: 0.02,
          zoom: 1.24,
          camAzimuth: -0.15,
          camHeightBias: 0.12,
          targetOffset: [0, 0.02, 0],
        },
      },
    },
    essentialSpecs: [
      { label: 'Channels', value: '7.1.2 Atmos · 11 Drivers' },
      { label: 'Power', value: '550W Total' },
      { label: 'Interface', value: 'HDMI eARC · Wi-Fi 6' },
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
      '270-degree wraparound micro-perforated acoustic grille with brushed alloy datum line',
      'Twin angled 3D aluminum louver waveguides projecting Dolby Atmos height channels',
      'Zero-latency 5.8 GHz wireless pairing with ALPHA Terra Sub',
    ],
    compatibleIds: ['alpha-terra-sub'],
    inListeningRoom: true,
    listeningRoomStopIndex: 1,
  },

  // 3. ALPHA Terra Sub ($499) — Force-Cancelling Subwoofer
  {
    id: 'alpha-terra-sub',
    sku: 'ALP-TRA-SUB',
    name: 'ALPHA Terra Sub',
    shortTitle: 'Terra Sub',
    positioningStatement:
      'Dual opposing force-cancelling drivers housed inside an open machined acoustic raceway for silent-chassis 22 Hz bass.',
    editorialHeadline: 'Pure pressure down to 22 Hz. Zero cabinet tremor.',
    shortDiscoveryLine: '450W force-cancelling monolith · 22 Hz extension.',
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
    orbitProductScale: 1.04,
    orbitPlinthHeight: 0.44,
    orbitAccentHex: '#C6AE87',
    orbitRimHex: '#E5DFD3',
    description:
      'Designed to bring physical architectural weight to music and film without rattling glass, cabinetry, or floors. Terra Sub mounts two ribbed opposing racetrack transducers facing inward across a chamfered metallic acoustic raceway—neutralizing mechanical recoil while projecting clean 22 Hz air pressure.',
    keyBenefits: [
      {
        metric: '22 Hz – 160 Hz',
        title: 'Infrasonic architectural foundation',
        detail: 'Reaches effortlessly to 22 Hz with variable crossover calibration for invisible blending with main speakers.',
      },
      {
        metric: 'Dual Opposing',
        title: 'Zero cabinet vibration',
        detail: 'Opposing inward-facing diaphragms cancel Newton reaction forces at the chassis core.',
      },
      {
        metric: '5.8 GHz Link',
        title: 'Zero-latency wireless sync',
        detail: 'Pairs instantaneously over dedicated 5.8 GHz wireless with Arc Cinema Bar or Monolith 01.',
      },
    ],
    specGroups: [
      {
        groupTitle: 'Acoustic Performance',
        items: [
          { label: 'Amplification', value: '450W Continuous Class-D' },
          { label: 'Frequency response', value: '22 Hz – 160 Hz (Variable Crossover)' },
        ],
      },
      {
        groupTitle: 'Physical Architecture',
        items: [
          { label: 'Dimensions', value: '330 × 330 × 345 mm' },
          { label: 'Mass', value: '13.2 kg' },
          { label: 'Environment', value: 'Indoor Architectural' },
        ],
      },
      {
        groupTitle: 'Connectivity & Power',
        items: [
          { label: 'Inputs', value: '5.8 GHz Wireless Link, RCA LFE Input' },
          { label: 'Power', value: 'AC Powered' },
        ],
      },
    ],
    studioFraming: {
      layoutArchetype: 'monolith',
      cameraDistanceMultiplier: 0.86,
      cameraElevationOffset: 0.04,
      baseYaw: 0.42,
      basePitch: 0.02,
      idleMotion: 'portal-turn',
      plinthTheme: 'frost',
      cameraFrames: {
        hero: {
          id: 'hero',
          shortLabel: '01 Hero',
          frameTitle: 'Monumental 3/4 Portal View',
          yawDelta: 0,
          pitchDelta: 0,
          zoom: 1.0,
          camAzimuth: -0.44,
          camHeightBias: 0.08,
          targetOffset: [0, 0.02, 0],
        },
        macro: {
          id: 'macro',
          shortLabel: '02 Detail',
          frameTitle: 'Opposing Force-Cancelling Raceway',
          yawDelta: -0.22,
          pitchDelta: 0.0,
          zoom: 1.68,
          camAzimuth: 0.46,
          camHeightBias: 0.02,
          targetOffset: [0.02, 0.04, 0.0],
        },
        front: {
          id: 'front',
          shortLabel: '03 Front',
          frameTitle: 'Central Through-Portal Symmetry',
          yawDelta: -0.42,
          pitchDelta: -0.02,
          zoom: 1.04,
          camAzimuth: 0.0,
          camHeightBias: 0.0,
          targetOffset: [0, 0.02, 0],
        },
        profile: {
          id: 'profile',
          shortLabel: '04 Profile',
          frameTitle: 'Double-Chamfered Satin Flank',
          yawDelta: 1.06,
          pitchDelta: 0.0,
          zoom: 1.04,
          camAzimuth: -0.15,
          camHeightBias: 0.06,
          targetOffset: [0, 0.0, 0],
        },
      },
    },
    essentialSpecs: [
      { label: 'Extension', value: '22 Hz – 160 Hz' },
      { label: 'Power', value: '450W Continuous' },
      { label: 'Link', value: '5.8 GHz Wireless · LFE' },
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
      'Machined central acoustic raceway exposing dual inward-facing ribbed racetrack drivers',
      '450W continuous Class-D amplifier with variable low-pass crossover control',
      'Zero-latency 5.8 GHz wireless sync plus wired RCA LFE compatibility',
    ],
    compatibleIds: ['alpha-arc-atmos', 'alpha-monolith-01'],
    inListeningRoom: true,
    listeningRoomStopIndex: 2,
  },

  // 4. ALPHA Titan 800 ($849) — High-SPL Acoustic Tower
  {
    id: 'alpha-titan-800',
    sku: 'ALP-TTN-800',
    name: 'ALPHA Titan 800',
    shortTitle: 'Titan 800',
    positioningStatement:
      '800W of bi-radial acoustic authority, twin 8-inch spun-alloy woofers, and balanced XLR/TRS inputs in one architectural monolith.',
    editorialHeadline: 'Concert authority shaped for architectural spaces.',
    shortDiscoveryLine: '800W high-SPL acoustic tower · 118 dB · 15h battery.',
    categoryLabel: 'High-SPL Acoustic Tower',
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
    orbitProductScale: 1.42,
    orbitPlinthHeight: 0.30,
    orbitAccentHex: '#CBB798',
    orbitRimHex: '#E3E7F0',
    description:
      'Engineered for vast lofts, architectural courtyards, and live performers who reject plastic PA speakers. Titan 800 stacks two 8-bolt long-throw drivers with solid billet phase plugs beneath a five-vane bi-radial compression horn—delivering 118 dB of composed output and 15-hour cordless stamina.',
    keyBenefits: [
      {
        metric: '800W · 118 dB',
        title: 'Composed concert-scale headroom',
        detail: 'Projects down to 28 Hz with crisp vocal clarity and zero audible compression even in open air.',
      },
      {
        metric: 'Dual XLR / TRS',
        title: 'Direct live instrument console',
        detail: 'Balanced microphone, guitar, and DJ line inputs controlled via stepped top billet gain dials.',
      },
      {
        metric: '15h / IPX4',
        title: 'Roll-anywhere endurance',
        detail: 'Splashproof extruded-aluminum enclosure with machined cooling fins, billet handles, and rear transport rollers.',
      },
    ],
    specGroups: [
      {
        groupTitle: 'Acoustic Performance',
        items: [
          { label: 'Amplification', value: '800W Peak (118 dB SPL)' },
          { label: 'Frequency response', value: '28 Hz – 22,000 Hz' },
        ],
      },
      {
        groupTitle: 'Physical Architecture',
        items: [
          { label: 'Dimensions', value: '740 × 340 × 345 mm' },
          { label: 'Mass', value: '16.8 kg' },
          { label: 'Environmental rating', value: 'IPX4 Splashproof' },
        ],
      },
      {
        groupTitle: 'Connectivity & Power',
        items: [
          { label: 'Inputs', value: 'Bluetooth 5.4, Dual XLR/TRS Mic/Guitar Inputs, DJ Aux, USB' },
          { label: 'Power', value: '15 Hours Battery / AC Club Mode' },
        ],
      },
    ],
    studioFraming: {
      layoutArchetype: 'tower',
      cameraDistanceMultiplier: 0.88,
      cameraElevationOffset: -0.02,
      baseYaw: 0.32,
      basePitch: 0.0,
      idleMotion: 'sculptural-arc',
      plinthTheme: 'frost',
      cameraFrames: {
        hero: {
          id: 'hero',
          shortLabel: '01 Hero',
          frameTitle: 'Low-Angle Monumental Tower',
          yawDelta: 0,
          pitchDelta: 0,
          zoom: 1.0,
          camAzimuth: -0.44,
          camHeightBias: -0.06,
          targetOffset: [0, 0.02, 0],
        },
        macro: {
          id: 'macro',
          shortLabel: '02 Detail',
          frameTitle: 'Bi-Radial Horn & Bolted 8" Drivers',
          yawDelta: -0.52,
          pitchDelta: 0.0,
          zoom: 1.72,
          camAzimuth: 0.30,
          camHeightBias: 0.24,
          targetOffset: [0.0, 0.26, 0.02],
        },
        front: {
          id: 'front',
          shortLabel: '03 Front',
          frameTitle: 'Twin Transducer Column Axis',
          yawDelta: -0.32,
          pitchDelta: 0.0,
          zoom: 1.02,
          camAzimuth: 0.0,
          camHeightBias: 0.0,
          targetOffset: [0, 0.02, 0],
        },
        profile: {
          id: 'profile',
          shortLabel: '04 Profile',
          frameTitle: 'Machined Heatsink Spine & Cast Handle',
          yawDelta: 1.05,
          pitchDelta: 0.0,
          zoom: 1.04,
          camAzimuth: -0.18,
          camHeightBias: 0.06,
          targetOffset: [0, 0.04, 0],
        },
      },
    },
    essentialSpecs: [
      { label: 'Output', value: '800W · 118 dB SPL' },
      { label: 'Extension', value: '28 Hz – 22 kHz' },
      { label: 'Autonomy', value: '15h Battery / AC' },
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
      'Dual 8-inch long-throw drivers with 8-bolt machined bezels and billet phase plugs',
      'Five-vane bi-radial compression horn paired with a stepped top master-gain deck',
      'Balanced XLR/TRS inputs, machined side cooling fins, billet handles, and rear rollers',
    ],
    compatibleIds: [],
    inListeningRoom: false,
  },

  // 5. ALPHA Nomad Pro ($229) — IP67 Portable Instrument
  {
    id: 'alpha-nomad-pro',
    sku: 'ALP-NMD-PRO',
    name: 'ALPHA Nomad Pro',
    shortTitle: 'Nomad Pro',
    positioningStatement:
      '80W of weather-sealed IP67 sound with forged carry architecture, concentric passive bass radiators, and 24-hour endurance.',
    editorialHeadline: 'Engineered for open air, built like field instrumentation.',
    shortDiscoveryLine: '80W IP67 field instrument · 24h battery + USB-C out.',
    categoryLabel: 'IP67 Portable Instrument',
    price: 229,
    defaultFinish: 'cyan',
    availableFinishes: ['cyan', 'obsidian', 'frost', 'lime'],
    modelUrl: '/models/nomad_pro.glb',
    studioPortraits: {
      primary: '/images/catalog/alpha-nomad-pro-primary.webp',
      alternate: '/images/catalog/alpha-nomad-pro-alternate.webp',
    },
    orbitIndex: 5,
    orbitStageArchetype: 'terrace-steps',
    orbitProductScale: 0.96,
    orbitPlinthHeight: 0.72,
    orbitAccentHex: '#7A9AA8',
    orbitRimHex: '#E0EAEE',
    description:
      'Crafted to travel seamlessly between architectural interiors and coastal weather. Nomad Pro wraps a sealed ballistic acoustic barrel between twelve-flute forged aluminum end-bells and concentric spun-alloy bass radiators—crowned by an ergonomic cast carry arch and 24-hour power reserve.',
    keyBenefits: [
      {
        metric: 'IP67 Sealed',
        title: 'Expedition-sealed chassis',
        detail: 'Submersible to 1 meter for 30 minutes with fluted forged end-bells shielding both passive radiators.',
      },
      {
        metric: '24h + Power Out',
        title: 'All-day field autonomy',
        detail: 'Delivers 24 hours of uninterrupted sound and doubles as a USB-C powerbank for mobile gear.',
      },
      {
        metric: '80W Class-D',
        title: 'Taut open-air bass',
        detail: 'Twin opposing spun-alloy passive bass radiators drive articulated low-end down to 48 Hz.',
      },
    ],
    specGroups: [
      {
        groupTitle: 'Acoustic Performance',
        items: [
          { label: 'Amplification', value: '80W Continuous Class-D' },
          { label: 'Frequency response', value: '48 Hz – 20,000 Hz' },
        ],
      },
      {
        groupTitle: 'Physical Architecture',
        items: [
          { label: 'Dimensions', value: '215 × 88 × 88 mm' },
          { label: 'Mass', value: '1.15 kg' },
          { label: 'Environmental rating', value: 'IP67 Waterproof & Dustproof (1m / 30min)' },
        ],
      },
      {
        groupTitle: 'Connectivity & Power',
        items: [
          { label: 'Wireless & wired', value: 'Bluetooth 5.4, AuraCast PartyChain, USB-C Fast Charge' },
          { label: 'Power', value: '24 Hours + USB-C Powerbank Out' },
        ],
      },
    ],
    studioFraming: {
      layoutArchetype: 'compact',
      cameraDistanceMultiplier: 0.84,
      cameraElevationOffset: 0.08,
      baseYaw: -0.34,
      basePitch: 0.03,
      idleMotion: 'sculptural-arc',
      plinthTheme: 'frost',
      cameraFrames: {
        hero: {
          id: 'hero',
          shortLabel: '01 Hero',
          frameTitle: 'Forged Arch 3/4 Perspective',
          yawDelta: 0,
          pitchDelta: 0,
          zoom: 1.0,
          camAzimuth: -0.44,
          camHeightBias: 0.12,
          targetOffset: [0, 0.02, 0],
        },
        macro: {
          id: 'macro',
          shortLabel: '02 Detail',
          frameTitle: '12-Flute End-Bell & Spun Radiator',
          yawDelta: 1.56,
          pitchDelta: 0.0,
          zoom: 1.44,
          camAzimuth: 0.36,
          camHeightBias: 0.12,
          targetOffset: [0.10, 0.03, 0.0],
        },
        front: {
          id: 'front',
          shortLabel: '03 Front',
          frameTitle: 'Woven Barrel & Carry Arch',
          yawDelta: 0.34,
          pitchDelta: -0.03,
          zoom: 1.04,
          camAzimuth: 0.0,
          camHeightBias: 0.04,
          targetOffset: [0, 0.02, 0],
        },
        profile: {
          id: 'profile',
          shortLabel: '04 Profile',
          frameTitle: 'Passive Bass Radiator Axis',
          yawDelta: 1.72,
          pitchDelta: 0.0,
          zoom: 1.16,
          camAzimuth: 0.0,
          camHeightBias: 0.04,
          targetOffset: [0, 0.02, 0],
        },
      },
    },
    essentialSpecs: [
      { label: 'Protection', value: 'IP67 Waterproof' },
      { label: 'Autonomy', value: '24h + USB-C Out' },
      { label: 'Output', value: '80W · 48 Hz – 20 kHz' },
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
      'Sculpted forged aluminum carry arch with contoured soft-touch underside grip',
      'Twelve-flute aluminum end-bells guarding concentric spun passive bass radiators',
      'AuraCast multi-speaker sync and magnetic drop-in charging on Iso-Dock',
    ],
    compatibleIds: ['alpha-iso-dock'],
    inListeningRoom: true,
    listeningRoomStopIndex: 3,
  },

  // 6. ALPHA Pulse Go ($129) — Compact Portable Speaker
  {
    id: 'alpha-pulse-mini',
    sku: 'ALP-PLS-MN',
    name: 'ALPHA Pulse Go',
    shortTitle: 'Pulse Go',
    positioningStatement:
      'A 480-gram IP67 pocket instrument milled with dual-sided steel grilles, a knurled crown wheel, and 16-hour autonomy.',
    editorialHeadline: 'CNC-machined acoustics sized for the palm.',
    shortDiscoveryLine: '40W IP67 pocket instrument · 480 g · 16h battery.',
    categoryLabel: 'Compact Portable Speaker',
    price: 129,
    defaultFinish: 'lime',
    availableFinishes: ['lime', 'obsidian', 'frost', 'cyan'],
    modelUrl: '/models/pulse_go.glb',
    studioPortraits: {
      primary: '/images/catalog/alpha-pulse-mini-primary.webp',
      alternate: '/images/catalog/alpha-pulse-mini-alternate.webp',
    },
    orbitIndex: 6,
    orbitStageArchetype: 'elevated-needle',
    orbitProductScale: 0.90,
    orbitPlinthHeight: 0.88,
    orbitAccentHex: '#8E9B84',
    orbitRimHex: '#E8E3D5',
    description:
      'Sized like a rangefinder camera and built for daily carry. Pulse Go pairs a slim chamfered aluminum shell with front-and-rear micro-perforated steel grilles, a tactile brass crown controller, and a machined carabiner lanyard—weighing just 480 grams.',
    keyBenefits: [
      {
        metric: '480 Grams',
        title: 'Rangefinder-scale portability',
        detail: 'Slim 155 × 72 × 72 mm chassis with a billet lanyard bail slips effortlessly into any pack or jacket.',
      },
      {
        metric: '16h + Rapid Charge',
        title: '15-minute boost endurance',
        detail: 'Plays 16 hours per charge; a quick 15-minute USB-C top-up returns 4 hours of playback.',
      },
      {
        metric: 'Stereo Pair Mode',
        title: 'Pocket stereo stage',
        detail: 'Pair two Pulse Go units wirelessly for dedicated Left and Right stereo separation anywhere.',
      },
    ],
    specGroups: [
      {
        groupTitle: 'Acoustic Performance',
        items: [
          { label: 'Amplification', value: '40W Peak' },
          { label: 'Frequency response', value: '58 Hz – 20,000 Hz' },
        ],
      },
      {
        groupTitle: 'Physical Architecture',
        items: [
          { label: 'Dimensions', value: '155 × 72 × 72 mm' },
          { label: 'Mass', value: '0.48 kg' },
          { label: 'Environmental rating', value: 'IP67 Waterproof' },
        ],
      },
      {
        groupTitle: 'Connectivity & Power',
        items: [
          { label: 'Wireless & wired', value: 'Bluetooth 5.4, Stereo Pair Mode, USB-C' },
          { label: 'Power', value: '16 Hours Continuous' },
        ],
      },
    ],
    studioFraming: {
      layoutArchetype: 'compact',
      cameraDistanceMultiplier: 0.82,
      cameraElevationOffset: 0.10,
      baseYaw: 0.34,
      basePitch: 0.04,
      idleMotion: 'sculptural-arc',
      plinthTheme: 'graphite',
      cameraFrames: {
        hero: {
          id: 'hero',
          shortLabel: '01 Hero',
          frameTitle: 'Rangefinder 3/4 Perspective',
          yawDelta: 0,
          pitchDelta: 0,
          zoom: 1.0,
          camAzimuth: -0.44,
          camHeightBias: 0.16,
          targetOffset: [0, 0.0, 0],
        },
        macro: {
          id: 'macro',
          shortLabel: '02 Detail',
          frameTitle: 'Knurled Crown & Billet Lanyard Bail',
          yawDelta: -0.68,
          pitchDelta: 0.04,
          zoom: 1.66,
          camAzimuth: 0.36,
          camHeightBias: 0.48,
          targetOffset: [0.14, 0.10, 0.0],
        },
        front: {
          id: 'front',
          shortLabel: '03 Front',
          frameTitle: 'Micro-Perforated Steel Grille',
          yawDelta: -0.34,
          pitchDelta: -0.04,
          zoom: 1.08,
          camAzimuth: 0.0,
          camHeightBias: 0.04,
          targetOffset: [0, 0.0, 0],
        },
        profile: {
          id: 'profile',
          shortLabel: '04 Profile',
          frameTitle: 'Parting Seam & Field Lanyard',
          yawDelta: -1.12,
          pitchDelta: 0.0,
          zoom: 1.12,
          camAzimuth: 0.18,
          camHeightBias: 0.08,
          targetOffset: [0.04, 0.0, 0],
        },
      },
    },
    essentialSpecs: [
      { label: 'Mass', value: '0.48 kg · IP67' },
      { label: 'Autonomy', value: '16h + Rapid Charge' },
      { label: 'Output', value: '40W · 58 Hz – 20 kHz' },
    ],
    dimensions: '155 × 72 × 72 mm',
    dimensionsMm: [155, 72, 72],
    weight: '0.48 kg',
    weightKg: 0.48,
    powerOutput: '40W Peak',
    frequencyResponse: '58 Hz — 20,000 Hz',
    isAccessory: false,
    connectivity: 'Bluetooth 5.4, Stereo Pair Mode, USB-C',
    powerSource: '16 Hours Continuous',
    environmentalRating: 'IP67 Waterproof',
    features: [
      'Front and rear micro-perforated steel grilles inside a slim CNC aluminum frame',
      'Stepped knurled crown wheel paired with recessed micro-dot charge array',
      '15-minute rapid USB-C charge provides 4 hours of listening',
    ],
    compatibleIds: ['alpha-iso-dock'],
    inListeningRoom: false,
  },

  // 7. ALPHA Magnetic Iso-Dock & Strap ($79) — Charging & Isolation Plinth
  {
    id: 'alpha-iso-dock',
    sku: 'ALP-ACC-DCK',
    name: 'ALPHA Magnetic Iso-Dock & Strap',
    shortTitle: 'Iso-Dock & Strap',
    positioningStatement:
      'A Sorbothane-damped billet aluminum pedestal delivering 45W USB-C PD magnetic power alongside a quick-release woven carry strap.',
    editorialHeadline: 'Acoustic isolation meets effortless magnetic power.',
    shortDiscoveryLine: '45W billet magnetic dock & Sorbothane isolation base.',
    categoryLabel: 'Charging & Isolation Plinth',
    price: 79,
    defaultFinish: 'obsidian',
    availableFinishes: ['obsidian', 'frost', 'violet'],
    modelUrl: '/models/room/iso_dock_residential.glb',
    studioPortraits: {
      primary: '/images/catalog/alpha-iso-dock-primary.webp',
      alternate: '/images/catalog/alpha-iso-dock-alternate.webp',
    },
    orbitIndex: 7,
    orbitStageArchetype: 'atelier-vitrine',
    orbitProductScale: 0.94,
    orbitPlinthHeight: 0.90,
    orbitAccentHex: '#C6AE87',
    orbitRimHex: '#EAE3D4',
    description:
      'Machined from solid aluminum with a 45-degree diamond-cut crown, dual concentric Sorbothane damping rings, and spring-loaded gold pogo contacts. Iso-Dock decouples portable speakers from desks and stone tables while eliminating repeated cable wear.',
    keyBenefits: [
      {
        metric: '45W USB-C PD',
        title: 'Drop-in magnetic contact',
        detail: 'Self-centering gold pogo pins fast-charge Monolith 01, Nomad Pro, or Pulse Go the instant they rest.',
      },
      {
        metric: 'Sorbothane Base',
        title: 'Surface resonance decoupling',
        detail: 'Concentric elastomer channels absorb tabletop micro-vibration for cleaner midrange focus.',
      },
      {
        metric: '18 mm Billet',
        title: 'Paired field carry strap',
        detail: 'Includes a braided 2 m USB-C cable and quick-release woven strap with CNC aluminum buckle.',
      },
    ],
    specGroups: [
      {
        groupTitle: 'Power & Acoustic Role',
        items: [
          { label: 'Power delivery', value: '45W Fast Magnetic Charge (USB-C PD)' },
          { label: 'Acoustic function', value: 'Passive Sorbothane Decoupling (Non-Transducer)' },
        ],
      },
      {
        groupTitle: 'Physical Architecture',
        items: [
          { label: 'Dimensions', value: '160 × 160 × 18 mm' },
          { label: 'Mass', value: '0.62 kg' },
          { label: 'Environmental rating', value: 'IPX4 Plinth / Weatherproof Strap' },
        ],
      },
      {
        groupTitle: 'Included Hardware',
        items: [
          { label: 'In the box', value: 'Magnetic Pogo Plinth, Braided 2m USB-C Cable, Carry Strap' },
        ],
      },
    ],
    studioFraming: {
      layoutArchetype: 'low-profile',
      cameraDistanceMultiplier: 0.78,
      cameraElevationOffset: 0.46,
      baseYaw: 0.42,
      basePitch: 0.0,
      idleMotion: 'top-tilt',
      plinthTheme: 'graphite',
      cameraFrames: {
        hero: {
          id: 'hero',
          shortLabel: '01 Hero',
          frameTitle: '42° Architectural Tabletop Study',
          yawDelta: 0,
          pitchDelta: 0,
          zoom: 1.0,
          camAzimuth: -0.36,
          camHeightBias: 0.34,
          targetOffset: [0.03, 0.02, 0.02],
        },
        macro: {
          id: 'macro',
          shortLabel: '02 Detail',
          frameTitle: 'Gold Pogo Island & Billet Chamfer',
          yawDelta: -0.54,
          pitchDelta: 0.08,
          zoom: 1.72,
          camAzimuth: 0.28,
          camHeightBias: 0.42,
          targetOffset: [-0.04, 0.02, -0.02],
        },
        front: {
          id: 'front',
          shortLabel: '03 Front',
          frameTitle: '18 mm Diamond-Cut Profile',
          yawDelta: -0.42,
          pitchDelta: 0.0,
          zoom: 1.18,
          camAzimuth: 0.0,
          camHeightBias: -0.18,
          targetOffset: [0, 0.02, 0],
        },
        profile: {
          id: 'profile',
          shortLabel: '04 Clasp',
          frameTitle: 'Quick-Release Buckle & Strap',
          yawDelta: 1.32,
          pitchDelta: 0.04,
          zoom: 1.38,
          camAzimuth: -0.22,
          camHeightBias: 0.28,
          targetOffset: [0.10, 0.01, 0.06],
        },
      },
    },
    essentialSpecs: [
      { label: 'Power', value: '45W Magnetic PD' },
      { label: 'Isolation', value: 'Sorbothane Base' },
      { label: 'Profile', value: '160 × 160 × 18 mm' },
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
      'Solid-billet 18 mm aluminum body with 45-degree diamond-cut champagne chamfer',
      'Dual concentric Sorbothane isolation grooves and spring-loaded gold pogo array',
      'Directly compatible with Monolith 01, Nomad Pro, and Pulse Go',
    ],
    compatibleIds: ['alpha-monolith-01', 'alpha-nomad-pro', 'alpha-pulse-mini'],
    inListeningRoom: true,
    listeningRoomStopIndex: 4,
  },
];

export const PRODUCT_MAP: Record<string, CatalogProduct> = Object.fromEntries(
  CATALOG_PRODUCTS.map((product) => [product.id, product])
);

/**
 * Homepage Listening Space Placements — Tuned with warm-ivory studio key & architectural
 * silver/champagne contour rim lights so every redesigned silhouette gleams cleanly inside the room.
 */
export const ROOM_PRODUCT_PLACEMENTS: RoomProductPlacement[] = [
  // 01. MONOLITH 01 — Obsidian Titanium Flagship on Side Plinth (y = 0.52m)
  {
    stopIndex: 0,
    productId: 'alpha-monolith-01',
    modelUrl: '/models/monolith_01.glb',
    position: [-2.28, 0.52, -2.08],
    rotation: [0, 0.36, 0],
    scale: 0.28,
    centerHeightOffset: 0.21,
    shadowFootprint: [0.62, 0.38],
    assemblyOffset: [-2.65, 0.46, 0.55],
    assemblyRotY: -0.45,
    assemblyWindow: [0.38, 0.84],
    transitionViaPos: [-0.36, 1.24, 1.48],
    transitionViaLookAt: [-1.62, 0.78, -1.72],
    focusCameraPos: [-1.42, 0.86, -0.32],
    focusLookAt: [-2.12, 0.76, -2.02],
    focusFov: 30,
    heroSide: 'left',
    editorialEnterFrom: 'left',
    editorialRestSide: 'right',
    stageDistance: 1.26,
    stageHorizontalOffset: -0.37,
    stageVerticalOffset: -0.02,
    stageBasePitch: 0.06,
    departDuration: 2.15,
    departArcLift: 0.07,
    sculpturalRestYaw: -0.36,
    rotationDirection: 1,
    maxPitchX: 0.12,
    maxSlantZ: 0.03,
    inspectionZoomDepth: 0.22,
    inspectionZoomFocusY: 0.08,
    interactionHint: 'Drag to rotate',
    lightingRig: {
      keyOffset: [0.88, 1.30, 1.15],
      keyColor: '#FBF6EE',
      keyIntensity: 3.4,
      rimOffset: [-0.95, 0.82, -0.36],
      rimColor: '#DCE6F5',
      rimIntensity: 2.8,
    },
  },

  // 02. ARC CINEMA BAR — Ceramic Frost Architectural Blade on Media Deck (y = 0.54m)
  {
    stopIndex: 1,
    productId: 'alpha-arc-atmos',
    modelUrl: '/models/arc_cinema_bar.glb',
    position: [0.0, 0.54, -2.62],
    rotation: [0, 0, 0],
    scale: 0.40,
    centerHeightOffset: 0.08,
    shadowFootprint: [1.38, 0.30],
    assemblyOffset: [0.0, 2.35, 0.42],
    assemblyRotY: 0.22,
    assemblyWindow: [0.42, 0.87],
    transitionViaPos: [-0.74, 0.96, -0.18],
    transitionViaLookAt: [-0.72, 0.70, -2.32],
    focusCameraPos: [-0.16, 0.86, -0.22],
    focusLookAt: [0.04, 0.66, -2.48],
    focusFov: 31,
    heroSide: 'right',
    editorialEnterFrom: 'right',
    editorialRestSide: 'left',
    stageDistance: 2.48,
    stageHorizontalOffset: 0.22,
    stageVerticalOffset: 0.02,
    stageBasePitch: 0.12,
    departDuration: 2.10,
    departArcLift: 0.05,
    sculpturalRestYaw: -0.32,
    rotationDirection: -1,
    maxPitchX: 0.15,
    maxSlantZ: 0.02,
    inspectionZoomDepth: 0.22,
    inspectionZoomFocusY: 0.03,
    interactionHint: 'Drag to inspect',
    lightingRig: {
      keyOffset: [-0.68, 1.38, 1.22],
      keyColor: '#FAF7F2',
      keyIntensity: 3.1,
      rimOffset: [0.92, 0.92, -0.28],
      rimColor: '#D6E2F2',
      rimIntensity: 2.5,
    },
  },

  // 03. TERRA SUB — Obsidian Titanium Force-Cancelling Monolith on Gallery Floor (y = 0.00m)
  {
    stopIndex: 2,
    productId: 'alpha-terra-sub',
    modelUrl: '/models/terra_sub.glb',
    position: [1.78, 0.0, -2.42],
    rotation: [0, -0.24, 0],
    scale: 0.30,
    centerHeightOffset: 0.22,
    shadowFootprint: [0.56, 0.52],
    assemblyOffset: [2.65, 0.34, 0.65],
    assemblyRotY: 0.42,
    assemblyWindow: [0.46, 0.90],
    transitionViaPos: [0.96, 0.78, -0.45],
    transitionViaLookAt: [1.18, 0.40, -2.42],
    focusCameraPos: [1.28, 0.58, -0.76],
    focusLookAt: [1.68, 0.28, -2.36],
    focusFov: 29,
    heroSide: 'left',
    editorialEnterFrom: 'left',
    editorialRestSide: 'right',
    stageDistance: 1.24,
    stageHorizontalOffset: -0.35,
    stageVerticalOffset: -0.01,
    stageBasePitch: 0.04,
    departDuration: 2.35,
    departArcLift: 0.04,
    sculpturalRestYaw: 0.44,
    rotationDirection: 1,
    maxPitchX: 0.08,
    maxSlantZ: 0.02,
    inspectionZoomDepth: 0.21,
    inspectionZoomFocusY: 0.0,
    interactionHint: 'Drag to rotate',
    lightingRig: {
      keyOffset: [-0.78, 1.10, 1.18],
      keyColor: '#FCF7EF',
      keyIntensity: 3.6,
      rimOffset: [0.78, 0.76, -0.44],
      rimColor: '#E4D8C4',
      rimIntensity: 3.0,
    },
  },

  // 04. NOMAD PRO — Glacier Slate Field Instrument on Lounge Table (y = 0.35m)
  {
    stopIndex: 3,
    productId: 'alpha-nomad-pro',
    modelUrl: '/models/nomad_pro.glb',
    position: [-0.28, 0.35, -0.22],
    rotation: [0, 0.28, 0],
    scale: 0.25,
    centerHeightOffset: 0.11,
    shadowFootprint: [0.46, 0.24],
    assemblyOffset: [-2.75, 0.38, 1.05],
    assemblyRotY: -0.52,
    assemblyWindow: [0.50, 0.93],
    transitionViaPos: [0.82, 0.92, 0.62],
    transitionViaLookAt: [0.16, 0.42, -0.78],
    focusCameraPos: [-0.08, 0.84, 0.92],
    focusLookAt: [-0.32, 0.44, -0.18],
    focusFov: 28,
    heroSide: 'right',
    editorialEnterFrom: 'right',
    editorialRestSide: 'left',
    stageDistance: 1.04,
    stageHorizontalOffset: 0.33,
    stageVerticalOffset: 0.07,
    stageBasePitch: 0.07,
    departDuration: 1.90,
    departArcLift: 0.09,
    sculpturalRestYaw: -0.44,
    rotationDirection: -1,
    maxPitchX: 0.14,
    maxSlantZ: 0.04,
    inspectionZoomDepth: 0.21,
    inspectionZoomFocusY: 0.02,
    interactionHint: 'Drag to inspect',
    lightingRig: {
      keyOffset: [-0.58, 1.02, 0.85],
      keyColor: '#FAF8F4',
      keyIntensity: 3.1,
      rimOffset: [0.68, 0.60, -0.38],
      rimColor: '#D6E4EE',
      rimIntensity: 2.5,
    },
  },

  // 05. MAGNETIC ISO-DOCK & STRAP — Obsidian Billet Pedestal on Side Table (y = 0.52m)
  {
    stopIndex: 4,
    productId: 'alpha-iso-dock',
    modelUrl: '/models/room/iso_dock_residential.glb',
    position: [1.78, 0.52, 0.72],
    rotation: [0, -0.42, 0],
    scale: 0.22,
    centerHeightOffset: 0.03,
    shadowFootprint: [0.36, 0.36],
    assemblyOffset: [2.25, 0.42, 0.92],
    assemblyRotY: 0.55,
    assemblyWindow: [0.54, 0.96],
    transitionViaPos: [0.78, 0.96, 1.38],
    transitionViaLookAt: [0.92, 0.54, 0.38],
    focusCameraPos: [1.38, 0.88, 1.52],
    focusLookAt: [1.74, 0.56, 0.72],
    focusFov: 27,
    heroSide: 'left',
    editorialEnterFrom: 'left',
    editorialRestSide: 'right',
    stageDistance: 0.72,
    stageHorizontalOffset: -0.33,
    stageVerticalOffset: 0.05,
    stageBasePitch: 0.36,
    departDuration: 2.15,
    departArcLift: 0.06,
    sculpturalRestYaw: 0.46,
    rotationDirection: 1,
    maxPitchX: 0.10,
    maxSlantZ: 0.02,
    inspectionZoomDepth: 0.22,
    inspectionZoomFocusY: 0.01,
    interactionHint: 'Drag to rotate',
    lightingRig: {
      keyOffset: [-0.52, 0.86, 0.64],
      keyColor: '#FCF8F1',
      keyIntensity: 3.3,
      rimOffset: [0.58, 0.48, -0.46],
      rimColor: '#E5DBC8',
      rimIntensity: 2.7,
    },
  },
];
