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
  tolexNormal: THREE.CanvasTexture;
  fretGrilleColor: THREE.CanvasTexture;
  fretGrilleNormal: THREE.CanvasTexture;
  perfGrilleColor: THREE.CanvasTexture;
  perfGrilleNormal: THREE.CanvasTexture;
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
      const nx = (rand() - 0.5) * 14 + macro * 8;
      const ny = (rand() - 0.5) * 14 - macro * 8;

      normData[i] = Math.max(0, Math.min(255, Math.round(128 + nx)));
      normData[i + 1] = Math.max(0, Math.min(255, Math.round(128 + ny)));
      normData[i + 2] = 253;
      normData[i + 3] = 255;

      const rv = Math.max(82, Math.min(122, Math.round(100 + macro * 18 + (rand() - 0.5) * 8)));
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

function createBrushedAlloyMaps(): {
  normal: THREE.DataTexture;
  roughness: THREE.DataTexture;
} {
  const size = 256;
  const normData = new Uint8Array(size * size * 4);
  const roughData = new Uint8Array(size * size * 4);

  for (let y = 0; y < size; y++) {
    const brushLine =
      Math.sin(y * 1.8) * 10 + Math.cos(y * 4.3) * 5 + (hash2D(0, y) - 0.5) * 12;
    const lineRough = Math.round(72 + (hash2D(3, y) - 0.5) * 20);
    for (let x = 0; x < size; x++) {
      const i = (y * size + x) * 4;
      const streak = (valueNoise2D(x * 0.04, y * 0.85) - 0.5) * 8;
      normData[i] = Math.round(128 + streak * 0.22);
      normData[i + 1] = Math.max(0, Math.min(255, Math.round(128 + brushLine + streak)));
      normData[i + 2] = 252;
      normData[i + 3] = 255;

      const rv = Math.max(56, Math.min(98, Math.round(lineRough + streak * 0.5)));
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
      const microWeave = Math.sin(x * 1.5) * Math.cos(y * 1.5) * 5;

      const i = (y * size + x) * 4;
      normData[i] = Math.max(0, Math.min(255, Math.round(128 + (dx / r) * concentricRib + microWeave)));
      normData[i + 1] = Math.max(0, Math.min(255, Math.round(128 + (dy / r) * concentricRib - microWeave)));
      normData[i + 2] = 250;
      normData[i + 3] = 255;

      const rv = Math.max(120, Math.min(168, Math.round(142 + microWeave * 2.0)));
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

function createLinearArchitecturalRoughnessMap(): THREE.CanvasTexture {
  const w = 512;
  const h = 512;
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  const ctx = c.getContext('2d')!;

  ctx.fillStyle = '#6E6E6E';
  ctx.fillRect(0, 0, w, h);

  for (let i = 0; i < 180; i++) {
    const y = (i / 180) * h;
    ctx.strokeStyle = i % 2 === 0 ? 'rgba(132,132,132,0.16)' : 'rgba(90,90,90,0.14)';
    ctx.lineWidth = 1.2;
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.lineTo(w, y);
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
 * Precision Honed Soft-Graphite Architectural Floor Slabs (#262F42 .. #30394B).
 * Clean futuristic gallery stone flooring with subtle expansion reveals — zero brown wood tones.
 */
function createArchitecturalSlateFloorTextures(): {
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

  ctx.fillStyle = '#141B29';
  ctx.fillRect(0, 0, w, h);
  bctx.fillStyle = '#808080';
  bctx.fillRect(0, 0, w, h);
  rctx.fillStyle = '#888888';
  rctx.fillRect(0, 0, w, h);

  const slabRows = 4;
  const slabH = h / slabRows;

  for (let r = 0; r < slabRows; r++) {
    const y = r * slabH;
    const jointX = ((r * 384 + 256) % (w - 320)) + 160;
    const segments: [number, number, number][] = [
      [0, jointX - 2, ((r * 19) % 7) - 3],
      [jointX + 2, w - jointX - 2, ((r * 37 + 3) % 7) - 3],
    ];

    for (const [sx, sw, toneShift] of segments) {
      // Soft Graphite gallery stone (#283144 .. #323C50)
      const baseR = 44 + toneShift * 2;
      const baseG = 53 + Math.round(toneShift * 2.2);
      const baseB = 71 + Math.round(toneShift * 2.5);

      const grad = ctx.createLinearGradient(sx, y, sx + sw, y + slabH);
      grad.addColorStop(0, `rgb(${baseR + 3}, ${baseG + 3}, ${baseB + 4})`);
      grad.addColorStop(0.5, `rgb(${baseR}, ${baseG}, ${baseB})`);
      grad.addColorStop(1, `rgb(${baseR - 2}, ${baseG - 2}, ${baseB - 3})`);
      ctx.fillStyle = grad;
      ctx.fillRect(sx, y, sw, slabH - 2);

      const roughVal = 118 + toneShift * 3;
      rctx.fillStyle = `rgb(${roughVal}, ${roughVal}, ${roughVal})`;
      rctx.fillRect(sx, y, sw, slabH - 2);

      // Subtle brushed mineral micro-grain
      for (let g = 0; g < 36; g++) {
        const gy = y + 4 + ((g * 23 + r * 17) % (slabH - 8));
        ctx.strokeStyle =
          g % 2 === 0 ? 'rgba(174, 184, 202, 0.035)' : 'rgba(17, 24, 39, 0.06)';
        ctx.lineWidth = 1.0;
        ctx.beginPath();
        ctx.moveTo(sx, gy);
        ctx.lineTo(sx + sw, gy + (g % 3 - 1) * 1.2);
        ctx.stroke();

        bctx.fillStyle = 'rgba(136,136,136,0.16)';
        bctx.fillRect(sx, gy, sw, 1);
      }
    }

    // Crisp architectural shadow reveal joint
    ctx.fillStyle = '#111827';
    ctx.fillRect(0, y + slabH - 2, w, 2);
    ctx.fillRect(jointX - 1.5, y, 2.2, slabH);

    bctx.fillStyle = '#303030';
    bctx.fillRect(0, y + slabH - 2, w, 2);
    bctx.fillRect(jointX - 1.5, y, 2.2, slabH);
  }

  const configure = (c: HTMLCanvasElement, isColor: boolean) => {
    const t = new THREE.CanvasTexture(c);
    t.wrapS = THREE.RepeatWrapping;
    t.wrapT = THREE.RepeatWrapping;
    t.repeat.set(2.6, 2.6);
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
 * Technical Frost-Silver Acoustic Bouclé Rug (#DCE3F0 / #E9EDF5).
 * Creates bright architectural breathing room under the seating capsule and Terra Sub.
 */
function createTechnicalFrostRugTextures(): {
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
      const cloud = fbm2D(x * 0.016, y * 0.016, 3);
      const weftSlub = valueNoise2D(x * 0.08, y * 0.84);
      const warpSlub = valueNoise2D(x * 0.76, y * 0.10);
      const tuft = hash2D(x, y);

      const edgeDist = Math.min(x, y, size - 1 - x, size - 1 - y) / size;
      const inBorder = edgeDist < 0.024 ? 0.80 : edgeDist < 0.030 ? 0.94 : 1.0;

      const lum =
        (216 + (cloud - 0.5) * 14 + (weftSlub - 0.5) * 8 + (warpSlub - 0.5) * 5 + (tuft - 0.5) * 6) *
        inBorder;

      const idx = (y * size + x) * 4;
      d[idx] = Math.max(120, Math.min(242, Math.round(lum * 0.96)));
      d[idx + 1] = Math.max(128, Math.min(245, Math.round(lum * 0.985)));
      d[idx + 2] = Math.max(142, Math.min(252, Math.round(lum * 1.03)));
      d[idx + 3] = 255;

      const bv = Math.max(92, Math.min(168, Math.round(128 + (weftSlub - 0.5) * 28 + (tuft - 0.5) * 20)));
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
 * Honed Ceramic Frost Architectural Composite (#E2E7F2 / #E9EDF5).
 */
function createCeramicFrostStoneTexture(): THREE.CanvasTexture {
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
      const strata = fbm2D(x * 0.008, y * 0.024 + Math.sin(x * 0.01) * 0.25, 4);
      const grain = hash2D(x, y);
      const v = 226 + (strata - 0.5) * 16 + (grain - 0.5) * 5;
      const i = (y * w + x) * 4;
      d[i] = Math.max(196, Math.min(246, Math.round(v * 0.975)));
      d[i + 1] = Math.max(202, Math.min(249, Math.round(v * 0.992)));
      d[i + 2] = Math.max(212, Math.min(254, Math.round(v * 1.022)));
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
 * Honed Soft-Graphite Architectural Stone (#2B3446 / #30394B) w/ Muted-Silver Quartz Veins.
 */
function createSoftGraphiteStoneTexture(): THREE.CanvasTexture {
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
      const v = 46 + (cloud - 0.5) * 12 + (hash2D(x, y) - 0.5) * 4;
      const i = (y * size + x) * 4;
      d[i] = Math.round(v * 0.88);
      d[i + 1] = Math.round(v * 1.02);
      d[i + 2] = Math.round(v * 1.28);
      d[i + 3] = 255;
    }
  }
  ctx.putImageData(img, 0, 0);

  let seed = 8821;
  const rand = () => {
    seed = (seed * 16807) % 2147483647;
    return (seed - 1) / 2147483646;
  };
  for (let v = 0; v < 7; v++) {
    ctx.strokeStyle =
      v % 3 === 0 ? 'rgba(174, 184, 202, 0.08)' : 'rgba(110, 124, 148, 0.05)';
    ctx.lineWidth = v % 4 === 0 ? 1.0 : 0.6;
    ctx.beginPath();
    let x = rand() * size;
    let y = 0;
    ctx.moveTo(x, y);
    const steps = 20;
    for (let s = 1; s <= steps; s++) {
      const nextX = x + (rand() - 0.48) * 18;
      const nextY = (s / steps) * size;
      const midX = (x + nextX) * 0.5 + (rand() - 0.5) * 5;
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
 * Architectural Matte Mineral Coating (Cool-Neutral Frost or Deep Space).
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
      const m = fbm2D(x * 0.022, y * 0.022, 3) - 0.5;
      const micro = hash2D(x, y) - 0.5;
      const shift = m * variance + micro * 2.5;
      const i = (y * size + x) * 4;
      d[i] = Math.max(12, Math.min(248, Math.round(baseRgb[0] + shift * 0.96)));
      d[i + 1] = Math.max(14, Math.min(250, Math.round(baseRgb[1] + shift * 0.99)));
      d[i + 2] = Math.max(18, Math.min(254, Math.round(baseRgb[2] + shift * 1.03)));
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
 * Woven Kvadrat-Grade Soft-Graphite Acoustic Felt Backing (#20283A).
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
      const twill = ((x + y) % 3 === 0 ? 4 : -2) + (hash2D(x, y) - 0.5) * 6;
      const cloud = (valueNoise2D(x * 0.08, y * 0.08) - 0.5) * 6;
      const i = (y * size + x) * 4;
      d[i] = Math.max(16, Math.round(30 + twill + cloud));
      d[i + 1] = Math.max(20, Math.round(38 + twill + cloud));
      d[i + 2] = Math.max(28, Math.round(52 + twill + cloud));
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
 * Crisp High-Altitude Architectural Daylight Outside Glazing (#DCE4F2 -> #EEF2FA).
 */
function createArchitecturalDaylightTexture(): THREE.CanvasTexture {
  const w = 1024;
  const h = 512;
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d')!;

  const sky = ctx.createLinearGradient(0, 0, 0, h * 0.70);
  sky.addColorStop(0.0, '#96A6C4');
  sky.addColorStop(0.45, '#BCC9E0');
  sky.addColorStop(0.82, '#DCE4F2');
  sky.addColorStop(1.0, '#EEF2FA');
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, w, h);

  ctx.fillStyle = '#2A3447';
  ctx.beginPath();
  ctx.moveTo(0, h * 0.67);
  ctx.bezierCurveTo(w * 0.28, h * 0.63, w * 0.64, h * 0.68, w, h * 0.64);
  ctx.lineTo(w, h);
  ctx.lineTo(0, h);
  ctx.closePath();
  ctx.fill();

  const wall = ctx.createLinearGradient(0, h * 0.72, 0, h);
  wall.addColorStop(0, '#30394B');
  wall.addColorStop(1, '#182132');
  ctx.fillStyle = wall;
  ctx.fillRect(0, h * 0.72, w, h * 0.28);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

/**
 * Recessed Architectural Dichroic Light-Plane Study — James Turrell / Future Gallery Datum.
 * Controlled Deep Space & Soft Graphite field with a subtle Electric Blue / Ion Cyan optical horizon.
 */
function createAmbientGlassArtTexture(): THREE.CanvasTexture {
  const w = 1024;
  const h = 512;
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d')!;

  const upper = ctx.createLinearGradient(0, 0, 0, h * 0.56);
  upper.addColorStop(0.0, '#111827');
  upper.addColorStop(0.54, '#1B253B');
  upper.addColorStop(0.88, '#2C3F68');
  upper.addColorStop(1.0, '#4263FF');
  ctx.fillStyle = upper;
  ctx.fillRect(0, 0, w, h * 0.56);

  const lower = ctx.createLinearGradient(0, h * 0.56, 0, h);
  lower.addColorStop(0.0, '#2E4674');
  lower.addColorStop(0.32, '#1D283D');
  lower.addColorStop(1.0, '#111827');
  ctx.fillStyle = lower;
  ctx.fillRect(0, h * 0.56, w, h * 0.44);

  // Subtle single Ion Cyan / Frost optical horizon datum
  const glow = ctx.createRadialGradient(w * 0.5, h * 0.56, 8, w * 0.5, h * 0.56, w * 0.45);
  glow.addColorStop(0.0, 'rgba(233, 237, 245, 0.34)');
  glow.addColorStop(0.45, 'rgba(38, 198, 218, 0.14)');
  glow.addColorStop(1.0, 'rgba(17, 24, 39, 0.0)');
  ctx.fillStyle = glow;
  ctx.fillRect(0, 0, w, h);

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
  g.addColorStop(0.0, 'rgba(11, 16, 27, 0.78)');
  g.addColorStop(0.42, 'rgba(11, 16, 27, 0.42)');
  g.addColorStop(0.76, 'rgba(11, 16, 27, 0.12)');
  g.addColorStop(1.0, 'rgba(11, 16, 27, 0.0)');

  ctx.fillStyle = g;
  ctx.fillRect(0, 0, size, size);

  return new THREE.CanvasTexture(canvas);
}

/**
 * Fine Micro-Beaded Matte Polymer Normal Map (Precision Engineered Elastomer / Polymer Grip).
 */
function createMicroPolymerNormalMap(): THREE.CanvasTexture {
  const size = 256;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d')!;
  const img = ctx.createImageData(size, size);
  const d = img.data;

  const hField = new Float32Array(size * size);
  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) {
      const p1 = valueNoise2D(x * 0.45, y * 0.45);
      const p2 = hash2D(x, y) * 0.18;
      hField[y * size + x] = p1 * 0.5 + p2;
    }
  }

  for (let y = 0; y < size; y++) {
    const yp = (y + 1) % size;
    const ym = (y - 1 + size) % size;
    for (let x = 0; x < size; x++) {
      const xp = (x + 1) % size;
      const xm = (x - 1 + size) % size;
      const dx = (hField[y * size + xp] - hMapAt(hField, size, xm, y)) * 1.3;
      const dy = (hField[yp * size + x] - hMapAt(hField, size, x, ym)) * 1.3;
      const len = Math.hypot(dx, dy, 1.0);
      const i = (y * size + x) * 4;
      d[i] = Math.round(((-dx / len) * 0.5 + 0.5) * 255);
      d[i + 1] = Math.round(((-dy / len) * 0.5 + 0.5) * 255);
      d[i + 2] = Math.round(((1.0 / len) * 0.5 + 0.5) * 255);
      d[i + 3] = 255;
    }
  }
  ctx.putImageData(img, 0, 0);

  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(12, 12);
  tex.anisotropy = 8;
  return tex;
}

function hMapAt(arr: Float32Array, size: number, x: number, y: number): number {
  return arr[y * size + x];
}

/**
 * Technical Soft-Graphite & Muted-Silver Acoustic Weave (Monolith 01 & Nomad Pro).
 */
function createTechnicalAcousticWeaveTextures(): {
  color: THREE.CanvasTexture;
  normal: THREE.CanvasTexture;
} {
  const size = 256;
  const cCanv = document.createElement('canvas');
  cCanv.width = size;
  cCanv.height = size;
  const cCtx = cCanv.getContext('2d')!;
  const cImg = cCtx.createImageData(size, size);

  const nCanv = document.createElement('canvas');
  nCanv.width = size;
  nCanv.height = size;
  const nCtx = nCanv.getContext('2d')!;
  const nImg = nCtx.createImageData(size, size);

  const pitch = 8;
  const hMap = new Float32Array(size * size);

  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) {
      const gx = Math.floor(x / pitch);
      const gy = Math.floor(y / pitch);
      const lx = (x % pitch) / pitch;
      const ly = (y % pitch) / pitch;
      const overH = (gx + gy) % 2 === 0;

      const hThread = Math.sin(ly * Math.PI);
      const vThread = Math.sin(lx * Math.PI);
      const topThread = overH ? hThread : vThread;
      const botThread = overH ? vThread * 0.45 : hThread * 0.45;
      const height = Math.max(topThread, botThread);
      hMap[y * size + x] = height;

      // Cool-neutral Soft Graphite & Muted Silver technical acoustic yarn
      const isSilverYarn = overH ? gy % 3 === 0 : gx % 3 === 0;
      const baseTone = isSilverYarn ? 92 : 34;
      const lum = Math.max(
        14,
        Math.min(156, Math.round(baseTone * (0.38 + 0.76 * height) + (hash2D(x, y) - 0.5) * 5))
      );
      const i = (y * size + x) * 4;
      cImg.data[i] = Math.round(lum * 0.90);
      cImg.data[i + 1] = Math.round(lum * 0.98);
      cImg.data[i + 2] = Math.min(255, Math.round(lum * 1.14));
      cImg.data[i + 3] = 255;
    }
  }

  for (let y = 0; y < size; y++) {
    const yp = (y + 1) % size;
    const ym = (y - 1 + size) % size;
    for (let x = 0; x < size; x++) {
      const xp = (x + 1) % size;
      const xm = (x - 1 + size) % size;
      const dx = (hMap[y * size + xp] - hMap[y * size + xm]) * 2.4;
      const dy = (hMap[yp * size + x] - hMap[ym * size + x]) * 2.4;
      const len = Math.hypot(dx, dy, 1.0);
      const i = (y * size + x) * 4;
      nImg.data[i] = Math.round(((-dx / len) * 0.5 + 0.5) * 255);
      nImg.data[i + 1] = Math.round(((-dy / len) * 0.5 + 0.5) * 255);
      nImg.data[i + 2] = Math.round(((1.0 / len) * 0.5 + 0.5) * 255);
      nImg.data[i + 3] = 255;
    }
  }

  cCtx.putImageData(cImg, 0, 0);
  nCtx.putImageData(nImg, 0, 0);

  const color = new THREE.CanvasTexture(cCanv);
  color.wrapS = THREE.RepeatWrapping;
  color.wrapT = THREE.RepeatWrapping;
  color.repeat.set(12, 12);
  color.colorSpace = THREE.SRGBColorSpace;
  color.anisotropy = 8;

  const normal = new THREE.CanvasTexture(nCanv);
  normal.wrapS = THREE.RepeatWrapping;
  normal.wrapT = THREE.RepeatWrapping;
  normal.repeat.set(12, 12);
  normal.anisotropy = 8;

  return { color, normal };
}

/**
 * Hexagonal-Staggered CNC Micro-Perforated Anodized Speaker Grille (Arc Cinema Bar / Titan 800 / Pulse Go).
 */
function createMicroPerforatedGrilleTextures(): {
  color: THREE.CanvasTexture;
  normal: THREE.CanvasTexture;
} {
  const size = 256;
  const cCanv = document.createElement('canvas');
  cCanv.width = size;
  cCanv.height = size;
  const cCtx = cCanv.getContext('2d')!;
  const cImg = cCtx.createImageData(size, size);

  const nCanv = document.createElement('canvas');
  nCanv.width = size;
  nCanv.height = size;
  const nCtx = nCanv.getContext('2d')!;
  const nImg = nCtx.createImageData(size, size);

  const cellW = 16;
  const cellH = 16;
  const holeR = 5.0;
  const hMap = new Float32Array(size * size);

  for (let y = 0; y < size; y++) {
    const row = Math.floor(y / cellH);
    const cy = (row + 0.5) * cellH;
    const xShift = (row % 2) * (cellW * 0.5);
    for (let x = 0; x < size; x++) {
      const xs = (x + xShift) % size;
      const col = Math.floor(xs / cellW);
      const cx = (col + 0.5) * cellW;
      const dist = Math.hypot(xs - cx, y - cy);
      const inHole = dist < holeR;
      const rim = Math.max(0, Math.min(1, (dist - holeR + 1.4) / 2.2));
      hMap[y * size + x] = rim;

      const lum = inHole ? 16 : Math.round(82 + rim * 28 + (hash2D(x, y) - 0.5) * 4);
      const i = (y * size + x) * 4;
      cImg.data[i] = Math.round(lum * 0.92);
      cImg.data[i + 1] = Math.round(lum * 0.98);
      cImg.data[i + 2] = Math.min(255, Math.round(lum * 1.10));
      cImg.data[i + 3] = 255;
    }
  }

  for (let y = 0; y < size; y++) {
    const yp = (y + 1) % size;
    const ym = (y - 1 + size) % size;
    for (let x = 0; x < size; x++) {
      const xp = (x + 1) % size;
      const xm = (x - 1 + size) % size;
      const dx = (hMap[y * size + xp] - hMap[y * size + xm]) * 2.2;
      const dy = (hMap[yp * size + x] - hMap[ym * size + x]) * 2.2;
      const len = Math.hypot(dx, dy, 1.0);
      const i = (y * size + x) * 4;
      nImg.data[i] = Math.round(((-dx / len) * 0.5 + 0.5) * 255);
      nImg.data[i + 1] = Math.round(((-dy / len) * 0.5 + 0.5) * 255);
      nImg.data[i + 2] = Math.round(((1.0 / len) * 0.5 + 0.5) * 255);
      nImg.data[i + 3] = 255;
    }
  }

  cCtx.putImageData(cImg, 0, 0);
  nCtx.putImageData(nImg, 0, 0);

  const color = new THREE.CanvasTexture(cCanv);
  color.wrapS = THREE.RepeatWrapping;
  color.wrapT = THREE.RepeatWrapping;
  color.repeat.set(14, 14);
  color.colorSpace = THREE.SRGBColorSpace;
  color.anisotropy = 8;

  const normal = new THREE.CanvasTexture(nCanv);
  normal.wrapS = THREE.RepeatWrapping;
  normal.wrapT = THREE.RepeatWrapping;
  normal.repeat.set(14, 14);
  normal.anisotropy = 8;

  return { color, normal };
}

type ProceduralMapsCache = Omit<
  RoomTextureSet,
  'walnutColor' | 'walnutNormal' | 'stoneColor' | 'stoneNormal' | 'fabricColor' | 'fabricNormal'
>;

let cachedProceduralMaps: ProceduralMapsCache | null = null;

function getProceduralMapsSingleton(): ProceduralMapsCache {
  if (cachedProceduralMaps) return cachedProceduralMaps;

  const slateFloor = createArchitecturalSlateFloorTextures();
  const rug = createTechnicalFrostRugTextures();
  const anodized = createAnodizedMaps();
  const brushed = createBrushedAlloyMaps();
  const cone = createDriverConeMaps();
  const fret = createTechnicalAcousticWeaveTextures();
  const perf = createMicroPerforatedGrilleTextures();

  cachedProceduralMaps = {
    walnutRoughness: createLinearArchitecturalRoughnessMap(),
    oakPlankColor: slateFloor.color,
    oakPlankBump: slateFloor.bump,
    oakPlankRoughness: slateFloor.roughness,
    travertineColor: createCeramicFrostStoneTexture(),
    pietraMarbleColor: createSoftGraphiteStoneTexture(),
    charcoalMineralColor: createMineralPlasterTexture([22, 30, 46], 8),
    warmPlasterColor: createMineralPlasterTexture([226, 232, 242], 10),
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
    tolexNormal: createMicroPolymerNormalMap(),
    fretGrilleColor: fret.color,
    fretGrilleNormal: fret.normal,
    perfGrilleColor: perf.color,
    perfGrilleNormal: perf.normal,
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
