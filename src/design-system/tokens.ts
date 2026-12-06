/**
 * ALPHA 2.0 — ARCHITECTURAL SANCTUARY & SCULPTURAL AUDIO DESIGN SYSTEM
 * Inspired by Norm Architects, Bang & Olufsen Contrast Collection, and Devialet Listening Sanctuaries:
 * Warm Honed Limestone, Oiled Smoked Walnut, Oatmeal Kvadrat Bouclé, Smoked Graphite, and Brushed Champagne-Titanium.
 */
export const ALPHA_FUTURE_PALETTE = {
  obsidianNavy: '#141312',
  obsidianDeep: '#0D0C0B',
  obsidianElevated: '#1E1C1A',
  electricUltramarine: '#EAE3D5',
  ionCyan: '#C8B294',
  violet: '#8C7A68',
  acidLime: '#D4B483',
  frost: '#F4EFE6',
  frostSecondary: '#C7BFB3',
  frostMuted: '#8F877C',
} as const;

export const ALPHA_DESIGN_TOKENS = {
  colors: {
    bgCanvas: '#141312',
    bgDeep: '#0D0C0B',
    bgSurface: '#1C1A18',
    bgElevated: '#25221F',
    textPrimary: '#F4EFE6',
    textSecondary: '#C7BFB3',
    textMuted: '#8F877C',
    accentPrimary: '#EAE3D5',
    accentChampagne: '#C8B294',
    accentBronze: '#8C7A68',
    accentHighlight: '#D4B483',
    borderHairline: 'rgba(244, 239, 230, 0.11)',
    borderChampagne: 'rgba(200, 178, 148, 0.36)',
  },
  typography: {
    displayFont: 'Instrument Serif',
    sansFont: 'General Sans',
    monoFont: 'IBM Plex Mono',
  },
  motion: {
    spatialEase: 'cubic-bezier(0.19, 1, 0.22, 1)',
    editorialEase: 'cubic-bezier(0.22, 1, 0.36, 1)',
    durationFastMs: 220,
    durationBaseMs: 560,
    durationSlowMs: 920,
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
