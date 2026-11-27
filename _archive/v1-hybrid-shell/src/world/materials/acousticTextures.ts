import * as THREE from 'three';

let cachedBrushedNormal: THREE.CanvasTexture | null = null;
let cachedPerforatedMaps: {
  alphaMap: THREE.CanvasTexture;
  normalMap: THREE.CanvasTexture;
} | null = null;
let cachedWovenMaps: {
  normalMap: THREE.CanvasTexture;
  roughnessMap: THREE.CanvasTexture;
} | null = null;
let cachedConeNormal: THREE.CanvasTexture | null = null;
let cachedKnurledNormal: THREE.CanvasTexture | null = null;
let cachedWoodMaps: {
  map: THREE.Texture;
  roughnessMap: THREE.Texture;
  normalMap: THREE.Texture;
} | null = null;
let cachedStoneMaps: {
  map: THREE.Texture;
  roughnessMap: THREE.Texture;
  normalMap: THREE.Texture;
} | null = null;
let cachedGraniteMaps: {
  map: THREE.Texture;
  roughnessMap: THREE.Texture;
  normalMap: THREE.Texture;
} | null = null;

const textureLoader = new THREE.TextureLoader();

function loadCC0Texture(url: string, repeatX: number, repeatY: number, isColor = false): THREE.Texture {
  const tex = textureLoader.load(url);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(repeatX, repeatY);
  tex.anisotropy = 4;
  if (isColor) {
    tex.colorSpace = THREE.SRGBColorSpace;
  }
  return tex;
}

export function getBrushedNormalTexture(): THREE.CanvasTexture {
  if (cachedBrushedNormal) return cachedBrushedNormal;

  const size = 512;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');

  if (ctx) {
    ctx.fillStyle = 'rgb(128, 128, 255)';
    ctx.fillRect(0, 0, size, size);

    let seed = 1337;
    const rand = () => {
      seed = (seed * 16807) % 2147483647;
      return (seed - 1) / 2147483646;
    };

    for (let y = 0; y < size; y++) {
      const streak = Math.floor((rand() - 0.5) * 48);
      const r = 128 + Math.floor(streak * 0.35);
      const g = Math.max(92, Math.min(164, 128 + streak));
      ctx.fillStyle = `rgb(${r}, ${g}, 255)`;
      ctx.fillRect(0, y, size, 1);

      if (rand() > 0.65) {
        const x = Math.floor(rand() * size);
        const w = 32 + Math.floor(rand() * 210);
        ctx.fillStyle = 'rgba(148, 108, 255, 0.38)';
        ctx.fillRect(x, y, w, 1);
      }
    }
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(3, 3);
  tex.needsUpdate = true;

  cachedBrushedNormal = tex;
  return tex;
}

export function getPerforatedGrilleMaps(): {
  alphaMap: THREE.CanvasTexture;
  normalMap: THREE.CanvasTexture;
} {
  if (cachedPerforatedMaps) return cachedPerforatedMaps;

  const size = 256;
  const alphaCanvas = document.createElement('canvas');
  alphaCanvas.width = size;
  alphaCanvas.height = size;
  const aCtx = alphaCanvas.getContext('2d');

  const normCanvas = document.createElement('canvas');
  normCanvas.width = size;
  normCanvas.height = size;
  const nCtx = normCanvas.getContext('2d');

  if (aCtx && nCtx) {
    // Solid metal background in alpha = white
    aCtx.fillStyle = '#ffffff';
    aCtx.fillRect(0, 0, size, size);

    // Flat normal background
    nCtx.fillStyle = 'rgb(128, 128, 255)';
    nCtx.fillRect(0, 0, size, size);

    const spacingX = 16;
    const spacingY = 14;
    const holeR = 4.3;

    for (let row = 0; row * spacingY <= size + spacingY; row++) {
      const offsetX = (row % 2) * (spacingX / 2);
      for (let col = -1; col * spacingX <= size + spacingX; col++) {
        const cx = col * spacingX + offsetX;
        const cy = row * spacingY;

        // Chamfered hole lip in normal map
        const nGrad = nCtx.createRadialGradient(cx, cy, holeR * 0.7, cx, cy, holeR + 2.5);
        nGrad.addColorStop(0, 'rgb(95, 95, 220)');
        nGrad.addColorStop(0.65, 'rgb(160, 160, 255)');
        nGrad.addColorStop(1, 'rgb(128, 128, 255)');
        nCtx.fillStyle = nGrad;
        nCtx.beginPath();
        nCtx.arc(cx, cy, holeR + 2.5, 0, Math.PI * 2);
        nCtx.fill();

        // Semi-open acoustic perforation (dark gray leaves crisp hole without disappearing)
        aCtx.fillStyle = '#141414';
        aCtx.beginPath();
        aCtx.arc(cx, cy, holeR, 0, Math.PI * 2);
        aCtx.fill();
      }
    }
  }

  const alphaMap = new THREE.CanvasTexture(alphaCanvas);
  alphaMap.wrapS = THREE.RepeatWrapping;
  alphaMap.wrapT = THREE.RepeatWrapping;
  alphaMap.repeat.set(10, 10);
  alphaMap.needsUpdate = true;

  const normalMap = new THREE.CanvasTexture(normCanvas);
  normalMap.wrapS = THREE.RepeatWrapping;
  normalMap.wrapT = THREE.RepeatWrapping;
  normalMap.repeat.set(10, 10);
  normalMap.needsUpdate = true;

  cachedPerforatedMaps = { alphaMap, normalMap };
  return cachedPerforatedMaps;
}

export function getWovenFabricMaps(): {
  normalMap: THREE.CanvasTexture;
  roughnessMap: THREE.CanvasTexture;
} {
  if (cachedWovenMaps) return cachedWovenMaps;

  const size = 256;
  const nCanvas = document.createElement('canvas');
  nCanvas.width = size;
  nCanvas.height = size;
  const nCtx = nCanvas.getContext('2d');

  const rCanvas = document.createElement('canvas');
  rCanvas.width = size;
  rCanvas.height = size;
  const rCtx = rCanvas.getContext('2d');

  if (nCtx && rCtx) {
    nCtx.fillStyle = 'rgb(128, 128, 255)';
    nCtx.fillRect(0, 0, size, size);

    rCtx.fillStyle = 'rgb(225, 225, 225)';
    rCtx.fillRect(0, 0, size, size);

    const step = 8;
    for (let y = 0; y < size; y += step) {
      for (let x = 0; x < size; x += step) {
        const even = ((x / step) + (y / step)) % 2 === 0;
        nCtx.fillStyle = even ? 'rgb(154, 128, 255)' : 'rgb(128, 154, 255)';
        nCtx.fillRect(x + 1, y + 1, step - 2, step - 2);

        rCtx.fillStyle = even ? 'rgb(205, 205, 205)' : 'rgb(238, 238, 238)';
        rCtx.fillRect(x + 1, y + 1, step - 2, step - 2);
      }
    }
  }

  const normalMap = new THREE.CanvasTexture(nCanvas);
  normalMap.wrapS = THREE.RepeatWrapping;
  normalMap.wrapT = THREE.RepeatWrapping;
  normalMap.repeat.set(14, 14);
  normalMap.needsUpdate = true;

  const roughnessMap = new THREE.CanvasTexture(rCanvas);
  roughnessMap.wrapS = THREE.RepeatWrapping;
  roughnessMap.wrapT = THREE.RepeatWrapping;
  roughnessMap.repeat.set(14, 14);
  roughnessMap.needsUpdate = true;

  cachedWovenMaps = { normalMap, roughnessMap };
  return cachedWovenMaps;
}

export function getConeRibNormalMap(): THREE.CanvasTexture {
  if (cachedConeNormal) return cachedConeNormal;

  const size = 256;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');

  if (ctx) {
    ctx.fillStyle = 'rgb(128, 128, 255)';
    ctx.fillRect(0, 0, size, size);

    // Concentric molded carbon/pulp ribs along UV.y
    for (let y = 0; y < size; y++) {
      const wave = Math.sin((y / size) * Math.PI * 28);
      const g = Math.floor(128 + wave * 32);
      ctx.fillStyle = `rgb(128, ${g}, 255)`;
      ctx.fillRect(0, y, size, 1);
    }

    // Subtle radial weave along UV.x
    for (let x = 0; x < size; x += 4) {
      ctx.fillStyle = (x / 4) % 2 === 0 ? 'rgba(148, 128, 255, 0.25)' : 'rgba(108, 128, 255, 0.25)';
      ctx.fillRect(x, 0, 2, size);
    }
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.needsUpdate = true;
  cachedConeNormal = tex;
  return tex;
}

export function getKnurledNormalMap(): THREE.CanvasTexture {
  if (cachedKnurledNormal) return cachedKnurledNormal;

  const size = 256;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');

  if (ctx) {
    ctx.fillStyle = 'rgb(128, 128, 255)';
    ctx.fillRect(0, 0, size, size);

    for (let x = 0; x < size; x++) {
      const ridge = Math.sin((x / size) * Math.PI * 64);
      const r = Math.floor(128 + ridge * 46);
      ctx.fillStyle = `rgb(${r}, 128, 255)`;
      ctx.fillRect(x, 0, 1, size);
    }
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.ClampToEdgeWrapping;
  tex.needsUpdate = true;
  cachedKnurledNormal = tex;
  return tex;
}

export function getWoodGrainMaps(): {
  map: THREE.Texture;
  roughnessMap: THREE.Texture;
  normalMap: THREE.Texture;
} {
  if (cachedWoodMaps) return cachedWoodMaps;
  cachedWoodMaps = {
    map: loadCC0Texture('/textures/walnut/color.webp', 2, 2, true),
    roughnessMap: loadCC0Texture('/textures/walnut/roughness.webp', 2, 2),
    normalMap: loadCC0Texture('/textures/walnut/normal.webp', 2, 2),
  };
  return cachedWoodMaps;
}

export function getStoneConcreteMaps(): {
  map: THREE.Texture;
  roughnessMap: THREE.Texture;
  normalMap: THREE.Texture;
} {
  if (cachedStoneMaps) return cachedStoneMaps;
  cachedStoneMaps = {
    map: loadCC0Texture('/textures/stone/color.webp', 3, 3, true),
    roughnessMap: loadCC0Texture('/textures/stone/roughness.webp', 3, 3),
    normalMap: loadCC0Texture('/textures/stone/normal.webp', 3, 3),
  };
  return cachedStoneMaps;
}

export function getCoastalGraniteMaps(): {
  map: THREE.Texture;
  roughnessMap: THREE.Texture;
  normalMap: THREE.Texture;
} {
  if (cachedGraniteMaps) return cachedGraniteMaps;
  cachedGraniteMaps = {
    map: loadCC0Texture('/textures/granite/color.webp', 2, 2, true),
    roughnessMap: loadCC0Texture('/textures/granite/roughness.webp', 2, 2),
    normalMap: loadCC0Texture('/textures/granite/normal.webp', 2, 2),
  };
  return cachedGraniteMaps;
}
