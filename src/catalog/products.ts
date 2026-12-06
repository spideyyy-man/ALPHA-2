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
    chassisHex: '#1E2D47',
    secondaryHex: '#5E422F',
    baffleHex: '#141414',
    trimHex: '#D4B06A',
    accentSlitHex: '#F0B65E',
    roughness: 0.48,
    metalness: 0.14,
    clearcoat: 0.08,
  },
  frost: {
    id: 'frost',
    name: 'Ceramic Alabaster',
    chassisHex: '#E4DDD0',
    secondaryHex: '#6B4E39',
    baffleHex: '#191817',
    trimHex: '#D2AD68',
    accentSlitHex: '#EEB25A',
    roughness: 0.42,
    metalness: 0.12,
    clearcoat: 0.14,
  },
  obsidian: {
    id: 'obsidian',
    name: 'Anthracite Billet',
    chassisHex: '#181716',
    secondaryHex: '#5A3E2B',
    baffleHex: '#121211',
    trimHex: '#D5B06B',
    accentSlitHex: '#F2B55C',
    roughness: 0.44,
    metalness: 0.14,
    clearcoat: 0.12,
  },
  cyan: {
    id: 'cyan',
    name: 'Nordic Sage',
    chassisHex: '#314039',
    secondaryHex: '#B85A3A',
    baffleHex: '#151615',
    trimHex: '#D2AE6D',
    accentSlitHex: '#F0B65E',
    roughness: 0.52,
    metalness: 0.12,
    clearcoat: 0.08,
  },
  violet: {
    id: 'violet',
    name: 'Smoked Bronze',
    chassisHex: '#4E392B',
    secondaryHex: '#5E402C',
    baffleHex: '#161514',
    trimHex: '#D4AF6A',
    accentSlitHex: '#F0B45C',
    roughness: 0.44,
    metalness: 0.14,
    clearcoat: 0.12,
  },
  lime: {
    id: 'lime',
    name: 'Terracotta Clay',
    chassisHex: '#8E3E29',
    secondaryHex: '#282320',
    baffleHex: '#151413',
    trimHex: '#D6B270',
    accentSlitHex: '#F2B862',
    roughness: 0.48,
    metalness: 0.12,
    clearcoat: 0.10,
  },
};

export const CATALOG_PRODUCTS: CatalogProduct[] = [
  // 0. ALPHA Monolith 01 ($599) — Marshall Woburn III × JBL Authentics Heritage Amplifier Speaker
  {
    id: 'alpha-monolith-01',
    sku: 'ALP-MNL-01',
    name: 'ALPHA Monolith 01',
    shortTitle: 'Monolith 01',
    editorialHeadline: 'Analog brass authority, wrapped in tactile acoustic heritage.',
    shortDiscoveryLine: '320W bi-amplified heritage cabinet with brass EQ deck.',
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
    orbitProductScale: 0.74,
    orbitPlinthHeight: 0.68,
    orbitAccentHex: '#D4B06A',
    orbitRimHex: '#E6D8C3',
    description:
      'Wrapped in pebbled leatherette with brushed-brass piping, salt-and-pepper woven amplifier fret cloth, and a recessed top brass control plate with weighted Volume, Bass, and Treble rotary knobs plus mechanical power toggle.',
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
      'Recessed brushed-brass top deck with knurled Volume, Bass & Treble dials and lever toggle',
      'Salt-and-pepper woven acoustic fret grille framed in cold-rolled brass piping',
      'Dual rear SlipStream flared bass-reflex ports & room-boundary auto-calibration',
    ],
    compatibleIds: ['alpha-iso-dock', 'alpha-terra-sub'],
    inListeningRoom: true,
    listeningRoomStopIndex: 0,
  },

  // 1. ALPHA Reference Duo ($1,149) — Klipsch The Sevens × JBL L82 Studio Monitor Pair
  {
    id: 'alpha-studio-duo',
    sku: 'ALP-STD-DUO',
    name: 'ALPHA Reference Duo',
    shortTitle: 'Reference Duo',
    editorialHeadline: 'Phase-locked stereo architecture across two matched towers.',
    shortDiscoveryLine: '640W oiled-walnut active monitors with Tractrix horns.',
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
    orbitProductScale: 0.62,
    orbitPlinthHeight: 0.62,
    orbitAccentHex: '#D4B06A',
    orbitRimHex: '#F0E6D6',
    description:
      'Hand-finished oiled-walnut studio monitor cabinets pairing recessed 90°×90° Tractrix compression horns with ribbed spun-copper cerametallic woofers, front laminar slot ports, and a direct Moving Magnet Phono stage.',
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
      '90°×90° Tractrix horn tweeter & ribbed spun-copper cerametallic mid-bass woofer',
      'Uncompressed 24-bit/192kHz inter-speaker optical wireless link',
    ],
    compatibleIds: ['alpha-iso-dock'],
    inListeningRoom: false,
  },

  // 2. ALPHA Arc Cinema Bar ($749) — Marshall Heston 120 × Sonos Arc Ultra × JBL Bar 1300X
  {
    id: 'alpha-arc-atmos',
    sku: 'ALP-ARC-712',
    name: 'ALPHA Arc Cinema Bar',
    shortTitle: 'Arc Cinema Bar',
    editorialHeadline: 'Eleven spatial channels poised in one architectural span.',
    shortDiscoveryLine: '7.1.2 Dolby Atmos soundbar with 270° perforated acoustic grille.',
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
    orbitAccentHex: '#D4B06A',
    orbitRimHex: '#EAE0D0',
    description:
      'Engineered with a continuous 270-degree micro-perforated acoustic steel wrap, brushed-brass horizon piping, dedicated up-firing Dolby Atmos height grilles, and a flush top tactile brass control strip.',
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
      '270-degree wraparound micro-perforated steel grille framed in brushed brass',
      'Recessed upward-firing Dolby Atmos height transducer bays',
      'Zero-latency 5.8 GHz wireless link with ALPHA Terra Sub',
    ],
    compatibleIds: ['alpha-terra-sub'],
    inListeningRoom: true,
    listeningRoomStopIndex: 1,
  },

  // 3. ALPHA Terra Sub ($499) — Sonos Sub 4 × JBL Authentics Architectural Force-Cancelling Sub
  {
    id: 'alpha-terra-sub',
    sku: 'ALP-TRA-SUB',
    name: 'ALPHA Terra Sub',
    shortTitle: 'Terra Sub',
    editorialHeadline: 'Twenty-two hertz of silent infrasonic gravity.',
    shortDiscoveryLine: '450W central-portal opposing force-cancelling subwoofer.',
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
    orbitProductScale: 0.72,
    orbitPlinthHeight: 0.42,
    orbitAccentHex: '#D4B06A',
    orbitRimHex: '#DFD2BE',
    description:
      'Sculpted around an iconic central acoustic through-portal where dual inward-facing racetrack woofers fire in mechanical opposition—eliminating cabinet rattle while projecting 22 Hz bass across the room.',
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
      'Central acoustic chamber slot with dual inward-facing opposing racetrack woofers',
      'Brushed-brass chamfered portal bezel & floating isolation plinth',
      'Zero-latency 5.8 GHz wireless sync with Arc Cinema Bar or Monolith 01',
    ],
    compatibleIds: ['alpha-arc-atmos', 'alpha-monolith-01'],
    inListeningRoom: true,
    listeningRoomStopIndex: 2,
  },

  // 4. ALPHA Titan 800 ($849) — JBL PartyBox Stage 320 / Ultimate × Marshall Stage Tower
  {
    id: 'alpha-titan-800',
    sku: 'ALP-TTN-800',
    name: 'ALPHA Titan 800',
    shortTitle: 'Titan 800',
    editorialHeadline: 'Eight hundred watts of monumental stage projection.',
    shortDiscoveryLine: '800W dual-8" stage tower with figure-8 light rings & XLR deck.',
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
    orbitAccentHex: '#D4B06A',
    orbitRimHex: '#EAE0D0',
    description:
      'Built like professional stage gear with a full-height perforated steel grille, dual 8-inch high-excursion woofers framed by warm-amber figure-8 light guides, upper compression horn, side carry handles, and top XLR/DJ mixer dials.',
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
      'Dual 8-inch woofers with warm-amber figure-8 acoustic light-guide rings behind steel mesh',
      'Recessed top live-performance console with physical gain dials & tactile trigger pads',
      'Integrated side grab handles & dual balanced XLR / 1/4-inch instrument inputs',
    ],
    compatibleIds: [],
    inListeningRoom: false,
  },

  // 5. ALPHA Nomad Pro ($229) — JBL Boombox 3 / Charge 5 × Marshall Middleton Outdoor Boombox
  {
    id: 'alpha-nomad-pro',
    sku: 'ALP-NMD-PRO',
    name: 'ALPHA Nomad Pro',
    shortTitle: 'Nomad Pro',
    editorialHeadline: 'Forged handle, passive bass caps, built for open terrain.',
    shortDiscoveryLine: 'IP67 boombox cylinder with passive radiators · 24h autonomy.',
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
    orbitProductScale: 0.68,
    orbitPlinthHeight: 0.72,
    orbitAccentHex: '#D4B06A',
    orbitRimHex: '#EFE6D8',
    description:
      'Engineered around a waterproof ballistic woven mesh cylinder flanked by rugged silicone bumper end-caps with pulsing metallic passive bass radiators, crowned by a forged metal carry handle with a tactile terracotta grip.',
    essentialSpecs: [
      { label: 'Enclosure', value: 'IP67 Ballistic Mesh & Bumper Caps' },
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
      'Forged aluminum top carry handle with ribbed tactile silicone underside grip',
      'Dual side-firing metallic passive bass radiators armored by rubberized bumper caps',
      'Brushed-brass multi-directional control knob & IP67 waterproof acoustic seal',
    ],
    compatibleIds: ['alpha-iso-dock'],
    inListeningRoom: true,
    listeningRoomStopIndex: 3,
  },

  // 6. ALPHA Pulse Go ($129) — Marshall Emberton III / Willen II Pocket Mini-Amp
  {
    id: 'alpha-pulse-mini',
    sku: 'ALP-PLS-MN',
    name: 'ALPHA Pulse Go',
    shortTitle: 'Pulse Go',
    editorialHeadline: 'Rugged mini-amp authority in the palm of your hand.',
    shortDiscoveryLine: '40W IP67 mini-amp with brass joystick & 16h battery.',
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
    orbitAccentHex: '#D4B06A',
    orbitRimHex: '#F2E8D8',
    description:
      'Armored in pebbled tactile silicone with front and rear perforated steel grilles, a centered brushed-brass badge, top multi-directional brass control joystick, 10-segment LED battery gauge, and heavy-duty carry strap.',
    essentialSpecs: [
      { label: 'Enclosure', value: 'IP67 Silicone & Steel Mesh · 0.48 kg' },
      { label: 'Autonomy', value: '16 Hours + Rapid Charge' },
      { label: 'Acoustic output', value: '40W Peak · 58 Hz – 20 kHz' },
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
      'Front & rear stereophonic steel mesh grilles with centered brushed-brass badge',
      'Top multi-directional knurled brass joystick & 10-segment amber battery bar',
      'Heavy-duty corner strap anchor & 15-minute rapid USB-C fast charge',
    ],
    compatibleIds: ['alpha-iso-dock'],
    inListeningRoom: false,
  },

  // 7. ALPHA Magnetic Iso-Dock & Strap ($79) — Slim Brass-Rimmed Tolex Charging Coaster & Amp Strap
  {
    id: 'alpha-iso-dock',
    sku: 'ALP-ACC-DCK',
    name: 'ALPHA Magnetic Iso-Dock & Strap',
    shortTitle: 'Iso-Dock & Strap',
    editorialHeadline: 'Low-profile brass lathework, instant drop-and-charge power.',
    shortDiscoveryLine: '45W slim brass-rimmed charging coaster & woven amp strap.',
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
    orbitProductScale: 0.62,
    orbitPlinthHeight: 0.90,
    orbitAccentHex: '#D4B06A',
    orbitRimHex: '#F4ECE0',
    description:
      'An ultra-slim 18 mm pebbled leatherette and brushed-brass drop-in charging coaster with a non-slip Sorbothane speaker pad, three gold-plated magnetic pogo pins, amber charge jewel, and woven guitar-amp carry strap.',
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
      'Slim 18 mm chamfered brushed-brass collar with pebbled leatherette landing pad',
      'Instant magnetic pogo-pin alignment with warm amber charge jewel LED',
      'Includes detachable woven amplifier-style carry strap with brass grommets',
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
