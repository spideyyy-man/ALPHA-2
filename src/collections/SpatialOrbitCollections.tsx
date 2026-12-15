import { MutableRefObject, Suspense, useCallback, useEffect, useMemo, useRef, useState } from 'react';
import Lenis from 'lenis';
import * as THREE from 'three';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import { ContactShadows } from '@react-three/drei';
import {
  ArrowLeft,
  ArrowRight,
  ArrowUpRight,
  Check,
  GitCompareArrows,
  Rotate3d,
} from 'lucide-react';
import {
  CATALOG_PRODUCTS,
  CatalogProduct,
  FINISH_SWATCHES,
  FinishId,
  PRODUCT_MAP,
} from '../catalog/products';
import { formatUsd } from '../design-system/tokens';
import { installationSound } from '../audio/installationSound';
import { gsap } from '../motion/eases';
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

/** Full 360-degree circular orbit length in virtual Lenis scroll pixels (400px per station) */
const ORBIT_SCROLL_CIRCUMFERENCE = 3200;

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

interface SpatialOrbitCollectionsProps {
  initialCategory?: string;
  selectedFinishes: Record<string, FinishId>;
  onSelectFinish: (productId: string, finish: FinishId) => void;
  onAddToBag: (productId: string, finish: FinishId) => void;
  onNavigateProduct: (productId: string) => void;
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
  orbitAzimuthRef,
  orbitVelocityRef,
  programmaticUntilRef,
  selectedIndex,
  inspectZoom,
  quality,
  onFrontIndexChange,
}: {
  products: CatalogProduct[];
  mode: OrbitViewMode;
  orbitAzimuthRef: MutableRefObject<number>;
  orbitVelocityRef: MutableRefObject<number>;
  programmaticUntilRef: MutableRefObject<number>;
  selectedIndex: number;
  inspectZoom: number;
  quality: QualitySettings;
  onFrontIndexChange: (idx: number) => void;
}) {
  const { camera, size } = useThree();
  const currentAzimuth = useRef(orbitAzimuthRef.current);
  const currentCamPos = useRef(new THREE.Vector3(0, 3.35, 10.45));
  const currentLookAt = useRef(new THREE.Vector3(0, 0.52, 0));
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
  const desiredCam = useMemo(() => new THREE.Vector3(), []);
  const desiredLook = useMemo(() => new THREE.Vector3(), []);
  const radialDir = useMemo(() => new THREE.Vector3(), []);
  const rightDir = useMemo(() => new THREE.Vector3(), []);
  const worldUp = useMemo(() => new THREE.Vector3(0, 1, 0), []);
  const tmpTargetPos = useMemo(() => new THREE.Vector3(), []);
  const tmpSpotPos = useMemo(() => new THREE.Vector3(), []);
  const tmpRimPos = useMemo(() => new THREE.Vector3(), []);
  const rimColorObj = useMemo(() => new THREE.Color('#DCE8FF'), []);
  const reducedMotion = useMemo(() => detectReducedMotion(), []);

  useFrame((_, delta) => {
    const damp = reducedMotion || delta > 0.2 ? 1.0 : 1 - Math.exp(-delta * 7.5);
    const persp = camera as THREE.PerspectiveCamera;
    const isPortrait = size.width < 768;

    // Track Lenis's floating-point smooth azimuth 1:1 with zero mushy double-damping
    if (mode === 'overview') {
      currentAzimuth.current = orbitAzimuthRef.current;
    } else {
      currentAzimuth.current +=
        shortestAngleDelta(currentAzimuth.current, orbitAzimuthRef.current) * damp;
    }

    const total = products.length;
    let bestIdx = 0;
    let bestDist = Infinity;
    for (let i = 0; i < total; i++) {
      const ang = getOrbitStageAngle(i, total);
      const d = Math.abs(shortestAngleDelta(currentAzimuth.current, ang));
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

    const activeIdx = mode === 'overview' ? bestIdx : selectedIndex;
    const activeProduct = products[activeIdx] ?? products[0];
    const [sx, , sz] = getOrbitStageWorldPos(activeIdx, total);
    const prodCenterY = activeProduct.orbitPlinthHeight + activeProduct.orbitProductScale * 0.44;

    const parallaxX = !reducedMotion && !isPortrait ? pointerBus.smoothX * 0.16 : 0;
    const parallaxY = !reducedMotion && !isPortrait ? pointerBus.smoothY * 0.08 : 0;
    // Subtle Lenis velocity FOV breath during fast circular orbit glide
    const velocityFov = !reducedMotion
      ? Math.min(2.4, Math.abs(orbitVelocityRef.current) * 0.045)
      : 0;

    if (mode === 'overview') {
      const overviewDist = isPortrait ? 13.1 : 10.45;
      const overviewY = isPortrait ? 4.35 : 3.32;
      desiredCam.set(
        Math.sin(currentAzimuth.current) * overviewDist + parallaxX,
        overviewY + parallaxY,
        Math.cos(currentAzimuth.current) * overviewDist
      );
      desiredLook.set(0, isPortrait ? -0.86 : 0.48, 0);
      persp.fov = THREE.MathUtils.lerp(persp.fov, (isPortrait ? 46 : 40) + velocityFov, damp);
    } else {
      const stageAng = getOrbitStageAngle(selectedIndex, total);
      radialDir.set(Math.sin(stageAng), 0, Math.cos(stageAng)).normalize();
      rightDir.crossVectors(worldUp, radialDir).normalize();

      const isWideStage =
        activeProduct.id === 'alpha-arc-atmos' || activeProduct.id === 'alpha-studio-duo';
      const baseFocusDist =
        mode === 'inspect360'
          ? (isWideStage ? 2.95 : 2.25) * inspectZoom
          : isWideStage
            ? 3.65
            : 2.92;

      if (isPortrait) {
        desiredCam
          .set(sx, prodCenterY + 0.36, sz)
          .addScaledVector(radialDir, baseFocusDist * 1.26);
        desiredLook.set(sx, prodCenterY - (mode === 'focus' ? 0.52 : 0.04), sz);
        persp.fov = THREE.MathUtils.lerp(persp.fov, 44, damp);
      } else {
        const lateralShift = mode === 'focus' ? (isWideStage ? 0.86 : 0.72) : 0.0;
        desiredCam
          .set(sx, prodCenterY + (mode === 'inspect360' ? 0.22 : 0.34) + parallaxY * 0.45, sz)
          .addScaledVector(radialDir, baseFocusDist)
          .addScaledVector(rightDir, (mode === 'focus' ? 0.36 : 0.06) + parallaxX * 0.45);

        desiredLook
          .set(sx, prodCenterY - 0.02, sz)
          .addScaledVector(rightDir, lateralShift);
        persp.fov = THREE.MathUtils.lerp(persp.fov, mode === 'inspect360' ? 33 : 36, damp);
      }
    }

    currentCamPos.current.lerp(desiredCam, damp);
    currentLookAt.current.lerp(desiredLook, damp);

    persp.position.copy(currentCamPos.current);
    persp.lookAt(currentLookAt.current);
    persp.updateProjectionMatrix();

    tmpTargetPos.set(sx, prodCenterY, sz);
    keyTargetObj.position.lerp(tmpTargetPos, damp);
    keyTargetObj.updateMatrixWorld();

    if (stageKeySpotRef.current) {
      tmpSpotPos.set(sx * 1.32, prodCenterY + 2.8, sz * 1.32);
      stageKeySpotRef.current.position.lerp(tmpSpotPos, damp);
      stageKeySpotRef.current.intensity = THREE.MathUtils.lerp(
        stageKeySpotRef.current.intensity,
        mode === 'overview' ? 6.5 : 10.5,
        damp
      );
    }

    rimColorObj.set(activeProduct.orbitRimHex || '#DCE8FF');
    if (stageRimLightRef.current) {
      tmpRimPos.set(sx * 0.72, prodCenterY + 0.98, sz * 0.72);
      stageRimLightRef.current.position.lerp(tmpRimPos, damp);
      stageRimLightRef.current.color.lerp(rimColorObj, damp);
      stageRimLightRef.current.intensity = THREE.MathUtils.lerp(
        stageRimLightRef.current.intensity,
        mode === 'overview' ? 2.6 : 4.4,
        damp
      );
    }

    if (ambientHemiRef.current) {
      ambientHemiRef.current.intensity = THREE.MathUtils.lerp(
        ambientHemiRef.current.intensity,
        mode === 'overview' ? 0.62 : 0.48,
        damp
      );
    }
  });

  return (
    <group name="orbit-lighting-rig">
      <primitive object={keyTargetObj} />

      <StudioEnvironmentRig preset="rotunda" intensity={quality.envIntensity} />

      <hemisphereLight ref={ambientHemiRef} args={['#EDEFF4', '#161922', 0.62]} />

      {/* Primary Overhead Rotunda Daylight Key */}
      <directionalLight
        position={[5.5, 9.6, 6.5]}
        color="#FAF8F4"
        intensity={2.15}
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
      <directionalLight position={[-6.2, 6.8, -5.8]} color="#D6E2F5" intensity={1.05} />

      {/* Active Stage Sculpting Key (Physical decay=2) */}
      <spotLight
        ref={stageKeySpotRef}
        position={[0, 3.8, 7.2]}
        target={keyTargetObj}
        color="#FAF8F5"
        intensity={6.5}
        distance={13}
        angle={0.74}
        penumbra={0.90}
        decay={2}
      />

      {/* Product-Specific Controlled Edge Rim */}
      <pointLight
        ref={stageRimLightRef}
        position={[0, 1.8, 4.2]}
        color="#DCE8FF"
        intensity={2.8}
        distance={7.5}
        decay={2}
      />
    </group>
  );
}

function SpatialOrbitWorld({
  products,
  mountedCount,
  mode,
  orbitAzimuthRef,
  orbitVelocityRef,
  programmaticUntilRef,
  frontIndex,
  selectedIndex,
  categoryProductIds,
  hoveredProductId,
  selectedFinishes,
  inspectYaw,
  inspectPitch,
  inspectZoom,
  quality,
  onHoverStage,
  onSelectStage,
  onFrontIndexChange,
}: {
  products: CatalogProduct[];
  mountedCount: number;
  mode: OrbitViewMode;
  orbitAzimuthRef: MutableRefObject<number>;
  orbitVelocityRef: MutableRefObject<number>;
  programmaticUntilRef: MutableRefObject<number>;
  frontIndex: number;
  selectedIndex: number;
  categoryProductIds: Set<string>;
  hoveredProductId: string | null;
  selectedFinishes: Record<string, FinishId>;
  inspectYaw: number;
  inspectPitch: number;
  inspectZoom: number;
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
      opacity: 0.72,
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

  const activeProd = products[mode === 'overview' ? frontIndex : selectedIndex] ?? products[0];

  return (
    <>
      <color attach="background" args={['#08090C']} />
      <fog attach="fog" args={['#08090C', 17.5, 36.0]} />

      <OrbitDiagnosticsProbe />

      <OrbitCameraAndLightingDirector
        products={products}
        mode={mode}
        orbitAzimuthRef={orbitAzimuthRef}
        orbitVelocityRef={orbitVelocityRef}
        programmaticUntilRef={programmaticUntilRef}
        selectedIndex={selectedIndex}
        inspectZoom={inspectZoom}
        quality={quality}
        onFrontIndexChange={onFrontIndexChange}
      />

      <CentralArchitecturalAnchor
        textures={textures}
        activeAccentHex={activeProd.orbitAccentHex}
        stageCount={products.length}
      />

      {/* Baked 1-Frame Architectural Floor Contact Shadows once all stages mount */}
      {quality.contactShadows && mountedCount >= products.length && (
        <ContactShadows
          position={[0, 0.005, 0]}
          opacity={0.42}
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

  const [inspectYaw, setInspectYaw] = useState(0);
  const [inspectPitch, setInspectPitch] = useState(0);
  const [inspectZoom, setInspectZoom] = useState(1.0);
  const [contextLost, setContextLost] = useState(false);

  const [compareIds, setCompareIds] = useState<string[]>([]);
  const [isCompareOpen, setIsCompareOpen] = useState(false);

  const cleanupLossRef = useRef<(() => void) | null>(null);
  const viewportRef = useRef<HTMLDivElement>(null);
  const scrollRailRef = useRef<HTMLDivElement>(null);
  const scrollContentRef = useRef<HTMLDivElement>(null);
  const orbitLenisRef = useRef<Lenis | null>(null);
  const orbitAzimuthRef = useRef(0);
  const orbitVelocityRef = useRef(0);
  const savedOverviewAzimuthRef = useRef(0);
  const programmaticUntilRef = useRef(0);

  // Convert normalized radians [0..2π) -> virtual Lenis orbit scroll pixel
  const angleToScrollPx = useCallback((angle: number) => {
    const norm = ((angle % (Math.PI * 2)) + Math.PI * 2) % (Math.PI * 2);
    return (norm / (Math.PI * 2)) * ORBIT_SCROLL_CIRCUMFERENCE;
  }, []);

  // Drive orbit azimuth via real Lenis infinite smooth scroll (shortest arc automatically!)
  const scrollOrbitToAngle = useCallback(
    (angle: number, immediate = false) => {
      const reduced = detectReducedMotion();
      const targetPx = angleToScrollPx(angle);
      programmaticUntilRef.current = performance.now() + (immediate || reduced ? 60 : 950);

      if (orbitLenisRef.current && !reduced && !immediate) {
        orbitLenisRef.current.scrollTo(targetPx, {
          duration: 1.05,
          easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
        });
      } else {
        orbitAzimuthRef.current = angle;
        if (orbitLenisRef.current) {
          orbitLenisRef.current.scrollTo(targetPx, { immediate: true, force: true });
        }
      }
    },
    [angleToScrollPx]
  );

  // Mount dedicated Lenis Infinite Smooth Scroll engine for 360° circular orbit
  useEffect(() => {
    pauseSmoothScroll();

    const rail = scrollRailRef.current;
    const content = scrollContentRef.current;
    const eventsTarget = viewportRef.current;
    const reduced = detectReducedMotion();

    let tickerFn: ((timeSec: number) => void) | null = null;

    if (rail && content && eventsTarget && !reduced) {
      const orbitLenis = new Lenis({
        wrapper: rail,
        content,
        eventsTarget,
        infinite: true,
        smoothWheel: true,
        syncTouch: true,
        lerp: 0.058,
        wheelMultiplier: 0.96,
        touchMultiplier: 1.4,
        gestureOrientation: 'both',
        autoRaf: false,
      });

      orbitLenis.on('scroll', (e) => {
        // Read floating-point `e.animatedScroll` directly to eliminate integer scrollTop quantization!
        const rawFloat = typeof e.animatedScroll === 'number' ? e.animatedScroll : e.scroll;
        const px =
          ((rawFloat % ORBIT_SCROLL_CIRCUMFERENCE) + ORBIT_SCROLL_CIRCUMFERENCE) %
          ORBIT_SCROLL_CIRCUMFERENCE;
        orbitAzimuthRef.current = (px / ORBIT_SCROLL_CIRCUMFERENCE) * Math.PI * 2;
        orbitVelocityRef.current = e.velocity;
      });

      orbitLenisRef.current = orbitLenis;
      tickerFn = (timeSec: number) => {
        orbitLenis.raf(timeSec * 1000);
      };
      gsap.ticker.add(tickerFn);
    }

    return () => {
      if (tickerFn) gsap.ticker.remove(tickerFn);
      orbitLenisRef.current?.destroy();
      orbitLenisRef.current = null;
      cleanupLossRef.current?.();
      cleanupLossRef.current = null;
      resumeSmoothScroll();
    };
  }, []);

  // Freeze infinite orbit scroll while inspecting a focused stage or comparison modal
  useEffect(() => {
    const ol = orbitLenisRef.current;
    if (!ol) return;
    if (mode === 'overview' && !isCompareOpen) {
      ol.start();
    } else {
      ol.stop();
      orbitVelocityRef.current = 0;
    }
  }, [mode, isCompareOpen]);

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
        savedOverviewAzimuthRef.current = ang;
        setFrontIndex(firstMatchIdx);
        setSelectedIndex(firstMatchIdx);
        scrollOrbitToAngle(ang);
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
    moved: false,
  });

  useEffect(() => {
    if (!hoveredProductId) return;
    document.body.style.cursor = 'pointer';
    return () => {
      document.body.style.cursor = '';
    };
  }, [hoveredProductId]);

  const handleSelectStage = useCallback(
    (idx: number) => {
      if (dragRef.current.moved) return;
      const clamped = ((idx % orbitProducts.length) + orbitProducts.length) % orbitProducts.length;
      const ang = getOrbitStageAngle(clamped, orbitProducts.length);
      if (mode === 'overview') {
        savedOverviewAzimuthRef.current = ang;
      }
      setFrontIndex(clamped);
      setSelectedIndex(clamped);
      scrollOrbitToAngle(ang);
      setInspectYaw(0);
      setInspectPitch(0);
      setInspectZoom(1.0);
      setMode('focus');
      installationSound.triggerUiTick(720);
    },
    [mode, orbitProducts.length, scrollOrbitToAngle]
  );

  const handleReturnToOrbit = useCallback(() => {
    scrollOrbitToAngle(savedOverviewAzimuthRef.current);
    setInspectYaw(0);
    setInspectPitch(0);
    setInspectZoom(1.0);
    setMode('overview');
    installationSound.triggerUiTick(560);
  }, [scrollOrbitToAngle]);

  const stepOrbitStation = useCallback(
    (dir: 1 | -1) => {
      const total = orbitProducts.length;
      const baseIdx = mode === 'overview' ? frontIndex : selectedIndex;
      const nextIdx = (baseIdx + dir + total) % total;
      const nextAng = getOrbitStageAngle(nextIdx, total);
      savedOverviewAzimuthRef.current = nextAng;
      setFrontIndex(nextIdx);
      setSelectedIndex(nextIdx);
      scrollOrbitToAngle(nextAng);
      setInspectYaw(0);
      setInspectPitch(0);
      setInspectZoom(1.0);
      installationSound.triggerUiTick(640);
    },
    [frontIndex, mode, orbitProducts.length, scrollOrbitToAngle, selectedIndex]
  );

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
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [frontIndex, handleReturnToOrbit, handleSelectStage, isCompareOpen, mode, stepOrbitStation]);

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

  const focusedProduct = orbitProducts[selectedIndex] ?? orbitProducts[0];
  const activeFinish = selectedFinishes[focusedProduct.id] ?? focusedProduct.defaultFinish;
  const activeSwatch = FINISH_SWATCHES[activeFinish] ?? FINISH_SWATCHES[focusedProduct.defaultFinish];
  const compareProducts = compareIds
    .map((id) => CATALOG_PRODUCTS.find((p) => p.id === id))
    .filter((p): p is CatalogProduct => Boolean(p));

  const yawDeg = Math.round(((inspectYaw * 180) / Math.PI) % 360);
  const pitchDeg = Math.round((inspectPitch * 180) / Math.PI);

  return (
    <main
      data-testid="spatial-orbit-collections"
      data-orbit-mode={mode}
      aria-label="ALPHA Collections"
      className="fixed inset-0 overflow-hidden bg-[#08090C] text-[#F3F4F6] select-none"
    >
      {/* Hidden Lenis Infinite Virtual Scroll Runway powering silky 360° orbit inertia */}
      <div
        ref={scrollRailRef}
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 -z-10 overflow-y-scroll opacity-0"
      >
        <div
          ref={scrollContentRef}
          style={{ height: `calc(100vh + ${ORBIT_SCROLL_CIRCUMFERENCE}px)` }}
        />
      </div>

      {/* =====================================================================
          INTERACTIVE 3D CIRCULAR ROTUNDA VIEWPORT
          ===================================================================== */}
      <div
        ref={viewportRef}
        data-testid="orbit-3d-viewport"
        data-cursor={mode === 'overview' ? 'ORBIT' : '360°'}
        className="absolute inset-0 z-0 cursor-grab active:cursor-grabbing"
        style={{ touchAction: 'none' }}
        onWheel={(e) => {
          if (mode === 'inspect360') {
            setInspectZoom((z) =>
              Math.max(0.74, Math.min(1.38, z + (e.deltaY > 0 ? 0.06 : -0.06)))
            );
          } else if (mode === 'overview' && !orbitLenisRef.current) {
            // Reduced-motion fallback when Lenis is bypassed
            orbitAzimuthRef.current += e.deltaY * 0.0014;
          }
        }}
        onPointerDown={(e) => {
          dragRef.current = {
            active: true,
            pointerId: e.pointerId,
            startX: e.clientX,
            startY: e.clientY,
            lastX: e.clientX,
            lastY: e.clientY,
            moved: false,
          };
        }}
        onPointerMove={(e) => {
          if (!dragRef.current.active || dragRef.current.pointerId !== e.pointerId) return;
          const dx = e.clientX - dragRef.current.lastX;
          const dy = e.clientY - dragRef.current.lastY;
          dragRef.current.lastX = e.clientX;
          dragRef.current.lastY = e.clientY;

          if (
            Math.hypot(e.clientX - dragRef.current.startX, e.clientY - dragRef.current.startY) > 5
          ) {
            dragRef.current.moved = true;
          }

          if (mode === 'overview') {
            if (orbitLenisRef.current) {
              orbitLenisRef.current.scrollTo(orbitLenisRef.current.targetScroll - dx * 2.6, {
                lerp: 0.14,
              });
            } else {
              orbitAzimuthRef.current -= dx * 0.0055;
            }
          } else {
            setInspectYaw((y) => y + dx * 0.0105);
            setInspectPitch((p) => Math.max(-0.22, Math.min(0.28, p + dy * 0.005)));
          }
        }}
        onPointerUp={(e) => {
          if (dragRef.current.pointerId === e.pointerId) {
            dragRef.current.active = false;
            window.setTimeout(() => {
              dragRef.current.moved = false;
            }, 40);
          }
        }}
        onPointerCancel={() => {
          dragRef.current.active = false;
          dragRef.current.moved = false;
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
            camera={{ position: [0, 3.32, 10.45], fov: 40, near: 0.05, far: 54 }}
            gl={{
              antialias: quality.antialias,
              powerPreference: 'high-performance',
              toneMapping: THREE.AgXToneMapping,
              toneMappingExposure: 1.02,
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
                orbitAzimuthRef={orbitAzimuthRef}
                orbitVelocityRef={orbitVelocityRef}
                programmaticUntilRef={programmaticUntilRef}
                frontIndex={frontIndex}
                selectedIndex={selectedIndex}
                categoryProductIds={categoryProductIds}
                hoveredProductId={hoveredProductId}
                selectedFinishes={selectedFinishes}
                inspectYaw={inspectYaw}
                inspectPitch={inspectPitch}
                inspectZoom={inspectZoom}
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
          LAYER 1: MINIMAL OVERVIEW CHROME (ZERO FILLER WORDS)
          ===================================================================== */}
      {mode === 'overview' && discoverProduct && (
        <>
          <div className="pointer-events-none fixed inset-x-6 top-18 z-20 flex items-center justify-between gap-4 md:inset-x-12 md:top-20">
            <span className="font-mono-tech text-[11px] tracking-[0.2em] text-[#F3F4F6]/48 tabular-nums">
              0{orbitProducts.indexOf(discoverProduct) + 1} / 0{orbitProducts.length}
            </span>

            <div className="pointer-events-auto flex items-center gap-3">
              {orbitProducts.length > 3 && (
                <div
                  role="group"
                  aria-label="Filter collection"
                  className="hidden items-center divide-x divide-[#F3F4F6]/10 border border-[#F3F4F6]/14 bg-[#08090C]/76 backdrop-blur-md rounded-[2px] md:flex"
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
                            ? 'bg-[#F3F4F6] text-[#08090C] font-medium'
                            : 'text-[#F3F4F6]/54 hover:text-[#F3F4F6]'
                        }`}
                      >
                        {cat.label}
                      </button>
                    );
                  })}
                </div>
              )}

              {compareIds.length > 0 && (
                <button
                  type="button"
                  data-testid="open-compare-sheet-btn"
                  onClick={() => setIsCompareOpen(true)}
                  className="alpha-btn-monolith px-3.5 py-1.5 font-mono-tech text-[10.5px] uppercase tracking-[0.14em]"
                >
                  <GitCompareArrows className="h-3.5 w-3.5" />
                  <span>{compareIds.length}</span>
                </button>
              )}
            </div>
          </div>

          <div className="pointer-events-none fixed inset-x-0 bottom-0 z-20 bg-gradient-to-t from-[#08090C]/92 via-[#08090C]/45 to-transparent px-5 pt-10 pb-5 md:px-12 md:pt-12 md:pb-8">
            <div className="mx-auto flex max-w-[1620px] flex-col justify-between gap-4 md:flex-row md:items-end">
              <div className="pointer-events-auto">
                <div className="flex flex-wrap items-baseline gap-3 md:gap-5">
                  <h1
                    data-testid="orbit-discover-name"
                    className="alpha-product-title-compact text-[#F3F4F6]"
                  >
                    {discoverProduct.name}
                  </h1>
                  <span className="font-sans-brand text-[19px] font-medium tabular-nums text-[#F3F4F6]/68 md:text-[24px]">
                    {formatUsd(discoverProduct.price)}
                  </span>
                </div>

                <div className="mt-3.5 flex flex-wrap items-center gap-2.5">
                  <Magnetic strength={7}>
                    <button
                      type="button"
                      data-testid="orbit-enter-stage-btn"
                      onClick={() => handleSelectStage(orbitProducts.indexOf(discoverProduct))}
                      className="alpha-btn-monolith group px-5 py-2.5 text-[13px]"
                    >
                      <span className="alpha-btn-roll">
                        <span>Inspect</span>
                        <span aria-hidden="true">Inspect</span>
                      </span>
                      <ArrowRight className="h-3.5 w-3.5" />
                    </button>
                  </Magnetic>
                  <button
                    type="button"
                    onClick={() => onNavigateProduct(discoverProduct.id)}
                    className="alpha-btn-hairline px-4 py-2.5 text-[13px]"
                  >
                    <span>Details</span>
                    <ArrowUpRight className="h-3.5 w-3.5" />
                  </button>
                  <button
                    type="button"
                    aria-label="Compare"
                    title="Compare"
                    onClick={() => toggleCompare(discoverProduct.id)}
                    className={`hidden h-10 w-10 items-center justify-center rounded-[2px] border transition-colors sm:inline-flex ${
                      compareIds.includes(discoverProduct.id)
                        ? 'border-[#C9EF69]/60 text-[#C9EF69]'
                        : 'border-[#F3F4F6]/16 text-[#F3F4F6]/54 hover:border-[#F3F4F6]/45 hover:text-[#F3F4F6]'
                    }`}
                  >
                    {compareIds.includes(discoverProduct.id) ? (
                      <Check className="h-3.5 w-3.5" />
                    ) : (
                      <GitCompareArrows className="h-3.5 w-3.5" />
                    )}
                  </button>
                </div>
              </div>

              <div className="pointer-events-auto flex items-center justify-between gap-2.5 md:justify-end">
                {/* Compact Numbered Station Ruler (01–08) */}
                <div
                  className="flex items-center divide-x divide-[#F3F4F6]/10 border border-[#F3F4F6]/14 bg-[#08090C]/82 backdrop-blur-md rounded-[2px]"
                  role="tablist"
                  aria-label="Orbit Stages"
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
                        onClick={() => {
                          const ang = getOrbitStageAngle(idx, orbitProducts.length);
                          savedOverviewAzimuthRef.current = ang;
                          setFrontIndex(idx);
                          setSelectedIndex(idx);
                          scrollOrbitToAngle(ang);
                          installationSound.triggerUiTick(620);
                        }}
                        onDoubleClick={() => handleSelectStage(idx)}
                        className={`px-2.5 py-2 font-mono-tech text-[10.5px] tabular-nums transition-colors ${
                          isFront
                            ? 'bg-[#F3F4F6] text-[#08090C] font-medium'
                            : inCat
                              ? 'text-[#F3F4F6]/70 hover:text-[#F3F4F6]'
                              : 'text-[#F3F4F6]/26 hover:text-[#F3F4F6]/60'
                        }`}
                      >
                        0{idx + 1}
                      </button>
                    );
                  })}
                </div>

                <div className="flex items-center divide-x divide-[#F3F4F6]/12 border border-[#F3F4F6]/14 bg-[#08090C]/82 rounded-[2px] text-[#F3F4F6]">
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
          LAYER 2: FOCUSED STAGE & 360° INSPECTION (MINIMAL INSTRUMENT CHROME)
          ===================================================================== */}
      {mode !== 'overview' && (
        <>
          <div className="pointer-events-auto fixed top-18 right-5 left-5 z-30 flex items-center justify-between gap-3 md:top-20 md:right-12 md:left-12">
            <div className="flex items-center gap-2.5">
              <button
                type="button"
                data-testid="return-to-orbit-btn"
                onClick={handleReturnToOrbit}
                className="alpha-btn-hairline px-3.5 py-2 font-mono-tech text-[11px] uppercase tracking-[0.14em] backdrop-blur-md"
              >
                <ArrowLeft className="h-3.5 w-3.5" />
                <span>Orbit</span>
              </button>

              <div className="hidden items-center divide-x divide-[#F3F4F6]/12 border border-[#F3F4F6]/16 bg-[#08090C]/80 backdrop-blur-md rounded-[2px] font-mono-tech text-[10.5px] text-[#F3F4F6]/68 sm:flex">
                <button
                  type="button"
                  aria-label="Previous"
                  onClick={() => stepOrbitStation(-1)}
                  className="px-2.5 py-2 transition-colors hover:text-[#F3F4F6]"
                >
                  ←
                </button>
                <span className="px-3 py-2 tabular-nums text-[#F3F4F6]">
                  0{selectedIndex + 1} / 0{orbitProducts.length}
                </span>
                <button
                  type="button"
                  aria-label="Next"
                  onClick={() => stepOrbitStation(1)}
                  className="px-2.5 py-2 transition-colors hover:text-[#F3F4F6]"
                >
                  →
                </button>
              </div>
            </div>

            {compareIds.length > 0 && (
              <button
                type="button"
                data-testid="open-compare-sheet-btn"
                onClick={() => setIsCompareOpen(true)}
                className="alpha-btn-monolith px-3.5 py-2 font-mono-tech text-[10.5px] uppercase tracking-[0.14em]"
              >
                <GitCompareArrows className="h-3.5 w-3.5" />
                <span>{compareIds.length}</span>
              </button>
            )}
          </div>

          {mode === 'focus' ? (
            <>
              <div
                aria-hidden="true"
                className="alpha-editorial-field-right pointer-events-none fixed inset-y-0 right-0 z-10 hidden w-[46vw] md:block"
              />

              <div className="pointer-events-auto fixed bottom-8 left-5 z-20 hidden md:left-12 md:flex">
                <button
                  type="button"
                  data-testid="enter-360-inspect-btn"
                  onClick={() => {
                    setMode('inspect360');
                    installationSound.triggerUiTick(740);
                  }}
                  className="alpha-btn-hairline px-4 py-2 font-mono-tech text-[11px] uppercase tracking-[0.14em] backdrop-blur-md"
                >
                  <Rotate3d className="h-3.5 w-3.5" />
                  <span>360°</span>
                </button>
              </div>

              {/* Minimal Right Focus Sheet */}
              <aside
                data-testid={`orbit-stage-editorial-${focusedProduct.id}`}
                aria-label={focusedProduct.name}
                className="pointer-events-auto fixed inset-x-0 bottom-0 z-20 max-h-[52vh] overflow-y-auto bg-gradient-to-t from-[#08090C] via-[#08090C]/96 to-transparent px-5 pt-6 pb-5 md:inset-y-0 md:right-0 md:left-auto md:flex md:max-h-none md:w-[39%] md:max-w-[490px] md:flex-col md:justify-center md:bg-none md:pr-14 md:pl-4"
              >
                <div>
                  <span className="font-mono-tech text-[11px] tracking-[0.2em] text-[#F3F4F6]/44 tabular-nums">
                    0{selectedIndex + 1} / 0{orbitProducts.length}
                  </span>

                  <h2
                    data-testid="orbit-focused-product-name"
                    className="alpha-product-title-compact mt-2.5 text-[#F3F4F6]"
                  >
                    {focusedProduct.name}
                  </h2>

                  <p className="mt-3 max-w-[38ch] text-[15px] leading-[1.6] text-[#F3F4F6]/68 md:text-[16px]">
                    {focusedProduct.positioningStatement}
                  </p>

                  {/* Bare 3-Metric Hairline Strip */}
                  <div className="mt-6 hidden grid-cols-3 divide-x divide-[#F3F4F6]/12 border-y border-[#F3F4F6]/12 py-3 sm:grid">
                    {focusedProduct.keyBenefits.map((b, i) => (
                      <div
                        key={b.title}
                        className={`${i === 0 ? 'pr-3' : i === 2 ? 'pl-3' : 'px-3'}`}
                      >
                        <p className="font-mono-tech text-[11.5px] font-medium text-[#F3F4F6]">
                          {b.metric}
                        </p>
                      </div>
                    ))}
                  </div>

                  {/* Finish Swatches */}
                  <div className="mt-5 flex items-center gap-3.5">
                    <div className="flex items-center gap-2.5">
                      {focusedProduct.availableFinishes.map((finId) => {
                        const sw = FINISH_SWATCHES[finId];
                        const selected = finId === activeFinish;
                        return (
                          <button
                            key={finId}
                            type="button"
                            data-testid={`orbit-finish-${finId}`}
                            onClick={() => {
                              installationSound.triggerUiTick(680);
                              onSelectFinish(focusedProduct.id, finId);
                            }}
                            aria-label={sw.name}
                            aria-pressed={selected}
                            className={`h-5 w-5 rounded-full border border-white/25 transition-transform ${
                              selected
                                ? 'scale-120 ring-1 ring-[#F3F4F6] ring-offset-2 ring-offset-[#08090C]'
                                : 'opacity-72 hover:opacity-100'
                            }`}
                            style={{ backgroundColor: sw.chassisHex }}
                          />
                        );
                      })}
                    </div>
                    <span className="text-[13px] text-[#F3F4F6]/76">{activeSwatch.name}</span>
                  </div>

                  {/* Price & Actions */}
                  <div className="mt-6 flex flex-wrap items-center justify-between gap-4 border-t border-[#F3F4F6]/12 pt-5">
                    <span
                      data-testid="orbit-focused-product-price"
                      className="font-sans-brand text-[26px] font-semibold tracking-[-0.03em] tabular-nums text-[#F3F4F6] md:text-[30px]"
                    >
                      {formatUsd(focusedProduct.price)}
                    </span>

                    <div className="flex items-center gap-2.5">
                      <Magnetic strength={7}>
                        <button
                          type="button"
                          data-testid="orbit-reserve-btn"
                          onClick={() => {
                            installationSound.triggerUiTick(760);
                            onAddToBag(focusedProduct.id, activeFinish);
                          }}
                          className="alpha-btn-monolith group px-6 py-2.5 text-[13.5px]"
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
                        className="alpha-btn-hairline px-4 py-2.5 text-[13px]"
                      >
                        <span>Details</span>
                        <ArrowUpRight className="h-3.5 w-3.5" />
                      </button>

                      <button
                        type="button"
                        aria-label="Compare"
                        title="Compare"
                        onClick={() => toggleCompare(focusedProduct.id)}
                        className={`inline-flex h-10 w-10 items-center justify-center rounded-[2px] border transition-colors ${
                          compareIds.includes(focusedProduct.id)
                            ? 'border-[#C9EF69]/60 text-[#C9EF69]'
                            : 'border-[#F3F4F6]/16 text-[#F3F4F6]/54 hover:border-[#F3F4F6]/45 hover:text-[#F3F4F6]'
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
            /* Minimal 360° Inspection Bar */
            <div
              data-testid="orbit-360-hud"
              className="pointer-events-none fixed inset-x-0 bottom-0 z-20 bg-gradient-to-t from-[#08090C]/92 via-[#08090C]/42 to-transparent px-6 pt-12 pb-7 md:px-12"
            >
              <div className="mx-auto flex max-w-[1560px] flex-wrap items-end justify-between gap-5">
                <div className="pointer-events-auto">
                  <p className="font-mono-tech text-[10.5px] uppercase tracking-[0.18em] text-[#F3F4F6]/48 tabular-nums">
                    {yawDeg >= 0 ? `+${yawDeg}` : yawDeg}° / {pitchDeg >= 0 ? `+${pitchDeg}` : pitchDeg}° · {(1 / inspectZoom).toFixed(2)}×
                  </p>
                  <h2 className="alpha-product-title-compact mt-1 text-[#F3F4F6]">
                    {focusedProduct.name}
                  </h2>
                </div>

                <div className="pointer-events-auto flex flex-wrap items-center gap-3">
                  <div className="flex items-center gap-2.5 pr-2">
                    {focusedProduct.availableFinishes.map((finId) => {
                      const sw = FINISH_SWATCHES[finId];
                      const selected = finId === activeFinish;
                      return (
                        <button
                          key={finId}
                          type="button"
                          onClick={() => onSelectFinish(focusedProduct.id, finId)}
                          aria-label={sw.name}
                          className={`h-5 w-5 rounded-full border border-white/25 ${
                            selected
                              ? 'scale-120 ring-1 ring-[#F3F4F6] ring-offset-2 ring-offset-[#08090C]'
                              : 'opacity-72 hover:opacity-100'
                          }`}
                          style={{ backgroundColor: sw.chassisHex }}
                        />
                      );
                    })}
                  </div>

                  <button
                    type="button"
                    onClick={() => {
                      setInspectYaw(0);
                      setInspectPitch(0);
                      setInspectZoom(1.0);
                    }}
                    className="alpha-btn-hairline px-3.5 py-2 font-mono-tech text-[11px] uppercase tracking-[0.14em]"
                  >
                    Reset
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
