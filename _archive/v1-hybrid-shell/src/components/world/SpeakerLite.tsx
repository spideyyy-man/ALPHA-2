import React, { useRef, useEffect, Suspense } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { MaterialFinish, SpeakerFormFactor } from '../../types';
import {
  BlenderMonolith,
  BlenderReferenceDuo,
  BlenderArcBar,
  BlenderNomadPro,
  BlenderPulseGo,
  BlenderTitan800,
  BlenderTerraSub,
  BlenderIsoDock,
} from '../3d/BlenderAssets';

interface SpeakerLiteProps {
  productId?: string;
  formFactor: SpeakerFormFactor;
  finish: MaterialFinish;
  scale?: number;
  isAccessory?: boolean;
  highlight?: number;
  /** Optional ref array for zero-rerender continuous position-based illumination [0.14..1.18] */
  illuminationRef?: React.MutableRefObject<number[]>;
  plinthIndex?: number;
}

interface CachedMatEntry {
  mat: THREE.MeshStandardMaterial;
  baseColor: THREE.Color;
  baseEmissiveIntensity: number;
  isEmissive: boolean;
}

export const SpeakerLite: React.FC<SpeakerLiteProps> = ({
  productId,
  formFactor,
  finish,
  scale = 0.52,
  isAccessory = false,
  illuminationRef,
  plinthIndex,
}) => {
  const rootRef = useRef<THREE.Group>(null);
  const cachedMatsRef = useRef<CachedMatEntry[]>([]);
  const lastIllumRef = useRef<number>(-1);

  // Reset material cache when product/finish changes; lazy-populate in useFrame once Suspense GLB mounts
  useEffect(() => {
    cachedMatsRef.current = [];
    lastIllumRef.current = -1;
  }, [illuminationRef, plinthIndex, productId, finish]);

  useFrame(() => {
    if (!illuminationRef || plinthIndex === undefined || !rootRef.current) {
      return;
    }
    if (cachedMatsRef.current.length === 0 && rootRef.current.children.length > 0) {
      const entries: CachedMatEntry[] = [];
      rootRef.current.traverse((obj) => {
        if (obj instanceof THREE.Mesh && obj.material instanceof THREE.MeshStandardMaterial) {
          const mat = obj.material;
          const isEmissive = Boolean(mat.emissive && mat.emissive.getHex() !== 0x000000);
          entries.push({
            mat,
            baseColor: mat.color.clone(),
            baseEmissiveIntensity: mat.emissiveIntensity,
            isEmissive,
          });
        }
      });
      if (entries.length > 0) {
        cachedMatsRef.current = entries;
        lastIllumRef.current = -1;
      } else {
        return;
      }
    }
    if (cachedMatsRef.current.length === 0) return;

    const illum = illuminationRef.current[plinthIndex] ?? 1;
    if (Math.abs(illum - lastIllumRef.current) < 0.004) return;
    lastIllumRef.current = illum;

    const diffuseMult = 0.34 + illum * 0.72;
    const envMult = 0.26 + illum * 1.18;
    const emissiveMult = 0.2 + illum * 0.9;

    for (let i = 0; i < cachedMatsRef.current.length; i++) {
      const entry = cachedMatsRef.current[i];
      entry.mat.envMapIntensity = envMult;
      if (entry.isEmissive) {
        entry.mat.emissiveIntensity = entry.baseEmissiveIntensity * emissiveMult;
      } else {
        entry.mat.color.copy(entry.baseColor).multiplyScalar(diffuseMult);
      }
    }
  });

  // 8. ALPHA Magnetic Iso-Dock & Strap
  if (isAccessory || productId === 'alpha-iso-dock') {
    return (
      <group ref={rootRef} scale={scale}>
        <Suspense fallback={null}>
          <BlenderIsoDock finish={finish} scale={1.04} />
        </Suspense>
      </group>
    );
  }

  // 2. ALPHA Nomad Pro
  if (productId === 'alpha-nomad-pro') {
    return (
      <group ref={rootRef} scale={scale}>
        <Suspense fallback={null}>
          <BlenderNomadPro finish={finish} scale={1.04} />
        </Suspense>
      </group>
    );
  }

  // 3. ALPHA Pulse Go
  if (productId === 'alpha-pulse-mini') {
    return (
      <group ref={rootRef} scale={scale}>
        <Suspense fallback={null}>
          <BlenderPulseGo finish={finish} scale={1.06} />
        </Suspense>
      </group>
    );
  }

  // 4. ALPHA Titan 800
  if (productId === 'alpha-titan-800') {
    return (
      <group ref={rootRef} scale={scale}>
        <Suspense fallback={null}>
          <BlenderTitan800 finish={finish} scale={0.98} />
        </Suspense>
      </group>
    );
  }

  // 6. ALPHA Terra Sub
  if (productId === 'alpha-terra-sub') {
    return (
      <group ref={rootRef} scale={scale}>
        <Suspense fallback={null}>
          <BlenderTerraSub finish={finish} scale={1.02} />
        </Suspense>
      </group>
    );
  }

  // 7. ALPHA Reference Duo — Matched CNC Stereo Bookshelf Pair
  if (productId === 'alpha-studio-duo') {
    return (
      <group ref={rootRef} scale={scale}>
        <Suspense fallback={null}>
          <BlenderReferenceDuo
            finish={finish}
            position={[-0.64, 0, 0]}
            rotation={[0, 0.14, 0]}
            scale={1.08}
          />
          <BlenderReferenceDuo
            finish={finish}
            position={[0.64, 0, 0]}
            rotation={[0, -0.14, 0]}
            scale={1.08}
          />
        </Suspense>
      </group>
    );
  }

  // 5. ALPHA Arc Cinema Bar — Sculpted 7.1.2 Cinema Soundbar
  if (formFactor === 'soundbar' || productId === 'alpha-arc-atmos') {
    return (
      <group ref={rootRef} scale={scale}>
        <Suspense fallback={null}>
          <BlenderArcBar finish={finish} scale={0.94} />
        </Suspense>
      </group>
    );
  }

  // 1. ALPHA Monolith 01 — Flagship CNC Billet Monolith
  return (
    <group ref={rootRef} scale={scale}>
      <Suspense fallback={null}>
        <BlenderMonolith finish={finish} scale={0.92} />
      </Suspense>
    </group>
  );
};
