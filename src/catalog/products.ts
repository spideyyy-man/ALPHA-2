export type FinishId = 'carbon' | 'titanium' | 'brass' | 'vermilion' | 'olive';

export interface FinishSwatch {
  id: FinishId;
  name: string;
  code: string;
  materialNote: string;
  chassisHex: string;
  accentHex: string;
  darkCoreHex: string;
  roughness: number;
  metalness: number;
}

export interface CatalogProduct {
  id: string;
  sku: string;
  name: string;
  editorialHeadline: string;
  tagline: string;
  categoryLabel: string;
  price: number;
  compareAtPrice?: number;
  badge?: string;
  defaultFinish: FinishId;
  availableFinishes: FinishId[];
  shortSpec: string;
  description: string;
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

export interface RoomProductPlacement {
  stopIndex: number;
  stopLabel: string;
  architecturalZone: string;
  productId: string;
  modelUrl: string;
  /** Physical resting position [x, y, z] in Listening Room meters */
  position: [number, number, number];
  /** Physical resting Euler rotation [x, y, z] in radians */
  rotation: [number, number, number];
  /** Calibrated residential scale matching real furniture proportions */
  scale: number;
  /** Visual center offset above base in world meters for camera & orbit aim */
  centerHeightOffset: number;
  /** Contact shadow footprint [width, depth] in meters */
  shadowFootprint: [number, number];
  /** Stage C parallel assembly start offset [dx, dy, dz] relative to final position */
  assemblyOffset: [number, number, number];
  /** Normalized [start, end] window within master assembly timeline (0..1) */
  assemblyWindow: [number, number];
  /** Camera position [x, y, z] during this product's scroll focus stop */
  focusCameraPos: [number, number, number];
  /** Product look-at anchor [x, y, z] (CameraDirector shifts right on desktop so product frames LEFT) */
  focusLookAt: [number, number, number];
  /** Camera vertical FOV in degrees during focus */
  focusFov: number;
  /** Desktop lateral framing shift in meters along camera-right so product occupies LEFT half */
  desktopRightShift: number;
  /** Key spotlight target & warm intensity boost during focus */
  keyLightOffset: [number, number, number];
}

export const FINISH_SWATCHES: Record<FinishId, FinishSwatch> = {
  carbon: {
    id: 'carbon',
    name: 'Obsidian Carbon',
    code: 'AL-01 · BASALT',
    materialNote: 'Bead-blasted dark titanium-aluminum billet with warm tungsten chamfer catch',
    chassisHex: '#27292e',
    accentHex: '#c88b4b',
    darkCoreHex: '#17181c',
    roughness: 0.30,
    metalness: 0.84,
  },
  titanium: {
    id: 'titanium',
    name: 'Sandstone Titanium',
    code: 'AL-03 · RAW TI',
    materialNote: 'Natural satin-brushed Grade-5 titanium enclosure with machined alloy trim',
    chassisHex: '#9e988e',
    accentHex: '#d2b485',
    darkCoreHex: '#252629',
    roughness: 0.25,
    metalness: 0.90,
  },
  brass: {
    id: 'brass',
    name: 'Champagne Brass',
    code: 'AL-05 · ATELIER',
    materialNote: 'Hand-brushed architectural brass housing with warm satin clearcoat',
    chassisHex: '#b38a52',
    accentHex: '#e2be82',
    darkCoreHex: '#261e14',
    roughness: 0.26,
    metalness: 0.88,
  },
  vermilion: {
    id: 'vermilion',
    name: 'Signal Vermilion',
    code: 'AL-02 · SIGNAL',
    materialNote: 'Deep architectural anodized vermilion aluminum with dark graphite acoustic core',
    chassisHex: '#b83418',
    accentHex: '#e39a5c',
    darkCoreHex: '#231310',
    roughness: 0.28,
    metalness: 0.80,
  },
  olive: {
    id: 'olive',
    name: 'Field Olive',
    code: 'AL-04 · NOMAD',
    materialNote: 'Satin-anodized architectural olive alloy with warm bronze hardware',
    chassisHex: '#3c493e',
    accentHex: '#c78c52',
    darkCoreHex: '#1b211c',
    roughness: 0.33,
    metalness: 0.78,
  },
};

/**
 * Complete verified 8-product ALPHA catalog.
 * Zero invented specifications—all figures match verified product engineering records.
 */
export const CATALOG_PRODUCTS: CatalogProduct[] = [
  {
    id: 'alpha-monolith-01',
    sku: 'ALP-MNL-01',
    name: 'ALPHA Monolith 01',
    editorialHeadline: 'Architectural room authority carved from solid billet.',
    tagline: 'Sculptural wireless room-filling acoustic monolith',
    categoryLabel: 'Premium Wireless',
    price: 599,
    compareAtPrice: 679,
    badge: 'FLAGSHIP',
    defaultFinish: 'carbon',
    availableFinishes: ['carbon', 'titanium', 'brass', 'vermilion'],
    shortSpec: '320W Class-D · 36 Hz–24 kHz · Wi-Fi 6 / AirPlay 2 / BT 5.4',
    description:
      'Our flagship architectural wireless speaker. Machined chamfered aluminum frame with force-cancelling sub-bass radiators and our signature acoustic horizon waveguide, tuned to anchor an entire living space.',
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
    editorialHeadline: 'Eleven precision channels in one low-slung aluminum span.',
    tagline: '7.1.2 Dolby Atmos architectural soundbar with up-firing height array',
    categoryLabel: 'Soundbars',
    price: 749,
    badge: 'DOLBY ATMOS',
    defaultFinish: 'carbon',
    availableFinishes: ['carbon', 'titanium', 'brass'],
    shortSpec: '550W Total · 11 Drivers · 7.1.2 Spatial Atmos · HDMI eARC',
    description:
      'Transform the listening room into a private screening salon. Eleven precision-angled drivers—including two upward-firing titanium height domes—project a three-dimensional hemisphere of cinema sound from a single brushed aluminum bar.',
    dimensions: '1120 × 68 × 105 mm',
    weight: '5.4 kg',
    powerOutput: '550W Total across 11 Channels',
    frequencyResponse: '42 Hz — 24,000 Hz',
    connectivity: 'HDMI eARC, Optical, Wi-Fi 6, AirPlay 2, Bluetooth 5.4',
    powerSource: 'AC Powered',
    environmentalRating: 'Indoor Architectural',
    features: [
      'Dedicated center dialogue waveguide for crystal-clear film speech',
      'Wireless low-latency pairing with ALPHA Terra Sub',
      'Includes flush-mount steel wall bracket',
    ],
    compatibleIds: ['alpha-terra-sub'],
    inListeningRoom: true,
  },
  {
    id: 'alpha-terra-sub',
    sku: 'ALP-TRA-SUB',
    name: 'ALPHA Terra Sub',
    editorialHeadline: '22 Hz seismic foundation with zero cabinet vibration.',
    tagline: 'Wireless force-cancelling 10" architectural subwoofer',
    categoryLabel: 'Subwoofers',
    price: 499,
    defaultFinish: 'carbon',
    availableFinishes: ['carbon', 'titanium'],
    shortSpec: '450W Continuous · Dual Opposing 10" Drivers · Down to 22 Hz',
    description:
      'Deep, physical low-frequency extension without mechanical buzz. Dual opposing 10-inch drivers cancel cabinet movement so the enclosure stays completely still on timber flooring while delivering 22 Hz cinema sub-bass.',
    dimensions: '330 × 330 × 345 mm',
    weight: '13.2 kg',
    powerOutput: '450W Continuous Class-D',
    frequencyResponse: '22 Hz — 160 Hz (Variable Crossover)',
    connectivity: '5.8 GHz Wireless Link, RCA LFE Input',
    powerSource: 'AC Powered',
    environmentalRating: 'Indoor Architectural',
    features: [
      'Zero-latency 5.8 GHz wireless sync with Arc Cinema Bar or Monolith 01',
      'Phase and room-gain DSP tuning via physical rear rotary dial',
      'CNC-machined isolation feet',
    ],
    compatibleIds: ['alpha-arc-atmos'],
    inListeningRoom: true,
  },
  {
    id: 'alpha-nomad-pro',
    sku: 'ALP-NMD-PRO',
    name: 'ALPHA Nomad Pro',
    editorialHeadline: 'Portable alloy craft built to move from lounge to terrace.',
    tagline: 'IP67 waterproof rugged portable Bluetooth speaker',
    categoryLabel: 'Outdoor & Waterproof',
    price: 229,
    compareAtPrice: 259,
    badge: 'IP67 WATERPROOF',
    defaultFinish: 'olive',
    availableFinishes: ['olive', 'carbon', 'vermilion', 'titanium'],
    shortSpec: '80W Continuous · IP67 Submersible · 24-Hour Battery',
    description:
      'Equally at home on a travertine coffee table or an open rain-swept terrace. Nomad Pro seals dual passive bass radiators and a 360° coaxial driver inside an anodized aluminum capsule with 24-hour endurance.',
    dimensions: '215 × 88 × 88 mm',
    weight: '1.15 kg',
    powerOutput: '80W Continuous Class-D',
    frequencyResponse: '48 Hz — 20,000 Hz',
    connectivity: 'Bluetooth 5.4, AuraCast PartyChain, USB-C Fast Charge',
    powerSource: '24 Hours + USB-C Powerbank Out',
    environmentalRating: 'IP67 Waterproof & Dustproof (1m / 30min)',
    features: [
      'Fully sealed IP67 waterproof & sandproof housing',
      'Exposed dual end-cap passive bass radiators with shock bumpers',
      'Integrated forged aluminum carabiner loop',
    ],
    compatibleIds: ['alpha-iso-dock'],
    inListeningRoom: true,
  },
  {
    id: 'alpha-iso-dock',
    sku: 'ALP-ACC-DCK',
    name: 'ALPHA Magnetic Iso-Dock & Strap',
    editorialHeadline: 'Effortless magnetic power and Sorbothane decoupling.',
    tagline: 'CNC aluminum wireless charging plinth + ballistic carry strap',
    categoryLabel: 'Accessories',
    price: 79,
    defaultFinish: 'titanium',
    availableFinishes: ['titanium', 'carbon', 'olive'],
    shortSpec: '45W Magnetic Pogo Charge · Sorbothane Acoustic Decoupling',
    description:
      'Drop-and-charge CNC aluminum plinth with Sorbothane vibration damping pads that decouple speaker bass from fine timber tables, paired with a quick-release ballistic carry strap for Nomad Pro and Monolith 01.',
    dimensions: '160 × 160 × 18 mm',
    weight: '0.62 kg',
    powerOutput: '45W Fast Magnetic Charge',
    frequencyResponse: 'N/A (Acoustic Isolation Accessory)',
    connectivity: 'Gold-Plated Magnetic Pogo Pins + Braided 2m USB-C Cable',
    powerSource: '45W USB-C PD Pass-Through',
    environmentalRating: 'IPX4 Plinth / Weatherproof Strap',
    features: [
      'Decouples speaker bass resonance from wooden desks and side tables',
      'Instant magnetic snap-on charging without plugging cables',
      'Compatible with Monolith 01, Nomad Pro, and Pulse Go',
    ],
    compatibleIds: ['alpha-monolith-01', 'alpha-nomad-pro', 'alpha-pulse-mini'],
    inListeningRoom: true,
  },
  {
    id: 'alpha-studio-duo',
    sku: 'ALP-STD-DUO',
    name: 'ALPHA Reference Duo',
    editorialHeadline: 'Matched active stereo architecture with integrated phono stage.',
    tagline: 'Matched wireless active stereo pair for audiophile home listening',
    categoryLabel: 'Home Audio Systems',
    price: 1149,
    compareAtPrice: 1299,
    badge: 'STEREO SYSTEM',
    defaultFinish: 'brass',
    availableFinishes: ['brass', 'carbon', 'titanium'],
    shortSpec: '640W Stereo Pair · Turntable Phono Preamp · 32 Hz–24 kHz',
    description:
      'Two acoustically matched ALPHA Monolith units pre-calibrated as a phase-coherent Left/Right audiophile stereo system—with built-in Moving Magnet turntable phono stage and uncompressed inter-speaker link.',
    dimensions: '2 × (290 × 185 × 140 mm)',
    weight: '9.2 kg (Pair)',
    powerOutput: '640W Combined System Power',
    frequencyResponse: '32 Hz — 24,000 Hz',
    connectivity: 'Turntable Phono RCA, HDMI ARC, Optical, Wi-Fi, Bluetooth 5.4',
    powerSource: 'AC Mains + 18h Cordless Mode',
    environmentalRating: 'Indoor / Covered Terrace',
    features: [
      'Plug your turntable directly in—no external receiver required',
      'Wide holographic stereo soundstage',
      'Save $150 vs purchasing two individual Monolith units',
    ],
    compatibleIds: ['alpha-iso-dock'],
    inListeningRoom: false,
  },
  {
    id: 'alpha-titan-800',
    sku: 'ALP-TTN-800',
    name: 'ALPHA Titan 800',
    editorialHeadline: 'High-SPL architectural tower for large-scale gatherings.',
    tagline: '800W architectural party tower with beat-synced stadium light rings',
    categoryLabel: 'Party Speakers',
    price: 849,
    compareAtPrice: 949,
    badge: '800W TOWER',
    defaultFinish: 'carbon',
    availableFinishes: ['carbon', 'vermilion', 'titanium'],
    shortSpec: '800W Peak (118 dB SPL) · Dual 8" Woofers · 28 Hz–22 kHz',
    description:
      'High-SPL sound system engineered for spacious lofts, rooftop gatherings, and live sets with dual 8-inch long-throw woofers and dedicated XLR/TRS instrument inputs.',
    dimensions: '740 × 340 × 345 mm',
    weight: '16.8 kg',
    powerOutput: '800W Peak (118 dB SPL)',
    frequencyResponse: '28 Hz — 22,000 Hz',
    connectivity: 'Bluetooth 5.4, Dual XLR/TRS Mic/Guitar Inputs, DJ Aux, USB',
    powerSource: '15 Hours Battery / AC Club Mode',
    environmentalRating: 'IPX4 Splashproof',
    features: [
      'Beat-synchronized dual driver halo lighting with 5 studio presets',
      'Dedicated low-latency 1/4" & XLR inputs for live instruments or DJ decks',
      'Concealed telescopic handle and machined castor wheels',
    ],
    compatibleIds: [],
    inListeningRoom: false,
  },
  {
    id: 'alpha-pulse-mini',
    sku: 'ALP-PLS-MN',
    name: 'ALPHA Pulse Go',
    editorialHeadline: 'Compact machined metal acoustics for everyday carry.',
    tagline: 'Ultra-compact pocket Bluetooth speaker with punchy bass',
    categoryLabel: 'Portable Bluetooth',
    price: 129,
    badge: 'BESTSELLER',
    defaultFinish: 'vermilion',
    availableFinishes: ['vermilion', 'carbon', 'titanium', 'olive'],
    shortSpec: '40W Peak · 16-Hour Playtime · IP67 Waterproof · 0.48 kg',
    description:
      'Pocket-sized acoustic authority engineered for travel desks and everyday carry without sacrificing ALPHA’s machined metal chassis and crisp vocal presence.',
    dimensions: '155 × 72 × 72 mm',
    weight: '0.48 kg',
    powerOutput: '40W Peak',
    frequencyResponse: '58 Hz — 20,000 Hz',
    connectivity: 'Bluetooth 5.4, Stereo Pair Mode, USB-C',
    powerSource: '16 Hours Continuous',
    environmentalRating: 'IP67 Waterproof',
    features: [
      'True Wireless Stereo (TWS) pairing with a second Pulse Go',
      'Built-in noise-cancelling speakerphone mic for calls',
      '15-minute rapid charge delivers 4 hours of playback',
    ],
    compatibleIds: ['alpha-iso-dock'],
    inListeningRoom: false,
  },
];

export const PRODUCT_MAP: Record<string, CatalogProduct> = Object.fromEntries(
  CATALOG_PRODUCTS.map((product) => [product.id, product])
);

/**
 * Ordered 5-product residential listening room sequence (Phases 3, 4, 7, 8).
 * Every coordinate is grounded to exact architectural / furniture top surfaces:
 * - Hearth bluestone plinth top: y = 0.52m
 * - Smoked-walnut media console bluestone top: y = 0.54m
 * - Smoked-oak plank floor: y = 0.00m
 * - Travertine coffee table top: y = 0.35m
 * - Turned smoked-walnut side table top: y = 0.52m
 */
export const ROOM_PRODUCT_PLACEMENTS: RoomProductPlacement[] = [
  {
    stopIndex: 0,
    stopLabel: '01 / 05',
    architecturalZone: 'Hearth Stone Plinth · West Dusk Alcove',
    productId: 'alpha-monolith-01',
    modelUrl: '/models/monolith_01.glb',
    position: [-2.28, 0.52, -2.08],
    rotation: [0, 0.42, 0],
    scale: 0.26,
    centerHeightOffset: 0.29,
    shadowFootprint: [0.54, 0.36],
    assemblyOffset: [-0.55, 0.72, 0.38],
    assemblyWindow: [0.46, 0.78],
    focusCameraPos: [-1.56, 0.86, -0.66],
    focusLookAt: [-2.28, 0.82, -2.08],
    focusFov: 31,
    desktopRightShift: 0.34,
    keyLightOffset: [0.65, 1.35, 0.95],
  },
  {
    stopIndex: 1,
    stopLabel: '02 / 05',
    architecturalZone: 'Smoked-Walnut Media Credenza · North Wall',
    productId: 'alpha-arc-atmos',
    modelUrl: '/models/arc_cinema_bar.glb',
    position: [0.0, 0.54, -2.58],
    rotation: [0, 0, 0],
    scale: 0.38,
    centerHeightOffset: 0.09,
    shadowFootprint: [1.32, 0.30],
    assemblyOffset: [0.0, 0.58, 0.52],
    assemblyWindow: [0.51, 0.82],
    focusCameraPos: [0.36, 0.80, -0.44],
    focusLookAt: [0.0, 0.64, -2.58],
    focusFov: 32,
    desktopRightShift: 0.54,
    keyLightOffset: [-0.35, 1.45, 1.10],
  },
  {
    stopIndex: 2,
    stopLabel: '03 / 05',
    architecturalZone: 'Acoustic Floor Anchor · Fluted Timber Wall',
    productId: 'alpha-terra-sub',
    modelUrl: '/models/terra_sub.glb',
    position: [1.78, 0.0, -2.42],
    rotation: [0, -0.24, 0],
    scale: 0.27,
    centerHeightOffset: 0.21,
    shadowFootprint: [0.52, 0.52],
    assemblyOffset: [0.58, 0.48, 0.32],
    assemblyWindow: [0.55, 0.85],
    focusCameraPos: [1.46, 0.46, -1.12],
    focusLookAt: [1.78, 0.22, -2.42],
    focusFov: 30,
    desktopRightShift: 0.30,
    keyLightOffset: [-0.55, 1.20, 0.95],
  },
  {
    stopIndex: 3,
    stopLabel: '04 / 05',
    architecturalZone: 'Travertine Lounge Table · Central Seating',
    productId: 'alpha-nomad-pro',
    modelUrl: '/models/nomad_pro.glb',
    position: [-0.38, 0.35, -0.22],
    rotation: [0, 0.34, 0],
    scale: 0.21,
    centerHeightOffset: 0.095,
    shadowFootprint: [0.42, 0.22],
    assemblyOffset: [-0.38, 0.64, 0.44],
    assemblyWindow: [0.59, 0.87],
    focusCameraPos: [-0.04, 0.70, 0.64],
    focusLookAt: [-0.38, 0.42, -0.22],
    focusFov: 29,
    desktopRightShift: 0.22,
    keyLightOffset: [0.45, 1.05, 0.68],
  },
  {
    stopIndex: 4,
    stopLabel: '05 / 05',
    architecturalZone: 'Turned Walnut End Table · Reading Corner',
    productId: 'alpha-iso-dock',
    modelUrl: '/models/room/iso_dock_residential.glb',
    position: [1.78, 0.52, 0.72],
    rotation: [0, -0.46, 0],
    scale: 0.19,
    centerHeightOffset: 0.035,
    shadowFootprint: [0.30, 0.30],
    assemblyOffset: [0.42, 0.54, 0.34],
    assemblyWindow: [0.63, 0.89],
    focusCameraPos: [1.46, 0.84, 1.46],
    focusLookAt: [1.78, 0.55, 0.72],
    focusFov: 28,
    desktopRightShift: 0.18,
    keyLightOffset: [-0.38, 0.95, 0.55],
  },
];

export const CLOSING_DISCOVERY_PRODUCTS: CatalogProduct[] = CATALOG_PRODUCTS.filter(
  (product) => !product.inListeningRoom
);
