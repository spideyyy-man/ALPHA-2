/**
 * ALPHA 2.0 — ACHROMATIC ARCHITECTURAL MONOLITH SYSTEM (88 / 10 / 2)
 *
 * Surface Hierarchy (88%):
 * - Void Ground:      #08090C (True obsidian-carbon canvas — zero SaaS blue tint)
 * - Elevated Surface: #0E1015 (Curatorial drawers, sheets & secondary bands)
 * - Subtle Surface:   #151821 (Hover states, specification rows, recessed wells)
 * - Gallery Alabaster:#F1EFEA (Warm architectural limestone tonal inversion band)
 * - Gallery Charcoal: #121316 (Primary ink on alabaster limestone band)
 *
 * Typographic Ink (10%):
 * - Ink Primary:      #F3F4F6 (Bone-white high-legibility headlines & titles)
 * - Ink Secondary:    rgba(243, 244, 246, 0.64) (Body editorial prose)
 * - Ink Muted:        rgba(243, 244, 246, 0.42) (Spec indices & metadata)
 *
 * Signal Accents (<= 2%):
 * - Electric Blue:    #4263FF (Primary hardware & reserved active indicator)
 * - Ion Cyan:         #26C6DA (Focus rings, precision active telemetry line)
 * - Violet:           #9B83FF (Selected anodized finish / harmonic cue)
 * - Acid Lime:        #C9EF69 (Acoustic confirmation / telemetry tick)
 */
export const ALPHA_FUTURE_PALETTE = {
  // Primary Obsidian-Carbon & Alabaster Gallery Tokens
  surfaceVoid: '#08090C',
  surfaceElevated: '#0E1015',
  surfaceSubtle: '#151821',
  surfaceGallery: '#F1EFEA',
  inkPrimary: '#F3F4F6',
  inkOnGallery: '#121316',
  inkSecondary: 'rgba(243, 244, 246, 0.64)',
  inkMuted: 'rgba(243, 244, 246, 0.42)',
  hairlineSubtle: 'rgba(243, 244, 246, 0.11)',
  hairlineStrong: 'rgba(243, 244, 246, 0.24)',

  // Backward-compatible semantic aliases (mapped cleanly to the 88/10/2 hierarchy)
  deepSpace: '#08090C',
  deepSpaceAbyss: '#050608',
  deepSpaceElevated: '#0E1015',
  softGraphite: '#1F232E',
  mutedSilver: '#A3AAB8',
  frost: '#F3F4F6',
  frostBright: '#FFFFFF',
  electricBlue: '#4263FF',
  electricBlueHover: '#5472FF',
  ionCyan: '#26C6DA',
  violet: '#9B83FF',
  acidLime: '#C9EF69',
} as const;

export const ALPHA_DESIGN_TOKENS = {
  colors: {
    bgVoid: '#08090C',
    bgDeepSpace: '#08090C',
    bgElevated: '#0E1015',
    bgSubtle: '#151821',
    bgSoftGraphite: '#1F232E',
    bgFrostSurface: '#F1EFEA',
    bgGalleryAlabaster: '#F1EFEA',
    textPrimary: '#F3F4F6',
    textOnFrost: '#121316',
    textSecondary: 'rgba(243, 244, 246, 0.64)',
    textMuted: 'rgba(243, 244, 246, 0.42)',
    accentPrimary: '#4263FF',
    accentPrimaryHover: '#5472FF',
    accentCyan: '#26C6DA',
    accentViolet: '#9B83FF',
    accentLime: '#C9EF69',
    borderSubtle: 'rgba(243, 244, 246, 0.11)',
    borderStrong: 'rgba(243, 244, 246, 0.24)',
    borderCyan: 'rgba(38, 198, 218, 0.48)',
  },
  typography: {
    heroSerif: 'Instrument Serif',
    sansBrand: 'General Sans',
    monoSpec: 'IBM Plex Mono',
  },
  motion: {
    spatialEase: 'cubic-bezier(0.16, 1, 0.3, 1)',
    editorialEase: 'cubic-bezier(0.22, 1, 0.36, 1)',
    curtainEase: 'cubic-bezier(0.76, 0, 0.24, 1)',
    durationFastMs: 220,
    durationBaseMs: 560,
    durationSlowMs: 880,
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
