import * as THREE from 'three';

let cachedNormalTexture: THREE.CanvasTexture | null = null;

export function getBrushedNormalTexture(): THREE.CanvasTexture {
  if (cachedNormalTexture) return cachedNormalTexture;

  const size = 512;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');

  if (ctx) {
    // Neutral normal base RGB(128, 128, 255)
    ctx.fillStyle = 'rgb(128, 128, 255)';
    ctx.fillRect(0, 0, size, size);

    // Deterministic horizontal brushed-alloy streaks
    let seed = 1337;
    const rand = () => {
      seed = (seed * 16807) % 2147483647;
      return (seed - 1) / 2147483646;
    };

    for (let y = 0; y < size; y++) {
      const streak = Math.floor((rand() - 0.5) * 44);
      const r = 128 + Math.floor(streak * 0.45);
      const g = Math.max(96, Math.min(160, 128 + streak));
      ctx.fillStyle = `rgb(${r}, ${g}, 255)`;
      ctx.fillRect(0, y, size, 1);

      // Occasional micro-groove
      if (rand() > 0.72) {
        const x = Math.floor(rand() * size);
        const w = 40 + Math.floor(rand() * 200);
        ctx.fillStyle = `rgba(145, 110, 255, 0.35)`;
        ctx.fillRect(x, y, w, 1);
      }
    }
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(2, 2);
  tex.needsUpdate = true;

  cachedNormalTexture = tex;
  return tex;
}
