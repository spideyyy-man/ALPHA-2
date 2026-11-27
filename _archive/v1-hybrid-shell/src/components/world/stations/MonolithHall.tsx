import React, { useMemo, useRef, useEffect, Suspense } from 'react';
import { useFrame, ThreeEvent } from '@react-three/fiber';
import { MeshReflectorMaterial, ContactShadows } from '@react-three/drei';
import * as THREE from 'three';
import { world } from '../../../world/state';
import { PALETTE } from '../../../world/palette';
import { QUALITY_PRESETS, QualityTier } from '../../../world/quality';
import { flagshipLocalProgress } from '../../../world/journey';
import { acousticEngine } from '../../../utils/audioEngine';
import { setWorldCursor } from '../../ui/Cursor';
import { WorldText } from '../WorldText';
import { LightShaft } from '../LightShaft';
import { BlobShadow } from '../BlobShadow';
import { TransducerModel } from '../../3d/TransducerModel';
import { BlenderReferenceDuo, BlenderArcBar } from '../../3d/BlenderAssets';
import { getRoundedBoxGeometry } from '../../3d/speakerGeometries';
import {
  getStoneConcreteMaps,
  getWoodGrainMaps,
  getBrushedNormalTexture,
} from '../../../world/materials/acousticTextures';

interface MonolithHallProps {
  quality: QualityTier;
  soundEnabled: boolean;
  frequency: number;
}

function smoothstep(e0: number, e1: number, x: number): number {
  const t = Math.max(0, Math.min(1, (x - e0) / (e1 - e0)));
  return t * t * (3 - 2 * t);
}

/**
 * ACT 01 & 02 — LUMINOUS ARCHITECTURAL FLAGSHIP CHAMBER
 * - Centers Monolith 01 immediately at z = 0 with a balanced studio key / fill / dual-rim
 *   lighting rig and subtle radial atmospheric architectural cyclorama backdrop.
 * - Eliminates the dark void homepage feel while preserving ALPHA's sculpted dark-luxury mood.
 * - Cleanly transitions out before Worlds begin (p >= 0.345).
 */
export const MonolithHall: React.FC<MonolithHallProps> = ({
  quality,
  soundEnabled,
  frequency,
}) => {
  const groupRef = useRef<THREE.Group>(null);
  const backdropTextRef = useRef<THREE.Group>(null);
  const qrdMeshRef = useRef<THREE.InstancedMesh>(null);
  const platformRef = useRef<THREE.Group>(null);
  const duoBayRef = useRef<THREE.Group>(null);
  const arcBayRef = useRef<THREE.Group>(null);
  const showroomArchRef = useRef<THREE.Group>(null);
  const keyLightRef = useRef<THREE.SpotLight>(null);
  const fillLightRef = useRef<THREE.PointLight>(null);
  const rimLeftRef = useRef<THREE.PointLight>(null);
  const rimRightRef = useRef<THREE.PointLight>(null);
  const duoKeyLightRef = useRef<THREE.PointLight>(null);
  const arcKeyLightRef = useRef<THREE.PointLight>(null);

  const stoneMaps = useMemo(() => getStoneConcreteMaps(), []);
  const woodMaps = useMemo(() => getWoodGrainMaps(), []);
  const brushedNormal = useMemo(() => getBrushedNormalTexture(), []);

  const duoCredenzaGeo = useMemo(
    () => getRoundedBoxGeometry(2.65, 0.72, 0.84, 3, 0.03),
    []
  );
  const arcCredenzaGeo = useMemo(
    () => getRoundedBoxGeometry(3.45, 0.68, 0.82, 3, 0.03),
    []
  );

  // Architectural acoustic diffuser ribs along outer walls (far clear at |x| = 11.2)
  const qrdSpecs = useMemo(() => {
    const specs: { x: number; z: number; depth: number; sign: number }[] = [];
    for (let i = 0; i < 22; i++) {
      const z = -9.5 + i * 0.95;
      const depth = (((i * i) % 13) / 13) * 1.15 + 0.28;
      specs.push({ x: -11.4, z, depth, sign: 1 });
      specs.push({ x: 11.4, z, depth, sign: -1 });
    }
    return specs;
  }, []);

  const dummy = useMemo(() => new THREE.Object3D(), []);

  // Luminous atmospheric architectural backdrop gradient behind Monolith 01
  const backdropMaterial = useMemo(() => {
    return new THREE.ShaderMaterial({
      side: THREE.FrontSide,
      uniforms: {
        uTime: { value: 0 },
        uReveal: { value: 0 },
        uInk: { value: new THREE.Color('#090d14') },
        uSlate: { value: new THREE.Color('#1d273c') },
        uWarm: { value: new THREE.Color('#4a3420') },
      },
      vertexShader: /* glsl */ `
        varying vec2 vUv;
        void main() {
          vUv = uv;
          gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
        }
      `,
      fragmentShader: /* glsl */ `
        uniform float uTime;
        uniform float uReveal;
        uniform vec3 uInk;
        uniform vec3 uSlate;
        uniform vec3 uWarm;
        varying vec2 vUv;

        void main() {
          vec2 c = vUv - vec2(0.5, 0.42);
          float r = length(c * vec2(1.05, 1.45));
          float halo = smoothstep(0.76, 0.04, r);
          float warmCore = smoothstep(0.46, 0.0, length((vUv - vec2(0.5, 0.34)) * vec2(1.1, 1.6)));
          float ribs = smoothstep(0.92, 1.0, abs(sin(vUv.x * 46.0))) * 0.04 * halo;
          float breathe = 0.95 + 0.05 * sin(uTime * 0.7);

          vec3 col = mix(uInk, uSlate, halo * (0.72 + 0.18 * uReveal) * breathe);
          col = mix(col, uWarm, warmCore * (0.48 + 0.2 * uReveal));
          col += vec3(0.95, 0.76, 0.52) * ribs;

          // Smooth outer vignette blend into world fog/ink
          float edgeFade = smoothstep(0.5, 0.14, abs(vUv.x - 0.5)) * smoothstep(0.0, 0.16, vUv.y) * smoothstep(1.0, 0.72, vUv.y);
          gl_FragColor = vec4(mix(uInk, col, edgeFade), 1.0);
        }
      `,
    });
  }, []);

  // Refined concentric acoustic light ripples on the gallery floor
  const ringsMaterial = useMemo(() => {
    return new THREE.ShaderMaterial({
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
      uniforms: {
        uTime: { value: 0 },
        uLevel: { value: 0 },
        uKickAge: { value: 1 },
        uSodium: { value: new THREE.Color(PALETTE.sodium) },
        uCobalt: { value: new THREE.Color(PALETTE.cobalt) },
      },
      vertexShader: /* glsl */ `
        varying vec2 vUv;
        void main() {
          vUv = uv;
          gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
        }
      `,
      fragmentShader: /* glsl */ `
        uniform float uTime;
        uniform float uLevel;
        uniform float uKickAge;
        uniform vec3 uSodium;
        uniform vec3 uCobalt;
        varying vec2 vUv;

        void main() {
          float r = length(vUv - vec2(0.5)) * 2.0;
          float rings = smoothstep(0.978, 1.0, abs(sin((r * 22.0 - uTime * 1.2) * 3.14159))) * (0.14 + uLevel * 0.45);
          float kickRing = smoothstep(0.032, 0.0, abs(r - uKickAge * 0.9)) * (1.0 - uKickAge) * 0.65;
          float floorAura = smoothstep(0.56, 0.12, r) * 0.14;
          float fade = smoothstep(0.98, 0.16, r) * smoothstep(0.11, 0.16, r);
          vec3 col = mix(uSodium, uCobalt, smoothstep(0.18, 0.85, r));
          float alpha = (rings + kickRing) * fade + floorAura * smoothstep(0.08, 0.15, r);
          gl_FragColor = vec4(col, alpha);
        }
      `,
    });
  }, []);

  useEffect(() => {
    return () => {
      backdropMaterial.dispose();
      ringsMaterial.dispose();
    };
  }, [backdropMaterial, ringsMaterial]);

  useFrame((state) => {
    const p = world.progress;
    const isVisible = p < 0.34 || p > 0.96;
    if (groupRef.current) {
      groupRef.current.visible = isVisible;
    }
    if (backdropTextRef.current) {
      // Subtle architectural wall watermark stays strictly behind Monolith, hides before world sweep
      backdropTextRef.current.visible = p < 0.29;
    }
    if (!isVisible) return;

    const t = state.clock.getElapsedTime();
    const heroReveal = smoothstep(0.02, 0.18, p);

    if (!world.reduced) {
      ringsMaterial.uniforms.uTime.value = t;
      backdropMaterial.uniforms.uTime.value = t;
    }
    backdropMaterial.uniforms.uReveal.value = heroReveal;
    ringsMaterial.uniforms.uLevel.value = world.audio.level;
    ringsMaterial.uniforms.uKickAge.value = world.audio.kickAge;

    if (platformRef.current) {
      platformRef.current.position.y = -0.06 + heroReveal * 0.06;
    }

    if (qrdMeshRef.current) {
      for (let i = 0; i < qrdSpecs.length; i++) {
        const s = qrdSpecs[i];
        const d = s.depth;
        dummy.position.set(s.x + s.sign * (d * 0.5), 4.2, s.z);
        dummy.rotation.set(0, 0, 0);
        dummy.scale.set(d, 8.4, 0.44);
        dummy.updateMatrix();
        qrdMeshRef.current.setMatrixAt(i, dummy.matrix);
      }
      qrdMeshRef.current.instanceMatrix.needsUpdate = true;
    }

    // Immediate luminous product lighting right from p = 0.00 (rises gently on Flagship reveal)
    const u = flagshipLocalProgress(p);
    const showroomReveal = smoothstep(0.11, 0.23, u);
    const duoFocus =
      smoothstep(0.21, 0.32, u) * (1 - smoothstep(0.47, 0.56, u)) +
      smoothstep(0.67, 0.78, u) * 0.85;
    const arcFocus =
      smoothstep(0.45, 0.56, u) * (1 - smoothstep(0.7, 0.78, u)) +
      smoothstep(0.67, 0.78, u) * 0.85;

    const hovId = world.flagship.hoveredId;
    const inspId = world.flagship.inspectedId;

    const monolithBoost =
      (hovId === 'alpha-monolith-01' ? 0.25 : 0) +
      (inspId === 'alpha-monolith-01' ? 0.35 : 0);
    const duoBoost =
      (hovId === 'alpha-studio-duo' ? 0.35 : 0) +
      (inspId === 'alpha-studio-duo' ? 0.45 : 0);
    const arcBoost =
      (hovId === 'alpha-arc-atmos' ? 0.35 : 0) +
      (inspId === 'alpha-arc-atmos' ? 0.45 : 0);

    const intensityBoost = 0.88 + 0.18 * heroReveal + monolithBoost;
    if (keyLightRef.current) {
      keyLightRef.current.intensity = THREE.MathUtils.lerp(
        keyLightRef.current.intensity,
        66 * intensityBoost,
        0.1
      );
    }
    if (fillLightRef.current) {
      fillLightRef.current.intensity = THREE.MathUtils.lerp(
        fillLightRef.current.intensity,
        32 * intensityBoost,
        0.1
      );
    }
    if (rimLeftRef.current) {
      rimLeftRef.current.intensity = THREE.MathUtils.lerp(
        rimLeftRef.current.intensity,
        28 * intensityBoost,
        0.1
      );
    }
    if (rimRightRef.current) {
      rimRightRef.current.intensity = THREE.MathUtils.lerp(
        rimRightRef.current.intensity,
        30 * intensityBoost,
        0.1
      );
    }

    if (duoKeyLightRef.current) {
      duoKeyLightRef.current.intensity = THREE.MathUtils.lerp(
        duoKeyLightRef.current.intensity,
        (10 + duoFocus * 28) * (1 + duoBoost),
        0.12
      );
    }
    if (arcKeyLightRef.current) {
      // Subtle horizontal light travel during Frame 06 inspection (u = 0.59..0.69)
      const hTraverse = smoothstep(0.59, 0.67, u) * (1 - smoothstep(0.67, 0.71, u));
      arcKeyLightRef.current.position.x = 4.85 + hTraverse * 0.95;
      arcKeyLightRef.current.intensity = THREE.MathUtils.lerp(
        arcKeyLightRef.current.intensity,
        (10 + arcFocus * 28) * (1 + arcBoost),
        0.12
      );
    }

    if (showroomArchRef.current) {
      showroomArchRef.current.visible = u > 0.08;
    }
    if (duoBayRef.current) {
      duoBayRef.current.visible = u > 0.1;
      const targetY = hovId === 'alpha-studio-duo' ? 0.04 : 0;
      duoBayRef.current.position.y = THREE.MathUtils.lerp(
        duoBayRef.current.position.y,
        targetY * showroomReveal,
        0.12
      );
    }
    if (arcBayRef.current) {
      arcBayRef.current.visible = u > 0.1;
      const targetY = hovId === 'alpha-arc-atmos' ? 0.04 : 0;
      arcBayRef.current.position.y = THREE.MathUtils.lerp(
        arcBayRef.current.position.y,
        targetY * showroomReveal,
        0.12
      );
    }
  });

  const handleFlagshipOver =
    (id: string, label: string) => (e: ThreeEvent<PointerEvent>) => {
      if (world.progress > 0.305) return;
      e.stopPropagation();
      if (world.flagship.hoveredId !== id) {
        world.flagship.hoveredId = id;
        window.dispatchEvent(
          new CustomEvent('alpha:flagship-hover', { detail: id })
        );
      }
      setWorldCursor(label);
    };

  const handleFlagshipOut = () => {
    if (world.flagship.hoveredId !== null) {
      world.flagship.hoveredId = null;
      window.dispatchEvent(
        new CustomEvent('alpha:flagship-hover', { detail: null })
      );
    }
    setWorldCursor(null);
  };

  const handleFlagshipClick = (id: string) => (e: ThreeEvent<MouseEvent>) => {
    if (world.progress > 0.305) return;
    e.stopPropagation();
    acousticEngine.playClick(640);
    const nextId = world.flagship.inspectedId === id ? null : id;
    world.flagship.inspectedId = nextId;
    window.dispatchEvent(
      new CustomEvent('alpha:flagship-inspect', { detail: nextId })
    );
  };

  const useReflector = QUALITY_PRESETS[quality].reflector;

  return (
    <group ref={groupRef}>
      {/* Reflective Dark Architectural Stone Floor */}
      <mesh position={[0, 0, 0]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
        <planeGeometry args={[36, 26]} />
        {useReflector ? (
          <MeshReflectorMaterial
            blur={[200, 60]}
            resolution={256}
            mixBlur={0.8}
            mixStrength={1.25}
            roughness={0.62}
            depthScale={1}
            minDepthThreshold={0.4}
            maxDepthThreshold={1.4}
            color="#151b27"
            metalness={0.58}
            mirror={0.42}
          />
        ) : (
          <meshStandardMaterial
            color="#111620"
            map={stoneMaps.map}
            normalMap={stoneMaps.normalMap}
            roughness={0.82}
            metalness={0.14}
            envMapIntensity={0.22}
          />
        )}
      </mesh>

      {/* Luminous Atmospheric Architectural Backdrop Wall (eliminates flat black homepage void) */}
      <mesh position={[0, 4.4, -8.8]} material={backdropMaterial}>
        <planeGeometry args={[28, 12.5]} />
      </mesh>

      {/* Architectural Acoustic Floor Wave Rings */}
      <mesh
        position={[0, 0.015, 0]}
        rotation={[-Math.PI / 2, 0, 0]}
        material={ringsMaterial}
      >
        <planeGeometry args={[22, 22]} />
      </mesh>

      {/* Flanking QRD Architectural Acoustic Diffuser Walls */}
      <instancedMesh
        ref={qrdMeshRef}
        args={[undefined, undefined, qrdSpecs.length]}
        frustumCulled={false}
      >
        <boxGeometry args={[1, 1, 1]} />
        <meshStandardMaterial
          color="#1c2230"
          roughness={0.5}
          metalness={0.48}
        />
      </instancedMesh>

      {/* Sculpted Flagship Dais & Centrally Framed Monolith 01 (Primary Flagship Anchor) */}
      <group
        ref={platformRef}
        onPointerOver={handleFlagshipOver('alpha-monolith-01', 'INSPECT MONOLITH 01')}
        onPointerOut={handleFlagshipOut}
        onClick={handleFlagshipClick('alpha-monolith-01')}
      >
        <mesh position={[0, 0.08, 0]} receiveShadow>
          <boxGeometry args={[3.4, 0.16, 2.5]} />
          <meshStandardMaterial
            color="#151922"
            map={stoneMaps.map}
            roughnessMap={stoneMaps.roughnessMap}
            normalMap={stoneMaps.normalMap}
            roughness={0.34}
            metalness={0.62}
          />
        </mesh>
        <mesh position={[0, 0.22, 0]} receiveShadow>
          <boxGeometry args={[2.8, 0.12, 2.05]} />
          <meshStandardMaterial
            color="#1e2431"
            normalMap={brushedNormal}
            roughness={0.26}
            metalness={0.82}
          />
        </mesh>
        {/* Subtle Machined Bronze Plinth Trim */}
        <mesh position={[0, 0.285, 1.03]}>
          <boxGeometry args={[2.4, 0.014, 0.016]} />
          <meshStandardMaterial
            color="#c9964a"
            metalness={0.92}
            roughness={0.2}
            emissive={PALETTE.sodium}
            emissiveIntensity={0.45}
          />
        </mesh>

        <BlobShadow position={[0, 0.29, 0]} size={4.0} opacity={0.68} />

        {/* Centrally Framed Flagship Monolith 01 (always cleanly assembled in hero gallery) */}
        <TransducerModel
          finish="titanium"
          grilleMaterial="anodized"
          formFactor="monolith"
          scale={2.05}
          position={[0, 2.52, 0]}
          pointerParallax
          frequency={frequency}
          soundEnabled={soundEnabled}
          isReducedMotion={world.reduced}
        />
      </group>

      {/* ================================================================= */}
      {/* LUXURY PHYSICAL AUDIO SHOWROOM ARCHITECTURE (Revealed Frame 02+)  */}
      {/* ================================================================= */}
      <group ref={showroomArchRef}>
        {/* Coffered Timber & Travertine Architectural Ceiling Beams + Indirect Warm Cove Strips */}
        {[-5.2, -1.6, 2.0, 5.6].map((cz, ci) => (
          <group key={`showroom-beam-${ci}`} position={[0, 6.75, cz]}>
            <mesh>
              <boxGeometry args={[17.6, 0.26, 0.42]} />
              <meshStandardMaterial
                color="#261d16"
                map={woodMaps.map}
                roughness={0.58}
              />
            </mesh>
            <mesh position={[0, -0.14, 0.22]}>
              <boxGeometry args={[14.2, 0.016, 0.025]} />
              <meshStandardMaterial
                color="#ffd699"
                emissive={PALETTE.sodium}
                emissiveIntensity={0.65}
              />
            </mesh>
          </group>
        ))}

        {/* Rear Architectural Limestone Portal Passage (Frame 10 Transition Gateway at z = -7.8) */}
        <group position={[3.2, 2.6, -7.8]}>
          <mesh position={[-2.2, 0, 0]}>
            <boxGeometry args={[0.48, 5.2, 0.65]} />
            <meshStandardMaterial color="#1d222c" map={stoneMaps.map} roughness={0.56} />
          </mesh>
          <mesh position={[2.2, 0, 0]}>
            <boxGeometry args={[0.48, 5.2, 0.65]} />
            <meshStandardMaterial color="#1d222c" map={stoneMaps.map} roughness={0.56} />
          </mesh>
          <mesh position={[0, 2.48, 0]}>
            <boxGeometry args={[4.88, 0.36, 0.68]} />
            <meshStandardMaterial color="#2a2018" map={woodMaps.map} roughness={0.52} />
          </mesh>
          <mesh position={[0, 2.28, 0.35]}>
            <boxGeometry args={[3.9, 0.018, 0.02]} />
            <meshStandardMaterial
              color={PALETTE.sodium}
              emissive={PALETTE.sodium}
              emissiveIntensity={0.75}
            />
          </mesh>
        </group>
      </group>

      {/* Grounded Architectural Contact Shadows across all 3 Flagship Bays (High-tier dedicated GPUs only) */}
      {QUALITY_PRESETS[quality].contactShadows && (
        <ContactShadows
          position={[0, 0.02, -1.2]}
          opacity={0.55}
          scale={18}
          blur={2.2}
          far={4.5}
          frames={1}
          resolution={256}
          color="#04060a"
        />
      )}

      {/* ================================================================= */}
      {/* LEFT AUDIOPHILE LISTENING BAY: ALPHA REFERENCE DUO (Frames 03–09) */}
      {/* ================================================================= */}
      <group
        ref={duoBayRef}
        position={[-5.15, 0, -2.0]}
        rotation={[0, 0.24, 0]}
        onPointerOver={handleFlagshipOver('alpha-studio-duo', 'INSPECT REFERENCE DUO')}
        onPointerOut={handleFlagshipOut}
        onClick={handleFlagshipClick('alpha-studio-duo')}
      >
        <BlobShadow position={[0, 0.015, 0]} size={3.2} opacity={0.58} />

        {/* Slatted Walnut Acoustic Listening Bay Backing Wall */}
        <group position={[0, 2.15, -0.78]}>
          <mesh>
            <boxGeometry args={[3.35, 4.3, 0.14]} />
            <meshStandardMaterial color="#14110f" roughness={0.78} />
          </mesh>
          {Array.from({ length: 11 }, (_, si) => (
            <mesh key={`duo-slat-${si}`} position={[-1.4 + si * 0.28, 0, 0.09]}>
              <boxGeometry args={[0.1, 4.05, 0.08]} />
              <meshStandardMaterial
                color="#593c28"
                map={woodMaps.map}
                roughness={0.52}
              />
            </mesh>
          ))}
        </group>

        {/* Chamfered Walnut & Brushed-Bronze Audiophile Listening Credenza */}
        <mesh geometry={duoCredenzaGeo} position={[0, 0.44, 0]} receiveShadow>
          <meshStandardMaterial
            color="#4a3222"
            map={woodMaps.map}
            roughnessMap={woodMaps.roughnessMap}
            normalMap={woodMaps.normalMap}
            roughness={0.44}
          />
        </mesh>
        <mesh position={[0, 0.09, 0.36]}>
          <boxGeometry args={[2.3, 0.014, 0.02]} />
          <meshStandardMaterial
            color={PALETTE.sodium}
            emissive={PALETTE.sodium}
            emissiveIntensity={0.65}
          />
        </mesh>

        {/* Matched L/R ALPHA Reference Duo Monitors (Blender 5.3 GLB — slashes Flagship draw calls by ~90) */}
        {[-0.74, 0.74].map((dx, di) => (
          <group
            key={`flagship-duo-${di}`}
            position={[dx, 0.82, 0.04]}
            rotation={[0, di === 0 ? 0.12 : -0.12, 0]}
          >
            <mesh position={[0, 0.03, 0]}>
              <cylinderGeometry args={[0.38, 0.44, 0.06, 32]} />
              <meshStandardMaterial
                color="#262b36"
                normalMap={brushedNormal}
                metalness={0.88}
                roughness={0.24}
              />
            </mesh>
            <Suspense fallback={null}>
              <BlenderReferenceDuo
                finish="brass"
                scale={1.18}
                position={[0, 0.06, 0]}
              />
            </Suspense>
          </group>
        ))}
      </group>

      {/* ================================================================= */}
      {/* RIGHT CINEMATIC LISTENING BAY: ALPHA ARC CINEMA BAR (Frames 05–09)*/}
      {/* ================================================================= */}
      <group
        ref={arcBayRef}
        position={[5.25, 0, -2.0]}
        rotation={[0, -0.24, 0]}
        onPointerOver={handleFlagshipOver('alpha-arc-atmos', 'INSPECT ARC CINEMA BAR')}
        onPointerOut={handleFlagshipOut}
        onClick={handleFlagshipClick('alpha-arc-atmos')}
      >
        <BlobShadow position={[0, 0.015, 0]} size={3.8} opacity={0.58} />

        {/* Architectural Acoustic Cinema Panel Backdrop (Subtle Luxury Screening Room Context) */}
        <group position={[0, 2.25, -0.76]}>
          <mesh>
            <boxGeometry args={[3.75, 4.3, 0.14]} />
            <meshStandardMaterial color="#131720" map={stoneMaps.map} roughness={0.68} />
          </mesh>
          {/* Recessed Brushed-Bronze Architectural Screen Frame */}
          <mesh position={[0, 0.15, 0.09]}>
            <boxGeometry args={[3.28, 1.54, 0.04]} />
            <meshStandardMaterial color="#5c452d" metalness={0.85} roughness={0.28} />
          </mesh>
          <mesh position={[0, 0.15, 0.115]}>
            <planeGeometry args={[3.14, 1.42]} />
            <meshStandardMaterial
              color="#141b28"
              emissive="#2b3c57"
              emissiveIntensity={0.32}
              roughness={0.24}
              metalness={0.4}
            />
          </mesh>
        </group>

        {/* Wide Horizontal Honed Limestone & Fluted Walnut Cinema Console */}
        <mesh geometry={arcCredenzaGeo} position={[0, 0.42, 0]} receiveShadow>
          <meshStandardMaterial
            color="#292523"
            map={stoneMaps.map}
            roughnessMap={stoneMaps.roughnessMap}
            normalMap={stoneMaps.normalMap}
            roughness={0.42}
            metalness={0.24}
          />
        </mesh>
        <mesh position={[0, 0.77, 0]}>
          <boxGeometry args={[3.38, 0.03, 0.78]} />
          <meshStandardMaterial
            color="#4a3322"
            map={woodMaps.map}
            roughness={0.45}
          />
        </mesh>
        <mesh position={[0, 0.09, 0.36]}>
          <boxGeometry args={[3.0, 0.014, 0.02]} />
          <meshStandardMaterial
            color={PALETTE.sodium}
            emissive={PALETTE.sodium}
            emissiveIntensity={0.65}
          />
        </mesh>

        {/* ALPHA Arc Cinema Bar (Blender 5.3 GLB — slashes Flagship draw calls by ~45) */}
        <Suspense fallback={null}>
          <BlenderArcBar
            finish="carbon"
            scale={0.98}
            position={[0, 0.79, 0.06]}
          />
        </Suspense>
      </group>

      {/* Bay & product illumination handled by constant-count global StationLightRig */}

      {/* Subtle Low-Contrast Architectural Wall Relief (never collides with foreground typography) */}
      <group ref={backdropTextRef}>
        <WorldText
          position={[0, 6.45, -8.55]}
          fontSize={3.6}
          color="#d9d4cb"
          letterSpacing={0.14}
          opacity={0.14}
        >
          ALPHA
        </WorldText>
      </group>

      {/* Subtle Zenith Volumetric Cone Highlighting Monolith 01 */}
      <LightShaft
        position={[0, 5.2, 0]}
        scale={[2.6, 1.35, 2.6]}
        color={PALETTE.bone}
        intensity={0.14}
      />
    </group>
  );
};
