import { useEffect, useMemo } from 'react';
import * as THREE from 'three';
import { useTexture } from '@react-three/drei';

export interface RoomTextureSet {
  walnutColor: THREE.Texture;
  walnutNormal: THREE.Texture;
  walnutRoughness: THREE.CanvasTexture;
  stoneColor: THREE.Texture;
  stoneNormal: THREE.Texture;
  fabricColor: THREE.Texture;
  fabricNormal: THREE.Texture;
  oakPlankColor: THREE.CanvasTexture;
  oakPlankBump: THREE.CanvasTexture;
  oakPlankRoughness: THREE.CanvasTexture;
  travertineColor: THREE.CanvasTexture;
  pietraMarbleColor: THREE.CanvasTexture;
  charcoalMineralColor: THREE.CanvasTexture;
  warmPlasterColor: THREE.CanvasTexture;
  acousticTextileColor: THREE.CanvasTexture;
  rugWeaveColor: THREE.CanvasTexture;
  rugWeaveBump: THREE.CanvasTexture;
  daylightBackdrop: THREE.CanvasTexture;
  ambientGlassArt: THREE.CanvasTexture;
  contactShadowDisc: THREE.CanvasTexture;
  anodizedMicroNormal: THREE.DataTexture;
  anodizedRoughness: THREE.DataTexture;
  brushedAlloyNormal: THREE.DataTexture;
  brushedAlloyRoughness: THREE.DataTexture;
  driverConeNormal: THREE.DataTexture;
  driverConeRoughness: THREE.DataTexture;
}

function configureTiledMap(
  tex: THREE.Texture,
  repeatX: number,
  repeatY: number,
  isColor: boolean
): THREE.Texture {
  const clone = tex.clone();
  clone.wrapS = THREE.RepeatWrapping;
  clone.wrapT = THREE.RepeatWrapping;
  clone.repeat.set(repeatX, repeatY);
  clone.anisotropy = 8;
  clone.colorSpace = isColor ? THREE.SRGBColorSpace : THREE.NoColorSpace;
  clone.needsUpdate = true;
  return clone;
}

function hash2D(ix: number, iy: number): number {
  let h = Math.imul(ix | 0, 374761393) + Math.imul(iy | 0, 668265263);
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
}

function valueNoise2D(x: number, y: number): number {
  const ix = Math.floor(x);
  const iy = Math.floor(y);
  const fx = x - ix;
  const fy = y - iy;
  const ux = fx * fx * (3 - 2 * fx);
  const uy = fy * fy * (3 - 2 * fy);
  const a = hash2D(ix, iy);
  const b = hash2D(ix + 1, iy);
  const c = hash2D(ix, iy + 1);
  const d = hash2D(ix + 1, iy + 1);
  return a + (b - a) * ux + (c - a) * uy + (a - b - c + d) * ux * uy;
}

function fbm2D(x: number, y: number, octaves = 4): number {
  let val = 0;
  let amp = 0.5;
  let freq = 1.0;
  for (let i = 0; i < octaves; i++) {
    val += amp * valueNoise2D(x * freq, y * freq);
    freq *= 2.02;
    amp *= 0.5;
  }
  return val;
}

/**
 * 512x512 Bead-Blasted Anodized Aluminum Micro-Normal & Roughness Maps (Gate B Product Quality).
 * Produces authentic fine crystalline matte-satin metallic breakup without plastic CG gloss.
 */
function createAnodizedMaps(): {
  normal: THREE.DataTexture;
  roughness: THREE.DataTexture;
} {
  const size = 256;
  const normData = new Uint8Array(size * size * 4);
  const roughData = new Uint8Array(size * size * 4);

  let seed = 9187;
  const rand = () => {
    seed = (seed * 16807) % 2147483647;
    return (seed - 1) / 2147483646;
  };

  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) {
      const i = (y * size + x) * 4;
      const macro = valueNoise2D(x * 0.12, y * 0.12) - 0.5;
      const nx = (rand() - 0.5) * 18 + macro * 10;
      const ny = (rand() - 0.5) * 18 - macro * 10;

      normData[i] = Math.max(0, Math.min(255, Math.round(128 + nx)));
      normData[i + 1] = Math.max(0, Math.min(255, Math.round(128 + ny)));
      normData[i + 2] = 252;
      normData[i + 3] = 255;

      // Roughness variation centered around ~0.41 (105/255)
      const rv = Math.max(88, Math.min(126, Math.round(105 + macro * 22 + (rand() - 0.5) * 10)));
      roughData[i] = rv;
      roughData[i + 1] = rv;
      roughData[i + 2] = rv;
      roughData[i + 3] = 255;
    }
  }

  const normal = new THREE.DataTexture(normData, size, size, THREE.RGBAFormat);
  normal.wrapS = THREE.RepeatWrapping;
  normal.wrapT = THREE.RepeatWrapping;
  normal.repeat.set(18, 18);
  normal.needsUpdate = true;

  const roughness = new THREE.DataTexture(roughData, size, size, THREE.RGBAFormat);
  roughness.wrapS = THREE.RepeatWrapping;
  roughness.wrapT = THREE.RepeatWrapping;
  roughness.repeat.set(18, 18);
  roughness.needsUpdate = true;

  return { normal, roughness };
}

/**
 * 256x256 Fine Directional Hairline CNC-Brushed Metal Normal & Roughness Maps.
 */
function createBrushedAlloyMaps(): {
  normal: THREE.DataTexture;
  roughness: THREE.DataTexture;
} {
  const size = 256;
  const normData = new Uint8Array(size * size * 4);
  const roughData = new Uint8Array(size * size * 4);

  for (let y = 0; y < size; y++) {
    const brushLine =
      Math.sin(y * 1.8) * 11 + Math.cos(y * 4.3) * 6 + (hash2D(0, y) - 0.5) * 14;
    const lineRough = Math.round(76 + (hash2D(3, y) - 0.5) * 24);
    for (let x = 0; x < size; x++) {
      const i = (y * size + x) * 4;
      const streak = (valueNoise2D(x * 0.04, y * 0.85) - 0.5) * 10;
      normData[i] = Math.round(128 + streak * 0.25);
      normData[i + 1] = Math.max(0, Math.min(255, Math.round(128 + brushLine + streak)));
      normData[i + 2] = 251;
      normData[i + 3] = 255;

      const rv = Math.max(60, Math.min(104, Math.round(lineRough + streak * 0.6)));
      roughData[i] = rv;
      roughData[i + 1] = rv;
      roughData[i + 2] = rv;
      roughData[i + 3] = 255;
    }
  }

  const normal = new THREE.DataTexture(normData, size, size, THREE.RGBAFormat);
  normal.wrapS = THREE.RepeatWrapping;
  normal.wrapT = THREE.RepeatWrapping;
  normal.repeat.set(10, 10);
  normal.needsUpdate = true;

  const roughness = new THREE.DataTexture(roughData, size, size, THREE.RGBAFormat);
  roughness.wrapS = THREE.RepeatWrapping;
  roughness.wrapT = THREE.RepeatWrapping;
  roughness.repeat.set(10, 10);
  roughness.needsUpdate = true;

  return { normal, roughness };
}

/**
 * 256x256 Pressed Woven Carbon-Mineral Cone Normal & Roughness Maps.
 */
function createDriverConeMaps(): {
  normal: THREE.DataTexture;
  roughness: THREE.DataTexture;
} {
  const size = 256;
  const normData = new Uint8Array(size * size * 4);
  const roughData = new Uint8Array(size * size * 4);
  const half = size * 0.5;

  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) {
      const dx = (x - half) / half;
      const dy = (y - half) / half;
      const r = Math.sqrt(dx * dx + dy * dy) + 0.0001;
      const concentricRib = Math.sin(r * 52) * 13;
      const microWeave = Math.sin(x * 1.5) * Math.cos(y * 1.5) * 6;

      const i = (y * size + x) * 4;
      normData[i] = Math.max(0, Math.min(255, Math.round(128 + (dx / r) * concentricRib + microWeave)));
      normData[i + 1] = Math.max(0, Math.min(255, Math.round(128 + (dy / r) * concentricRib - microWeave)));
      normData[i + 2] = 249;
      normData[i + 3] = 255;

      const rv = Math.max(128, Math.min(176, Math.round(150 + microWeave * 2.2)));
      roughData[i] = rv;
      roughData[i + 1] = rv;
      roughData[i + 2] = rv;
      roughData[i + 3] = 255;
    }
  }

  const normal = new THREE.DataTexture(normData, size, size, THREE.RGBAFormat);
  normal.wrapS = THREE.ClampToEdgeWrapping;
  normal.wrapT = THREE.ClampToEdgeWrapping;
  normal.needsUpdate = true;

  const roughness = new THREE.DataTexture(roughData, size, size, THREE.RGBAFormat);
  roughness.wrapS = THREE.ClampToEdgeWrapping;
  roughness.wrapT = THREE.ClampToEdgeWrapping;
  roughness.needsUpdate = true;

  return { normal, roughness };
}

/**
 * Wood-pore roughness map for Smoked Walnut joinery & credenza doors.
 */
function createSmokedWalnutRoughnessMap(): THREE.CanvasTexture {
  const w = 512;
  const h = 512;
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  const ctx = c.getContext('2d')!;

  ctx.fillStyle = '#747474';
  ctx.fillRect(0, 0, w, h);

  for (let i = 0; i < 220; i++) {
    const y = (i / 220) * h;
    const pore = i % 3 === 0;
    ctx.strokeStyle = pore ? 'rgba(155,155,155,0.28)' : 'rgba(92,92,92,0.22)';
    ctx.lineWidth = pore ? 1.0 : 2.2;
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.bezierCurveTo(
      w * 0.33,
      y + Math.sin(i * 0.7) * 6,
      w * 0.66,
      y - Math.cos(i * 0.5) * 6,
      w,
      y + Math.sin(i * 0.3) * 4
    );
    ctx.stroke();
  }

  const tex = new THREE.CanvasTexture(c);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(2.2, 2.2);
  tex.colorSpace = THREE.NoColorSpace;
  return tex;
}

/**
 * Natural Dark Smoked European Oak Wide-Plank Flooring (Color + Bump + Roughness).
 */
function createDarkSmokedOakPlankTextures(): {
  color: THREE.CanvasTexture;
  bump: THREE.CanvasTexture;
  roughness: THREE.CanvasTexture;
} {
  const w = 1024;
  const h = 1024;

  const colorCanvas = document.createElement('canvas');
  colorCanvas.width = w;
  colorCanvas.height = h;
  const ctx = colorCanvas.getContext('2d')!;

  const bumpCanvas = document.createElement('canvas');
  bumpCanvas.width = w;
  bumpCanvas.height = h;
  const bctx = bumpCanvas.getContext('2d')!;

  const roughCanvas = document.createElement('canvas');
  roughCanvas.width = w;
  roughCanvas.height = h;
  const rctx = roughCanvas.getContext('2d')!;

  ctx.fillStyle = '#140f0b';
  ctx.fillRect(0, 0, w, h);
  bctx.fillStyle = '#808080';
  bctx.fillRect(0, 0, w, h);
  rctx.fillStyle = '#8c8c8c';
  rctx.fillRect(0, 0, w, h);

  const plankRows = 7;
  const plankH = h / plankRows;

  for (let r = 0; r < plankRows; r++) {
    const y = r * plankH;
    const jointX = ((r * 353 + 180) % (w - 260)) + 130;
    const segments: [number, number, number][] = [
      [0, jointX - 2, ((r * 23) % 11) - 5],
      [jointX + 2, w - jointX - 2, ((r * 41 + 5) % 11) - 5],
    ];

    for (const [sx, sw, toneShift] of segments) {
      // Rich natural dark smoked oak — warm timber depth, never grey and never orange
      const baseR = 90 + toneShift * 2;
      const baseG = 58 + Math.round(toneShift * 1.4);
      const baseB = 36 + Math.round(toneShift * 0.9);

      const grad = ctx.createLinearGradient(sx, y, sx + sw, y + plankH);
      grad.addColorStop(0, `rgb(${baseR + 3}, ${baseG + 2}, ${baseB + 1})`);
      grad.addColorStop(0.5, `rgb(${baseR}, ${baseG}, ${baseB})`);
      grad.addColorStop(1, `rgb(${baseR - 3}, ${baseG - 2}, ${baseB - 2})`);
      ctx.fillStyle = grad;
      ctx.fillRect(sx, y, sw, plankH - 2);

      const roughVal = 118 + toneShift * 3;
      rctx.fillStyle = `rgb(${roughVal}, ${roughVal}, ${roughVal})`;
      rctx.fillRect(sx, y, sw, plankH - 2);

      for (let g = 0; g < 54; g++) {
        const gy = y + 3 + ((g * 19 + r * 13) % (plankH - 6));
        const waveAmp = 1.6 + (g % 5) * 0.9;
        const isDarkPore = g % 3 !== 0;
        ctx.strokeStyle = isDarkPore
          ? `rgba(20, 14, 10, ${0.09 + (g % 4) * 0.025})`
          : `rgba(88, 68, 52, ${0.055 + (g % 3) * 0.018})`;
        ctx.lineWidth = isDarkPore ? 1.0 : 1.6;
        ctx.beginPath();
        ctx.moveTo(sx, gy);
        ctx.bezierCurveTo(
          sx + sw * 0.33,
          gy + waveAmp,
          sx + sw * 0.66,
          gy - waveAmp,
          sx + sw,
          gy + waveAmp * 0.35
        );
        ctx.stroke();

        bctx.fillStyle = isDarkPore ? 'rgba(98,98,98,0.32)' : 'rgba(150,150,150,0.24)';
        bctx.fillRect(sx, gy, sw, 1);
      }
    }

    // Subtle 1.8px micro-bevel seam between wide oak boards
    ctx.fillStyle = '#120d09';
    ctx.fillRect(0, y + plankH - 2, w, 2);
    ctx.fillRect(jointX - 1.5, y, 2.5, plankH);

    bctx.fillStyle = '#262626';
    bctx.fillRect(0, y + plankH - 2, w, 2);
    bctx.fillRect(jointX - 1.5, y, 2.5, plankH);

    rctx.fillStyle = '#d4d4d4';
    rctx.fillRect(0, y + plankH - 2, w, 2);
  }

  const configure = (c: HTMLCanvasElement, isColor: boolean) => {
    const t = new THREE.CanvasTexture(c);
    t.wrapS = THREE.RepeatWrapping;
    t.wrapT = THREE.RepeatWrapping;
    t.repeat.set(3.2, 3.2);
    t.anisotropy = 8;
    t.colorSpace = isColor ? THREE.SRGBColorSpace : THREE.NoColorSpace;
    return t;
  };

  return {
    color: configure(colorCanvas, true),
    bump: configure(bumpCanvas, false),
    roughness: configure(roughCanvas, false),
  };
}

/**
 * Hand-Loomed Tibetan Wool & Raw Silk Mélange Rug (1024x1024 Non-Repetitive Color + Fiber Bump).
 * Zero digital grid moiré — organic pile mottling, natural fiber slubs, and subtle border weave.
 */
function createHandLoomedWoolRugTextures(): {
  color: THREE.CanvasTexture;
  bump: THREE.CanvasTexture;
} {
  const size = 512;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d')!;

  const bumpCanvas = document.createElement('canvas');
  bumpCanvas.width = size;
  bumpCanvas.height = size;
  const bctx = bumpCanvas.getContext('2d')!;

  const img = ctx.createImageData(size, size);
  const bimg = bctx.createImageData(size, size);
  const d = img.data;
  const bd = bimg.data;

  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) {
      // Multi-scale organic hand-dyed wool pile clouding + irregular horizontal/vertical slub yarns
      const cloud = fbm2D(x * 0.016, y * 0.016, 3); // 0..1 soft luster variation
      const weftSlub = valueNoise2D(x * 0.08, y * 0.84);
      const warpSlub = valueNoise2D(x * 0.76, y * 0.10);
      const tuft = hash2D(x, y);

      // Subtle framed inset weave border near perimeter (non-cartoonish tonal change)
      const edgeDist = Math.min(x, y, size - 1 - x, size - 1 - y) / size;
      const inBorder = edgeDist < 0.032 ? 0.80 : edgeDist < 0.036 ? 1.07 : 1.0;

      const lum =
        (68 + (cloud - 0.5) * 20 + (weftSlub - 0.5) * 11 + (warpSlub - 0.5) * 7 + (tuft - 0.5) * 9) *
        inBorder;

      const idx = (y * size + x) * 4;
      d[idx] = Math.max(24, Math.min(135, Math.round(lum * 1.08)));     // Warm taupe R
      d[idx + 1] = Math.max(22, Math.min(125, Math.round(lum * 1.00))); // Neutral G
      d[idx + 2] = Math.max(19, Math.min(114, Math.round(lum * 0.90))); // Grounded B
      d[idx + 3] = 255;

      const bv = Math.max(85, Math.min(175, Math.round(128 + (weftSlub - 0.5) * 34 + (tuft - 0.5) * 26)));
      bd[idx] = bv;
      bd[idx + 1] = bv;
      bd[idx + 2] = bv;
      bd[idx + 3] = 255;
    }
  }

  ctx.putImageData(img, 0, 0);
  bctx.putImageData(bimg, 0, 0);

  const color = new THREE.CanvasTexture(canvas);
  color.colorSpace = THREE.SRGBColorSpace;
  color.anisotropy = 8;

  const bump = new THREE.CanvasTexture(bumpCanvas);
  bump.colorSpace = THREE.NoColorSpace;
  bump.anisotropy = 8;

  return { color, bump };
}

/**
 * Honed Warm-Dark Natural Stone / Travertine texture (for Coffee Table & Secondary Stone Surfaces).
 */
function createWarmDarkTravertineTexture(): THREE.CanvasTexture {
  const w = 512;
  const h = 512;
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d')!;

  const img = ctx.createImageData(w, h);
  const d = img.data;
  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      const strata = fbm2D(x * 0.006, y * 0.032 + Math.sin(x * 0.012) * 0.4, 4);
      const grain = hash2D(x, y);
      const v = 98 + (strata - 0.5) * 34 + (grain - 0.5) * 8;
      const i = (y * w + x) * 4;
      d[i] = Math.round(v * 1.06);
      d[i + 1] = Math.round(v * 0.99);
      d[i + 2] = Math.round(v * 0.90);
      d[i + 3] = 255;
    }
  }
  ctx.putImageData(img, 0, 0);

  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(1.5, 1.5);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 8;
  return tex;
}

/**
 * Veined Pietra Grey / Dark Honed Marble texture.
 */
function createPietraMarbleTexture(): THREE.CanvasTexture {
  const size = 512;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d')!;

  const img = ctx.createImageData(size, size);
  const d = img.data;
  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) {
      const cloud = fbm2D(x * 0.01, y * 0.01, 4);
      const v = 32 + (cloud - 0.5) * 14 + (hash2D(x, y) - 0.5) * 4;
      const i = (y * size + x) * 4;
      d[i] = Math.round(v * 1.02);
      d[i + 1] = Math.round(v * 1.00);
      d[i + 2] = Math.round(v * 0.98);
      d[i + 3] = 255;
    }
  }
  ctx.putImageData(img, 0, 0);

  // Subtle organic natural mineral veins (smooth quadratic curves, never angular segments)
  let seed = 8821;
  const rand = () => {
    seed = (seed * 16807) % 2147483647;
    return (seed - 1) / 2147483646;
  };
  for (let v = 0; v < 10; v++) {
    ctx.strokeStyle = v % 3 === 0 ? 'rgba(138, 130, 120, 0.065)' : 'rgba(92, 89, 84, 0.045)';
    ctx.lineWidth = v % 4 === 0 ? 1.1 : 0.65;
    ctx.beginPath();
    let x = rand() * size;
    let y = 0;
    ctx.moveTo(x, y);
    const steps = 22;
    for (let s = 1; s <= steps; s++) {
      const nextX = x + (rand() - 0.48) * 20;
      const nextY = (s / steps) * size;
      const midX = (x + nextX) * 0.5 + (rand() - 0.5) * 6;
      const midY = (y + nextY) * 0.5;
      ctx.quadraticCurveTo(x, midY, midX, nextY);
      x = nextX;
      y = nextY;
    }
    ctx.stroke();
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(1.4, 1.4);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 8;
  return tex;
}

/**
 * Hand-troweled Deep Charcoal Mineral / Tadelakt Architectural Plaster.
 */
function createMineralPlasterTexture(
  baseRgb: [number, number, number],
  variance: number
): THREE.CanvasTexture {
  const size = 256;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d')!;

  const img = ctx.createImageData(size, size);
  const d = img.data;
  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) {
      const m = fbm2D(x * 0.024, y * 0.024, 3) - 0.5;
      const micro = hash2D(x, y) - 0.5;
      const shift = m * variance + micro * 3.5;
      const i = (y * size + x) * 4;
      d[i] = Math.max(10, Math.min(240, Math.round(baseRgb[0] + shift)));
      d[i + 1] = Math.max(10, Math.min(240, Math.round(baseRgb[1] + shift * 0.96)));
      d[i + 2] = Math.max(10, Math.min(240, Math.round(baseRgb[2] + shift * 0.92)));
      d[i + 3] = 255;
    }
  }
  ctx.putImageData(img, 0, 0);

  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(2.0, 1.5);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

/**
 * Woven Kvadrat-grade Architectural Acoustic Textile (Warm Charcoal-Taupe Mélange).
 */
function createAcousticTextileTexture(): THREE.CanvasTexture {
  const size = 256;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d')!;
  const img = ctx.createImageData(size, size);
  const d = img.data;

  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) {
      const twill = ((x + y) % 3 === 0 ? 4 : -2) + (hash2D(x, y) - 0.5) * 8;
      const cloud = (valueNoise2D(x * 0.08, y * 0.08) - 0.5) * 8;
      const i = (y * size + x) * 4;
      d[i] = Math.round(48 + twill + cloud);
      d[i + 1] = Math.round(44 + twill + cloud);
      d[i + 2] = Math.round(40 + twill + cloud);
      d[i + 3] = 255;
    }
  }
  ctx.putImageData(img, 0, 0);

  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(6, 9);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

/**
 * Architectural Courtyard & Late-Afternoon Sky Outside West Glazing.
 */
function createArchitecturalDaylightTexture(): THREE.CanvasTexture {
  const w = 1024;
  const h = 512;
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d')!;

  const sky = ctx.createLinearGradient(0, 0, 0, h * 0.68);
  sky.addColorStop(0.0, '#6e7b82');
  sky.addColorStop(0.45, '#9aa4a8');
  sky.addColorStop(0.82, '#c8c4bb');
  sky.addColorStop(1.0, '#ddd6ca');
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, w, h);

  // Soft architectural garden evergreens & hillside
  ctx.fillStyle = '#292e2c';
  ctx.beginPath();
  ctx.moveTo(0, h * 0.65);
  ctx.bezierCurveTo(w * 0.25, h * 0.58, w * 0.62, h * 0.66, w, h * 0.59);
  ctx.lineTo(w, h);
  ctx.lineTo(0, h);
  ctx.closePath();
  ctx.fill();

  // Exterior courtyard architectural stone wall & terrace paving
  const wall = ctx.createLinearGradient(0, h * 0.72, 0, h);
  wall.addColorStop(0, '#2a2826');
  wall.addColorStop(1, '#171615');
  ctx.fillStyle = wall;
  ctx.fillRect(0, h * 0.72, w, h * 0.28);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

/**
 * Flush Integrated Architectural Screen — Subtle Dark Atmospheric Horizon Study.
 */
function createAmbientGlassArtTexture(): THREE.CanvasTexture {
  const w = 1024;
  const h = 512;
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d')!;

  const sky = ctx.createLinearGradient(0, 0, 0, h * 0.58);
  sky.addColorStop(0.0, '#141517');
  sky.addColorStop(0.60, '#242220');
  sky.addColorStop(0.90, '#443d35');
  sky.addColorStop(1.0, '#584e43');
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, w, h * 0.58);

  const sea = ctx.createLinearGradient(0, h * 0.58, 0, h);
  sea.addColorStop(0.0, '#322d28');
  sea.addColorStop(0.32, '#1b1a19');
  sea.addColorStop(1.0, '#0d0e10');
  ctx.fillStyle = sea;
  ctx.fillRect(0, h * 0.58, w, h * 0.42);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function createContactShadowTexture(): THREE.CanvasTexture {
  const size = 256;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d')!;

  const g = ctx.createRadialGradient(
    size * 0.5,
    size * 0.5,
    size * 0.04,
    size * 0.5,
    size * 0.5,
    size * 0.5
  );
  g.addColorStop(0.0, 'rgba(6, 7, 8, 0.84)');
  g.addColorStop(0.42, 'rgba(6, 7, 8, 0.48)');
  g.addColorStop(0.76, 'rgba(6, 7, 8, 0.14)');
  g.addColorStop(1.0, 'rgba(6, 7, 8, 0.0)');

  ctx.fillStyle = g;
  ctx.fillRect(0, 0, size, size);

  return new THREE.CanvasTexture(canvas);
}

type ProceduralMapsCache = Omit<
  RoomTextureSet,
  'walnutColor' | 'walnutNormal' | 'stoneColor' | 'stoneNormal' | 'fabricColor' | 'fabricNormal'
>;

let cachedProceduralMaps: ProceduralMapsCache | null = null;

function getProceduralMapsSingleton(): ProceduralMapsCache {
  if (cachedProceduralMaps) return cachedProceduralMaps;

  const oak = createDarkSmokedOakPlankTextures();
  const rug = createHandLoomedWoolRugTextures();
  const anodized = createAnodizedMaps();
  const brushed = createBrushedAlloyMaps();
  const cone = createDriverConeMaps();

  cachedProceduralMaps = {
    walnutRoughness: createSmokedWalnutRoughnessMap(),
    oakPlankColor: oak.color,
    oakPlankBump: oak.bump,
    oakPlankRoughness: oak.roughness,
    travertineColor: createWarmDarkTravertineTexture(),
    pietraMarbleColor: createPietraMarbleTexture(),
    charcoalMineralColor: createMineralPlasterTexture([42, 42, 43], 11),
    warmPlasterColor: createMineralPlasterTexture([68, 62, 56], 13),
    acousticTextileColor: createAcousticTextileTexture(),
    rugWeaveColor: rug.color,
    rugWeaveBump: rug.bump,
    daylightBackdrop: createArchitecturalDaylightTexture(),
    ambientGlassArt: createAmbientGlassArtTexture(),
    contactShadowDisc: createContactShadowTexture(),
    anodizedMicroNormal: anodized.normal,
    anodizedRoughness: anodized.roughness,
    brushedAlloyNormal: brushed.normal,
    brushedAlloyRoughness: brushed.roughness,
    driverConeNormal: cone.normal,
    driverConeRoughness: cone.roughness,
  };

  return cachedProceduralMaps;
}

export function useRoomTextures(): RoomTextureSet {
  const raw = useTexture({
    walnutColor: '/textures/walnut/color.webp',
    walnutNormal: '/textures/walnut/normal.webp',
    stoneColor: '/textures/stone/color.webp',
    stoneNormal: '/textures/stone/normal.webp',
    fabricColor: '/textures/fabric/color.webp',
    fabricTrueNormal: '/textures/fabric/normal.webp',
  });

  const tiled = useMemo(
    () => ({
      walnutColor: configureTiledMap(raw.walnutColor, 1.8, 1.8, true),
      walnutNormal: configureTiledMap(raw.walnutNormal, 1.8, 1.8, false),
      stoneColor: configureTiledMap(raw.stoneColor, 2.0, 2.0, true),
      stoneNormal: configureTiledMap(raw.stoneNormal, 2.0, 2.0, false),
      fabricColor: configureTiledMap(raw.fabricColor, 5.0, 5.0, true),
      fabricNormal: configureTiledMap(raw.fabricTrueNormal, 5.0, 5.0, false),
    }),
    [raw]
  );

  useEffect(() => {
    return () => {
      Object.values(tiled).forEach((tex) => tex.dispose());
    };
  }, [tiled]);

  return useMemo<RoomTextureSet>(
    () => ({
      ...getProceduralMapsSingleton(),
      ...tiled,
    }),
    [tiled]
  );
}
