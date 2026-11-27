export type QualityTier = 'high' | 'medium' | 'low';

export interface QualityPreset {
  dpr: number;
  wedgesStep: number;
  dust: number;
  terrainSegments: number;
  reflector: boolean;
  contactShadows: boolean;
}

export const QUALITY_PRESETS: Record<QualityTier, QualityPreset> = {
  high: {
    dpr: 1.35,
    wedgesStep: 0.8,
    dust: 1600,
    terrainSegments: 104,
    reflector: true,
    contactShadows: true,
  },
  // Calibrated for Windows 11 Intel i5-1135G7 / Intel Iris Xe & ordinary laptops
  medium: {
    dpr: 1.0,
    wedgesStep: 1.0,
    dust: 700,
    terrainSegments: 64,
    reflector: false,
    contactShadows: false,
  },
  low: {
    dpr: 0.75,
    wedgesStep: 1.35,
    dust: 300,
    terrainSegments: 40,
    reflector: false,
    contactShadows: false,
  },
};

function detectGpuClass(): 'software' | 'integrated' | 'dedicated' {
  if (typeof document === 'undefined') return 'medium' as never;
  try {
    const canvas = document.createElement('canvas');
    const gl =
      (canvas.getContext('webgl2') as WebGL2RenderingContext | null) ||
      (canvas.getContext('webgl') as WebGLRenderingContext | null) ||
      (canvas.getContext('experimental-webgl') as WebGLRenderingContext | null);
    if (!gl) return 'software';
    const dbg = gl.getExtension('WEBGL_debug_renderer_info');
    if (dbg) {
      const renderer = String(
        gl.getParameter(dbg.UNMASKED_RENDERER_WEBGL) || ''
      );
      if (/SwiftShader|Software|llvmpipe|Basic Render/i.test(renderer)) {
        return 'software';
      }
      if (
        /Intel.*(Iris|UHD|HD Graphics|Graphics)|Radeon\(TM\)\s*Graphics|Vega\s*[3-9]|Mali|Adreno|PowerVR/i.test(
          renderer
        )
      ) {
        return 'integrated';
      }
      if (/NVIDIA|GeForce|RTX|GTX|Quadro|Radeon RX|Radeon Pro|Intel.*Arc/i.test(renderer)) {
        return 'dedicated';
      }
    }
  } catch {
    return 'software';
  }
  return 'integrated';
}

export function getInitialQualityTier(isMobile: boolean): QualityTier {
  const gpu = detectGpuClass();
  if (gpu === 'software') {
    return 'low';
  }
  if (isMobile || gpu === 'integrated') {
    return 'medium';
  }
  if (typeof navigator !== 'undefined') {
    const cores = navigator.hardwareConcurrency ?? 8;
    if (cores <= 4) {
      return 'medium';
    }
  }
  return 'high';
}

export function stepQualityDown(current: QualityTier): QualityTier {
  if (current === 'high') return 'medium';
  if (current === 'medium') return 'low';
  return 'low';
}

export function stepQualityUp(
  current: QualityTier,
  maxTier: QualityTier
): QualityTier {
  if (current === maxTier) return current;
  if (current === 'low' && maxTier !== 'low') return 'medium';
  if (current === 'medium' && maxTier === 'high') return 'high';
  return current;
}
