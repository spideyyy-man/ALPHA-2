export type MaterialFinish =
  | 'carbon'
  | 'vermilion'
  | 'titanium'
  | 'olive'
  | 'brass';

export type AcousticGrilleMaterial = 'anodized' | 'ballistic' | 'ribbed';

export type SpeakerFormFactor =
  | 'monolith'
  | 'portable'
  | 'party'
  | 'soundbar';

export type ProductCategory =
  | 'all'
  | 'portable'
  | 'wireless'
  | 'party'
  | 'outdoor'
  | 'home'
  | 'soundbar'
  | 'subwoofer'
  | 'accessories';

export type SortOption =
  | 'featured'
  | 'price-asc'
  | 'price-desc'
  | 'rating';

export type HardwareSubsystem =
  | 'all'
  | 'enclosure'
  | 'waveguide'
  | 'driver'
  | 'radiator'
  | 'core';

export interface FinishConfig {
  id: MaterialFinish;
  name: string;
  code: string;
  subtitle: string;
  primaryColor: string;
  chassisColor: string;
  ringColor: string;
  coreColor: string;
  coilColor: string;
  roughness: number;
  metalness: number;
}

export interface GrilleMaterialConfig {
  id: AcousticGrilleMaterial;
  name: string;
  subtitle: string;
  priceDelta: number;
  roughnessOffset: number;
  metalnessOffset: number;
}

export interface ProductReview {
  id: string;
  author: string;
  role: string;
  rating: number;
  date: string;
  title: string;
  comment: string;
}

export interface ProductItem {
  id: string;
  sku: string;
  name: string;
  tagline: string;
  category: Exclude<ProductCategory, 'all'>;
  categoryLabel: string;
  formFactor: SpeakerFormFactor;
  price: number;
  compareAtPrice?: number;
  rating: number;
  reviewCount: number;
  badge?: string;
  defaultFinish: MaterialFinish;
  availableFinishes: MaterialFinish[];
  image: string;
  shortSpec: string;
  description: string;
  dimensions: string;
  weight: string;
  batteryLife: string;
  waterproofRating: string;
  frequencyResponse: string;
  powerOutput: string;
  connectivity: string;
  features: string[];
  reviews: ProductReview[];
  compatibleAccessoryIds: string[];
}

export interface CartItem {
  cartItemId: string;
  productId: string;
  name: string;
  price: number;
  quantity: number;
  finish: MaterialFinish;
  grilleMaterial: AcousticGrilleMaterial;
  categoryLabel: string;
  formFactor: SpeakerFormFactor;
}

export interface StoryState {
  scrollProgress: number;
  explosionProgress: number;
  wavefieldIntensity: number;
  particleIntensity: number;
  cameraPos: [number, number, number];
  cameraTarget: [number, number, number];
  modelRotationY: number;
  modelOffsetX: number;
  modelScale: number;
  activeAct: number;
}
