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
  fabricColor: THREE.Texture;
  fabricNormal: THREE.Texture;
  fabricRoughness: THREE.Texture;
  oakPlankColor: THREE.CanvasTexture;
  oakPlankBump: THREE.CanvasTexture;
  rugWeaveColor: THREE.CanvasTexture;
  duskBackdrop: THREE.CanvasTexture;
  contactShadowDisc: THREE.CanvasTexture;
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

function createSmokedOakPlankTextures(): {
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

  ctx.fillStyle = '#251b14';
  ctx.fillRect(0, 0, w, h);
  bctx.fillStyle = '#888888';
  bctx.fillRect(0, 0, w, h);

  const plankRows = 8;
  const plankH = h / plankRows;

  for (let r = 0; r < plankRows; r++) {
    const y = r * plankH;
    const toneShift = ((r * 37) % 13) - 6;
    const baseR = 39 + toneShift;
    const baseG = 28 + Math.round(toneShift * 0.7);
    const baseB = 20 + Math.round(toneShift * 0.5);

    ctx.fillStyle = `rgb(${baseR}, ${baseG}, ${baseB})`;
    ctx.fillRect(0, y, w, plankH - 1.5);

    // Subtle longitudinal smoked-oak wood cathedral grain lines
    for (let g = 0; g < 26; g++) {
      const gy = y + 2 + ((g * 19 + r * 7) % (plankH - 4));
      const alpha = 0.04 + ((g % 4) * 0.015);
      ctx.fillStyle = g % 2 === 0 ? `rgba(18, 12, 8, ${alpha})` : `rgba(68, 49, 34, ${alpha * 0.7})`;
      ctx.fillRect(0, gy, w, 1.2);

      bctx.fillStyle = g % 2 === 0 ? 'rgba(116,116,116,0.35)' : 'rgba(148,148,148,0.25)';
      bctx.fillRect(0, gy, w, 1);
    }

    // Plank horizontal V-groove bevel joint
    ctx.fillStyle = '#120d09';
    ctx.fillRect(0, y + plankH - 2, w, 2);
    bctx.fillStyle = '#222222';
    bctx.fillRect(0, y + plankH - 2, w, 2);

    // Staggered end-butt joint per plank row
    const jointX = ((r * 173 + 64) % (w - 80)) + 40;
    ctx.fillStyle = '#140e0a';
    ctx.fillRect(jointX, y, 2, plankH);
    bctx.fillStyle = '#2a2a2a';
    bctx.fillRect(jointX, y, 2, plankH);
  }

  const color = new THREE.CanvasTexture(colorCanvas);
  color.wrapS = THREE.RepeatWrapping;
  color.wrapT = THREE.RepeatWrapping;
  color.repeat.set(4.5, 4.5);
  color.anisotropy = 4;
  color.colorSpace = THREE.SRGBColorSpace;

  const bump = new THREE.CanvasTexture(bumpCanvas);
  bump.wrapS = THREE.RepeatWrapping;
  bump.wrapT = THREE.RepeatWrapping;
  bump.repeat.set(4.5, 4.5);
  bump.anisotropy = 4;

  return { color, bump };
}

function createRugWeaveTexture(): THREE.CanvasTexture {
  const size = 512;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d')!;

  ctx.fillStyle = '#2a2723';
  ctx.fillRect(0, 0, size, size);

  // Fine hand-loomed wool bouclé slub texture
  for (let y = 0; y < size; y += 3) {
    for (let x = 0; x < size; x += 4) {
      const n = ((x * 31 + y * 17) ^ (x * y)) & 15;
      const v = 36 + n;
      ctx.fillStyle = `rgb(${v + 4}, ${v + 1}, ${v - 2})`;
      ctx.fillRect(x, y, 3, 2);
    }
  }

  // Tailored architectural inset border
  ctx.strokeStyle = 'rgba(22, 19, 16, 0.55)';
  ctx.lineWidth = 10;
  ctx.strokeRect(18, 18, size - 36, size - 36);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 4;
  return tex;
}

function createDuskHorizonTexture(): THREE.CanvasTexture {
  const w = 1024;
  const h = 512;
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d')!;

  // Calm architectural blue-hour twilight sky gradient
  const sky = ctx.createLinearGradient(0, 0, 0, h * 0.72);
  sky.addColorStop(0.0, '#141b26');
  sky.addColorStop(0.42, '#243244');
  sky.addColorStop(0.76, '#46586e');
  sky.addColorStop(0.94, '#756f6b');
  sky.addColorStop(1.0, '#8d7a68');
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, w, h);

  // Soft distant atmospheric mist band
  const mist = ctx.createLinearGradient(0, h * 0.58, 0, h * 0.82);
  mist.addColorStop(0, 'rgba(138, 150, 166, 0.0)');
  mist.addColorStop(0.5, 'rgba(162, 154, 146, 0.22)');
  mist.addColorStop(1, 'rgba(26, 28, 32, 0.65)');
  ctx.fillStyle = mist;
  ctx.fillRect(0, h * 0.58, w, h * 0.26);

  // Distant low-slung architectural roofline & serene hillside silhouette
  ctx.fillStyle = '#181c22';
  ctx.beginPath();
  ctx.moveTo(0, h * 0.71);
  ctx.bezierCurveTo(w * 0.25, h * 0.67, w * 0.55, h * 0.72, w, h * 0.68);
  ctx.lineTo(w, h);
  ctx.lineTo(0, h);
  ctx.closePath();
  ctx.fill();

  // Subtle distant architectural pavilion silhouettes & a few warm interior pinpoints
  const blocks = [
    [90, 338, 110, 34],
    [245, 344, 85, 28],
    [470, 332, 140, 40],
    [680, 340, 95, 32],
    [820, 335, 130, 36],
  ];
  ctx.fillStyle = '#12151a';
  for (const [bx, by, bw, bh] of blocks) {
    ctx.fillRect(bx, by, bw, bh);
    ctx.fillStyle = 'rgba(235, 194, 136, 0.32)';
    ctx.fillRect(bx + 18, by + 11, 14, 3);
    ctx.fillRect(bx + bw - 36, by + 14, 10, 2.5);
    ctx.fillStyle = '#12151a';
  }

  // Exterior architectural stone terrace parapet in lower foreground
  const terrace = ctx.createLinearGradient(0, h * 0.76, 0, h);
  terrace.addColorStop(0, '#1c1b1a');
  terrace.addColorStop(1, '#0e0e0d');
  ctx.fillStyle = terrace;
  ctx.fillRect(0, h * 0.77, w, h * 0.23);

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
    size * 0.06,
    size * 0.5,
    size * 0.5,
    size * 0.5
  );
  g.addColorStop(0.0, 'rgba(8, 7, 6, 0.76)');
  g.addColorStop(0.45, 'rgba(8, 7, 6, 0.42)');
  g.addColorStop(0.78, 'rgba(8, 7, 6, 0.12)');
  g.addColorStop(1.0, 'rgba(8, 7, 6, 0.0)');

  ctx.fillStyle = g;
  ctx.fillRect(0, 0, size, size);

  const tex = new THREE.CanvasTexture(canvas);
  return tex;
}

export function useRoomTextures(): RoomTextureSet {
  const raw = useTexture({
    walnutColor: '/textures/walnut/color.webp',
    walnutNormal: '/textures/walnut/normal.webp',
    walnutRoughness: '/textures/walnut/roughness.webp',
    stoneColor: '/textures/stone/color.webp',
    stoneNormal: '/textures/stone/normal.webp',
    stoneRoughness: '/textures/stone/roughness.webp',
    fabricColor: '/textures/fabric/color.webp',
    fabricNormal: '/textures/fabric/normal.webp',
    fabricRoughness: '/textures/fabric/roughness.webp',
  });

  const textures = useMemo<RoomTextureSet>(() => {
    const oak = createSmokedOakPlankTextures();
    return {
      walnutColor: configureTiledMap(raw.walnutColor, 2.2, 2.2, true),
      walnutNormal: configureTiledMap(raw.walnutNormal, 2.2, 2.2, false),
      walnutRoughness: configureTiledMap(raw.walnutRoughness, 2.2, 2.2, false),
      stoneColor: configureTiledMap(raw.stoneColor, 2.0, 2.0, true),
      stoneNormal: configureTiledMap(raw.stoneNormal, 2.0, 2.0, false),
      stoneRoughness: configureTiledMap(raw.stoneRoughness, 2.0, 2.0, false),
      fabricColor: configureTiledMap(raw.fabricColor, 4.0, 4.0, true),
      fabricNormal: configureTiledMap(raw.fabricNormal, 4.0, 4.0, false),
      fabricRoughness: configureTiledMap(raw.fabricRoughness, 4.0, 4.0, false),
      oakPlankColor: oak.color,
      oakPlankBump: oak.bump,
      rugWeaveColor: createRugWeaveTexture(),
      duskBackdrop: createDuskHorizonTexture(),
      contactShadowDisc: createContactShadowTexture(),
    };
  }, [raw]);

  useEffect(() => {
    return () => {
      textures.walnutColor.dispose();
      textures.walnutNormal.dispose();
      textures.walnutRoughness.dispose();
      textures.stoneColor.dispose();
      textures.stoneNormal.dispose();
      textures.stoneRoughness.dispose();
      textures.fabricColor.dispose();
      textures.fabricNormal.dispose();
      textures.fabricRoughness.dispose();
      textures.oakPlankColor.dispose();
      textures.oakPlankBump.dispose();
      textures.rugWeaveColor.dispose();
      textures.duskBackdrop.dispose();
      textures.contactShadowDisc.dispose();
    };
  }, [textures]);

  return textures;
}
