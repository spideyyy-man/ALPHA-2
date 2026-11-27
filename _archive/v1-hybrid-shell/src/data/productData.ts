import {
  FinishConfig,
  GrilleMaterialConfig,
  HardwareSubsystem,
  ProductItem,
  ProductCategory,
} from '../types';

export const FINISH_CONFIGS: FinishConfig[] = [
  {
    id: 'carbon',
    name: 'Obsidian Carbon',
    code: 'AL-01 // BASALT',
    subtitle: 'Satin bead-blasted dark titanium aluminum with warm sodium light bar',
    primaryColor: '#2a2d35',
    chassisColor: '#262a33',
    ringColor: '#f2a33a',
    coreColor: '#1b1e25',
    coilColor: '#d9823b',
    roughness: 0.28,
    metalness: 0.84,
  },
  {
    id: 'vermilion',
    name: 'Signal Vermilion',
    code: 'AL-02 // SIGNAL',
    subtitle: 'Satin-anodized vermilion aluminum with warm bone machined trim',
    primaryColor: '#d93813',
    chassisColor: '#c93412',
    ringColor: '#ff8a4c',
    coreColor: '#2b1510',
    coilColor: '#f59e0b',
    roughness: 0.26,
    metalness: 0.82,
  },
  {
    id: 'titanium',
    name: 'Sandstone Titanium',
    code: 'AL-03 // RAW TI',
    subtitle: 'Natural satin-brushed Grade-5 titanium billet with cool cobalt acoustic slit',
    primaryColor: '#a6a198',
    chassisColor: '#ada89e',
    ringColor: '#5b8cff',
    coreColor: '#2c2f36',
    coilColor: '#d4a359',
    roughness: 0.24,
    metalness: 0.9,
  },
  {
    id: 'olive',
    name: 'Field Olive',
    code: 'AL-04 // NOMAD',
    subtitle: 'Tactical outdoor IP67 satin-anodized olive alloy with copper hardware',
    primaryColor: '#3a493e',
    chassisColor: '#36443a',
    ringColor: '#e0a24c',
    coreColor: '#1c231e',
    coilColor: '#c87d4b',
    roughness: 0.32,
    metalness: 0.8,
  },
  {
    id: 'brass',
    name: 'Champagne Brass',
    code: 'AL-05 // ATELIER',
    subtitle: 'Satin-brushed acoustic brass enclosure with warm sodium LED horizon',
    primaryColor: '#ba8e50',
    chassisColor: '#b38749',
    ringColor: '#ffd27a',
    coreColor: '#2f2414',
    coilColor: '#f59e0b',
    roughness: 0.24,
    metalness: 0.88,
  },
];

export const GRILLE_MATERIALS: GrilleMaterialConfig[] = [
  {
    id: 'anodized',
    name: 'Micro-Perforated CNC Alloy',
    subtitle: '4,800 laser-drilled acoustic apertures for zero high-frequency attenuation',
    priceDelta: 0,
    roughnessOffset: 0,
    metalnessOffset: 0,
  },
  {
    id: 'ballistic',
    name: 'Hydrophobic Acoustic Weave',
    subtitle: 'IP67 water-repellent woven textile engineered for outdoor & rugged use',
    priceDelta: 30,
    roughnessOffset: 0.16,
    metalnessOffset: -0.22,
  },
  {
    id: 'ribbed',
    name: 'Architectural Fluted Titanium',
    subtitle: 'Deep-milled vertical diffraction ribs with hand-lapped chamfer bevels',
    priceDelta: 60,
    roughnessOffset: -0.06,
    metalnessOffset: 0.05,
  },
];

export const HARDWARE_COMPONENTS: {
  step: string;
  subsystem: HardwareSubsystem;
  title: string;
  role: string;
  description: string;
}[] = [
  {
    step: '01',
    subsystem: 'enclosure',
    title: 'Unibody Chamfered Acoustic Frame',
    role: 'Structural Rigidity',
    description:
      'Extruded from a single block of recycled aluminum with internal bracing ribs to eliminate cabinet vibration at full excursion.',
  },
  {
    step: '02',
    subsystem: 'waveguide',
    title: 'Signal Horizon Waveguide & Slit',
    role: '360° Dispersion',
    description:
      'Precision acoustic lens and vermilion LED status horizon disperse high frequencies evenly across the entire listening room.',
  },
  {
    step: '03',
    subsystem: 'driver',
    title: 'Long-Throw Neodymium Woofer & Coaxial Dome',
    role: 'Dynamic Punch',
    description:
      'High-excursion carbon-fiber woofer paired with a concentric titanium tweeter delivers visceral bass and crystal-clear vocals.',
  },
  {
    step: '04',
    subsystem: 'radiator',
    title: 'Force-Cancelling Dual Passive Radiators',
    role: 'Sub-Bass Extension',
    description:
      'Opposing mass-loaded bass radiators extend low-frequency impact down to 36 Hz while cancelling mechanical cabinet shake.',
  },
  {
    step: '05',
    subsystem: 'core',
    title: 'Class-D DSP Amp & High-Density Battery Pack',
    role: 'Intelligent Power',
    description:
      'Real-time room-adaptive DSP, Bluetooth 5.4 lossless streaming, and a fast-charging 24-hour lithium cell array.',
  },
];

export const SUBSYSTEM_LABELS: Record<HardwareSubsystem, string> = {
  all: 'ASSEMBLED SPEAKER SYSTEM',
  enclosure: '01 // UNIBODY CHAMFERED FRAME',
  waveguide: '02 // SIGNAL HORIZON WAVEGUIDE',
  driver: '03 // NEODYMIUM COAXIAL WOOFER',
  radiator: '04 // FORCE-CANCELLING RADIATORS',
  core: '05 // CLASS-D DSP & BATTERY CORE',
};

export const PRODUCT_CATEGORIES: { id: ProductCategory; label: string; count?: number }[] = [
  { id: 'all', label: 'All Products' },
  { id: 'wireless', label: 'Premium Wireless' },
  { id: 'portable', label: 'Portable Bluetooth' },
  { id: 'outdoor', label: 'Outdoor & Waterproof' },
  { id: 'party', label: 'Party Speakers' },
  { id: 'home', label: 'Home Audio Systems' },
  { id: 'soundbar', label: 'Soundbars' },
  { id: 'subwoofer', label: 'Subwoofers' },
  { id: 'accessories', label: 'Accessories' },
];

export const ALPHA_PRODUCTS: ProductItem[] = [
  {
    id: 'alpha-monolith-01',
    sku: 'ALP-MNL-01',
    name: 'ALPHA Monolith 01',
    tagline: 'Sculptural wireless room-filling acoustic monolith',
    category: 'wireless',
    categoryLabel: 'Premium Wireless',
    formFactor: 'monolith',
    price: 599,
    compareAtPrice: 679,
    rating: 4.9,
    reviewCount: 142,
    badge: 'FLAGSHIP',
    defaultFinish: 'carbon',
    availableFinishes: ['carbon', 'titanium', 'brass', 'vermilion'],
    image: '/images/campaign-hero.jpg',
    shortSpec: '320W Class-D · 36 Hz–24 kHz · Wi-Fi / AirPlay 2 / BT 5.4',
    description:
      'Our flagship architectural wireless speaker. Machined chamfered aluminum frame with force-cancelling sub-bass radiators and our signature Signal Vermilion acoustic horizon waveguide.',
    dimensions: '290 × 185 × 140 mm',
    weight: '4.6 kg',
    batteryLife: '18 Hours Cordless / AC Mains',
    waterproofRating: 'IPX4 Splash Resistant',
    frequencyResponse: '36 Hz — 24,000 Hz',
    powerOutput: '320W Peak Bi-Amplified',
    connectivity: 'Wi-Fi 6, AirPlay 2, Spotify Connect, Bluetooth 5.4, USB-C DAC',
    features: [
      'Automatic room boundary calibration via built-in microphone array',
      'Stereo and multi-room AuraCast pairing up to 8 units',
      'Weighted CNC rotary volume crown at base',
    ],
    reviews: [
      {
        id: 'r1',
        author: 'Marcus V.',
        role: 'Architectural Designer',
        rating: 5,
        date: '2 weeks ago',
        title: 'Looks like a piece of brutalist sculpture, hits like a club system',
        comment:
          'Replaced a pair of bookshelf monitors in my loft. The low-end weight from a cabinet this size is unreal, and zero cabinet rattle even at 85% volume.',
      },
      {
        id: 'r2',
        author: 'Rohan K.',
        role: 'Vinyl & Hi-Fi Collector',
        rating: 5,
        date: '1 month ago',
        title: 'Best industrial build quality under $1,000',
        comment:
          'The chamfered titanium edge and warm vermilion slit feel straight out of a boutique European studio.',
      },
    ],
    compatibleAccessoryIds: ['alpha-iso-dock'],
  },
  {
    id: 'alpha-nomad-pro',
    sku: 'ALP-NMD-PRO',
    name: 'ALPHA Nomad Pro',
    tagline: 'IP67 waterproof rugged portable Bluetooth speaker',
    category: 'outdoor',
    categoryLabel: 'Outdoor & Waterproof',
    formFactor: 'portable',
    price: 229,
    compareAtPrice: 259,
    rating: 4.8,
    reviewCount: 289,
    badge: 'IP67 WATERPROOF',
    defaultFinish: 'olive',
    availableFinishes: ['olive', 'carbon', 'vermilion', 'titanium'],
    image: '/images/lifestyle-outdoor.jpg',
    shortSpec: '80W Output · IP67 Submersible · 24-Hour Battery',
    description:
      'Built for rain, dust, granite, and open water. Nomad Pro seals dual passive bass radiators and a 360° coaxial driver inside a drop-tested anodized aluminum capsule that floats.',
    dimensions: '215 × 88 × 88 mm',
    weight: '1.15 kg',
    batteryLife: '24 Hours + USB-C Powerbank Out',
    waterproofRating: 'IP67 Waterproof & Dustproof (1m / 30min)',
    frequencyResponse: '48 Hz — 20,000 Hz',
    powerOutput: '80W Continuous Class-D',
    connectivity: 'Bluetooth 5.4, AuraCast PartyChain, USB-C Fast Charge',
    features: [
      'Fully sealed IP67 waterproof & sandproof housing',
      'Exposed dual end-cap passive bass radiators with shock bumpers',
      'Integrated forged aluminum carabiner loop',
    ],
    reviews: [
      {
        id: 'r3',
        author: 'Elena S.',
        role: 'Expedition Photographer',
        rating: 5,
        date: '3 weeks ago',
        title: 'Survived a week of coastal rain and still had 40% battery',
        comment:
          'The Field Olive finish hides scratches and the bass outdoors doesn’t thin out like plastic Bluetooth speakers.',
      },
    ],
    compatibleAccessoryIds: ['alpha-iso-dock'],
  },
  {
    id: 'alpha-pulse-mini',
    sku: 'ALP-PLS-MN',
    name: 'ALPHA Pulse Go',
    tagline: 'Ultra-compact pocket Bluetooth speaker with punchy bass',
    category: 'portable',
    categoryLabel: 'Portable Bluetooth',
    formFactor: 'portable',
    price: 129,
    rating: 4.7,
    reviewCount: 412,
    badge: 'BESTSELLER',
    defaultFinish: 'vermilion',
    availableFinishes: ['vermilion', 'carbon', 'titanium', 'olive'],
    image: '/images/lifestyle-outdoor.jpg',
    shortSpec: '40W Output · 16-Hour Playtime · 480g Ultra-Light',
    description:
      'Pocket-sized acoustic authority. Engineered for everyday carry, backpacks, and travel desks without sacrificing ALPHA’s signature metal chassis and crisp vocal clarity.',
    dimensions: '155 × 72 × 72 mm',
    weight: '0.48 kg',
    batteryLife: '16 Hours Continuous',
    waterproofRating: 'IP67 Waterproof',
    frequencyResponse: '58 Hz — 20,000 Hz',
    powerOutput: '40W Peak',
    connectivity: 'Bluetooth 5.4, Stereo Pair Mode, USB-C',
    features: [
      'True Wireless Stereo (TWS) pairing with a second Pulse Go',
      'Built-in noise-cancelling speakerphone mic for calls',
      '15-minute rapid charge delivers 4 hours of playback',
    ],
    reviews: [
      {
        id: 'r4',
        author: 'Aarav M.',
        role: 'Product Designer',
        rating: 5,
        date: '5 days ago',
        title: 'Signal Vermilion colorway is stunning on a desk',
        comment:
          'Way heavier and more solid feeling than typical plastic travel speakers.',
      },
    ],
    compatibleAccessoryIds: ['alpha-iso-dock'],
  },
  {
    id: 'alpha-titan-800',
    sku: 'ALP-TTN-800',
    name: 'ALPHA Titan 800',
    tagline: '800W architectural party tower with beat-synced stadium light rings',
    category: 'party',
    categoryLabel: 'Party Speakers',
    formFactor: 'party',
    price: 849,
    compareAtPrice: 949,
    rating: 4.9,
    reviewCount: 96,
    badge: '800W PARTY TOWER',
    defaultFinish: 'carbon',
    availableFinishes: ['carbon', 'vermilion', 'titanium'],
    image: '/images/lifestyle-party.jpg',
    shortSpec: '800W Peak · Dual 8" Woofers · Beat-Reactive Light Rings',
    description:
      'High-SPL sound system engineered for warehouse gatherings, rooftop events, and live sets. Dual 8-inch long-throw woofers and programmable vermilion-amber LED driver rings pulse in real time with your track.',
    dimensions: '740 × 340 × 345 mm',
    weight: '16.8 kg',
    batteryLife: '15 Hours Battery / AC Club Mode',
    waterproofRating: 'IPX4 Splashproof',
    frequencyResponse: '28 Hz — 22,000 Hz',
    powerOutput: '800W Peak (118 dB SPL)',
    connectivity: 'Bluetooth 5.4, Dual XLR/TRS Mic/Guitar Inputs, DJ Aux, USB',
    features: [
      'Beat-synchronized dual driver halo lighting with 5 studio presets',
      'Dedicated low-latency 1/4" & XLR inputs for live instruments or DJ decks',
      'Concealed telescopic handle and machined castor wheels',
    ],
    reviews: [
      {
        id: 'r5',
        author: 'Devon T.',
        role: 'Event Producer & DJ',
        rating: 5,
        date: '1 week ago',
        title: 'Finally a party speaker that doesn’t look like a cheap plastic toy',
        comment:
          'The warm vermilion and amber stadium rings look classy in a dark room, and the sub-bass physically shakes the floor.',
      },
    ],
    compatibleAccessoryIds: [],
  },
  {
    id: 'alpha-arc-atmos',
    sku: 'ALP-ARC-712',
    name: 'ALPHA Arc Cinema Bar',
    tagline: '7.1.2 Dolby Atmos architectural soundbar with up-firing height array',
    category: 'soundbar',
    categoryLabel: 'Soundbars',
    formFactor: 'soundbar',
    price: 749,
    rating: 4.8,
    reviewCount: 118,
    badge: 'DOLBY ATMOS',
    defaultFinish: 'carbon',
    availableFinishes: ['carbon', 'titanium', 'brass'],
    image: '/images/lifestyle-home.jpg',
    shortSpec: '11 Drivers · 7.1.2 Spatial Atmos · eARC HDMI 2.1',
    description:
      'Transform your living room into a private screening theatre. Eleven precision-angled drivers—including two upward-firing titanium height domes—project a 3D hemisphere of cinema sound from a single brushed aluminum bar.',
    dimensions: '1120 × 68 × 105 mm',
    weight: '5.4 kg',
    batteryLife: 'AC Powered',
    waterproofRating: 'Indoor Architectural',
    frequencyResponse: '42 Hz — 24,000 Hz',
    powerOutput: '550W Total across 11 Channels',
    connectivity: 'HDMI eARC, Optical, Wi-Fi 6, AirPlay 2, Bluetooth 5.4',
    features: [
      'Dedicated center dialogue waveguide for crystal-clear film speech',
      'Wireless low-latency pairing with ALPHA Terra Sub',
      'Includes flush-mount steel wall bracket',
    ],
    reviews: [
      {
        id: 'r6',
        author: 'Priya N.',
        role: 'Film Editor',
        rating: 5,
        date: '2 weeks ago',
        title: 'Dialogue clarity and height separation are remarkable',
        comment:
          'Pairs effortlessly via eARC and the brushed titanium top plate looks gorgeous under our OLED.',
      },
    ],
    compatibleAccessoryIds: ['alpha-terra-sub'],
  },
  {
    id: 'alpha-terra-sub',
    sku: 'ALP-TRA-SUB',
    name: 'ALPHA Terra Sub',
    tagline: 'Wireless force-cancelling 10" architectural subwoofer',
    category: 'subwoofer',
    categoryLabel: 'Subwoofers',
    formFactor: 'monolith',
    price: 499,
    rating: 4.9,
    reviewCount: 74,
    defaultFinish: 'carbon',
    availableFinishes: ['carbon', 'titanium'],
    image: '/images/lifestyle-home.jpg',
    shortSpec: '450W RMS · Dual Opposing 10" Drivers · Down to 22 Hz',
    description:
      'Deep, seismic low-frequency extension with zero cabinet buzz. Dual opposing 10-inch drivers cancel mechanical vibration so you can place a glass of water on top while experiencing 22 Hz cinema sub-bass.',
    dimensions: '330 × 330 × 345 mm',
    weight: '13.2 kg',
    batteryLife: 'AC Powered',
    waterproofRating: 'Indoor Architectural',
    frequencyResponse: '22 Hz — 160 Hz (Variable Crossover)',
    powerOutput: '450W Continuous Class-D',
    connectivity: '5.8 GHz Wireless Link, RCA LFE Input',
    features: [
      'Zero-latency 5.8 GHz wireless sync with Arc Cinema Bar or Monolith 01',
      'Phase and room-gain DSP tuning via physical rear rotary dial',
      'CNC-machined isolation feet',
    ],
    reviews: [],
    compatibleAccessoryIds: ['alpha-arc-atmos'],
  },
  {
    id: 'alpha-studio-duo',
    sku: 'ALP-STD-DUO',
    name: 'ALPHA Reference Duo',
    tagline: 'Matched wireless active stereo pair for audiophile home listening',
    category: 'home',
    categoryLabel: 'Home Audio Systems',
    formFactor: 'monolith',
    price: 1149,
    compareAtPrice: 1299,
    rating: 5.0,
    reviewCount: 63,
    badge: 'STEREO SYSTEM',
    defaultFinish: 'brass',
    availableFinishes: ['brass', 'carbon', 'titanium'],
    image: '/images/campaign-hero.jpg',
    shortSpec: '640W Stereo Pair · Phono Preamp · 24-bit/192kHz',
    description:
      'Two acoustically matched ALPHA Monolith units pre-calibrated as a phase-coherent Left/Right audiophile stereo system—with built-in Moving Magnet turntable phono stage and uncompressed inter-speaker link.',
    dimensions: '2 × (290 × 185 × 140 mm)',
    weight: '9.2 kg (Pair)',
    batteryLife: 'AC Mains + 18h Cordless Mode',
    waterproofRating: 'Indoor / Covered Terrace',
    frequencyResponse: '32 Hz — 24,000 Hz',
    powerOutput: '640W Combined System Power',
    connectivity: 'Turntable Phono RCA, HDMI ARC, Optical, Wi-Fi, Bluetooth 5.4',
    features: [
      'Plug your turntable directly in—no external receiver required',
      'Wide holographic stereo soundstage',
      'Save $150 vs purchasing two individual Monolith units',
    ],
    reviews: [],
    compatibleAccessoryIds: ['alpha-iso-dock'],
  },
  {
    id: 'alpha-iso-dock',
    sku: 'ALP-ACC-DCK',
    name: 'ALPHA Magnetic Iso-Dock & Strap',
    tagline: 'CNC aluminum wireless charging plinth + ballistic carry strap',
    category: 'accessories',
    categoryLabel: 'Accessories',
    formFactor: 'portable',
    price: 79,
    rating: 4.8,
    reviewCount: 154,
    defaultFinish: 'titanium',
    availableFinishes: ['titanium', 'carbon', 'olive'],
    image: '/images/campaign-hero.jpg',
    shortSpec: 'Magnetic Pogo Charging · Sorbothane Acoustic Decoupling',
    description:
      'Drop-and-charge magnetic desktop plinth with Sorbothane vibration damping pads, paired with a quick-release ballistic nylon shoulder strap for Nomad Pro and Monolith 01.',
    dimensions: '160 × 160 × 18 mm',
    weight: '0.62 kg',
    batteryLife: '45W USB-C PD Pass-Through',
    waterproofRating: 'IPX4 Plinth / Weatherproof Strap',
    frequencyResponse: 'N/A (Acoustic Isolation Accessory)',
    powerOutput: '45W Fast Magnetic Charge',
    connectivity: 'Gold-Plated Magnetic Pogo Pins + Braided 2m USB-C Cable',
    features: [
      'Decouples speaker bass resonance from wooden desks',
      'Instant magnetic snap-on charging without plugging cables',
      'Compatible with Monolith 01, Nomad Pro, and Pulse Go',
    ],
    reviews: [],
    compatibleAccessoryIds: [],
  },
];

export interface ProductBoundsSpec {
  /** Verified GLB width × height × depth in Three.js meters */
  rawSize: [number, number, number];
  /** Normalized display scale in the Hybrid Architectural Gallery */
  plinthScale: number;
  /** Bespoke architectural display stand archetype tailored to product form */
  standArchetype:
    | 'monolith-plinth'
    | 'field-ledge'
    | 'atelier-column'
    | 'floor-stage'
    | 'cinema-bench'
    | 'seismic-block'
    | 'stereo-table'
    | 'vitrine-pedestal';
  /** Physical stand height in meters (derived from model height so visual centers align) */
  standHeight: number;
  /** Physical stand top width × depth in meters */
  standPadSize: [number, number];
  /** Vertical seating offset above stand top surface */
  yOffset: number;
  /** Subtle resting X tilt (radians) for flat accessories so top detail is legible */
  presentationTiltX?: number;
  /** Legacy pad scale tuple kept for compatibility */
  plinthPadScale: [number, number];
  /** Lateral spacing weight in the 5-product exhibition composition */
  arcWidthWeight: number;
  /** Camera aim Y in default gallery view */
  galleryTargetY: number;
  /** Optimal camera distance during 360° inspection (desktop / mobile) */
  inspectDistance: [number, number];
  /** Optimal camera target Y during 360° inspection */
  inspectTargetY: number;
}

export const PRODUCT_BOUNDS: Record<string, ProductBoundsSpec> = {
  'alpha-monolith-01': {
    rawSize: [1.67, 2.23, 0.98],
    plinthScale: 0.66,
    standArchetype: 'monolith-plinth',
    standHeight: 0.66,
    standPadSize: [1.24, 0.92],
    yOffset: 0.0,
    plinthPadScale: [1.0, 1.0],
    arcWidthWeight: 1.0,
    galleryTargetY: 1.42,
    inspectDistance: [3.85, 4.55],
    inspectTargetY: 1.4,
  },
  'alpha-nomad-pro': {
    rawSize: [1.72, 0.9, 0.79],
    plinthScale: 0.84,
    standArchetype: 'field-ledge',
    standHeight: 0.78,
    standPadSize: [1.58, 0.86],
    yOffset: 0.0,
    plinthPadScale: [1.06, 0.94],
    arcWidthWeight: 1.04,
    galleryTargetY: 1.24,
    inspectDistance: [3.15, 3.85],
    inspectTargetY: 1.15,
  },
  'alpha-pulse-mini': {
    rawSize: [1.18, 1.1, 0.62],
    plinthScale: 0.86,
    standArchetype: 'atelier-column',
    standHeight: 0.86,
    standPadSize: [1.08, 0.84],
    yOffset: 0.0,
    plinthPadScale: [0.92, 0.92],
    arcWidthWeight: 0.95,
    galleryTargetY: 1.32,
    inspectDistance: [2.95, 3.65],
    inspectTargetY: 1.32,
  },
  'alpha-titan-800': {
    rawSize: [1.43, 2.44, 1.02],
    plinthScale: 0.68,
    standArchetype: 'floor-stage',
    standHeight: 0.34,
    standPadSize: [1.28, 1.04],
    yOffset: 0.0,
    plinthPadScale: [1.02, 1.02],
    arcWidthWeight: 1.02,
    galleryTargetY: 1.28,
    inspectDistance: [3.75, 4.5],
    inspectTargetY: 1.18,
  },
  'alpha-arc-atmos': {
    rawSize: [3.25, 0.47, 0.65],
    plinthScale: 0.62,
    standArchetype: 'cinema-bench',
    standHeight: 0.78,
    standPadSize: [2.24, 0.78],
    yOffset: 0.0,
    plinthPadScale: [1.32, 0.88],
    arcWidthWeight: 1.22,
    galleryTargetY: 1.12,
    inspectDistance: [4.35, 5.05],
    inspectTargetY: 0.96,
  },
  'alpha-terra-sub': {
    rawSize: [1.5, 1.58, 1.48],
    plinthScale: 0.68,
    standArchetype: 'seismic-block',
    standHeight: 0.5,
    standPadSize: [1.28, 1.24],
    yOffset: 0.0,
    plinthPadScale: [1.04, 1.04],
    arcWidthWeight: 1.04,
    galleryTargetY: 1.2,
    inspectDistance: [3.4, 4.15],
    inspectTargetY: 1.05,
  },
  'alpha-studio-duo': {
    rawSize: [2.32, 1.45, 0.78],
    plinthScale: 0.64,
    standArchetype: 'stereo-table',
    standHeight: 0.72,
    standPadSize: [1.82, 0.88],
    yOffset: 0.0,
    plinthPadScale: [1.2, 0.96],
    arcWidthWeight: 1.14,
    galleryTargetY: 1.26,
    inspectDistance: [4.55, 5.35],
    inspectTargetY: 1.18,
  },
  'alpha-iso-dock': {
    rawSize: [1.32, 0.56, 1.32],
    plinthScale: 0.62,
    standArchetype: 'vitrine-pedestal',
    standHeight: 0.92,
    standPadSize: [0.96, 0.94],
    yOffset: 0.025,
    presentationTiltX: 0.06,
    plinthPadScale: [0.9, 0.9],
    arcWidthWeight: 0.92,
    galleryTargetY: 1.22,
    inspectDistance: [2.65, 3.35],
    inspectTargetY: 1.12,
  },
};

export function getProductBounds(productId?: string): ProductBoundsSpec {
  if (productId && PRODUCT_BOUNDS[productId]) {
    return PRODUCT_BOUNDS[productId];
  }
  return PRODUCT_BOUNDS['alpha-monolith-01'];
}

export const CHAPTERS = [
  { id: 'hero', code: '01', label: 'Flagship' },
  { id: 'engineering', code: '02', label: 'Engineering' },
  { id: 'configurator', code: '03', label: '3D Bespoke' },
  { id: 'collection', code: '04', label: 'Collection' },
  { id: 'campaign', code: '05', label: 'Campaign' },
  { id: 'support', code: '06', label: 'Support' },
] as const;
