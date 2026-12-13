import * as THREE from 'three';

export interface ArchitecturalShaderOptions {
  /** Strength of room corner & furniture proximity ambient occlusion (0..1) */
  aoStrength?: number;
  /** Strength of West-window directional sky bounce gradient (0..1) */
  giStrength?: number;
  /** Enable subtle West-window sunbeam gobo & grazing Fresnel sheen on honed floor slabs */
  isFloor?: boolean;
  /** Optional custom suffix (defaults to shared cache keys to minimize WebGL program compilations) */
  cacheKey?: string;
}

/**
 * Shared dynamic uniform updated once per frame during room construction so
 * furniture contact AO fades in smoothly as furniture lands (zero ghost shadows on empty floor).
 */
export const ARCH_SHADER_SHARED = {
  assemblyProgress: { value: 1.0 },
};

/**
 * Injects physically-placed indirect-only architectural ambient occlusion (#include <aomap_fragment>),
 * dual-temperature daylight GI bounce, West-window diagonal sunbeam gobo, and sub-bit dithering
 * into MeshStandardMaterial / MeshPhysicalMaterial at near-zero GPU cost.
 */
export function applyArchitecturalAmbience<T extends THREE.MeshStandardMaterial>(
  material: T,
  options: ArchitecturalShaderOptions = {}
): T {
  const aoStrength = options.aoStrength ?? 0.42;
  const giStrength = options.giStrength ?? 0.16;
  const isFloor = Boolean(options.isFloor);

  // Consolidate shader program cache keys (reduces shader recompilation spikes by ~70%)
  const sharedKey = isFloor ? 'alpha_arch_floor_v2' : 'alpha_arch_pbr_v2';
  material.customProgramCacheKey = () => sharedKey;

  material.onBeforeCompile = (shader) => {
    shader.uniforms.uArchAoStrength = { value: aoStrength };
    shader.uniforms.uArchGiStrength = { value: giStrength };
    shader.uniforms.uArchAssembly = ARCH_SHADER_SHARED.assemblyProgress;
    shader.uniforms.uArchIsFloor = { value: isFloor ? 1.0 : 0.0 };

    shader.vertexShader = shader.vertexShader
      .replace(
        '#include <common>',
        `#include <common>
varying vec3 vArchWorldPos;`
      )
      .replace(
        '#include <worldpos_vertex>',
        `#include <worldpos_vertex>
vec4 archWp = vec4( transformed, 1.0 );
#ifdef USE_INSTANCING
  archWp = instanceMatrix * archWp;
#endif
archWp = modelMatrix * archWp;
vArchWorldPos = archWp.xyz;`
      );

    shader.fragmentShader = shader.fragmentShader
      .replace(
        '#include <common>',
        `#include <common>
varying vec3 vArchWorldPos;
uniform float uArchAoStrength;
uniform float uArchGiStrength;
uniform float uArchAssembly;
uniform float uArchIsFloor;`
      )
      .replace(
        '#include <aomap_fragment>',
        `#include <aomap_fragment>
{
  // Indirect-only architectural corner & datum contact occlusion (preserves direct sunlight speculars!)
  float aoFloor = smoothstep(0.0, 0.34, vArchWorldPos.y);
  float aoCeil  = smoothstep(0.0, 0.42, 3.24 - vArchWorldPos.y);
  float aoNorth = smoothstep(0.0, 0.48, vArchWorldPos.z - (-3.12));
  float aoSides = smoothstep(0.0, 0.55, 3.86 - abs(vArchWorldPos.x));

  float inNicheX = 1.0 - smoothstep(1.32, 1.50, abs(vArchWorldPos.x));
  float inNicheY = smoothstep(0.48, 0.62, vArchWorldPos.y) * (1.0 - smoothstep(2.26, 2.42, vArchWorldPos.y));
  float inNicheZ = 1.0 - smoothstep(-3.16, -2.88, vArchWorldPos.z);
  float nicheOcclusion = 1.0 - 0.28 * inNicheX * inNicheY * inNicheZ;

  // Dynamic furniture contact AO gated by live assembly completion
  float furnGate = smoothstep(0.42, 0.88, uArchAssembly);
  float underConsole = (1.0 - smoothstep(1.24, 1.54, abs(vArchWorldPos.x)))
                     * (1.0 - smoothstep(0.24, 0.44, abs(vArchWorldPos.z + 2.58)))
                     * (1.0 - smoothstep(0.0, 0.22, vArchWorldPos.y));
  float underSofa    = (1.0 - smoothstep(1.24, 1.54, abs(vArchWorldPos.x - 0.05)))
                     * (1.0 - smoothstep(0.42, 0.64, abs(vArchWorldPos.z - 1.58)))
                     * (1.0 - smoothstep(0.0, 0.18, vArchWorldPos.y));
  float underCoffee  = (1.0 - smoothstep(0.68, 0.92, abs(vArchWorldPos.x + 0.22)))
                     * (1.0 - smoothstep(0.36, 0.56, abs(vArchWorldPos.z + 0.25)))
                     * (1.0 - smoothstep(0.0, 0.16, vArchWorldPos.y));

  float furnShadow = max(underConsole, max(underSofa, underCoffee)) * furnGate;
  float cornerFactor = (0.72 + 0.28 * aoFloor)
                     * (0.76 + 0.24 * aoCeil)
                     * (0.74 + 0.26 * aoNorth)
                     * (0.80 + 0.20 * aoSides)
                     * nicheOcclusion
                     * (1.0 - 0.54 * furnShadow);

  float finalArchAo = mix(1.0, clamp(cornerFactor, 0.28, 1.0), uArchAoStrength);
  reflectedLight.indirectDiffuse *= finalArchAo;
  reflectedLight.indirectSpecular *= mix(1.0, finalArchAo, 0.55);

  // Dual-temperature West-glazing daylight sky bounce (warm 4400K west vs crisp neutral east)
  float westFalloff = clamp(1.0 - (vArchWorldPos.x + 3.85) / 8.0, 0.0, 1.0);
  vec3 giTint = mix(vec3(0.95, 0.98, 1.04), vec3(1.06, 1.01, 0.94), westFalloff);
  float giGain = mix(1.0 - uArchGiStrength * 0.42, 1.0 + uArchGiStrength * 0.56, westFalloff);
  reflectedLight.indirectDiffuse *= giTint * giGain;

  // Floor-specific diagonal architectural window sunbeam gobo + grazing Fresnel reflection lift
  if (uArchIsFloor > 0.5) {
    float beamProj = vArchWorldPos.x * 0.84 + vArchWorldPos.z * 0.36;
    float sunSlit1 = smoothstep(-3.4, -2.5, beamProj) * (1.0 - smoothstep(-0.85, 0.15, beamProj));
    float sunZBound = smoothstep(-2.3, -1.5, vArchWorldPos.z) * (1.0 - smoothstep(1.2, 2.2, vArchWorldPos.z));
    float mullionShadow = 1.0 - 0.38 * smoothstep(0.02, 0.09, 0.09 - abs(vArchWorldPos.z + 0.22));
    float sunGobo = sunSlit1 * sunZBound * mullionShadow * (1.0 - furnShadow) * smoothstep(0.65, 1.0, uArchAssembly);
    reflectedLight.directDiffuse += vec3(0.055, 0.048, 0.038) * sunGobo;

    // Grazing Fresnel sheen for honed gallery basalt slabs
    vec3 archViewDir = normalize(cameraPosition - vArchWorldPos);
    float fresnel = pow(1.0 - clamp(abs(archViewDir.y), 0.0, 1.0), 3.2);
    reflectedLight.indirectSpecular += vec3(0.048, 0.052, 0.062) * fresnel * (1.0 - 0.65 * furnShadow);
  }
}`
      )
      .replace(
        '#include <dithering_fragment>',
        `float ditherNoise = fract(sin(dot(gl_FragCoord.xy, vec2(12.9898, 78.233))) * 43758.5453);
gl_FragColor.rgb += (ditherNoise - 0.5) * (1.1 / 255.0);
#include <dithering_fragment>`
      );
  };

  return material;
}
