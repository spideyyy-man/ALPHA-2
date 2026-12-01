import * as THREE from 'three';

export interface ArchitecturalShaderOptions {
  /** Strength of room corner & furniture proximity ambient occlusion (0..1) */
  aoStrength?: number;
  /** Strength of West-window directional sky bounce gradient (0..1) */
  giStrength?: number;
  /** Unique cache suffix */
  cacheKey?: string;
}

/**
 * Injects world-space analytical architectural corner ambient occlusion,
 * furniture-floor proximity shadow, West-window sky-bounce falloff, and
 * sub-bit dithering into MeshStandardMaterial / MeshPhysicalMaterial.
 * Cost: ~12 ALU instructions in fragment shader, 0 extra draw calls or textures.
 */
export function applyArchitecturalAmbience<T extends THREE.MeshStandardMaterial>(
  material: T,
  options: ArchitecturalShaderOptions = {}
): T {
  const aoStrength = options.aoStrength ?? 0.42;
  const giStrength = options.giStrength ?? 0.16;
  const key = options.cacheKey ?? `arch_${aoStrength.toFixed(2)}_${giStrength.toFixed(2)}`;

  material.customProgramCacheKey = () => key;

  material.onBeforeCompile = (shader) => {
    shader.uniforms.uArchAoStrength = { value: aoStrength };
    shader.uniforms.uArchGiStrength = { value: giStrength };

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
uniform float uArchGiStrength;`
      )
      .replace(
        '#include <dithering_fragment>',
        `
// 1. Room perimeter corner & datum contact occlusion
float aoFloor = smoothstep(0.0, 0.34, vArchWorldPos.y);
float aoCeil  = smoothstep(0.0, 0.42, 3.24 - vArchWorldPos.y);
float aoNorth = smoothstep(0.0, 0.48, vArchWorldPos.z - (-3.12));
float aoSides = smoothstep(0.0, 0.55, 3.86 - abs(vArchWorldPos.x));

// Recessed media niche interior depth darkening (x in -1.46..1.46, y in 0.54..2.38, z < -2.92)
float inNicheX = 1.0 - smoothstep(1.32, 1.50, abs(vArchWorldPos.x));
float inNicheY = smoothstep(0.48, 0.62, vArchWorldPos.y) * (1.0 - smoothstep(2.26, 2.42, vArchWorldPos.y));
float inNicheZ = 1.0 - smoothstep(-3.16, -2.88, vArchWorldPos.z);
float nicheOcclusion = 1.0 - 0.24 * inNicheX * inNicheY * inNicheZ;

// Furniture under-body proximity AO on floor & lower wall
float underConsole = (1.0 - smoothstep(1.25, 1.52, abs(vArchWorldPos.x)))
                   * (1.0 - smoothstep(0.24, 0.42, abs(vArchWorldPos.z + 2.58)))
                   * (1.0 - smoothstep(0.0, 0.22, vArchWorldPos.y));
float underSofa    = (1.0 - smoothstep(1.25, 1.52, abs(vArchWorldPos.x - 0.05)))
                   * (1.0 - smoothstep(0.42, 0.62, abs(vArchWorldPos.z - 1.58)))
                   * (1.0 - smoothstep(0.0, 0.18, vArchWorldPos.y));
float underCoffee  = (1.0 - smoothstep(0.68, 0.90, abs(vArchWorldPos.x + 0.22)))
                   * (1.0 - smoothstep(0.36, 0.54, abs(vArchWorldPos.z + 0.25)))
                   * (1.0 - smoothstep(0.0, 0.16, vArchWorldPos.y));

float cornerFactor = (0.72 + 0.28 * aoFloor)
                   * (0.76 + 0.24 * aoCeil)
                   * (0.74 + 0.26 * aoNorth)
                   * (0.80 + 0.20 * aoSides)
                   * nicheOcclusion
                   * (1.0 - 0.48 * max(underConsole, max(underSofa, underCoffee)));

float finalArchAo = mix(1.0, clamp(cornerFactor, 0.32, 1.0), uArchAoStrength);
gl_FragColor.rgb *= finalArchAo;

// 2. Multiplicative West-glazing directional sky irradiance (never milky additive haze!)
float westFalloff = clamp(1.0 - (vArchWorldPos.x + 3.85) / 8.0, 0.0, 1.0);
float giIrradiance = mix(1.0 - uArchGiStrength * 0.55, 1.0 + uArchGiStrength * 0.65, westFalloff);
gl_FragColor.rgb *= giIrradiance;

// 3. Sub-bit filmic dither to prevent 8-bit shadow quantization
float ditherNoise = fract(sin(dot(gl_FragCoord.xy, vec2(12.9898, 78.233))) * 43758.5453);
gl_FragColor.rgb += (ditherNoise - 0.5) * (1.2 / 255.0);

#include <dithering_fragment>`
      );
  };

  return material;
}
