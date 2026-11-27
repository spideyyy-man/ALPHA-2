import React, { useMemo, useRef, useEffect } from 'react';
import { useFrame, ThreeEvent } from '@react-three/fiber';
import * as THREE from 'three';
import { world } from '../../../world/state';
import { PALETTE } from '../../../world/palette';
import { QualityTier } from '../../../world/quality';
import { acousticEngine } from '../../../utils/audioEngine';
import { setWorldCursor } from '../../ui/Cursor';

interface SilenceTunnelProps {
  quality: QualityTier;
}

function smoothstep(e0: number, e1: number, x: number): number {
  const t = Math.max(0, Math.min(1, (x - e0) / (e1 - e0)));
  return t * t * (3 - 2 * t);
}

const SKYLIGHT_COUNT = 10;
const COLONNADE_PAIRS = 7;
const COLONNADE_TOTAL = COLONNADE_PAIRS * 2;

/**
 * ACT 01 — HOMEPAGE ARCHITECTURAL GALLERY THRESHOLD
 * - Wide sculpted basalt-and-brass parabolic arch at z = 8.4 frames the centrally
 *   illuminated Monolith 01 (z = 0) immediately on Frame 1.
 * - All side acoustic fins sit strictly outside |x| >= 7.0 so nothing EVER crosses
 *   the camera sightline during the glide into Flagship (p = 0.22).
 * - Overhead louvers pivot open smoothly as the visitor scrolls, expanding zenith
 *   gallery illumination and floor reflections.
 */
export const SilenceTunnel: React.FC<SilenceTunnelProps> = ({ quality }) => {
  const groupRef = useRef<THREE.Group>(null);
  const archRimRef = useRef<THREE.Mesh>(null);
  const zenithLightRef = useRef<THREE.SpotLight>(null);
  const galleryFillRef = useRef<THREE.PointLight>(null);
  const skylightLouversRef = useRef<THREE.InstancedMesh>(null);
  const colonnadeRef = useRef<THREE.InstancedMesh>(null);

  const clickPulseRef = useRef({
    active: false,
    time: 0,
    origin: new THREE.Vector2(0, 8.4),
  });
  const archFlareRef = useRef(0);
  const dummy = useMemo(() => new THREE.Object3D(), []);
  const finColor = useMemo(() => new THREE.Color(), []);

  // Wide monumental parabolic gallery arch (inner clear span 5.35m frames Monolith 01 generously)
  const archGeometry = useMemo(() => {
    const outerRadius = 7.4;
    const innerRadius = 5.35;
    const shape = new THREE.Shape();
    shape.absarc(0, 0, outerRadius, 0, Math.PI, false);
    shape.lineTo(-innerRadius, 0);
    shape.absarc(0, 0, innerRadius, Math.PI, 0, true);
    shape.closePath();

    const extrude = new THREE.ExtrudeGeometry(shape, {
      depth: 1.45,
      bevelEnabled: true,
      bevelThickness: 0.14,
      bevelSize: 0.12,
      bevelSegments: quality === 'low' ? 2 : 4,
      curveSegments: quality === 'low' ? 36 : 64,
    });
    extrude.center();
    return extrude;
  }, [quality]);

  const skylightGeo = useMemo(() => new THREE.BoxGeometry(11.6, 0.11, 0.56), []);
  const colonnadeGeo = useMemo(() => new THREE.BoxGeometry(0.22, 4.8, 0.86), []);

  // Refined architectural basalt gallery floor with subtle light gradient & interactive acoustic ripple
  const floorMaterial = useMemo(() => {
    return new THREE.ShaderMaterial({
      uniforms: {
        uUnfold: { value: 0 },
        uInteractionPulse: { value: -10 },
        uOrigin: { value: new THREE.Vector2(0, 8.4) },
        uInk: { value: new THREE.Color('#0c1018') },
        uSodium: { value: new THREE.Color(PALETTE.sodium) },
        uCobalt: { value: new THREE.Color('#4a7cf0') },
      },
      vertexShader: /* glsl */ `
        varying vec3 vW;
        void main() {
          vec4 wp = modelMatrix * vec4(position, 1.0);
          vW = wp.xyz;
          gl_Position = projectionMatrix * viewMatrix * wp;
        }
      `,
      fragmentShader: /* glsl */ `
        uniform float uUnfold;
        uniform float uInteractionPulse;
        uniform vec2 uOrigin;
        uniform vec3 uInk;
        uniform vec3 uSodium;
        uniform vec3 uCobalt;
        varying vec3 vW;

        void main() {
          // Hairline architectural brass & cobalt perspective guide channels
          float guideRail = smoothstep(0.028, 0.0, abs(abs(vW.x) - 3.65)) * (0.28 + 0.35 * uUnfold);
          float innerAxis = smoothstep(0.018, 0.0, abs(vW.x)) * smoothstep(14.5, 4.2, vW.z) * 0.12;

          // Soft overhead gallery light bands along corridor floor
          float skylightWash = smoothstep(0.2, 0.9, sin(vW.z * 1.45))
            * smoothstep(5.4, 0.8, abs(vW.x))
            * smoothstep(16.0, 4.0, vW.z)
            * (0.09 + uUnfold * 0.14);

          // Interactive floor acoustic wave pulse on click
          float rFromClick = length(vW.xz - uOrigin);
          float clickRadius = uInteractionPulse * 14.0;
          float clickWave = (uInteractionPulse >= 0.0)
            ? smoothstep(0.85, 0.0, abs(rFromClick - clickRadius)) * exp(-uInteractionPulse * 1.1)
            : 0.0;

          // Subtle architectural slate tile seam grid
          float gx = smoothstep(0.985, 1.0, abs(cos(vW.x * 0.85)));
          float gz = smoothstep(0.985, 1.0, abs(cos(vW.z * 0.85)));
          float seam = max(gx, gz) * 0.04;

          float horizonFade = smoothstep(23.0, 12.0, vW.z)
            * smoothstep(15.0, 9.0, abs(vW.x))
            * smoothstep(1.5, 4.8, vW.z);

          vec3 baseCol = uInk + vec3(0.025, 0.032, 0.046) * (0.65 + 0.35 * uUnfold) + vec3(seam);
          vec3 col = baseCol
            + mix(uCobalt, uSodium, step(0.0, vW.x)) * guideRail
            + uSodium * innerAxis
            + mix(vec3(0.75, 0.82, 0.96), uSodium, 0.42) * skylightWash
            + mix(uCobalt, uSodium, 0.65) * clickWave * 0.55;

          gl_FragColor = vec4(mix(vec3(0.043, 0.055, 0.075), col, horizonFade), 1.0);
        }
      `,
    });
  }, []);

  useEffect(() => {
    return () => {
      archGeometry.dispose();
      skylightGeo.dispose();
      colonnadeGeo.dispose();
      floorMaterial.dispose();
    };
  }, [archGeometry, skylightGeo, colonnadeGeo, floorMaterial]);

  useFrame((_, rawDelta) => {
    const dt = Math.min(rawDelta, 0.05);
    const p = world.progress;
    // Completely hide threshold once past Monolith gallery transition
    const isVisible = p < 0.31;
    if (groupRef.current) {
      groupRef.current.visible = isVisible;
    }
    if (!isVisible) return;

    const unfold = smoothstep(0.015, 0.16, p);
    floorMaterial.uniforms.uUnfold.value = unfold;

    if (!world.reduced && clickPulseRef.current.active) {
      clickPulseRef.current.time += dt;
      floorMaterial.uniforms.uInteractionPulse.value = clickPulseRef.current.time;
      if (clickPulseRef.current.time > 2.4) {
        clickPulseRef.current.active = false;
        floorMaterial.uniforms.uInteractionPulse.value = -10;
      }
    }
    if (archFlareRef.current > 0.001) {
      archFlareRef.current = THREE.MathUtils.damp(archFlareRef.current, 0, 2.4, dt);
    }

    // Overhead kinetic skylight louvers pivot smoothly open as visitor glides forward
    if (skylightLouversRef.current) {
      for (let i = 0; i < SKYLIGHT_COUNT; i++) {
        const t = smoothstep(i * 0.055, i * 0.055 + 0.4, unfold);
        const pitch = world.reduced ? 0.65 : 0.18 + t * 0.95;
        const z = 13.8 - i * 1.15;
        dummy.position.set(0, 6.75 + t * 0.25, z);
        dummy.rotation.set(pitch, 0, 0);
        dummy.scale.set(1, 1, 1);
        dummy.updateMatrix();
        skylightLouversRef.current.setMatrixAt(i, dummy.matrix);
      }
      skylightLouversRef.current.instanceMatrix.needsUpdate = true;
    }

    // Outer flanking acoustic colonnade fins — strictly at |x| >= 7.2 (100% clear of all camera paths)
    if (colonnadeRef.current) {
      for (let pair = 0; pair < COLONNADE_PAIRS; pair++) {
        const trigger = pair / (COLONNADE_PAIRS - 1);
        const pivot = world.reduced
          ? 0.45
          : 0.18 + smoothstep(trigger * 0.55, trigger * 0.55 + 0.38, unfold) * 0.55;
        const crest = Math.exp(-Math.pow((unfold - trigger * 0.85) * 4.0, 2));
        const z = 14.2 - pair * 1.95;

        for (let s = 0; s < 2; s++) {
          const idx = pair * 2 + s;
          const side = s === 0 ? -1 : 1;
          dummy.position.set(side * (7.35 + pivot * 0.45), 2.45, z);
          dummy.rotation.set(0, side * pivot, 0);
          dummy.scale.set(1, 1 + crest * 0.05, 1);
          dummy.updateMatrix();
          colonnadeRef.current.setMatrixAt(idx, dummy.matrix);

          finColor
            .set('#1c2230')
            .lerp(new THREE.Color(PALETTE.sodium), crest * 0.26 + archFlareRef.current * 0.35);
          colonnadeRef.current.setColorAt(idx, finColor);
        }
      }
      colonnadeRef.current.instanceMatrix.needsUpdate = true;
      if (colonnadeRef.current.instanceColor) {
        colonnadeRef.current.instanceColor.needsUpdate = true;
      }
    }

    const flare = archFlareRef.current;
    if (zenithLightRef.current) {
      zenithLightRef.current.intensity = THREE.MathUtils.damp(
        zenithLightRef.current.intensity,
        34 + unfold * 18 + flare * 24,
        5,
        dt
      );
    }
    if (galleryFillRef.current) {
      galleryFillRef.current.intensity = THREE.MathUtils.damp(
        galleryFillRef.current.intensity,
        16 + unfold * 12 + flare * 16,
        5,
        dt
      );
    }
    if (archRimRef.current) {
      const mat = archRimRef.current.material as THREE.MeshStandardMaterial;
      if (mat) {
        mat.emissiveIntensity = 0.52 + unfold * 0.48 + flare * 1.25;
      }
    }
  });

  const triggerArchResonance = (originX: number, originZ: number) => {
    clickPulseRef.current = {
      active: true,
      time: 0,
      origin: new THREE.Vector2(originX, originZ),
    };
    floorMaterial.uniforms.uOrigin.value.set(originX, originZ);
    archFlareRef.current = 1;
    acousticEngine.playClick(330);
  };

  const handleFloorClick = (e: ThreeEvent<MouseEvent>) => {
    e.stopPropagation();
    triggerArchResonance(e.point.x, e.point.z);
  };

  return (
    <group ref={groupRef}>
      {/* Illuminated Architectural Approach Floor */}
      <mesh
        position={[0, 0.004, 12]}
        rotation={[-Math.PI / 2, 0, 0]}
        material={floorMaterial}
        onClick={handleFloorClick}
        receiveShadow
      >
        <planeGeometry args={[28, 22]} />
      </mesh>

      {/* Overhead Kinetic Acoustic Skylight Louvers */}
      <instancedMesh
        ref={skylightLouversRef}
        args={[skylightGeo, undefined, SKYLIGHT_COUNT]}
      >
        <meshStandardMaterial color="#1d2433" metalness={0.68} roughness={0.3} />
      </instancedMesh>

      {/* Outer Flanking Acoustic Colonnade Fins (strictly |x| >= 7.35, clear of all views) */}
      <instancedMesh
        ref={colonnadeRef}
        args={[colonnadeGeo, undefined, COLONNADE_TOTAL]}
      >
        <meshStandardMaterial color="#ffffff" metalness={0.68} roughness={0.32} />
      </instancedMesh>

      {/* Monumental Sculpted Parabolic Gallery Arch (at z = 8.4 — behind camera at Flagship p = 0.22) */}
      <group position={[0, 2.65, 8.4]}>
        <mesh
          geometry={archGeometry}
          castShadow
          receiveShadow
          onClick={(e) => {
            e.stopPropagation();
            triggerArchResonance(0, 8.4);
          }}
          onPointerOver={(e) => {
            e.stopPropagation();
            setWorldCursor('RESONATE');
          }}
          onPointerOut={() => setWorldCursor(null)}
        >
          <meshStandardMaterial
            color="#151a24"
            metalness={0.32}
            roughness={0.64}
          />
        </mesh>

        {/* Refined Warm Brass-Sodium Inner Crown Hairline */}
        <mesh ref={archRimRef} position={[0, -2.18, 0.76]}>
          <torusGeometry args={[5.34, 0.018, 12, 84, Math.PI]} />
          <meshStandardMaterial
            color={PALETTE.sodium}
            emissive={PALETTE.sodium}
            emissiveIntensity={0.55}
            toneMapped={false}
          />
        </mesh>
      </group>

      {/* Illumination handled by constant-count global StationLightRig (zero mid-scroll shader recompiles) */}
    </group>
  );
};
