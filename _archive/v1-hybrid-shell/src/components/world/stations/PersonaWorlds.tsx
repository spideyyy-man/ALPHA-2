import React, { useMemo, useRef, useEffect, useState, Suspense } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { world } from '../../../world/state';
import { PALETTE } from '../../../world/palette';
import { acousticEngine } from '../../../utils/audioEngine';
import { setWorldCursor } from '../../ui/Cursor';
import { SpeakerLite } from '../SpeakerLite';
import { BlobShadow } from '../BlobShadow';
import { getRoundedBoxGeometry } from '../../3d/speakerGeometries';
import {
  getBrushedNormalTexture,
  getCoastalGraniteMaps,
  getStoneConcreteMaps,
  getWoodGrainMaps,
  getWovenFabricMaps,
} from '../../../world/materials/acousticTextures';
import {
  BlenderBasaltCluster,
  BlenderIsoDock,
  BlenderLoungeChair,
  BlenderPlanterUrn,
  BlenderReferenceDuo,
} from '../../3d/BlenderAssets';

const BOOK_COLORS = ['#8f4736', '#33495e', '#bfa174', '#262b33', '#526149', '#7d5e45'];

interface CraftedSofaProps {
  position: [number, number, number];
  rotationY?: number;
  width?: number;
  seats?: number;
  baseColor?: string;
  cushionColor?: string;
  throwColor?: string;
  fabricMaps: { normalMap: THREE.Texture; roughnessMap: THREE.Texture };
  woodMaps: { map: THREE.Texture; roughnessMap: THREE.Texture; normalMap: THREE.Texture };
}

/**
 * Multi-part upholstered architectural sofa with recessed timber plinth, tapered legs,
 * individual rounded seat/back cushions, beveled arms, woven throw pillow, and grounded contact shadow.
 */
const CraftedSofa: React.FC<CraftedSofaProps> = ({
  position,
  rotationY = 0,
  width = 3.2,
  seats = 3,
  baseColor = '#2b231d',
  cushionColor = '#7e7568',
  throwColor = '#8a4632',
  fabricMaps,
  woodMaps,
}) => {
  const innerW = width - 0.34;
  const seatW = innerW / seats - 0.03;

  const baseGeo = useMemo(() => getRoundedBoxGeometry(width, 0.14, 1.02, 2, 0.03), [width]);
  const armGeo = useMemo(() => getRoundedBoxGeometry(0.17, 0.44, 0.98, 2, 0.045), []);
  const seatGeo = useMemo(() => getRoundedBoxGeometry(seatW, 0.17, 0.82, 3, 0.055), [seatW]);
  const backGeo = useMemo(() => getRoundedBoxGeometry(seatW, 0.38, 0.22, 3, 0.06), [seatW]);
  const throwGeo = useMemo(() => getRoundedBoxGeometry(0.38, 0.32, 0.14, 3, 0.05), []);

  return (
    <group position={position} rotation={[0, rotationY, 0]}>
      <BlobShadow position={[0, 0.015, 0]} size={width * 1.15} opacity={0.48} />

      {[
        [-width * 0.44, -0.4],
        [width * 0.44, -0.4],
        [-width * 0.44, 0.4],
        [width * 0.44, 0.4],
      ].map(([lx, lz], i) => (
        <mesh key={i} position={[lx, 0.07, lz]}>
          <cylinderGeometry args={[0.028, 0.02, 0.14, 12]} />
          <meshStandardMaterial color="#181b21" metalness={0.78} roughness={0.32} />
        </mesh>
      ))}

      <mesh geometry={baseGeo} position={[0, 0.18, 0]} receiveShadow>
        <meshStandardMaterial
          color={baseColor}
          map={woodMaps.map}
          roughnessMap={woodMaps.roughnessMap}
          normalMap={woodMaps.normalMap}
          roughness={0.62}
        />
      </mesh>

      {[-width * 0.5 + 0.085, width * 0.5 - 0.085].map((ax, i) => (
        <mesh key={i} geometry={armGeo} position={[ax, 0.44, 0]}>
          <meshStandardMaterial
            color={cushionColor}
            normalMap={fabricMaps.normalMap}
            roughnessMap={fabricMaps.roughnessMap}
            roughness={0.96}
            metalness={0.02}
          />
        </mesh>
      ))}

      {Array.from({ length: seats }, (_, idx) => {
        const cx = -innerW * 0.5 + (idx + 0.5) * (innerW / seats);
        return (
          <group key={idx} position={[cx, 0, 0]}>
            <mesh geometry={seatGeo} position={[0, 0.33, 0.06]} receiveShadow>
              <meshStandardMaterial
                color={cushionColor}
                normalMap={fabricMaps.normalMap}
                roughnessMap={fabricMaps.roughnessMap}
                roughness={0.96}
                metalness={0.02}
              />
            </mesh>
            <mesh geometry={backGeo} position={[0, 0.54, -0.34]} rotation={[-0.14, 0, 0]}>
              <meshStandardMaterial
                color={cushionColor}
                normalMap={fabricMaps.normalMap}
                roughnessMap={fabricMaps.roughnessMap}
                roughness={0.97}
                metalness={0.02}
              />
            </mesh>
          </group>
        );
      })}

      <mesh
        geometry={throwGeo}
        position={[width * 0.32, 0.48, -0.08]}
        rotation={[-0.18, -0.45, 0.15]}
      >
        <meshStandardMaterial
          color={throwColor}
          normalMap={fabricMaps.normalMap}
          roughnessMap={fabricMaps.roughnessMap}
          roughness={0.96}
        />
      </mesh>
    </group>
  );
};

/**
 * Architectural lounge chair with slender welded steel frame & warm saddle-leather/boucle cushions.
 */
const CraftedLoungeChair: React.FC<{
  position: [number, number, number];
  rotationY?: number;
  fabricMaps: { normalMap: THREE.CanvasTexture; roughnessMap: THREE.CanvasTexture };
}> = ({ position, rotationY = 0, fabricMaps }) => {
  const seatGeo = useMemo(() => getRoundedBoxGeometry(0.76, 0.15, 0.72, 3, 0.05), []);
  const backGeo = useMemo(() => getRoundedBoxGeometry(0.74, 0.46, 0.16, 3, 0.055), []);
  const armGeo = useMemo(() => getRoundedBoxGeometry(0.08, 0.05, 0.62, 2, 0.02), []);

  return (
    <group position={position} rotation={[0, rotationY, 0]}>
      <BlobShadow position={[0, 0.015, 0]} size={1.25} opacity={0.48} />
      {[-0.36, 0.36].map((sx, i) => (
        <group key={i} position={[sx, 0, 0]}>
          <mesh position={[0, 0.24, 0.28]}>
            <cylinderGeometry args={[0.016, 0.016, 0.48, 10]} />
            <meshStandardMaterial color="#181b21" metalness={0.85} roughness={0.28} />
          </mesh>
          <mesh position={[0, 0.24, -0.28]}>
            <cylinderGeometry args={[0.016, 0.016, 0.48, 10]} />
            <meshStandardMaterial color="#181b21" metalness={0.85} roughness={0.28} />
          </mesh>
          <mesh geometry={armGeo} position={[0, 0.49, 0]}>
            <meshStandardMaterial color="#422c1f" roughness={0.52} />
          </mesh>
        </group>
      ))}
      <mesh geometry={seatGeo} position={[0, 0.31, 0.04]} rotation={[-0.08, 0, 0]}>
        <meshStandardMaterial
          color="#7d5a42"
          normalMap={fabricMaps.normalMap}
          roughnessMap={fabricMaps.roughnessMap}
          roughness={0.84}
        />
      </mesh>
      <mesh geometry={backGeo} position={[0, 0.56, -0.27]} rotation={[-0.26, 0, 0]}>
        <meshStandardMaterial
          color="#6e4e39"
          normalMap={fabricMaps.normalMap}
          roughnessMap={fabricMaps.roughnessMap}
          roughness={0.86}
        />
      </mesh>
    </group>
  );
};

/**
 * ACT 03 — FOUR PHYSICALLY GROUNDED HUMAN HABITATS (p: 0.30..0.62)
 * - Strictly isolated visibility bands so zero neighboring worlds bleed into another frame.
 * - Explorer: High-res sculpted granite boulders (zero low-poly facets) + twilight coastal sky & headland ridges.
 * - Creator: Preserved & refined midnight drafting loft with mullioned window, drafting tools & warm lamp bounce.
 * - Social One: Illuminated nocturnal city skyline shader + warm twilight haze + rich taupe linen seating.
 * - Sanctuary Builder: Unclipped framed cinema screen, sunlit-warm walnut gallery bay, clearly visible armchair.
 */
export const PersonaWorlds: React.FC = () => {
  const [lanternBright, setLanternBright] = useState(true);
  const [turntableActive, setTurntableActive] = useState(true);
  const [fireStoked, setFireStoked] = useState(false);
  const [cinemaDim, setCinemaDim] = useState(true);

  const explorerGroupRef = useRef<THREE.Group>(null);
  const creatorGroupRef = useRef<THREE.Group>(null);
  const socialGroupRef = useRef<THREE.Group>(null);
  const sanctuaryGroupRef = useRef<THREE.Group>(null);

  const turntablePlatterRef = useRef<THREE.Group>(null);
  const creatorFigureRef = useRef<THREE.Group>(null);
  const fireGlowRef = useRef<THREE.PointLight>(null);
  const booksInstancedRef = useRef<THREE.InstancedMesh>(null);
  const skylineInstancedRef = useRef<THREE.InstancedMesh>(null);
  const pergolaSlatsRef = useRef<THREE.InstancedMesh>(null);
  const canyonRocksRef = useRef<THREE.InstancedMesh>(null);
  const embersInstancedRef = useRef<THREE.InstancedMesh>(null);

  const dummy = useMemo(() => new THREE.Object3D(), []);
  const tmpColor = useMemo(() => new THREE.Color(), []);

  const woodMaps = useMemo(() => getWoodGrainMaps(), []);
  const stoneMaps = useMemo(() => getStoneConcreteMaps(), []);
  const graniteMaps = useMemo(() => getCoastalGraniteMaps(), []);
  const fabricMaps = useMemo(() => getWovenFabricMaps(), []);
  const metalNormal = useMemo(() => getBrushedNormalTexture(), []);

  // Continuous 42m x 42m coastal basalt headland terrain (eliminates floating disc edges and anchors camp into a cliff cove)
  const explorerTerrainGeo = useMemo(() => {
    const geo = new THREE.PlaneGeometry(42, 42, 72, 72);
    geo.rotateX(-Math.PI / 2);
    const pos = geo.attributes.position;
    const colors = new Float32Array(pos.count * 3);
    const cShore = new THREE.Color('#0c121a');
    const cSlate = new THREE.Color('#19212c');
    const cRidge = new THREE.Color('#28323e');
    const cMoss = new THREE.Color('#27332d');
    const c = new THREE.Color();

    for (let i = 0; i < pos.count; i++) {
      const x = pos.getX(i);
      const z = pos.getZ(i);
      const dist = Math.hypot(x, z);

      // Level bedrock clearing around the expedition shelter & trail table
      const campFlat = Math.exp(-Math.pow(dist / 5.2, 2.6));

      // Rising stratified cliff ridge behind and left of the camp (z < -2.2 or x < -3.0)
      const backRidge =
        Math.max(0, (-z - 2.2) * 0.28 + Math.max(0, -x - 2.5) * 0.18) *
        (0.65 + 0.35 * Math.sin(x * 0.55 + z * 0.45));

      // Right-hand & foreground coastal cove slope dropping below sea level
      const coveDrop =
        Math.max(0, (x - 3.6) * 0.14 + Math.max(0, z - 4.2) * 0.12);

      // Multi-octave geological bedrock strata
      const strata =
        0.18 * Math.sin(x * 0.7 + z * 0.6) +
        0.09 * Math.cos(x * 1.9 - z * 1.5) +
        0.04 * Math.sin(x * 4.2 + z * 3.8);

      const rawY = 0.18 + backRidge - coveDrop + strata * (1 - campFlat * 0.85);
      const y = THREE.MathUtils.lerp(rawY, 0.2, campFlat);
      pos.setY(i, y);

      const hNorm = THREE.MathUtils.clamp((y + 0.2) / 2.2, 0, 1);
      c.copy(cShore).lerp(cSlate, smoothstep(0.0, 0.32, hNorm));
      c.lerp(cRidge, smoothstep(0.32, 0.85, hNorm));
      if (y > 0.38 && Math.sin(x * 1.4 + z * 1.1) > 0.1) {
        c.lerp(cMoss, 0.34);
      }
      colors[i * 3] = c.r;
      colors[i * 3 + 1] = c.g;
      colors[i * 3 + 2] = c.b;
    }

    function smoothstep(e0: number, e1: number, val: number) {
      const t = Math.max(0, Math.min(1, (val - e0) / (e1 - e0)));
      return t * t * (3 - 2 * t);
    }

    geo.setAttribute('color', new THREE.BufferAttribute(colors, 3));
    geo.computeVertexNormals();
    return geo;
  }, []);

  // Smooth sculpted coastal granite formation (indexed SphereGeometry guarantees true smooth interpolated vertex normals with zero flat triangular facets)
  const canyonRockGeo = useMemo(() => {
    const geo = new THREE.SphereGeometry(1.0, 48, 36);
    const pos = geo.attributes.position;
    const colors = new Float32Array(pos.count * 3);
    const cCrevice = new THREE.Color('#12171f');
    const cGranite = new THREE.Color('#27303d');
    const cWarmStrata = new THREE.Color('#3a3530');
    const cLichen = new THREE.Color('#2f3a34');
    const c = new THREE.Color();

    for (let i = 0; i < pos.count; i++) {
      const vx = pos.getX(i);
      const vy = pos.getY(i);
      const vz = pos.getZ(i);
      // Multi-octave organic coastal granite & sedimentary strata displacement
      const n1 = 0.15 * Math.sin(vx * 2.3 + vz * 1.8);
      const n2 = 0.09 * Math.cos(vy * 4.2 - vx * 2.4);
      const n3 = 0.05 * Math.sin(vz * 4.8 + vy * 3.2 - vx * 1.9);
      const strata = 0.032 * Math.sin(vy * 14.0 + vx * 2.1);
      const disp = 1.0 + n1 + n2 + n3 + strata;
      // Weathered coastal bedrock dome profile (broad grounded base, sculpted crown)
      const ySculpt = vy > 0 ? Math.pow(vy, 0.86) * 0.76 : vy * 0.85;
      pos.setXYZ(i, vx * disp, ySculpt * disp, vz * disp);

      const ridge = Math.max(0, Math.min(1, (vy + 0.55) * 0.72 + n2 * 1.3));
      c.copy(cCrevice).lerp(cGranite, ridge);
      const strataBand = 0.5 + 0.5 * Math.sin(vy * 16.0 + n1 * 4.0);
      c.lerp(cWarmStrata, strataBand * 0.28);
      if (vy > 0.25 && n1 > 0.01) {
        c.lerp(cLichen, 0.32);
      }
      colors[i * 3] = c.r;
      colors[i * 3 + 1] = c.g;
      colors[i * 3 + 2] = c.b;
    }
    geo.setAttribute('color', new THREE.BufferAttribute(colors, 3));
    geo.computeVertexNormals();
    return geo;
  }, []);

  // Explorer coastal dusk sky, ocean shimmer & distant layered headland silhouettes
  const coastalHorizonMat = useMemo(() => {
    return new THREE.ShaderMaterial({
      side: THREE.BackSide,
      depthWrite: false,
      uniforms: {
        uZenith: { value: new THREE.Color('#09101f') },
        uMidSky: { value: new THREE.Color('#1d3050') },
        uHorizon: { value: new THREE.Color('#474c5e') },
        uWarmMist: { value: new THREE.Color('#9e643a') },
      },
      vertexShader: /* glsl */ `
        varying vec2 vUv;
        void main() {
          vUv = uv;
          gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
        }
      `,
      fragmentShader: /* glsl */ `
        uniform vec3 uZenith;
        uniform vec3 uMidSky;
        uniform vec3 uHorizon;
        uniform vec3 uWarmMist;
        varying vec2 vUv;
        void main() {
          float y = vUv.y;
          vec3 sky = mix(uHorizon, uMidSky, smoothstep(0.18, 0.56, y));
          sky = mix(sky, uZenith, smoothstep(0.52, 0.96, y));

          // Golden-amber twilight horizon glow band
          float glowBand = exp(-pow((y - 0.28) * 5.2, 2.0)) * (0.52 + 0.48 * smoothstep(0.0, 0.65, sin(vUv.x * 3.14159)));
          sky = mix(sky, uWarmMist, glowBand * 0.62);

          // Distant layered coastal sea-stack & mountain headland silhouettes with atmospheric depth
          float ridge1 = 0.28 + 0.052 * sin(vUv.x * 13.0 + 0.8) + 0.028 * cos(vUv.x * 27.0) + 0.012 * sin(vUv.x * 53.0);
          float ridge2 = 0.22 + 0.040 * sin(vUv.x * 19.0 + 2.4) + 0.018 * sin(vUv.x * 39.0);
          float m1 = smoothstep(ridge1 + 0.008, ridge1 - 0.004, y);
          float m2 = smoothstep(ridge2 + 0.007, ridge2 - 0.004, y);

          vec3 col = mix(sky, vec3(0.11, 0.15, 0.23), m1 * 0.86);
          col = mix(col, vec3(0.06, 0.09, 0.14), m2);

          // Coastal ocean water plane & dusk reflection shimmer below headland line
          float waterMask = smoothstep(0.175, 0.155, y);
          float wave = 0.5 + 0.5 * sin(y * 340.0 + sin(vUv.x * 42.0) * 3.0);
          vec3 waterCol = mix(vec3(0.06, 0.09, 0.15), uWarmMist * 0.55, wave * 0.35 * glowBand);
          col = mix(col, waterCol, waterMask);

          // Soft coastal sea-mist veil at base of headlands
          float mist = exp(-pow((y - 0.20) * 14.0, 2.0)) * 0.32;
          col += vec3(0.36, 0.42, 0.54) * mist;

          gl_FragColor = vec4(col, 1.0);
        }
      `,
    });
  }, []);

  // Social One nocturnal city twilight dome + warm urban horizon glow
  const urbanHorizonMat = useMemo(() => {
    return new THREE.ShaderMaterial({
      side: THREE.BackSide,
      depthWrite: false,
      uniforms: {
        uZenith: { value: new THREE.Color('#090d18') },
        uMid: { value: new THREE.Color('#1c2742') },
        uHaze: { value: new THREE.Color('#4c3530') },
      },
      vertexShader: /* glsl */ `
        varying vec2 vUv;
        void main() {
          vUv = uv;
          gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
        }
      `,
      fragmentShader: /* glsl */ `
        uniform vec3 uZenith;
        uniform vec3 uMid;
        uniform vec3 uHaze;
        varying vec2 vUv;
        void main() {
          float y = vUv.y;
          vec3 col = mix(uHaze, uMid, smoothstep(0.18, 0.48, y));
          col = mix(col, uZenith, smoothstep(0.45, 0.9, y));
          float band = exp(-pow((y - 0.25) * 8.0, 2.0));
          col += vec3(0.26, 0.16, 0.11) * band * 0.55;
          gl_FragColor = vec4(col, 1.0);
        }
      `,
    });
  }, []);

  // Procedural illuminated nocturnal city skyline shader (aligned curtain-wall mullions, floor plates & corner piers)
  const skylineWindowMat = useMemo(() => {
    return new THREE.ShaderMaterial({
      uniforms: {
        uTowerColor: { value: new THREE.Color('#0d121c') },
        uFrameColor: { value: new THREE.Color('#172030') },
        uWarmLight: { value: new THREE.Color('#e8ad66') },
        uCoolLight: { value: new THREE.Color('#6f96cf') },
      },
      vertexShader: /* glsl */ `
        varying vec2 vUv;
        varying vec3 vWorldPos;
        varying vec3 vNormal;
        void main() {
          vUv = uv;
          vec4 wp = modelMatrix * instanceMatrix * vec4(position, 1.0);
          vWorldPos = wp.xyz;
          vNormal = normalize(mat3(modelMatrix * instanceMatrix) * normal);
          gl_Position = projectionMatrix * viewMatrix * wp;
        }
      `,
      fragmentShader: /* glsl */ `
        uniform vec3 uTowerColor;
        uniform vec3 uFrameColor;
        uniform vec3 uWarmLight;
        uniform vec3 uCoolLight;
        varying vec2 vUv;
        varying vec3 vWorldPos;
        varying vec3 vNormal;

        float hash(vec2 p) {
          return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453123);
        }

        void main() {
          float isWall = 1.0 - abs(vNormal.y);
          float towerSeed = floor((vWorldPos.x + vWorldPos.z) * 0.35);

          // Local curtain-wall bay grid: 12 vertical bays across facade, stories along world Y
          vec2 gridCoord = vec2(vUv.x * 12.0, vWorldPos.y * 4.2);
          vec2 cell = floor(gridCoord);
          vec2 frac = fract(gridCoord);

          // Structural corner piers & mechanical setback bands every 7th story
          float cornerPier = step(0.08, vUv.x) * step(vUv.x, 0.92);
          float mechBand = step(0.15, fract(cell.y / 7.0));

          // Window pane mullions (fine vertical & horizontal spandrel glass frames)
          float paneMask = step(0.14, frac.x) * step(frac.x, 0.86) * step(0.28, frac.y) * step(frac.y, 0.82);
          float floorSeed = hash(vec2(cell.y, towerSeed));
          float roomSeed = hash(cell + vec2(towerSeed * 3.7, 0.0));

          float floorActive = step(0.32, floorSeed);
          float roomLit = step(0.54, roomSeed) * (0.45 + 0.55 * hash(cell * 1.7));
          float heightFade = smoothstep(-4.0, 1.2, vWorldPos.y);

          float lit = cornerPier * mechBand * paneMask * floorActive * roomLit * isWall * heightFade;

          // Subtle architectural facade structural frame relief
          float spandrel = isWall * (1.0 - paneMask) * cornerPier * 0.28;
          vec3 baseFacade = mix(uTowerColor, uFrameColor, spandrel + (1.0 - cornerPier) * 0.35);

          vec3 winCol = mix(uWarmLight, uCoolLight, step(0.72, roomSeed));
          float crownGlow = isWall * smoothstep(0.95, 0.995, vUv.y) * cornerPier * 0.35;
          float roofRim = smoothstep(0.85, 1.0, abs(vNormal.y)) * 0.06;

          vec3 col = baseFacade + vec3(0.07, 0.10, 0.16) * roofRim + uWarmLight * crownGlow + winCol * lit * 0.48;
          gl_FragColor = vec4(col, 1.0);
        }
      `,
    });
  }, []);

  // Chamfered architectural furniture geometries
  const campTableTopGeo = useMemo(() => getRoundedBoxGeometry(3.4, 0.09, 1.32, 2, 0.025), []);
  const campBenchGeo = useMemo(() => getRoundedBoxGeometry(2.6, 0.07, 0.42, 2, 0.02), []);
  const packGeo = useMemo(() => getRoundedBoxGeometry(0.48, 0.62, 0.28, 3, 0.06), []);
  const deskTopGeo = useMemo(() => getRoundedBoxGeometry(5.1, 0.09, 1.65, 2, 0.025), []);
  const credenzaGeo = useMemo(() => getRoundedBoxGeometry(4.8, 0.62, 0.78, 2, 0.03), []);
  const coffeeTableTopGeo = useMemo(() => getRoundedBoxGeometry(2.05, 0.08, 0.94, 2, 0.03), []);
  const rugGeo = useMemo(() => getRoundedBoxGeometry(6.2, 0.03, 3.8, 2, 0.015), []);
  const creatorRugGeo = useMemo(() => getRoundedBoxGeometry(5.2, 0.025, 3.4, 2, 0.012), []);
  const djConsoleGeo = useMemo(() => getRoundedBoxGeometry(1.68, 0.92, 0.72, 2, 0.035), []);

  // Turned basalt stone fire-bowl profile (ordered bottom-to-top so LatheGeometry computes outward-facing normals)
  const fireBowlGeo = useMemo(() => {
    const pts = [
      new THREE.Vector2(0.01, 0.0),
      new THREE.Vector2(0.76, 0.0),
      new THREE.Vector2(0.92, 0.06),
      new THREE.Vector2(1.02, 0.26),
      new THREE.Vector2(0.96, 0.36),
      new THREE.Vector2(0.76, 0.35),
      new THREE.Vector2(0.62, 0.16),
      new THREE.Vector2(0.01, 0.16),
    ];
    const geo = new THREE.LatheGeometry(pts, 36);
    geo.computeVertexNormals();
    return geo;
  }, []);

  const screenWashMaterial = useMemo(() => {
    return new THREE.ShaderMaterial({
      uniforms: {
        uTime: { value: 0 },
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
        varying vec2 vUv;
        void main() {
          // 2.39:1 Anamorphic Architectural Film Study Frame
          float letterbox = smoothstep(0.07, 0.085, vUv.y) * smoothstep(0.93, 0.915, vUv.y);
          vec2 c = vUv - 0.5;
          float r = length(c * vec2(0.95, 1.45));

          // Slow cinematic horizon & architectural light shaft composition
          float horizon = smoothstep(0.46, 0.32, vUv.y);
          float drift = sin(vUv.x * 2.8 + uTime * 0.35) * cos(vUv.y * 2.2 - uTime * 0.22) * 0.08;
          float sunGlow = exp(-pow((vUv.x - 0.54 - drift * 0.4) * 2.4, 2.0) - pow((vUv.y - 0.44) * 3.8, 2.0));

          vec3 skyDeep = vec3(0.06, 0.10, 0.17);
          vec3 skySilver = vec3(0.28, 0.41, 0.62);
          vec3 amberGlow = vec3(0.78, 0.49, 0.24);
          vec3 seaFloor = vec3(0.04, 0.06, 0.10);

          vec3 frameCol = mix(skyDeep, skySilver, smoothstep(0.85, 0.35, vUv.y));
          frameCol = mix(frameCol, amberGlow, sunGlow * 0.82);
          frameCol = mix(frameCol, mix(seaFloor, amberGlow * 0.45, sunGlow * 0.65), horizon);

          float vignette = smoothstep(0.86, 0.14, r);
          vec3 col = frameCol * (0.45 + 0.55 * vignette) * letterbox;
          gl_FragColor = vec4(col, 1.0);
        }
      `,
    });
  }, []);

  useEffect(() => {
    if (canyonRocksRef.current) {
      const rocks = [
        [-5.8, 0.32, -2.9, 2.2, 0.92, 1.9, 0.2],
        [-2.3, 0.68, -5.6, 2.8, 1.38, 2.2, -0.3],
        [1.2, 0.82, -6.0, 3.2, 1.65, 2.4, 0.4],
        [5.4, 0.48, -4.2, 2.4, 1.12, 2.1, -0.25],
        [-6.6, 0.24, 0.8, 1.9, 0.72, 1.6, 0.5],
        [6.3, 0.28, 1.1, 2.0, 0.78, 1.65, -0.45],
        [-4.4, 1.15, -8.5, 4.3, 2.35, 3.0, 0.15],
        [3.8, 1.32, -8.9, 4.6, 2.7, 3.2, -0.2],
        [7.6, 0.92, -6.5, 3.0, 2.05, 2.4, 0.3],
        [-0.8, 0.98, -9.2, 3.8, 2.1, 2.8, 0.65],
      ];
      rocks.forEach(([x, y, z, sx, sy, sz, ry], idx) => {
        dummy.position.set(x, y, z);
        dummy.rotation.set(0.03, ry, -0.02);
        dummy.scale.set(sx, sy, sz);
        dummy.updateMatrix();
        canyonRocksRef.current!.setMatrixAt(idx, dummy.matrix);
      });
      canyonRocksRef.current.instanceMatrix.needsUpdate = true;
    }

    if (booksInstancedRef.current) {
      for (let i = 0; i < 36; i++) {
        const shelf = Math.floor(i / 12);
        const col = i % 12;
        const h = 0.28 + ((i * 7) % 5) * 0.032;
        const z = -1.65 + col * 0.29;
        const y = 0.85 + shelf * 0.72 + h * 0.5;
        dummy.position.set(4.12, y, z);
        dummy.rotation.set(0, 0, col === 11 ? 0.14 : 0);
        dummy.scale.set(0.24, h, 0.065 + (col % 3) * 0.015);
        dummy.updateMatrix();
        booksInstancedRef.current.setMatrixAt(i, dummy.matrix);
        tmpColor.set(BOOK_COLORS[i % BOOK_COLORS.length]);
        booksInstancedRef.current.setColorAt(i, tmpColor);
      }
      booksInstancedRef.current.instanceMatrix.needsUpdate = true;
      if (booksInstancedRef.current.instanceColor) {
        booksInstancedRef.current.instanceColor.needsUpdate = true;
      }
    }

    if (pergolaSlatsRef.current) {
      for (let i = 0; i < 11; i++) {
        dummy.position.set(0, 3.42, -3.5 + i * 0.7);
        dummy.rotation.set(0, 0, 0);
        dummy.scale.set(9.4, 0.08, 0.12);
        dummy.updateMatrix();
        pergolaSlatsRef.current.setMatrixAt(i, dummy.matrix);
      }
      pergolaSlatsRef.current.instanceMatrix.needsUpdate = true;
    }

    // 24 layered distant skyscrapers spanning behind the rooftop terrace balustrade
    if (skylineInstancedRef.current) {
      const towers = 24;
      for (let i = 0; i < towers; i++) {
        const ring = i % 2;
        const angle = -Math.PI * 0.92 + (i / (towers - 1)) * Math.PI * 1.15;
        const rad = ring === 0 ? 15.5 + (i % 3) * 1.6 : 21.5 + (i % 3) * 2.2;
        const h = (ring === 0 ? 13.5 : 18.0) + ((i * 11) % 7) * 1.9;
        dummy.position.set(
          Math.cos(angle) * rad,
          h * 0.5 - 10.6,
          Math.sin(angle) * rad - 1.5
        );
        dummy.rotation.set(0, -angle, 0);
        dummy.scale.set(2.4 + (i % 3) * 0.85, h, 2.4 + ((i + 1) % 2) * 0.7);
        dummy.updateMatrix();
        skylineInstancedRef.current.setMatrixAt(i, dummy.matrix);
      }
      skylineInstancedRef.current.instanceMatrix.needsUpdate = true;
    }

    if (embersInstancedRef.current) {
      for (let i = 0; i < 14; i++) {
        const a = (i / 14) * Math.PI * 2 + (i % 3) * 0.4;
        const r = 0.08 + (i % 4) * 0.12;
        dummy.position.set(Math.cos(a) * r, 0.18 + (i % 2) * 0.025, Math.sin(a) * r);
        dummy.rotation.set(i * 0.5, i * 0.9, i * 0.3);
        const s = 0.045 + (i % 3) * 0.018;
        dummy.scale.set(s * 1.3, s * 0.75, s);
        dummy.updateMatrix();
        embersInstancedRef.current.setMatrixAt(i, dummy.matrix);
        tmpColor.set(i % 3 === 0 ? '#ff6a1a' : i % 3 === 1 ? '#b83b0e' : '#2a1d19');
        embersInstancedRef.current.setColorAt(i, tmpColor);
      }
      embersInstancedRef.current.instanceMatrix.needsUpdate = true;
      if (embersInstancedRef.current.instanceColor) {
        embersInstancedRef.current.instanceColor.needsUpdate = true;
      }
    }
  }, [dummy, tmpColor]);

  useEffect(() => {
    return () => {
      explorerTerrainGeo.dispose();
      canyonRockGeo.dispose();
      coastalHorizonMat.dispose();
      urbanHorizonMat.dispose();
      skylineWindowMat.dispose();
      fireBowlGeo.dispose();
      screenWashMaterial.dispose();
    };
  }, [
    explorerTerrainGeo,
    canyonRockGeo,
    coastalHorizonMat,
    urbanHorizonMat,
    skylineWindowMat,
    fireBowlGeo,
    screenWashMaterial,
  ]);

  useFrame((state) => {
    const p = world.progress;
    const t = state.clock.getElapsedTime();

    // Tightly isolated non-overlapping scene windows matching Act 03 (0.30..0.62)
    const showExplorer = p >= 0.285 && p < 0.39;
    const showCreator = p >= 0.382 && p < 0.468;
    const showSocial = p >= 0.46 && p < 0.548;
    const showSanctuary = p >= 0.54 && p < 0.612;

    if (explorerGroupRef.current) explorerGroupRef.current.visible = showExplorer;
    if (creatorGroupRef.current) creatorGroupRef.current.visible = showCreator;
    if (socialGroupRef.current) socialGroupRef.current.visible = showSocial;
    if (sanctuaryGroupRef.current) sanctuaryGroupRef.current.visible = showSanctuary;

    if (showCreator && !world.reduced) {
      if (turntablePlatterRef.current && turntableActive) {
        turntablePlatterRef.current.rotation.y = t * 1.1;
      }
      if (creatorFigureRef.current) {
        creatorFigureRef.current.rotation.z = Math.sin(t * 0.85) * 0.009;
        creatorFigureRef.current.rotation.x = -0.04 + Math.cos(t * 1.15) * 0.008;
      }
    }

    if (showSocial && !world.reduced) {
      if (fireGlowRef.current) {
        const baseFire = fireStoked ? 24 : 14;
        fireGlowRef.current.intensity =
          baseFire + Math.sin(t * 3.1) * 2.1 + Math.cos(t * 5.2) * 1.0;
      }
    }

    if (showSanctuary && !world.reduced) {
      screenWashMaterial.uniforms.uTime.value = t;
    }
  });

  return (
    <group>
      {/* =================================================================== */}
      {/* WORLD 01 — THE EXPLORER: Coastal Granite Overlook & Timber Camp     */}
      {/* Center: [18, 0, -34]                                                */}
      {/* =================================================================== */}
      <group ref={explorerGroupRef} position={[18, 0, -34]} rotation={[0, -0.35, 0]}>
        {/* Coastal Twilight Horizon & Layered Headland Silhouette Sky Dome (full 360° seamless enclosure) */}
        <mesh position={[0, 5.2, -1.5]} material={coastalHorizonMat}>
          <cylinderGeometry args={[21.5, 21.5, 18, 48, 1, true]} />
        </mesh>

        {/* Continuous Sculpted Coastal Basalt Headland Terrain + Reflective Sea Inlet Plane */}
        <mesh geometry={explorerTerrainGeo} position={[0, 0, -1.2]} receiveShadow>
          <meshStandardMaterial
            vertexColors
            color="#9aa3b2"
            map={graniteMaps.map}
            roughnessMap={graniteMaps.roughnessMap}
            normalMap={graniteMaps.normalMap}
            roughness={0.9}
            metalness={0.02}
            envMapIntensity={0.22}
          />
        </mesh>
        {/* Dark Reflective Coastal Ocean Cove Surface on Right & Horizon Drop-Off */}
        <mesh position={[0, -0.04, -2.0]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
          <planeGeometry args={[42, 42]} />
          <meshStandardMaterial
            color="#0b1626"
            roughness={0.32}
            metalness={0.35}
            envMapIntensity={0.4}
            normalMap={stoneMaps.normalMap}
          />
        </mesh>
        {/* Grounded Smoked-Cedar Expedition Deck with Basalt Pier Footings & Warm Brass Trim */}
        <group position={[0, 0.24, -0.4]}>
          {/* Dry-stacked basalt stone deck foundation piers anchoring platform into headland bedrock */}
          {[
            [-2.4, -1.35],
            [2.4, -1.35],
            [-2.4, 1.35],
            [2.4, 1.35],
          ].map(([fx, fz], fi) => (
            <mesh key={`deck-pier-${fi}`} position={[fx, -0.14, fz]} receiveShadow>
              <boxGeometry args={[0.46, 0.32, 0.46]} />
              <meshStandardMaterial color="#1f2530" map={graniteMaps.map} roughness={0.88} envMapIntensity={0.2} />
            </mesh>
          ))}
          <mesh position={[0, 0.04, 0]} receiveShadow>
            <boxGeometry args={[5.4, 0.1, 3.3]} />
            <meshStandardMaterial
              color="#4a311e"
              map={woodMaps.map}
              roughnessMap={woodMaps.roughnessMap}
              normalMap={woodMaps.normalMap}
              roughness={0.82}
              metalness={0.0}
              envMapIntensity={0.2}
            />
          </mesh>
          <mesh position={[0, 0.005, 1.66]}>
            <boxGeometry args={[4.9, 0.016, 0.022]} />
            <meshStandardMaterial
              color="#c89b52"
              metalness={0.88}
              roughness={0.28}
              emissive={PALETTE.sodium}
              emissiveIntensity={0.14}
            />
          </mesh>
        </group>

        {/* Blender 5.3 Faceted Coastal Basalt Formations (CC0 wet granite PBR — replaces smooth blobby boulders) */}
        <Suspense fallback={null}>
          <BlenderBasaltCluster position={[-4.6, 0.02, -4.1]} rotation={[0, 0.4, 0]} scale={[1.15, 1.1, 1.05]} />
          <BlenderBasaltCluster position={[4.8, 0.0, -4.4]} rotation={[0, -0.85, 0]} scale={[1.2, 1.0, 1.15]} />
          <BlenderBasaltCluster position={[0.4, 0.08, -6.6]} rotation={[0, 1.8, 0]} scale={[1.45, 1.25, 1.15]} />
          <BlenderBasaltCluster position={[-6.2, -0.05, -0.8]} rotation={[0, 2.3, 0]} scale={[1.0, 0.82, 0.95]} />
          <BlenderBasaltCluster position={[6.1, -0.08, -0.4]} rotation={[0, -2.1, 0]} scale={[1.05, 0.78, 0.92]} />
        </Suspense>
        <instancedMesh ref={canyonRocksRef} args={[canyonRockGeo, undefined, 10]} visible={false}>
          <meshStandardMaterial color="#1f252e" roughness={0.85} />
        </instancedMesh>

        {/* Grounded Architectural Field Outpost Shelter: Basalt Stone Windbreak Wall, Slatted Cedar Louvers & Cantilevered Canopy */}
        <group position={[0, 0.24, -1.6]}>
          {/* Dry-Stacked Basalt Stone Rear Retaining & Windbreak Wall */}
          <mesh position={[-0.2, 0.62, -1.28]} receiveShadow>
            <boxGeometry args={[5.6, 1.24, 0.34]} />
            <meshStandardMaterial
              color="#1f2630"
              map={stoneMaps.map}
              roughnessMap={stoneMaps.roughnessMap}
              normalMap={stoneMaps.normalMap}
              roughness={0.78}
            />
          </mesh>
          {/* Left Windward Architectural Cedar Louver Screen */}
          {Array.from({ length: 6 }, (_, li) => (
            <mesh key={`wind-louver-${li}`} position={[-2.55, 1.48, -1.05 + li * 0.42]}>
              <boxGeometry args={[0.08, 2.75, 0.16]} />
              <meshStandardMaterial
                color="#3b2b1e"
                map={woodMaps.map}
                roughness={0.68}
              />
            </mesh>
          ))}
          {[-2.55, 2.45].map((px, i) => (
            <group key={`exp-post-${i}`} position={[px, 0, -1.15]}>
              <BlobShadow position={[0, 0.015, 0]} size={0.65} opacity={0.52} />
              <mesh position={[0, 0.14, 0]}>
                <boxGeometry args={[0.42, 0.28, 0.42]} />
                <meshStandardMaterial color="#272f3a" map={stoneMaps.map} roughness={0.74} />
              </mesh>
              <mesh position={[0, 1.52, 0]}>
                <boxGeometry args={[0.18, 2.86, 0.18]} />
                <meshStandardMaterial
                  color="#3e2f22"
                  map={woodMaps.map}
                  roughnessMap={woodMaps.roughnessMap}
                  normalMap={woodMaps.normalMap}
                  roughness={0.7}
                />
              </mesh>
            </group>
          ))}
          {/* Exposed Shelter Rafter Joists + Recessed Warm Canopy Work Light Strip */}
          {[-2.2, -1.1, 0, 1.1, 2.2].map((rx, ri) => (
            <mesh key={`rafter-${ri}`} position={[rx, 2.86, 0.2]} rotation={[0.08, 0, 0]}>
              <boxGeometry args={[0.1, 0.14, 3.5]} />
              <meshStandardMaterial color="#34271c" map={woodMaps.map} roughness={0.72} />
            </mesh>
          ))}
          <mesh position={[0, 2.98, 0.2]} rotation={[0.08, 0, 0]}>
            <boxGeometry args={[6.0, 0.09, 3.65]} />
            <meshStandardMaterial
              color="#1b2028"
              map={stoneMaps.map}
              roughness={0.58}
              metalness={0.36}
            />
          </mesh>
          <mesh position={[0, 2.79, 0.45]}>
            <boxGeometry args={[2.8, 0.018, 0.04]} />
            <meshStandardMaterial
              color="#ffd699"
              emissive={PALETTE.sodium}
              emissiveIntensity={0.95}
            />
          </mesh>
        </group>

        {/* Stacked Split Firewood */}
        <group position={[-2.6, 0.42, -0.8]}>
          <BlobShadow position={[0, -0.1, 0]} size={0.95} opacity={0.44} />
          {[0, 0.12, 0.24].map((ly, li) => (
            <mesh key={`log-${li}`} position={[li * 0.08 - 0.08, ly, 0]} rotation={[0, 0.3, Math.PI / 2]}>
              <cylinderGeometry args={[0.06, 0.065, 0.56, 14]} />
              <meshStandardMaterial color="#4e3726" map={woodMaps.map} roughness={0.86} />
            </mesh>
          ))}
        </group>

        {/* Weathered Timber Camp Trail Table & Grounded Bench */}
        <group position={[0, 0.28, 0]}>
          <BlobShadow position={[0, 0.02, 0]} size={3.9} opacity={0.52} />
          {[-1.35, 1.35].map((lx, idx) => (
            <mesh key={idx} position={[lx, 0.36, 0]}>
              <boxGeometry args={[0.12, 0.72, 1.08]} />
              <meshStandardMaterial color="#31271e" map={woodMaps.map} roughness={0.82} />
            </mesh>
          ))}
          <mesh geometry={campTableTopGeo} position={[0, 0.76, 0]} receiveShadow>
            <meshStandardMaterial
              color="#584535"
              map={woodMaps.map}
              roughnessMap={woodMaps.roughnessMap}
              normalMap={woodMaps.normalMap}
              roughness={0.5}
            />
          </mesh>

          {/* Grounded Trail Bench tucked neatly on far side */}
          <group position={[-0.2, 0, -1.05]}>
            <BlobShadow position={[0, 0.015, 0]} size={2.7} opacity={0.42} />
            {[-0.95, 0.95].map((bx, bi) => (
              <mesh key={bi} position={[bx, 0.22, 0]}>
                <boxGeometry args={[0.09, 0.44, 0.34]} />
                <meshStandardMaterial color="#2f241c" map={woodMaps.map} roughness={0.82} />
              </mesh>
            ))}
            <mesh geometry={campBenchGeo} position={[0, 0.46, 0]}>
              <meshStandardMaterial color="#4e3c2e" map={woodMaps.map} roughness={0.65} />
            </mesh>
          </group>

          {/* Topographic Trail Map + River Pebble Weight */}
          <mesh position={[-0.78, 0.815, 0.15]} rotation={[-Math.PI / 2, 0, 0.18]}>
            <planeGeometry args={[1.05, 0.72]} />
            <meshStandardMaterial color="#dfd6c5" roughness={0.8} />
          </mesh>
          <mesh position={[-1.12, 0.85, -0.08]} scale={[1.1, 0.65, 0.9]}>
            <sphereGeometry args={[0.065, 16, 14]} />
            <meshStandardMaterial color="#464d58" map={stoneMaps.map} roughness={0.72} />
          </mesh>

          {/* Interactive Hurricane Camp Lantern (casts real warm bounce illumination across camp) */}
          <group
            position={[-1.25, 0.81, -0.34]}
            onClick={(e) => {
              e.stopPropagation();
              setLanternBright((prev) => !prev);
              acousticEngine.playClick(540);
            }}
            onPointerOver={(e) => {
              e.stopPropagation();
              setWorldCursor(lanternBright ? 'DIM LANTERN' : 'BRIGHTEN LANTERN');
            }}
            onPointerOut={() => setWorldCursor(null)}
          >
            <mesh position={[0, 0.05, 0]}>
              <cylinderGeometry args={[0.11, 0.13, 0.1, 18]} />
              <meshStandardMaterial color="#2b2621" metalness={0.85} roughness={0.28} />
            </mesh>
            {/* Inner Warm Filament Mantle */}
            <mesh position={[0, 0.21, 0]}>
              <cylinderGeometry args={[0.045, 0.052, 0.18, 16]} />
              <meshStandardMaterial
                color={PALETTE.sodium}
                emissive={PALETTE.sodium}
                emissiveIntensity={lanternBright ? 2.4 : 0.85}
                toneMapped={false}
              />
            </mesh>
            {/* Outer Borosilicate Glass Chimney Globe */}
            <mesh position={[0, 0.22, 0]}>
              <cylinderGeometry args={[0.088, 0.088, 0.24, 20]} />
              <meshPhysicalMaterial
                color="#fff1d6"
                transparent
                opacity={0.34}
                roughness={0.12}
                metalness={0.15}
                clearcoat={0.9}
              />
            </mesh>
            <mesh position={[0, 0.37, 0]}>
              <cylinderGeometry args={[0.06, 0.11, 0.06, 18]} />
              <meshStandardMaterial color="#2b2621" metalness={0.85} roughness={0.28} />
            </mesh>
            {/* Brass Lantern Carry Bail */}
            <mesh position={[0, 0.38, 0]}>
              <torusGeometry args={[0.095, 0.008, 8, 20, Math.PI]} />
              <meshStandardMaterial color="#c9964a" metalness={0.92} roughness={0.22} />
            </mesh>
          </group>

          {/* Brushed Steel Thermos & Enamel Camp Mug */}
          <mesh position={[-0.22, 0.98, -0.22]}>
            <cylinderGeometry args={[0.068, 0.072, 0.33, 20]} />
            <meshStandardMaterial color="#838c96" normalMap={metalNormal} metalness={0.88} roughness={0.25} />
          </mesh>
          <mesh position={[-0.04, 0.875, 0.18]}>
            <cylinderGeometry args={[0.058, 0.052, 0.12, 20]} />
            <meshStandardMaterial color="#e0d8cc" roughness={0.42} />
          </mesh>

          {/* Coiled Climbing Rope & Detailed Canvas Expedition Pack Resting Beside Bench */}
          <mesh position={[1.15, 0.835, -0.28]} rotation={[Math.PI / 2, 0, 0]}>
            <torusGeometry args={[0.2, 0.036, 12, 24]} />
            <meshStandardMaterial color="#875232" roughness={0.92} />
          </mesh>
          <group position={[-1.72, 0.3, -0.68]} rotation={[0.14, 0.42, 0]}>
            <BlobShadow position={[0, -0.28, 0]} size={0.85} opacity={0.5} />
            <mesh geometry={packGeo}>
              <meshStandardMaterial
                color="#333c32"
                normalMap={fabricMaps.normalMap}
                roughnessMap={fabricMaps.roughnessMap}
                roughness={0.92}
              />
            </mesh>
            {/* Leather Compression Straps, Brass Buckles & Top Canvas Bedroll */}
            {[-0.12, 0.12].map((sx, si) => (
              <mesh key={`strap-${si}`} position={[sx, 0.02, 0.145]}>
                <boxGeometry args={[0.045, 0.56, 0.014]} />
                <meshStandardMaterial color="#4a311f" roughness={0.72} />
              </mesh>
            ))}
            <mesh position={[0, 0.34, 0]} rotation={[0, 0, Math.PI / 2]}>
              <cylinderGeometry args={[0.075, 0.075, 0.44, 16]} />
              <meshStandardMaterial color="#4e4437" roughness={0.92} />
            </mesh>
          </group>

          {/* REAL ALPHA PRODUCT: ALPHA Nomad Pro ($229, IP67 Olive) */}
          <group position={[0.48, 0.81, 0.08]} rotation={[0, -0.28, 0]}>
            <BlobShadow position={[0, 0.01, 0]} size={0.85} opacity={0.55} />
            <SpeakerLite
              productId="alpha-nomad-pro"
              formFactor="portable"
              finish="olive"
              scale={0.72}
              highlight={0.35}
            />
          </group>

          {/* Companion ALPHA Pulse Go ($129, Signal Vermilion) */}
          <group position={[1.38, 0.81, 0.24]} rotation={[0, -0.5, 0]}>
            <SpeakerLite
              productId="alpha-pulse-mini"
              formFactor="portable"
              finish="vermilion"
              scale={0.48}
              highlight={0.25}
            />
          </group>
        </group>

        {/* Cool Coastal Dusk Rim + Subtle Overlook Bounce */}
      </group>

      {/* =================================================================== */}
      {/* WORLD 02 — THE CREATOR: Enclosed Listening & Drafting Loft          */}
      {/* Center: [34, 0, -42]                                                */}
      {/* =================================================================== */}
      <group ref={creatorGroupRef} position={[34, 0, -42]} rotation={[0, -1.1, 0]}>
        {/* Extended Exterior Midnight Balcony Terrace overlooking Loft Window */}
        <group position={[-7.8, 0, -0.2]}>
          <mesh position={[0, 0.02, 0]} receiveShadow>
            <boxGeometry args={[6.8, 0.12, 9.2]} />
            <meshStandardMaterial color="#12161e" map={stoneMaps.map} roughness={0.62} />
          </mesh>
          <mesh position={[-3.3, 0.52, 0]}>
            <boxGeometry args={[0.24, 0.92, 9.2]} />
            <meshStandardMaterial color="#171c26" map={stoneMaps.map} roughness={0.68} />
          </mesh>
          {[-3.0, 0, 3.0].map((cz, ci) => (
            <mesh key={`ext-col-${ci}`} position={[-3.25, 2.25, cz]}>
              <boxGeometry args={[0.36, 4.3, 0.36]} />
              <meshStandardMaterial color="#181e29" roughness={0.58} />
            </mesh>
          ))}
        </group>

        {/* Wide-Plank Smoked Walnut Studio Floor + Deep Charcoal Woven Rug */}
        <mesh position={[0, 0.08, 0]} receiveShadow>
          <boxGeometry args={[9.0, 0.16, 7.2]} />
          <meshStandardMaterial
            color="#2b1a10"
            map={woodMaps.map}
            normalMap={woodMaps.normalMap}
            roughness={0.84}
            metalness={0.0}
            envMapIntensity={0.16}
          />
        </mesh>
        <group position={[0, 0.17, 0.3]}>
          <BlobShadow position={[0, 0.004, 0]} size={5.8} opacity={0.38} />
          <mesh geometry={creatorRugGeo}>
            <meshStandardMaterial
              color="#1f1c23"
              normalMap={fabricMaps.normalMap}
              roughnessMap={fabricMaps.roughnessMap}
              roughness={0.96}
              envMapIntensity={0.15}
            />
          </mesh>
        </group>

        {/* Slatted Walnut Acoustic Rear Wall */}
        <group position={[0, 2.2, -2.9]}>
          <mesh position={[0, 0, -0.08]}>
            <boxGeometry args={[8.8, 4.3, 0.14]} />
            <meshStandardMaterial color="#110e0c" roughness={0.8} />
          </mesh>
          {Array.from({ length: 19 }, (_, idx) => (
            <mesh key={idx} position={[-3.6 + idx * 0.4, 0, 0.02]}>
              <boxGeometry args={[0.14, 4.1, 0.12]} />
              <meshStandardMaterial
                color="#5c3e29"
                map={woodMaps.map}
                roughnessMap={woodMaps.roughnessMap}
                roughness={0.54}
              />
            </mesh>
          ))}
        </group>

        {/* Left Industrial Mullioned Window Wall Admitting Cool Twilight */}
        <group position={[-4.35, 2.25, -0.1]}>
          <mesh>
            <boxGeometry args={[0.14, 4.3, 5.8]} />
            <meshStandardMaterial color="#161b24" normalMap={metalNormal} metalness={0.72} roughness={0.34} />
          </mesh>
          <mesh position={[0.04, 0.1, 0]}>
            <boxGeometry args={[0.04, 3.3, 4.4]} />
            <meshStandardMaterial color="#3c5a8a" emissive="#2c4876" emissiveIntensity={0.5} roughness={0.2} />
          </mesh>
          {/* Industrial Steel Mullion Crossbars */}
          {[-1.1, 0, 1.1].map((mz, mi) => (
            <mesh key={`mul-v-${mi}`} position={[0.075, 0.1, mz]}>
              <boxGeometry args={[0.04, 3.34, 0.05]} />
              <meshStandardMaterial color="#141820" metalness={0.8} roughness={0.32} />
            </mesh>
          ))}
          <mesh position={[0.075, 0.15, 0]}>
            <boxGeometry args={[0.04, 0.05, 4.44]} />
            <meshStandardMaterial color="#141820" metalness={0.8} roughness={0.32} />
          </mesh>
        </group>

        {/* Right Walnut Library Bookcase Wall with 36 Books & LP Sleeves */}
        <group position={[4.35, 2.25, -0.1]}>
          <mesh>
            <boxGeometry args={[0.2, 4.3, 5.8]} />
            <meshStandardMaterial color="#19130f" roughness={0.78} />
          </mesh>
          {[0.8, 1.52, 2.24].map((sy, si) => (
            <mesh key={`shelf-${si}`} position={[-0.22, sy - 2.25, 0]}>
              <boxGeometry args={[0.42, 0.05, 4.2]} />
              <meshStandardMaterial color="#593c28" map={woodMaps.map} roughness={0.52} />
            </mesh>
          ))}
        </group>
        <instancedMesh ref={booksInstancedRef} args={[undefined, undefined, 36]}>
          <boxGeometry args={[1, 1, 1]} />
          <meshStandardMaterial color="#ffffff" roughness={0.72} />
        </instancedMesh>

        {/* Coffered Timber Ceiling Beams */}
        <group position={[0, 4.3, -0.2]}>
          {[-1.8, 0, 1.8].map((bz, bi) => (
            <mesh key={`beam-${bi}`} position={[0, 0, bz]}>
              <boxGeometry args={[8.8, 0.18, 0.22]} />
              <meshStandardMaterial color="#1f1813" map={woodMaps.map} roughness={0.65} />
            </mesh>
          ))}
        </group>

        {/* Recovered Upholstered Leather Drafting Stool + Subtle Seated Creator Silhouette (Understated, Never Stealing Focus) */}
        <group position={[-0.22, 0.18, 0.94]} rotation={[0, 0.1, 0]}>
          <BlobShadow position={[0, 0.015, 0]} size={0.95} opacity={0.52} />
          {[0, 1, 2, 3].map((li) => {
            const ang = (li / 4) * Math.PI * 2 + 0.4;
            return (
              <mesh
                key={li}
                position={[Math.cos(ang) * 0.14, 0.25, Math.sin(ang) * 0.14]}
                rotation={[Math.sin(ang) * 0.2, 0, -Math.cos(ang) * 0.2]}
              >
                <cylinderGeometry args={[0.014, 0.012, 0.52, 8]} />
                <meshStandardMaterial color="#181b21" metalness={0.82} roughness={0.34} />
              </mesh>
            );
          })}
          <mesh position={[0, 0.3, 0]} rotation={[Math.PI / 2, 0, 0]}>
            <torusGeometry args={[0.17, 0.012, 8, 24]} />
            <meshStandardMaterial color="#252932" metalness={0.78} roughness={0.36} />
          </mesh>
          <mesh position={[0, 0.53, 0]}>
            <cylinderGeometry args={[0.24, 0.22, 0.09, 24]} />
            <meshStandardMaterial
              color="#3d271a"
              normalMap={fabricMaps.normalMap}
              roughnessMap={fabricMaps.roughnessMap}
              roughness={0.74}
            />
          </mesh>

          {/* Subtle Inhabited Creator Silhouette Seated at Desk (Viewed Quietly from Behind) */}
          <group ref={creatorFigureRef} position={[0, 0.58, -0.02]}>
            {/* Tailored Dark Charcoal Wool Torso */}
            <mesh position={[0, 0.25, 0]} rotation={[-0.08, 0, 0]}>
              <capsuleGeometry args={[0.148, 0.32, 12, 20]} />
              <meshStandardMaterial
                color="#181c23"
                normalMap={fabricMaps.normalMap}
                roughness={0.94}
              />
            </mesh>
            {/* Understated Sculpted Shoulders */}
            <mesh position={[0, 0.42, -0.02]} rotation={[-0.08, 0, 0]} scale={[1.25, 0.55, 0.72]}>
              <sphereGeometry args={[0.16, 18, 14]} />
              <meshStandardMaterial
                color="#1a1f27"
                normalMap={fabricMaps.normalMap}
                roughness={0.94}
              />
            </mesh>
            {/* Natural Resting Arms Reaching Forward Toward Sketchbook & Vinyl Deck */}
            {[-0.195, 0.195].map((ax, ai) => (
              <mesh
                key={`arm-${ai}`}
                position={[ax, 0.31, -0.13]}
                rotation={[0.56, ai === 0 ? -0.16 : 0.2, ai === 0 ? 0.1 : -0.1]}
              >
                <capsuleGeometry args={[0.045, 0.26, 8, 14]} />
                <meshStandardMaterial color="#181c23" roughness={0.94} />
              </mesh>
            ))}
            {/* Neck & Head Viewed Quietly from Behind */}
            <mesh position={[0, 0.54, -0.04]}>
              <cylinderGeometry args={[0.044, 0.05, 0.08, 14]} />
              <meshStandardMaterial color="#5e4639" roughness={0.78} />
            </mesh>
            <group position={[0, 0.66, -0.05]} rotation={[-0.1, 0.12, 0]}>
              <mesh>
                <sphereGeometry args={[0.098, 20, 18]} />
                <meshStandardMaterial color="#1a1614" roughness={0.92} />
              </mesh>
              {/* Subtle Over-Ear Studio Reference Headphones */}
              <mesh rotation={[0, 0, Math.PI / 2]}>
                <torusGeometry args={[0.106, 0.011, 10, 24, Math.PI]} />
                <meshStandardMaterial color="#272c35" metalness={0.78} roughness={0.34} />
              </mesh>
              {[-0.102, 0.102].map((hx, hi) => (
                <mesh key={`ear-${hi}`} position={[hx, -0.01, 0]} rotation={[0, 0, Math.PI / 2]}>
                  <cylinderGeometry args={[0.038, 0.038, 0.024, 16]} />
                  <meshStandardMaterial color="#9c753d" metalness={0.86} roughness={0.28} />
                </mesh>
              ))}
            </group>
          </group>
        </group>

        {/* Creator's Chamfered Walnut Studio Desk */}
        <group position={[0, 0.18, 0]}>
          {[-2.15, 2.15].map((dx, i) => (
            <group key={i} position={[dx, 0, 0]}>
              <BlobShadow position={[0, 0.015, 0]} size={1.55} opacity={0.45} />
              {[-0.55, 0.55].map((dz, j) => (
                <mesh key={j} position={[0, 0.45, dz]}>
                  <cylinderGeometry args={[0.028, 0.024, 0.9, 12]} />
                  <meshStandardMaterial color="#181b21" metalness={0.84} roughness={0.3} />
                </mesh>
              ))}
              <mesh position={[0, 0.16, 0]} rotation={[Math.PI / 2, 0, 0]}>
                <cylinderGeometry args={[0.016, 0.016, 1.12, 10]} />
                <meshStandardMaterial color="#181b21" metalness={0.84} roughness={0.3} />
              </mesh>
            </group>
          ))}
          <mesh geometry={deskTopGeo} position={[0, 0.94, 0]} receiveShadow>
            <meshStandardMaterial
              color="#63422c"
              map={woodMaps.map}
              roughnessMap={woodMaps.roughnessMap}
              normalMap={woodMaps.normalMap}
              roughness={0.44}
              metalness={0.08}
            />
          </mesh>

          {/* Interactive Walnut-Plinth Turntable with Cue Toggle */}
          <group
            position={[0, 1.03, 0.06]}
            onClick={(e) => {
              e.stopPropagation();
              setTurntableActive((prev) => !prev);
              acousticEngine.playClick(turntableActive ? 420 : 660);
            }}
            onPointerOver={(e) => {
              e.stopPropagation();
              setWorldCursor(turntableActive ? 'PAUSE LP' : 'SPIN LP');
            }}
            onPointerOut={() => setWorldCursor(null)}
          >
            <BlobShadow position={[0, -0.04, 0]} size={1.2} opacity={0.38} />
            <mesh>
              <boxGeometry args={[1.05, 0.09, 0.82]} />
              <meshStandardMaterial color="#4a3120" map={woodMaps.map} roughness={0.42} />
            </mesh>
            <group ref={turntablePlatterRef} position={[-0.08, 0.06, 0]}>
              <mesh>
                <cylinderGeometry args={[0.34, 0.34, 0.02, 32]} />
                <meshStandardMaterial color="#0d0e12" roughness={0.18} metalness={0.55} />
              </mesh>
              <mesh position={[0, 0.012, 0]}>
                <cylinderGeometry args={[0.11, 0.11, 0.005, 24]} />
                <meshStandardMaterial color={PALETTE.sodium} roughness={0.4} />
              </mesh>
            </group>
            <mesh position={[0.34, 0.08, 0.18]} rotation={[0, -0.42, 0]}>
              <boxGeometry args={[0.02, 0.02, 0.46]} />
              <meshStandardMaterial color="#d4a359" metalness={0.92} roughness={0.2} />
            </mesh>
            {/* Leaning Vinyl LP Jacket Behind Plinth (sign of active listening) */}
            <mesh position={[0.05, 0.16, -0.48]} rotation={[-0.22, 0.08, 0]}>
              <boxGeometry args={[0.42, 0.42, 0.018]} />
              <meshStandardMaterial color="#b98f5c" roughness={0.72} />
            </mesh>
          </group>

          {/* Sketchbook, Architectural Scale Ruler, Pencil, Headphones & Espresso Cup */}
          <mesh position={[0.92, 0.995, 0.34]} rotation={[-Math.PI / 2, 0, -0.14]}>
            <planeGeometry args={[0.68, 0.48]} />
            <meshStandardMaterial color="#efe8dc" roughness={0.82} />
          </mesh>
          {/* Brushed Aluminum Drafting Scale & Graphite Pencil */}
          <mesh position={[0.88, 1.005, 0.32]} rotation={[0, 0.24, 0]}>
            <boxGeometry args={[0.36, 0.012, 0.032]} />
            <meshStandardMaterial color="#9da4b0" metalness={0.88} roughness={0.24} />
          </mesh>
          <mesh position={[1.08, 1.008, 0.42]} rotation={[0, -0.4, Math.PI / 2]}>
            <cylinderGeometry args={[0.007, 0.007, 0.24, 8]} />
            <meshStandardMaterial color="#d4963a" roughness={0.5} />
          </mesh>
          <mesh position={[0.68, 1.045, -0.25]}>
            <cylinderGeometry args={[0.05, 0.042, 0.09, 18]} />
            <meshStandardMaterial color="#ded7cb" roughness={0.32} />
          </mesh>
          <mesh position={[-0.85, 1.015, 0.42]} rotation={[Math.PI / 2, 0, 0.4]}>
            <torusGeometry args={[0.11, 0.022, 10, 20, Math.PI * 1.3]} />
            <meshStandardMaterial color="#1f2329" metalness={0.75} roughness={0.35} />
          </mesh>

          {/* Brushed Brass Architect Task Lamp with Warm Illuminated Filament Core */}
          <group position={[-0.88, 0.99, -0.45]}>
            <mesh position={[0, 0.015, 0]}>
              <cylinderGeometry args={[0.11, 0.12, 0.03, 18]} />
              <meshStandardMaterial color="#202329" metalness={0.85} roughness={0.3} />
            </mesh>
            <mesh position={[0, 0.25, 0]} rotation={[0.18, 0.35, 0]}>
              <cylinderGeometry args={[0.018, 0.018, 0.55, 10]} />
              <meshStandardMaterial color="#1f2228" metalness={0.85} roughness={0.3} />
            </mesh>
            <mesh position={[0.12, 0.52, 0.15]} rotation={[0.45, 0, -0.2]}>
              <coneGeometry args={[0.14, 0.18, 18]} />
              <meshStandardMaterial color="#c9964a" normalMap={metalNormal} metalness={0.88} roughness={0.22} />
            </mesh>
            <mesh position={[0.14, 0.45, 0.19]}>
              <sphereGeometry args={[0.038, 12, 10]} />
              <meshStandardMaterial
                color="#ffe2ad"
                emissive={PALETTE.sodium}
                emissiveIntensity={1.55}
                toneMapped={false}
              />
            </mesh>
          </group>

          {/* Wooden Vinyl Jacket Crate */}
          <group position={[-1.95, 0.34, 0.45]} rotation={[0, 0.2, 0]}>
            <BlobShadow position={[0, -0.32, 0]} size={0.85} opacity={0.44} />
            <mesh>
              <boxGeometry args={[0.62, 0.46, 0.52]} />
              <meshStandardMaterial color="#462f20" map={woodMaps.map} roughness={0.74} />
            </mesh>
            {[-0.14, 0, 0.14].map((lz, li) => (
              <mesh key={li} position={[0, 0.12, lz]} rotation={[0.12, 0, 0]}>
                <boxGeometry args={[0.5, 0.42, 0.03]} />
                <meshStandardMaterial color={BOOK_COLORS[li + 1]} roughness={0.65} />
              </mesh>
            ))}
          </group>

          {/* REAL ALPHA PRODUCT: Matched L/R ALPHA Reference Duo ($1,149) + Proportional Iso-Docks ($79) */}
          {[-1.52, 1.52].map((sx, idx) => (
            <group
              key={idx}
              position={[sx, 0.985, -0.08]}
              rotation={[0, sx < 0 ? 0.22 : -0.22, 0]}
            >
              <Suspense fallback={null}>
                <BlenderIsoDock finish="titanium" scale={[0.56, 0.42, 0.56]} />
                <BlenderReferenceDuo
                  finish="brass"
                  scale={1.08}
                  position={[0, 0.125, 0]}
                />
              </Suspense>
            </group>
          ))}
        </group>

      </group>

      {/* =================================================================== */}
      {/* WORLD 03 — THE SOCIAL ONE: Twilight Rooftop Pergola & Fire-Bowl     */}
      {/* Center: [30, 0, -58]                                                */}
      {/* =================================================================== */}
      <group ref={socialGroupRef} position={[30, 0, -58]} rotation={[0, -2.0, 0]}>
        {/* Twilight Urban Horizon Sky Backdrop Dome (full 360° eliminates black void beyond balustrade) */}
        <mesh position={[0, 5.4, -2.0]} material={urbanHorizonMat}>
          <cylinderGeometry args={[28, 28, 24, 48, 1, true]} />
        </mesh>

        {/* Lower Urban Rooftop Deck Apron */}
        <mesh position={[0, -0.26, -1.2]}>
          <boxGeometry args={[20.0, 0.24, 17.5]} />
          <meshStandardMaterial color="#10151f" map={stoneMaps.map} roughness={0.76} />
        </mesh>

        {/* Deep Honed Basalt Rooftop Paver Terrace Slab + Architectural Parapet Skirt */}
        <mesh position={[0, 0.08, 0]} receiveShadow>
          <boxGeometry args={[10.8, 0.16, 9.2]} />
          <meshStandardMaterial
            color="#1a1f29"
            map={stoneMaps.map}
            normalMap={stoneMaps.normalMap}
            roughness={0.92}
            metalness={0.0}
            envMapIntensity={0.14}
          />
        </mesh>
        {/* Subtle Architectural Paver Expansion Joint Grid */}
        {[-3.2, -1.6, 0, 1.6, 3.2].map((jx, ji) => (
          <mesh key={`paver-x-${ji}`} position={[jx, 0.162, 0]} rotation={[-Math.PI / 2, 0, 0]}>
            <planeGeometry args={[0.025, 9.0]} />
            <meshStandardMaterial color="#0c0f15" roughness={0.95} />
          </mesh>
        ))}
        {[-2.4, -0.8, 0.8, 2.4].map((jz, ji) => (
          <mesh key={`paver-z-${ji}`} position={[0, 0.162, jz]} rotation={[-Math.PI / 2, 0, 0]}>
            <planeGeometry args={[10.6, 0.025]} />
            <meshStandardMaterial color="#0c0f15" roughness={0.95} />
          </mesh>
        ))}
        <mesh position={[0, 0.1, -4.52]}>
          <boxGeometry args={[11.1, 0.42, 0.26]} />
          <meshStandardMaterial color="#141922" map={stoneMaps.map} roughness={0.68} />
        </mesh>

        {/* 24 Illuminated Nocturnal City Skyline Towers (procedural window shader) */}
        <instancedMesh
          ref={skylineInstancedRef}
          args={[undefined, undefined, 24]}
          material={skylineWindowMat}
        >
          <boxGeometry args={[1, 1, 1]} />
        </instancedMesh>

        {/* Overhead Cedar Pergola Frame + 11 Slats + Corded Warm Pendant Globes */}
        {[
          [-4.7, -3.9],
          [4.7, -3.9],
          [-4.7, 3.9],
          [4.7, 3.9],
        ].map(([px, pz], idx) => (
          <mesh key={`perg-post-${idx}`} position={[px, 1.75, pz]}>
            <boxGeometry args={[0.2, 3.3, 0.2]} />
            <meshStandardMaterial color="#34281d" map={woodMaps.map} roughness={0.76} />
          </mesh>
        ))}
        {[-4.7, 4.7].map((bx, i) => (
          <mesh key={`tie-${i}`} position={[bx, 3.36, 0]}>
            <boxGeometry args={[0.22, 0.16, 8.2]} />
            <meshStandardMaterial color="#34281d" map={woodMaps.map} roughness={0.76} />
          </mesh>
        ))}
        <instancedMesh ref={pergolaSlatsRef} args={[undefined, undefined, 11]}>
          <boxGeometry args={[1, 1, 1]} />
          <meshStandardMaterial color="#3d2f22" map={woodMaps.map} roughness={0.72} />
        </instancedMesh>
        {[-2.8, 0, 2.8].map((gx, gi) => (
          <group key={`globe-${gi}`} position={[gx, 3.4, -0.4]}>
            <mesh position={[0, -0.14, 0]}>
              <cylinderGeometry args={[0.01, 0.01, 0.28, 8]} />
              <meshStandardMaterial color="#15181e" roughness={0.5} />
            </mesh>
            {/* Architectural Dark Brushed-Bronze Dome Shade */}
            <mesh position={[0, -0.25, 0]}>
              <coneGeometry args={[0.16, 0.12, 18, 1, true]} />
              <meshStandardMaterial color="#231f1c" metalness={0.82} roughness={0.34} side={THREE.DoubleSide} />
            </mesh>
            {/* Warm Recessed Edison Filament Bulb */}
            <mesh position={[0, -0.31, 0]}>
              <sphereGeometry args={[0.062, 14, 12]} />
              <meshStandardMaterial
                color="#ffc982"
                emissive="#ff9f45"
                emissiveIntensity={1.15}
                toneMapped={false}
              />
            </mesh>
          </group>
        ))}

        {/* Penthouse Architectural Glass & Travertine Interior Pavilion Wall (Left Boundary Anchor) */}
        <group position={[-5.18, 1.75, -0.3]}>
          {/* Travertine Structural Piers & Cantilevered Roof Overhang Slab */}
          <mesh position={[0, 0, 0]} receiveShadow>
            <boxGeometry args={[0.38, 3.5, 8.6]} />
            <meshStandardMaterial
              color="#252220"
              map={stoneMaps.map}
              roughness={0.58}
            />
          </mesh>
          {/* Warmly Lit Penthouse Interior Lounge Window Bays */}
          {[-2.2, 0.4].map((wz, wi) => (
            <group key={`pent-bay-${wi}`} position={[0.21, -0.1, wz]}>
              <mesh>
                <boxGeometry args={[0.04, 2.75, 2.15]} />
                <meshStandardMaterial
                  color="#3b291c"
                  emissive="#c9833e"
                  emissiveIntensity={0.42}
                  roughness={0.18}
                  metalness={0.6}
                />
              </mesh>
              <mesh position={[0.025, 0, 0]}>
                <boxGeometry args={[0.03, 2.8, 0.06]} />
                <meshStandardMaterial color="#161a22" metalness={0.85} roughness={0.28} />
              </mesh>
            </group>
          ))}
        </group>

        {/* Continuous 3-Sided Perimeter Stone Parapet Curb, Steel-Post Glass Balustrade & Planter Troughs */}
        <group position={[0, 0.72, -4.4]}>
          <mesh>
            <boxGeometry args={[10.4, 0.95, 0.05]} />
            <meshStandardMaterial color="#2a3d5e" transparent opacity={0.38} metalness={0.85} roughness={0.12} />
          </mesh>
          <mesh position={[0, 0.48, 0]}>
            <boxGeometry args={[10.6, 0.055, 0.09]} />
            <meshStandardMaterial color="#6e7788" normalMap={metalNormal} metalness={0.92} roughness={0.22} />
          </mesh>
          {/* Structural Vertical Steel Balustrade Stanchion Posts */}
          {[-4.8, -3.2, -1.6, 0, 1.6, 3.2, 4.8].map((px, pi) => (
            <mesh key={`bal-post-${pi}`} position={[px, 0, 0]}>
              <boxGeometry args={[0.06, 0.96, 0.07]} />
              <meshStandardMaterial color="#1d222c" metalness={0.85} roughness={0.28} />
            </mesh>
          ))}
          {/* Recessed Warm Linear Perimeter Parapet Grazing Strip */}
          <mesh position={[0, -0.44, 0.14]}>
            <boxGeometry args={[9.8, 0.016, 0.02]} />
            <meshStandardMaterial
              color={PALETTE.sodium}
              emissive={PALETTE.sodium}
              emissiveIntensity={0.75}
            />
          </mesh>
        </group>

        {/* Right Perimeter Stone Parapet & Steel-Post Glass Balustrade Return (Closes Open Sky Drop-off) */}
        <group position={[5.25, 0.42, -0.2]}>
          <mesh position={[0, -0.14, 0]}>
            <boxGeometry args={[0.28, 0.44, 8.8]} />
            <meshStandardMaterial color="#181d27" map={stoneMaps.map} roughness={0.66} />
          </mesh>
          <mesh position={[0, 0.34, 0]}>
            <boxGeometry args={[0.05, 0.92, 8.6]} />
            <meshStandardMaterial color="#2a3d5e" transparent opacity={0.36} metalness={0.85} roughness={0.14} />
          </mesh>
          <mesh position={[0, 0.8, 0]}>
            <boxGeometry args={[0.08, 0.055, 8.7]} />
            <meshStandardMaterial color="#6e7788" metalness={0.92} roughness={0.22} />
          </mesh>
          {[-3.6, -1.8, 0, 1.8, 3.6].map((pz, pi) => (
            <mesh key={`r-post-${pi}`} position={[0, 0.34, pz]}>
              <boxGeometry args={[0.07, 0.94, 0.06]} />
              <meshStandardMaterial color="#1d222c" metalness={0.85} roughness={0.28} />
            </mesh>
          ))}
        </group>

        {/* Blender 5.3 Sculpted Travertine Architectural Planter Urns with Organic Fronds */}
        <group position={[-3.35, 0.16, -3.85]}>
          <Suspense fallback={null}>
            <BlenderPlanterUrn position={[-0.82, 0, 0]} rotation={[0, 0.4, 0]} scale={1.08} />
            <BlenderPlanterUrn position={[0.0, 0, 0.06]} rotation={[0, 1.5, 0]} scale={1.18} />
            <BlenderPlanterUrn position={[0.82, 0, 0]} rotation={[0, 2.7, 0]} scale={1.04} />
          </Suspense>
        </group>

        {/* Interactive Recessed Basalt Fire-Bowl */}
        <group
          position={[-0.9, 0.16, 0.45]}
          onClick={(e) => {
            e.stopPropagation();
            setFireStoked((prev) => !prev);
            acousticEngine.playClick(fireStoked ? 240 : 380);
          }}
          onPointerOver={(e) => {
            e.stopPropagation();
            setWorldCursor(fireStoked ? 'DAMPEN FIRE' : 'STOKE FIRE');
          }}
          onPointerOut={() => setWorldCursor(null)}
        >
          <BlobShadow position={[0, 0.015, 0]} size={2.5} opacity={0.55} />
          <mesh geometry={fireBowlGeo}>
            <meshStandardMaterial
              color="#252830"
              map={stoneMaps.map}
              roughnessMap={stoneMaps.roughnessMap}
              normalMap={stoneMaps.normalMap}
              roughness={0.78}
              metalness={0.14}
            />
          </mesh>
          <mesh position={[0, 0.16, 0]}>
            <cylinderGeometry args={[0.64, 0.56, 0.05, 24]} />
            <meshStandardMaterial color="#151110" roughness={0.95} />
          </mesh>
          {/* Subtle Warm Volcanic Ember Bed Glow Core */}
          <mesh position={[0, 0.185, 0]} rotation={[-Math.PI / 2, 0, 0]}>
            <circleGeometry args={[0.3, 24]} />
            <meshStandardMaterial
              color="#290d05"
              emissive="#d9420e"
              emissiveIntensity={fireStoked ? 1.15 : 0.45}
              roughness={0.92}
              envMapIntensity={0.1}
            />
          </mesh>
          <instancedMesh ref={embersInstancedRef} args={[undefined, undefined, 14]}>
            <dodecahedronGeometry args={[0.85, 0]} />
            <meshStandardMaterial
              color="#1c1512"
              emissive="#c93c0c"
              emissiveIntensity={fireStoked ? 1.25 : 0.55}
              roughness={0.92}
              envMapIntensity={0.15}
            />
          </instancedMesh>
        </group>

        {/* Primary Crafted Outdoor Lounge Sofa (deep charcoal-taupe woven linen — zero highlight blowout) */}
        <CraftedSofa
          position={[-2.55, 0.16, -1.65]}
          rotationY={0.35}
          width={2.95}
          seats={3}
          baseColor="#2b221b"
          cushionColor="#544e46"
          throwColor="#8b4632"
          fabricMaps={fabricMaps}
          woodMaps={woodMaps}
        />

        {/* Secondary Crafted Conversation Sofa & Cocktail Side Table */}
        <group position={[1.45, 0.16, 2.2]}>
          <CraftedSofa
            position={[0, 0, 0]}
            rotationY={-2.65}
            width={2.45}
            seats={2}
            baseColor="#26211d"
            cushionColor="#4b453e"
            throwColor="#4b5c51"
            fabricMaps={fabricMaps}
            woodMaps={woodMaps}
          />
          <group position={[-1.65, 0, -0.35]}>
            <BlobShadow position={[0, 0.015, 0]} size={1.1} opacity={0.44} />
            <mesh position={[0, 0.2, 0]}>
              <cylinderGeometry args={[0.36, 0.33, 0.36, 28]} />
              <meshStandardMaterial color="#1e222b" map={stoneMaps.map} roughness={0.58} metalness={0.25} />
            </mesh>
            {/* Honed Travertine Stone Tabletop Cap & Brass Rim */}
            <mesh position={[0, 0.395, 0]}>
              <cylinderGeometry args={[0.39, 0.39, 0.032, 28]} />
              <meshStandardMaterial color="#4a423a" map={stoneMaps.map} roughness={0.42} />
            </mesh>
            <mesh position={[0, 0.38, 0]} rotation={[Math.PI / 2, 0, 0]}>
              <torusGeometry args={[0.385, 0.009, 10, 28]} />
              <meshStandardMaterial color="#b88946" metalness={0.9} roughness={0.24} />
            </mesh>
            <mesh position={[0, 0.46, 0]}>
              <cylinderGeometry args={[0.04, 0.036, 0.1, 14]} />
              <meshStandardMaterial color="#c49458" transparent opacity={0.72} roughness={0.12} metalness={0.2} />
            </mesh>
          </group>
        </group>

        {/* Architectural Slatted Walnut & Brushed-Steel DJ Performance Island */}
        <group position={[0.92, 0.16, -1.55]}>
          <BlobShadow position={[0, 0.015, 0]} size={2.1} opacity={0.48} />
          <mesh geometry={djConsoleGeo} position={[0, 0.46, 0]}>
            <meshStandardMaterial
              color="#191e28"
              normalMap={metalNormal}
              roughness={0.38}
              metalness={0.52}
            />
          </mesh>
          {/* Slatted Walnut Front Architectural Facade + Recessed Warm LED Toe-Kick */}
          {Array.from({ length: 7 }, (_, si) => (
            <mesh key={`dj-slat-${si}`} position={[-0.66 + si * 0.22, 0.46, 0.365]}>
              <boxGeometry args={[0.09, 0.78, 0.025]} />
              <meshStandardMaterial color="#4f3524" map={woodMaps.map} roughness={0.52} />
            </mesh>
          ))}
          <mesh position={[0, 0.05, 0.365]}>
            <boxGeometry args={[1.42, 0.016, 0.02]} />
            <meshStandardMaterial
              color={PALETTE.sodium}
              emissive={PALETTE.sodium}
              emissiveIntensity={0.85}
            />
          </mesh>
          {/* Dual Machined Jog Decks with Brushed Bronze Bezels */}
          {[-0.38, 0.38].map((jx, ji) => (
            <group key={`jog-${ji}`} position={[jx, 0.935, 0.02]}>
              <mesh>
                <cylinderGeometry args={[0.19, 0.2, 0.022, 28]} />
                <meshStandardMaterial color="#0e1117" metalness={0.86} roughness={0.2} />
              </mesh>
              <mesh rotation={[Math.PI / 2, 0, 0]} position={[0, 0.012, 0]}>
                <torusGeometry args={[0.18, 0.009, 10, 28]} />
                <meshStandardMaterial
                  color={PALETTE.sodium}
                  metalness={0.9}
                  roughness={0.2}
                  emissive={PALETTE.sodium}
                  emissiveIntensity={0.45}
                />
              </mesh>
            </group>
          ))}
          {/* Angled Smoked-Glass Waveform Monitor Bridge */}
          <mesh position={[0, 1.02, -0.22]} rotation={[-0.45, 0, 0]}>
            <boxGeometry args={[0.52, 0.22, 0.018]} />
            <meshStandardMaterial
              color="#141c2c"
              emissive="#3b62a6"
              emissiveIntensity={0.45}
              metalness={0.85}
              roughness={0.18}
            />
          </mesh>
          {/* Illuminated Cue Pad Strip */}
          <mesh position={[0, 0.93, 0.22]}>
            <boxGeometry args={[0.42, 0.014, 0.06]} />
            <meshStandardMaterial
              color={PALETTE.sodium}
              emissive={PALETTE.sodium}
              emissiveIntensity={0.9}
            />
          </mesh>
          {[0.62, 0.76].map((gx, gi) => (
            <mesh key={gi} position={[gx, 0.985, 0.22]}>
              <cylinderGeometry args={[0.04, 0.036, 0.11, 14]} />
              <meshStandardMaterial color="#9db8d4" transparent opacity={0.55} roughness={0.12} />
            </mesh>
          ))}
        </group>

        {/* REAL ALPHA PRODUCT: ALPHA Titan 800 ($849, 800W Architectural Party Tower) */}
        <group position={[2.22, 0.16, -1.25]} rotation={[0, -0.42, 0]}>
          <BlobShadow position={[0, 0.01, 0]} size={1.5} opacity={0.6} />
          <SpeakerLite
            productId="alpha-titan-800"
            formFactor="party"
            finish="carbon"
            scale={0.96}
            highlight={0.4}
          />
        </group>

      </group>

      {/* =================================================================== */}
      {/* WORLD 04 — THE SANCTUARY BUILDER: Enclosed Home Cinema Sanctuary    */}
      {/* Center: [16, 0, -64]                                                */}
      {/* =================================================================== */}
      <group ref={sanctuaryGroupRef} position={[16, 0, -64]} rotation={[0, -2.55, 0]}>
        {/* Deep Smoked Walnut Cinema Floor + Chamfered Dark Wool Area Rug */}
        <mesh position={[-0.6, 0.08, 0]} receiveShadow>
          <boxGeometry args={[12.8, 0.16, 9.2]} />
          <meshStandardMaterial
            color="#2b1b11"
            map={woodMaps.map}
            normalMap={woodMaps.normalMap}
            roughness={0.86}
            metalness={0.0}
            envMapIntensity={0.14}
          />
        </mesh>
        <group position={[0, 0.17, 0.75]}>
          <BlobShadow position={[0, 0.004, 0]} size={6.8} opacity={0.4} />
          <mesh geometry={rugGeo}>
            <meshStandardMaterial
              color="#1e1b22"
              normalMap={fabricMaps.normalMap}
              roughnessMap={fabricMaps.roughnessMap}
              roughness={0.96}
              envMapIntensity={0.14}
            />
          </mesh>
        </group>

        {/* Architectural Framed Cinema Screen Wall (lowered & framed cleanly so 100% unclipped) */}
        <mesh position={[-0.4, 2.35, -3.1]}>
          <boxGeometry args={[11.6, 4.7, 0.24]} />
          <meshStandardMaterial color="#12151d" roughness={0.82} />
        </mesh>
        {/* Recessed Walnut Cinema Bezel Frame + Warm Perimeter Cove Bias Light */}
        <mesh position={[0.15, 2.15, -2.96]}>
          <boxGeometry args={[5.48, 2.42, 0.08]} />
          <meshStandardMaterial color="#3c2a1e" map={woodMaps.map} roughness={0.54} />
        </mesh>
        <mesh position={[0.15, 2.15, -2.9]} material={screenWashMaterial}>
          <planeGeometry args={[5.24, 2.2]} />
        </mesh>

        {/* Left Architectural Slatted Timber Gallery Wall + Framed Acoustic Art + Warm Sconce */}
        {/* Replaces the old dark blank column with warm lived-in architecture */}
        <group position={[-4.95, 2.25, -0.6]}>
          <mesh position={[0, 0, 0]}>
            <boxGeometry args={[0.2, 4.5, 6.2]} />
            <meshStandardMaterial color="#171316" map={woodMaps.map} roughness={0.74} />
          </mesh>
          {/* Vertical Walnut Acoustic Slats */}
          {Array.from({ length: 10 }, (_, idx) => (
            <mesh key={`sanc-slat-${idx}`} position={[0.14, 0, -2.4 + idx * 0.52]}>
              <boxGeometry args={[0.08, 4.1, 0.14]} />
              <meshStandardMaterial color="#583c28" map={woodMaps.map} roughness={0.55} />
            </mesh>
          ))}
          {/* Recessed Dark-Bronze Indirect Architectural Wall-Washer */}
          <group position={[0.18, 0.35, -0.4]}>
            <mesh position={[0.02, 0, 0]}>
              <boxGeometry args={[0.055, 0.78, 0.11]} />
              <meshStandardMaterial color="#1f1b18" metalness={0.85} roughness={0.32} />
            </mesh>
            <mesh position={[-0.015, 0, 0]}>
              <boxGeometry args={[0.014, 0.68, 0.06]} />
              <meshStandardMaterial
                color="#ffca85"
                emissive={PALETTE.sodium}
                emissiveIntensity={cinemaDim ? 0.65 : 1.15}
              />
            </mesh>
          </group>
        </group>

        {/* Left Rear Framed Linen Acoustic Bas-Relief Art Piece + Brass Gallery Picture Light */}
        <group position={[-3.55, 2.15, -2.92]}>
          <mesh>
            <boxGeometry args={[1.38, 1.82, 0.06]} />
            <meshStandardMaterial color="#463224" map={woodMaps.map} roughness={0.54} />
          </mesh>
          <mesh position={[0, 0, 0.04]}>
            <boxGeometry args={[1.22, 1.66, 0.03]} />
            <meshStandardMaterial
              color="#2b2724"
              normalMap={fabricMaps.normalMap}
              roughness={0.92}
            />
          </mesh>
          {/* Sculptural Acoustic Wave Relief Discs & Brass Inlay Arc */}
          <mesh position={[0, 0.08, 0.062]}>
            <cylinderGeometry args={[0.38, 0.38, 0.024, 32]} />
            <meshStandardMaterial
              color="#473e37"
              normalMap={fabricMaps.normalMap}
              roughness={0.85}
            />
          </mesh>
          <mesh position={[0, 0.08, 0.075]} rotation={[0, 0, 0]}>
            <torusGeometry args={[0.38, 0.01, 10, 36]} />
            <meshStandardMaterial color="#c9964a" metalness={0.92} roughness={0.22} />
          </mesh>
          <mesh position={[0, -0.44, 0.062]}>
            <boxGeometry args={[0.76, 0.18, 0.022]} />
            <meshStandardMaterial color="#593e2b" map={woodMaps.map} roughness={0.58} />
          </mesh>
          {/* Overhead Brushed Brass Gallery Picture Light Bar */}
          <mesh position={[0, 0.98, 0.14]}>
            <boxGeometry args={[0.72, 0.028, 0.04]} />
            <meshStandardMaterial color="#c9964a" metalness={0.92} roughness={0.2} />
          </mesh>
          <mesh position={[0, 0.96, 0.14]}>
            <boxGeometry args={[0.58, 0.01, 0.02]} />
            <meshStandardMaterial
              color={PALETTE.sodium}
              emissive={PALETTE.sodium}
              emissiveIntensity={1.1}
            />
          </mesh>
        </group>

        {/* Right Slatted Timber Sanctuary Side Wall + Recessed Bronze Indirect Wall-Washer */}
        <group position={[4.55, 2.25, -0.2]}>
          <mesh>
            <boxGeometry args={[0.18, 4.5, 5.8]} />
            <meshStandardMaterial color="#171316" map={woodMaps.map} roughness={0.78} />
          </mesh>
          {/* Recessed Dark-Bronze Indirect Wall-Washer (replaces harsh bright-yellow stick sconce) */}
          <group position={[-0.13, 0.25, -0.8]}>
            <mesh position={[-0.02, 0, 0]}>
              <boxGeometry args={[0.06, 0.74, 0.12]} />
              <meshStandardMaterial color="#211d1a" metalness={0.86} roughness={0.3} />
            </mesh>
            <mesh position={[0.018, 0, 0]}>
              <boxGeometry args={[0.014, 0.64, 0.06]} />
              <meshStandardMaterial
                color="#ffca85"
                emissive={PALETTE.sodium}
                emissiveIntensity={cinemaDim ? 0.7 : 1.2}
              />
            </mesh>
          </group>
        </group>

        {/* Coffered Acoustic Timber Ceiling Beams */}
        <group position={[-0.2, 4.35, -0.5]}>
          {[-2.1, 0, 2.1].map((bz, bi) => (
            <mesh key={`sanc-beam-${bi}`} position={[0, 0, bz]}>
              <boxGeometry args={[10.2, 0.18, 0.24]} />
              <meshStandardMaterial color="#211b16" map={woodMaps.map} roughness={0.68} />
            </mesh>
          ))}
        </group>

        {/* Interactive Sculptural Dark-Bronze & Linen Reading Floor Lamp */}
        <group
          position={[3.45, 0.16, 1.35]}
          onClick={(e) => {
            e.stopPropagation();
            setCinemaDim((prev) => !prev);
            acousticEngine.playClick(cinemaDim ? 620 : 390);
          }}
          onPointerOver={(e) => {
            e.stopPropagation();
            setWorldCursor(cinemaDim ? 'LOUNGE LIGHT' : 'CINEMA DIM');
          }}
          onPointerOut={() => setWorldCursor(null)}
        >
          <BlobShadow position={[0, 0.015, 0]} size={0.85} opacity={0.48} />
          <mesh position={[0, 0.03, 0]}>
            <cylinderGeometry args={[0.24, 0.26, 0.06, 20]} />
            <meshStandardMaterial color="#211c18" metalness={0.84} roughness={0.32} />
          </mesh>
          <mesh position={[0, 1.05, 0]}>
            <cylinderGeometry args={[0.018, 0.022, 2.05, 10]} />
            <meshStandardMaterial color="#7d613b" normalMap={metalNormal} metalness={0.88} roughness={0.28} />
          </mesh>
          {/* Woven Oatmeal Linen Drum Shade with Soft Warm Diffused Glow */}
          <mesh position={[-0.18, 1.98, 0]} rotation={[0, 0, 0.12]}>
            <cylinderGeometry args={[0.14, 0.21, 0.24, 24, 1, true]} />
            <meshStandardMaterial
              color="#7a6b58"
              emissive="#c9853b"
              emissiveIntensity={cinemaDim ? 0.36 : 0.92}
              roughness={0.88}
              side={THREE.DoubleSide}
            />
          </mesh>
        </group>

        {/* Chamfered Walnut Media Credenza on Tapered Brushed-Steel Feet + Recessed Warm Underglow */}
        <group position={[0.15, 0.16, -2.25]}>
          <BlobShadow position={[0, 0.015, 0]} size={5.1} opacity={0.5} />
          {[-2.1, 2.1].map((lx, i) => (
            <mesh key={i} position={[lx, 0.07, 0]}>
              <cylinderGeometry args={[0.025, 0.018, 0.14, 10]} />
              <meshStandardMaterial color="#22252c" metalness={0.85} roughness={0.28} />
            </mesh>
          ))}
          <mesh geometry={credenzaGeo} position={[0, 0.45, 0]} receiveShadow>
            <meshStandardMaterial
              color="#563b29"
              map={woodMaps.map}
              roughnessMap={woodMaps.roughnessMap}
              normalMap={woodMaps.normalMap}
              roughness={0.48}
            />
          </mesh>
          {/* Recessed Warm Under-Cabinet Architectural Grazing Strip */}
          <mesh position={[0, 0.13, 0.28]}>
            <boxGeometry args={[4.2, 0.014, 0.02]} />
            <meshStandardMaterial
              color={PALETTE.sodium}
              emissive={PALETTE.sodium}
              emissiveIntensity={0.85}
            />
          </mesh>
        </group>

        {/* Full Crafted 3-Seat Living Sofa */}
        <CraftedSofa
          position={[0.15, 0.16, 1.95]}
          rotationY={Math.PI}
          width={3.85}
          seats={3}
          baseColor="#261d17"
          cushionColor="#595147"
          throwColor="#7d5238"
          fabricMaps={fabricMaps}
          woodMaps={woodMaps}
        />

        {/* Blender 5.3 Sculpted Walnut & Bouclé Lounge Chair in Open Left Gallery Bay */}
        <group position={[-3.05, 0.16, -0.85]} rotation={[0, 0.82, 0]}>
          <BlobShadow position={[0, 0.015, 0]} size={1.45} opacity={0.5} />
          <Suspense fallback={null}>
            <BlenderLoungeChair scale={1.16} />
          </Suspense>
        </group>

        {/* Chamfered Travertine & Steel Coffee Table with Open Art Book, Ceramic Mug & Remote */}
        <group position={[0.15, 0.16, 0.05]}>
          <BlobShadow position={[0, 0.015, 0]} size={2.45} opacity={0.45} />
          {[-0.85, 0.85].map((tx, i) => (
            <mesh key={i} position={[tx, 0.16, 0]}>
              <boxGeometry args={[0.05, 0.32, 0.72]} />
              <meshStandardMaterial color="#1c2026" metalness={0.82} roughness={0.32} />
            </mesh>
          ))}
          <mesh geometry={coffeeTableTopGeo} position={[0, 0.34, 0]}>
            <meshStandardMaterial
              color="#332e2a"
              map={stoneMaps.map}
              roughnessMap={stoneMaps.roughnessMap}
              normalMap={stoneMaps.normalMap}
              roughness={0.44}
            />
          </mesh>
          <group position={[-0.36, 0.39, 0.08]} rotation={[0, 0.18, 0]}>
            <mesh position={[-0.12, 0.01, 0]} rotation={[0, 0, -0.06]}>
              <boxGeometry args={[0.23, 0.025, 0.34]} />
              <meshStandardMaterial color="#efe8dc" roughness={0.82} />
            </mesh>
            <mesh position={[0.12, 0.01, 0]} rotation={[0, 0, 0.06]}>
              <boxGeometry args={[0.23, 0.025, 0.34]} />
              <meshStandardMaterial color="#efe8dc" roughness={0.82} />
            </mesh>
          </group>
          <mesh position={[0.42, 0.395, -0.06]} rotation={[0, -0.35, 0]}>
            <boxGeometry args={[0.18, 0.022, 0.055]} />
            <meshStandardMaterial color="#101216" metalness={0.85} roughness={0.22} />
          </mesh>
          <mesh position={[0.14, 0.425, 0.18]}>
            <cylinderGeometry args={[0.045, 0.04, 0.09, 14]} />
            <meshStandardMaterial color="#d8d2c7" roughness={0.38} />
          </mesh>
        </group>

        {/* REAL ALPHA PRODUCTS: ALPHA Arc Cinema Bar ($749) + Terra Sub ($499) */}
        <group position={[0.15, 0.92, -2.2]}>
          <SpeakerLite
            productId="alpha-arc-atmos"
            formFactor="soundbar"
            finish="carbon"
            scale={0.92}
            highlight={0.28}
          />
        </group>
        <group position={[3.05, 0.16, -2.05]} rotation={[0, -0.2, 0]}>
          <BlobShadow position={[0, 0.01, 0]} size={1.15} opacity={0.55} />
          <SpeakerLite
            productId="alpha-terra-sub"
            formFactor="monolith"
            finish="carbon"
            scale={0.76}
            highlight={0.24}
          />
        </group>

        {/* Balanced Screen Glow + Interactive Lounge Reading Wash */}
      </group>
    </group>
  );
};
