import { useEffect, useMemo } from 'react';
import * as THREE from 'three';
import { useTexture } from '@react-three/drei';

export interface RoomTextureSet {
  walnutColor: THREE.Texture;
  walnutNormal: THREE.Texture;
  walnutRoughness: THREE.Texture;
  stoneColor: THREE.Texture;
  stoneNormal: THREE.Texture;
  stoneRoughness: THREE.Texture;
  graniteColor: THREE.Texture;
  graniteNormal: THREE.Texture;
  graniteRoughness: THREE.Texture;
  fabricColor: THREE.Texture;
  fabricNormal: THREE.Texture;
  fabricRoughness: THREE.Texture;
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
  perfGrilleRoughness: THREE.CanvasTexture;
  perfGrilleMetalness: THREE.CanvasTexture;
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
  clone.minFilter = THREE.LinearMipmapLinearFilter;
  clone.magFilter = THREE.LinearFilter;
  clone.generateMipmaps = true;
  clone.anisotropy = 8;
  clone.colorSpace = isColor ? THREE.SRGBColorSpace : THREE.NoColorSpace;
  clone.needsUpdate = true;
  return clone;
}

function configureDataTexture(
  tex: THREE.DataTexture,
  repeatX: number,
  repeatY: number,
  clamp = false
): THREE.DataTexture {
  tex.wrapS = clamp ? THREE.ClampToEdgeWrapping : THREE.RepeatWrapping;
  tex.wrapT = clamp ? THREE.ClampToEdgeWrapping : THREE.RepeatWrapping;
  if (!clamp) {
    tex.repeat.set(repeatX, repeatY);
  }
  tex.minFilter = THREE.LinearMipmapLinearFilter;
  tex.magFilter = THREE.LinearFilter;
  tex.generateMipmaps = true;
  tex.anisotropy = 8;
  tex.colorSpace = THREE.NoColorSpace;
  tex.needsUpdate = true;
  return tex;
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

/** Periodic seamless value noise for tileable 512px metal/ceramic maps */
function periodicNoise2D(x: number, y: number, period: number): number {
  const px = ((x % period) + period) % period;
  const py = ((y % period) + period) % period;
  const ix = Math.floor(px);
  const iy = Math.floor(py);
  const ix1 = (ix + 1) % period;
  const iy1 = (iy + 1) % period;
  const fx = px - ix;
  const fy = py - iy;
  const ux = fx * fx * (3 - 2 * fx);
  const uy = fy * fy * (3 - 2 * fy);
  const a = hash2D(ix, iy);
  const b = hash2D(ix1, iy);
  const c = hash2D(ix, iy1);
  const d = hash2D(ix1, iy1);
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
 * 512x512 Seamless Mipmapped Bead-Blasted Anodized Aluminum Micro-Grain.
 */
function createAnodizedMaps(): {
  normal: THREE.DataTexture;
  roughness: THREE.DataTexture;
} {
  const size = 512;
  const normData = new Uint8Array(size * size * 4);
  const roughData = new Uint8Array(size * size * 4);

  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) {
      const i = (y * size + x) * 4;
      const macro = periodicNoise2D((x / size) * 24, (y / size) * 24, 24) - 0.5;
      const fine = periodicNoise2D((x / size) * 128, (y / size) * 128, 128) - 0.5;
      const grainX = hash2D(x & 511, y & 511) - 0.5;
      const grainY = hash2D((x + 173) & 511, (y + 311) & 511) - 0.5;

      const nx = grainX * 10 + fine * 8 + macro * 5;
      const ny = grainY * 10 - fine * 8 - macro * 5;

      normData[i] = Math.max(0, Math.min(255, Math.round(128 + nx)));
      normData[i + 1] = Math.max(0, Math.min(255, Math.round(128 + ny)));
      normData[i + 2] = 253;
      normData[i + 3] = 255;

      // Subtle micro-variation around satin roughness (~0.31..0.39)
      const rv = Math.max(70, Math.min(118, Math.round(88 + macro * 18 + fine * 10)));
      roughData[i] = rv;
      roughData[i + 1] = rv;
      roughData[i + 2] = rv;
      roughData[i + 3] = 255;
    }
  }

  const normal = configureDataTexture(
    new THREE.DataTexture(normData, size, size, THREE.RGBAFormat),
    12,
    12
  );
  const roughness = configureDataTexture(
    new THREE.DataTexture(roughData, size, size, THREE.RGBAFormat),
    12,
    12
  );

  return { normal, roughness };
}

/**
 * 512x512 Seamless Mipmapped CNC-Brushed Titanium Directional Grain.
 */
function createBrushedAlloyMaps(): {
  normal: THREE.DataTexture;
  roughness: THREE.DataTexture;
} {
  const size = 512;
  const normData = new Uint8Array(size * size * 4);
  const roughData = new Uint8Array(size * size * 4);

  for (let y = 0; y < size; y++) {
    const brushFine =
      Math.sin((y / size) * Math.PI * 2 * 64) * 6 +
      Math.cos((y / size) * Math.PI * 2 * 148) * 4 +
      (hash2D(0, y) - 0.5) * 11;
    const lineRough = 62 + (hash2D(7, y) - 0.5) * 22;
    for (let x = 0; x < size; x++) {
      const i = (y * size + x) * 4;
      const streak = (periodicNoise2D((x / size) * 8, (y / size) * 160, 160) - 0.5) * 9;
      normData[i] = Math.max(0, Math.min(255, Math.round(128 + streak * 0.2)));
      normData[i + 1] = Math.max(0, Math.min(255, Math.round(128 + brushFine + streak)));
      normData[i + 2] = 252;
      normData[i + 3] = 255;

      const rv = Math.max(46, Math.min(92, Math.round(lineRough + streak * 0.6)));
      roughData[i] = rv;
      roughData[i + 1] = rv;
      roughData[i + 2] = rv;
      roughData[i + 3] = 255;
    }
  }

  const normal = configureDataTexture(
    new THREE.DataTexture(normData, size, size, THREE.RGBAFormat),
    6,
    6
  );
  const roughness = configureDataTexture(
    new THREE.DataTexture(roughData, size, size, THREE.RGBAFormat),
    6,
    6
  );

  return { normal, roughness };
}

/**
 * 512x512 Centered Radial Lathe-Spun Cerametallic Woofer Cone Maps.
 */
function createDriverConeMaps(): {
  normal: THREE.DataTexture;
  roughness: THREE.DataTexture;
} {
  const size = 512;
  const normData = new Uint8Array(size * size * 4);
  const roughData = new Uint8Array(size * size * 4);
  const half = size * 0.5;

  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) {
      const dx = (x - half) / half;
      const dy = (y - half) / half;
      const r = Math.sqrt(dx * dx + dy * dy) + 0.0001;
      // Smooth concentric lathe ribs + subtle radial spin variation
      const radialFade = Math.min(1, r * 6);
      const concentricRib = Math.sin(r * 104) * 11 * radialFade;
      const microWeave = Math.sin(x * 0.85) * Math.cos(y * 0.85) * 3.5;

      const i = (y * size + x) * 4;
      normData[i] = Math.max(0, Math.min(255, Math.round(128 + (dx / r) * concentricRib + microWeave)));
      normData[i + 1] = Math.max(0, Math.min(255, Math.round(128 + (dy / r) * concentricRib - microWeave)));
      normData[i + 2] = 250;
      normData[i + 3] = 255;

      const rv = Math.max(84, Math.min(144, Math.round(112 + Math.sin(r * 104) * 14 + microWeave * 1.4)));
      roughData[i] = rv;
      roughData[i + 1] = rv;
      roughData[i + 2] = rv;
      roughData[i + 3] = 255;
    }
  }

  const normal = configureDataTexture(
    new THREE.DataTexture(normData, size, size, THREE.RGBAFormat),
    1,
    1,
    true
  );
  const roughness = configureDataTexture(
    new THREE.DataTexture(roughData, size, size, THREE.RGBAFormat),
    1,
    1,
    true
  );

  return { normal, roughness };
}

/**
 * Honed Architectural Basalt / Warm-Charcoal Gallery Stone Floor Slabs (#21242B .. #2A2E36).
 * Neutral museum concrete-stone aesthetic — zero garish blue tint.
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

  ctx.fillStyle = '#15171C';
  ctx.fillRect(0, 0, w, h);
  bctx.fillStyle = '#808080';
  bctx.fillRect(0, 0, w, h);
  rctx.fillStyle = '#848484';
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
      // Neutral honed architectural basalt / warm graphite (#272A31 .. #333740)
      const baseR = 44 + toneShift * 2;
      const baseG = 46 + toneShift * 2;
      const baseB = 52 + Math.round(toneShift * 2.1);

      const grad = ctx.createLinearGradient(sx, y, sx + sw, y + slabH);
      grad.addColorStop(0, `rgb(${baseR + 3}, ${baseG + 3}, ${baseB + 3})`);
      grad.addColorStop(0.5, `rgb(${baseR}, ${baseG}, ${baseB})`);
      grad.addColorStop(1, `rgb(${baseR - 2}, ${baseG - 2}, ${baseB - 2})`);
      ctx.fillStyle = grad;
      ctx.fillRect(sx, y, sw, slabH - 2);

      // Honed stone roughness variation (0.36..0.52 -> subtle specular floor reflection!)
      const roughVal = 104 + toneShift * 4;
      rctx.fillStyle = `rgb(${roughVal}, ${roughVal}, ${roughVal})`;
      rctx.fillRect(sx, y, sw, slabH - 2);

      for (let g = 0; g < 40; g++) {
        const gy = y + 4 + ((g * 23 + r * 17) % (slabH - 8));
        ctx.strokeStyle =
          g % 2 === 0 ? 'rgba(220, 224, 232, 0.032)' : 'rgba(10, 11, 15, 0.065)';
        ctx.lineWidth = 1.0;
        ctx.beginPath();
        ctx.moveTo(sx, gy);
        ctx.lineTo(sx + sw, gy + ((g % 3) - 1) * 1.1);
        ctx.stroke();

        bctx.fillStyle = 'rgba(136,136,136,0.16)';
        bctx.fillRect(sx, gy, sw, 1);
      }
    }

    // Crisp recessed expansion joint
    ctx.fillStyle = '#0D0E12';
    ctx.fillRect(0, y + slabH - 2, w, 2);
    ctx.fillRect(jointX - 1.5, y, 2.2, slabH);

    bctx.fillStyle = '#282828';
    bctx.fillRect(0, y + slabH - 2, w, 2);
    bctx.fillRect(jointX - 1.5, y, 2.2, slabH);
  }

  const configure = (c: HTMLCanvasElement, isColor: boolean) => {
    const t = new THREE.CanvasTexture(c);
    t.wrapS = THREE.RepeatWrapping;
    t.wrapT = THREE.RepeatWrapping;
    t.repeat.set(2.8, 2.8);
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
 * Warm Architectural Bouclé Gallery Rug (#DDD9D0 — Kyoto Gallery Limestone Wool).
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
      const inBorder = edgeDist < 0.024 ? 0.84 : edgeDist < 0.030 ? 0.94 : 1.0;

      const lum =
        (208 + (cloud - 0.5) * 14 + (weftSlub - 0.5) * 8 + (warpSlub - 0.5) * 5 + (tuft - 0.5) * 6) *
        inBorder;

      const idx = (y * size + x) * 4;
      d[idx] = Math.max(120, Math.min(242, Math.round(lum * 1.01)));
      d[idx + 1] = Math.max(120, Math.min(240, Math.round(lum * 0.995)));
      d[idx + 2] = Math.max(115, Math.min(234, Math.round(lum * 0.965)));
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
 * Honed Warm Limestone / Travertine Gallery Composite (#E6E3DC).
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
      const v = 224 + (strata - 0.5) * 16 + (grain - 0.5) * 5;
      const i = (y * w + x) * 4;
      d[i] = Math.max(196, Math.min(246, Math.round(v * 1.005)));
      d[i + 1] = Math.max(194, Math.min(244, Math.round(v * 0.995)));
      d[i + 2] = Math.max(188, Math.min(240, Math.round(v * 0.975)));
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
 * Honed Architectural Basalt / Pietra Charcoal Stone (#2D3038) w/ Subtle Mineral Veins.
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
      const v = 54 + (cloud - 0.5) * 14 + (hash2D(x, y) - 0.5) * 4;
      const i = (y * size + x) * 4;
      d[i] = Math.round(v * 0.96);
      d[i + 1] = Math.round(v * 0.98);
      d[i + 2] = Math.round(v * 1.04);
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
      v % 3 === 0 ? 'rgba(210, 214, 222, 0.07)' : 'rgba(130, 136, 148, 0.05)';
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
 * Architectural Matte Mineral Plaster (Tactile Limestone / Obsidian Micro-Trowel).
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
      d[i] = Math.max(12, Math.min(248, Math.round(baseRgb[0] + shift)));
      d[i + 1] = Math.max(14, Math.min(248, Math.round(baseRgb[1] + shift)));
      d[i + 2] = Math.max(16, Math.min(250, Math.round(baseRgb[2] + shift)));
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
 * Woven Kvadrat-Grade Architectural Charcoal Acoustic Felt Backing.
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
      const twill = ((x + y) % 3 === 0 ? 4 : -2) + (hash2D(x, y) - 0.5) * 5;
      const cloud = (valueNoise2D(x * 0.08, y * 0.08) - 0.5) * 6;
      const i = (y * size + x) * 4;
      d[i] = Math.max(18, Math.round(33 + twill + cloud));
      d[i + 1] = Math.max(20, Math.round(35 + twill + cloud));
      d[i + 2] = Math.max(24, Math.round(40 + twill + cloud));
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
 * Crisp Architectural Late-Afternoon Horizon Daylight Outside Glazing.
 */
function createArchitecturalDaylightTexture(): THREE.CanvasTexture {
  const w = 1024;
  const h = 512;
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d')!;

  const sky = ctx.createLinearGradient(0, 0, 0, h * 0.72);
  sky.addColorStop(0.0, '#8E99AD');
  sky.addColorStop(0.45, '#BCC3CF');
  sky.addColorStop(0.82, '#E4E2DC');
  sky.addColorStop(1.0, '#F4EFE6');
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, w, h);

  ctx.fillStyle = '#242730';
  ctx.beginPath();
  ctx.moveTo(0, h * 0.68);
  ctx.bezierCurveTo(w * 0.28, h * 0.64, w * 0.64, h * 0.69, w, h * 0.65);
  ctx.lineTo(w, h);
  ctx.lineTo(0, h);
  ctx.closePath();
  ctx.fill();

  const wall = ctx.createLinearGradient(0, h * 0.72, 0, h);
  wall.addColorStop(0, '#262932');
  wall.addColorStop(1, '#12141A');
  ctx.fillStyle = wall;
  ctx.fillRect(0, h * 0.72, w, h * 0.28);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

/**
 * Recessed Architectural Light-Plane Study (Turrell / Monolith Horizon — Neutral Obsidian + Subtle Atmospheric Glow).
 */
function createAmbientGlassArtTexture(): THREE.CanvasTexture {
  const w = 1024;
  const h = 512;
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d')!;

  const upper = ctx.createLinearGradient(0, 0, 0, h * 0.56);
  upper.addColorStop(0.0, '#0B0D12');
  upper.addColorStop(0.55, '#131722');
  upper.addColorStop(0.90, '#222B42');
  upper.addColorStop(1.0, '#3D56A8');
  ctx.fillStyle = upper;
  ctx.fillRect(0, 0, w, h * 0.56);

  const lower = ctx.createLinearGradient(0, h * 0.56, 0, h);
  lower.addColorStop(0.0, '#24314D');
  lower.addColorStop(0.32, '#141822');
  lower.addColorStop(1.0, '#090B0F');
  ctx.fillStyle = lower;
  ctx.fillRect(0, h * 0.56, w, h * 0.44);

  const glow = ctx.createRadialGradient(w * 0.5, h * 0.56, 8, w * 0.5, h * 0.56, w * 0.44);
  glow.addColorStop(0.0, 'rgba(243, 244, 246, 0.34)');
  glow.addColorStop(0.42, 'rgba(130, 175, 240, 0.12)');
  glow.addColorStop(1.0, 'rgba(8, 9, 12, 0.0)');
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
  g.addColorStop(0.0, 'rgba(5, 6, 9, 0.80)');
  g.addColorStop(0.42, 'rgba(5, 6, 9, 0.44)');
  g.addColorStop(0.76, 'rgba(5, 6, 9, 0.12)');
  g.addColorStop(1.0, 'rgba(5, 6, 9, 0.0)');

  ctx.fillStyle = g;
  ctx.fillRect(0, 0, size, size);

  return new THREE.CanvasTexture(canvas);
}

/**
 * Fine Micro-Beaded Matte Polymer Normal Map (Seamless).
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
      const p1 = periodicNoise2D((x / size) * 48, (y / size) * 48, 48);
      const p2 = hash2D(x, y) * 0.16;
      hField[y * size + x] = p1 * 0.52 + p2;
    }
  }

  for (let y = 0; y < size; y++) {
    const yp = (y + 1) % size;
    const ym = (y - 1 + size) % size;
    for (let x = 0; x < size; x++) {
      const xp = (x + 1) % size;
      const xm = (x - 1 + size) % size;
      const dx = (hField[y * size + xp] - hField[y * size + xm]) * 1.25;
      const dy = (hField[yp * size + x] - hField[ym * size + x]) * 1.25;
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
  tex.repeat.set(10, 10);
  tex.anisotropy = 8;
  return tex;
}

/**
 * 512x512 Anti-Aliased Kvadrat-Grade Acoustic Weave (Monolith 01 & Nomad Pro).
 * Calibrated pitch & repeat so it never moirés at medium camera distances.
 */
function createTechnicalAcousticWeaveTextures(): {
  color: THREE.CanvasTexture;
  normal: THREE.CanvasTexture;
} {
  const size = 512;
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

  const pitch = 16;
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
      const botThread = overH ? vThread * 0.42 : hThread * 0.42;
      const height = Math.max(topThread, botThread);
      hMap[y * size + x] = height;

      const isSilverYarn = overH ? gy % 3 === 0 : gx % 3 === 0;
      const baseTone = isSilverYarn ? 96 : 36;
      const lum = Math.max(
        16,
        Math.min(162, Math.round(baseTone * (0.42 + 0.72 * height) + (hash2D(x, y) - 0.5) * 4))
      );
      const i = (y * size + x) * 4;
      cImg.data[i] = Math.round(lum * 0.96);
      cImg.data[i + 1] = Math.round(lum * 0.98);
      cImg.data[i + 2] = Math.min(255, Math.round(lum * 1.04));
      cImg.data[i + 3] = 255;
    }
  }

  for (let y = 0; y < size; y++) {
    const yp = (y + 1) % size;
    const ym = (y - 1 + size) % size;
    for (let x = 0; x < size; x++) {
      const xp = (x + 1) % size;
      const xm = (x - 1 + size) % size;
      const dx = (hMap[y * size + xp] - hMap[y * size + xm]) * 2.0;
      const dy = (hMap[yp * size + x] - hMap[ym * size + x]) * 2.0;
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
  color.repeat.set(8, 8);
  color.colorSpace = THREE.SRGBColorSpace;
  color.anisotropy = 8;

  const normal = new THREE.CanvasTexture(nCanv);
  normal.wrapS = THREE.RepeatWrapping;
  normal.wrapT = THREE.RepeatWrapping;
  normal.repeat.set(8, 8);
  normal.anisotropy = 8;

  return { color, normal };
}

/**
 * 512x512 4-Map CNC Hexagonal Micro-Perforated Speaker Grille (Arc Cinema Bar / Titan 800 / Pulse Go).
 * Physically masks holes to matte black dielectric (roughness = 0.99, metalness = 0.0)
 * while metallic bridges stay satin brushed aluminum (roughness = 0.25, metalness = 0.92).
 */
function createMicroPerforatedGrilleTextures(): {
  color: THREE.CanvasTexture;
  normal: THREE.CanvasTexture;
  roughness: THREE.CanvasTexture;
  metalness: THREE.CanvasTexture;
} {
  const size = 512;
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

  const rCanv = document.createElement('canvas');
  rCanv.width = size;
  rCanv.height = size;
  const rCtx = rCanv.getContext('2d')!;
  const rImg = rCtx.createImageData(size, size);

  const mCanv = document.createElement('canvas');
  mCanv.width = size;
  mCanv.height = size;
  const mCtx = mCanv.getContext('2d')!;
  const mImg = mCtx.createImageData(size, size);

  const cellW = 32;
  const cellH = 32;
  const holeR = 10.2;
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

      // Smooth anti-aliased bevel edge around each punched hole
      const bridgeMask = Math.max(0, Math.min(1, (dist - (holeR - 1.2)) / 2.6));
      hMap[y * size + x] = bridgeMask;

      const i = (y * size + x) * 4;
      const lum = Math.round(10 + bridgeMask * (112 + (hash2D(x, y) - 0.5) * 6));
      cImg.data[i] = Math.round(lum * 0.96);
      cImg.data[i + 1] = Math.round(lum * 0.98);
      cImg.data[i + 2] = Math.min(255, Math.round(lum * 1.03));
      cImg.data[i + 3] = 255;

      // Holes = dead matte void (252), bridges = brushed satin aluminum (66)
      const rv = Math.round(252 - bridgeMask * 186);
      rImg.data[i] = rv;
      rImg.data[i + 1] = rv;
      rImg.data[i + 2] = rv;
      rImg.data[i + 3] = 255;

      // Holes = non-metal cavity (0), bridges = CNC aluminum (236)
      const mv = Math.round(bridgeMask * 236);
      mImg.data[i] = mv;
      mImg.data[i + 1] = mv;
      mImg.data[i + 2] = mv;
      mImg.data[i + 3] = 255;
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
  rCtx.putImageData(rImg, 0, 0);
  mCtx.putImageData(mImg, 0, 0);

  const prep = (c: HTMLCanvasElement, isColor: boolean) => {
    const tex = new THREE.CanvasTexture(c);
    tex.wrapS = THREE.RepeatWrapping;
    tex.wrapT = THREE.RepeatWrapping;
    tex.repeat.set(9, 9);
    tex.anisotropy = 8;
    tex.colorSpace = isColor ? THREE.SRGBColorSpace : THREE.NoColorSpace;
    return tex;
  };

  return {
    color: prep(cCanv, true),
    normal: prep(nCanv, false),
    roughness: prep(rCanv, false),
    metalness: prep(mCanv, false),
  };
}

type ProceduralMapsCache = Omit<
  RoomTextureSet,
  | 'walnutColor'
  | 'walnutNormal'
  | 'walnutRoughness'
  | 'stoneColor'
  | 'stoneNormal'
  | 'stoneRoughness'
  | 'graniteColor'
  | 'graniteNormal'
  | 'graniteRoughness'
  | 'fabricColor'
  | 'fabricNormal'
  | 'fabricRoughness'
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
    oakPlankColor: slateFloor.color,
    oakPlankBump: slateFloor.bump,
    oakPlankRoughness: slateFloor.roughness,
    travertineColor: createCeramicFrostStoneTexture(),
    pietraMarbleColor: createSoftGraphiteStoneTexture(),
    charcoalMineralColor: createMineralPlasterTexture([42, 45, 52], 10),
    warmPlasterColor: createMineralPlasterTexture([220, 218, 213], 10),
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
    perfGrilleRoughness: perf.roughness,
    perfGrilleMetalness: perf.metalness,
  };

  return cachedProceduralMaps;
}

export function useRoomTextures(): RoomTextureSet {
  // Wire all 12 real high-resolution PBR WebP texture maps on disk (including previously unused granite & roughness maps!)
  const raw = useTexture({
    walnutColor: '/textures/walnut/color.webp',
    walnutNormal: '/textures/walnut/normal.webp',
    walnutRoughness: '/textures/walnut/roughness.webp',
    stoneColor: '/textures/stone/color.webp',
    stoneNormal: '/textures/stone/normal.webp',
    stoneRoughness: '/textures/stone/roughness.webp',
    graniteColor: '/textures/granite/color.webp',
    graniteNormal: '/textures/granite/normal.webp',
    graniteRoughness: '/textures/granite/roughness.webp',
    fabricColor: '/textures/fabric/color.webp',
    fabricNormal: '/textures/fabric/normal.webp',
    fabricRoughness: '/textures/fabric/roughness.webp',
  });

  const tiled = useMemo(
    () => ({
      walnutColor: configureTiledMap(raw.walnutColor, 1.8, 1.8, true),
      walnutNormal: configureTiledMap(raw.walnutNormal, 1.8, 1.8, false),
      walnutRoughness: configureTiledMap(raw.walnutRoughness, 1.8, 1.8, false),
      stoneColor: configureTiledMap(raw.stoneColor, 2.2, 2.2, true),
      stoneNormal: configureTiledMap(raw.stoneNormal, 2.2, 2.2, false),
      stoneRoughness: configureTiledMap(raw.stoneRoughness, 2.2, 2.2, false),
      graniteColor: configureTiledMap(raw.graniteColor, 3.2, 3.2, true),
      graniteNormal: configureTiledMap(raw.graniteNormal, 3.2, 3.2, false),
      graniteRoughness: configureTiledMap(raw.graniteRoughness, 3.2, 3.2, false),
      fabricColor: configureTiledMap(raw.fabricColor, 5.2, 5.2, true),
      fabricNormal: configureTiledMap(raw.fabricNormal, 5.2, 5.2, false),
      fabricRoughness: configureTiledMap(raw.fabricRoughness, 5.2, 5.2, false),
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
