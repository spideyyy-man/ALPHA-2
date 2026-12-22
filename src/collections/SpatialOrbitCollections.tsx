import { MutableRefObject, Suspense, useCallback, useEffect, useMemo, useRef, useState } from 'react';
import * as THREE from 'three';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import { ContactShadows } from '@react-three/drei';
import {
  ArrowLeft,
  ArrowRight,
  ArrowUpRight,
  Check,
  GitCompareArrows,
  LayoutGrid,
  Minus,
  Pause,
  Play,
  Plus,
  Rotate3d,
  RotateCcw,
  SlidersHorizontal,
} from 'lucide-react';
import {
  CATALOG_PRODUCTS,
  CatalogProduct,
  FINISH_SWATCHES,
  FinishId,
  PRODUCT_MAP,
  StudioCameraFrameId,
} from '../catalog/products';
import { formatUsd } from '../design-system/tokens';
import { installationSound } from '../audio/installationSound';
import { ALPHA_EASE_NAMES, ensureGsapPlugins, gsap } from '../motion/eases';
import { Magnetic } from '../motion/Magnetic';
import {
  pauseSmoothScroll,
  pointerBus,
  resumeSmoothScroll,
} from '../motion/motionEngine';
import {
  detectInitialQualityTier,
  detectReducedMotion,
  QUALITY_PRESETS,
  QualitySettings,
} from '../rendering/quality';
import { StudioEnvironmentRig } from '../rendering/StudioEnvironmentRig';
import { useRoomTextures } from '../rendering/roomTextures';
import { ComparisonSheet } from './ComparisonSheet';
import {
  CentralArchitecturalAnchor,
  getOrbitStageAngle,
  getOrbitStageWorldPos,
  ORBIT_RADIUS,
  OrbitProductStageNode,
} from './OrbitStageArchitecture';

export type OrbitViewMode = 'overview' | 'focus' | 'inspect360';
type OrbitCategoryFilter = 'all' | 'home' | 'cinema' | 'portable';

const FRAME_PRESET_ORDER: StudioCameraFrameId[] = ['hero', 'macro', 'front', 'profile'];

const FRAME_LABELS: Record<StudioCameraFrameId, string> = {
  hero: 'Hero',
  macro: 'Detail',
  front: 'Front',
  profile: 'Profile',
};

const CATEGORY_FILTERS: { id: OrbitCategoryFilter; label: string; productIds: string[] }[] = [
  {
    id: 'all',
    label: 'All',
    productIds: CATALOG_PRODUCTS.map((p) => p.id),
  },
  {
    id: 'home',
    label: 'Home',
    productIds: ['alpha-monolith-01', 'alpha-studio-duo'],
  },
  {
    id: 'cinema',
    label: 'Cinema',
    productIds: ['alpha-arc-atmos', 'alpha-terra-sub', 'alpha-titan-800'],
  },
  {
    id: 'portable',
    label: 'Portable',
    productIds: ['alpha-nomad-pro', 'alpha-pulse-mini', 'alpha-iso-dock'],
  },
];

function resolveInitialCategory(raw?: string): OrbitCategoryFilter {
  if (!raw) return 'all';
  const low = raw.toLowerCase();
  if (low.includes('home') || low.includes('studio')) return 'home';
  if (low.includes('cinema') || low.includes('bass') || low.includes('stage') || low.includes('system'))
    return 'cinema';
  if (low.includes('portable') || low.includes('power') || low.includes('accessor')) return 'portable';
  return 'all';
}

interface OrbitPhysicsState {
  /** Unbounded continuous current angle in radians (never jumps at 0 <-> 2π!) */
  currentAngle: number;
  /** Unbounded continuous target angle driven by smooth wheel, drag throw, or station click */
  targetAngle: number;
  /** Instantaneous angular velocity (rad/s) for FOV breathing & subtle magnetic settle */
  velocity: number;
  /** Last timestamp (performance.now) of user wheel or drag input */
  lastInputTs: number;
  /** True while user is actively holding/dragging */
  isDragging: boolean;
}

interface SpatialOrbitCollectionsProps {
  initialCategory?: string;
  selectedFinishes: Record<string, FinishId>;
  onSelectFinish: (productId: string, finish: FinishId) => void;
  onAddToBag: (productId: string, finish: FinishId) => void;
  onNavigateProduct: (productId: string) => void;
  onNavigateStudio?: (productId?: string, finish?: FinishId) => void;
  onNavigateDiscover?: (category?: string) => void;
  onNavigateHomeStop: (stopIndex?: number) => void;
}

function shortestAngleDelta(from: number, to: number): number {
  return Math.atan2(Math.sin(to - from), Math.cos(to - from));
}

function OrbitDiagnosticsProbe() {
  const { gl, scene, camera } = useThree();
  const warmFramesRef = useRef(0);

  if (typeof window !== 'undefined') {
    (window as unknown as { __ALPHA2_ORBIT_RENDER_INFO__?: () => unknown }).__ALPHA2_ORBIT_RENDER_INFO__ =
      () => ({
        calls: gl.info.render.calls,
        triangles: gl.info.render.triangles,
        geometries: gl.info.memory.geometries,
        textures: gl.info.memory.textures,
      });
  }

  useFrame(() => {
    if (warmFramesRef.current >= 4) return;
    warmFramesRef.current += 1;
    if (warmFramesRef.current === 1) {
      try {
        gl.compile(scene, camera);
      } catch {
        // Ignore shader compile warning
      }
    }
    if (warmFramesRef.current >= 4 && typeof window !== 'undefined') {
      (window as unknown as { __ALPHA2_ORBIT_READY__?: boolean }).__ALPHA2_ORBIT_READY__ = true;
    }
  });

  useEffect(() => {
    if (typeof window !== 'undefined') {
      (window as unknown as { __ALPHA2_ORBIT_READY__?: boolean }).__ALPHA2_ORBIT_READY__ = false;
    }
  }, []);

  return null;
}

function OrbitCameraAndLightingDirector({
  products,
  mode,
  physicsRef,
  programmaticUntilRef,
  selectedIndex,
  hoveredProductId,
  overviewZoom,
  focusZoom,
  activeFrameId,
  quality,
  onFrontIndexChange,
}: {
  products: CatalogProduct[];
  mode: OrbitViewMode;
  physicsRef: MutableRefObject<OrbitPhysicsState>;
  programmaticUntilRef: MutableRefObject<number>;
  selectedIndex: number;
  hoveredProductId: string | null;
  overviewZoom: number;
  focusZoom: number;
  activeFrameId: StudioCameraFrameId;
  quality: QualitySettings;
  onFrontIndexChange: (idx: number) => void;
}) {
  const { camera, size } = useThree();
  const currentCamPos = useRef(new THREE.Vector3(0, 3.25, 10.2));
  const currentLookAt = useRef(new THREE.Vector3(0, 0.55, 0));
  const smoothFrontTarget = useRef(new THREE.Vector3(0, 1.0, ORBIT_RADIUS));
  const currentOverviewZoom = useRef(1.0);
  const currentFocusZoom = useRef(1.0);
  const modeBlend = useRef(0); // 0 = pure polar overview arc, 1 = focused stage framing
  const lastFrontIdx = useRef(-1);

  const stageKeySpotRef = useRef<THREE.SpotLight>(null);
  const stageRimLightRef = useRef<THREE.PointLight>(null);
  const ambientHemiRef = useRef<THREE.HemisphereLight>(null);

  const keyTargetObj = useMemo(() => {
    const o = new THREE.Object3D();
    o.position.set(0, 1.0, ORBIT_RADIUS);
    return o;
  }, []);

  // Hoisted scratch vectors (0 per-frame GC allocations!)
  const overviewCamPos = useMemo(() => new THREE.Vector3(), []);
  const overviewLookPos = useMemo(() => new THREE.Vector3(), []);
  const focusCamPos = useMemo(() => new THREE.Vector3(), []);
  const focusLookPos = useMemo(() => new THREE.Vector3(), []);
  const radialDir = useMemo(() => new THREE.Vector3(), []);
  const rightDir = useMemo(() => new THREE.Vector3(), []);
  const worldUp = useMemo(() => new THREE.Vector3(0, 1, 0), []);
  const tmpTargetPos = useMemo(() => new THREE.Vector3(), []);
  const tmpSpotPos = useMemo(() => new THREE.Vector3(), []);
  const tmpRimPos = useMemo(() => new THREE.Vector3(), []);
  const rimColorObj = useMemo(() => new THREE.Color('#E6E2DA'), []);
  const reducedMotion = useMemo(() => detectReducedMotion(), []);

  useFrame((_, rawDelta) => {
    const delta = Math.min(rawDelta, 0.05);
    const camDamp = reducedMotion || rawDelta > 0.2 ? 1.0 : 1 - Math.exp(-delta * 6.8);
    const orbitDamp = reducedMotion || rawDelta > 0.2 ? 1.0 : 1 - Math.exp(-delta * 6.2);
    const persp = camera as THREE.PerspectiveCamera;
    const isPortrait = size.width < 768;
    const phys = physicsRef.current;
    const total = products.length;

    // 1. Silky Unbounded Angular Physics (zero 0 <-> 2π jump, zero chord-cutting!)
    if (mode === 'overview') {
      const prevAngle = phys.currentAngle;
      phys.currentAngle = THREE.MathUtils.lerp(phys.currentAngle, phys.targetAngle, orbitDamp);
      phys.velocity = delta > 1e-4 ? (phys.currentAngle - prevAngle) / delta : 0;

      // Gentle magnetic station detent ONLY once scroll/drag settles to rest
      const idleMs = performance.now() - phys.lastInputTs;
      if (
        !phys.isDragging &&
        !reducedMotion &&
        idleMs > 520 &&
        performance.now() > programmaticUntilRef.current &&
        Math.abs(phys.velocity) < 0.12
      ) {
        const step = (Math.PI * 2) / Math.max(1, total);
        const nearestSnapped = Math.round(phys.targetAngle / step) * step;
        const diff = nearestSnapped - phys.targetAngle;
        if (Math.abs(diff) > 0.0005 && Math.abs(diff) < step * 0.48) {
          phys.targetAngle += diff * (1 - Math.exp(-delta * 3.2));
        }
      }
    } else {
      phys.currentAngle = THREE.MathUtils.lerp(phys.currentAngle, phys.targetAngle, camDamp);
      phys.velocity = 0;
    }

    // 2. Resolve nearest front station on circular ring
    let bestIdx = 0;
    let bestDist = Infinity;
    for (let i = 0; i < total; i++) {
      const ang = getOrbitStageAngle(i, total);
      const d = Math.abs(shortestAngleDelta(phys.currentAngle, ang));
      if (d < bestDist) {
        bestDist = d;
        bestIdx = i;
      }
    }

    if (
      mode === 'overview' &&
      performance.now() > programmaticUntilRef.current &&
      bestIdx !== lastFrontIdx.current
    ) {
      lastFrontIdx.current = bestIdx;
      onFrontIndexChange(bestIdx);
    }

    // Spotlight tracks hovered 3D stage immediately in overview for unmistakable tactile hover response!
    const hoveredIdx =
      mode === 'overview' && hoveredProductId
        ? products.findIndex((p) => p.id === hoveredProductId)
        : -1;
    const spotlightIdx = hoveredIdx >= 0 ? hoveredIdx : mode === 'overview' ? bestIdx : selectedIndex;
    const spotlightProduct = products[spotlightIdx] ?? products[0];
    const [lx, , lz] = getOrbitStageWorldPos(spotlightIdx, total);
    const spotCenterY = spotlightProduct.orbitPlinthHeight + spotlightProduct.orbitProductScale * 0.44;

    // 3. Smooth Zoom State (Overview & Focus/360)
    currentOverviewZoom.current = THREE.MathUtils.lerp(
      currentOverviewZoom.current,
      overviewZoom,
      camDamp
    );
    currentFocusZoom.current = THREE.MathUtils.lerp(
      currentFocusZoom.current,
      focusZoom,
      camDamp
    );

    const parallaxX = !reducedMotion && !isPortrait ? pointerBus.smoothX * 0.14 : 0;
    const parallaxY = !reducedMotion && !isPortrait ? pointerBus.smoothY * 0.06 : 0;
    const velocityFov = !reducedMotion ? Math.min(2.6, Math.abs(phys.velocity) * 0.95) : 0;

    // 4. Compute TRUE Polar Circular Overview Camera (never cuts chords while rotating!)
    const baseOverviewDist = (isPortrait ? 12.8 : 10.25) / currentOverviewZoom.current;
    const zoomFactorNorm = THREE.MathUtils.clamp((currentOverviewZoom.current - 0.72) / 0.76, 0, 1);
    const baseOverviewY = isPortrait
      ? THREE.MathUtils.lerp(4.9, 3.25, zoomFactorNorm)
      : THREE.MathUtils.lerp(3.95, 2.82, zoomFactorNorm);

    // Gently shift gaze toward front sculpture as user zooms closer inside Overview,
    // aiming slightly low so the sculpture rides cleanly ABOVE the bottom editorial typography.
    const [fx, , fz] = getOrbitStageWorldPos(bestIdx, total);
    const frontProduct = products[bestIdx] ?? products[0];
    const frontLookPull = THREE.MathUtils.clamp((currentOverviewZoom.current - 1.0) * 0.96, 0, 0.58);
    const frontY = frontProduct.orbitPlinthHeight + frontProduct.orbitProductScale * 0.14;
    tmpTargetPos.set(fx, frontY, fz);
    smoothFrontTarget.current.lerp(tmpTargetPos, camDamp);

    overviewCamPos.set(
      Math.sin(phys.currentAngle) * baseOverviewDist + parallaxX,
      baseOverviewY + parallaxY,
      Math.cos(phys.currentAngle) * baseOverviewDist
    );
    overviewLookPos.set(
      THREE.MathUtils.lerp(0, smoothFrontTarget.current.x, frontLookPull),
      THREE.MathUtils.lerp(isPortrait ? -0.78 : 0.40, smoothFrontTarget.current.y, frontLookPull),
      THREE.MathUtils.lerp(0, smoothFrontTarget.current.z, frontLookPull)
    );

    // 5. Compute Sculpted Focus / 360° Camera with Authored Macro/Front/Profile Presets & Zoom!
    const focusedProd = products[selectedIndex] ?? products[0];
    const [sx, , sz] = getOrbitStageWorldPos(selectedIndex, total);
    const prodCenterY = focusedProd.orbitPlinthHeight + focusedProd.orbitProductScale * 0.44;
    const stageAng = getOrbitStageAngle(selectedIndex, total);
    radialDir.set(Math.sin(stageAng), 0, Math.cos(stageAng)).normalize();
    rightDir.crossVectors(worldUp, radialDir).normalize();

    const isWideStage =
      focusedProd.id === 'alpha-arc-atmos' || focusedProd.id === 'alpha-studio-duo';
    const framePreset = focusedProd.studioFraming.cameraFrames[activeFrameId] ??
      focusedProd.studioFraming.cameraFrames.hero;
    const frameZoomBonus = activeFrameId === 'macro' ? 1.44 : activeFrameId === 'profile' ? 1.12 : 1.0;
    const effectiveFocusDist =
      ((mode === 'inspect360'
        ? isWideStage
          ? 2.85
          : 2.18
        : isWideStage
          ? 3.48
          : 2.74) /
        (currentFocusZoom.current * frameZoomBonus));

    const frameElevBonus =
      activeFrameId === 'macro'
        ? 0.24 + framePreset.camHeightBias * 0.38
        : activeFrameId === 'profile'
          ? 0.18
          : 0.28;
    const frameTargetYBonus =
      activeFrameId === 'macro' ? framePreset.targetOffset[1] * 0.65 : 0;

    if (isPortrait) {
      focusCamPos
        .set(sx, prodCenterY + frameElevBonus + 0.08, sz)
        .addScaledVector(radialDir, effectiveFocusDist * 1.22);
      focusLookPos.set(
        sx,
        prodCenterY + frameTargetYBonus - (mode === 'focus' ? 0.46 : 0.02),
        sz
      );
    } else {
      // Scale lateral lookAt proportionally with camera distance (tan-θ invariant)
      // so Macro & Zoom-In keep the hero dials/form centered in the left 55% canvas!
      const distRatio = Math.min(1.0, effectiveFocusDist / (isWideStage ? 3.48 : 2.74));
      const lateralShift =
        mode === 'focus' ? effectiveFocusDist * (isWideStage ? 0.22 : 0.235) : 0.0;
      const frameAzShift =
        (activeFrameId === 'profile' ? -0.82 : activeFrameId === 'macro' ? -0.20 : 0.0) * distRatio;
      focusCamPos
        .set(sx, prodCenterY + frameElevBonus + parallaxY * 0.45, sz)
        .addScaledVector(radialDir, effectiveFocusDist)
        .addScaledVector(
          rightDir,
          (mode === 'focus' ? 0.34 * distRatio : 0.04) + frameAzShift + parallaxX * 0.45
        );
      focusLookPos
        .set(sx, prodCenterY + frameTargetYBonus - 0.02, sz)
        .addScaledVector(rightDir, lateralShift);
    }

    // 6. Blend Smoothly Between True Polar Arc (modeBlend=0) & Focus Framing (modeBlend=1)
    const targetModeBlend = mode === 'overview' ? 0 : 1;
    modeBlend.current = THREE.MathUtils.lerp(modeBlend.current, targetModeBlend, camDamp);

    if (mode === 'overview' && modeBlend.current < 0.008) {
      // Exact polar circular motion — zero radial drift or chord-cutting!
      currentCamPos.current.copy(overviewCamPos);
      currentLookAt.current.copy(overviewLookPos);
    } else if (mode !== 'overview' && modeBlend.current > 0.992) {
      currentCamPos.current.lerp(focusCamPos, camDamp);
      currentLookAt.current.lerp(focusLookPos, camDamp);
    } else {
      currentCamPos.current.lerpVectors(overviewCamPos, focusCamPos, modeBlend.current);
      currentLookAt.current.lerpVectors(overviewLookPos, focusLookPos, modeBlend.current);
    }

    const overviewFov =
      THREE.MathUtils.lerp(isPortrait ? 48 : 44, isPortrait ? 39 : 34, zoomFactorNorm) + velocityFov;
    const focusFov = isPortrait
      ? 42
      : mode === 'inspect360'
        ? activeFrameId === 'macro'
          ? 28
          : 32
        : activeFrameId === 'macro'
          ? 30
          : 35;
    const targetFov = THREE.MathUtils.lerp(overviewFov, focusFov, modeBlend.current);

    persp.fov = THREE.MathUtils.lerp(persp.fov, targetFov, camDamp);
    persp.position.copy(currentCamPos.current);
    persp.lookAt(currentLookAt.current);
    persp.updateProjectionMatrix();

    // 7. Dynamic Gallery Spotlight & Rim Tracking Active / Hovered Sculpture
    tmpTargetPos.set(lx, spotCenterY, lz);
    keyTargetObj.position.lerp(tmpTargetPos, camDamp);
    keyTargetObj.updateMatrixWorld();

    if (stageKeySpotRef.current) {
      tmpSpotPos.set(lx * 1.32, spotCenterY + 2.85, lz * 1.32);
      stageKeySpotRef.current.position.lerp(tmpSpotPos, camDamp);
      const targetSpotIntensity = mode !== 'overview' ? 11.2 : hoveredIdx >= 0 ? 10.2 : 7.0;
      stageKeySpotRef.current.intensity = THREE.MathUtils.lerp(
        stageKeySpotRef.current.intensity,
        targetSpotIntensity,
        camDamp
      );
    }

    rimColorObj.set('#E8D5B4');
    if (stageRimLightRef.current) {
      tmpRimPos.set(lx * 0.72, spotCenterY + 1.0, lz * 0.72);
      stageRimLightRef.current.position.lerp(tmpRimPos, camDamp);
      stageRimLightRef.current.color.lerp(rimColorObj, camDamp);
      stageRimLightRef.current.intensity = THREE.MathUtils.lerp(
        stageRimLightRef.current.intensity,
        mode !== 'overview' ? 5.2 : hoveredIdx >= 0 ? 4.4 : 2.8,
        camDamp
      );
    }

    if (ambientHemiRef.current) {
      ambientHemiRef.current.intensity = THREE.MathUtils.lerp(
        ambientHemiRef.current.intensity,
        mode === 'overview' ? 0.68 : 0.56,
        camDamp
      );
    }
  });

  return (
    <group name="orbit-lighting-rig">
      <primitive object={keyTargetObj} />

      <StudioEnvironmentRig preset="rotunda" intensity={quality.envIntensity * 1.12} />

      <hemisphereLight ref={ambientHemiRef} args={['#F3ECE0', '#1A1713', 0.68]} />

      {/* Primary Overhead Warm Gallery Softbox Key */}
      <directionalLight
        position={[5.5, 9.6, 6.5]}
        color="#FFF5E6"
        intensity={2.45}
        castShadow={quality.shadows}
        shadow-mapSize-width={quality.shadowMapSize}
        shadow-mapSize-height={quality.shadowMapSize}
        shadow-camera-near={1}
        shadow-camera-far={24}
        shadow-camera-left={-7.8}
        shadow-camera-right={7.8}
        shadow-camera-top={7.8}
        shadow-camera-bottom={-7.8}
        shadow-bias={-0.0003}
        shadow-normalBias={0.022}
      />

      {/* Balanced Neutral-Warm Gallery Fill (Zero Cold Blue Tint) */}
      <directionalLight position={[-6.2, 6.8, -5.8]} color="#EAE3D8" intensity={1.18} />

      {/* Active / Hovered Stage Sculpting Beam */}
      <spotLight
        ref={stageKeySpotRef}
        position={[0, 3.8, 7.2]}
        target={keyTargetObj}
        color="#FFF6E8"
        intensity={7.6}
        distance={14}
        angle={0.72}
        penumbra={0.9}
        decay={2}
      />

      {/* Warm Champagne Bronze Rim Light */}
      <pointLight
        ref={stageRimLightRef}
        position={[0, 1.8, 4.2]}
        color="#E8D5B4"
        intensity={3.0}
        distance={7.8}
        decay={2}
      />
    </group>
  );
}

function SpatialOrbitWorld({
  products,
  mountedCount,
  mode,
  physicsRef,
  programmaticUntilRef,
  frontIndex,
  selectedIndex,
  categoryProductIds,
  hoveredProductId,
  selectedFinishes,
  overviewZoom,
  focusZoom,
  activeFrameId,
  isAutoSpin,
  inspectYaw,
  inspectPitch,
  quality,
  onHoverStage,
  onSelectStage,
  onFrontIndexChange,
}: {
  products: CatalogProduct[];
  mountedCount: number;
  mode: OrbitViewMode;
  physicsRef: MutableRefObject<OrbitPhysicsState>;
  programmaticUntilRef: MutableRefObject<number>;
  frontIndex: number;
  selectedIndex: number;
  categoryProductIds: Set<string>;
  hoveredProductId: string | null;
  selectedFinishes: Record<string, FinishId>;
  overviewZoom: number;
  focusZoom: number;
  activeFrameId: StudioCameraFrameId;
  isAutoSpin: boolean;
  inspectYaw: number;
  inspectPitch: number;
  quality: QualitySettings;
  onHoverStage: (productId: string | null) => void;
  onSelectStage: (idx: number) => void;
  onFrontIndexChange: (idx: number) => void;
}) {
  const textures = useRoomTextures();

  const stageMats = useMemo(() => {
    // Unified Warm Volcanic Stone & Brushed Champagne Bronze Pedestal System
    const obsidian = new THREE.MeshStandardMaterial({
      color: '#221F1B',
      normalMap: textures.stoneNormal,
      roughnessMap: textures.stoneRoughness,
      normalScale: new THREE.Vector2(0.12, 0.12),
      roughness: 0.62,
      metalness: 0.04,
      envMapIntensity: 0.54,
    });
    const frost = new THREE.MeshStandardMaterial({
      color: '#34302A',
      normalMap: textures.stoneNormal,
      roughnessMap: textures.stoneRoughness,
      normalScale: new THREE.Vector2(0.10, 0.10),
      roughness: 0.56,
      metalness: 0.04,
      envMapIntensity: 0.64,
    });
    const indigo = new THREE.MeshStandardMaterial({
      color: '#1A1815',
      normalMap: textures.anodizedMicroNormal,
      roughnessMap: textures.anodizedRoughness,
      normalScale: new THREE.Vector2(0.06, 0.06),
      roughness: 0.50,
      metalness: 0.24,
      envMapIntensity: 0.56,
    });
    const titanium = new THREE.MeshPhysicalMaterial({
      color: '#7E6E58',
      normalMap: textures.brushedAlloyNormal,
      roughnessMap: textures.brushedAlloyRoughness,
      roughness: 0.30,
      metalness: 0.88,
      anisotropy: 0.55,
      envMapIntensity: 1.05,
    });
    const shadow = new THREE.MeshBasicMaterial({
      map: textures.contactShadowDisc,
      transparent: true,
      opacity: 0.78,
      depthWrite: false,
      polygonOffset: true,
      polygonOffsetFactor: -1,
    });
    return { obsidian, frost, indigo, titanium, shadow };
  }, [textures]);

  useEffect(() => {
    return () => {
      Object.values(stageMats).forEach((m) => m.dispose());
    };
  }, [stageMats]);

  const activeProd =
    (mode === 'overview' && hoveredProductId
      ? products.find((p) => p.id === hoveredProductId)
      : null) ??
    products[mode === 'overview' ? frontIndex : selectedIndex] ??
    products[0];

  return (
    <>
      <color attach="background" args={['#11100E']} />
      <fog attach="fog" args={['#11100E', 16.5, 34.0]} />

      <OrbitDiagnosticsProbe />

      <OrbitCameraAndLightingDirector
        products={products}
        mode={mode}
        physicsRef={physicsRef}
        programmaticUntilRef={programmaticUntilRef}
        selectedIndex={selectedIndex}
        hoveredProductId={hoveredProductId}
        overviewZoom={overviewZoom}
        focusZoom={focusZoom}
        activeFrameId={activeFrameId}
        quality={quality}
        onFrontIndexChange={onFrontIndexChange}
      />

      <CentralArchitecturalAnchor
        textures={textures}
        activeAccentHex={activeProd.orbitAccentHex}
        stageCount={products.length}
      />

      {quality.contactShadows && mountedCount >= products.length && (
        <ContactShadows
          position={[0, 0.005, 0]}
          opacity={0.44}
          scale={15.0}
          blur={2.2}
          far={2.8}
          resolution={256}
          frames={1}
          color="#040508"
        />
      )}

      {products.slice(0, mountedCount).map((prod, idx) => (
        <OrbitProductStageNode
          key={prod.id}
          product={prod}
          stageIndex={idx}
          totalStages={products.length}
          finish={selectedFinishes[prod.id] ?? prod.defaultFinish}
          textures={textures}
          isFrontInOverview={frontIndex === idx}
          showOverviewBadges={mode === 'overview'}
          isCategoryMatch={categoryProductIds.has(prod.id)}
          isSelected={mode !== 'overview' && selectedIndex === idx}
          isInspecting360={mode === 'inspect360' && selectedIndex === idx}
          isHovered={hoveredProductId === prod.id}
          isAutoSpin={mode !== 'overview' && selectedIndex === idx && isAutoSpin}
          inspectYaw={selectedIndex === idx ? inspectYaw : 0}
          inspectPitch={selectedIndex === idx ? inspectPitch : 0}
          onHoverStage={onHoverStage}
          onSelectStage={onSelectStage}
          stageMats={stageMats}
        />
      ))}
    </>
  );
}

export function SpatialOrbitCollections({
  initialCategory,
  selectedFinishes,
  onSelectFinish,
  onAddToBag,
  onNavigateProduct,
  onNavigateStudio,
  onNavigateDiscover,
}: SpatialOrbitCollectionsProps) {
  const [qualityTier] = useState(() => detectInitialQualityTier());
  const quality = QUALITY_PRESETS[qualityTier];

  const orbitProducts = useMemo(() => {
    if (typeof window !== 'undefined') {
      const proto = new URLSearchParams(window.location.search).get('orbitProto');
      if (proto === '3') {
        return [
          PRODUCT_MAP['alpha-monolith-01'],
          PRODUCT_MAP['alpha-arc-atmos'],
          PRODUCT_MAP['alpha-nomad-pro'],
        ].filter((p): p is CatalogProduct => Boolean(p));
      }
    }
    return CATALOG_PRODUCTS;
  }, []);

  const [mountedCount, setMountedCount] = useState(() => Math.min(4, orbitProducts.length));
  useEffect(() => {
    if (mountedCount >= orbitProducts.length) return;
    const raf = requestAnimationFrame(() => {
      setMountedCount((c) => Math.min(orbitProducts.length, c + 1));
    });
    return () => cancelAnimationFrame(raf);
  }, [mountedCount, orbitProducts.length]);

  const [categoryFilter, setCategoryFilter] = useState<OrbitCategoryFilter>(() =>
    resolveInitialCategory(initialCategory)
  );
  const [mode, setMode] = useState<OrbitViewMode>('overview');
  const [frontIndex, setFrontIndex] = useState<number>(0);
  const [selectedIndex, setSelectedIndex] = useState<number>(0);
  const [hoveredProductId, setHoveredProductId] = useState<string | null>(null);
  const [hoveredStationIdx, setHoveredStationIdx] = useState<number | null>(null);
  const [hoveredFinishId, setHoveredFinishId] = useState<FinishId | null>(null);

  const [overviewZoom, setOverviewZoom] = useState<number>(1.0);
  const [focusZoom, setFocusZoom] = useState<number>(1.0);
  const [activeFrameId, setActiveFrameId] = useState<StudioCameraFrameId>('hero');
  const [isAutoSpin, setIsAutoSpin] = useState<boolean>(false);

  const [inspectYaw, setInspectYaw] = useState(0);
  const [inspectPitch, setInspectPitch] = useState(0);
  const [contextLost, setContextLost] = useState(false);

  const [compareIds, setCompareIds] = useState<string[]>([]);
  const [isCompareOpen, setIsCompareOpen] = useState(false);

  const cleanupLossRef = useRef<(() => void) | null>(null);
  const viewportRef = useRef<HTMLDivElement>(null);
  const overviewTextRef = useRef<HTMLDivElement>(null);
  const focusAsideRef = useRef<HTMLDivElement>(null);
  const hoverBadgeRef = useRef<HTMLDivElement>(null);

  const physicsRef = useRef<OrbitPhysicsState>({
    currentAngle: 0,
    targetAngle: 0,
    velocity: 0,
    lastInputTs: 0,
    isDragging: false,
  });
  const savedOverviewAngleRef = useRef(0);
  const programmaticUntilRef = useRef(0);

  // Pause document-level Lenis scroll while inside the full-viewport 3D circular exhibition
  useEffect(() => {
    pauseSmoothScroll();
    return () => {
      cleanupLossRef.current?.();
      cleanupLossRef.current = null;
      resumeSmoothScroll();
    };
  }, []);

  // Glide along the shortest continuous unwrapped arc to any station angle
  const glideOrbitToAngle = useCallback((targetModAngle: number, immediate = false) => {
    const reduced = detectReducedMotion();
    const phys = physicsRef.current;
    const delta = shortestAngleDelta(phys.currentAngle, targetModAngle);
    const nextUnwrapped = phys.currentAngle + delta;
    programmaticUntilRef.current = performance.now() + (immediate || reduced ? 60 : 880);
    phys.targetAngle = nextUnwrapped;
    if (immediate || reduced) {
      phys.currentAngle = nextUnwrapped;
      phys.velocity = 0;
    }
  }, []);

  // Cursor-tracked floating architectural hover badge (zero React re-render per mousemove!)
  useEffect(() => {
    const onMove = (e: PointerEvent) => {
      const el = hoverBadgeRef.current;
      if (!el) return;
      const clampedX = Math.min(window.innerWidth - 260, Math.max(24, e.clientX + 20));
      const clampedY = Math.min(window.innerHeight - 140, Math.max(88, e.clientY - 22));
      el.style.transform = `translate3d(${clampedX}px, ${clampedY}px, 0)`;
    };
    window.addEventListener('pointermove', onMove, { passive: true });
    return () => window.removeEventListener('pointermove', onMove);
  }, []);

  const categoryProductIds = useMemo(() => {
    const found = CATEGORY_FILTERS.find((c) => c.id === categoryFilter) ?? CATEGORY_FILTERS[0];
    return new Set(found.productIds);
  }, [categoryFilter]);

  const handleSelectCategory = (catId: OrbitCategoryFilter) => {
    setCategoryFilter(catId);
    const found = CATEGORY_FILTERS.find((c) => c.id === catId);
    if (found && catId !== 'all') {
      const firstMatchIdx = orbitProducts.findIndex((p) => found.productIds.includes(p.id));
      if (firstMatchIdx >= 0) {
        const ang = getOrbitStageAngle(firstMatchIdx, orbitProducts.length);
        savedOverviewAngleRef.current = ang;
        setFrontIndex(firstMatchIdx);
        setSelectedIndex(firstMatchIdx);
        glideOrbitToAngle(ang);
      }
    }
    installationSound.triggerUiTick(660);
  };

  const dragRef = useRef({
    active: false,
    pointerId: -1,
    startX: 0,
    startY: 0,
    lastX: 0,
    lastY: 0,
    lastTs: 0,
    velX: 0,
    moved: false,
  });
  const pinchDistRef = useRef<number | null>(null);
  const activeTouchesRef = useRef<Map<number, { x: number; y: number }>>(new Map());

  useEffect(() => {
    if (!hoveredProductId) return;
    document.body.style.cursor = 'pointer';
    return () => {
      document.body.style.cursor = '';
    };
  }, [hoveredProductId]);

  const applyFocusFrame = useCallback(
    (frameId: StudioCameraFrameId, product: CatalogProduct) => {
      const preset = product.studioFraming.cameraFrames[frameId] ?? product.studioFraming.cameraFrames.hero;
      setActiveFrameId(frameId);
      setInspectYaw(preset.yawDelta);
      setInspectPitch(preset.pitchDelta);
      setIsAutoSpin(false);
      installationSound.triggerUiTick(680);
    },
    []
  );

  const handleSelectStage = useCallback(
    (idx: number) => {
      if (dragRef.current.moved) return;
      const clamped = ((idx % orbitProducts.length) + orbitProducts.length) % orbitProducts.length;
      const ang = getOrbitStageAngle(clamped, orbitProducts.length);
      if (mode === 'overview') {
        savedOverviewAngleRef.current = ang;
      }
      setFrontIndex(clamped);
      setSelectedIndex(clamped);
      glideOrbitToAngle(ang);
      setActiveFrameId('hero');
      setInspectYaw(0);
      setInspectPitch(0);
      setFocusZoom(1.0);
      setIsAutoSpin(false);
      setMode('focus');
      installationSound.triggerUiTick(720);
    },
    [mode, orbitProducts.length, glideOrbitToAngle]
  );

  const handleReturnToOrbit = useCallback(() => {
    glideOrbitToAngle(savedOverviewAngleRef.current);
    setActiveFrameId('hero');
    setInspectYaw(0);
    setInspectPitch(0);
    setFocusZoom(1.0);
    setIsAutoSpin(false);
    setMode('overview');
    installationSound.triggerUiTick(560);
  }, [glideOrbitToAngle]);

  const stepOrbitStation = useCallback(
    (dir: 1 | -1) => {
      const total = orbitProducts.length;
      const baseIdx = mode === 'overview' ? frontIndex : selectedIndex;
      const nextIdx = (baseIdx + dir + total) % total;
      const nextAng = getOrbitStageAngle(nextIdx, total);
      savedOverviewAngleRef.current = nextAng;
      setFrontIndex(nextIdx);
      setSelectedIndex(nextIdx);
      glideOrbitToAngle(nextAng);
      setActiveFrameId('hero');
      setInspectYaw(0);
      setInspectPitch(0);
      setFocusZoom(1.0);
      setIsAutoSpin(false);
      installationSound.triggerUiTick(640);
    },
    [frontIndex, mode, orbitProducts.length, glideOrbitToAngle, selectedIndex]
  );

  const adjustZoom = useCallback(
    (deltaZoom: number) => {
      if (mode === 'overview') {
        setOverviewZoom((z) =>
          Math.max(0.72, Math.min(1.48, Number((z + deltaZoom).toFixed(2))))
        );
      } else {
        setFocusZoom((z) =>
          Math.max(0.72, Math.min(2.05, Number((z + deltaZoom).toFixed(2))))
        );
      }
      installationSound.triggerUiTick(deltaZoom > 0 ? 740 : 600);
    },
    [mode]
  );

  // Keyboard shortcuts (←/→ cycle, Enter focus, Esc back, +/- zoom, Space auto-spin)
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (isCompareOpen) return;
      if (e.key === 'Escape' && mode !== 'overview') {
        if (mode === 'inspect360') {
          setMode('focus');
        } else {
          handleReturnToOrbit();
        }
      } else if (e.key === 'ArrowRight') {
        if (mode === 'inspect360') {
          setInspectYaw((y) => y + 0.24);
        } else {
          stepOrbitStation(1);
        }
      } else if (e.key === 'ArrowLeft') {
        if (mode === 'inspect360') {
          setInspectYaw((y) => y - 0.24);
        } else {
          stepOrbitStation(-1);
        }
      } else if (e.key === 'Enter' && mode === 'overview') {
        handleSelectStage(frontIndex);
      } else if (e.key === '+' || e.key === '=') {
        adjustZoom(0.16);
      } else if (e.key === '-' || e.key === '_') {
        adjustZoom(-0.16);
      } else if (e.key === ' ' && mode !== 'overview') {
        e.preventDefault();
        setIsAutoSpin((s) => !s);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [
    adjustZoom,
    frontIndex,
    handleReturnToOrbit,
    handleSelectStage,
    isCompareOpen,
    mode,
    stepOrbitStation,
  ]);

  const toggleCompare = (productId: string) => {
    setCompareIds((prev) => {
      if (prev.includes(productId)) return prev.filter((id) => id !== productId);
      if (prev.length >= 3) return [...prev.slice(1), productId];
      return [...prev, productId];
    });
  };

  const discoverProduct = useMemo(() => {
    if (hoveredProductId) {
      return orbitProducts.find((p) => p.id === hoveredProductId) ?? orbitProducts[frontIndex];
    }
    return orbitProducts[frontIndex] ?? orbitProducts[0];
  }, [frontIndex, hoveredProductId, orbitProducts]);

  const hovered3DProduct = useMemo(
    () => (hoveredProductId ? orbitProducts.find((p) => p.id === hoveredProductId) ?? null : null),
    [hoveredProductId, orbitProducts]
  );

  const focusedProduct = orbitProducts[selectedIndex] ?? orbitProducts[0];
  const discoverFinish = selectedFinishes[discoverProduct.id] ?? discoverProduct.defaultFinish;
  const discoverSwatch =
    FINISH_SWATCHES[discoverFinish] ?? FINISH_SWATCHES[discoverProduct.defaultFinish];

  const activeFinish = selectedFinishes[focusedProduct.id] ?? focusedProduct.defaultFinish;
  const displayedSwatch =
    FINISH_SWATCHES[hoveredFinishId ?? activeFinish] ??
    FINISH_SWATCHES[focusedProduct.defaultFinish];

  const compareProducts = compareIds
    .map((id) => CATALOG_PRODUCTS.find((p) => p.id === id))
    .filter((p): p is CatalogProduct => Boolean(p));

  // GSAP Editorial Typography Choreography whenever displayed instrument changes
  useEffect(() => {
    if (detectReducedMotion() || mode !== 'overview' || !overviewTextRef.current) return;
    ensureGsapPlugins();
    const targets = overviewTextRef.current.querySelectorAll('.orbit-typo-anim');
    gsap.fromTo(
      targets,
      { y: 12, opacity: 0 },
      {
        y: 0,
        opacity: 1,
        duration: 0.42,
        stagger: 0.045,
        ease: ALPHA_EASE_NAMES.editorial,
        overwrite: 'auto',
      }
    );
  }, [discoverProduct.id, mode]);

  useEffect(() => {
    if (detectReducedMotion() || mode !== 'focus' || !focusAsideRef.current) return;
    ensureGsapPlugins();
    const targets = focusAsideRef.current.querySelectorAll('.orbit-focus-anim');
    gsap.fromTo(
      targets,
      { y: 16, opacity: 0 },
      {
        y: 0,
        opacity: 1,
        duration: 0.52,
        stagger: 0.055,
        ease: ALPHA_EASE_NAMES.spatial,
        overwrite: 'auto',
      }
    );
  }, [focusedProduct.id, mode]);

  // Native non-passive wheel listener on 3D viewport (zero passive-preventDefault warnings!)
  useEffect(() => {
    const el = viewportRef.current;
    if (!el) return;

    const handleNativeWheel = (e: WheelEvent) => {
      if (isCompareOpen) return;
      e.preventDefault();

      if (mode === 'overview') {
        // Ctrl/Meta/Alt + Wheel smoothly zooms Overview in/out; regular wheel glides circular orbit!
        if (e.ctrlKey || e.metaKey || e.altKey) {
          const deltaZ = -e.deltaY * 0.0014;
          setOverviewZoom((z) =>
            Math.max(0.72, Math.min(1.48, Number((z + deltaZ).toFixed(3))))
          );
          return;
        }

        const primaryDelta =
          Math.abs(e.deltaX) > Math.abs(e.deltaY) ? e.deltaX : e.deltaY;
        const capped = Math.max(-180, Math.min(180, primaryDelta));
        const phys = physicsRef.current;
        phys.targetAngle += capped * 0.0026;
        phys.lastInputTs = performance.now();
        if (detectReducedMotion()) {
          phys.currentAngle = phys.targetAngle;
        }
      } else {
        // In Focus & 360° mode, scrolling the wheel smoothly zooms in/out on the sculpture!
        const deltaZ = -e.deltaY * 0.0015;
        setFocusZoom((z) =>
          Math.max(0.72, Math.min(2.05, Number((z + deltaZ).toFixed(3))))
        );
      }
    };

    el.addEventListener('wheel', handleNativeWheel, { passive: false });
    return () => el.removeEventListener('wheel', handleNativeWheel);
  }, [isCompareOpen, mode]);

  const activeZoomReadout = mode === 'overview' ? overviewZoom : focusZoom;

  return (
    <main
      data-testid="spatial-orbit-collections"
      data-orbit-mode={mode}
      aria-label="ALPHA Collections"
      className="fixed inset-0 overflow-hidden bg-[#11100E] text-[#F3EFE7] select-none"
    >
      {/* =====================================================================
          INTERACTIVE 3D CIRCULAR ROTUNDA VIEWPORT (SMOOTH WHEEL + THROW + PINCH ZOOM)
          ===================================================================== */}
      <div
        ref={viewportRef}
        data-testid="orbit-3d-viewport"
        data-cursor={mode === 'overview' ? 'ORBIT' : '360°'}
        className="absolute inset-0 z-0 cursor-grab active:cursor-grabbing"
        style={{ touchAction: 'none' }}
        onPointerDown={(e) => {
          if ((e.target as HTMLElement | null)?.closest('button')) return;
          activeTouchesRef.current.set(e.pointerId, { x: e.clientX, y: e.clientY });

          if (activeTouchesRef.current.size === 2) {
            const pts = Array.from(activeTouchesRef.current.values());
            pinchDistRef.current = Math.hypot(pts[1].x - pts[0].x, pts[1].y - pts[0].y);
            dragRef.current.active = false;
            return;
          }

          dragRef.current = {
            active: true,
            pointerId: e.pointerId,
            startX: e.clientX,
            startY: e.clientY,
            lastX: e.clientX,
            lastY: e.clientY,
            lastTs: performance.now(),
            velX: 0,
            moved: false,
          };
          physicsRef.current.isDragging = true;
          physicsRef.current.lastInputTs = performance.now();
        }}
        onPointerMove={(e) => {
          if (activeTouchesRef.current.has(e.pointerId)) {
            activeTouchesRef.current.set(e.pointerId, { x: e.clientX, y: e.clientY });
          }

          // Smooth two-finger pinch zoom across Overview, Focus & 360°
          if (activeTouchesRef.current.size === 2 && pinchDistRef.current !== null) {
            const pts = Array.from(activeTouchesRef.current.values());
            const dist = Math.hypot(pts[1].x - pts[0].x, pts[1].y - pts[0].y);
            const diff = (dist - pinchDistRef.current) * 0.0045;
            pinchDistRef.current = dist;
            if (Math.abs(diff) > 0.001) {
              if (mode === 'overview') {
                setOverviewZoom((z) => Math.max(0.72, Math.min(1.48, z + diff)));
              } else {
                setFocusZoom((z) => Math.max(0.72, Math.min(2.05, z + diff)));
              }
            }
            return;
          }

          if (!dragRef.current.active || dragRef.current.pointerId !== e.pointerId) return;
          const now = performance.now();
          const dt = Math.max(8, now - dragRef.current.lastTs);
          const dx = e.clientX - dragRef.current.lastX;
          const dy = e.clientY - dragRef.current.lastY;
          dragRef.current.lastX = e.clientX;
          dragRef.current.lastY = e.clientY;
          dragRef.current.lastTs = now;
          dragRef.current.velX = THREE.MathUtils.lerp(dragRef.current.velX, dx / dt, 0.45);

          if (
            Math.hypot(e.clientX - dragRef.current.startX, e.clientY - dragRef.current.startY) > 5
          ) {
            dragRef.current.moved = true;
          }

          if (mode === 'overview') {
            physicsRef.current.targetAngle -= dx * 0.0052;
            physicsRef.current.lastInputTs = now;
            if (detectReducedMotion()) {
              physicsRef.current.currentAngle = physicsRef.current.targetAngle;
            }
          } else {
            setIsAutoSpin(false);
            setInspectYaw((y) => y + dx * 0.0105);
            setInspectPitch((p) => Math.max(-0.24, Math.min(0.32, p + dy * 0.0055)));
          }
        }}
        onPointerUp={(e) => {
          activeTouchesRef.current.delete(e.pointerId);
          if (activeTouchesRef.current.size < 2) {
            pinchDistRef.current = null;
          }
          if (dragRef.current.pointerId === e.pointerId) {
            dragRef.current.active = false;
            physicsRef.current.isDragging = false;
            // Apply silky inertial momentum throw on quick swipe/drag release!
            if (mode === 'overview' && dragRef.current.moved && !detectReducedMotion()) {
              const throwAngle = Math.max(-1.4, Math.min(1.4, -dragRef.current.velX * 0.34));
              physicsRef.current.targetAngle += throwAngle;
              physicsRef.current.lastInputTs = performance.now();
            }
            window.setTimeout(() => {
              dragRef.current.moved = false;
            }, 40);
          }
        }}
        onPointerCancel={(e) => {
          activeTouchesRef.current.delete(e.pointerId);
          pinchDistRef.current = null;
          dragRef.current.active = false;
          dragRef.current.moved = false;
          physicsRef.current.isDragging = false;
        }}
      >
        {contextLost ? (
          <div className="flex h-full w-full items-center justify-center bg-[#08090C] p-12 text-center">
            <img
              src={discoverProduct.studioPortraits.primary}
              alt={discoverProduct.name}
              className="max-h-[60vh] max-w-full object-contain"
            />
          </div>
        ) : (
          <Canvas
            dpr={quality.dpr}
            shadows={quality.shadows ? 'percentage' : false}
            camera={{ position: [0, 3.25, 10.25], fov: 40, near: 0.05, far: 54 }}
            gl={{
              antialias: quality.antialias,
              powerPreference: 'high-performance',
              toneMapping: THREE.AgXToneMapping,
              toneMappingExposure: 1.04,
            }}
            onCreated={({ gl }) => {
              const onLost = (e: Event) => {
                e.preventDefault();
                setContextLost(true);
              };
              gl.domElement.addEventListener('webglcontextlost', onLost, false);
              cleanupLossRef.current = () => {
                gl.domElement.removeEventListener('webglcontextlost', onLost, false);
              };
            }}
          >
            <Suspense fallback={null}>
              <SpatialOrbitWorld
                products={orbitProducts}
                mountedCount={mountedCount}
                mode={mode}
                physicsRef={physicsRef}
                programmaticUntilRef={programmaticUntilRef}
                frontIndex={frontIndex}
                selectedIndex={selectedIndex}
                categoryProductIds={categoryProductIds}
                hoveredProductId={hoveredProductId}
                selectedFinishes={selectedFinishes}
                overviewZoom={overviewZoom}
                focusZoom={focusZoom}
                activeFrameId={activeFrameId}
                isAutoSpin={isAutoSpin}
                inspectYaw={inspectYaw}
                inspectPitch={inspectPitch}
                quality={quality}
                onHoverStage={setHoveredProductId}
                onSelectStage={handleSelectStage}
                onFrontIndexChange={setFrontIndex}
              />
            </Suspense>
          </Canvas>
        )}
      </div>

      {/* =====================================================================
          BORDERLESS FLOATING 3D HOVER LABEL (NAME + PRICE ONLY — ZERO BOXES OR QUEUE NUMBERS)
          ===================================================================== */}
      <div
        ref={hoverBadgeRef}
        data-testid="orbit-hover-card"
        aria-hidden="true"
        className={`pointer-events-none fixed top-0 left-0 z-30 hidden rounded-xl bg-[#181613]/88 px-4 py-3 shadow-[0_18px_40px_rgba(0,0,0,0.48)] backdrop-blur-xl transition-opacity duration-150 md:block ${
          mode === 'overview' && hovered3DProduct && hoveredStationIdx === null
            ? 'opacity-100'
            : 'opacity-0'
        }`}
      >
        {hovered3DProduct && (
          <div className="flex items-center gap-3.5">
            <img
              src={hovered3DProduct.studioPortraits.primary}
              alt=""
              className="h-11 w-14 shrink-0 rounded-lg object-cover"
            />
            <div className="min-w-0">
              <p className="font-editorial text-[22px] leading-none text-[#F3EFE7]">
                {hovered3DProduct.name}
              </p>
              <p className="mt-1 font-sans-brand text-[14px] tabular-nums text-[#B8B1A6]">
                {formatUsd(hovered3DProduct.price)}
              </p>
            </div>
          </div>
        )}
      </div>

      {/* =====================================================================
          LAYER 1: FRAMELESS OVERVIEW GALLERY (ZERO BOXES, ZERO QUEUE NUMBERS, BIG BUYER INFO)
          ===================================================================== */}
      {mode === 'overview' && discoverProduct && (
        <>
          {/* Top Quiet Strip: Borderless Category Links on Left, Frameless Zoom & Catalogue on Right */}
          <div className="pointer-events-none fixed inset-x-5 top-18 z-20 flex flex-wrap items-center justify-between gap-4 md:inset-x-12 md:top-20">
            {orbitProducts.length > 3 ? (
              <div
                role="group"
                aria-label="Filter collection"
                className="pointer-events-auto flex items-center gap-6"
              >
                {CATEGORY_FILTERS.map((cat) => {
                  const active = categoryFilter === cat.id;
                  return (
                    <button
                      key={cat.id}
                      type="button"
                      onClick={() => handleSelectCategory(cat.id)}
                      className={`relative py-1.5 font-sans-brand text-[15px] font-medium transition-colors duration-150 ${
                        active ? 'text-[#F3EFE7]' : 'text-[#8A8378] hover:text-[#F3EFE7]'
                      }`}
                    >
                      {cat.label}
                      {active && (
                        <span
                          aria-hidden="true"
                          className="absolute inset-x-0 bottom-0 h-[1.5px] bg-[#C9B28B]"
                        />
                      )}
                    </button>
                  );
                })}
              </div>
            ) : (
              <div />
            )}

            <div className="pointer-events-auto flex items-center gap-5">
              {/* Completely Frameless Zoom Controls */}
              <div aria-label="Overview camera zoom" className="flex items-center gap-1">
                <button
                  type="button"
                  data-testid="orbit-zoom-out-btn"
                  aria-label="Zoom out"
                  title="Zoom out (−)"
                  onClick={() => adjustZoom(-0.18)}
                  className="flex h-8 w-8 items-center justify-center rounded-full text-[#B8B1A6] transition-colors hover:bg-[#F3EFE7]/10 hover:text-[#F3EFE7] active:scale-95"
                >
                  <Minus className="h-4 w-4 stroke-[1.5]" />
                </button>
                <button
                  type="button"
                  data-testid="orbit-zoom-readout"
                  title="Reset zoom"
                  onClick={() => setOverviewZoom(1.0)}
                  className="min-w-[44px] text-center font-sans-brand text-[13.5px] tabular-nums text-[#B8B1A6] transition-colors hover:text-[#F3EFE7]"
                >
                  {activeZoomReadout.toFixed(2)}×
                </button>
                <button
                  type="button"
                  data-testid="orbit-zoom-in-btn"
                  aria-label="Zoom in"
                  title="Zoom in (+)"
                  onClick={() => adjustZoom(0.18)}
                  className="flex h-8 w-8 items-center justify-center rounded-full text-[#B8B1A6] transition-colors hover:bg-[#F3EFE7]/10 hover:text-[#F3EFE7] active:scale-95"
                >
                  <Plus className="h-4 w-4 stroke-[1.5]" />
                </button>
              </div>

              {onNavigateDiscover && (
                <button
                  type="button"
                  onClick={() => onNavigateDiscover()}
                  className="alpha-link-quiet hidden text-[14px] sm:inline-flex"
                >
                  <LayoutGrid className="h-4 w-4 stroke-[1.5]" />
                  <span>Catalogue</span>
                </button>
              )}

              {compareIds.length > 0 && (
                <button
                  type="button"
                  data-testid="open-compare-sheet-btn"
                  onClick={() => setIsCompareOpen(true)}
                  className="alpha-btn-monolith px-4 py-1.5 text-[13.5px]"
                >
                  <GitCompareArrows className="h-3.5 w-3.5 stroke-[1.5]" />
                  <span>Compare ({compareIds.length})</span>
                </button>
              )}
            </div>
          </div>

          {/* Bottom Open-Air Editorial Caption & Borderless Dot Navigation */}
          <div className="pointer-events-none fixed inset-x-0 bottom-0 z-20 bg-gradient-to-t from-[#11100E]/96 via-[#11100E]/60 to-transparent px-5 pt-16 pb-6 md:px-12 md:pt-20 md:pb-10">
            <div className="mx-auto flex max-w-[1620px] flex-col justify-between gap-6 lg:flex-row lg:items-end">
              {/* Left — Monumental Title, Big Readable Price & Copy, Single Primary Pill + Quiet Link */}
              <div ref={overviewTextRef} className="pointer-events-auto max-w-[660px]">
                <p className="orbit-typo-anim font-sans-brand text-[14px] font-medium text-[#C9B28B]">
                  {discoverProduct.categoryLabel}
                </p>

                <div className="orbit-typo-anim mt-1.5 flex flex-wrap items-baseline gap-x-5 gap-y-1">
                  <h1
                    data-testid="orbit-discover-name"
                    className="font-editorial text-[clamp(2.5rem,4.5vw,4.1rem)] leading-[0.94] tracking-[-0.025em] text-[#F3EFE7]"
                  >
                    {discoverProduct.name}
                  </h1>
                  <span className="font-sans-brand text-[22px] font-medium tabular-nums text-[#F3EFE7] md:text-[26px]">
                    {formatUsd(discoverProduct.price)}
                  </span>
                </div>

                <p className="orbit-typo-anim mt-2.5 hidden max-w-[46ch] text-[16.5px] leading-[1.55] text-[#B8B1A6] sm:block">
                  {discoverProduct.editorialHeadline}
                </p>

                <div className="orbit-typo-anim mt-5 flex flex-wrap items-center gap-6">
                  <Magnetic strength={6}>
                    <button
                      type="button"
                      data-testid="orbit-enter-stage-btn"
                      onClick={() => handleSelectStage(orbitProducts.indexOf(discoverProduct))}
                      className="alpha-btn-monolith group px-7 py-3 text-[15px]"
                    >
                      <span>Explore</span>
                      <ArrowRight className="h-4 w-4 stroke-[1.5] transition-transform duration-200 group-hover:translate-x-0.5" />
                    </button>
                  </Magnetic>

                  <button
                    type="button"
                    onClick={() => onNavigateProduct(discoverProduct.id)}
                    className="alpha-link-quiet text-[15px] text-[#F3EFE7]/85 hover:text-[#FFFFFF]"
                  >
                    <span>View details</span>
                    <ArrowUpRight className="h-4 w-4 stroke-[1.5]" />
                  </button>

                  {/* Tactile Hardware Finish Swatches + Readable Finish Name */}
                  <div className="hidden items-center gap-2.5 md:flex">
                    {discoverProduct.availableFinishes.map((fid) => {
                      const sw = FINISH_SWATCHES[fid];
                      const active = fid === discoverFinish;
                      return (
                        <button
                          key={fid}
                          type="button"
                          title={sw.name}
                          aria-label={`Switch ${discoverProduct.name} to ${sw.name}`}
                          aria-pressed={active}
                          onClick={() => {
                            installationSound.triggerUiTick(680);
                            onSelectFinish(discoverProduct.id, fid);
                          }}
                          className={`h-5 w-5 rounded-full transition-transform duration-150 ${
                            active
                              ? 'scale-115 ring-2 ring-[#F3EFE7] ring-offset-2 ring-offset-[#11100E]'
                              : 'opacity-70 ring-1 ring-white/25 hover:scale-110 hover:opacity-100'
                          }`}
                          style={{ backgroundColor: sw.chassisHex }}
                        />
                      );
                    })}
                    <span className="ml-1.5 text-[14px] text-[#B8B1A6]">
                      {discoverSwatch.name}
                    </span>
                  </div>
                </div>
              </div>

              {/* Right — Frameless Architectural Indicator Dots (NO 01–08 Queue Boxes!) + Quiet Arrows */}
              <div className="pointer-events-auto relative flex items-center justify-between gap-5 lg:justify-end">
                {/* Soft Borderless Hover Preview Card (Zero Box Outline, Zero Queue Numbers) */}
                {hoveredStationIdx !== null && orbitProducts[hoveredStationIdx] && (
                  <div className="pointer-events-none absolute right-0 bottom-14 z-30 hidden w-[268px] overflow-hidden rounded-2xl bg-[#181613]/94 shadow-[0_24px_56px_rgba(0,0,0,0.6)] backdrop-blur-xl md:block">
                    <div className="aspect-[16/10] w-full overflow-hidden bg-[#11100E]">
                      <img
                        src={orbitProducts[hoveredStationIdx].studioPortraits.primary}
                        alt={orbitProducts[hoveredStationIdx].name}
                        className="h-full w-full object-cover"
                      />
                    </div>
                    <div className="flex items-baseline justify-between gap-3 px-4 py-3">
                      <p className="font-editorial truncate text-[22px] leading-tight text-[#F3EFE7]">
                        {orbitProducts[hoveredStationIdx].name}
                      </p>
                      <span className="shrink-0 font-sans-brand text-[14px] font-medium tabular-nums text-[#B8B1A6]">
                        {formatUsd(orbitProducts[hoveredStationIdx].price)}
                      </span>
                    </div>
                  </div>
                )}

                <div
                  className="flex items-center gap-2"
                  role="tablist"
                  aria-label="Collection instruments"
                  onMouseLeave={() => setHoveredStationIdx(null)}
                >
                  {orbitProducts.map((prod, idx) => {
                    const isFront = orbitProducts.indexOf(discoverProduct) === idx;
                    const inCat = categoryProductIds.has(prod.id);
                    return (
                      <button
                        key={prod.id}
                        type="button"
                        role="tab"
                        title={prod.name}
                        aria-selected={isFront}
                        aria-label={prod.name}
                        data-testid={`orbit-station-${prod.id}`}
                        onMouseEnter={() => {
                          setHoveredStationIdx(idx);
                          setHoveredProductId(prod.id);
                        }}
                        onMouseLeave={() => {
                          setHoveredProductId(null);
                        }}
                        onClick={() => {
                          const ang = getOrbitStageAngle(idx, orbitProducts.length);
                          savedOverviewAngleRef.current = ang;
                          setFrontIndex(idx);
                          setSelectedIndex(idx);
                          glideOrbitToAngle(ang);
                          installationSound.triggerUiTick(620);
                        }}
                        onDoubleClick={() => handleSelectStage(idx)}
                        className="group flex h-8 items-center justify-center px-1"
                      >
                        <span
                          aria-hidden="true"
                          className={`block rounded-full transition-all duration-200 ${
                            isFront
                              ? 'h-1.5 w-7 bg-[#F3EFE7]'
                              : inCat
                                ? 'h-1.5 w-2 bg-[#8A8378] group-hover:w-3.5 group-hover:bg-[#F3EFE7]'
                                : 'h-1.5 w-1.5 bg-[#8A8378]/35 group-hover:bg-[#B8B1A6]'
                          }`}
                        />
                      </button>
                    );
                  })}
                </div>

                <div className="flex items-center gap-1">
                  <button
                    type="button"
                    aria-label="Previous instrument"
                    data-testid="orbit-prev-btn"
                    onClick={() => stepOrbitStation(-1)}
                    className="inline-flex h-10 w-10 items-center justify-center rounded-full text-[#B8B1A6] transition-colors hover:bg-[#F3EFE7]/10 hover:text-[#F3EFE7] active:scale-95"
                  >
                    <ArrowLeft className="h-4 w-4 stroke-[1.5]" />
                  </button>
                  <button
                    type="button"
                    aria-label="Next instrument"
                    data-testid="orbit-next-btn"
                    onClick={() => stepOrbitStation(1)}
                    className="inline-flex h-10 w-10 items-center justify-center rounded-full text-[#B8B1A6] transition-colors hover:bg-[#F3EFE7]/10 hover:text-[#F3EFE7] active:scale-95"
                  >
                    <ArrowRight className="h-4 w-4 stroke-[1.5]" />
                  </button>
                </div>
              </div>
            </div>
          </div>
        </>
      )}

      {/* =====================================================================
          LAYER 2: FOCUSED STAGE & 360° STUDIO INSPECTION (ZERO BOXES, BIG READABLE DETAILS)
          ===================================================================== */}
      {mode !== 'overview' && (
        <>
          {/* Top Quiet Control Row — Zero Borders, Zero Queue Counters */}
          <div className="pointer-events-auto fixed top-18 right-5 left-5 z-30 flex flex-wrap items-center justify-between gap-4 md:top-20 md:right-12 md:left-12">
            <div className="flex items-center gap-5">
              <button
                type="button"
                data-testid="return-to-orbit-btn"
                onClick={handleReturnToOrbit}
                className="alpha-link-quiet text-[15px] text-[#F3EFE7]/85 hover:text-[#FFFFFF]"
              >
                <ArrowLeft className="h-4 w-4 stroke-[1.5]" />
                <span>Back to collection</span>
              </button>

              <div className="hidden items-center gap-1 sm:flex">
                <button
                  type="button"
                  aria-label="Previous instrument"
                  onClick={() => stepOrbitStation(-1)}
                  className="flex h-8 w-8 items-center justify-center rounded-full text-[#B8B1A6] transition-colors hover:bg-[#F3EFE7]/10 hover:text-[#F3EFE7]"
                >
                  <ArrowLeft className="h-4 w-4 stroke-[1.5]" />
                </button>
                <button
                  type="button"
                  aria-label="Next instrument"
                  onClick={() => stepOrbitStation(1)}
                  className="flex h-8 w-8 items-center justify-center rounded-full text-[#B8B1A6] transition-colors hover:bg-[#F3EFE7]/10 hover:text-[#F3EFE7]"
                >
                  <ArrowRight className="h-4 w-4 stroke-[1.5]" />
                </button>
              </div>
            </div>

            <div className="flex items-center gap-4">
              {/* Frameless Zoom Steppers */}
              <div aria-label="Stage camera zoom" className="flex items-center gap-1">
                <button
                  type="button"
                  data-testid="orbit-zoom-out-btn"
                  aria-label="Zoom out"
                  title="Zoom out (−)"
                  onClick={() => adjustZoom(-0.22)}
                  className="flex h-8 w-8 items-center justify-center rounded-full text-[#B8B1A6] transition-colors hover:bg-[#F3EFE7]/10 hover:text-[#F3EFE7] active:scale-95"
                >
                  <Minus className="h-4 w-4 stroke-[1.5]" />
                </button>
                <button
                  type="button"
                  data-testid="orbit-zoom-readout"
                  title="Reset zoom"
                  onClick={() => setFocusZoom(1.0)}
                  className="min-w-[44px] text-center font-sans-brand text-[13.5px] tabular-nums text-[#B8B1A6] transition-colors hover:text-[#F3EFE7]"
                >
                  {activeZoomReadout.toFixed(2)}×
                </button>
                <button
                  type="button"
                  data-testid="orbit-zoom-in-btn"
                  aria-label="Zoom in"
                  title="Zoom in (+)"
                  onClick={() => adjustZoom(0.22)}
                  className="flex h-8 w-8 items-center justify-center rounded-full text-[#B8B1A6] transition-colors hover:bg-[#F3EFE7]/10 hover:text-[#F3EFE7] active:scale-95"
                >
                  <Plus className="h-4 w-4 stroke-[1.5]" />
                </button>
              </div>

              {/* Frameless Rotate Toggle */}
              <button
                type="button"
                aria-label={isAutoSpin ? 'Pause rotation' : 'Rotate instrument'}
                aria-pressed={isAutoSpin}
                title="Toggle gentle rotation (Space)"
                onClick={() => setIsAutoSpin((s) => !s)}
                className={`hidden items-center gap-1.5 text-[14px] font-medium transition-colors sm:inline-flex ${
                  isAutoSpin ? 'text-[#C9B28B]' : 'text-[#B8B1A6] hover:text-[#F3EFE7]'
                }`}
              >
                {isAutoSpin ? (
                  <Pause className="h-4 w-4 stroke-[1.5]" />
                ) : (
                  <Play className="h-4 w-4 stroke-[1.5]" />
                )}
                <span>Rotate</span>
              </button>

              {compareIds.length > 0 && (
                <button
                  type="button"
                  data-testid="open-compare-sheet-btn"
                  onClick={() => setIsCompareOpen(true)}
                  className="alpha-btn-monolith px-4 py-1.5 text-[13.5px]"
                >
                  <GitCompareArrows className="h-3.5 w-3.5 stroke-[1.5]" />
                  <span>Compare ({compareIds.length})</span>
                </button>
              )}
            </div>
          </div>

          {mode === 'focus' ? (
            <>
              <div
                aria-hidden="true"
                className="alpha-editorial-field-right pointer-events-none fixed inset-y-0 right-0 z-10 hidden w-[48vw] md:block"
              />

              {/* Bottom-Left Borderless Camera View Switcher (No Boxes, No 01/02 Numbers) */}
              <div className="pointer-events-auto fixed bottom-8 left-5 z-20 hidden items-center gap-6 md:left-12 md:flex">
                {FRAME_PRESET_ORDER.map((fid) => {
                  const active = activeFrameId === fid;
                  return (
                    <button
                      key={fid}
                      type="button"
                      data-testid={`orbit-frame-${fid}`}
                      onClick={() => applyFocusFrame(fid, focusedProduct)}
                      className={`relative py-1.5 font-sans-brand text-[14.5px] font-medium transition-colors ${
                        active ? 'text-[#F3EFE7]' : 'text-[#8A8378] hover:text-[#F3EFE7]'
                      }`}
                    >
                      {FRAME_LABELS[fid]}
                      {active && (
                        <span
                          aria-hidden="true"
                          className="absolute inset-x-0 bottom-0 h-[1.5px] bg-[#C9B28B]"
                        />
                      )}
                    </button>
                  );
                })}

                <button
                  type="button"
                  data-testid="enter-360-inspect-btn"
                  onClick={() => {
                    setMode('inspect360');
                    installationSound.triggerUiTick(740);
                  }}
                  className="alpha-link-quiet ml-2 text-[14.5px] text-[#F3EFE7]/85 hover:text-[#FFFFFF]"
                >
                  <Rotate3d className="h-4 w-4 stroke-[1.5]" />
                  <span>360° view</span>
                </button>
              </div>

              {/* Right Open-Air Monograph Column — Large Readable Specs, Copy, Finish & Actions */}
              <aside
                data-testid={`orbit-stage-editorial-${focusedProduct.id}`}
                aria-label={focusedProduct.name}
                className="pointer-events-auto fixed inset-x-0 bottom-0 z-20 max-h-[56vh] overflow-y-auto bg-gradient-to-t from-[#11100E] via-[#11100E]/96 to-transparent px-6 pt-6 pb-6 md:inset-y-0 md:right-0 md:left-auto md:flex md:max-h-none md:w-[44%] md:max-w-[540px] md:flex-col md:justify-center md:bg-none md:pr-14 md:pl-6"
              >
                <div ref={focusAsideRef}>
                  <p className="orbit-focus-anim font-sans-brand text-[14px] font-medium text-[#C9B28B]">
                    {focusedProduct.categoryLabel}
                  </p>

                  <h2
                    data-testid="orbit-focused-product-name"
                    className="orbit-focus-anim font-editorial mt-2 text-[clamp(2.5rem,4vw,3.85rem)] leading-[0.95] tracking-[-0.025em] text-[#F3EFE7]"
                  >
                    {focusedProduct.name}
                  </h2>

                  <p className="orbit-focus-anim mt-4 max-w-[40ch] text-[17px] leading-[1.6] text-[#D4CFC6]">
                    {focusedProduct.positioningStatement}
                  </p>

                  {/* 3 Big Readable Key Specifications (Zero Grid Boxes, Zero Tiny Mono!) */}
                  <div className="orbit-focus-anim mt-7 hidden grid-cols-3 gap-6 sm:grid">
                    {focusedProduct.keyBenefits.map((b) => (
                      <div key={b.title}>
                        <p className="font-sans-brand text-[17px] font-medium tracking-[-0.01em] text-[#F3EFE7] lg:text-[19px]">
                          {b.metric}
                        </p>
                        <p className="mt-1 text-[13.5px] leading-[1.4] text-[#9A9388]">
                          {b.title}
                        </p>
                      </div>
                    ))}
                  </div>

                  {/* Finish Swatches with Large Readable Material Name & Note */}
                  <div className="orbit-focus-anim mt-7">
                    <div className="flex items-start gap-4">
                      <div
                        className="mt-0.5 flex shrink-0 items-center gap-3"
                        onMouseLeave={() => setHoveredFinishId(null)}
                      >
                        {focusedProduct.availableFinishes.map((finId) => {
                          const sw = FINISH_SWATCHES[finId];
                          const selected = finId === activeFinish;
                          return (
                            <button
                              key={finId}
                              type="button"
                              data-testid={`orbit-finish-${finId}`}
                              onMouseEnter={() => setHoveredFinishId(finId)}
                              onClick={() => {
                                installationSound.triggerUiTick(680);
                                onSelectFinish(focusedProduct.id, finId);
                              }}
                              aria-label={sw.name}
                              aria-pressed={selected}
                              className={`h-6 w-6 rounded-full transition-transform duration-150 ${
                                selected
                                  ? 'scale-110 ring-2 ring-[#F3EFE7] ring-offset-2 ring-offset-[#11100E]'
                                  : 'opacity-72 ring-1 ring-white/25 hover:scale-105 hover:opacity-100'
                              }`}
                              style={{ backgroundColor: sw.chassisHex }}
                            />
                          );
                        })}
                      </div>
                      <div className="min-w-0">
                        <span className="block text-[15px] font-medium text-[#F3EFE7]">
                          {displayedSwatch.name}
                        </span>
                        <span className="mt-0.5 hidden text-[13.5px] leading-[1.45] text-[#9A9388] sm:block">
                          {displayedSwatch.materialNote}
                        </span>
                      </div>
                    </div>
                  </div>

                  {/* Price & Clean Action Hierarchy (1 Primary Pill + Quiet Borderless Links) */}
                  <div className="orbit-focus-anim mt-8 flex flex-wrap items-center gap-6">
                    <span
                      data-testid="orbit-focused-product-price"
                      className="font-sans-brand text-[30px] font-medium tracking-[-0.025em] tabular-nums text-[#F3EFE7] md:text-[34px]"
                    >
                      {formatUsd(focusedProduct.price)}
                    </span>

                    <Magnetic strength={6}>
                      <button
                        type="button"
                        data-testid="orbit-reserve-btn"
                        onClick={() => {
                          installationSound.triggerUiTick(760);
                          onAddToBag(focusedProduct.id, activeFinish);
                        }}
                        className="alpha-btn-monolith px-7 py-3 text-[15px]"
                      >
                        Add to bag
                      </button>
                    </Magnetic>
                  </div>

                  <div className="orbit-focus-anim mt-5 flex flex-wrap items-center gap-6 text-[14.5px]">
                    <button
                      type="button"
                      data-testid="orbit-product-details-btn"
                      onClick={() => onNavigateProduct(focusedProduct.id)}
                      className="alpha-link-quiet text-[#F3EFE7]/85 hover:text-[#FFFFFF]"
                    >
                      <span>Full details</span>
                      <ArrowUpRight className="h-4 w-4 stroke-[1.5]" />
                    </button>

                    {onNavigateStudio && (
                      <button
                        type="button"
                        onClick={() => onNavigateStudio(focusedProduct.id, activeFinish)}
                        className="alpha-link-quiet"
                      >
                        <SlidersHorizontal className="h-4 w-4 stroke-[1.5]" />
                        <span>Configure in Studio</span>
                      </button>
                    )}

                    <button
                      type="button"
                      onClick={() => toggleCompare(focusedProduct.id)}
                      className={`alpha-link-quiet ${
                        compareIds.includes(focusedProduct.id) ? 'text-[#C9B28B]' : ''
                      }`}
                    >
                      {compareIds.includes(focusedProduct.id) ? (
                        <Check className="h-4 w-4 stroke-[1.5]" />
                      ) : (
                        <GitCompareArrows className="h-4 w-4 stroke-[1.5]" />
                      )}
                      <span>
                        {compareIds.includes(focusedProduct.id) ? 'Comparing' : 'Compare'}
                      </span>
                    </button>
                  </div>
                </div>
              </aside>
            </>
          ) : (
            /* Full-Frame 360° Studio View — Completely Borderless, Zero Telemetry Clutter */
            <div
              data-testid="orbit-360-hud"
              className="pointer-events-none fixed inset-x-0 bottom-0 z-20 bg-gradient-to-t from-[#11100E]/95 via-[#11100E]/60 to-transparent px-5 pt-16 pb-7 md:px-12 md:pb-9"
            >
              <div className="mx-auto flex max-w-[1580px] flex-wrap items-end justify-between gap-6">
                <div className="pointer-events-auto">
                  <h2 className="font-editorial text-[clamp(2.2rem,3.4vw,3.2rem)] leading-[0.96] tracking-[-0.02em] text-[#F3EFE7]">
                    {focusedProduct.name}
                  </h2>
                  <p className="mt-1.5 font-sans-brand text-[14px] text-[#B8B1A6]">
                    Drag to rotate · Scroll to zoom
                  </p>
                </div>

                <div className="pointer-events-auto flex flex-wrap items-center gap-6">
                  {/* Borderless Camera View Links */}
                  <div className="hidden items-center gap-5 sm:flex">
                    {FRAME_PRESET_ORDER.map((fid) => {
                      const active = activeFrameId === fid;
                      return (
                        <button
                          key={fid}
                          type="button"
                          onClick={() => applyFocusFrame(fid, focusedProduct)}
                          className={`relative py-1 font-sans-brand text-[14.5px] font-medium transition-colors ${
                            active ? 'text-[#F3EFE7]' : 'text-[#8A8378] hover:text-[#F3EFE7]'
                          }`}
                        >
                          {FRAME_LABELS[fid]}
                          {active && (
                            <span
                              aria-hidden="true"
                              className="absolute inset-x-0 bottom-0 h-[1.5px] bg-[#C9B28B]"
                            />
                          )}
                        </button>
                      );
                    })}
                  </div>

                  {/* Finish Swatches */}
                  <div className="flex items-center gap-2.5">
                    {focusedProduct.availableFinishes.map((finId) => {
                      const sw = FINISH_SWATCHES[finId];
                      const selected = finId === activeFinish;
                      return (
                        <button
                          key={finId}
                          type="button"
                          onClick={() => onSelectFinish(focusedProduct.id, finId)}
                          aria-label={sw.name}
                          className={`h-5 w-5 rounded-full transition-transform duration-150 ${
                            selected
                              ? 'scale-115 ring-2 ring-[#F3EFE7] ring-offset-2 ring-offset-[#11100E]'
                              : 'opacity-72 ring-1 ring-white/25 hover:scale-110 hover:opacity-100'
                          }`}
                          style={{ backgroundColor: sw.chassisHex }}
                        />
                      );
                    })}
                  </div>

                  <button
                    type="button"
                    onClick={() => {
                      setActiveFrameId('hero');
                      setInspectYaw(0);
                      setInspectPitch(0);
                      setFocusZoom(1.0);
                      setIsAutoSpin(false);
                    }}
                    className="alpha-link-quiet text-[14.5px]"
                  >
                    <RotateCcw className="h-4 w-4 stroke-[1.5]" />
                    <span>Reset</span>
                  </button>

                  <button
                    type="button"
                    data-testid="exit-360-inspect-btn"
                    onClick={() => setMode('focus')}
                    className="alpha-btn-monolith px-6 py-2.5 text-[14.5px]"
                  >
                    Done
                  </button>
                </div>
              </div>
            </div>
          )}
        </>
      )}

      <ComparisonSheet
        products={compareProducts}
        isOpen={isCompareOpen}
        onClose={() => setIsCompareOpen(false)}
        onRemoveProduct={(id) => setCompareIds((prev) => prev.filter((x) => x !== id))}
        onClearAll={() => setCompareIds([])}
        onNavigateProduct={onNavigateProduct}
        onAddToBag={onAddToBag}
      />
    </main>
  );
}
