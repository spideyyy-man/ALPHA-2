import React, { useMemo, useEffect, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { world } from '../../../world/state';
import { EXHIBITION_CENTER } from '../../../world/journey';

/**
 * THE ALPHA RIPPLE — Restrained Visual Signature (Section 12)
 * Triggered strictly on discrete product selection (never a continuous audio visualizer).
 * Propagates a damped harmonic wave of warm architectural light and subtle interference
 * across the honed travertine exhibition floor from the active product's coordinates,
 * decaying smoothly back into complete architectural stillness.
 */
export const AlphaRippleSurface: React.FC = () => {
  const meshRef = useRef<THREE.Mesh>(null);
  const localAgeRef = useRef<number>(2.0);
  const lastTriggerRef = useRef<number>(-10);

  const material = useMemo(() => {
    return new THREE.ShaderMaterial({
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
      uniforms: {
        uAge: { value: 2.0 },
        uOrigin: { value: new THREE.Vector2(0, -45.4) },
        uWarmLight: { value: new THREE.Color('#e8cfa8') },
        uBronzeLight: { value: new THREE.Color('#c89654') },
      },
      vertexShader: /* glsl */ `
        varying vec3 vWorldPos;
        void main() {
          vec4 wp = modelMatrix * vec4(position, 1.0);
          vWorldPos = wp.xyz;
          gl_Position = projectionMatrix * viewMatrix * wp;
        }
      `,
      fragmentShader: /* glsl */ `
        uniform float uAge;
        uniform vec2 uOrigin;
        uniform vec3 uWarmLight;
        uniform vec3 uBronzeLight;
        varying vec3 vWorldPos;

        void main() {
          if (uAge >= 1.0) {
            discard;
          }

          float dist = length(vWorldPos.xz - uOrigin);
          // Smooth expanding acoustic wavefront (0.6m -> 11.5m over 1.75s)
          float radius = 0.55 + (1.0 - pow(1.0 - uAge, 2.2)) * 10.8;

          // Primary sculptural light crest + two subtle trailing harmonic echoes
          float primaryCrest = exp(-pow((dist - radius) / 0.42, 2.0));
          float echo1 = exp(-pow((dist - max(0.0, radius - 0.95)) / 0.30, 2.0)) * 0.42;
          float echo2 = exp(-pow((dist - max(0.0, radius - 1.75)) / 0.24, 2.0)) * 0.18;

          // Envelope: gentle attack, long natural architectural decay
          float envelope = sin(min(1.0, uAge * 5.0) * 1.5707963) * pow(1.0 - uAge, 1.65);

          // Radial room boundary attenuation so wave dissolves inside gallery stone
          float roomBounds = 1.0 - smoothstep(10.5, 14.8, length(vWorldPos.xz - vec2(0.0, -52.0)));

          float intensity = (primaryCrest + echo1 + echo2) * envelope * roomBounds * 0.28;
          vec3 col = mix(uWarmLight, uBronzeLight, smoothstep(1.2, 8.5, dist));

          gl_FragColor = vec4(col, intensity);
        }
      `,
    });
  }, []);

  useEffect(() => {
    return () => {
      material.dispose();
    };
  }, [material]);

  useFrame((state, rawDelta) => {
    if (world.reduced) {
      if (meshRef.current) meshRef.current.visible = false;
      return;
    }

    const trig = world.exhibition.rippleTriggerTime;
    if (trig !== lastTriggerRef.current && trig > 0) {
      lastTriggerRef.current = trig;
      localAgeRef.current = 0;
      material.uniforms.uOrigin.value.set(
        world.exhibition.rippleOrigin[0],
        world.exhibition.rippleOrigin[1]
      );
    }

    if (localAgeRef.current < 1.0) {
      const dt = Math.min(rawDelta, 0.05);
      localAgeRef.current = Math.min(1.0, localAgeRef.current + dt / 1.75);
      material.uniforms.uAge.value = localAgeRef.current;
      if (meshRef.current) meshRef.current.visible = true;
    } else if (meshRef.current && meshRef.current.visible) {
      meshRef.current.visible = false;
    }
    void state;
  });

  return (
    <mesh
      ref={meshRef}
      position={[EXHIBITION_CENTER.x, 0.032, EXHIBITION_CENTER.z]}
      rotation={[-Math.PI / 2, 0, 0]}
      material={material}
      visible={false}
    >
      <circleGeometry args={[15.2, 64]} />
    </mesh>
  );
};
