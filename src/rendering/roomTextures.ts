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
      const nx = (rand() - 0.5) * 18 + macro * 10;
      const ny = (rand() - 0.5) * 18 - macro * 10;

      normData[i] = Math.max(0, Math.min(255, Math.round(128 + nx)));
      normData[i + 1] = Math.max(0, Math.min(255, Math.round(128 + ny)));
      normData[i + 2] = 252;
      normData[i + 3] = 255;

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

function createSmokedWalnutRoughnessMap(): THREE.CanvasTexture {
  const w = 512;
  const h = 512;
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  const ctx = c.getContext('2d')!;

  ctx.fillStyle = '#727272';
  ctx.fillRect(0, 0, w, h);

  for (let i = 0; i < 220; i++) {
    const y = (i / 220) * h;
    const pore = i % 3 === 0;
    ctx.strokeStyle = pore ? 'rgba(148,148,148,0.24)' : 'rgba(92,92,92,0.20)';
    ctx.lineWidth = pore ? 1.0 : 2.0;
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.bezierCurveTo(
      w * 0.33,
      y + Math.sin(i * 0.7) * 5,
      w * 0.66,
      y - Math.cos(i * 0.5) * 5,
      w,
      y + Math.sin(i * 0.3) * 3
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
 * Wide-Plank Dinesen Smoked Oak Architectural Timber Flooring (Norm Architects Reference).
 * Grounded muted smoked-umber oak — warm, calm, organic, never orange and never cold grey.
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

  ctx.fillStyle = '#181411';
  ctx.fillRect(0, 0, w, h);
  bctx.fillStyle = '#808080';
  bctx.fillRect(0, 0, w, h);
  rctx.fillStyle = '#929292';
  rctx.fillRect(0, 0, w, h);

  const plankRows = 6;
  const plankH = h / plankRows;

  for (let r = 0; r < plankRows; r++) {
    const y = r * plankH;
    const jointX = ((r * 353 + 190) % (w - 280)) + 140;
    const segments: [number, number, number][] = [
      [0, jointX - 2, ((r * 23) % 9) - 4],
      [jointX + 2, w - jointX - 2, ((r * 41 + 5) % 9) - 4],
    ];

    for (const [sx, sw, toneShift] of segments) {
      // Muted Scandinavian Smoked Oak (#44362C .. #524236)
      const baseR = 74 + toneShift * 2;
      const baseG = 59 + Math.round(toneShift * 1.6);
      const baseB = 47 + Math.round(toneShift * 1.2);

      const grad = ctx.createLinearGradient(sx, y, sx + sw, y + plankH);
      grad.addColorStop(0, `rgb(${baseR + 3}, ${baseG + 2}, ${baseB + 2})`);
      grad.addColorStop(0.5, `rgb(${baseR}, ${baseG}, ${baseB})`);
      grad.addColorStop(1, `rgb(${baseR - 3}, ${baseG - 2}, ${baseB - 2})`);
      ctx.fillStyle = grad;
      ctx.fillRect(sx, y, sw, plankH - 2);

      const roughVal = 132 + toneShift * 3;
      rctx.fillStyle = `rgb(${roughVal}, ${roughVal}, ${roughVal})`;
      rctx.fillRect(sx, y, sw, plankH - 2);

      for (let g = 0; g < 52; g++) {
        const gy = y + 3 + ((g * 19 + r * 13) % (plankH - 6));
        const waveAmp = 1.4 + (g % 5) * 0.8;
        const isDarkPore = g % 3 !== 0;
        ctx.strokeStyle = isDarkPore
          ? `rgba(26, 20, 16, ${0.09 + (g % 4) * 0.02})`
          : `rgba(108, 92, 78, ${0.055 + (g % 3) * 0.015})`;
        ctx.lineWidth = isDarkPore ? 1.0 : 1.5;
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

        bctx.fillStyle = isDarkPore ? 'rgba(104,104,104,0.28)' : 'rgba(148,148,148,0.20)';
        bctx.fillRect(sx, gy, sw, 1);
      }
    }

    ctx.fillStyle = '#14110e';
    ctx.fillRect(0, y + plankH - 2, w, 2);
    ctx.fillRect(jointX - 1.5, y, 2.2, plankH);

    bctx.fillStyle = '#2e2e2e';
    bctx.fillRect(0, y + plankH - 2, w, 2);
    bctx.fillRect(jointX - 1.5, y, 2.2, plankH);
  }

  const configure = (c: HTMLCanvasElement, isColor: boolean) => {
    const t = new THREE.CanvasTexture(c);
    t.wrapS = THREE.RepeatWrapping;
    t.wrapT = THREE.RepeatWrapping;
    t.repeat.set(3.0, 3.0);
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
 * Hand-Loomed Raw Oatmeal & Warm Cashmere Wool Rug (#B8AEA0).
 * Anchors the Oatmeal Bouclé sofa and dark basalt coffee table with calm organic tactility.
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
      const cloud = fbm2D(x * 0.016, y * 0.016, 3);
      const weftSlub = valueNoise2D(x * 0.08, y * 0.84);
      const warpSlub = valueNoise2D(x * 0.76, y * 0.10);
      const tuft = hash2D(x, y);

      const edgeDist = Math.min(x, y, size - 1 - x, size - 1 - y) / size;
      const inBorder = edgeDist < 0.028 ? 0.84 : edgeDist < 0.033 ? 1.05 : 1.0;

      const lum =
        (156 + (cloud - 0.5) * 18 + (weftSlub - 0.5) * 10 + (warpSlub - 0.5) * 6 + (tuft - 0.5) * 8) *
        inBorder;

      const idx = (y * size + x) * 4;
      d[idx] = Math.max(60, Math.min(220, Math.round(lum * 1.04)));
      d[idx + 1] = Math.max(56, Math.min(212, Math.round(lum * 0.99)));
      d[idx + 2] = Math.max(50, Math.min(198, Math.round(lum * 0.91)));
      d[idx + 3] = 255;

      const bv = Math.max(88, Math.min(172, Math.round(128 + (weftSlub - 0.5) * 32 + (tuft - 0.5) * 24)));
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
 * Honed Warm Architectural Limestone / Roman Travertine (#D4CCC0).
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
      const strata = fbm2D(x * 0.007, y * 0.028 + Math.sin(x * 0.012) * 0.35, 4);
      const grain = hash2D(x, y);
      const v = 204 + (strata - 0.5) * 24 + (grain - 0.5) * 6;
      const i = (y * w + x) * 4;
      d[i] = Math.max(150, Math.min(242, Math.round(v * 1.03)));
      d[i + 1] = Math.max(145, Math.min(236, Math.round(v * 0.99)));
      d[i + 2] = Math.max(136, Math.min(224, Math.round(v * 0.92)));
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
 * Honed Dark Basalt / Pietra Grey Architectural Stone (#262422) w/ Warm Calcite Veins.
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
      const v = 38 + (cloud - 0.5) * 14 + (hash2D(x, y) - 0.5) * 4;
      const i = (y * size + x) * 4;
      d[i] = Math.round(v * 1.03);
      d[i + 1] = Math.round(v * 1.00);
      d[i + 2] = Math.round(v * 0.96);
      d[i + 3] = 255;
    }
  }
  ctx.putImageData(img, 0, 0);

  let seed = 8821;
  const rand = () => {
    seed = (seed * 16807) % 2147483647;
    return (seed - 1) / 2147483646;
  };
  for (let v = 0; v < 9; v++) {
    ctx.strokeStyle =
      v % 3 === 0 ? 'rgba(198, 186, 170, 0.075)' : 'rgba(130, 122, 112, 0.05)';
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
 * Hand-Troweled Limewash / Tadelakt Architectural Plaster.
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
      const shift = m * variance + micro * 3.0;
      const i = (y * size + x) * 4;
      d[i] = Math.max(10, Math.min(242, Math.round(baseRgb[0] + shift * 1.02)));
      d[i + 1] = Math.max(10, Math.min(240, Math.round(baseRgb[1] + shift * 0.98)));
      d[i + 2] = Math.max(10, Math.min(236, Math.round(baseRgb[2] + shift * 0.93)));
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
 * Woven Kvadrat-Grade Charcoal-Taupe Acoustic Felt Backing.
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
      const twill = ((x + y) % 3 === 0 ? 4 : -2) + (hash2D(x, y) - 0.5) * 7;
      const cloud = (valueNoise2D(x * 0.08, y * 0.08) - 0.5) * 7;
      const i = (y * size + x) * 4;
      d[i] = Math.max(18, Math.round(38 + twill + cloud));
      d[i + 1] = Math.max(17, Math.round(35 + twill + cloud));
      d[i + 2] = Math.max(15, Math.round(32 + twill + cloud));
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
 * Calm Nordic Golden-Hour Courtyard Daylight Outside West Glazing.
 */
function createArchitecturalDaylightTexture(): THREE.CanvasTexture {
  const w = 1024;
  const h = 512;
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d')!;

  const sky = ctx.createLinearGradient(0, 0, 0, h * 0.70);
  sky.addColorStop(0.0, '#788084');
  sky.addColorStop(0.46, '#a8a59d');
  sky.addColorStop(0.82, '#d2c8b8');
  sky.addColorStop(1.0, '#e8dcc8');
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, w, h);

  ctx.fillStyle = '#2b2d29';
  ctx.beginPath();
  ctx.moveTo(0, h * 0.66);
  ctx.bezierCurveTo(w * 0.28, h * 0.60, w * 0.64, h * 0.67, w, h * 0.61);
  ctx.lineTo(w, h);
  ctx.lineTo(0, h);
  ctx.closePath();
  ctx.fill();

  const wall = ctx.createLinearGradient(0, h * 0.72, 0, h);
  wall.addColorStop(0, '#36322d');
  wall.addColorStop(1, '#1d1b18');
  ctx.fillStyle = wall;
  ctx.fillRect(0, h * 0.72, w, h * 0.28);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

/**
 * Recessed Architectural Glass Art Study — Serene Sugimoto / Warm Dusk Horizon.
 * Calm, museum-grade tonal horizon with a whisper of warm champagne light — zero sci-fi neon waves!
 */
function createAmbientGlassArtTexture(): THREE.CanvasTexture {
  const w = 1024;
  const h = 512;
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d')!;

  const sky = ctx.createLinearGradient(0, 0, 0, h * 0.56);
  sky.addColorStop(0.0, '#141312');
  sky.addColorStop(0.55, '#25211d');
  sky.addColorStop(0.88, '#4e4134');
  sky.addColorStop(1.0, '#78634d');
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, w, h * 0.56);

  const sea = ctx.createLinearGradient(0, h * 0.56, 0, h);
  sea.addColorStop(0.0, '#44392e');
  sea.addColorStop(0.28, '#221e1b');
  sea.addColorStop(1.0, '#121110');
  ctx.fillStyle = sea;
  ctx.fillRect(0, h * 0.56, w, h * 0.44);

  // Subtle single warm-alabaster horizon filament
  const glow = ctx.createRadialGradient(w * 0.5, h * 0.56, 8, w * 0.5, h * 0.56, w * 0.44);
  glow.addColorStop(0.0, 'rgba(232, 206, 170, 0.28)');
  glow.addColorStop(0.6, 'rgba(180, 148, 112, 0.08)');
  glow.addColorStop(1.0, 'rgba(20, 19, 18, 0.0)');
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
  g.addColorStop(0.0, 'rgba(8, 7, 6, 0.85)');
  g.addColorStop(0.42, 'rgba(8, 7, 6, 0.48)');
  g.addColorStop(0.76, 'rgba(8, 7, 6, 0.14)');
  g.addColorStop(1.0, 'rgba(8, 7, 6, 0.0)');

  ctx.fillStyle = g;
  ctx.fillRect(0, 0, size, size);

  return new THREE.CanvasTexture(canvas);
}

/**
 * Authentic Pebbled Tolex Vinyl / Leatherette Normal Map (Marshall / JBL Authentics Cabinet Wrap).
 */
function createPebbledTolexNormalMap(): THREE.CanvasTexture {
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
      // Multi-scale pebble grain
      const p1 = valueNoise2D(x * 0.34, y * 0.34);
      const p2 = valueNoise2D(x * 0.72 + 17.3, y * 0.72 + 9.1);
      const p3 = hash2D(x, y) * 0.14;
      const cell = Math.sin(p1 * Math.PI) * 0.65 + p2 * 0.25 + p3;
      hField[y * size + x] = cell;
    }
  }

  for (let y = 0; y < size; y++) {
    const yp = (y + 1) % size;
    const ym = (y - 1 + size) % size;
    for (let x = 0; x < size; x++) {
      const xp = (x + 1) % size;
      const xm = (x - 1 + size) % size;
      const dx = (hField[y * size + xp] - hField[y * size + xm]) * 2.2;
      const dy = (hField[yp * size + x] - hField[ym * size + x]) * 2.2;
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
  tex.repeat.set(9, 9);
  tex.anisotropy = 8;
  return tex;
}

/**
 * Salt-and-Pepper Woven Amplifier Fret Grille Cloth (Marshall Woburn / Stanmore / Middleton Reference).
 */
function createMarshallFretGrilleTextures(): {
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

      // Salt-and-pepper alternating dark charcoal & warm metallic-linen yarn strands
      const isPepperYarn = overH ? gy % 3 === 0 : gx % 3 === 0;
      const baseTone = isPepperYarn ? 76 : 24;
      const lum = Math.max(8, Math.min(138, Math.round(baseTone * (0.35 + 0.78 * height) + (hash2D(x, y) - 0.5) * 6)));
      const i = (y * size + x) * 4;
      cImg.data[i] = Math.min(255, Math.round(lum * 1.04));
      cImg.data[i + 1] = lum;
      cImg.data[i + 2] = Math.round(lum * 0.94);
      cImg.data[i + 3] = 255;
    }
  }

  for (let y = 0; y < size; y++) {
    const yp = (y + 1) % size;
    const ym = (y - 1 + size) % size;
    for (let x = 0; x < size; x++) {
      const xp = (x + 1) % size;
      const xm = (x - 1 + size) % size;
      const dx = (hMap[y * size + xp] - hMap[y * size + xm]) * 2.8;
      const dy = (hMap[yp * size + x] - hMap[ym * size + x]) * 2.8;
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
  color.repeat.set(11, 11);
  color.colorSpace = THREE.SRGBColorSpace;
  color.anisotropy = 8;

  const normal = new THREE.CanvasTexture(nCanv);
  normal.wrapS = THREE.RepeatWrapping;
  normal.wrapT = THREE.RepeatWrapping;
  normal.repeat.set(11, 11);
  normal.anisotropy = 8;

  return { color, normal };
}

/**
 * Hexagonal-Staggered Micro-Perforated Speaker Metal Grille (JBL PartyBox / Bar / Sonos Arc / Emberton).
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
  const holeR = 5.2;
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

      const lum = inHole ? 12 : Math.round(62 + rim * 24 + (hash2D(x, y) - 0.5) * 4);
      const i = (y * size + x) * 4;
      cImg.data[i] = lum;
      cImg.data[i + 1] = lum;
      cImg.data[i + 2] = Math.round(lum * 1.02);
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

  const oak = createDarkSmokedOakPlankTextures();
  const rug = createHandLoomedWoolRugTextures();
  const anodized = createAnodizedMaps();
  const brushed = createBrushedAlloyMaps();
  const cone = createDriverConeMaps();
  const fret = createMarshallFretGrilleTextures();
  const perf = createMicroPerforatedGrilleTextures();

  cachedProceduralMaps = {
    walnutRoughness: createSmokedWalnutRoughnessMap(),
    oakPlankColor: oak.color,
    oakPlankBump: oak.bump,
    oakPlankRoughness: oak.roughness,
    travertineColor: createWarmDarkTravertineTexture(),
    pietraMarbleColor: createPietraMarbleTexture(),
    charcoalMineralColor: createMineralPlasterTexture([42, 39, 36], 10),
    warmPlasterColor: createMineralPlasterTexture([172, 164, 152], 12),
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
    tolexNormal: createPebbledTolexNormalMap(),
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
