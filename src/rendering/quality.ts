export type QualityTier = 'high' | 'medium' | 'low';

export interface QualitySettings {
  tier: QualityTier;
  dpr: number;
  shadows: boolean;
  shadowMapSize: number;
  envIntensity: number;
  slatCount: number;
  antialias: boolean;
  contactShadows: boolean;
  reflectorResolution: number;
}

export const QUALITY_PRESETS: Record<QualityTier, QualitySettings> = {
  high: {
    tier: 'high',
    dpr: 1.35,
    shadows: true,
    shadowMapSize: 1024,
    envIntensity: 1.12,
    slatCount: 28,
    antialias: true,
    contactShadows: true,
    reflectorResolution: 512,
  },
  medium: {
    tier: 'medium',
    dpr: 1.0,
    shadows: true,
    shadowMapSize: 1024,
    envIntensity: 1.06,
    slatCount: 22,
    antialias: true,
    contactShadows: true,
    reflectorResolution: 384,
  },
  low: {
    tier: 'low',
    dpr: 0.9,
    shadows: false,
    shadowMapSize: 512,
    envIntensity: 0.96,
    slatCount: 16,
    antialias: false,
    contactShadows: false,
    reflectorResolution: 256,
  },
};

interface CachedGpuProbe {
  search: string;
  webglAvailable: boolean;
  renderer: string;
}

let cachedProbe: CachedGpuProbe | null = null;

function probeGpu(): CachedGpuProbe {
  const search = typeof window !== 'undefined' ? window.location.search : '';
  if (cachedProbe && cachedProbe.search === search) {
    return cachedProbe;
  }
  if (typeof window === 'undefined') {
    return { search: '', webglAvailable: true, renderer: '' };
  }

  const params = new URLSearchParams(search);
  if (params.get('fallback') === '2d') {
    cachedProbe = { search, webglAvailable: false, renderer: 'forced-2d' };
    return cachedProbe;
  }

  try {
    const canvas = document.createElement('canvas');
    const gl =
      canvas.getContext('webgl2', { powerPreference: 'high-performance' }) ||
      canvas.getContext('webgl');
    if (!gl) {
      cachedProbe = { search, webglAvailable: false, renderer: '' };
      return cachedProbe;
    }
    const debug = gl.getExtension('WEBGL_debug_renderer_info');
    const renderer = debug
      ? String(gl.getParameter(debug.UNMASKED_RENDERER_WEBGL)).toLowerCase()
      : '';
    // Explicitly release temporary probe WebGL context so browser slots aren't exhausted
    gl.getExtension('WEBGL_lose_context')?.loseContext();
    cachedProbe = { search, webglAvailable: true, renderer };
    return cachedProbe;
  } catch {
    cachedProbe = { search, webglAvailable: false, renderer: '' };
    return cachedProbe;
  }
}

export function detectWebGLAvailable(): boolean {
  return probeGpu().webglAvailable;
}

export function detectInitialQualityTier(): QualityTier {
  if (typeof window === 'undefined') return 'medium';
  const params = new URLSearchParams(window.location.search);
  const override = params.get('quality');
  if (override === 'high' || override === 'medium' || override === 'low') {
    return override;
  }

  const { webglAvailable, renderer } = probeGpu();
  if (!webglAvailable) return 'low';

  if (
    renderer.includes('swiftshader') ||
    renderer.includes('llvmpipe') ||
    renderer.includes('basic render')
  ) {
    return 'low';
  }
  if (renderer.includes('iris') || renderer.includes('uhd') || renderer.includes('apple m1')) {
    return 'medium';
  }
  if (
    renderer.includes('rtx') ||
    renderer.includes('radeon rx') ||
    renderer.includes('apple m2') ||
    renderer.includes('apple m3') ||
    renderer.includes('apple m4')
  ) {
    return 'high';
  }

  return window.innerWidth < 768 ? 'medium' : 'high';
}

export function detectReducedMotion(): boolean {
  if (typeof window === 'undefined') return false;
  const params = new URLSearchParams(window.location.search);
  if (params.get('motion') === 'reduced') return true;
  if (params.get('motion') === 'full') return false;
  return Boolean(window.matchMedia?.('(prefers-reduced-motion: reduce)').matches);
}
