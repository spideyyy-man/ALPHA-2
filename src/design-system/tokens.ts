/**
 * Section 3 — Shared ALPHA 2.0 Design System Tokens & Architectural Primitives.
 * Shared across the Listening Room Homepage (`/`), Collections & Product Discovery (`/collections`),
 * and Individual Product Destinations (`/products/:id`).
 */
export const ALPHA_DESIGN_TOKENS = {
  colors: {
    bgCanvas: '#0D0F11',
    bgSurface: '#131518',
    bgElevated: '#191C20',
    bgEditorialWarm: '#161514',
    textPrimary: '#F7F3EB',
    textSecondary: '#DDD5C8',
    textMuted: '#9E968B',
    accentStone: '#C7BCA9',
    borderHairline: 'rgba(247, 243, 235, 0.10)',
    borderStrong: 'rgba(199, 188, 169, 0.24)',
  },
  typography: {
    displayFont: 'Instrument Serif',
    sansFont: 'General Sans',
    monoFont: 'IBM Plex Mono',
  },
  motion: {
    editorialEase: 'cubic-bezier(0.22, 1, 0.36, 1)',
    durationFastMs: 240,
    durationBaseMs: 520,
    durationSlowMs: 840,
  },
  breakpoints: {
    sm: 640,
    md: 768,
    lg: 1024,
    xl: 1280,
    xxl: 1520,
  },
} as const;

export function formatUsd(price: number): string {
  return `$${price.toLocaleString('en-US')}`;
}
