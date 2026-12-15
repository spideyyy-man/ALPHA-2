import { useEffect, useMemo, useRef } from 'react';
import * as THREE from 'three';
import { Canvas, useFrame } from '@react-three/fiber';
import { pointerBus } from '../motion/motionEngine';
import { detectReducedMotion } from '../rendering/quality';

const VERTEX_SHADER = /* glsl */ `
  uniform float uTime;
  uniform float uLowWave;
  uniform float uHighWave;
  uniform vec2 uPointer;

  varying float vElevation;
  varying vec2 vUv;

  void main() {
    vUv = uv;
    vec3 pos = position;

    // Distance from twin acoustic nodal centers subtly guided by pointer parallax
    vec2 p = pos.xz;
    vec2 c1 = vec2(-1.35, 0.0) + uPointer * 0.45;
    vec2 c2 = vec2(1.35, 0.0) - uPointer * 0.35;
    float d1 = length(p - c1);
    float d2 = length(p - c2);

    // Primary low-frequency fundamental standing wave (deeper / broader for subwoofers)
    float fundamental =
      (sin(d1 * uLowWave - uTime * 1.45) * exp(-d1 * 0.26) +
       sin(d2 * uLowWave - uTime * 1.45) * exp(-d2 * 0.26)) * 0.26;

    // Upper-frequency harmonic interference ripples (finer detail for full-range / tweeters)
    float harmonic =
      (sin(d1 * uHighWave - uTime * 2.4) * exp(-d1 * 0.42) +
       cos(d2 * (uHighWave * 0.82) - uTime * 2.1) * exp(-d2 * 0.42)) * 0.085;

    // Clean Gaussian windowing so edges sit flush in architectural silence
    float edgeMask = smoothstep(3.6, 1.1, length(p * vec2(0.75, 1.05)));
    float elev = (fundamental + harmonic) * edgeMask;

    pos.y += elev;
    vElevation = elev;

    gl_Position = projectionMatrix * modelViewMatrix * vec4(pos, 1.0);
  }
`;

const FRAGMENT_SHADER = /* glsl */ `
  precision highp float;

  uniform vec3 uAccent;
  varying float vElevation;
  varying vec2 vUv;

  void main() {
    // Architectural wireframe grid + acoustic elevation contour lines
    vec2 grid = abs(fract(vUv * 42.0 - 0.5) - 0.5) / fwidth(vUv * 42.0);
    float line = 1.0 - min(min(grid.x, grid.y), 1.0);

    float ridge = smoothstep(0.03, 0.34, abs(vElevation));
    float crest = smoothstep(0.16, 0.40, vElevation);

    vec3 baseCol = vec3(0.035, 0.04, 0.055);
    vec3 gridCol = mix(vec3(0.24, 0.27, 0.34), uAccent, ridge * 0.82);
    gridCol = mix(gridCol, vec3(0.95, 0.96, 0.98), crest * 0.72);

    // Soft radial vignette fade into #08090C obsidian canvas
    float radial = smoothstep(0.54, 0.14, length(vUv - 0.5));
    vec3 finalCol = mix(baseCol, gridCol, line * (0.28 + ridge * 0.72));
    float alpha = clamp((line * (0.35 + ridge * 0.65) + ridge * 0.14) * radial, 0.0, 1.0);

    gl_FragColor = vec4(finalCol, alpha);
  }
`;

interface AcousticWaveMeshProps {
  lowHz: number;
  highHz: number;
  accentHex: string;
}

function AcousticWaveMesh({ lowHz, highHz, accentHex }: AcousticWaveMeshProps) {
  const reduced = useMemo(() => detectReducedMotion(), []);
  const targetAccent = useMemo(() => new THREE.Color(accentHex), [accentHex]);

  // Normalize verified product Hz bounds into visual wave spatial frequency (lower Hz = broader physical swells)
  const targetLowWave = useMemo(() => {
    const norm = Math.max(0, Math.min(1, (Math.log10(Math.max(20, lowHz)) - Math.log10(20)) / 0.85));
    return 2.1 + norm * 2.4;
  }, [lowHz]);

  const targetHighWave = useMemo(() => {
    const norm = Math.max(
      0,
      Math.min(1, (Math.log10(Math.max(120, highHz)) - Math.log10(120)) / 2.35)
    );
    return 4.0 + norm * 6.5;
  }, [highHz]);

  const material = useMemo(
    () =>
      new THREE.ShaderMaterial({
        vertexShader: VERTEX_SHADER,
        fragmentShader: FRAGMENT_SHADER,
        transparent: true,
        depthWrite: false,
        side: THREE.DoubleSide,
        uniforms: {
          uTime: { value: 0 },
          uLowWave: { value: 2.8 },
          uHighWave: { value: 8.0 },
          uPointer: { value: new THREE.Vector2(0, 0) },
          uAccent: { value: new THREE.Color(accentHex) },
        },
      }),
    []
  );

  const geometry = useMemo(() => {
    const g = new THREE.PlaneGeometry(7.2, 4.4, 88, 56);
    g.rotateX(-Math.PI / 2);
    return g;
  }, []);

  useEffect(() => {
    return () => {
      geometry.dispose();
      material.dispose();
    };
  }, [geometry, material]);

  const smoothLow = useRef(targetLowWave);
  const smoothHigh = useRef(targetHighWave);

  useFrame((_, delta) => {
    const dt = Math.min(0.05, delta);
    const damp = 1 - Math.exp(-dt * 4.5);

    if (!reduced) {
      material.uniforms.uTime.value += dt;
    }
    smoothLow.current = THREE.MathUtils.lerp(smoothLow.current, targetLowWave, damp);
    smoothHigh.current = THREE.MathUtils.lerp(smoothHigh.current, targetHighWave, damp);

    material.uniforms.uLowWave.value = smoothLow.current;
    material.uniforms.uHighWave.value = smoothHigh.current;
    material.uniforms.uPointer.value.set(pointerBus.smoothX, pointerBus.smoothY);
    (material.uniforms.uAccent.value as THREE.Color).lerp(targetAccent, damp);
  });

  return <mesh geometry={geometry} material={material} position={[0, -0.15, 0]} />;
}

interface AcousticFieldCanvasProps {
  lowHz: number;
  highHz: number;
  accentHex: string;
  productName: string;
}

/**
 * Interactive Three.js GLSL 3D Acoustic Standing-Wave Field for `/engineering`.
 * Illustrative visualization parameterized directly by the selected instrument's
 * verified catalogue frequency bounds (lowHz / highHz).
 */
export function AcousticFieldCanvas({
  lowHz,
  highHz,
  accentHex,
  productName,
}: AcousticFieldCanvasProps) {
  return (
    <div
      data-testid="engineering-3d-field"
      aria-label={`Interactive 3D acoustic field visualization for ${productName}`}
      className="relative h-[220px] w-full overflow-hidden border border-[#F3F4F6]/10 bg-[#08090C] sm:h-[260px]"
    >
      <Canvas
        dpr={[1, 1.5]}
        camera={{ position: [0, 2.35, 4.15], fov: 36, near: 0.1, far: 24 }}
        gl={{ antialias: true, alpha: true, powerPreference: 'high-performance' }}
      >
        <AcousticWaveMesh lowHz={lowHz} highHz={highHz} accentHex={accentHex} />
      </Canvas>
      <div className="pointer-events-none absolute right-3 bottom-2.5 left-3 flex items-center justify-between font-mono-tech text-[9.5px] uppercase tracking-[0.16em] text-[#F3F4F6]/44">
        <span>Illustrative 3D Wavefield · {productName}</span>
        <span className="tabular-nums text-[#26C6DA]/80">
          {lowHz} Hz — {highHz >= 1000 ? `${(highHz / 1000).toFixed(0)} kHz` : `${highHz} Hz`}
        </span>
      </div>
    </div>
  );
}
