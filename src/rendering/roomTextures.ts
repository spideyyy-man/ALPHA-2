import { useEffect, useMemo } from 'react';
import * as THREE from 'three';
import { useTexture } from '@react-three/drei';

export interface RoomTextureSet {
  walnutColor: THREE.Texture;
  walnutNormal: THREE.Texture;
  stoneColor: THREE.Texture;
  stoneNormal: THREE.Texture;
  fabricColor: THREE.Texture;
  fabricNormal: THREE.Texture;
  oakPlankColor: THREE.CanvasTexture;
  oakPlankBump: THREE.CanvasTexture;
  oakPlankRoughness: THREE.CanvasTexture;
  travertineColor: THREE.CanvasTexture;
  pietraMarbleColor: THREE.CanvasTexture;
  northLimewashColor: THREE.CanvasTexture;
  eastSandstoneColor: THREE.CanvasTexture;
  rugWeaveColor: THREE.CanvasTexture;
  daylightBackdrop: THREE.CanvasTexture;
  ambientGlassArt: THREE.CanvasTexture;
  contactShadowDisc: THREE.CanvasTexture;
  anodizedMicroNormal: THREE.DataTexture;
  brushedAlloyNormal: THREE.DataTexture;
  driverConeNormal: THREE.DataTexture;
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
  clone.anisotropy = 4;
  clone.colorSpace = isColor ? THREE.SRGBColorSpace : THREE.NoColorSpace;
  clone.needsUpdate = true;
  return clone;
}

function createAnodizedMicroNormal(): THREE.DataTexture {
  const size = 128;
  const data = new Uint8Array(size * size * 4);
  let seed = 1337;
  const rand = () => {
    seed = (seed * 16807) % 2147483647;
    return (seed - 1) / 2147483646;
  };

  for (let i = 0; i < size * size; i++) {
    const nx = (rand() - 0.5) * 20;
    const ny = (rand() - 0.5) * 20;
    data[i * 4] = Math.max(0, Math.min(255, Math.round(128 + nx)));
    data[i * 4 + 1] = Math.max(0, Math.min(255, Math.round(128 + ny)));
    data[i * 4 + 2] = 252;
    data[i * 4 + 3] = 255;
  }

  const tex = new THREE.DataTexture(data, size, size, THREE.RGBAFormat);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(16, 16);
  tex.needsUpdate = true;
  return tex;
}

function createBrushedAlloyNormal(): THREE.DataTexture {
  const size = 128;
  const data = new Uint8Array(size * size * 4);

  for (let y = 0; y < size; y++) {
    const groove = Math.sin(y * 1.45) * 13 + Math.cos(y * 3.7) * 7;
    for (let x = 0; x < size; x++) {
      const idx = (y * size + x) * 4;
      const jitter = (((x * 73 + y * 31) & 15) - 7.5) * 0.85;
      data[idx] = Math.round(128 + jitter * 0.4);
      data[idx + 1] = Math.max(0, Math.min(255, Math.round(128 + groove + jitter)));
      data[idx + 2] = 251;
      data[idx + 3] = 255;
    }
  }

  const tex = new THREE.DataTexture(data, size, size, THREE.RGBAFormat);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(9, 9);
  tex.needsUpdate = true;
  return tex;
}

function createDriverConeNormal(): THREE.DataTexture {
  const size = 128;
  const data = new Uint8Array(size * size * 4);
  const half = size * 0.5;

  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) {
      const dx = (x - half) / half;
      const dy = (y - half) / half;
      const r = Math.sqrt(dx * dx + dy * dy) + 0.0001;
      const wave = Math.sin(r * 46) * 15;
      const idx = (y * size + x) * 4;
      data[idx] = Math.round(128 + (dx / r) * wave);
      data[idx + 1] = Math.round(128 + (dy / r) * wave);
      data[idx + 2] = 249;
      data[idx + 3] = 255;
    }
  }

  const tex = new THREE.DataTexture(data, size, size, THREE.RGBAFormat);
  tex.wrapS = THREE.ClampToEdgeWrapping;
  tex.wrapT = THREE.ClampToEdgeWrapping;
  tex.needsUpdate = true;
  return tex;
}

/**
 * Rich Smoked European Oak wide-plank architectural timber flooring.
 * Warm smoked umber/oak tones (#3B2D22..#4D3B2D) with realistic plank variation,
 * subtle cathedral grain lines, V-groove seams, and satin oil roughness variation.
 */
function createSmokedOakPlankTextures(): {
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

  ctx.fillStyle = '#221913';
  ctx.fillRect(0, 0, w, h);
  bctx.fillStyle = '#808080';
  bctx.fillRect(0, 0, w, h);
  rctx.fillStyle = '#929292';
  rctx.fillRect(0, 0, w, h);

  const plankRows = 8;
  const plankH = h / plankRows;

  for (let r = 0; r < plankRows; r++) {
    const y = r * plankH;
    const jointX = ((r * 317 + 140) % (w - 220)) + 110;
    const segments: [number, number, number][] = [
      [0, jointX - 2, ((r * 19) % 13) - 6],
      [jointX + 2, w - jointX - 2, ((r * 37 + 7) % 13) - 6],
    ];

    for (const [sx, sw, toneShift] of segments) {
      const baseR = 46 + toneShift;
      const baseG = 33 + Math.round(toneShift * 0.75);
      const baseB = 24 + Math.round(toneShift * 0.55);

      const grad = ctx.createLinearGradient(sx, y, sx + sw, y + plankH);
      grad.addColorStop(0, `rgb(${baseR + 3}, ${baseG + 2}, ${baseB + 1})`);
      grad.addColorStop(0.5, `rgb(${baseR}, ${baseG}, ${baseB})`);
      grad.addColorStop(1, `rgb(${baseR - 4}, ${baseG - 3}, ${baseB - 2})`);
      ctx.fillStyle = grad;
      ctx.fillRect(sx, y, sw, plankH - 2.5);

      const roughVal = 128 + toneShift * 2;
      rctx.fillStyle = `rgb(${roughVal}, ${roughVal}, ${roughVal})`;
      rctx.fillRect(sx, y, sw, plankH - 2.5);

      // Cathedral & linear smoked oak woodgrain fibers
      for (let g = 0; g < 44; g++) {
        const gy = y + 3 + ((g * 17 + r * 11) % (plankH - 7));
        const waveAmp = 1.4 + (g % 4) * 0.8;
        const isDarkPore = g % 3 !== 0;
        ctx.strokeStyle = isDarkPore
          ? `rgba(28, 19, 13, ${0.07 + (g % 4) * 0.02})`
          : `rgba(112, 86, 65, ${0.045 + (g % 3) * 0.015})`;
        ctx.lineWidth = isDarkPore ? 1.1 : 1.5;
        ctx.beginPath();
        ctx.moveTo(sx, gy);
        ctx.bezierCurveTo(
          sx + sw * 0.33,
          gy + waveAmp,
          sx + sw * 0.66,
          gy - waveAmp,
          sx + sw,
          gy + waveAmp * 0.4
        );
        ctx.stroke();

        bctx.fillStyle = isDarkPore ? 'rgba(105,105,105,0.28)' : 'rgba(148,148,148,0.22)';
        bctx.fillRect(sx, gy, sw, 1);
      }
    }

    // Crisp V-groove bevel between wide planks
    ctx.fillStyle = '#18110c';
    ctx.fillRect(0, y + plankH - 2.5, w, 2.5);
    ctx.fillRect(jointX - 2, y, 3, plankH);

    bctx.fillStyle = '#242424';
    bctx.fillRect(0, y + plankH - 2.5, w, 2.5);
    bctx.fillRect(jointX - 2, y, 3, plankH);

    rctx.fillStyle = '#dcdcdc';
    rctx.fillRect(0, y + plankH - 2.5, w, 2.5);
  }

  const configure = (c: HTMLCanvasElement, isColor: boolean) => {
    const t = new THREE.CanvasTexture(c);
    t.wrapS = THREE.RepeatWrapping;
    t.wrapT = THREE.RepeatWrapping;
    t.repeat.set(3.4, 3.4);
    t.anisotropy = 4;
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
 * Honed Italian Roman Travertine texture (#C4B8A7 warm stone strata & subtle mineral veins).
 */
function createRomanTravertineTexture(): THREE.CanvasTexture {
  const w = 512;
  const h = 512;
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d')!;

  const base = ctx.createLinearGradient(0, 0, w, h);
  base.addColorStop(0, '#c7bcac');
  base.addColorStop(0.5, '#bdb1a0');
  base.addColorStop(1, '#c9bfb0');
  ctx.fillStyle = base;
  ctx.fillRect(0, 0, w, h);

  for (let i = 0; i < 95; i++) {
    const y = (i / 95) * h;
    const isLight = i % 3 === 0;
    ctx.strokeStyle = isLight
      ? `rgba(226, 218, 205, ${0.12 + (i % 4) * 0.04})`
      : `rgba(146, 133, 117, ${0.09 + (i % 5) * 0.03})`;
    ctx.lineWidth = 1.5 + (i % 5) * 1.2;
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.bezierCurveTo(
      w * 0.3,
      y + Math.sin(i * 0.9) * 8,
      w * 0.7,
      y - Math.cos(i * 0.7) * 8,
      w,
      y + Math.sin(i * 0.5) * 5
    );
    ctx.stroke();
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(1.6, 1.6);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 4;
  return tex;
}

/**
 * Hand-troweled architectural mineral limewash plaster texture to eliminate CG flat-color walls.
 */
function createLimewashPlasterTexture(
  baseHex: string,
  lightRgb: [number, number, number],
  darkRgb: [number, number, number]
): THREE.CanvasTexture {
  const size = 512;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d')!;

  ctx.fillStyle = baseHex;
  ctx.fillRect(0, 0, size, size);

  let seed = 4219;
  const rand = () => {
    seed = (seed * 16807) % 2147483647;
    return (seed - 1) / 2147483646;
  };

  // Soft cloudy trowel sweeps
  for (let i = 0; i < 160; i++) {
    const cx = rand() * size;
    const cy = rand() * size;
    const rad = 36 + rand() * 95;
    const g = ctx.createRadialGradient(cx, cy, 4, cx, cy, rad);
    const useLight = i % 2 === 0;
    const [r, gr, b] = useLight ? lightRgb : darkRgb;
    g.addColorStop(0, `rgba(${r}, ${gr}, ${b}, 0.055)`);
    g.addColorStop(1, `rgba(${r}, ${gr}, ${b}, 0)`);
    ctx.fillStyle = g;
    ctx.fillRect(cx - rad, cy - rad, rad * 2, rad * 2);
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(2.0, 1.4);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

/**
 * Tactile woven raw-wool & oatmeal-jute architectural rug with dark espresso-linen border.
 */
function createWovenWoolRugTexture(): THREE.CanvasTexture {
  const size = 512;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d')!;

  ctx.fillStyle = '#534a41';
  ctx.fillRect(0, 0, size, size);

  for (let y = 0; y < size; y += 2) {
    for (let x = 0; x < size; x += 4) {
      const n = ((x * 37 + y * 23) ^ (x * y)) & 15;
      const v = 76 + n;
      ctx.fillStyle = `rgb(${v + 7}, ${v + 1}, ${v - 6})`;
      ctx.fillRect(x, y, 3, 1.6);
    }
  }

  // Tailored dark espresso-linen architectural border
  ctx.strokeStyle = 'rgba(28, 22, 18, 0.78)';
  ctx.lineWidth = 12;
  ctx.strokeRect(10, 10, size - 20, size - 20);

  ctx.strokeStyle = 'rgba(152, 140, 124, 0.22)';
  ctx.lineWidth = 1.5;
  ctx.strokeRect(20, 20, size - 40, size - 40);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 4;
  return tex;
}

/**
 * Veined Dark Pietra Grey architectural marble texture for hearth wall & cantilevered bench.
 */
function createPietraMarbleTexture(): THREE.CanvasTexture {
  const size = 512;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d')!;

  const g = ctx.createLinearGradient(0, 0, size, size);
  g.addColorStop(0, '#222427');
  g.addColorStop(0.5, '#1b1d20');
  g.addColorStop(1, '#25272a');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, size, size);

  let seed = 8821;
  const rand = () => {
    seed = (seed * 16807) % 2147483647;
    return (seed - 1) / 2147483646;
  };

  // Delicate natural mineral calcite veins
  for (let v = 0; v < 18; v++) {
    ctx.strokeStyle =
      v % 3 === 0 ? 'rgba(182, 176, 166, 0.16)' : 'rgba(130, 128, 124, 0.09)';
    ctx.lineWidth = v % 4 === 0 ? 1.4 : 0.8;
    ctx.beginPath();
    let x = rand() * size;
    let y = 0;
    ctx.moveTo(x, y);
    for (let s = 1; s <= 8; s++) {
      x += (rand() - 0.46) * 58;
      y = (s / 8) * size;
      ctx.lineTo(x, y);
    }
    ctx.stroke();
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(1.5, 1.5);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 4;
  return tex;
}

/**
 * Late-afternoon architectural landscape outside West floor-to-ceiling glazing.
 */
function createArchitecturalDaylightTexture(): THREE.CanvasTexture {
  const w = 1024;
  const h = 512;
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d')!;

  const sky = ctx.createLinearGradient(0, 0, 0, h * 0.72);
  sky.addColorStop(0.0, '#7c8c96');
  sky.addColorStop(0.42, '#a9b5bc');
  sky.addColorStop(0.78, '#d4d2cb');
  sky.addColorStop(1.0, '#e6e0d5');
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, w, h);

  // Soft distant hillside & evergreen silhouette
  ctx.fillStyle = '#333b3b';
  ctx.beginPath();
  ctx.moveTo(0, h * 0.68);
  ctx.bezierCurveTo(w * 0.28, h * 0.62, w * 0.64, h * 0.69, w, h * 0.63);
  ctx.lineTo(w, h);
  ctx.lineTo(0, h);
  ctx.closePath();
  ctx.fill();

  // Closer architectural garden wall / honed stone terrace parapet
  const terrace = ctx.createLinearGradient(0, h * 0.75, 0, h);
  terrace.addColorStop(0, '#2a2d2f');
  terrace.addColorStop(1, '#16181a');
  ctx.fillStyle = terrace;
  ctx.fillRect(0, h * 0.75, w, h * 0.25);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

/**
 * Subtle smoked architectural glass display surface (avoids an unplugged dead-black rectangle).
 */
function createAmbientGlassArtTexture(): THREE.CanvasTexture {
  const w = 1024;
  const h = 512;
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d')!;

  // Sugimoto-inspired serene architectural twilight seascape / tonal mineral study
  const sky = ctx.createLinearGradient(0, 0, 0, h * 0.56);
  sky.addColorStop(0.0, '#1e2022');
  sky.addColorStop(0.55, '#34322e');
  sky.addColorStop(0.88, '#5a5248');
  sky.addColorStop(1.0, '#726659');
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, w, h * 0.56);

  const sea = ctx.createLinearGradient(0, h * 0.56, 0, h);
  sea.addColorStop(0.0, '#3e3933');
  sea.addColorStop(0.28, '#232221');
  sea.addColorStop(0.75, '#151617');
  sea.addColorStop(1.0, '#0e0f11');
  ctx.fillStyle = sea;
  ctx.fillRect(0, h * 0.56, w, h * 0.44);

  // Subtle horizontal tonal ripples across the lower water/mineral plane
  for (let i = 0; i < 48; i++) {
    const ry = h * 0.565 + (i / 48) * (h * 0.40);
    const alpha = Math.max(0.01, 0.08 * (1 - i / 48));
    ctx.fillStyle = `rgba(186, 174, 158, ${alpha})`;
    ctx.fillRect(w * (0.08 + (i % 5) * 0.03), ry, w * (0.84 - (i % 5) * 0.06), 1.2);
  }

  // Soft museum glass diagonal window reflection
  const sheen = ctx.createLinearGradient(0, 0, w * 0.6, h);
  sheen.addColorStop(0.0, 'rgba(230, 234, 238, 0.075)');
  sheen.addColorStop(0.38, 'rgba(230, 234, 238, 0.018)');
  sheen.addColorStop(0.7, 'rgba(0, 0, 0, 0)');
  ctx.fillStyle = sheen;
  ctx.fillRect(0, 0, w, h);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function createContactShadowTexture(): THREE.CanvasTexture {
  const size = 128;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d')!;

  const g = ctx.createRadialGradient(
    size * 0.5,
    size * 0.5,
    size * 0.05,
    size * 0.5,
    size * 0.5,
    size * 0.5
  );
  g.addColorStop(0.0, 'rgba(8, 9, 10, 0.78)');
  g.addColorStop(0.45, 'rgba(8, 9, 10, 0.42)');
  g.addColorStop(0.78, 'rgba(8, 9, 10, 0.12)');
  g.addColorStop(1.0, 'rgba(8, 9, 10, 0.0)');

  ctx.fillStyle = g;
  ctx.fillRect(0, 0, size, size);

  return new THREE.CanvasTexture(canvas);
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

  const textures = useMemo<RoomTextureSet>(() => {
    const oak = createSmokedOakPlankTextures();
    return {
      walnutColor: configureTiledMap(raw.walnutColor, 2.2, 2.2, true),
      walnutNormal: configureTiledMap(raw.walnutNormal, 2.2, 2.2, false),
      stoneColor: configureTiledMap(raw.stoneColor, 2.2, 2.2, true),
      stoneNormal: configureTiledMap(raw.stoneNormal, 2.2, 2.2, false),
      fabricColor: configureTiledMap(raw.fabricColor, 6.0, 6.0, true),
      fabricNormal: configureTiledMap(raw.fabricTrueNormal, 6.0, 6.0, false),
      oakPlankColor: oak.color,
      oakPlankBump: oak.bump,
      oakPlankRoughness: oak.roughness,
      travertineColor: createRomanTravertineTexture(),
      pietraMarbleColor: createPietraMarbleTexture(),
      northLimewashColor: createLimewashPlasterTexture(
        '#2b2c2d',
        [68, 69, 70],
        [24, 25, 26]
      ),
      eastSandstoneColor: createLimewashPlasterTexture(
        '#564f46',
        [114, 106, 95],
        [52, 47, 42]
      ),
      rugWeaveColor: createWovenWoolRugTexture(),
      daylightBackdrop: createArchitecturalDaylightTexture(),
      ambientGlassArt: createAmbientGlassArtTexture(),
      contactShadowDisc: createContactShadowTexture(),
      anodizedMicroNormal: createAnodizedMicroNormal(),
      brushedAlloyNormal: createBrushedAlloyNormal(),
      driverConeNormal: createDriverConeNormal(),
    };
  }, [raw]);

  useEffect(() => {
    return () => {
      Object.values(textures).forEach((tex) => tex.dispose());
    };
  }, [textures]);

  return textures;
}
