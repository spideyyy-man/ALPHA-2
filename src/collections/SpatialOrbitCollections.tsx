import { Suspense, useCallback, useEffect, useMemo, useRef, useState } from 'react';
import * as THREE from 'three';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import { Environment, useGLTF } from '@react-three/drei';
import { ArrowLeft, ArrowRight, ArrowUpRight, Check, Rotate3d, Sparkles } from 'lucide-react';
import {
  CATALOG_PRODUCTS,
  CatalogProduct,
  FINISH_SWATCHES,
  FinishId,
  PRODUCT_MAP,
} from '../catalog/products';
import { formatUsd } from '../design-system/tokens';
import { installationSound } from '../audio/installationSound';
import {
  detectInitialQualityTier,
  detectReducedMotion,
  QUALITY_PRESETS,
  QualitySettings,
} from '../rendering/quality';
import { useRoomTextures } from '../rendering/roomTextures';
import { ComparisonSheet } from './ComparisonSheet';
import {
  CentralArchitecturalAnchor,
  getOrbitStageAngle,
  getOrbitStageWorldPos,
  ORBIT_RADIUS,
  OrbitProductStageNode,
} from './OrbitStageArchitecture';

CATALOG_PRODUCTS.forEach((p) => useGLTF.preload(p.modelUrl));

export type OrbitViewMode = 'overview' | 'focus' | 'inspect360';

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

/**
 * Spatial Camera & High-Legibility Exhibition Lighting Director for `/collections`.
 * - Overview frames the circular gallery closely (`9.9m` desktop) so all stages and products
 *   read immediately within 4 seconds.
 * - Focus frames the selected product at 58–60% viewport scale while keeping neighboring stages
 *   visible in peripheral depth.
 */
function OrbitCameraAndLightingDirector({
  products,
  mode,
  targetOrbitAzimuth,
  selectedIndex,
  inspectZoom,
  quality,
  onFrontIndexChange,
}: {
  products: CatalogProduct[];
  mode: OrbitViewMode;
  targetOrbitAzimuth: number;
  selectedIndex: number;
  inspectZoom: number;
  quality: QualitySettings;
  onFrontIndexChange: (idx: number) => void;
}) {
  const { camera, size } = useThree();
  const currentAzimuth = useRef(targetOrbitAzimuth);
  const currentCamPos = useRef(new THREE.Vector3(0, 3.1, 9.9));
  const currentLookAt = useRef(new THREE.Vector3(0, 1.05, 0));
  const lastFrontIdx = useRef(-1);

  const stageKeySpotRef = useRef<THREE.SpotLight>(null);
  const stageRimLightRef = useRef<THREE.PointLight>(null);
  const ambientHemiRef = useRef<THREE.HemisphereLight>(null);

  const keyTargetObj = useMemo(() => {
    const o = new THREE.Object3D();
    o.position.set(0, 1.0, ORBIT_RADIUS);
    return o;
  }, []);

  const desiredCam = useMemo(() => new THREE.Vector3(), []);
  const desiredLook = useMemo(() => new THREE.Vector3(), []);
  const radialDir = useMemo(() => new THREE.Vector3(), []);
  const rightDir = useMemo(() => new THREE.Vector3(), []);
  const worldUp = useMemo(() => new THREE.Vector3(0, 1, 0), []);
  const rimColorObj = useMemo(() => new THREE.Color('#26C6DA'), []);

  useFrame((_, delta) => {
    const reduced = detectReducedMotion();
    const damp = reduced || delta > 0.2 ? 1.0 : 1 - Math.exp(-delta * 5.8);
    const persp = camera as THREE.PerspectiveCamera;
    const isPortrait = size.width < 768;

    currentAzimuth.current += shortestAngleDelta(currentAzimuth.current, targetOrbitAzimuth) * damp;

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
    const remainingArc = Math.abs(shortestAngleDelta(currentAzimuth.current, targetOrbitAzimuth));
    if (remainingArc < 0.24 && bestIdx !== lastFrontIdx.current) {
      lastFrontIdx.current = bestIdx;
      onFrontIndexChange(bestIdx);
    }

    const activeIdx = mode === 'overview' ? bestIdx : selectedIndex;
    const activeProduct = products[activeIdx] ?? products[0];
    const [sx, , sz] = getOrbitStageWorldPos(activeIdx, total);
    const prodCenterY = activeProduct.orbitPlinthHeight + activeProduct.orbitProductScale * 0.44;

    if (mode === 'overview') {
      const overviewDist = isPortrait ? 12.6 : 10.35;
      const overviewY = isPortrait ? 3.85 : 3.22;
      desiredCam.set(
        Math.sin(currentAzimuth.current) * overviewDist,
        overviewY,
        Math.cos(currentAzimuth.current) * overviewDist
      );
      desiredLook.set(0, isPortrait ? -0.18 : 0.68, 0);
      persp.fov = THREE.MathUtils.lerp(persp.fov, isPortrait ? 46 : 40, damp);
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
            ? 3.55
            : 2.88;

      if (isPortrait) {
        desiredCam
          .set(sx, prodCenterY + 0.36, sz)
          .addScaledVector(radialDir, baseFocusDist * 1.24);
        desiredLook.set(sx, prodCenterY - (mode === 'focus' ? 0.44 : 0.04), sz);
        persp.fov = THREE.MathUtils.lerp(persp.fov, 44, damp);
      } else {
        const lateralShift = mode === 'focus' ? (isWideStage ? 0.84 : 0.70) : 0.0;
        desiredCam
          .set(sx, prodCenterY + (mode === 'inspect360' ? 0.22 : 0.34), sz)
          .addScaledVector(radialDir, baseFocusDist)
          .addScaledVector(rightDir, mode === 'focus' ? 0.36 : 0.06);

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

    keyTargetObj.position.lerp(new THREE.Vector3(sx, prodCenterY, sz), damp);
    keyTargetObj.updateMatrixWorld();

    if (stageKeySpotRef.current) {
      stageKeySpotRef.current.position.lerp(
        new THREE.Vector3(sx * 1.32, prodCenterY + 2.8, sz * 1.32),
        damp
      );
      stageKeySpotRef.current.intensity = THREE.MathUtils.lerp(
        stageKeySpotRef.current.intensity,
        mode === 'overview' ? 3.8 : 5.2,
        damp
      );
    }

    rimColorObj.set(activeProduct.orbitRimHex);
    if (stageRimLightRef.current) {
      stageRimLightRef.current.position.lerp(
        new THREE.Vector3(sx * 0.72, prodCenterY + 0.98, sz * 0.72),
        damp
      );
      stageRimLightRef.current.color.lerp(rimColorObj, damp);
      stageRimLightRef.current.intensity = THREE.MathUtils.lerp(
        stageRimLightRef.current.intensity,
        mode === 'overview' ? 2.4 : 3.8,
        damp
      );
    }

    if (ambientHemiRef.current) {
      ambientHemiRef.current.intensity = THREE.MathUtils.lerp(
        ambientHemiRef.current.intensity,
        mode === 'overview' ? 1.15 : 0.88,
        damp
      );
    }
  });

  return (
    <group name="orbit-lighting-rig">
      <primitive object={keyTargetObj} />

      <Environment
        files="/hdri/studio_small_09_1k.hdr"
        environmentIntensity={quality.envIntensity * 1.25}
      />

      <hemisphereLight ref={ambientHemiRef} args={['#E9EDF5', '#2A354B', 1.15]} />

      {/* Primary Overhead Gallery Daylight Key */}
      <directionalLight
        position={[5.5, 9.6, 6.5]}
        color="#F4F7FC"
        intensity={2.95}
        castShadow={quality.shadows}
        shadow-mapSize-width={quality.shadowMapSize}
        shadow-mapSize-height={quality.shadowMapSize}
        shadow-camera-near={1}
        shadow-camera-far={26}
        shadow-camera-left={-8.5}
        shadow-camera-right={8.5}
        shadow-camera-top={8.5}
        shadow-camera-bottom={-8.5}
        shadow-bias={-0.0004}
      />

      {/* Opposite Architectural Fill so Neighboring & Rear Stages Stay Crisp & Readable */}
      <directionalLight position={[-6.2, 6.8, -5.8]} color="#DCE5F5" intensity={1.55} />

      {/* Central Architectural Core Illumination */}
      <pointLight position={[0, 2.1, 0]} color="#DCE7FA" intensity={2.6} distance={15} decay={1.4} />

      {/* Active Stage Sculpting Key */}
      <spotLight
        ref={stageKeySpotRef}
        position={[0, 3.8, 7.2]}
        target={keyTargetObj}
        color="#F4F7FC"
        intensity={4.0}
        distance={12}
        angle={0.76}
        penumbra={0.88}
        decay={1.3}
      />

      {/* Product-Specific Controlled Rim Accent */}
      <pointLight
        ref={stageRimLightRef}
        position={[0, 1.8, 4.2]}
        color="#26C6DA"
        intensity={2.6}
        distance={7.2}
        decay={1.45}
      />
    </group>
  );
}

function SpatialOrbitWorld({
  products,
  mountedCount,
  mode,
  targetOrbitAzimuth,
  selectedIndex,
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
  targetOrbitAzimuth: number;
  selectedIndex: number;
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
      color: '#232D40',
      map: textures.pietraMarbleColor,
      normalMap: textures.stoneNormal,
      normalScale: new THREE.Vector2(0.12, 0.12),
      roughness: 0.46,
      metalness: 0.14,
      envMapIntensity: 0.74,
    });
    const frost = new THREE.MeshStandardMaterial({
      color: '#E9EDF5',
      map: textures.travertineColor,
      normalMap: textures.stoneNormal,
      normalScale: new THREE.Vector2(0.10, 0.10),
      roughness: 0.42,
      metalness: 0.06,
      envMapIntensity: 0.84,
    });
    const indigo = new THREE.MeshStandardMaterial({
      color: '#30394B',
      normalMap: textures.anodizedMicroNormal,
      normalScale: new THREE.Vector2(0.06, 0.06),
      roughness: 0.42,
      metalness: 0.28,
      envMapIntensity: 0.80,
    });
    const titanium = new THREE.MeshStandardMaterial({
      color: '#DCE3F0',
      normalMap: textures.brushedAlloyNormal,
      roughnessMap: textures.brushedAlloyRoughness,
      roughness: 0.24,
      metalness: 0.88,
      envMapIntensity: 1.18,
    });
    const shadow = new THREE.MeshBasicMaterial({
      map: textures.contactShadowDisc,
      transparent: true,
      opacity: 0.68,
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

  const activeProd = products[selectedIndex] ?? products[0];

  return (
    <>
      <color attach="background" args={['#141D2E']} />
      <fog attach="fog" args={['#141D2E', 23.0, 48.0]} />

      <OrbitDiagnosticsProbe />

      <OrbitCameraAndLightingDirector
        products={products}
        mode={mode}
        targetOrbitAzimuth={targetOrbitAzimuth}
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

      {products.slice(0, mountedCount).map((prod, idx) => (
        <OrbitProductStageNode
          key={prod.id}
          product={prod}
          stageIndex={idx}
          totalStages={products.length}
          finish={selectedFinishes[prod.id] ?? prod.defaultFinish}
          textures={textures}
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
  selectedFinishes,
  onSelectFinish,
  onAddToBag,
  onNavigateProduct,
  onNavigateHomeStop,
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

  const [mountedCount, setMountedCount] = useState(() => Math.min(3, orbitProducts.length));
  useEffect(() => {
    if (mountedCount >= orbitProducts.length) return;
    const raf = requestAnimationFrame(() => {
      setMountedCount((c) => Math.min(orbitProducts.length, c + 1));
    });
    return () => cancelAnimationFrame(raf);
  }, [mountedCount, orbitProducts.length]);

  const [mode, setMode] = useState<OrbitViewMode>('overview');
  const [targetAzimuth, setTargetAzimuth] = useState<number>(0);
  const [savedOverviewAzimuth, setSavedOverviewAzimuth] = useState<number>(0);
  const [frontIndex, setFrontIndex] = useState<number>(0);
  const [selectedIndex, setSelectedIndex] = useState<number>(0);
  const [hoveredProductId, setHoveredProductId] = useState<string | null>(null);

  const [inspectYaw, setInspectYaw] = useState(0);
  const [inspectPitch, setInspectPitch] = useState(0);
  const [inspectZoom, setInspectZoom] = useState(1.0);

  const [compareIds, setCompareIds] = useState<string[]>([]);
  const [isCompareOpen, setIsCompareOpen] = useState(false);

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
      if (mode === 'overview') {
        setSavedOverviewAzimuth(getOrbitStageAngle(clamped, orbitProducts.length));
      }
      setFrontIndex(clamped);
      setSelectedIndex(clamped);
      setTargetAzimuth(getOrbitStageAngle(clamped, orbitProducts.length));
      setInspectYaw(0);
      setInspectPitch(0);
      setInspectZoom(1.0);
      setMode('focus');
      installationSound.triggerUiTick(720);
    },
    [mode, orbitProducts.length]
  );

  const handleReturnToOrbit = useCallback(() => {
    setTargetAzimuth(savedOverviewAzimuth);
    setInspectYaw(0);
    setInspectPitch(0);
    setInspectZoom(1.0);
    setMode('overview');
    installationSound.triggerUiTick(560);
  }, [savedOverviewAzimuth]);

  const stepOrbitStation = useCallback(
    (dir: 1 | -1) => {
      const total = orbitProducts.length;
      const baseIdx = mode === 'overview' ? frontIndex : selectedIndex;
      const nextIdx = (baseIdx + dir + total) % total;
      const nextAng = getOrbitStageAngle(nextIdx, total);
      setTargetAzimuth(nextAng);
      setSavedOverviewAzimuth(nextAng);
      setFrontIndex(nextIdx);
      setSelectedIndex(nextIdx);
      setInspectYaw(0);
      setInspectPitch(0);
      setInspectZoom(1.0);
      installationSound.triggerUiTick(640);
    },
    [frontIndex, mode, orbitProducts.length, selectedIndex]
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
  const compatibleNames = focusedProduct.compatibleIds
    .map((id) => PRODUCT_MAP[id]?.shortTitle)
    .filter(Boolean)
    .join(' · ');
  const compareProducts = compareIds
    .map((id) => CATALOG_PRODUCTS.find((p) => p.id === id))
    .filter((p): p is CatalogProduct => Boolean(p));

  return (
    <main
      data-testid="spatial-orbit-collections"
      data-orbit-mode={mode}
      aria-label="ALPHA Circular Spatial Collections"
      className="fixed inset-0 overflow-hidden bg-[#111827] text-[#E9EDF5] select-none"
    >
      {/* =====================================================================
          INTERACTIVE 3D CIRCULAR GALLERY VIEWPORT
          ===================================================================== */}
      <div
        data-testid="orbit-3d-viewport"
        className="absolute inset-0 z-0 cursor-grab active:cursor-grabbing"
        style={{ touchAction: 'none' }}
        onWheel={(e) => {
          if (mode === 'inspect360') {
            setInspectZoom((z) =>
              Math.max(0.74, Math.min(1.38, z + (e.deltaY > 0 ? 0.06 : -0.06)))
            );
          } else if (mode === 'overview') {
            setTargetAzimuth((az) => az + e.deltaY * 0.0014);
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
            setTargetAzimuth((az) => az - dx * 0.0055);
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
        <Canvas
          dpr={quality.dpr}
          shadows={quality.shadows}
          camera={{ position: [0, 3.08, 9.95], fov: 40, near: 0.05, far: 54 }}
          gl={{
            antialias: quality.antialias,
            powerPreference: 'high-performance',
            toneMapping: THREE.ACESFilmicToneMapping,
            toneMappingExposure: 1.18,
          }}
        >
          <Suspense fallback={null}>
            <SpatialOrbitWorld
              products={orbitProducts}
              mountedCount={mountedCount}
              mode={mode}
              targetOrbitAzimuth={targetAzimuth}
              selectedIndex={selectedIndex}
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
      </div>

      {/* =====================================================================
          LAYER 1 & 2: OVERVIEW & DISCOVER SPATIAL OVERLAY
          ===================================================================== */}
      {mode === 'overview' && discoverProduct && (
        <>
          <div className="pointer-events-none fixed top-20 left-5 z-20 max-w-md md:top-22 md:left-12">
            <div className="inline-flex items-center gap-2 rounded-full border border-[#E9EDF5]/14 bg-[#111827]/76 px-3.5 py-1 font-mono-tech text-[11.5px] text-[#26C6DA] backdrop-blur-md">
              <span className="h-2 w-2 rounded-full bg-[#4263FF]" aria-hidden="true" />
              <span>
                Circular Gallery · 0{orbitProducts.indexOf(discoverProduct) + 1} / 0
                {orbitProducts.length}
              </span>
            </div>
            <h1 className="font-editorial mt-2.5 text-[34px] leading-[0.96] tracking-[-0.02em] text-[#E9EDF5] md:text-[48px]">
              Engineered Objects in Orbit.
            </h1>
            <p className="mt-2 hidden max-w-[38ch] text-[14.5px] leading-[1.55] text-[#DCE3F0]/88 md:block">
              Drag or scroll around the circular exhibition ring. Select any architectural stage to inspect in 360°.
            </p>
          </div>

          <div className="pointer-events-none fixed inset-x-0 bottom-0 z-20 bg-gradient-to-t from-[#111827]/96 via-[#111827]/72 to-transparent px-5 pt-12 pb-6 md:px-12 md:pb-8">
            <div className="mx-auto flex max-w-[1620px] flex-col justify-between gap-5 md:flex-row md:items-end">
              <div className="pointer-events-auto max-w-xl">
                <div className="flex items-center gap-2.5 text-[13px] font-medium text-[#26C6DA]">
                  <span>{discoverProduct.categoryLabel}</span>
                  <span className="text-[#30394B]">·</span>
                  <span className="font-mono-tech text-[12px] text-[#AEB8CA]">
                    {discoverProduct.sku}
                  </span>
                </div>

                <div className="mt-1 flex flex-wrap items-baseline gap-4">
                  <h2
                    data-testid="orbit-discover-name"
                    className="alpha-product-title text-[30px] text-[#E9EDF5] md:text-[42px]"
                  >
                    {discoverProduct.name}
                  </h2>
                  <span className="text-[22px] font-semibold tabular-nums text-[#DCE3F0] md:text-[26px]">
                    {formatUsd(discoverProduct.price)}
                  </span>
                </div>

                <p className="mt-1.5 max-w-[48ch] text-[15px] leading-[1.55] text-[#AEB8CA]">
                  {discoverProduct.positioningStatement}
                </p>

                <div className="mt-4 flex flex-wrap items-center gap-3">
                  <button
                    type="button"
                    data-testid="orbit-enter-stage-btn"
                    onClick={() => handleSelectStage(orbitProducts.indexOf(discoverProduct))}
                    className="rounded-xl bg-[#4263FF] px-6 py-2.5 text-[14px] font-semibold text-white shadow-[0_8px_24px_rgba(66,99,255,0.36)] transition-colors hover:bg-[#5472FF]"
                  >
                    Focus Stage →
                  </button>
                  <button
                    type="button"
                    onClick={() => onNavigateProduct(discoverProduct.id)}
                    className="inline-flex items-center gap-1 rounded-xl border border-[#30394B] bg-[#182236]/90 px-4 py-2.5 text-[13.5px] font-medium text-[#E9EDF5] transition-colors hover:border-[#26C6DA] hover:text-[#26C6DA]"
                  >
                    <span>Full Exhibition</span>
                    <ArrowUpRight className="h-3.5 w-3.5" />
                  </button>
                </div>
              </div>

              <div className="pointer-events-auto flex flex-col items-start gap-3.5 md:items-end">
                <div
                  className="flex items-center gap-1 rounded-full border border-[#30394B] bg-[#141D2E]/90 px-2.5 py-1.5 backdrop-blur-md"
                  role="tablist"
                  aria-label="Orbit Product Stages"
                >
                  {orbitProducts.map((prod, idx) => {
                    const isFront = orbitProducts.indexOf(discoverProduct) === idx;
                    const compactLabel =
                      prod.id === 'alpha-iso-dock' ? 'Iso-Dock' : prod.shortTitle;
                    return (
                      <button
                        key={prod.id}
                        type="button"
                        role="tab"
                        aria-selected={isFront}
                        aria-label={`Orbit to ${prod.name}`}
                        data-testid={`orbit-station-${prod.id}`}
                        onClick={() => {
                          const ang = getOrbitStageAngle(idx, orbitProducts.length);
                          setTargetAzimuth(ang);
                          setSavedOverviewAzimuth(ang);
                          setFrontIndex(idx);
                          setSelectedIndex(idx);
                          installationSound.triggerUiTick(620);
                        }}
                        onDoubleClick={() => handleSelectStage(idx)}
                        className={`flex items-center gap-1.5 rounded-full px-2 py-1 text-[11.5px] font-medium whitespace-nowrap transition-all ${
                          isFront
                            ? 'bg-[#4263FF] text-white'
                            : 'text-[#AEB8CA] hover:text-[#E9EDF5]'
                        }`}
                      >
                        <span
                          className={`h-1.5 w-1.5 rounded-full ${
                            isFront ? 'bg-[#C9EF69]' : 'bg-[#AEB8CA]/60'
                          }`}
                        />
                        <span className="hidden xl:inline">{compactLabel}</span>
                      </button>
                    );
                  })}
                </div>

                <div className="flex items-center gap-2.5 text-[13px] font-medium text-[#E9EDF5]">
                  <button
                    type="button"
                    data-testid="orbit-prev-btn"
                    onClick={() => stepOrbitStation(-1)}
                    className="inline-flex items-center gap-2 rounded-xl border border-[#30394B] bg-[#182236]/90 px-4 py-2 transition-colors hover:border-[#26C6DA] hover:text-[#26C6DA]"
                  >
                    <ArrowLeft className="h-3.5 w-3.5" />
                    <span>Prev Stage</span>
                  </button>
                  <button
                    type="button"
                    data-testid="orbit-next-btn"
                    onClick={() => stepOrbitStation(1)}
                    className="inline-flex items-center gap-2 rounded-xl border border-[#30394B] bg-[#182236]/90 px-4 py-2 transition-colors hover:border-[#26C6DA] hover:text-[#26C6DA]"
                  >
                    <span>Next Stage</span>
                    <ArrowRight className="h-3.5 w-3.5" />
                  </button>
                </div>
              </div>
            </div>
          </div>
        </>
      )}

      {/* =====================================================================
          LAYER 3: FOCUSED STAGE EXHIBITION SHEET & 360° PRODUCT INSPECTION
          ===================================================================== */}
      {mode !== 'overview' && (
        <>
          <div className="pointer-events-auto fixed top-20 left-5 z-30 flex flex-wrap items-center gap-2.5 md:top-22 md:left-12">
            <button
              type="button"
              data-testid="return-to-orbit-btn"
              onClick={handleReturnToOrbit}
              className="inline-flex items-center gap-2 rounded-xl border border-[#30394B] bg-[#141D2E]/92 px-4 py-2 text-[13.5px] font-medium text-[#E9EDF5] backdrop-blur-md transition-colors hover:border-[#26C6DA] hover:text-[#26C6DA]"
            >
              <ArrowLeft className="h-4 w-4" />
              <span>Return to Orbit</span>
            </button>

            <div className="hidden items-center gap-1 rounded-xl border border-[#30394B] bg-[#141D2E]/88 px-2 py-1 text-[12.5px] text-[#AEB8CA] backdrop-blur-md sm:flex">
              <button
                type="button"
                aria-label="Previous stage in orbit"
                onClick={() => stepOrbitStation(-1)}
                className="px-2.5 py-1 transition-colors hover:text-[#E9EDF5]"
              >
                ← Prev
              </button>
              <span className="font-mono-tech text-[11.5px] text-[#26C6DA]">
                0{selectedIndex + 1} / 0{orbitProducts.length}
              </span>
              <button
                type="button"
                aria-label="Next stage in orbit"
                onClick={() => stepOrbitStation(1)}
                className="px-2.5 py-1 transition-colors hover:text-[#E9EDF5]"
              >
                Next →
              </button>
            </div>
          </div>

          {mode === 'focus' ? (
            <>
              <div
                aria-hidden="true"
                className="alpha-editorial-field-right pointer-events-none fixed inset-y-0 right-0 z-10 hidden w-[50vw] md:block"
              />

              <div className="pointer-events-auto fixed bottom-8 left-5 z-20 hidden items-center gap-3 md:left-12 md:flex">
                <button
                  type="button"
                  data-testid="enter-360-inspect-btn"
                  onClick={() => {
                    setMode('inspect360');
                    installationSound.triggerUiTick(740);
                  }}
                  className="inline-flex items-center gap-2 rounded-xl border border-[#26C6DA]/55 bg-[#111827]/86 px-4 py-2 text-[12.5px] font-medium text-[#26C6DA] backdrop-blur-md transition-colors hover:bg-[#26C6DA]/14 hover:text-[#E9EDF5]"
                >
                  <Rotate3d className="h-4 w-4" />
                  <span>Inspect 360° Stage</span>
                </button>
                <span className="rounded-full border border-[#E9EDF5]/12 bg-[#111827]/76 px-3.5 py-1.5 font-mono-tech text-[11px] text-[#AEB8CA] backdrop-blur-md">
                  Or drag product directly
                </span>
              </div>

              <aside
                data-testid={`orbit-stage-editorial-${focusedProduct.id}`}
                aria-label={focusedProduct.name}
                className="pointer-events-auto fixed inset-x-0 bottom-0 z-20 max-h-[56vh] overflow-y-auto bg-gradient-to-t from-[#111827] via-[#111827]/96 to-transparent px-5 pt-6 pb-6 md:inset-y-0 md:right-0 md:left-auto md:flex md:max-h-none md:w-[42%] md:max-w-[580px] md:flex-col md:justify-center md:bg-none md:pr-12 md:pl-4"
              >
                <div className="rounded-2xl border border-[#30394B]/90 bg-[#141D2E]/90 p-5 shadow-[0_24px_64px_rgba(5,9,18,0.62)] backdrop-blur-xl md:p-7">
                  {/* 1. Category & SKU */}
                  <div className="flex items-center justify-between gap-3">
                    <div className="inline-flex items-center gap-2">
                      <span className="h-2 w-2 rounded-full bg-[#4263FF]" aria-hidden="true" />
                      <span className="text-[13.5px] font-medium text-[#26C6DA]">
                        {focusedProduct.categoryLabel}
                      </span>
                    </div>
                    <span className="font-mono-tech text-[11.5px] text-[#AEB8CA]">
                      {focusedProduct.sku}
                    </span>
                  </div>

                  {/* 2. Strong, Unmistakable General Sans Product Name */}
                  <h2
                    data-testid="orbit-focused-product-name"
                    className="alpha-product-title mt-2 text-[28px] text-[#E9EDF5] md:text-[38px]"
                  >
                    {focusedProduct.name}
                  </h2>

                  {/* 3. Prominent Positioning Statement */}
                  <p className="alpha-positioning-line mt-2 text-[15.5px] text-[#DCE3F0] md:text-[18px]">
                    {focusedProduct.positioningStatement}
                  </p>

                  {/* 4. Readable Description */}
                  <p className="mt-2.5 text-[14.5px] leading-[1.6] text-[#AEB8CA] md:text-[15px]">
                    {focusedProduct.description}
                  </p>

                  {/* 5. Key Benefit Modules */}
                  <div className="mt-4 hidden grid-cols-3 gap-2.5 sm:grid">
                    {focusedProduct.keyBenefits.map((b) => (
                      <div
                        key={b.title}
                        className="rounded-xl border border-[#30394B] bg-[#182338] p-3"
                      >
                        <p className="font-mono-tech text-[12px] font-medium text-[#26C6DA]">
                          {b.metric}
                        </p>
                        <p className="mt-1 text-[13px] font-semibold leading-tight text-[#E9EDF5]">
                          {b.title}
                        </p>
                      </div>
                    ))}
                  </div>

                  {/* 6. Finish Swatches + System Compatibility */}
                  <div className="mt-4 flex flex-wrap items-center justify-between gap-3 border-t border-[#30394B] pt-3.5">
                    <div className="flex items-center gap-3">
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
                                  ? 'scale-120 ring-2 ring-[#26C6DA] ring-offset-2 ring-offset-[#141D2E]'
                                  : 'opacity-80 hover:opacity-100'
                              }`}
                              style={{ backgroundColor: sw.chassisHex }}
                            />
                          );
                        })}
                      </div>
                      <div>
                        <span className="block text-[13.5px] font-medium text-[#E9EDF5]">
                          {activeSwatch.name}
                        </span>
                        <span className="hidden font-mono-tech text-[11px] text-[#AEB8CA] md:block">
                          {compatibleNames
                            ? `Pairs with ${compatibleNames}`
                            : activeSwatch.materialNote}
                        </span>
                      </div>
                    </div>
                  </div>

                  {/* 7. Price & Electric Blue Primary Action */}
                  <div className="mt-4 flex flex-wrap items-center justify-between gap-4 border-t border-[#30394B] pt-4">
                    <span
                      data-testid="orbit-focused-product-price"
                      className="text-[26px] font-semibold tracking-[-0.025em] tabular-nums text-[#E9EDF5] md:text-[32px]"
                    >
                      {formatUsd(focusedProduct.price)}
                    </span>

                    <div className="flex flex-wrap items-center gap-2.5">
                      <button
                        type="button"
                        data-testid="orbit-reserve-btn"
                        onClick={() => {
                          installationSound.triggerUiTick(760);
                          onAddToBag(focusedProduct.id, activeFinish);
                        }}
                        className="rounded-xl bg-[#4263FF] px-6 py-2.5 text-[14px] font-semibold text-white shadow-[0_8px_24px_rgba(66,99,255,0.36)] transition-colors hover:bg-[#5472FF] md:px-7 md:py-3"
                      >
                        Reserve
                      </button>

                      <button
                        type="button"
                        data-testid="orbit-product-details-btn"
                        onClick={() => onNavigateProduct(focusedProduct.id)}
                        className="inline-flex items-center gap-1 rounded-xl border border-[#30394B] bg-[#182338] px-4 py-2.5 text-[13.5px] font-medium text-[#E9EDF5] transition-colors hover:border-[#26C6DA] hover:text-[#26C6DA] md:py-3"
                      >
                        <span>Product Details</span>
                        <ArrowUpRight className="h-3.5 w-3.5" />
                      </button>

                      <button
                        type="button"
                        onClick={() => toggleCompare(focusedProduct.id)}
                        className="inline-flex items-center gap-1.5 px-2 py-2 text-[13px] font-medium text-[#AEB8CA] transition-colors hover:text-[#E9EDF5]"
                      >
                        {compareIds.includes(focusedProduct.id) ? (
                          <>
                            <Check className="h-3.5 w-3.5 text-[#C9EF69]" />
                            <span className="text-[#C9EF69]">Compared</span>
                          </>
                        ) : (
                          <span>+ Compare</span>
                        )}
                      </button>
                    </div>
                  </div>

                  {focusedProduct.inListeningRoom &&
                    typeof focusedProduct.listeningRoomStopIndex === 'number' && (
                      <div className="mt-3.5 hidden border-t border-[#30394B]/70 pt-3 md:block">
                        <button
                          type="button"
                          onClick={() => onNavigateHomeStop(focusedProduct.listeningRoomStopIndex)}
                          className="inline-flex items-center gap-2 text-[13px] font-medium text-[#26C6DA] transition-colors hover:text-[#E9EDF5]"
                        >
                          <Sparkles className="h-3.5 w-3.5" />
                          <span>View installed inside Architectural Listening Space →</span>
                        </button>
                      </div>
                    )}
                </div>
              </aside>
            </>
          ) : (
            <div
              data-testid="orbit-360-hud"
              className="pointer-events-none fixed inset-x-0 bottom-0 z-20 bg-gradient-to-t from-[#111827]/96 via-[#111827]/60 to-transparent px-6 pt-12 pb-8 md:px-12"
            >
              <div className="mx-auto flex max-w-[1560px] flex-wrap items-end justify-between gap-6">
                <div className="pointer-events-auto">
                  <p className="font-mono-tech text-[11.5px] text-[#26C6DA]">
                    360° Stage Inspection · Drag to rotate · Scroll to zoom
                  </p>
                  <h2 className="alpha-product-title mt-1 text-[30px] text-[#E9EDF5] md:text-[38px]">
                    {focusedProduct.name} — {activeSwatch.name}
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
                              ? 'scale-120 ring-2 ring-[#26C6DA] ring-offset-2 ring-offset-[#111827]'
                              : 'opacity-80'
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
                    className="rounded-xl border border-[#30394B] bg-[#182236] px-4 py-2 text-[13.5px] font-medium text-[#E9EDF5] hover:border-[#26C6DA]"
                  >
                    Reset Angle
                  </button>

                  <button
                    type="button"
                    data-testid="exit-360-inspect-btn"
                    onClick={() => setMode('focus')}
                    className="rounded-xl bg-[#4263FF] px-5 py-2 text-[13.5px] font-semibold text-white hover:bg-[#5472FF]"
                  >
                    Exhibition Sheet
                  </button>
                </div>
              </div>
            </div>
          )}
        </>
      )}

      {compareIds.length > 0 && (
        <div className="pointer-events-auto fixed right-6 bottom-6 z-30 md:right-12 md:bottom-8">
          <button
            type="button"
            data-testid="open-compare-sheet-btn"
            onClick={() => setIsCompareOpen(true)}
            className="rounded-xl border border-[#26C6DA]/60 bg-[#141D2E] px-5 py-2.5 text-[13.5px] font-semibold text-[#E9EDF5] shadow-[0_12px_32px_rgba(6,10,20,0.5)] transition-colors hover:bg-[#1B273E]"
          >
            Compare ({compareIds.length})
          </button>
        </div>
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
