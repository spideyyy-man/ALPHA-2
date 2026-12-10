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

export interface ProductStudioFraming {
  /** Wide horizontal bars vs tall towers vs low-profile accessories get tailored framing */
  layoutArchetype: 'monolith' | 'wide-horizon' | 'stereo-pair' | 'tower' | 'compact' | 'low-profile';
  cameraDistanceMultiplier: number;
  cameraElevationOffset: number;
  baseYaw: number;
  basePitch: number;
  idleMotion: 'sculptural-arc' | 'horizon-sweep' | 'portal-turn' | 'top-tilt';
  plinthTheme: 'frost' | 'graphite';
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
 * ALPHA 2.0 — Engineered Future-Facing Hardware Finishes.
 * Satin anodized aluminum, ceramic matte polymers, refined dark alloys, and brushed titanium.
 */
export const FINISH_SWATCHES: Record<FinishId, FinishSwatch> = {
  ultramarine: {
    id: 'ultramarine',
    name: 'Electric Blue',
    materialNote: 'Satin anodized aluminum · Brushed titanium trim',
    chassisHex: '#4263FF',
    secondaryHex: '#30394B',
    baffleHex: '#111827',
    trimHex: '#DCE3F0',
    accentSlitHex: '#26C6DA',
    roughness: 0.34,
    metalness: 0.68,
    clearcoat: 0.14,
  },
  frost: {
    id: 'frost',
    name: 'Ceramic Frost',
    materialNote: 'Matte ceramic composite · Muted silver bezel',
    chassisHex: '#E9EDF5',
    secondaryHex: '#AEB8CA',
    baffleHex: '#1B2436',
    trimHex: '#AEB8CA',
    accentSlitHex: '#4263FF',
    roughness: 0.38,
    metalness: 0.22,
    clearcoat: 0.16,
  },
  obsidian: {
    id: 'obsidian',
    name: 'Deep Space',
    materialNote: 'Bead-blasted dark alloy · Precision titanium detail',
    chassisHex: '#1B2436',
    secondaryHex: '#30394B',
    baffleHex: '#0F1523',
    trimHex: '#C2CCDC',
    accentSlitHex: '#26C6DA',
    roughness: 0.36,
    metalness: 0.62,
    clearcoat: 0.18,
  },
  cyan: {
    id: 'cyan',
    name: 'Ion Cyan',
    materialNote: 'Anodized cyan shell · Frost titanium handle',
    chassisHex: '#26C6DA',
    secondaryHex: '#30394B',
    baffleHex: '#111827',
    trimHex: '#E9EDF5',
    accentSlitHex: '#C9EF69',
    roughness: 0.36,
    metalness: 0.54,
    clearcoat: 0.12,
  },
  violet: {
    id: 'violet',
    name: 'Spectral Violet',
    materialNote: 'Satin violet enamel · Machined silver hardware',
    chassisHex: '#9B83FF',
    secondaryHex: '#30394B',
    baffleHex: '#131B2E',
    trimHex: '#E2E7F2',
    accentSlitHex: '#26C6DA',
    roughness: 0.35,
    metalness: 0.56,
    clearcoat: 0.16,
  },
  lime: {
    id: 'lime',
    name: 'Acid Lime',
    materialNote: 'Selective matte polymer · Soft graphite core',
    chassisHex: '#C9EF69',
    secondaryHex: '#30394B',
    baffleHex: '#111827',
    trimHex: '#30394B',
    accentSlitHex: '#26C6DA',
    roughness: 0.40,
    metalness: 0.18,
    clearcoat: 0.12,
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
      'Room-calibrating 320W wireless reference speaker with precision rotary controls and cordless freedom.',
    editorialHeadline: 'Precision acoustic architecture, calibrated to every room.',
    shortDiscoveryLine: '320W bi-amplified flagship wireless speaker · 18h cordless.',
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
    orbitProductScale: 1.08,
    orbitPlinthHeight: 0.68,
    orbitAccentHex: '#4263FF',
    orbitRimHex: '#26C6DA',
    description:
      'Built for dedicated listeners who want reference-grade clarity without external amplifiers or speaker wire. Monolith 01 pairs a satin-anodized enclosure and acoustic weave fascia with top-mounted machined EQ dials, automatically adapting its low-frequency response to nearby walls.',
    keyBenefits: [
      {
        metric: '320W Class-D',
        title: 'Bi-amplified headroom',
        detail: 'Separate high- and low-frequency amplification maintains clean dynamics from whisper volume to full room fill.',
      },
      {
        metric: '36 Hz – 24 kHz',
        title: 'Automatic boundary calibration',
        detail: 'Integrated microphone array measures wall proximity and tunes bass response automatically.',
      },
      {
        metric: '18h / AC Mains',
        title: 'Cordless or permanent placement',
        detail: 'Move freely from studio desk to terrace on battery, or dock continuously on AC power.',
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
      cameraDistanceMultiplier: 0.92,
      cameraElevationOffset: 0.06,
      baseYaw: 0.28,
      basePitch: 0.04,
      idleMotion: 'sculptural-arc',
      plinthTheme: 'frost',
    },
    essentialSpecs: [
      { label: 'Amplification', value: '320W Bi-Amplified' },
      { label: 'Frequency', value: '36 Hz – 24 kHz' },
      { label: 'Autonomy', value: '18h Cordless / AC' },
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
      'Automatic room-boundary acoustic calibration via built-in microphone array',
      'Machined top rotary controls for direct Volume, Bass, and Treble tactile adjustment',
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
      'Matched 640W active stereo monitors with uncompressed 24-bit/192kHz optical sync and direct turntable input.',
    editorialHeadline: 'True left-right stereo imaging without an external rack.',
    shortDiscoveryLine: '640W matched active stereo pair · Phono MM & HDMI ARC.',
    categoryLabel: 'Active Stereo System',
    price: 1149,
    defaultFinish: 'obsidian',
    availableFinishes: ['obsidian', 'frost', 'ultramarine', 'violet'],
    modelUrl: '/models/reference_duo.glb',
    studioPortraits: {
      primary: '/images/catalog/alpha-studio-duo-primary.webp',
      alternate: '/images/catalog/alpha-studio-duo-alternate.webp',
    },
    orbitIndex: 1,
    orbitStageArchetype: 'stereo-alcove',
    orbitProductScale: 0.88,
    orbitPlinthHeight: 0.64,
    orbitAccentHex: '#9B83FF',
    orbitRimHex: '#26C6DA',
    description:
      'Designed for vinyl collectors, studio desks, and living spaces demanding authentic wide-stage stereo separation. Reference Duo links two precision-matched active monitors over an uncompressed optical wireless bridge—plugging directly into turntables and televisions with zero receiver clutter.',
    keyBenefits: [
      {
        metric: '640W System',
        title: 'Matched stereo soundstage',
        detail: 'Dedicated active amplification inside both Left and Right enclosures preserves pinpoint vocal and instrument placement.',
      },
      {
        metric: 'Phono MM + ARC',
        title: 'Direct analog & TV inputs',
        detail: 'Built-in Moving Magnet turntable preamplifier and HDMI ARC eliminate standalone receivers.',
      },
      {
        metric: '24-bit / 192 kHz',
        title: 'Lossless inter-speaker link',
        detail: 'Phase-locked optical wireless bridge synchronizes both towers with sub-microsecond accuracy.',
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
      cameraDistanceMultiplier: 0.96,
      cameraElevationOffset: 0.04,
      baseYaw: 0.18,
      basePitch: 0.02,
      idleMotion: 'sculptural-arc',
      plinthTheme: 'frost',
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
      'Recessed 90°×90° acoustic horn waveguide for controlled high-frequency dispersion',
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
      'Low-profile 550W Dolby Atmos soundbar projecting eleven discrete spatial channels from a single 68 mm architectural span.',
    editorialHeadline: 'Immersive 7.1.2 spatial sound in one clean horizontal form.',
    shortDiscoveryLine: '550W 7.1.2 Dolby Atmos soundbar · 11 discrete drivers.',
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
    orbitAccentHex: '#26C6DA',
    orbitRimHex: '#4263FF',
    description:
      'Engineered for modern displays and architectural media walls without overhead ceiling speakers. Arc Cinema Bar wraps eleven custom transducers and dedicated upward-firing height bays inside a 270-degree micro-perforated alloy grille—sitting cleanly below television bezels.',
    keyBenefits: [
      {
        metric: '7.1.2 · 11 Drivers',
        title: 'Three-dimensional soundstage',
        detail: 'Dedicated center dialogue array, side-firing surround channels, and upward-firing height transducers.',
      },
      {
        metric: '550W Output',
        title: 'Effortless cinema scale',
        detail: 'High-efficiency amplification delivers articulate speech clarity alongside wide-scale theatrical impact.',
      },
      {
        metric: '68 mm Profile',
        title: 'Unobstructed architectural fit',
        detail: 'Ultra-low 1120 × 68 × 105 mm chassis rests flush beneath wall-mounted or pedestal screens.',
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
      cameraDistanceMultiplier: 0.86,
      cameraElevationOffset: 0.14,
      baseYaw: -0.32,
      basePitch: 0.10,
      idleMotion: 'horizon-sweep',
      plinthTheme: 'graphite',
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
      '270-degree wraparound micro-perforated acoustic grille with precision titanium trim',
      'Dedicated upward-firing Dolby Atmos height bays for overhead spatial cues',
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
      'Dual-opposing force-cancelling wireless subwoofer reaching down to 22 Hz with zero cabinet vibration.',
    editorialHeadline: 'Deep 22 Hz foundation in complete mechanical silence.',
    shortDiscoveryLine: '450W force-cancelling subwoofer · 22 Hz extension.',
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
    orbitAccentHex: '#4263FF',
    orbitRimHex: '#26C6DA',
    description:
      'Created to anchor music and cinema systems with physical low-frequency weight without rattling floors or cabinetry. Terra Sub positions two inward-facing racetrack woofers in mechanical opposition across an open central acoustic chamber—canceling reaction forces at the source.',
    keyBenefits: [
      {
        metric: '22 Hz – 160 Hz',
        title: 'Infrasonic low-end reach',
        detail: 'Extends system response down to 22 Hz with variable crossover tuning for seamless main-speaker integration.',
      },
      {
        metric: 'Dual Opposing',
        title: 'Zero cabinet vibration',
        detail: 'Inward-firing drivers cancel internal mechanical momentum so all energy transfers cleanly to the air.',
      },
      {
        metric: '5.8 GHz Link',
        title: 'Uncompressed wireless placement',
        detail: 'Dedicated 5.8 GHz wireless band pairs instantaneously with Arc Cinema Bar or Monolith 01.',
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
      cameraDistanceMultiplier: 0.90,
      cameraElevationOffset: 0.05,
      baseYaw: 0.36,
      basePitch: 0.04,
      idleMotion: 'portal-turn',
      plinthTheme: 'frost',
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
      'Central open acoustic portal housing dual inward-facing force-cancelling drivers',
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
      '800W floorstanding performance tower capable of 118 dB SPL with dual XLR/TRS live instrument routing and 15-hour battery operation.',
    editorialHeadline: 'Monumental 118 dB output engineered for large spaces and live sets.',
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
    orbitAccentHex: '#9B83FF',
    orbitRimHex: '#26C6DA',
    description:
      'Built for lofts, outdoor gatherings, and live musicians needing effortless high-output projection without industrial PA ugliness. Titan 800 combines dual high-excursion woofers, an upper compression horn, balanced XLR/TRS instrument inputs, and a 15-hour battery in one sculpted splashproof tower.',
    keyBenefits: [
      {
        metric: '800W · 118 dB',
        title: 'Concert-scale acoustic authority',
        detail: 'Reaches 118 dB SPL down to 28 Hz while keeping vocal and transient detail composed at high volume.',
      },
      {
        metric: 'Dual XLR / TRS',
        title: 'Direct live instrument & DJ inputs',
        detail: 'Low-latency balanced microphone, guitar, and DJ auxiliary routing with dedicated top gain dials.',
      },
      {
        metric: '15h / IPX4',
        title: 'Untethered event endurance',
        detail: 'Runs 15 hours off-grid with IPX4 splash resistance, integrated side handles, and rear transport rollers.',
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
      cameraDistanceMultiplier: 0.94,
      cameraElevationOffset: 0.02,
      baseYaw: 0.26,
      basePitch: 0.02,
      idleMotion: 'sculptural-arc',
      plinthTheme: 'frost',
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
      'Dual high-excursion woofers framed by precision optical light-guide rings',
      'Top live-performance console with physical gain dials and tactile controls',
      'Balanced XLR/TRS inputs, side carry handles, and integrated rear rollers',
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
      'IP67 waterproof 80W portable speaker with forged carry arch, dual passive bass radiators, and 24-hour battery life.',
    editorialHeadline: 'Engineered portable acoustics sealed against water and dust.',
    shortDiscoveryLine: '80W IP67 waterproof portable · 24h battery + USB-C power out.',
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
    orbitProductScale: 0.96,
    orbitPlinthHeight: 0.72,
    orbitAccentHex: '#26C6DA',
    orbitRimHex: '#C9EF69',
    description:
      'Designed for open air, travel, and architectural rooms alike. Nomad Pro pairs a forged aluminum carry handle and sealed acoustic weave barrel with side-firing metallic passive radiators—delivering 80W of punchy, weatherproof sound for a full 24 hours.',
    keyBenefits: [
      {
        metric: 'IP67 Sealed',
        title: 'Waterproof & dustproof build',
        detail: 'Submersible to 1 meter for 30 minutes with armored elastomer end-bumpers protecting the passive radiators.',
      },
      {
        metric: '24h + Power Out',
        title: 'All-day battery & device charging',
        detail: 'Runs 24 hours continuously and doubles as a USB-C powerbank for phones or tablets.',
      },
      {
        metric: '80W Class-D',
        title: 'Full-bodied outdoor bass',
        detail: 'Dual side-firing passive bass radiators extend low-end punch down to 48 Hz without port chuffing.',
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
      cameraDistanceMultiplier: 0.88,
      cameraElevationOffset: 0.08,
      baseYaw: -0.28,
      basePitch: 0.06,
      idleMotion: 'sculptural-arc',
      plinthTheme: 'frost',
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
      'Forged aluminum top carry handle with tactile contoured underside grip',
      'Dual side-firing metallic passive bass radiators armored by elastomer bumpers',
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
      'Ultralight 480-gram IP67 pocket speaker delivering 40W of front-and-rear dispersion with 16-hour battery autonomy.',
    editorialHeadline: 'Pocket-sized precision built for everyday movement.',
    shortDiscoveryLine: '40W IP67 compact speaker · 480 g · 16h battery.',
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
    orbitProductScale: 0.90,
    orbitPlinthHeight: 0.88,
    orbitAccentHex: '#C9EF69',
    orbitRimHex: '#26C6DA',
    description:
      'Crafted for desks, travel bags, and spontaneous outdoor sessions where weight matters. Pulse Go houses dual-sided perforated steel grilles, an intuitive multi-directional top control knob, and a 10-segment battery indicator inside a rugged 480-gram IP67 shell.',
    keyBenefits: [
      {
        metric: '480 Grams',
        title: 'True pocket portability',
        detail: 'Compact 155 × 72 × 72 mm footprint with an integrated strap anchor clips effortlessly to packs or bikes.',
      },
      {
        metric: '16h + Rapid Charge',
        title: 'Fast top-up endurance',
        detail: 'Delivers 16 hours of continuous listening, while a 15-minute USB-C boost adds 4 hours of playback.',
      },
      {
        metric: 'Stereo Pair Mode',
        title: 'Expandable wireless stage',
        detail: 'Wirelessly link two Pulse Go units for dedicated Left/Right True Wireless Stereo separation.',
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
      cameraDistanceMultiplier: 0.86,
      cameraElevationOffset: 0.08,
      baseYaw: 0.30,
      basePitch: 0.06,
      idleMotion: 'sculptural-arc',
      plinthTheme: 'graphite',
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
      'Front and rear perforated steel grilles for omnidirectional room placement',
      'Top multi-directional control knob with segmented LED battery readout',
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
      'Slim 18 mm magnetic 45W fast-charging coaster and Sorbothane acoustic isolation base for ALPHA portable speakers.',
    editorialHeadline: 'Drop-in 45W magnetic power and mechanical surface isolation.',
    shortDiscoveryLine: '45W magnetic charging plinth & Sorbothane isolation pad.',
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
    orbitProductScale: 0.88,
    orbitPlinthHeight: 0.90,
    orbitAccentHex: '#4263FF',
    orbitRimHex: '#C9EF69',
    description:
      'Eliminates cable wear while improving tabletop clarity. Iso-Dock combines a precision-machined 18 mm alloy collar, self-aligning magnetic pogo contacts, and a high-damping Sorbothane base that prevents bass energy from vibrating desks or stone tables.',
    keyBenefits: [
      {
        metric: '45W USB-C PD',
        title: 'Zero-cable drop-in charging',
        detail: 'Self-aligning magnetic pogo pins begin fast-charging Monolith 01, Nomad Pro, or Pulse Go on contact.',
      },
      {
        metric: 'Sorbothane Base',
        title: 'Passive acoustic decoupling',
        detail: 'Absorbs cabinet micro-vibrations on glass, wood, or stone surfaces for cleaner midrange definition.',
      },
      {
        metric: '18 mm Profile',
        title: 'Includes weatherproof carry strap',
        detail: 'Ships with a braided 2 m USB-C cable and detachable weatherproof carry strap.',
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
      cameraDistanceMultiplier: 0.88,
      cameraElevationOffset: 0.44,
      baseYaw: 0.34,
      basePitch: 0.0,
      idleMotion: 'top-tilt',
      plinthTheme: 'graphite',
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
      'Slim 18 mm chamfered titanium-alloy bezel with non-slip speaker landing pad',
      'Instant magnetic pogo-pin alignment eliminates repeated USB-C port wear',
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
 * Homepage Listening Space Placements — Tuned so every focused product dominates 58–62% of the viewport
 * with distinct authored assembly vectors, orientation, timing, and future-facing lighting rigs.
 */
export const ROOM_PRODUCT_PLACEMENTS: RoomProductPlacement[] = [
  // 01. MONOLITH 01 — Electric Blue Flagship on Frost Architectural Plinth (y = 0.52m)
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
    stageDistance: 1.32,
    stageHorizontalOffset: -0.38,
    stageVerticalOffset: -0.02,
    stageBasePitch: 0.04,
    departDuration: 2.15,
    departArcLift: 0.07,
    sculpturalRestYaw: -0.38,
    rotationDirection: 1,
    maxPitchX: 0.11,
    maxSlantZ: 0.035,
    inspectionZoomDepth: 0.18,
    inspectionZoomFocusY: 0.04,
    interactionHint: 'Drag to rotate',
    lightingRig: {
      keyOffset: [0.88, 1.25, 1.15],
      keyColor: '#F2F5FC',
      keyIntensity: 3.1,
      rimOffset: [-0.95, 0.72, -0.32],
      rimColor: '#26C6DA',
      rimIntensity: 2.5,
    },
  },

  // 02. ARC CINEMA BAR — Ceramic Frost Span on Cantilevered Media Deck (y = 0.54m)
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
    stageDistance: 2.56,
    stageHorizontalOffset: 0.22,
    stageVerticalOffset: 0.02,
    stageBasePitch: 0.08,
    departDuration: 2.10,
    departArcLift: 0.05,
    sculpturalRestYaw: -0.30,
    rotationDirection: -1,
    maxPitchX: 0.13,
    maxSlantZ: 0.02,
    inspectionZoomDepth: 0.17,
    inspectionZoomFocusY: 0.01,
    interactionHint: 'Drag to inspect',
    lightingRig: {
      keyOffset: [-0.68, 1.32, 1.22],
      keyColor: '#F5F7FC',
      keyIntensity: 3.0,
      rimOffset: [0.92, 0.88, -0.25],
      rimColor: '#4263FF',
      rimIntensity: 2.4,
    },
  },

  // 03. TERRA SUB — Deep Space Central-Portal Monolith on Gallery Floor (y = 0.00m)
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
    stageDistance: 1.28,
    stageHorizontalOffset: -0.35,
    stageVerticalOffset: -0.01,
    stageBasePitch: 0.05,
    departDuration: 2.35,
    departArcLift: 0.04,
    sculpturalRestYaw: 0.44,
    rotationDirection: 1,
    maxPitchX: 0.08,
    maxSlantZ: 0.02,
    inspectionZoomDepth: 0.17,
    inspectionZoomFocusY: -0.02,
    interactionHint: 'Drag to rotate',
    lightingRig: {
      keyOffset: [-0.78, 1.05, 1.15],
      keyColor: '#F2F6FC',
      keyIntensity: 3.4,
      rimOffset: [0.78, 0.72, -0.42],
      rimColor: '#26C6DA',
      rimIntensity: 2.8,
    },
  },

  // 04. NOMAD PRO — Ion Cyan Portable Instrument on Lounge Table (y = 0.35m)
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
    stageDistance: 1.08,
    stageHorizontalOffset: 0.33,
    stageVerticalOffset: 0.07,
    stageBasePitch: 0.06,
    departDuration: 1.90,
    departArcLift: 0.09,
    sculpturalRestYaw: -0.40,
    rotationDirection: -1,
    maxPitchX: 0.14,
    maxSlantZ: 0.04,
    inspectionZoomDepth: 0.18,
    inspectionZoomFocusY: 0.02,
    interactionHint: 'Drag to inspect',
    lightingRig: {
      keyOffset: [-0.58, 0.96, 0.82],
      keyColor: '#F4F7FC',
      keyIntensity: 2.85,
      rimOffset: [0.68, 0.56, -0.36],
      rimColor: '#4263FF',
      rimIntensity: 2.2,
    },
  },

  // 05. MAGNETIC ISO-DOCK & STRAP — Ceramic Frost Plinth on Side Table (y = 0.52m)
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
    stageDistance: 0.76,
    stageHorizontalOffset: -0.33,
    stageVerticalOffset: 0.05,
    stageBasePitch: 0.32,
    departDuration: 2.15,
    departArcLift: 0.06,
    sculpturalRestYaw: 0.46,
    rotationDirection: 1,
    maxPitchX: 0.10,
    maxSlantZ: 0.02,
    inspectionZoomDepth: 0.20,
    inspectionZoomFocusY: 0.01,
    interactionHint: 'Drag to rotate',
    lightingRig: {
      keyOffset: [-0.52, 0.82, 0.62],
      keyColor: '#F5F8FD',
      keyIntensity: 2.95,
      rimOffset: [0.58, 0.42, -0.46],
      rimColor: '#4263FF',
      rimIntensity: 2.3,
    },
  },
];
