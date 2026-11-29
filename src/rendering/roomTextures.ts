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
  ashPlankColor: THREE.CanvasTexture;
  ashPlankBump: THREE.CanvasTexture;
  rugWeaveColor: THREE.CanvasTexture;
  daylightBackdrop: THREE.CanvasTexture;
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

/**
 * High-frequency isotropic bead-blasted anodized aluminum micro-normal map.
 * Breaks up synthetic CG highlights into physically convincing satin metal rolloff.
 */
function createAnodizedMicroNormal(): THREE.DataTexture {
  const size = 128;
  const data = new Uint8Array(size * size * 4);
  let seed = 1337;
  const rand = () => {
    seed = (seed * 16807) % 2147483647;
    return (seed - 1) / 2147483646;
  };

  for (let i = 0; i < size * size; i++) {
    const nx = (rand() - 0.5) * 22;
    const ny = (rand() - 0.5) * 22;
    data[i * 4] = Math.max(0, Math.min(255, Math.round(128 + nx)));
    data[i * 4 + 1] = Math.max(0, Math.min(255, Math.round(128 + ny)));
    data[i * 4 + 2] = 252;
    data[i * 4 + 3] = 255;
  }

  const tex = new THREE.DataTexture(data, size, size, THREE.RGBAFormat);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(14, 14);
  tex.needsUpdate = true;
  return tex;
}

/**
 * Fine directional CNC lathe / brushed stainless & titanium micro-normal map.
 */
function createBrushedAlloyNormal(): THREE.DataTexture {
  const size = 128;
  const data = new Uint8Array(size * size * 4);

  for (let y = 0; y < size; y++) {
    const groove = Math.sin(y * 1.45) * 14 + Math.cos(y * 3.7) * 8;
    for (let x = 0; x < size; x++) {
      const idx = (y * size + x) * 4;
      const jitter = (((x * 73 + y * 31) & 15) - 7.5) * 0.9;
      data[idx] = Math.round(128 + jitter * 0.4);
      data[idx + 1] = Math.max(0, Math.min(255, Math.round(128 + groove + jitter)));
      data[idx + 2] = 250;
      data[idx + 3] = 255;
    }
  }

  const tex = new THREE.DataTexture(data, size, size, THREE.RGBAFormat);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(8, 8);
  tex.needsUpdate = true;
  return tex;
}

/**
 * Pressed carbon-mineral transducer cone micro-groove normal map.
 */
function createDriverConeNormal(): THREE.DataTexture {
  const size = 128;
  const data = new Uint8Array(size * size * 4);
  const half = size * 0.5;

  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) {
      const dx = (x - half) / half;
      const dy = (y - half) / half;
      const r = Math.sqrt(dx * dx + dy * dy) + 0.0001;
      const wave = Math.sin(r * 46) * 16;
      const idx = (y * size + x) * 4;
      data[idx] = Math.round(128 + (dx / r) * wave);
      data[idx + 1] = Math.round(128 + (dy / r) * wave);
      data[idx + 2] = 248;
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
 * Muted architectural smoked-ash wide-plank timber floor (cool mineral-taupe, zero orange/brown mud).
 */
function createSmokedAshPlankTextures(): {
  color: THREE.CanvasTexture;
  bump: THREE.CanvasTexture;
} {
  const w = 512;
  const h = 512;

  const colorCanvas = document.createElement('canvas');
  colorCanvas.width = w;
  colorCanvas.height = h;
  const ctx = colorCanvas.getContext('2d')!;

  const bumpCanvas = document.createElement('canvas');
  bumpCanvas.width = w;
  bumpCanvas.height = h;
  const bctx = bumpCanvas.getContext('2d')!;

  ctx.fillStyle = '#26292a';
  ctx.fillRect(0, 0, w, h);
  bctx.fillStyle = '#888888';
  bctx.fillRect(0, 0, w, h);

  const plankRows = 7;
  const plankH = h / plankRows;

  for (let r = 0; r < plankRows; r++) {
    const y = r * plankH;
    const delta = ((r * 29) % 11) - 5;
    const baseR = 52 + delta;
    const baseG = 54 + delta;
    const baseB = 53 + delta;

    ctx.fillStyle = `rgb(${baseR}, ${baseG}, ${baseB})`;
    ctx.fillRect(0, y, w, plankH - 1.5);

    for (let g = 0; g < 24; g++) {
      const gy = y + 2 + ((g * 21 + r * 9) % (plankH - 4));
      const alpha = 0.035 + ((g % 3) * 0.014);
      ctx.fillStyle =
        g % 2 === 0
          ? `rgba(24, 28, 30, ${alpha})`
          : `rgba(116, 118, 114, ${alpha * 0.65})`;
      ctx.fillRect(0, gy, w, 1.1);

      bctx.fillStyle = g % 2 === 0 ? 'rgba(118,118,118,0.3)' : 'rgba(144,144,144,0.25)';
      bctx.fillRect(0, gy, w, 1);
    }

    // Subtle micro-bevel seam between wide planks
    ctx.fillStyle = '#191d1f';
    ctx.fillRect(0, y + plankH - 1.5, w, 1.5);
    bctx.fillStyle = '#303030';
    bctx.fillRect(0, y + plankH - 1.5, w, 1.5);

    const jointX = ((r * 181 + 72) % (w - 90)) + 45;
    ctx.fillStyle = '#1b2022';
    ctx.fillRect(jointX, y, 1.5, plankH);
  }

  const color = new THREE.CanvasTexture(colorCanvas);
  color.wrapS = THREE.RepeatWrapping;
  color.wrapT = THREE.RepeatWrapping;
  color.repeat.set(4.0, 4.0);
  color.anisotropy = 4;
  color.colorSpace = THREE.SRGBColorSpace;

  const bump = new THREE.CanvasTexture(bumpCanvas);
  bump.wrapS = THREE.RepeatWrapping;
  bump.wrapT = THREE.RepeatWrapping;
  bump.repeat.set(4.0, 4.0);
  bump.anisotropy = 4;

  return { color, bump };
}

/**
 * Warm-stone Kvadrat wool bouclé area rug (#8E8B83 / #D9D7D0 family) for architectural tonal contrast.
 */
function createWarmStoneRugTexture(): THREE.CanvasTexture {
  const size = 512;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d')!;

  ctx.fillStyle = '#75726b';
  ctx.fillRect(0, 0, size, size);

  for (let y = 0; y < size; y += 3) {
    for (let x = 0; x < size; x += 4) {
      const n = ((x * 31 + y * 17) ^ (x * y)) & 15;
      const v = 108 + n;
      ctx.fillStyle = `rgb(${v + 2}, ${v + 1}, ${v - 3})`;
      ctx.fillRect(x, y, 3, 2);
    }
  }

  ctx.strokeStyle = 'rgba(62, 60, 56, 0.45)';
  ctx.lineWidth = 8;
  ctx.strokeRect(16, 16, size - 32, size - 32);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 4;
  return tex;
}

/**
 * Serene overcast Nordic architectural horizon outside West glazing (#84999B -> #D9D7D0 -> #293236).
 */
function createNordicDaylightTexture(): THREE.CanvasTexture {
  const w = 1024;
  const h = 512;
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d')!;

  const sky = ctx.createLinearGradient(0, 0, 0, h * 0.74);
  sky.addColorStop(0.0, '#5a6d73');
  sky.addColorStop(0.45, '#84999b');
  sky.addColorStop(0.82, '#c5c8c4');
  sky.addColorStop(1.0, '#dcdad3');
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, w, h);

  // Soft distant coastal fjord / hillside silhouette
  ctx.fillStyle = '#384347';
  ctx.beginPath();
  ctx.moveTo(0, h * 0.70);
  ctx.bezierCurveTo(w * 0.28, h * 0.65, w * 0.62, h * 0.71, w, h * 0.66);
  ctx.lineTo(w, h);
  ctx.lineTo(0, h);
  ctx.closePath();
  ctx.fill();

  // Exterior honed slate terrace parapet
  const terrace = ctx.createLinearGradient(0, h * 0.76, 0, h);
  terrace.addColorStop(0, '#293236');
  terrace.addColorStop(1, '#151b1e');
  ctx.fillStyle = terrace;
  ctx.fillRect(0, h * 0.76, w, h * 0.24);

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
  g.addColorStop(0.0, 'rgba(12, 16, 18, 0.72)');
  g.addColorStop(0.45, 'rgba(12, 16, 18, 0.38)');
  g.addColorStop(0.78, 'rgba(12, 16, 18, 0.10)');
  g.addColorStop(1.0, 'rgba(12, 16, 18, 0.0)');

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
    fabricNormal: '/textures/fabric/roughness.webp',
    fabricTrueNormal: '/textures/fabric/normal.webp',
  });

  const textures = useMemo<RoomTextureSet>(() => {
    const ash = createSmokedAshPlankTextures();
    return {
      walnutColor: configureTiledMap(raw.walnutColor, 2.2, 2.2, true),
      walnutNormal: configureTiledMap(raw.walnutNormal, 2.2, 2.2, false),
      stoneColor: configureTiledMap(raw.stoneColor, 2.2, 2.2, true),
      stoneNormal: configureTiledMap(raw.stoneNormal, 2.2, 2.2, false),
      fabricColor: configureTiledMap(raw.fabricColor, 6.0, 6.0, true),
      fabricNormal: configureTiledMap(raw.fabricTrueNormal, 6.0, 6.0, false),
      ashPlankColor: ash.color,
      ashPlankBump: ash.bump,
      rugWeaveColor: createWarmStoneRugTexture(),
      daylightBackdrop: createNordicDaylightTexture(),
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
