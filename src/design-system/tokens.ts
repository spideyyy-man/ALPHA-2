/**
 * ALPHA 2.0 — FUTURE-FACING AUDIO DESIGN EXHIBITION SYSTEM
 * Deliberate architectural color, material, typography, and motion token hierarchy.
 *
 * Palette:
 * - Deep Space:    #111827 (Architectural depth & primary dark canvas)
 * - Frost:         #E9EDF5 (High-legibility typography, exhibition plinths & light surfaces)
 * - Electric Blue: #4263FF (Primary brand accent & flagship anodized hardware)
 * - Ion Cyan:      #26C6DA (Selected lighting & active interface states)
 * - Violet:        #9B83FF (Selective experimental accent & acoustic grazing)
 * - Acid Lime:     #C9EF69 (Selective highlight, compact ceramic & precision indicators)
 * - Soft Graphite: #30394B (Architectural panels, secondary surfaces & structural borders)
 * - Muted Silver:  #AEB8CA (Supporting copy, machined titanium hardware & dividers)
 */
export const ALPHA_FUTURE_PALETTE = {
  deepSpace: '#111827',
  deepSpaceAbyss: '#0B101B',
  deepSpaceElevated: '#1A2334',
  softGraphite: '#30394B',
  mutedSilver: '#AEB8CA',
  frost: '#E9EDF5',
  frostBright: '#F5F7FB',
  electricBlue: '#4263FF',
  electricBlueHover: '#5472FF',
  ionCyan: '#26C6DA',
  violet: '#9B83FF',
  acidLime: '#C9EF69',
} as const;

export const ALPHA_DESIGN_TOKENS = {
  colors: {
    bgDeepSpace: '#111827',
    bgElevated: '#1A2334',
    bgSoftGraphite: '#30394B',
    bgFrostSurface: '#E9EDF5',
    textPrimary: '#E9EDF5',
    textOnFrost: '#111827',
    textSecondary: '#AEB8CA',
    textMuted: '#7F8CA3',
    accentPrimary: '#4263FF',
    accentPrimaryHover: '#5472FF',
    accentCyan: '#26C6DA',
    accentViolet: '#9B83FF',
    accentLime: '#C9EF69',
    borderSubtle: 'rgba(174, 184, 202, 0.18)',
    borderStrong: 'rgba(233, 237, 245, 0.28)',
    borderCyan: 'rgba(38, 198, 218, 0.45)',
  },
  typography: {
    heroSerif: 'Instrument Serif',
    sansBrand: 'General Sans',
    monoSpec: 'IBM Plex Mono',
  },
  motion: {
    spatialEase: 'cubic-bezier(0.19, 1, 0.22, 1)',
    editorialEase: 'cubic-bezier(0.22, 1, 0.36, 1)',
    durationFastMs: 200,
    durationBaseMs: 520,
    durationSlowMs: 860,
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
