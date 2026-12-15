import { CATALOG_PRODUCTS, FINISH_SWATCHES, FinishId } from './products';

/**
 * ALPHA 2.0 — Verified Site-Wide Information Architecture & Search Index.
 *
 * Every product metric, frequency range, finish note, and compatibility link is derived
 * strictly from `src/catalog/products.ts`. No fabricated specs, patents, reviews, awards,
 * company history dates, or unverified promises exist here.
 */

export type ProductFamilyId =
  | 'all'
  | 'audio-systems'
  | 'home-audio'
  | 'portable-audio'
  | 'accessories';

export interface ProductFamilyDef {
  id: ProductFamilyId;
  label: string;
  shortLabel: string;
  description: string;
  orbitCategory: 'all' | 'home' | 'cinema' | 'portable';
  productIds: string[];
}

export const PRODUCT_FAMILIES: ProductFamilyDef[] = [
  {
    id: 'all',
    label: 'All Products',
    shortLabel: 'All',
    description: 'Complete verified eight-instrument ALPHA catalogue.',
    orbitCategory: 'all',
    productIds: CATALOG_PRODUCTS.map((p) => p.id),
  },
  {
    id: 'audio-systems',
    label: 'Audio Systems',
    shortLabel: 'Systems',
    description: 'Cinema bars, dedicated subwoofers, and high-output column architectures.',
    orbitCategory: 'cinema',
    productIds: ['alpha-arc-atmos', 'alpha-terra-sub', 'alpha-titan-800'],
  },
  {
    id: 'home-audio',
    label: 'Home Audio',
    shortLabel: 'Home',
    description: 'Room-calibrating wireless reference speakers and matched stereo pairs.',
    orbitCategory: 'home',
    productIds: ['alpha-monolith-01', 'alpha-studio-duo'],
  },
  {
    id: 'portable-audio',
    label: 'Portable Audio',
    shortLabel: 'Portable',
    description: 'Sealed acoustic enclosures built for cordless mobility and outdoor resistance.',
    orbitCategory: 'portable',
    productIds: ['alpha-nomad-pro', 'alpha-pulse-mini'],
  },
  {
    id: 'accessories',
    label: 'Accessories',
    shortLabel: 'Accessories',
    description: 'Precision-machined power docking and architectural carry hardware.',
    orbitCategory: 'portable',
    productIds: ['alpha-iso-dock'],
  },
];

export function getProductFamily(productId: string): ProductFamilyDef {
  return (
    PRODUCT_FAMILIES.find((f) => f.id !== 'all' && f.productIds.includes(productId)) ??
    PRODUCT_FAMILIES[0]
  );
}

export interface EngineeringTopic {
  id: string;
  slug: 'acoustics' | 'materials' | 'philosophy' | 'technology';
  index: string;
  title: string;
  summary: string;
  relatedProductIds: string[];
}

export const ENGINEERING_TOPICS: EngineeringTopic[] = [
  {
    id: 'eng-acoustics',
    slug: 'acoustics',
    index: '01',
    title: 'Acoustic Design',
    summary:
      'Verified frequency-envelope architecture spanning 22 Hz force-canceling sub-bass through 24 kHz bi-amplified reference clarity.',
    relatedProductIds: ['alpha-terra-sub', 'alpha-monolith-01', 'alpha-studio-duo', 'alpha-arc-atmos'],
  },
  {
    id: 'eng-materials',
    slug: 'materials',
    index: '02',
    title: 'Materials & Finishes',
    summary:
      'Satin anodized aluminum, ceramic matte composites, acoustic weave fascias, and dark polymers engineered for rigidity and tactile restraint.',
    relatedProductIds: ['alpha-monolith-01', 'alpha-arc-atmos', 'alpha-iso-dock', 'alpha-nomad-pro'],
  },
  {
    id: 'eng-philosophy',
    slug: 'philosophy',
    index: '03',
    title: 'Engineering Philosophy',
    summary:
      'Form derived from acoustic function: solid enclosures, tactile rotary controls, and clean wireless or studio-grade interfaces.',
    relatedProductIds: ['alpha-studio-duo', 'alpha-monolith-01', 'alpha-titan-800'],
  },
  {
    id: 'eng-technology',
    slug: 'technology',
    index: '04',
    title: 'Spatial & Power Technology',
    summary:
      'Automatic room-boundary calibration, zero-latency 5.8 GHz subwoofer links, HDMI eARC cinema integration, and cordless battery systems.',
    relatedProductIds: ['alpha-arc-atmos', 'alpha-terra-sub', 'alpha-nomad-pro', 'alpha-pulse-mini'],
  },
];

export interface EditorialChapter {
  id: string;
  slug: 'philosophy' | 'culture' | 'sound-space' | 'story';
  index: string;
  title: string;
  subtitle: string;
  summary: string;
  featuredProductId: string;
}

export const OUR_WORLD_CHAPTERS: EditorialChapter[] = [
  {
    id: 'world-philosophy',
    slug: 'philosophy',
    index: '01',
    title: 'Brand Philosophy',
    subtitle: 'HEAR THE UNSEEN.',
    summary:
      'Sound shapes how a room feels before a single object is noticed. ALPHA builds physical audio instruments meant to live permanently inside considered architecture.',
    featuredProductId: 'alpha-monolith-01',
  },
  {
    id: 'world-culture',
    slug: 'culture',
    index: '02',
    title: 'Design Culture',
    subtitle: 'Industrial restraint over decoration.',
    summary:
      'Every chamfer, rotary dial, acoustic weave, and finish swatch serves tactile clarity—never visual noise or fleeting ornament.',
    featuredProductId: 'alpha-studio-duo',
  },
  {
    id: 'world-sound-space',
    slug: 'sound-space',
    index: '03',
    title: 'Sound & Space',
    subtitle: 'Instruments tuned to rooms, desks, and open air.',
    summary:
      'From a cinema wall paired with force-canceling bass to a weather-sealed portable speaker carried outdoors, each ALPHA form adapts to the space around it.',
    featuredProductId: 'alpha-arc-atmos',
  },
  {
    id: 'world-story',
    slug: 'story',
    index: '04',
    title: 'ALPHA Story & Archive',
    subtitle: 'One coherent family of eight engineered objects.',
    summary:
      'A unified product language across home reference audio, cinema systems, portable instruments, and precision power accessories. Extended corporate archive essays await publication.',
    featuredProductId: 'alpha-terra-sub',
  },
];

export interface SupportFaqItem {
  id: string;
  category: 'Products' | 'Connectivity' | 'Compatibility' | 'Orders & Warranty';
  question: string;
  answer: string;
  relatedProductIds?: string[];
}

export const SUPPORT_FAQS: SupportFaqItem[] = [
  {
    id: 'faq-compat-sub',
    category: 'Compatibility',
    question: 'Which ALPHA speakers pair wirelessly with ALPHA Terra Sub?',
    answer:
      'Based on verified catalogue compatibility, ALPHA Terra Sub pairs directly with ALPHA Arc Cinema Bar and ALPHA Monolith 01 via its dedicated 5.8 GHz wireless subwoofer link or RCA LFE input.',
    relatedProductIds: ['alpha-terra-sub', 'alpha-arc-atmos', 'alpha-monolith-01'],
  },
  {
    id: 'faq-compat-dock',
    category: 'Compatibility',
    question: 'Which products work with the ALPHA Magnetic Iso-Dock & Strap?',
    answer:
      'The Magnetic Iso-Dock & Strap ($79) is verified for use with ALPHA Monolith 01, ALPHA Nomad Pro, and ALPHA Pulse Go, delivering 45W USB-C PD magnetic fast charging and Sorbothane vibration isolation.',
    relatedProductIds: ['alpha-iso-dock', 'alpha-monolith-01', 'alpha-nomad-pro', 'alpha-pulse-mini'],
  },
  {
    id: 'faq-ip-ratings',
    category: 'Products',
    question: 'Which ALPHA instruments are water- or dust-resistant?',
    answer:
      'Verified environmental ratings vary by model: ALPHA Nomad Pro and ALPHA Pulse Go are IP67 waterproof & dustproof; ALPHA Monolith 01 and ALPHA Titan 800 are IPX4 splash resistant; ALPHA Arc Cinema Bar, Terra Sub, Reference Duo, and Magnetic Iso-Dock & Strap are rated for indoor / covered architectural use.',
    relatedProductIds: ['alpha-nomad-pro', 'alpha-pulse-mini', 'alpha-monolith-01', 'alpha-titan-800'],
  },
  {
    id: 'faq-studio-inputs',
    category: 'Connectivity',
    question: 'Which ALPHA instruments offer Phono, HDMI eARC, or XLR/TRS inputs?',
    answer:
      'ALPHA Reference Duo offers Turntable Phono RCA, HDMI ARC, Optical, Wi-Fi, and Bluetooth 5.4 with an uncompressed 24-bit/192 kHz stereo link. ALPHA Arc Cinema Bar offers HDMI eARC, Optical, Wi-Fi 6, AirPlay 2, and Bluetooth 5.4. ALPHA Titan 800 includes Dual XLR/TRS Mic/Instrument inputs.',
    relatedProductIds: ['alpha-studio-duo', 'alpha-arc-atmos', 'alpha-titan-800'],
  },
  {
    id: 'faq-finishes',
    category: 'Products',
    question: 'Can I preview every supported finish in 3D before adding to Cart?',
    answer:
      'Yes. Open ALPHA Studio (/studio) or any individual product page (/products/:id) to inspect supported finishes live on the 3D hardware model. Only verified finishes available for that specific model are selectable.',
  },
  {
    id: 'faq-checkout-status',
    category: 'Orders & Warranty',
    question: 'Can I complete a live payment in this build?',
    answer:
      'Not yet. This digital flagship build includes the complete Cart, Checkout validation, and Service Gateway boundaries, while live payment processing and regional order fulfillment await backend credential configuration. No payment card details are collected or stored.',
  },
  {
    id: 'faq-warranty',
    category: 'Orders & Warranty',
    question: 'Where are regional warranty and return terms published?',
    answer:
      'Official regional warranty durations, return windows, and authorized service center details will be published once regional storefront fulfillment is connected. We do not display unverified warranty promises prior to official publication.',
  },
];

export type SearchResultKind = 'product' | 'family' | 'engineering' | 'world' | 'support' | 'page';

export interface SearchIndexItem {
  id: string;
  kind: SearchResultKind;
  title: string;
  subtitle: string;
  meta?: string;
  keywords: string;
  image?: string;
  routeTarget:
    | { type: 'product'; productId: string }
    | { type: 'collections'; category?: string }
    | { type: 'discover'; category?: string }
    | { type: 'studio'; productId?: string }
    | { type: 'engineering'; section?: string }
    | { type: 'our-world'; section?: string }
    | { type: 'support'; section?: string; productId?: string }
    | { type: 'cart' }
    | { type: 'checkout' }
    | { type: 'orders' };
}

export function buildSiteSearchIndex(): SearchIndexItem[] {
  const items: SearchIndexItem[] = [];

  for (const p of CATALOG_PRODUCTS) {
    const finishNames = p.availableFinishes
      .map((f) => FINISH_SWATCHES[f]?.name ?? f)
      .join(' ');
    items.push({
      id: `prod-${p.id}`,
      kind: 'product',
      title: p.name,
      subtitle: p.shortDiscoveryLine,
      meta: `$${p.price.toLocaleString('en-US')}`,
      image: p.studioPortraits.primary,
      keywords: [
        p.name,
        p.shortTitle,
        p.sku,
        p.categoryLabel,
        p.positioningStatement,
        p.connectivity,
        p.powerOutput,
        p.frequencyResponse,
        p.environmentalRating,
        finishNames,
      ]
        .join(' ')
        .toLowerCase(),
      routeTarget: { type: 'product', productId: p.id },
    });
  }

  for (const fam of PRODUCT_FAMILIES) {
    if (fam.id === 'all') continue;
    items.push({
      id: `fam-${fam.id}`,
      kind: 'family',
      title: fam.label,
      subtitle: fam.description,
      meta: `${fam.productIds.length} products`,
      keywords: `${fam.label} ${fam.description} collection catalogue filter`.toLowerCase(),
      routeTarget: { type: 'discover', category: fam.id },
    });
  }

  items.push(
    {
      id: 'page-collections',
      kind: 'page',
      title: 'Circular Spatial Gallery',
      subtitle: 'Interactive 3D circular exhibition of all eight ALPHA products',
      meta: '/collections',
      keywords: 'collections 3d orbit circular spatial gallery rotunda'.toLowerCase(),
      routeTarget: { type: 'collections' },
    },
    {
      id: 'page-discover',
      kind: 'page',
      title: 'Product Discovery & Compare',
      subtitle: 'Filter, sort, search, and compare all eight verified ALPHA products',
      meta: '/discover',
      keywords: 'discover catalogue filter sort compare products'.toLowerCase(),
      routeTarget: { type: 'discover' },
    },
    {
      id: 'page-studio',
      kind: 'page',
      title: 'ALPHA Studio — 3D Configurator',
      subtitle: 'Configure supported finishes and verified companion pairings in live 3D',
      meta: '/studio',
      keywords: 'studio customize configurator finishes anodized ceramic color'.toLowerCase(),
      routeTarget: { type: 'studio' },
    }
  );

  for (const topic of ENGINEERING_TOPICS) {
    items.push({
      id: topic.id,
      kind: 'engineering',
      title: topic.title,
      subtitle: topic.summary,
      meta: `Engineering · ${topic.index}`,
      keywords: `engineering ${topic.title} ${topic.summary} acoustic materials hz`.toLowerCase(),
      routeTarget: { type: 'engineering', section: topic.slug },
    });
  }

  for (const ch of OUR_WORLD_CHAPTERS) {
    items.push({
      id: ch.id,
      kind: 'world',
      title: ch.title,
      subtitle: ch.summary,
      meta: `Our World · ${ch.index}`,
      keywords: `our world editorial ${ch.title} ${ch.subtitle} ${ch.summary}`.toLowerCase(),
      routeTarget: { type: 'our-world', section: ch.slug },
    });
  }

  for (const faq of SUPPORT_FAQS) {
    items.push({
      id: faq.id,
      kind: 'support',
      title: faq.question,
      subtitle: faq.answer,
      meta: `Support · ${faq.category}`,
      keywords: `support faq help ${faq.category} ${faq.question} ${faq.answer}`.toLowerCase(),
      routeTarget: { type: 'support', section: 'faq' },
    });
  }

  return items;
}

/**
 * Parses verified lower & upper Hz numbers from verified `frequencyResponse` strings
 * (e.g. "36 Hz — 24,000 Hz" -> [36, 24000]) for accurate logarithmic acoustic spectrum plotting.
 */
export function parseVerifiedFrequencyHz(raw: string): [number, number] | null {
  const matches = raw.match(/[\d,]+(?:\.\d+)?/g);
  if (!matches || matches.length < 2) return null;
  const low = Number(matches[0].replace(/,/g, ''));
  let high = Number(matches[1].replace(/,/g, ''));
  if (raw.toLowerCase().includes('khz') && high < 100) {
    high *= 1000;
  }
  if (!Number.isFinite(low) || !Number.isFinite(high) || low <= 0 || high <= low) return null;
  return [low, high];
}

export function getProductsByFinish(finishId: FinishId) {
  return CATALOG_PRODUCTS.filter((p) => p.availableFinishes.includes(finishId));
}
