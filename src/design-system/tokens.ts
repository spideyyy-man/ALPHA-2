/**
 * PART A & PART E — ALPHA 2.0 FUTURE DESIGN SYSTEM
 * Unified palette, typography, stage materials, lighting presets, and motion curves
 * shared across the Futuristic Listening Environment (`/`) and Circular Spatial Collections (`/collections`).
 */
export const ALPHA_FUTURE_PALETTE = {
  obsidianNavy: '#10152B',
  obsidianDeep: '#090C1A',
  obsidianElevated: '#171F3F',
  electricUltramarine: '#405CFF',
  ionCyan: '#50D9E8',
  violet: '#9875FF',
  acidLime: '#D5F36A',
  frost: '#E8ECF5',
  frostSecondary: '#B2BDD8',
  frostMuted: '#7380A6',
} as const;

export const ALPHA_DESIGN_TOKENS = {
  colors: {
    bgCanvas: ALPHA_FUTURE_PALETTE.obsidianNavy,
    bgDeep: ALPHA_FUTURE_PALETTE.obsidianDeep,
    bgSurface: '#141B36',
    bgElevated: ALPHA_FUTURE_PALETTE.obsidianElevated,
    textPrimary: ALPHA_FUTURE_PALETTE.frost,
    textSecondary: ALPHA_FUTURE_PALETTE.frostSecondary,
    textMuted: ALPHA_FUTURE_PALETTE.frostMuted,
    accentPrimary: ALPHA_FUTURE_PALETTE.electricUltramarine,
    accentCyan: ALPHA_FUTURE_PALETTE.ionCyan,
    accentViolet: ALPHA_FUTURE_PALETTE.violet,
    accentLime: ALPHA_FUTURE_PALETTE.acidLime,
    borderHairline: 'rgba(232, 236, 245, 0.12)',
    borderUltramarine: 'rgba(64, 92, 255, 0.38)',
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
    durationBaseMs: 540,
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
