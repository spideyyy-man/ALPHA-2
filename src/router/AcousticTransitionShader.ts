import * as THREE from 'three';

const VERTEX_SHADER = /* glsl */ `
  varying vec2 vUv;
  void main() {
    vUv = uv;
    gl_Position = vec4(position.xy, 0.0, 1.0);
  }
`;

/**
 * Awwwards-grade Three.js GLSL Liquid-Acoustic Silk Veil Fragment Shader.
 * Renders an organic, sub-bass warped obsidian wavefront with subtle optical
 * specular rim dispersion along its leading edge — zero artificial wireframe rings.
 */
const FRAGMENT_SHADER = /* glsl */ `
  precision highp float;

  varying vec2 vUv;
  uniform float uProgress;   // 0.0 -> 1.0 entering, 1.0 -> 2.0 exiting
  uniform float uTime;
  uniform float uDirection;  // +1.0 bottom-to-top, -1.0 top-to-bottom
  uniform vec2 uResolution;

  float hash(vec2 p) {
    return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453123);
  }

  float noise(vec2 p) {
    vec2 i = floor(p);
    vec2 f = fract(p);
    vec2 u = f * f * (3.0 - 2.0 * f);
    return mix(
      mix(hash(i + vec2(0.0, 0.0)), hash(i + vec2(1.0, 0.0)), u.x),
      mix(hash(i + vec2(0.0, 1.0)), hash(i + vec2(1.0, 1.0)), u.x),
      u.y
    );
  }

  float fbm(vec2 p) {
    float v = 0.0;
    float a = 0.5;
    for (int i = 0; i < 3; i++) {
      v += a * noise(p);
      p = p * 2.03 + vec2(1.7, 9.2);
      a *= 0.5;
    }
    return v;
  }

  void main() {
    vec2 uv = vUv;
    float aspect = uResolution.x / max(1.0, uResolution.y);

    // Phase 0..1: cover sweeps in; Phase 1..2: cover sweeps away cleanly
    float inP = clamp(uProgress, 0.0, 1.0);
    float outP = clamp(uProgress - 1.0, 0.0, 1.0);

    // Organic acoustic wavefront displacement along X (smoothly zeroed at start & full coverage)
    float inEnergy = sin(inP * 3.14159265);
    float outEnergy = sin(outP * 3.14159265);
    float activeEnergy = max(inEnergy, outEnergy);

    float archCurve = sin(uv.x * 3.14159265);
    float acousticRipple =
      sin(uv.x * 5.2 + uTime * 3.8) * 0.028 +
      sin(uv.x * 12.0 - uTime * 5.4) * 0.011 +
      (fbm(vec2(uv.x * 2.5 * aspect, uTime * 0.95)) - 0.5) * 0.055;

    float waveOffset = (archCurve * 0.19 + acousticRipple) * activeEnergy;

    float yAxis = uDirection > 0.0 ? uv.y : (1.0 - uv.y);

    // Entering edge sweeps from -0.22 -> 1.22; exiting edge trails behind from -0.22 -> 1.22
    float leadEdge = mix(-0.22, 1.22, inP) + waveOffset;
    float trailEdge = mix(-0.22, 1.22, outP) - waveOffset * 0.88;

    float feather = 0.024;
    float enterMask = 1.0 - smoothstep(leadEdge - feather, leadEdge + feather, yAxis);
    float exitMask = smoothstep(trailEdge - feather, trailEdge + feather, yAxis);
    float mask = clamp(enterMask * exitMask, 0.0, 1.0);

    if (mask < 0.004) {
      discard;
    }

    // Tactile liquid-obsidian acoustic silk folds inside the covered veil
    float silkA = fbm(vec2(uv.x * 2.8 * aspect + uTime * 0.18, uv.y * 2.4 - uTime * 0.6));
    float silkB = fbm(vec2(uv.x * 5.4 * aspect - uTime * 0.25, uv.y * 4.0 + silkA * 1.4));
    float foldHighlight = smoothstep(0.42, 0.78, silkB) * 0.085;
    vec3 obsidianBase =
      vec3(0.031, 0.036, 0.050) +
      vec3(0.028, 0.038, 0.072) * silkA +
      vec3(0.08, 0.11, 0.22) * foldHighlight;

    // Razor-sharp optical prism rim along the moving acoustic silk crest
    float leadCrest = exp(-abs(yAxis - leadEdge) * 28.0) * inEnergy;
    float trailCrest = exp(-abs(yAxis - trailEdge) * 28.0) * outEnergy;
    float crest = max(leadCrest, trailCrest);

    float cyanBand = exp(-abs(yAxis - leadEdge - 0.015) * 32.0) * inEnergy
                   + exp(-abs(yAxis - trailEdge + 0.015) * 32.0) * outEnergy;
    float blueBand = exp(-abs(yAxis - leadEdge + 0.024) * 24.0) * inEnergy
                   + exp(-abs(yAxis - trailEdge - 0.024) * 24.0) * outEnergy;

    vec3 color = obsidianBase;
    color += vec3(0.95, 0.96, 0.99) * crest * 0.62;
    color += vec3(0.15, 0.78, 0.86) * cyanBand * 0.42;
    color += vec3(0.26, 0.39, 1.00) * blueBand * 0.48;

    gl_FragColor = vec4(color, mask * 0.992);
  }
`;

export interface AcousticTransitionEngine {
  resize: (width: number, height: number) => void;
  render: (progress: number, timeSec: number, direction: 1 | -1) => void;
  clear: () => void;
  dispose: () => void;
}

export function createAcousticTransitionEngine(
  canvas: HTMLCanvasElement
): AcousticTransitionEngine | null {
  try {
    const renderer = new THREE.WebGLRenderer({
      canvas,
      alpha: true,
      antialias: false,
      depth: false,
      stencil: false,
      powerPreference: 'high-performance',
    });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.5));
    renderer.setClearColor(0x000000, 0);

    const scene = new THREE.Scene();
    const camera = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1);

    const uniforms = {
      uProgress: { value: 0 },
      uTime: { value: 0 },
      uDirection: { value: 1 },
      uResolution: { value: new THREE.Vector2(window.innerWidth, window.innerHeight) },
    };

    const geometry = new THREE.PlaneGeometry(2, 2);
    const material = new THREE.ShaderMaterial({
      vertexShader: VERTEX_SHADER,
      fragmentShader: FRAGMENT_SHADER,
      uniforms,
      transparent: true,
      depthTest: false,
      depthWrite: false,
    });

    const quad = new THREE.Mesh(geometry, material);
    scene.add(quad);

    const resize = (width: number, height: number) => {
      renderer.setSize(width, height, false);
      uniforms.uResolution.value.set(width, height);
    };
    resize(window.innerWidth, window.innerHeight);

    return {
      resize,
      render(progress, timeSec, direction) {
        uniforms.uProgress.value = progress;
        uniforms.uTime.value = timeSec;
        uniforms.uDirection.value = direction;
        renderer.render(scene, camera);
      },
      clear() {
        renderer.clear();
      },
      dispose() {
        geometry.dispose();
        material.dispose();
        renderer.dispose();
      },
    };
  } catch {
    return null;
  }
}
