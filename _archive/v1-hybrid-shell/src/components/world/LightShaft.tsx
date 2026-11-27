import React, { useMemo, useEffect } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { PALETTE } from '../../world/palette';
import { world } from '../../world/state';

interface LightShaftProps {
  position?: [number, number, number];
  color?: string;
  intensity?: number;
  scale?: [number, number, number];
}

export const LightShaft: React.FC<LightShaftProps> = ({
  position = [0, 3.5, 0],
  color = PALETTE.sodium,
  intensity = 0.22,
  scale = [1, 1, 1],
}) => {
  const material = useMemo(() => {
    return new THREE.ShaderMaterial({
      transparent: true,
      depthWrite: false,
      side: THREE.DoubleSide,
      blending: THREE.AdditiveBlending,
      uniforms: {
        uTime: { value: 0 },
        uColor: { value: new THREE.Color(color) },
        uIntensity: { value: intensity },
      },
      vertexShader: /* glsl */ `
        varying vec3 vN;
        varying vec3 vView;
        varying vec2 vUv;

        void main() {
          vUv = uv;
          vec4 mvPos = modelViewMatrix * vec4(position, 1.0);
          vN = normalize(normalMatrix * normal);
          vView = normalize(-mvPos.xyz);
          gl_Position = projectionMatrix * mvPos;
        }
      `,
      fragmentShader: /* glsl */ `
        uniform float uTime;
        uniform vec3 uColor;
        uniform float uIntensity;
        varying vec3 vN;
        varying vec3 vView;
        varying vec2 vUv;

        void main() {
          // Soft Fresnel edge falloff + smooth top/bottom volumetric feathering (zero hard cone edges)
          float fresnel = pow(abs(dot(vN, vView)), 2.2);
          float verticalFade = smoothstep(0.0, 0.35, vUv.y) * smoothstep(1.0, 0.72, vUv.y);
          // Subtle living dust-stream modulation inside the architectural skylight beam
          float shimmer = 0.88 + 0.12 * sin(vUv.y * 8.0 - uTime * 0.42 + vUv.x * 6.2831);
          float breathe = 0.94 + 0.06 * sin(uTime * 0.55);
          float alpha = fresnel * verticalFade * shimmer * breathe * uIntensity;
          gl_FragColor = vec4(uColor, alpha);
        }
      `,
    });
  }, [color, intensity]);

  useEffect(() => {
    return () => {
      material.dispose();
    };
  }, [material]);

  useFrame((state) => {
    if (!world.reduced) {
      material.uniforms.uTime.value = state.clock.getElapsedTime();
    }
  });

  return (
    <mesh position={position} scale={scale} material={material}>
      <cylinderGeometry args={[0.15, 1.2, 7, 32, 1, true]} />
    </mesh>
  );
};
