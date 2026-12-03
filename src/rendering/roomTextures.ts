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
 * 256x256 Bead-Blasted Anodized Aluminum Micro-Normal & Roughness Maps (Part B Future Product Quality).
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
 * 256x256 Fine Directional Hairline CNC-Brushed Titanium/Alloy Normal & Roughness Maps.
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
 * Satin directional micro-grain roughness map for architectural composite panels.
 */
function createSmokedWalnutRoughnessMap(): THREE.CanvasTexture {
  const w = 512;
  const h = 512;
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  const ctx = c.getContext('2d')!;

  ctx.fillStyle = '#686868';
  ctx.fillRect(0, 0, w, h);

  for (let i = 0; i < 180; i++) {
    const y = (i / 180) * h;
    ctx.strokeStyle = i % 3 === 0 ? 'rgba(130,130,130,0.20)' : 'rgba(84,84,84,0.18)';
    ctx.lineWidth = i % 3 === 0 ? 1.0 : 1.8;
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.lineTo(w, y + Math.sin(i * 0.4) * 1.5);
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
 * Honed Obsidian-Indigo Architectural Terrazzo & Titanium Joint Flooring (Color + Bump + Roughness).
 * Supports ALPHA FUTURE DESIGN SYSTEM (#10152B Obsidian Navy spatial architecture).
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

  ctx.fillStyle = '#0d1226';
  ctx.fillRect(0, 0, w, h);
  bctx.fillStyle = '#808080';
  bctx.fillRect(0, 0, w, h);
  rctx.fillStyle = '#707070';
  rctx.fillRect(0, 0, w, h);

  const slabRows = 4;
  const slabH = h / slabRows;

  for (let r = 0; r < slabRows; r++) {
    const y = r * slabH;
    const jointX = ((r * 389 + 220) % (w - 300)) + 150;
    const segments: [number, number, number][] = [
      [0, jointX - 2, ((r * 19) % 9) - 4],
      [jointX + 2, w - jointX - 2, ((r * 37 + 3) % 9) - 4],
    ];

    for (const [sx, sw, toneShift] of segments) {
      // Deep Obsidian-Indigo honed composite stone slabs (#141C3D .. #1E2A58)
      const baseR = 24 + toneShift;
      const baseG = 33 + Math.round(toneShift * 1.4);
      const baseB = 72 + Math.round(toneShift * 2.5);

      const grad = ctx.createLinearGradient(sx, y, sx + sw, y + slabH);
      grad.addColorStop(0, `rgb(${baseR + 3}, ${baseG + 4}, ${baseB + 7})`);
      grad.addColorStop(0.5, `rgb(${baseR}, ${baseG}, ${baseB})`);
      grad.addColorStop(1, `rgb(${baseR - 2}, ${baseG - 3}, ${baseB - 5})`);
      ctx.fillStyle = grad;
      ctx.fillRect(sx, y, sw, slabH - 2);

      const roughVal = 92 + toneShift * 3;
      rctx.fillStyle = `rgb(${roughVal}, ${roughVal}, ${roughVal})`;
      rctx.fillRect(sx, y, sw, slabH - 2);

      for (let g = 0; g < 68; g++) {
        const gx = sx + ((g * 73 + r * 41) % Math.max(8, sw - 6));
        const gy = y + 4 + ((g * 29 + r * 17) % (slabH - 8));
        const chipR = 1.1 + (g % 3) * 0.7;
        ctx.fillStyle =
          g % 4 === 0
            ? 'rgba(130, 165, 235, 0.085)'
            : 'rgba(11, 15, 34, 0.14)';
        ctx.beginPath();
        ctx.arc(gx, gy, chipR, 0, Math.PI * 2);
        ctx.fill();

        bctx.fillStyle = g % 2 === 0 ? 'rgba(116,116,116,0.22)' : 'rgba(142,142,142,0.18)';
        bctx.fillRect(sx, gy, sw, 1);
      }
    }

    // Precision milled titanium architectural slab seam
    ctx.fillStyle = '#090d1d';
    ctx.fillRect(0, y + slabH - 2.5, w, 2.5);
    ctx.fillRect(jointX - 1.5, y, 2.5, slabH);
    ctx.fillStyle = 'rgba(88, 120, 212, 0.30)';
    ctx.fillRect(0, y + slabH - 1, w, 0.8);

    bctx.fillStyle = '#2a2a2a';
    bctx.fillRect(0, y + slabH - 2.5, w, 2.5);
    bctx.fillRect(jointX - 1.5, y, 2.5, slabH);

    rctx.fillStyle = '#c2c2c2';
    rctx.fillRect(0, y + slabH - 2.5, w, 2.5);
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
 * Sculpted Technical Indigo-Slate & Frost Acoustic Lounge Rug (512x512 Color + Fiber Bump).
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
      const isAccentLine = edgeDist >= 0.032 && edgeDist <= 0.037;
      const inBorder = edgeDist < 0.032 ? 0.78 : isAccentLine ? 1.44 : 1.0;

      const lum =
        (46 + (cloud - 0.5) * 16 + (weftSlub - 0.5) * 9 + (warpSlub - 0.5) * 6 + (tuft - 0.5) * 7) *
        inBorder;

      const idx = (y * size + x) * 4;
      d[idx] = Math.max(18, Math.min(170, Math.round(lum * 0.76)));
      d[idx + 1] = Math.max(24, Math.min(188, Math.round(lum * 0.98)));
      d[idx + 2] = Math.max(48, Math.min(234, Math.round(lum * 1.68)));
      d[idx + 3] = 255;

      const bv = Math.max(88, Math.min(172, Math.round(128 + (weftSlub - 0.5) * 30 + (tuft - 0.5) * 24)));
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
 * Honed Ceramic-Frost Architectural Composite Stone (#D2DCF0) for Future Plinths & Slabs.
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
      const strata = fbm2D(x * 0.008, y * 0.024 + Math.sin(x * 0.01) * 0.3, 4);
      const grain = hash2D(x, y);
      const v = 200 + (strata - 0.5) * 24 + (grain - 0.5) * 6;
      const i = (y * w + x) * 4;
      d[i] = Math.max(150, Math.min(242, Math.round(v * 0.94)));
      d[i + 1] = Math.max(160, Math.min(246, Math.round(v * 0.98)));
      d[i + 2] = Math.max(178, Math.min(254, Math.round(v * 1.05)));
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
 * Honed Deep Sapphire-Obsidian Architectural Stone w/ Subtle Cyan-Silver Mineral Veins.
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
      d[i] = Math.max(15, Math.round(v * 0.76));
      d[i + 1] = Math.max(21, Math.round(v * 0.98));
      d[i + 2] = Math.max(44, Math.round(v * 1.82));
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
      v % 3 === 0 ? 'rgba(120, 205, 232, 0.09)' : 'rgba(130, 150, 225, 0.06)';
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
 * Satin Architectural Polymer-Mineral Panel Surface.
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
      const shift = m * variance + micro * 3.0;
      const i = (y * size + x) * 4;
      d[i] = Math.max(8, Math.min(240, Math.round(baseRgb[0] + shift * 0.75)));
      d[i + 1] = Math.max(10, Math.min(242, Math.round(baseRgb[1] + shift * 0.90)));
      d[i + 2] = Math.max(18, Math.min(248, Math.round(baseRgb[2] + shift * 1.15)));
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
 * Woven Technical Ultramarine-Indigo Acoustic Textile.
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
      const twill = ((x + y) % 3 === 0 ? 5 : -3) + (hash2D(x, y) - 0.5) * 7;
      const cloud = (valueNoise2D(x * 0.08, y * 0.08) - 0.5) * 8;
      const i = (y * size + x) * 4;
      d[i] = Math.max(14, Math.round(28 + twill * 0.7 + cloud));
      d[i + 1] = Math.max(20, Math.round(38 + twill * 0.85 + cloud));
      d[i + 2] = Math.max(42, Math.round(82 + twill * 1.2 + cloud));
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
 * Futuristic Twilight Horizon Outside West Architectural Light-Veil Glazing.
 */
function createArchitecturalDaylightTexture(): THREE.CanvasTexture {
  const w = 1024;
  const h = 512;
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d')!;

  const sky = ctx.createLinearGradient(0, 0, 0, h * 0.72);
  sky.addColorStop(0.0, '#0c122c');
  sky.addColorStop(0.42, '#1d2d6e');
  sky.addColorStop(0.78, '#3854d4');
  sky.addColorStop(0.94, '#50d9e8');
  sky.addColorStop(1.0, '#c8ecf4');
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, w, h);

  ctx.fillStyle = '#111836';
  ctx.beginPath();
  ctx.moveTo(0, h * 0.68);
  ctx.bezierCurveTo(w * 0.28, h * 0.64, w * 0.66, h * 0.69, w, h * 0.63);
  ctx.lineTo(w, h);
  ctx.lineTo(0, h);
  ctx.closePath();
  ctx.fill();

  const wall = ctx.createLinearGradient(0, h * 0.72, 0, h);
  wall.addColorStop(0, '#162048');
  wall.addColorStop(1, '#0b1024');
  ctx.fillStyle = wall;
  ctx.fillRect(0, h * 0.72, w, h * 0.28);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

/**
 * Integrated Spatial Acoustic Field Display — Sculptural Ultramarine, Ion Cyan & Violet Light Horizon.
 */
function createAmbientGlassArtTexture(): THREE.CanvasTexture {
  const w = 1024;
  const h = 512;
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d')!;

  const bg = ctx.createLinearGradient(0, 0, w, h);
  bg.addColorStop(0.0, '#090d1f');
  bg.addColorStop(0.52, '#11193b');
  bg.addColorStop(1.0, '#0b1026');
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, w, h);

  const aura1 = ctx.createRadialGradient(w * 0.36, h * 0.54, 10, w * 0.36, h * 0.54, w * 0.42);
  aura1.addColorStop(0.0, 'rgba(64, 92, 255, 0.46)');
  aura1.addColorStop(0.55, 'rgba(80, 217, 232, 0.16)');
  aura1.addColorStop(1.0, 'rgba(16, 21, 43, 0.0)');
  ctx.fillStyle = aura1;
  ctx.fillRect(0, 0, w, h);

  const aura2 = ctx.createRadialGradient(w * 0.70, h * 0.46, 10, w * 0.70, h * 0.46, w * 0.36);
  aura2.addColorStop(0.0, 'rgba(152, 117, 255, 0.38)');
  aura2.addColorStop(1.0, 'rgba(16, 21, 43, 0.0)');
  ctx.fillStyle = aura2;
  ctx.fillRect(0, 0, w, h);

  const ribbons: [string, number, number, number][] = [
    ['rgba(80, 217, 232, 0.62)', 0.54, 34, 0.0065],
    ['rgba(64, 92, 255, 0.68)', 0.56, 46, 0.0052],
    ['rgba(152, 117, 255, 0.52)', 0.52, 28, 0.0078],
    ['rgba(232, 236, 245, 0.36)', 0.55, 18, 0.0092],
  ];

  for (const [stroke, yFrac, amp, freq] of ribbons) {
    ctx.strokeStyle = stroke;
    ctx.lineWidth = 2.0;
    ctx.beginPath();
    for (let x = 0; x <= w; x += 8) {
      const env = Math.sin((x / w) * Math.PI);
      const y =
        h * yFrac +
        Math.sin(x * freq) * amp * env +
        Math.cos(x * freq * 1.7 + 1.1) * (amp * 0.38) * env;
      if (x === 0) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    }
    ctx.stroke();
  }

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
  g.addColorStop(0.0, 'rgba(5, 8, 22, 0.86)');
  g.addColorStop(0.42, 'rgba(5, 8, 22, 0.50)');
  g.addColorStop(0.76, 'rgba(5, 8, 22, 0.15)');
  g.addColorStop(1.0, 'rgba(5, 8, 22, 0.0)');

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
    charcoalMineralColor: createMineralPlasterTexture([24, 32, 66], 10),
    warmPlasterColor: createMineralPlasterTexture([32, 43, 86], 12),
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
