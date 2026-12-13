import * as THREE from 'three';

/**
 * Generates an architecturally chamfered box geometry (real micro-bevels on all 12 edges
 * so walls, plinths, and soffit trims catch crisp studio grazing highlights instead of razor 90-degree CG edges).
 * Centered around origin with accurate planar UVs.
 */
export function createBeveledBoxGeometry(
  width: number,
  height: number,
  depth: number,
  bevelSize = 0.012,
  bevelSegments = 2
): THREE.BufferGeometry {
  const b = Math.min(bevelSize, width * 0.18, height * 0.18, depth * 0.18);
  const w = Math.max(0.004, width - b * 2);
  const h = Math.max(0.004, height - b * 2);
  const d = Math.max(0.004, depth - b * 2);
  const r = Math.max(0.002, b * 0.65);

  const shape = new THREE.Shape();
  const hw = w / 2;
  const hh = h / 2;
  shape.moveTo(-hw + r, -hh);
  shape.lineTo(hw - r, -hh);
  shape.quadraticCurveTo(hw, -hh, hw, -hh + r);
  shape.lineTo(hw, hh - r);
  shape.quadraticCurveTo(hw, hh, hw - r, hh);
  shape.lineTo(-hw + r, hh);
  shape.quadraticCurveTo(-hw, hh, -hw, hh - r);
  shape.lineTo(-hw, -hh + r);
  shape.quadraticCurveTo(-hw, -hh, -hw + r, -hh);

  const geom = new THREE.ExtrudeGeometry(shape, {
    depth: d,
    bevelEnabled: true,
    bevelThickness: b,
    bevelSize: b,
    bevelSegments,
    curveSegments: 3,
  });

  geom.center();
  geom.computeVertexNormals();
  return geom;
}

let cachedHalationTexture: THREE.CanvasTexture | null = null;

/**
 * Zero-FBO soft optical bloom/halation sprite texture (physical inverse-square falloff)
 * used on recessed ceiling downlights, lamp alabaster core, and accent LED jewels
 * without adding expensive post-processing FBO passes on integrated GPUs.
 */
export function getOpticalHalationTexture(): THREE.CanvasTexture {
  if (cachedHalationTexture) return cachedHalationTexture;

  const size = 128;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d')!;
  const half = size / 2;
  const grad = ctx.createRadialGradient(half, half, 0, half, half, half);
  grad.addColorStop(0.0, 'rgba(255, 250, 240, 0.92)');
  grad.addColorStop(0.18, 'rgba(255, 240, 215, 0.44)');
  grad.addColorStop(0.48, 'rgba(220, 232, 255, 0.11)');
  grad.addColorStop(1.0, 'rgba(0, 0, 0, 0.0)');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, size, size);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.minFilter = THREE.LinearMipmapLinearFilter;
  tex.magFilter = THREE.LinearFilter;
  tex.generateMipmaps = true;
  tex.needsUpdate = true;
  cachedHalationTexture = tex;
  return tex;
}
