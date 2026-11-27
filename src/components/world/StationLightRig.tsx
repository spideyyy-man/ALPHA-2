import React, { useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { world } from '../../world/state';
import { PALETTE } from '../../world/palette';
import { ALPHA_PRODUCTS } from '../../data/productData';
import { getProductLightingProfile } from '../../data/galleryLighting';
import {
  EXHIBITION_CENTER,
  EXHIBITION_PLINTH_RADIUS,
  EXHIBITION_START,
  EXHIBITION_END,
  exhibitProgressAt,
  flagshipLocalProgress,
} from '../../world/journey';

interface LightState {
  spotPos: [number, number, number];
  spotTarget: [number, number, number];
  spotColor: string;
  spotIntensity: number;
  p1Pos: [number, number, number];
  p1Color: string;
  p1Intensity: number;
  p2Pos: [number, number, number];
  p2Color: string;
  p2Intensity: number;
  p3Pos: [number, number, number];
  p3Color: string;
  p3Intensity: number;
}

const RIG_PRESETS: Record<string, LightState> = {
  silence: {
    spotPos: [0, 8.6, 5.4],
    spotTarget: [0, 2.35, 0],
    spotColor: '#fff6ea',
    spotIntensity: 105,
    p1Pos: [0, 2.9, 5.6],
    p1Color: '#fff5e4',
    p1Intensity: 28,
    p2Pos: [-4.8, 3.6, 2.2],
    p2Color: PALETTE.cobalt,
    p2Intensity: 22,
    p3Pos: [4.8, 3.6, 2.2],
    p3Color: PALETTE.sodium,
    p3Intensity: 22,
  },
  monolith: {
    spotPos: [0, 9.0, 4.8],
    spotTarget: [0, 2.25, -0.4],
    spotColor: '#fff6ea',
    spotIntensity: 118,
    p1Pos: [-4.6, 3.8, 1.4],
    p1Color: '#ffe0bc',
    p1Intensity: 34,
    p2Pos: [4.85, 3.6, 1.4],
    p2Color: '#d8e6ff',
    p2Intensity: 32,
    p3Pos: [0, 2.7, 5.2],
    p3Color: '#fff5e4',
    p3Intensity: 26,
  },
  explorer: {
    spotPos: [16.2, 8.2, -28.8],
    spotTarget: [18.2, 1.15, -34.0],
    spotColor: '#b8cff2',
    spotIntensity: 88,
    p1Pos: [16.8, 2.3, -31.8],
    p1Color: '#ffc882',
    p1Intensity: 32,
    p2Pos: [14.6, 4.8, -35.8],
    p2Color: '#6f97db',
    p2Intensity: 24,
    p3Pos: [21.2, 3.4, -32.2],
    p3Color: '#d6e2f5',
    p3Intensity: 20,
  },
  creator: {
    spotPos: [31.2, 7.4, -39.2],
    spotTarget: [34.1, 1.28, -42.0],
    spotColor: '#fff1dc',
    spotIntensity: 92,
    p1Pos: [32.4, 2.6, -40.4],
    p1Color: '#ffbe6e',
    p1Intensity: 34,
    p2Pos: [30.2, 4.2, -43.8],
    p2Color: '#7ca2de',
    p2Intensity: 20,
    p3Pos: [35.8, 3.6, -40.2],
    p3Color: PALETTE.bone,
    p3Intensity: 22,
  },
  social: {
    spotPos: [27.4, 7.6, -59.8],
    spotTarget: [30.2, 1.35, -57.6],
    spotColor: '#dce8ff',
    spotIntensity: 72,
    p1Pos: [28.8, 2.4, -58.2],
    p1Color: '#ff9642',
    p1Intensity: 20,
    p2Pos: [26.2, 4.4, -56.4],
    p2Color: PALETTE.cobalt,
    p2Intensity: 18,
    p3Pos: [32.4, 3.8, -60.2],
    p3Color: '#ffc175',
    p3Intensity: 18,
  },
  sanctuary: {
    spotPos: [15.6, 6.8, -67.8],
    spotTarget: [16.0, 1.48, -63.4],
    spotColor: '#ffebd2',
    spotIntensity: 68,
    p1Pos: [16.0, 3.6, -66.5],
    p1Color: '#b4cdf0',
    p1Intensity: 18,
    p2Pos: [13.2, 3.4, -65.0],
    p2Color: '#ffbe6e',
    p2Intensity: 14,
    p3Pos: [19.0, 3.4, -65.0],
    p3Color: '#e2cfb8',
    p3Intensity: 16,
  },
  exhibition: {
    spotPos: [EXHIBITION_CENTER.x, 8.5, EXHIBITION_CENTER.z + 10.1],
    spotTarget: [EXHIBITION_CENTER.x, 1.42, EXHIBITION_CENTER.z + EXHIBITION_PLINTH_RADIUS],
    spotColor: '#fff7ec',
    spotIntensity: 132,
    p1Pos: [EXHIBITION_CENTER.x, 2.55, EXHIBITION_CENTER.z + 10.4],
    p1Color: '#eef3fc',
    p1Intensity: 38,
    p2Pos: [EXHIBITION_CENTER.x - 4.2, 3.6, EXHIBITION_CENTER.z + 8.6],
    p2Color: '#dce6f7',
    p2Intensity: 28,
    p3Pos: [EXHIBITION_CENTER.x + 4.2, 4.3, EXHIBITION_CENTER.z + 3.8],
    p3Color: '#f0b865',
    p3Intensity: 30,
  },
  atelier: {
    spotPos: [1.6, 7.4, -67.2],
    spotTarget: [0.3, 1.52, -72.0],
    spotColor: '#fff6ea',
    spotIntensity: 116,
    p1Pos: [-2.2, 2.8, -68.4],
    p1Color: '#e6effc',
    p1Intensity: 32,
    p2Pos: [2.8, 3.2, -68.8],
    p2Color: '#fff2de',
    p2Intensity: 28,
    p3Pos: [0.4, 3.4, -75.2],
    p3Color: PALETTE.sodium,
    p3Intensity: 28,
  },
};

const _tmpV = new THREE.Vector3();
const _tmpC = new THREE.Color();

/**
 * Constant-count global & product-specific lighting rig (1 spotLight + 3 pointLights).
 * Keeps NUM_POINT_LIGHTS & NUM_SPOT_LIGHTS strictly invariant across the entire journey
 * (zero D3D11 HLSL shader recompiles on Intel Iris Xe) while adapting key angle, fill
 * temperature, and rim separation to each of the 8 ALPHA products in the Hybrid Gallery.
 */
export const StationLightRig: React.FC = () => {
  const spotRef = useRef<THREE.SpotLight>(null);
  const p1Ref = useRef<THREE.PointLight>(null);
  const p2Ref = useRef<THREE.PointLight>(null);
  const p3Ref = useRef<THREE.PointLight>(null);
  const spotTarget = useMemo(() => new THREE.Object3D(), []);

  useFrame((_, rawDelta) => {
    const dt = Math.min(rawDelta, 0.05);
    const p = world.progress;
    let key = 'monolith';
    if (p < 0.068) key = 'silence';
    else if (p < 0.302) key = 'monolith';
    else if (p < 0.388) key = 'explorer';
    else if (p < 0.468) key = 'creator';
    else if (p < 0.548) key = 'social';
    else if (p < 0.608) key = 'sanctuary';
    else if (p < 0.852) key = 'exhibition';
    else key = 'atelier';

    const base = RIG_PRESETS[key];
    const alpha = 1 - Math.exp(-7.5 * dt);

    let spotPos = base.spotPos;
    let targetPos = base.spotTarget;
    let spotColor = base.spotColor;
    let spotIntensity = base.spotIntensity;
    let p1Pos = base.p1Pos;
    let p1Color = base.p1Color;
    let p1Intensity = base.p1Intensity;
    let p2Pos = base.p2Pos;
    let p2Color = base.p2Color;
    let p2Intensity = base.p2Intensity;
    let p3Pos = base.p3Pos;
    let p3Color = base.p3Color;
    let p3Intensity = base.p3Intensity;

    if (key === 'monolith') {
      const u = flagshipLocalProgress(p);
      if (u > 0.23 && u <= 0.46) {
        spotPos = [-3.6, 7.2, 2.4];
        targetPos = [-5.15, 1.72, -2.0];
      } else if (u > 0.46 && u <= 0.69) {
        spotPos = [3.8, 6.8, 2.4];
        targetPos = [5.25, 1.24, -2.0];
      }
    }

    // Product-specific 3-point + architectural daylight fill for the Hybrid Gallery
    if (key === 'exhibition') {
      const activeCoord =
        world.focus.active && world.focus.index >= 0
          ? world.focus.index
          : p >= EXHIBITION_START && p <= EXHIBITION_END
          ? world.exhibition.activeCoord || exhibitProgressAt(p)
          : world.exhibition.activeCoord;

      const nearestIdx =
        ((Math.round(activeCoord) % ALPHA_PRODUCTS.length) + ALPHA_PRODUCTS.length) %
        ALPHA_PRODUCTS.length;
      const activeProduct = ALPHA_PRODUCTS[nearestIdx] ?? ALPHA_PRODUCTS[0];
      const prof = getProductLightingProfile(activeProduct.id);

      const phi = Math.PI / 2 + activeCoord * (Math.PI / 4);
      const cos = Math.cos(phi);
      const sin = Math.sin(phi);
      const rightX = -sin;
      const rightZ = cos;

      const tx = EXHIBITION_CENTER.x + EXHIBITION_PLINTH_RADIUS * cos;
      const tz = EXHIBITION_CENTER.z + EXHIBITION_PLINTH_RADIUS * sin;

      targetPos = [tx, prof.aimY, tz];
      spotPos = [
        tx + cos * prof.keyForward + rightX * prof.keyLateral,
        prof.keyHeight,
        tz + sin * prof.keyForward + rightZ * prof.keyLateral,
      ];
      spotColor = prof.keyColor;
      spotIntensity = world.focus.active ? prof.keyIntensity * 1.14 : prof.keyIntensity;

      // Primary modeling fill tailored to product material
      p1Pos = [
        tx + cos * prof.fillForward + rightX * prof.fillLateral,
        prof.fillHeight,
        tz + sin * prof.fillForward + rightZ * prof.fillLateral,
      ];
      p1Color = prof.fillColor;
      p1Intensity = world.focus.active ? prof.fillIntensity * 1.18 : prof.fillIntensity;

      // Secondary grazing fill OR hovered neighbor spotlight emphasis
      const hovIdx = world.exhibition.hoveredIdx;
      if (hovIdx >= 0 && !world.focus.active) {
        const hPhi = Math.PI / 2 + hovIdx * (Math.PI / 4);
        p2Pos = [
          EXHIBITION_CENTER.x + (EXHIBITION_PLINTH_RADIUS + 2.5) * Math.cos(hPhi),
          3.15,
          EXHIBITION_CENTER.z + (EXHIBITION_PLINTH_RADIUS + 2.5) * Math.sin(hPhi),
        ];
        p2Color = '#fff7eb';
        p2Intensity = 42;
      } else {
        p2Pos = [
          tx + cos * prof.sideForward + rightX * prof.sideLateral,
          prof.sideHeight,
          tz + sin * prof.sideForward + rightZ * prof.sideLateral,
        ];
        p2Color = prof.sideColor;
        p2Intensity = prof.sideIntensity;
      }

      // Warm zenithal/rim separation behind the hero product
      p3Pos = [tx - cos * prof.rimBack, prof.rimHeight, tz - sin * prof.rimBack];
      p3Color = prof.rimColor;
      p3Intensity = prof.rimIntensity;
    }

    if (key === 'atelier' && world.studio.finishRingColor) {
      p3Color = world.studio.finishRingColor;
    }

    spotTarget.position.lerp(_tmpV.set(...targetPos), alpha);
    spotTarget.updateMatrixWorld();

    if (spotRef.current) {
      spotRef.current.position.lerp(_tmpV.set(...spotPos), alpha);
      spotRef.current.color.lerp(_tmpC.set(spotColor), alpha);
      spotRef.current.intensity = THREE.MathUtils.lerp(
        spotRef.current.intensity,
        spotIntensity,
        alpha
      );
    }
    if (p1Ref.current) {
      p1Ref.current.position.lerp(_tmpV.set(...p1Pos), alpha);
      p1Ref.current.color.lerp(_tmpC.set(p1Color), alpha);
      p1Ref.current.intensity = THREE.MathUtils.lerp(
        p1Ref.current.intensity,
        p1Intensity,
        alpha
      );
    }
    if (p2Ref.current) {
      p2Ref.current.position.lerp(_tmpV.set(...p2Pos), alpha);
      p2Ref.current.color.lerp(_tmpC.set(p2Color), alpha);
      p2Ref.current.intensity = THREE.MathUtils.lerp(
        p2Ref.current.intensity,
        p2Intensity,
        alpha
      );
    }
    if (p3Ref.current) {
      p3Ref.current.position.lerp(_tmpV.set(...p3Pos), alpha);
      p3Ref.current.color.lerp(_tmpC.set(p3Color), alpha);
      p3Ref.current.intensity = THREE.MathUtils.lerp(
        p3Ref.current.intensity,
        p3Intensity,
        alpha
      );
    }
  });

  return (
    <group>
      <primitive object={spotTarget} />
      <spotLight
        ref={spotRef}
        target={spotTarget}
        position={[0, 8.6, 5.4]}
        angle={0.62}
        penumbra={0.88}
        intensity={105}
        distance={38}
        color="#fff6ea"
      />
      <pointLight
        ref={p1Ref}
        position={[0, 2.9, 5.6]}
        intensity={28}
        distance={28}
        color="#fff5e4"
      />
      <pointLight
        ref={p2Ref}
        position={[-4.8, 3.6, 2.2]}
        intensity={22}
        distance={28}
        color={PALETTE.cobalt}
      />
      <pointLight
        ref={p3Ref}
        position={[4.8, 3.6, 2.2]}
        intensity={22}
        distance={30}
        color={PALETTE.sodium}
      />
    </group>
  );
};
