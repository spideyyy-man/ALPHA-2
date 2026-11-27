import React, { useEffect, useMemo, useRef } from 'react';
import { ThreeEvent } from '@react-three/fiber';
import * as THREE from 'three';
import { EXHIBITION_CENTER, EXHIBITION_PLINTH_RADIUS } from '../../../world/journey';
import { world } from '../../../world/state';
import { QualityTier } from '../../../world/quality';
import {
  getBrushedNormalTexture,
  getStoneConcreteMaps,
  getWoodGrainMaps,
} from '../../../world/materials/acousticTextures';
import { setWorldCursor } from '../../ui/Cursor';
import { AlphaRippleSurface } from './AlphaRippleSurface';

const PIER_COUNT = 16;
const PIER_RADIUS = 16.35;
const ALCOVE_COUNT = 8;
const SLATS_PER_ALCOVE = 9;
const LOUVER_COUNT = 24;
const OUTER_COLONNADE_COUNT = 24;
const OUTER_COURTYARD_RADIUS = 21.4;

interface GalleryArchitectureProps {
  quality: QualityTier;
  onHoverArchDetail?: (detailId: string | null) => void;
}

/**
 * THE HYBRID ARCHITECTURAL GALLERY (Sections 02, 04, 11, 13)
 * Combines three coherent architectural languages in ~16 GPU draw calls via InstancedMesh:
 *  A. Monolithic Architecture: Sculpted warm cast-concrete piers, coffered radial beams,
 *     recessed wall alcoves, and an outer daylight limestone courtyard colonnade.
 *  B. Material Architecture: Controlled hierarchy of honed dark travertine (floor/stage),
 *     warm architectural concrete (structure), quarter-sawn smoked walnut (acoustic alcoves),
 *     low-iron smoked glass (sightline portals), and satin champagne-bronze / titanium trims.
 *  C. Architectural Light: Zenithal daylight oculus with 42° titanium louvers, warm indirect
 *     clerestory wash, and deep foreground -> midground -> courtyard sightlines.
 */
export const GalleryArchitecture: React.FC<GalleryArchitectureProps> = ({
  quality,
  onHoverArchDetail,
}) => {
  const piersRef = useRef<THREE.InstancedMesh>(null);
  const pierTrimsRef = useRef<THREE.InstancedMesh>(null);
  const walnutBackingsRef = useRef<THREE.InstancedMesh>(null);
  const walnutSlatsRef = useRef<THREE.InstancedMesh>(null);
  const glassPortalsRef = useRef<THREE.InstancedMesh>(null);
  const portalMullionsRef = useRef<THREE.InstancedMesh>(null);
  const ceilingBeamsRef = useRef<THREE.InstancedMesh>(null);
  const oculusLouversRef = useRef<THREE.InstancedMesh>(null);
  const spokesRef = useRef<THREE.InstancedMesh>(null);
  const outerColumnsRef = useRef<THREE.InstancedMesh>(null);

  const stoneMaps = useMemo(() => getStoneConcreteMaps(), []);
  const woodMaps = useMemo(() => getWoodGrainMaps(), []);
  const brushedNormal = useMemo(() => getBrushedNormalTexture(), []);

  // Warm zenithal skylight dome shader above the oculus (directional natural daylight feel)
  const skylightMaterial = useMemo(() => {
    return new THREE.ShaderMaterial({
      side: THREE.DoubleSide,
      uniforms: {
        uCore: { value: new THREE.Color('#f5ede0') },
        uMid: { value: new THREE.Color('#cfc3b0') },
        uEdge: { value: new THREE.Color('#4a453e') },
      },
      vertexShader: /* glsl */ `
        varying vec2 vUv;
        void main() {
          vUv = uv;
          gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
        }
      `,
      fragmentShader: /* glsl */ `
        uniform vec3 uCore;
        uniform vec3 uMid;
        uniform vec3 uEdge;
        varying vec2 vUv;
        void main() {
          vec2 c = vUv - vec2(0.5);
          float r = length(c) * 2.0;
          // Subtle directional daylight bias from upper-left gallery orientation
          float dirBias = clamp(0.55 + (vUv.x - 0.5) * 0.35 + (vUv.y - 0.5) * 0.25, 0.0, 1.0);
          vec3 col = mix(uCore, uMid, smoothstep(0.08, 0.68, r));
          col = mix(col, uEdge, smoothstep(0.68, 1.0, r));
          col *= (0.86 + dirBias * 0.22);
          gl_FragColor = vec4(col, 1.0);
        }
      `,
    });
  }, []);

  // Sunlit outer courtyard cyclorama wall visible through the deep architectural portals
  const courtyardWallMaterial = useMemo(() => {
    return new THREE.ShaderMaterial({
      side: THREE.BackSide,
      uniforms: {
        uUpper: { value: new THREE.Color('#6b645a') },
        uWarmBand: { value: new THREE.Color('#8a7e6d') },
        uBase: { value: new THREE.Color('#23211e') },
      },
      vertexShader: /* glsl */ `
        varying vec2 vUv;
        void main() {
          vUv = uv;
          gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
        }
      `,
      fragmentShader: /* glsl */ `
        uniform vec3 uUpper;
        uniform vec3 uWarmBand;
        uniform vec3 uBase;
        varying vec2 vUv;
        void main() {
          // Soft natural clerestory daylight grazing down outer limestone courtyard wall
          vec3 col = mix(uBase, uWarmBand, smoothstep(0.05, 0.58, vUv.y));
          col = mix(col, uUpper, smoothstep(0.58, 0.98, vUv.y));
          float sunAzimuth = 0.85 + 0.18 * sin(vUv.x * 6.2831853 + 0.8);
          gl_FragColor = vec4(col * sunAzimuth, 1.0);
        }
      `,
    });
  }, []);

  useEffect(() => {
    return () => {
      skylightMaterial.dispose();
      courtyardWallMaterial.dispose();
    };
  }, [skylightMaterial, courtyardWallMaterial]);

  useEffect(() => {
    const dummy = new THREE.Object3D();
    const cx = EXHIBITION_CENTER.x;
    const cz = EXHIBITION_CENTER.z;

    // 1. 16 Monumental Warm-Concrete Piers (offset by PI/16 so all 8 product axes align cleanly with bays)
    if (piersRef.current && pierTrimsRef.current) {
      for (let i = 0; i < PIER_COUNT; i++) {
        const ang = (i / PIER_COUNT) * Math.PI * 2 + Math.PI / PIER_COUNT;
        const px = cx + PIER_RADIUS * Math.cos(ang);
        const pz = cz + PIER_RADIUS * Math.sin(ang);
        const rotY = -ang + Math.PI / 2;

        dummy.position.set(px, 3.3, pz);
        dummy.rotation.set(0, rotY, 0);
        dummy.scale.set(1, 1, 1);
        dummy.updateMatrix();
        piersRef.current.setMatrixAt(i, dummy.matrix);

        const trimR = PIER_RADIUS - 0.56;
        dummy.position.set(cx + trimR * Math.cos(ang), 3.3, cz + trimR * Math.sin(ang));
        dummy.rotation.set(0, rotY, 0);
        dummy.updateMatrix();
        pierTrimsRef.current.setMatrixAt(i, dummy.matrix);
      }
      piersRef.current.instanceMatrix.needsUpdate = true;
      pierTrimsRef.current.instanceMatrix.needsUpdate = true;
    }

    // 2. 8 Recessed Fluted Smoked-Walnut Acoustic Alcoves (even bays: 0, 2, 4, ..., 14)
    if (walnutBackingsRef.current && walnutSlatsRef.current) {
      let slatIdx = 0;
      for (let a = 0; a < ALCOVE_COUNT; a++) {
        const bayAng = ((a * 2) / PIER_COUNT) * Math.PI * 2;
        const rotY = -bayAng + Math.PI / 2;
        const backR = PIER_RADIUS + 0.42;

        dummy.position.set(
          cx + backR * Math.cos(bayAng),
          3.15,
          cz + backR * Math.sin(bayAng)
        );
        dummy.rotation.set(0, rotY, 0);
        dummy.scale.set(1, 1, 1);
        dummy.updateMatrix();
        walnutBackingsRef.current.setMatrixAt(a, dummy.matrix);

        // Tangential vector along alcove face for 9 precision timber slats
        const tx = -Math.sin(bayAng);
        const tz = Math.cos(bayAng);
        const slatR = PIER_RADIUS + 0.28;
        for (let s = 0; s < SLATS_PER_ALCOVE; s++) {
          const offset = (s - (SLATS_PER_ALCOVE - 1) * 0.5) * 0.42;
          dummy.position.set(
            cx + slatR * Math.cos(bayAng) + tx * offset,
            3.15,
            cz + slatR * Math.sin(bayAng) + tz * offset
          );
          dummy.rotation.set(0, rotY, 0);
          dummy.updateMatrix();
          walnutSlatsRef.current.setMatrixAt(slatIdx++, dummy.matrix);
        }
      }
      walnutBackingsRef.current.instanceMatrix.needsUpdate = true;
      walnutSlatsRef.current.instanceMatrix.needsUpdate = true;
    }

    // 3. Smoked-Glass Sightline Portals (odd bays, leaving -Z Studio threshold open as grand portal)
    if (glassPortalsRef.current && portalMullionsRef.current) {
      let gIdx = 0;
      let mIdx = 0;
      for (let b = 0; b < ALCOVE_COUNT; b++) {
        const bayAng = ((b * 2 + 1) / PIER_COUNT) * Math.PI * 2;
        // Leave the -Z Studio transition axis (sin(bayAng) < -0.92) as an open threshold portal
        const isStudioThreshold = Math.sin(bayAng) < -0.92;
        const rotY = -bayAng + Math.PI / 2;
        const glassR = PIER_RADIUS + 0.12;

        if (!isStudioThreshold && gIdx < 7) {
          dummy.position.set(
            cx + glassR * Math.cos(bayAng),
            2.85,
            cz + glassR * Math.sin(bayAng)
          );
          dummy.rotation.set(0, rotY, 0);
          dummy.scale.set(1, 1, 1);
          dummy.updateMatrix();
          glassPortalsRef.current.setMatrixAt(gIdx++, dummy.matrix);

          const tx = -Math.sin(bayAng);
          const tz = Math.cos(bayAng);
          for (const mOff of [-1.05, 1.05]) {
            if (mIdx < 14) {
              dummy.position.set(
                cx + (glassR - 0.03) * Math.cos(bayAng) + tx * mOff,
                2.85,
                cz + (glassR - 0.03) * Math.sin(bayAng) + tz * mOff
              );
              dummy.rotation.set(0, rotY, 0);
              dummy.updateMatrix();
              portalMullionsRef.current.setMatrixAt(mIdx++, dummy.matrix);
            }
          }
        }
      }
      glassPortalsRef.current.count = gIdx;
      portalMullionsRef.current.count = mIdx;
      glassPortalsRef.current.instanceMatrix.needsUpdate = true;
      portalMullionsRef.current.instanceMatrix.needsUpdate = true;
    }

    // 4. 16 Radial Coffered Concrete Ceiling Beams spanning Oculus (r=5.8) to Perimeter (r=16.6)
    if (ceilingBeamsRef.current) {
      for (let i = 0; i < PIER_COUNT; i++) {
        const ang = (i / PIER_COUNT) * Math.PI * 2 + Math.PI / PIER_COUNT;
        const midR = 11.2;
        dummy.position.set(cx + midR * Math.cos(ang), 6.42, cz + midR * Math.sin(ang));
        dummy.rotation.set(0, -ang, 0);
        dummy.scale.set(1, 1, 1);
        dummy.updateMatrix();
        ceilingBeamsRef.current.setMatrixAt(i, dummy.matrix);
      }
      ceilingBeamsRef.current.instanceMatrix.needsUpdate = true;
    }

    // 5. 24 Brushed Titanium Daylight Louvers inside Zenithal Oculus (tilted 42° to diffuse skylight)
    if (oculusLouversRef.current) {
      for (let li = 0; li < LOUVER_COUNT; li++) {
        const zOff = (li - (LOUVER_COUNT - 1) * 0.5) * 0.44;
        const chordHalf = Math.sqrt(Math.max(0.2, 5.55 * 5.55 - zOff * zOff));
        dummy.position.set(cx, 6.68, cz + zOff);
        dummy.rotation.set(0.68, 0, 0);
        dummy.scale.set(chordHalf * 2, 1, 1);
        dummy.updateMatrix();
        oculusLouversRef.current.setMatrixAt(li, dummy.matrix);
      }
      oculusLouversRef.current.instanceMatrix.needsUpdate = true;
    }

    // 6. 8 Radial Satin Champagne-Bronze Floor Expansion Datum Lines
    if (spokesRef.current) {
      for (let si = 0; si < 8; si++) {
        const sAng = (si / 8) * Math.PI * 2;
        dummy.position.set(cx + Math.cos(sAng) * 9.8, 0.025, cz + Math.sin(sAng) * 9.8);
        dummy.rotation.set(0, -sAng, 0);
        dummy.scale.set(1, 1, 1);
        dummy.updateMatrix();
        spokesRef.current.setMatrixAt(si, dummy.matrix);
      }
      spokesRef.current.instanceMatrix.needsUpdate = true;
    }

    // 7. Outer Daylight Courtyard Limestone Colonnade (background architectural sightlines)
    if (outerColumnsRef.current) {
      for (let ci = 0; ci < OUTER_COLONNADE_COUNT; ci++) {
        const cAng = (ci / OUTER_COLONNADE_COUNT) * Math.PI * 2;
        dummy.position.set(
          cx + OUTER_COURTYARD_RADIUS * Math.cos(cAng),
          3.4,
          cz + OUTER_COURTYARD_RADIUS * Math.sin(cAng)
        );
        dummy.rotation.set(0, -cAng, 0);
        dummy.scale.set(1, 1, 1);
        dummy.updateMatrix();
        outerColumnsRef.current.setMatrixAt(ci, dummy.matrix);
      }
      outerColumnsRef.current.instanceMatrix.needsUpdate = true;
    }
  }, []);

  const handleArchEnter = (id: string) => (e: ThreeEvent<PointerEvent>) => {
    if (world.station !== 'exhibition' || world.focus.active) return;
    e.stopPropagation();
    world.exhibition.hoveredArchDetail = id;
    onHoverArchDetail?.(id);
    setWorldCursor('DETAIL');
  };

  const handleArchLeave = () => {
    if (world.exhibition.hoveredArchDetail) {
      world.exhibition.hoveredArchDetail = null;
      onHoverArchDetail?.(null);
      setWorldCursor(null);
    }
  };

  const cx = EXHIBITION_CENTER.x;
  const cz = EXHIBITION_CENTER.z;

  return (
    <group>
      {/* Main Honed Dark Travertine Gallery Floor (Calibrated Matte Stone, Zero Mirror Glare) */}
      <mesh
        position={[cx, 0.018, cz]}
        rotation={[-Math.PI / 2, 0, 0]}
        receiveShadow
      >
        <circleGeometry args={[17.2, 72]} />
        <meshStandardMaterial
          color="#242220"
          map={stoneMaps.map}
          normalMap={stoneMaps.normalMap}
          roughness={0.82}
          metalness={0.08}
          envMapIntensity={0.22}
        />
      </mesh>

      {/* Outer Sunlit Limestone Courtyard Floor (Visible Through Sightline Portals) */}
      <mesh position={[cx, 0.012, cz]} rotation={[-Math.PI / 2, 0, 0]}>
        <ringGeometry args={[17.1, 24.8, 72]} />
        <meshStandardMaterial
          color="#3a3630"
          map={stoneMaps.map}
          normalMap={stoneMaps.normalMap}
          roughness={0.86}
          metalness={0.04}
          envMapIntensity={0.28}
        />
      </mesh>

      {/* Central Honed Basalt Acoustic Court Medallion */}
      <mesh
        position={[cx, 0.022, cz]}
        rotation={[-Math.PI / 2, 0, 0]}
        receiveShadow
        onPointerOver={handleArchEnter('travertine-datum')}
        onPointerOut={handleArchLeave}
      >
        <circleGeometry args={[5.15, 64]} />
        <meshStandardMaterial
          color="#1c1b19"
          map={stoneMaps.map}
          normalMap={stoneMaps.normalMap}
          roughness={0.78}
          metalness={0.12}
          envMapIntensity={0.24}
        />
      </mesh>

      {/* Recessed Honed Stone Exhibition Plinth Track */}
      <mesh position={[cx, 0.021, cz]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
        <ringGeometry
          args={[EXHIBITION_PLINTH_RADIUS - 1.15, EXHIBITION_PLINTH_RADIUS + 1.15, 96]}
        />
        <meshStandardMaterial
          color="#181716"
          roughness={0.72}
          metalness={0.18}
          envMapIntensity={0.25}
        />
      </mesh>

      {/* Precision Satin Champagne-Bronze Floor Expansion Joints (Pure Metallic PBR — Zero Neon Glow) */}
      {[5.16, EXHIBITION_PLINTH_RADIUS, 9.4, 14.8].map((r, ri) => (
        <mesh
          key={`datum-ring-${ri}`}
          position={[cx, 0.026, cz]}
          rotation={[Math.PI / 2, 0, 0]}
        >
          <torusGeometry args={[r, 0.011, 8, 96]} />
          <meshStandardMaterial color="#8f7248" metalness={0.9} roughness={0.26} />
        </mesh>
      ))}

      {/* Instanced 8 Radial Bronze Expansion Spokes (1 Draw Call) */}
      <instancedMesh
        ref={spokesRef}
        args={[undefined, undefined, 8]}
        frustumCulled={false}
      >
        <boxGeometry args={[9.2, 0.005, 0.016]} />
        <meshStandardMaterial color="#8c6f46" metalness={0.88} roughness={0.28} />
      </instancedMesh>

      {/* THE ALPHA RIPPLE — Selection-Triggered Acoustic Floor Wave */}
      <AlphaRippleSurface />

      {/* Stepped Monolithic Gallery Perimeter Plinth Curb */}
      <mesh position={[cx, 0.08, cz]} rotation={[-Math.PI / 2, 0, 0]}>
        <ringGeometry args={[15.55, 17.35, 72]} />
        <meshStandardMaterial
          color="#38342e"
          map={stoneMaps.map}
          normalMap={stoneMaps.normalMap}
          roughness={0.82}
          metalness={0.06}
          envMapIntensity={0.36}
        />
      </mesh>

      {/* 16 Monumental Sculpted Warm-Concrete Piers + Brushed Titanium Shadow-Gap Reveals (2 Draw Calls) */}
      <instancedMesh
        ref={piersRef}
        args={[undefined, undefined, PIER_COUNT]}
        frustumCulled={false}
        receiveShadow
      >
        <boxGeometry args={[1.48, 6.6, 1.18]} />
        <meshStandardMaterial
          color="#4a443c"
          map={stoneMaps.map}
          normalMap={stoneMaps.normalMap}
          roughness={0.8}
          metalness={0.06}
          envMapIntensity={0.44}
        />
      </instancedMesh>
      <instancedMesh
        ref={pierTrimsRef}
        args={[undefined, undefined, PIER_COUNT]}
        frustumCulled={false}
      >
        <boxGeometry args={[0.045, 6.4, 0.04]} />
        <meshStandardMaterial
          color="#9c9180"
          normalMap={brushedNormal}
          metalness={0.86}
          roughness={0.26}
          envMapIntensity={0.65}
        />
      </instancedMesh>

      {/* 8 Recessed Fluted Smoked-Walnut Acoustic Alcoves (2 Draw Calls for 8 Backings + 72 Timber Slats) */}
      <instancedMesh
        ref={walnutBackingsRef}
        args={[undefined, undefined, ALCOVE_COUNT]}
        frustumCulled={false}
        onPointerOver={handleArchEnter('walnut-alcoves')}
        onPointerOut={handleArchLeave}
      >
        <boxGeometry args={[4.85, 6.1, 0.18]} />
        <meshStandardMaterial
          color="#2b1d13"
          roughness={0.86}
          metalness={0.04}
          envMapIntensity={0.32}
        />
      </instancedMesh>
      <instancedMesh
        ref={walnutSlatsRef}
        args={[undefined, undefined, ALCOVE_COUNT * SLATS_PER_ALCOVE]}
        frustumCulled={false}
        receiveShadow
      >
        <boxGeometry args={[0.14, 5.85, 0.22]} />
        <meshStandardMaterial
          color="#6e482d"
          map={woodMaps.map}
          normalMap={woodMaps.normalMap}
          roughness={0.58}
          metalness={0.05}
          envMapIntensity={0.48}
        />
      </instancedMesh>

      {/* 7 Low-Iron Smoked Glass Sightline Portals + Anodized Mullions (2 Draw Calls) */}
      <instancedMesh
        ref={glassPortalsRef}
        args={[undefined, undefined, 8]}
        frustumCulled={false}
      >
        <boxGeometry args={[4.45, 5.4, 0.04]} />
        <meshStandardMaterial
          color="#262d36"
          metalness={0.32}
          roughness={0.14}
          transparent
          opacity={0.34}
          depthWrite={false}
        />
      </instancedMesh>
      <instancedMesh
        ref={portalMullionsRef}
        args={[undefined, undefined, 16]}
        frustumCulled={false}
      >
        <boxGeometry args={[0.045, 5.45, 0.08]} />
        <meshStandardMaterial
          color="#857a6b"
          metalness={0.88}
          roughness={0.25}
          envMapIntensity={0.6}
        />
      </instancedMesh>

      {/* Upper Monolithic Cast-Concrete Entablature Ring */}
      <mesh position={[cx, 6.45, cz]} rotation={[Math.PI / 2, 0, 0]} frustumCulled={false}>
        <torusGeometry args={[PIER_RADIUS - 0.15, 0.42, 12, 72]} />
        <meshStandardMaterial
          color="#464038"
          map={stoneMaps.map}
          normalMap={stoneMaps.normalMap}
          roughness={0.82}
          metalness={0.05}
          envMapIntensity={0.42}
        />
      </mesh>

      {/* 16 Radial Coffered Cast-Concrete Ceiling Beams (1 Draw Call) */}
      <instancedMesh
        ref={ceilingBeamsRef}
        args={[undefined, undefined, PIER_COUNT]}
        frustumCulled={false}
      >
        <boxGeometry args={[10.8, 0.46, 0.34]} />
        <meshStandardMaterial
          color="#443f37"
          map={stoneMaps.map}
          normalMap={stoneMaps.normalMap}
          roughness={0.82}
          metalness={0.05}
          envMapIntensity={0.4}
        />
      </instancedMesh>

      {/* Central Zenithal Daylight Oculus Ring + 24 Brushed Titanium Acoustic Louvers */}
      <mesh
        position={[cx, 6.45, cz]}
        rotation={[Math.PI / 2, 0, 0]}
        frustumCulled={false}
        onPointerOver={handleArchEnter('oculus-louvers')}
        onPointerOut={handleArchLeave}
      >
        <torusGeometry args={[5.75, 0.32, 16, 72]} />
        <meshStandardMaterial
          color="#4a443b"
          map={stoneMaps.map}
          normalMap={stoneMaps.normalMap}
          roughness={0.8}
          metalness={0.08}
          envMapIntensity={0.45}
        />
      </mesh>
      {/* Subtle Satin Bronze Inner Oculus Trim */}
      <mesh position={[cx, 6.24, cz]} rotation={[Math.PI / 2, 0, 0]} frustumCulled={false}>
        <torusGeometry args={[5.58, 0.03, 10, 72]} />
        <meshStandardMaterial color="#aa8858" metalness={0.9} roughness={0.24} />
      </mesh>
      <instancedMesh
        ref={oculusLouversRef}
        args={[undefined, undefined, LOUVER_COUNT]}
        frustumCulled={false}
      >
        <boxGeometry args={[1.0, 0.24, 0.028]} />
        <meshStandardMaterial
          color="#9c9589"
          normalMap={brushedNormal}
          metalness={0.84}
          roughness={0.28}
          envMapIntensity={0.65}
        />
      </instancedMesh>

      {/* Zenithal Natural Skylight Diffuser Plane Above Oculus */}
      <mesh
        position={[cx, 7.05, cz]}
        rotation={[Math.PI / 2, 0, 0]}
        material={skylightMaterial}
        frustumCulled={false}
      >
        <circleGeometry args={[5.9, 48]} />
      </mesh>

      {/* Outer Daylight Courtyard Limestone Colonnade & Sunlit Backdrop (Background Sightlines) */}
      {quality !== 'low' && (
        <group>
          <instancedMesh
            ref={outerColumnsRef}
            args={[undefined, undefined, OUTER_COLONNADE_COUNT]}
            frustumCulled={false}
          >
            <cylinderGeometry args={[0.32, 0.36, 6.8, 20]} />
            <meshStandardMaterial
              color="#5e574d"
              map={stoneMaps.map}
              normalMap={stoneMaps.normalMap}
              roughness={0.82}
              metalness={0.04}
              envMapIntensity={0.5}
            />
          </instancedMesh>
          <mesh position={[cx, 3.6, cz]} material={courtyardWallMaterial} frustumCulled={false}>
            <cylinderGeometry args={[24.6, 24.6, 7.6, 48, 1, true]} />
          </mesh>
        </group>
      )}
    </group>
  );
};
