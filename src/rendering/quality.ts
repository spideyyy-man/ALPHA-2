export type QualityTier = 'high' | 'medium' | 'low';

export interface QualitySettings {
  tier: QualityTier;
  dpr: number;
  shadows: boolean;
  shadowMapSize: number;
  envIntensity: number;
  slatCount: number;
  antialias: boolean;
}

export const QUALITY_PRESETS: Record<QualityTier, QualitySettings> = {
  high: {
    tier: 'high',
    dpr: 1.25,
    shadows: true,
    shadowMapSize: 1024,
    envIntensity: 0.42,
    slatCount: 28,
    antialias: true,
  },
  medium: {
    tier: 'medium',
    dpr: 1.0,
    shadows: false,
    shadowMapSize: 512,
    envIntensity: 0.38,
    slatCount: 22,
    antialias: true,
  },
  low: {
    tier: 'low',
    dpr: 0.9,
    shadows: false,
    shadowMapSize: 512,
    envIntensity: 0.34,
    slatCount: 16,
    antialias: false,
  },
};

export function detectWebGLAvailable(): boolean {
  if (typeof window === 'undefined') return true;
  const params = new URLSearchParams(window.location.search);
  if (params.get('fallback') === '2d') return false;
  try {
    const canvas = document.createElement('canvas');
    const gl =
      canvas.getContext('webgl2', { powerPreference: 'high-performance' }) ||
      canvas.getContext('webgl');
    return Boolean(gl);
  } catch {
    return false;
  }
}

export function detectInitialQualityTier(): QualityTier {
  if (typeof window === 'undefined') return 'medium';
  const params = new URLSearchParams(window.location.search);
  const override = params.get('quality');
  if (override === 'high' || override === 'medium' || override === 'low') {
    return override;
  }

  try {
    const canvas = document.createElement('canvas');
    const gl = canvas.getContext('webgl2') || canvas.getContext('webgl');
    if (!gl) return 'low';
    const debug = gl.getExtension('WEBGL_debug_renderer_info');
    const renderer = debug
      ? String(gl.getParameter(debug.UNMASKED_RENDERER_WEBGL)).toLowerCase()
      : '';

    if (renderer.includes('swiftshader') || renderer.includes('llvmpipe') || renderer.includes('basic render')) {
      return 'low';
    }
    if (renderer.includes('iris') || renderer.includes('uhd') || renderer.includes('apple m1')) {
      // Calibrated medium tier keeps DPR=1.0 and 512 shadow map for locked 60fps on Intel Iris Xe
      return 'medium';
    }
    if (renderer.includes('rtx') || renderer.includes('radeon rx') || renderer.includes('apple m2') || renderer.includes('apple m3') || renderer.includes('apple m4')) {
      return 'high';
    }
  } catch {
    // Fallback to medium
  }

  return window.innerWidth < 768 ? 'medium' : 'high';
}

export function detectReducedMotion(): boolean {
  if (typeof window === 'undefined') return false;
  const params = new URLSearchParams(window.location.search);
  if (params.get('motion') === 'reduced') return true;
  return window.matchMedia?.('(prefers-reduced-motion: reduce)').matches ?? false;
}
