import React, { useMemo, useEffect } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { world } from '../../world/state';
import { QUALITY_PRESETS, QualityTier } from '../../world/quality';
import { PALETTE } from '../../world/palette';

interface AcousticDustProps {
  quality: QualityTier;
}

export const AcousticDust: React.FC<AcousticDustProps> = ({ quality }) => {
  const count = QUALITY_PRESETS[quality].dust;

  const { geometry, material } = useMemo(() => {
    const geo = new THREE.BufferGeometry();
    const positions = new Float32Array(count * 3);
    const seeds = new Float32Array(count);

    let seed = 4201;
    const rand = () => {
      seed = (seed * 16807) % 2147483647;
      return (seed - 1) / 2147483646;
    };

    for (let i = 0; i < count; i++) {
      positions[i * 3] = (rand() - 0.5) * 44; // x: -22..22
      positions[i * 3 + 1] = rand() * 12; // y: 0..12
      positions[i * 3 + 2] = -95 + rand() * 102; // z: -95..7 (keep Hero open air completely particle-free)
      seeds[i] = rand() * Math.PI * 2;
    }

    geo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    geo.setAttribute('aSeed', new THREE.BufferAttribute(seeds, 1));

    const mat = new THREE.ShaderMaterial({
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
      uniforms: {
        uTime: { value: 0 },
        uLevel: { value: 0 },
        uDrift: { value: 0 },
        uPixelRatio: { value: Math.min(window.devicePixelRatio || 1, 1.5) },
        uBone: { value: new THREE.Color(PALETTE.bone) },
        uSodium: { value: new THREE.Color(PALETTE.sodium) },
      },
      vertexShader: /* glsl */ `
        attribute float aSeed;
        uniform float uTime;
        uniform float uLevel;
        uniform float uDrift;
        uniform float uPixelRatio;
        varying float vMix;
        varying float vAlpha;

        void main() {
          vec3 p = position;
          // Multi-harmonic curl-like air currents + gentle scroll-velocity slipstream
          float t = uTime * 0.24;
          p.x += sin(t + aSeed) * 0.52 + cos(t * 0.61 + p.y * 0.45) * 0.28;
          p.y += cos(t * 0.85 + aSeed * 1.7) * 0.36 + sin(t * 0.42 + p.x * 0.3) * 0.18;
          p.z += sin(t * 0.72 + aSeed * 0.9) * 0.48 + uDrift * (0.4 + fract(aSeed) * 0.6);

          vec4 mvPosition = modelViewMatrix * vec4(p, 1.0);
          float dist = max(1.2, -mvPosition.z);
          float twinkle = 0.72 + 0.28 * sin(uTime * 1.1 + aSeed * 5.0);
          gl_PointSize = clamp((15.0 / dist) * uPixelRatio * (0.85 + fract(aSeed * 3.1) * 0.55) * (1.0 + uLevel * 1.25), 1.5, 16.0);
          vMix = fract(aSeed * 0.37) * (0.35 + uLevel * 0.65);
          // Smooth near & far fade so motes never pop in front of the lens
          float nearFade = smoothstep(2.2, 6.5, dist);
          float farFade = smoothstep(82.0, 10.0, dist);
          vAlpha = nearFade * farFade * twinkle * 0.48;
          gl_Position = projectionMatrix * mvPosition;
        }
      `,
      fragmentShader: /* glsl */ `
        uniform vec3 uBone;
        uniform vec3 uSodium;
        varying float vMix;
        varying float vAlpha;

        void main() {
          float d = length(gl_PointCoord - vec2(0.5));
          if (d > 0.5) discard;
          // Soft Gaussian-like bokeh disc
          float soft = exp(-d * d * 12.0) * smoothstep(0.5, 0.2, d);
          vec3 col = mix(uBone, uSodium, vMix);
          gl_FragColor = vec4(col, soft * vAlpha);
        }
      `,
    });

    return { geometry: geo, material: mat };
  }, [count]);

  useEffect(() => {
    return () => {
      geometry.dispose();
      material.dispose();
    };
  }, [geometry, material]);

  useFrame((state, rawDelta) => {
    if (!world.reduced) {
      const dt = Math.min(rawDelta, 0.05);
      material.uniforms.uTime.value = state.clock.getElapsedTime();
      // Subtle organic slipstream drift when scrolling through space
      const targetDrift = THREE.MathUtils.clamp(world.scrollVelocity * 0.04, -1.6, 1.6);
      material.uniforms.uDrift.value = THREE.MathUtils.damp(
        material.uniforms.uDrift.value,
        targetDrift,
        3.5,
        dt
      );
    }
    material.uniforms.uLevel.value = world.audio.level;
  });

  return <points geometry={geometry} material={material} frustumCulled={false} />;
};
