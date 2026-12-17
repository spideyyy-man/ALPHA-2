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

    rimColorObj.set(spotlightProduct.orbitRimHex || '#E6E2DA');
    if (stageRimLightRef.current) {
      tmpRimPos.set(lx * 0.72, spotCenterY + 1.0, lz * 0.72);
      stageRimLightRef.current.position.lerp(tmpRimPos, camDamp);
      stageRimLightRef.current.color.lerp(rimColorObj, camDamp);
      stageRimLightRef.current.intensity = THREE.MathUtils.lerp(
        stageRimLightRef.current.intensity,
        mode !== 'overview' ? 4.8 : hoveredIdx >= 0 ? 4.2 : 2.6,
        camDamp
      );
    }

    if (ambientHemiRef.current) {
      ambientHemiRef.current.intensity = THREE.MathUtils.lerp(
        ambientHemiRef.current.intensity,
        mode === 'overview' ? 0.64 : 0.50,
        camDamp
      );
    }
  });

  return (
    <group name="orbit-lighting-rig">
      <primitive object={keyTargetObj} />

      <StudioEnvironmentRig preset="rotunda" intensity={quality.envIntensity * 1.08} />

      <hemisphereLight ref={ambientHemiRef} args={['#EFECE6', '#151821', 0.64]} />

      {/* Primary Overhead Rotunda Daylight Key */}
      <directionalLight
        position={[5.5, 9.6, 6.5]}
        color="#FAF7F1"
        intensity={2.25}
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

      {/* Opposite Architectural Gallery Fill */}
      <directionalLight position={[-6.2, 6.8, -5.8]} color="#DCE5F4" intensity={1.12} />

      {/* Active / Hovered Stage Sculpting Beam */}
      <spotLight
        ref={stageKeySpotRef}
        position={[0, 3.8, 7.2]}
        target={keyTargetObj}
        color="#FCF8F0"
        intensity={7.0}
        distance={14}
        angle={0.72}
        penumbra={0.88}
        decay={2}
      />

      {/* Product-Specific Controlled Champagne/Silver Edge Rim */}
      <pointLight
        ref={stageRimLightRef}
        position={[0, 1.8, 4.2]}
        color="#E6E2DA"
        intensity={2.8}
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
    const obsidian = new THREE.MeshStandardMaterial({
      color: '#F2F3F5',
      map: textures.pietraMarbleColor,
      normalMap: textures.stoneNormal,
      roughnessMap: textures.stoneRoughness,
      normalScale: new THREE.Vector2(0.14, 0.14),
      roughness: 0.50,
      metalness: 0.06,
      envMapIntensity: 0.68,
    });
    const frost = new THREE.MeshStandardMaterial({
      color: '#EAE7E0',
      map: textures.travertineColor,
      normalMap: textures.stoneNormal,
      roughnessMap: textures.stoneRoughness,
      normalScale: new THREE.Vector2(0.10, 0.10),
      roughness: 0.56,
      metalness: 0.0,
      envMapIntensity: 0.56,
    });
    const indigo = new THREE.MeshStandardMaterial({
      color: '#191D26',
      normalMap: textures.anodizedMicroNormal,
      roughnessMap: textures.anodizedRoughness,
      normalScale: new THREE.Vector2(0.06, 0.06),
      roughness: 0.44,
      metalness: 0.34,
      envMapIntensity: 0.68,
    });
    const titanium = new THREE.MeshPhysicalMaterial({
      color: '#D5DAE3',
      normalMap: textures.brushedAlloyNormal,
      roughnessMap: textures.brushedAlloyRoughness,
      roughness: 0.22,
      metalness: 0.94,
      anisotropy: 0.68,
      envMapIntensity: 1.24,
    });
    const shadow = new THREE.MeshBasicMaterial({
      map: textures.contactShadowDisc,
      transparent: true,
      opacity: 0.74,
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
      <color attach="background" args={['#08090C']} />
      <fog attach="fog" args={['#08090C', 17.5, 36.0]} />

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

  const yawDeg = Math.round(((inspectYaw * 180) / Math.PI) % 360);
  const pitchDeg = Math.round((inspectPitch * 180) / Math.PI);
  const activeZoomReadout = mode === 'overview' ? overviewZoom : focusZoom;
  const activeFrameMeta =
    focusedProduct.studioFraming.cameraFrames[activeFrameId] ??
    focusedProduct.studioFraming.cameraFrames.hero;

  return (
    <main
      data-testid="spatial-orbit-collections"
      data-orbit-mode={mode}
      aria-label="ALPHA Collections"
      className="fixed inset-0 overflow-hidden bg-[#08090C] text-[#F3F4F6] select-none"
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
          CURSOR-TRACKED FLOATING 3D STAGE HOVER CARD (OVERVIEW MODE)
          ===================================================================== */}
      <div
        ref={hoverBadgeRef}
        data-testid="orbit-hover-card"
        aria-hidden="true"
        className={`pointer-events-none fixed top-0 left-0 z-30 hidden rounded-[2px] border border-[#F3F4F6]/18 bg-[#08090C]/90 px-3.5 py-2.5 backdrop-blur-md transition-opacity duration-200 md:block ${
          mode === 'overview' && hovered3DProduct && hoveredStationIdx === null
            ? 'opacity-100'
            : 'opacity-0'
        }`}
      >
        {hovered3DProduct && (
          <div className="flex items-center gap-3">
            <div className="h-10 w-12 shrink-0 overflow-hidden border border-[#F3F4F6]/12 bg-[#0B0D12]">
              <img
                src={hovered3DProduct.studioPortraits.primary}
                alt=""
                className="h-full w-full object-cover"
              />
            </div>
            <div className="min-w-0">
              <p className="font-mono-tech text-[9.5px] uppercase tracking-[0.16em] text-[#C6AE87]">
                0{orbitProducts.indexOf(hovered3DProduct) + 1} · Click to Focus
              </p>
              <p className="font-editorial text-[19px] leading-none text-[#F3F4F6]">
                {hovered3DProduct.name}
              </p>
              <p className="mt-0.5 font-mono-tech text-[10.5px] tabular-nums text-[#F3F4F6]/62">
                {formatUsd(hovered3DProduct.price)} · {hovered3DProduct.categoryLabel}
              </p>
            </div>
          </div>
        )}
      </div>

      {/* =====================================================================
          LAYER 1: REDESIGNED OVERVIEW GALLERY CHROME (EDITORIAL SERIF + ZOOM + HOVER)
          ===================================================================== */}
      {mode === 'overview' && discoverProduct && (
        <>
          {/* Top Architectural Rail: Rotunda Exhibition Header + Family Filter + Overview Zoom */}
          <div className="pointer-events-none fixed inset-x-5 top-18 z-20 flex flex-wrap items-center justify-between gap-3 md:inset-x-12 md:top-20">
            <div className="flex items-center gap-3">
              <span className="font-mono-tech text-[11px] uppercase tracking-[0.2em] text-[#F3F4F6]/52 tabular-nums">
                0{orbitProducts.indexOf(discoverProduct) + 1} / 0{orbitProducts.length}
              </span>
              <span className="hidden h-3 w-px bg-[#F3F4F6]/16 sm:inline-block" aria-hidden="true" />
              <span className="hidden font-mono-tech text-[10.5px] uppercase tracking-[0.16em] text-[#F3F4F6]/44 sm:inline">
                Spatial Exhibition · Scroll or Drag
              </span>
            </div>

            <div className="pointer-events-auto flex items-center gap-2.5">
              {/* Category Family Filter */}
              {orbitProducts.length > 3 && (
                <div
                  role="group"
                  aria-label="Filter collection"
                  className="hidden items-center divide-x divide-[#F3F4F6]/10 rounded-[2px] border border-[#F3F4F6]/14 bg-[#08090C]/80 backdrop-blur-md lg:flex"
                >
                  {CATEGORY_FILTERS.map((cat) => {
                    const active = categoryFilter === cat.id;
                    return (
                      <button
                        key={cat.id}
                        type="button"
                        onClick={() => handleSelectCategory(cat.id)}
                        className={`px-3.5 py-1.5 font-mono-tech text-[10.5px] uppercase tracking-[0.14em] transition-colors ${
                          active
                            ? 'bg-[#F3F4F6] font-medium text-[#08090C]'
                            : 'text-[#F3F4F6]/56 hover:bg-[#F3F4F6]/6 hover:text-[#F3F4F6]'
                        }`}
                      >
                        {cat.label}
                      </button>
                    );
                  })}
                </div>
              )}

              {/* Smooth Overview Zoom-In / Zoom-Out Control */}
              <div
                aria-label="Overview camera zoom"
                className="flex items-center divide-x divide-[#F3F4F6]/10 rounded-[2px] border border-[#F3F4F6]/14 bg-[#08090C]/82 backdrop-blur-md"
              >
                <button
                  type="button"
                  data-testid="orbit-zoom-out-btn"
                  aria-label="Zoom out"
                  title="Zoom out (−)"
                  onClick={() => adjustZoom(-0.18)}
                  className="flex h-8 w-8 items-center justify-center text-[#F3F4F6]/70 transition-colors hover:bg-[#F3F4F6]/10 hover:text-[#F3F4F6]"
                >
                  <Minus className="h-3.5 w-3.5" />
                </button>
                <button
                  type="button"
                  data-testid="orbit-zoom-readout"
                  title="Reset zoom"
                  onClick={() => setOverviewZoom(1.0)}
                  className="px-2.5 font-mono-tech text-[10.5px] tabular-nums text-[#F3F4F6]/78 transition-colors hover:text-[#F3F4F6]"
                >
                  {activeZoomReadout.toFixed(2)}×
                </button>
                <button
                  type="button"
                  data-testid="orbit-zoom-in-btn"
                  aria-label="Zoom in"
                  title="Zoom in (+)"
                  onClick={() => adjustZoom(0.18)}
                  className="flex h-8 w-8 items-center justify-center text-[#F3F4F6]/70 transition-colors hover:bg-[#F3F4F6]/10 hover:text-[#F3F4F6]"
                >
                  <Plus className="h-3.5 w-3.5" />
                </button>
              </div>

              {/* Switch to Full Editorial Catalogue Grid (/discover) */}
              {onNavigateDiscover && (
                <button
                  type="button"
                  onClick={() => onNavigateDiscover()}
                  title="Open Editorial Catalogue Grid"
                  className="hidden h-8 items-center gap-1.5 rounded-[2px] border border-[#F3F4F6]/14 bg-[#08090C]/82 px-3 font-mono-tech text-[10.5px] uppercase tracking-[0.14em] text-[#F3F4F6]/68 backdrop-blur-md transition-colors hover:border-[#F3F4F6]/40 hover:text-[#F3F4F6] sm:inline-flex"
                >
                  <LayoutGrid className="h-3 w-3" />
                  <span>Index</span>
                </button>
              )}

              {compareIds.length > 0 && (
                <button
                  type="button"
                  data-testid="open-compare-sheet-btn"
                  onClick={() => setIsCompareOpen(true)}
                  className="alpha-btn-monolith h-8 px-3 font-mono-tech text-[10.5px] uppercase tracking-[0.14em]"
                >
                  <GitCompareArrows className="h-3.5 w-3.5" />
                  <span>{compareIds.length}</span>
                </button>
              )}
            </div>
          </div>

          {/* Bottom Editorial Monograph Caption & Interactive Hover Station Dock */}
          <div className="pointer-events-none fixed inset-x-0 bottom-0 z-20 bg-gradient-to-t from-[#08090C]/95 via-[#08090C]/58 to-transparent px-5 pt-12 pb-5 md:px-12 md:pt-16 md:pb-8">
            <div className="mx-auto flex max-w-[1620px] flex-col justify-between gap-5 lg:flex-row lg:items-end">
              {/* Left — Monumental Instrument Serif Object Title, Tagline, Live Finish Swatches & Actions */}
              <div ref={overviewTextRef} className="pointer-events-auto max-w-[640px]">
                <div className="orbit-typo-anim flex flex-wrap items-center gap-2.5">
                  <span className="font-mono-tech text-[10.5px] uppercase tracking-[0.18em] text-[#C6AE87]">
                    {discoverProduct.categoryLabel}
                  </span>
                  <span className="text-[#F3F4F6]/25">·</span>
                  <span className="font-mono-tech text-[10.5px] uppercase tracking-[0.14em] text-[#F3F4F6]/52">
                    {discoverSwatch.name}
                  </span>
                </div>

                <div className="orbit-typo-anim mt-1.5 flex flex-wrap items-baseline gap-x-4 gap-y-1">
                  <h1
                    data-testid="orbit-discover-name"
                    className="font-editorial text-[clamp(2.25rem,3.9vw,3.6rem)] leading-[0.94] tracking-[-0.025em] text-[#F3F4F6]"
                  >
                    {discoverProduct.name}
                  </h1>
                  <span className="font-mono-tech text-[17px] font-medium tabular-nums text-[#F3F4F6]/72 md:text-[21px]">
                    {formatUsd(discoverProduct.price)}
                  </span>
                </div>

                <p className="orbit-typo-anim mt-2 hidden max-w-[48ch] text-[14px] leading-[1.55] text-[#F3F4F6]/62 sm:block">
                  {discoverProduct.editorialHeadline}
                </p>

                <div className="orbit-typo-anim mt-4 flex flex-wrap items-center gap-2.5">
                  <Magnetic strength={7}>
                    <button
                      type="button"
                      data-testid="orbit-enter-stage-btn"
                      onClick={() => handleSelectStage(orbitProducts.indexOf(discoverProduct))}
                      className="alpha-btn-monolith group px-5 py-2.5 text-[13px]"
                    >
                      <span className="alpha-btn-roll">
                        <span>Inspect Stage</span>
                        <span aria-hidden="true">Inspect Stage</span>
                      </span>
                      <ArrowRight className="h-3.5 w-3.5 transition-transform duration-300 group-hover:translate-x-0.5" />
                    </button>
                  </Magnetic>

                  <button
                    type="button"
                    onClick={() => onNavigateProduct(discoverProduct.id)}
                    className="alpha-btn-hairline px-4 py-2.5 text-[13px]"
                  >
                    <span>Monograph</span>
                    <ArrowUpRight className="h-3.5 w-3.5" />
                  </button>

                  {onNavigateStudio && (
                    <button
                      type="button"
                      onClick={() => onNavigateStudio(discoverProduct.id, discoverFinish)}
                      className="alpha-btn-hairline hidden px-3.5 py-2.5 text-[12.5px] sm:inline-flex"
                    >
                      <SlidersHorizontal className="h-3.5 w-3.5" />
                      <span>Studio</span>
                    </button>
                  )}

                  <button
                    type="button"
                    aria-label="Compare"
                    title="Add to Compare"
                    onClick={() => toggleCompare(discoverProduct.id)}
                    className={`hidden h-10 w-10 items-center justify-center rounded-[2px] border transition-colors sm:inline-flex ${
                      compareIds.includes(discoverProduct.id)
                        ? 'border-[#C6AE87] bg-[#C6AE87]/12 text-[#C6AE87]'
                        : 'border-[#F3F4F6]/16 text-[#F3F4F6]/56 hover:border-[#F3F4F6]/45 hover:text-[#F3F4F6]'
                    }`}
                  >
                    {compareIds.includes(discoverProduct.id) ? (
                      <Check className="h-3.5 w-3.5" />
                    ) : (
                      <GitCompareArrows className="h-3.5 w-3.5" />
                    )}
                  </button>

                  {/* Live Finish Quick-Switcher Directly on the Rotunda Overview */}
                  <div className="ml-1 hidden items-center gap-2 border-l border-[#F3F4F6]/14 pl-3 md:flex">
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
                          className={`h-4 w-4 rounded-full border border-white/25 transition-all duration-200 ${
                            active
                              ? 'scale-125 ring-1 ring-[#F3F4F6] ring-offset-2 ring-offset-[#08090C]'
                              : 'opacity-65 hover:scale-115 hover:opacity-100'
                          }`}
                          style={{ backgroundColor: sw.chassisHex }}
                        />
                      );
                    })}
                  </div>
                </div>
              </div>

              {/* Right — Interactive Station Ruler (01–08) with Studio Hover Previews + Prev/Next */}
              <div className="pointer-events-auto relative flex items-center justify-between gap-2.5 lg:justify-end">
                {/* Hover Station Studio Portrait Preview Card */}
                {hoveredStationIdx !== null && orbitProducts[hoveredStationIdx] && (
                  <div className="pointer-events-none absolute right-0 bottom-13 z-30 hidden w-[264px] overflow-hidden rounded-[2px] border border-[#F3F4F6]/16 bg-[#08090C]/94 shadow-2xl backdrop-blur-md md:block">
                    <div className="aspect-[16/10] w-full overflow-hidden border-b border-[#F3F4F6]/10 bg-[#090B10]">
                      <img
                        src={orbitProducts[hoveredStationIdx].studioPortraits.primary}
                        alt={orbitProducts[hoveredStationIdx].name}
                        className="h-full w-full object-cover"
                      />
                    </div>
                    <div className="flex items-baseline justify-between gap-2 px-3.5 py-2.5">
                      <div className="min-w-0">
                        <p className="font-mono-tech text-[9.5px] uppercase tracking-[0.14em] text-[#C6AE87]">
                          0{hoveredStationIdx + 1} · {orbitProducts[hoveredStationIdx].categoryLabel}
                        </p>
                        <p className="font-editorial truncate text-[20px] leading-tight text-[#F3F4F6]">
                          {orbitProducts[hoveredStationIdx].name}
                        </p>
                      </div>
                      <span className="shrink-0 font-mono-tech text-[11.5px] tabular-nums text-[#F3F4F6]/70">
                        {formatUsd(orbitProducts[hoveredStationIdx].price)}
                      </span>
                    </div>
                  </div>
                )}

                <div
                  className="flex items-center divide-x divide-[#F3F4F6]/10 rounded-[2px] border border-[#F3F4F6]/14 bg-[#08090C]/84 backdrop-blur-md"
                  role="tablist"
                  aria-label="Orbit Stages"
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
                        className={`relative px-2.5 py-2 font-mono-tech text-[10.5px] tabular-nums transition-all duration-200 ${
                          isFront
                            ? 'bg-[#F3F4F6] font-medium text-[#08090C]'
                            : inCat
                              ? 'text-[#F3F4F6]/72 hover:bg-[#F3F4F6]/10 hover:text-[#F3F4F6]'
                              : 'text-[#F3F4F6]/24 hover:bg-[#F3F4F6]/6 hover:text-[#F3F4F6]/60'
                        }`}
                      >
                        0{idx + 1}
                      </button>
                    );
                  })}
                </div>

                <div className="flex items-center divide-x divide-[#F3F4F6]/12 rounded-[2px] border border-[#F3F4F6]/14 bg-[#08090C]/84 text-[#F3F4F6] backdrop-blur-md">
                  <button
                    type="button"
                    aria-label="Previous"
                    data-testid="orbit-prev-btn"
                    onClick={() => stepOrbitStation(-1)}
                    className="inline-flex h-9 w-9 items-center justify-center transition-colors hover:bg-[#F3F4F6]/10"
                  >
                    <ArrowLeft className="h-3.5 w-3.5" />
                  </button>
                  <button
                    type="button"
                    aria-label="Next"
                    data-testid="orbit-next-btn"
                    onClick={() => stepOrbitStation(1)}
                    className="inline-flex h-9 w-9 items-center justify-center transition-colors hover:bg-[#F3F4F6]/10"
                  >
                    <ArrowRight className="h-3.5 w-3.5" />
                  </button>
                </div>
              </div>
            </div>
          </div>
        </>
      )}

      {/* =====================================================================
          LAYER 2: FOCUSED STAGE & 360° STUDIO INSPECTION (ZOOM + FRAMES + SERIF MONOGRAPH)
          ===================================================================== */}
      {mode !== 'overview' && (
        <>
          {/* Top Focus Rail: Return to Orbit, Station Stepper, Zoom Stepper & Compare */}
          <div className="pointer-events-auto fixed top-18 right-5 left-5 z-30 flex flex-wrap items-center justify-between gap-2.5 md:top-20 md:right-12 md:left-12">
            <div className="flex items-center gap-2.5">
              <button
                type="button"
                data-testid="return-to-orbit-btn"
                onClick={handleReturnToOrbit}
                className="alpha-btn-hairline px-3.5 py-2 font-mono-tech text-[10.5px] uppercase tracking-[0.14em] backdrop-blur-md"
              >
                <ArrowLeft className="h-3.5 w-3.5" />
                <span>Orbit</span>
              </button>

              <div className="hidden items-center divide-x divide-[#F3F4F6]/12 rounded-[2px] border border-[#F3F4F6]/16 bg-[#08090C]/82 font-mono-tech text-[10.5px] text-[#F3F4F6]/68 backdrop-blur-md sm:flex">
                <button
                  type="button"
                  aria-label="Previous instrument"
                  onClick={() => stepOrbitStation(-1)}
                  className="px-2.5 py-2 transition-colors hover:bg-[#F3F4F6]/8 hover:text-[#F3F4F6]"
                >
                  ←
                </button>
                <span className="px-3 py-2 tabular-nums text-[#F3F4F6]">
                  0{selectedIndex + 1} / 0{orbitProducts.length}
                </span>
                <button
                  type="button"
                  aria-label="Next instrument"
                  onClick={() => stepOrbitStation(1)}
                  className="px-2.5 py-2 transition-colors hover:bg-[#F3F4F6]/8 hover:text-[#F3F4F6]"
                >
                  →
                </button>
              </div>
            </div>

            <div className="flex items-center gap-2">
              {/* Dedicated Focus / 360° Smooth Zoom Controls */}
              <div
                aria-label="Stage camera zoom"
                className="flex items-center divide-x divide-[#F3F4F6]/10 rounded-[2px] border border-[#F3F4F6]/16 bg-[#08090C]/84 backdrop-blur-md"
              >
                <button
                  type="button"
                  data-testid="orbit-zoom-out-btn"
                  aria-label="Zoom out"
                  title="Zoom out (−)"
                  onClick={() => adjustZoom(-0.22)}
                  className="flex h-8 w-8 items-center justify-center text-[#F3F4F6]/72 transition-colors hover:bg-[#F3F4F6]/10 hover:text-[#F3F4F6]"
                >
                  <Minus className="h-3.5 w-3.5" />
                </button>
                <button
                  type="button"
                  data-testid="orbit-zoom-readout"
                  title="Reset zoom"
                  onClick={() => setFocusZoom(1.0)}
                  className="px-2.5 font-mono-tech text-[10.5px] tabular-nums text-[#F3F4F6]/82 transition-colors hover:text-[#F3F4F6]"
                >
                  {activeZoomReadout.toFixed(2)}×
                </button>
                <button
                  type="button"
                  data-testid="orbit-zoom-in-btn"
                  aria-label="Zoom in"
                  title="Zoom in (+)"
                  onClick={() => adjustZoom(0.22)}
                  className="flex h-8 w-8 items-center justify-center text-[#F3F4F6]/72 transition-colors hover:bg-[#F3F4F6]/10 hover:text-[#F3F4F6]"
                >
                  <Plus className="h-3.5 w-3.5" />
                </button>
              </div>

              {/* Auto-Turntable Play / Pause Toggle */}
              <button
                type="button"
                aria-label={isAutoSpin ? 'Pause turntable spin' : 'Start gentle turntable spin'}
                aria-pressed={isAutoSpin}
                title="Toggle gentle studio turntable spin (Space)"
                onClick={() => setIsAutoSpin((s) => !s)}
                className={`hidden h-8 items-center gap-1.5 rounded-[2px] border px-3 font-mono-tech text-[10.5px] uppercase tracking-[0.14em] backdrop-blur-md transition-colors sm:inline-flex ${
                  isAutoSpin
                    ? 'border-[#C6AE87]/70 bg-[#C6AE87]/14 text-[#C6AE87]'
                    : 'border-[#F3F4F6]/16 bg-[#08090C]/84 text-[#F3F4F6]/70 hover:border-[#F3F4F6]/45 hover:text-[#F3F4F6]'
                }`}
              >
                {isAutoSpin ? <Pause className="h-3 w-3" /> : <Play className="h-3 w-3" />}
                <span>Spin</span>
              </button>

              {compareIds.length > 0 && (
                <button
                  type="button"
                  data-testid="open-compare-sheet-btn"
                  onClick={() => setIsCompareOpen(true)}
                  className="alpha-btn-monolith h-8 px-3 font-mono-tech text-[10.5px] uppercase tracking-[0.14em]"
                >
                  <GitCompareArrows className="h-3.5 w-3.5" />
                  <span>{compareIds.length}</span>
                </button>
              )}
            </div>
          </div>

          {mode === 'focus' ? (
            <>
              <div
                aria-hidden="true"
                className="alpha-editorial-field-right pointer-events-none fixed inset-y-0 right-0 z-10 hidden w-[46vw] md:block"
              />

              {/* Bottom-Left Stage Camera Frame Selector + 360° Mode Button */}
              <div className="pointer-events-auto fixed bottom-7 left-5 z-20 hidden flex-col gap-2 md:left-12 md:flex">
                <span className="font-mono-tech text-[10px] uppercase tracking-[0.16em] text-[#F3F4F6]/48">
                  Frame · {activeFrameMeta.frameTitle}
                </span>
                <div className="flex items-center gap-2">
                  <div className="flex items-center divide-x divide-[#F3F4F6]/10 rounded-[2px] border border-[#F3F4F6]/16 bg-[#08090C]/86 backdrop-blur-md">
                    {FRAME_PRESET_ORDER.map((fid) => {
                      const preset = focusedProduct.studioFraming.cameraFrames[fid];
                      const active = activeFrameId === fid;
                      return (
                        <button
                          key={fid}
                          type="button"
                          data-testid={`orbit-frame-${fid}`}
                          onClick={() => applyFocusFrame(fid, focusedProduct)}
                          className={`px-3 py-1.5 font-mono-tech text-[10.5px] uppercase tracking-[0.12em] transition-colors ${
                            active
                              ? 'bg-[#F3F4F6] font-medium text-[#08090C]'
                              : 'text-[#F3F4F6]/62 hover:bg-[#F3F4F6]/8 hover:text-[#F3F4F6]'
                          }`}
                        >
                          {preset.shortLabel}
                        </button>
                      );
                    })}
                  </div>

                  <button
                    type="button"
                    data-testid="enter-360-inspect-btn"
                    onClick={() => {
                      setMode('inspect360');
                      installationSound.triggerUiTick(740);
                    }}
                    className="alpha-btn-hairline h-[31px] px-3.5 font-mono-tech text-[10.5px] uppercase tracking-[0.14em] backdrop-blur-md"
                  >
                    <Rotate3d className="h-3.5 w-3.5" />
                    <span>360°</span>
                  </button>
                </div>
              </div>

              {/* Right Editorial Focus Monograph Sheet */}
              <aside
                data-testid={`orbit-stage-editorial-${focusedProduct.id}`}
                aria-label={focusedProduct.name}
                className="pointer-events-auto fixed inset-x-0 bottom-0 z-20 max-h-[54vh] overflow-y-auto bg-gradient-to-t from-[#08090C] via-[#08090C]/96 to-transparent px-5 pt-6 pb-5 md:inset-y-0 md:right-0 md:left-auto md:flex md:max-h-none md:w-[41%] md:max-w-[510px] md:flex-col md:justify-center md:bg-none md:pr-14 md:pl-4"
              >
                <div ref={focusAsideRef}>
                  <div className="orbit-focus-anim flex items-center justify-between gap-3 border-b border-[#F3F4F6]/12 pb-3">
                    <span className="font-mono-tech text-[10.5px] uppercase tracking-[0.18em] text-[#C6AE87]">
                      0{selectedIndex + 1} / 0{orbitProducts.length} — {focusedProduct.categoryLabel}
                    </span>
                    <span className="font-mono-tech text-[10.5px] tracking-[0.12em] text-[#F3F4F6]/42">
                      {focusedProduct.sku}
                    </span>
                  </div>

                  <h2
                    data-testid="orbit-focused-product-name"
                    className="orbit-focus-anim font-editorial mt-3.5 text-[clamp(2.35rem,3.6vw,3.45rem)] leading-[0.94] tracking-[-0.025em] text-[#F3F4F6]"
                  >
                    {focusedProduct.name}
                  </h2>

                  <p className="orbit-focus-anim font-editorial mt-2 text-[19px] italic leading-[1.3] text-[#F3F4F6]/78 md:text-[22px]">
                    {focusedProduct.editorialHeadline}
                  </p>

                  <p className="orbit-focus-anim mt-3 max-w-[42ch] text-[14.5px] leading-[1.64] text-[#F3F4F6]/62">
                    {focusedProduct.positioningStatement}
                  </p>

                  {/* 3-Metric Hairline Specification Strip */}
                  <div className="orbit-focus-anim mt-5 hidden grid-cols-3 divide-x divide-[#F3F4F6]/12 border-y border-[#F3F4F6]/12 py-3.5 sm:grid">
                    {focusedProduct.keyBenefits.map((b, i) => (
                      <div
                        key={b.title}
                        className={`${i === 0 ? 'pr-3' : i === 2 ? 'pl-3' : 'px-3'}`}
                      >
                        <p className="font-mono-tech text-[11.5px] font-medium text-[#F3F4F6]">
                          {b.metric}
                        </p>
                        <p className="mt-1 text-[11.5px] leading-snug text-[#F3F4F6]/48">
                          {b.title}
                        </p>
                      </div>
                    ))}
                  </div>

                  {/* Curated Finish Swatches w/ Live Material Readout on Hover */}
                  <div className="orbit-focus-anim mt-5">
                    <div className="flex items-center gap-3.5">
                      <div
                        className="flex items-center gap-2.5"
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
                              className={`h-5 w-5 rounded-full border border-white/25 transition-all duration-200 ${
                                selected
                                  ? 'scale-120 ring-1 ring-[#F3F4F6] ring-offset-2 ring-offset-[#08090C]'
                                  : 'opacity-72 hover:scale-115 hover:opacity-100'
                              }`}
                              style={{ backgroundColor: sw.chassisHex }}
                            />
                          );
                        })}
                      </div>
                      <div className="min-w-0">
                        <span className="block text-[13.5px] font-medium text-[#F3F4F6]">
                          {displayedSwatch.name}
                        </span>
                        <span className="mt-0.5 hidden font-mono-tech text-[10px] leading-[1.45] text-[#F3F4F6]/48 sm:block">
                          {displayedSwatch.materialNote}
                        </span>
                      </div>
                    </div>
                  </div>

                  {/* Price & Actions */}
                  <div className="orbit-focus-anim mt-6 flex flex-wrap items-center justify-between gap-3 border-t border-[#F3F4F6]/12 pt-5">
                    <span
                      data-testid="orbit-focused-product-price"
                      className="font-sans-brand text-[26px] font-semibold tracking-[-0.03em] tabular-nums text-[#F3F4F6] md:text-[30px]"
                    >
                      {formatUsd(focusedProduct.price)}
                    </span>

                    <div className="flex flex-wrap items-center gap-2">
                      <Magnetic strength={7}>
                        <button
                          type="button"
                          data-testid="orbit-reserve-btn"
                          onClick={() => {
                            installationSound.triggerUiTick(760);
                            onAddToBag(focusedProduct.id, activeFinish);
                          }}
                          className="alpha-btn-monolith group px-5 py-2.5 text-[13px]"
                        >
                          <span className="alpha-btn-roll">
                            <span>Reserve</span>
                            <span aria-hidden="true">Reserve</span>
                          </span>
                        </button>
                      </Magnetic>

                      <button
                        type="button"
                        data-testid="orbit-product-details-btn"
                        onClick={() => onNavigateProduct(focusedProduct.id)}
                        className="alpha-btn-hairline px-3.5 py-2.5 text-[13px]"
                      >
                        <span>Details</span>
                        <ArrowUpRight className="h-3.5 w-3.5" />
                      </button>

                      {onNavigateStudio && (
                        <button
                          type="button"
                          title="Configure in ALPHA Studio"
                          onClick={() => onNavigateStudio(focusedProduct.id, activeFinish)}
                          className="inline-flex h-10 w-10 items-center justify-center rounded-[2px] border border-[#F3F4F6]/16 text-[#F3F4F6]/62 transition-colors hover:border-[#F3F4F6]/45 hover:text-[#F3F4F6]"
                        >
                          <SlidersHorizontal className="h-3.5 w-3.5" />
                        </button>
                      )}

                      <button
                        type="button"
                        aria-label="Compare"
                        title="Compare"
                        onClick={() => toggleCompare(focusedProduct.id)}
                        className={`inline-flex h-10 w-10 items-center justify-center rounded-[2px] border transition-colors ${
                          compareIds.includes(focusedProduct.id)
                            ? 'border-[#C6AE87] bg-[#C6AE87]/12 text-[#C6AE87]'
                            : 'border-[#F3F4F6]/16 text-[#F3F4F6]/56 hover:border-[#F3F4F6]/45 hover:text-[#F3F4F6]'
                        }`}
                      >
                        {compareIds.includes(focusedProduct.id) ? (
                          <Check className="h-3.5 w-3.5" />
                        ) : (
                          <GitCompareArrows className="h-3.5 w-3.5" />
                        )}
                      </button>
                    </div>
                  </div>
                </div>
              </aside>
            </>
          ) : (
            /* Full-Frame 360° Studio Inspection HUD */
            <div
              data-testid="orbit-360-hud"
              className="pointer-events-none fixed inset-x-0 bottom-0 z-20 bg-gradient-to-t from-[#08090C]/96 via-[#08090C]/68 to-transparent px-5 pt-16 pb-6 md:px-12 md:pb-8"
            >
              <div className="mx-auto flex max-w-[1580px] flex-wrap items-end justify-between gap-4">
                <div className="pointer-events-auto">
                  <p className="font-mono-tech text-[10.5px] uppercase tracking-[0.18em] text-[#C6AE87] tabular-nums">
                    {yawDeg >= 0 ? `+${yawDeg}` : yawDeg}° / {pitchDeg >= 0 ? `+${pitchDeg}` : pitchDeg}° ·{' '}
                    {focusZoom.toFixed(2)}× · {activeFrameMeta.frameTitle}
                  </p>
                  <h2 className="font-editorial mt-1 text-[clamp(2rem,3.2vw,3rem)] leading-[0.96] tracking-[-0.02em] text-[#F3F4F6]">
                    {focusedProduct.name}
                  </h2>
                </div>

                <div className="pointer-events-auto flex flex-wrap items-center gap-2.5">
                  {/* Authored Camera Frame Pills inside 360° Inspection */}
                  <div className="hidden items-center divide-x divide-[#F3F4F6]/10 rounded-[2px] border border-[#F3F4F6]/16 bg-[#08090C]/86 backdrop-blur-md sm:flex">
                    {FRAME_PRESET_ORDER.map((fid) => {
                      const preset = focusedProduct.studioFraming.cameraFrames[fid];
                      const active = activeFrameId === fid;
                      return (
                        <button
                          key={fid}
                          type="button"
                          onClick={() => applyFocusFrame(fid, focusedProduct)}
                          className={`px-3 py-1.5 font-mono-tech text-[10.5px] uppercase tracking-[0.12em] transition-colors ${
                            active
                              ? 'bg-[#F3F4F6] font-medium text-[#08090C]'
                              : 'text-[#F3F4F6]/62 hover:text-[#F3F4F6]'
                          }`}
                        >
                          {preset.shortLabel}
                        </button>
                      );
                    })}
                  </div>

                  {/* Finish Swatches */}
                  <div className="flex items-center gap-2 px-1">
                    {focusedProduct.availableFinishes.map((finId) => {
                      const sw = FINISH_SWATCHES[finId];
                      const selected = finId === activeFinish;
                      return (
                        <button
                          key={finId}
                          type="button"
                          onClick={() => onSelectFinish(focusedProduct.id, finId)}
                          aria-label={sw.name}
                          className={`h-5 w-5 rounded-full border border-white/25 transition-transform ${
                            selected
                              ? 'scale-120 ring-1 ring-[#F3F4F6] ring-offset-2 ring-offset-[#08090C]'
                              : 'opacity-72 hover:scale-110 hover:opacity-100'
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
                    className="alpha-btn-hairline px-3 py-2 font-mono-tech text-[10.5px] uppercase tracking-[0.14em]"
                  >
                    <RotateCcw className="h-3 w-3" />
                    <span>Reset</span>
                  </button>

                  <button
                    type="button"
                    data-testid="exit-360-inspect-btn"
                    onClick={() => setMode('focus')}
                    className="alpha-btn-monolith px-5 py-2 text-[13px]"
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
