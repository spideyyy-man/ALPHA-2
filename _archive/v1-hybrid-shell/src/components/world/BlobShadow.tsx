import React, { useMemo } from 'react';
import * as THREE from 'three';

let cachedBlobTex: THREE.CanvasTexture | null = null;

function getBlobTexture(): THREE.CanvasTexture {
  if (cachedBlobTex) return cachedBlobTex;

  const size = 128;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    const grad = ctx.createRadialGradient(
      size / 2,
      size / 2,
      0,
      size / 2,
      size / 2,
      size / 2
    );
    grad.addColorStop(0, 'rgba(0, 0, 0, 1)');
    grad.addColorStop(0.55, 'rgba(0, 0, 0, 0.42)');
    grad.addColorStop(1, 'rgba(0, 0, 0, 0)');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, size, size);
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.needsUpdate = true;
  cachedBlobTex = tex;
  return tex;
}

interface BlobShadowProps {
  position?: [number, number, number];
  size?: number;
  opacity?: number;
}

export const BlobShadow: React.FC<BlobShadowProps> = ({
  position = [0, 0.02, 0],
  size = 2.2,
  opacity = 0.6,
}) => {
  const tex = useMemo(() => getBlobTexture(), []);

  return (
    <mesh position={position} rotation={[-Math.PI / 2, 0, 0]}>
      <planeGeometry args={[size, size]} />
      <meshBasicMaterial
        map={tex}
        transparent
        opacity={opacity}
        depthWrite={false}
      />
    </mesh>
  );
};
