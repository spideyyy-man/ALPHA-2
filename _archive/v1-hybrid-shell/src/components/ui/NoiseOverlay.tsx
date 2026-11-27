import React, { useEffect, useState } from 'react';

let cachedNoiseDataUrl: string | null = null;

function getNoiseDataUrl(): string {
  if (cachedNoiseDataUrl) return cachedNoiseDataUrl;
  if (typeof document === 'undefined') return '';
  const size = 128;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    const img = ctx.createImageData(size, size);
    const data = img.data;
    let seed = 777;
    for (let i = 0; i < data.length; i += 4) {
      seed = (seed * 16807) % 2147483647;
      const v = seed & 255;
      data[i] = v;
      data[i + 1] = v;
      data[i + 2] = v;
      data[i + 3] = 14;
    }
    ctx.putImageData(img, 0, 0);
  }
  cachedNoiseDataUrl = canvas.toDataURL('image/png');
  return cachedNoiseDataUrl;
}

export const NoiseOverlay: React.FC = () => {
  const [url, setUrl] = useState<string>('');

  useEffect(() => {
    setUrl(getNoiseDataUrl());
  }, []);

  if (!url) return null;

  return (
    <div
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-50 h-full w-full select-none"
      style={{
        backgroundImage: `url(${url})`,
        backgroundRepeat: 'repeat',
        backgroundSize: '128px 128px',
      }}
    />
  );
};
