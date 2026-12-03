import { Suspense, useCallback, useEffect, useMemo, useRef, useState } from 'react';
import * as THREE from 'three';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import { Environment, useGLTF } from '@react-three/drei';
import { ArrowLeft, ArrowRight, Check, Rotate3d, Sparkles } from 'lucide-react';
import {
  CATALOG_PRODUCTS,
  CatalogProduct,
  FINISH_SWATCHES,
  FinishId,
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
        // Ignore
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
 * Single Unified Spatial Camera & Stage Lighting Controller for `/collections` (Part D3-D5 & Part F).
 * Zero duplicate camera controllers — smoothly transitions between:
 *  - `overview`: Elevated wide 3D circular gallery framing the central anchor + surrounding stages
 *  - `focus`:    Sculpted stage framing keeping neighboring stages visible in depth + lateral room for editorial
 *  - `inspect360`: Intimate 360-degree studio inspection framing on the selected architectural stage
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
  const currentCamPos = useRef(new THREE.Vector3(0, 3.85, 13.8));
  const currentLookAt = useRef(new THREE.Vector3(0, 1.15, 0));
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
  const rimColorObj = useMemo(() => new THREE.Color('#50D9E8'), []);

  useFrame((_, delta) => {
    const reduced = detectReducedMotion();
    const damp = reduced || delta > 0.2 ? 1.0 : 1 - Math.exp(-delta * 5.8);
    const persp = camera as THREE.PerspectiveCamera;
    const isPortrait = size.width < 768;

    currentAzimuth.current += shortestAngleDelta(currentAzimuth.current, targetOrbitAzimuth) * damp;

    // Determine which stage is closest to the camera's current azimuth in Overview mode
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
    if (bestIdx !== lastFrontIdx.current) {
      lastFrontIdx.current = bestIdx;
      onFrontIndexChange(bestIdx);
    }

    const activeIdx = mode === 'overview' ? bestIdx : selectedIndex;
    const activeProduct = products[activeIdx] ?? products[0];
    const [sx, , sz] = getOrbitStageWorldPos(activeIdx, total);
    const prodCenterY = activeProduct.orbitPlinthHeight + activeProduct.orbitProductScale * 0.44;

    if (mode === 'overview') {
      const overviewDist = isPortrait ? 16.4 : 13.6;
      const overviewY = isPortrait ? 4.45 : 3.72;
      desiredCam.set(
        Math.sin(currentAzimuth.current) * overviewDist,
        overviewY,
        Math.cos(currentAzimuth.current) * overviewDist
      );
      desiredLook.set(0, isPortrait ? 0.85 : 1.18, 0);
      persp.fov = THREE.MathUtils.lerp(persp.fov, isPortrait ? 45 : 38.5, damp);
    } else {
      const stageAng = getOrbitStageAngle(selectedIndex, total);
      radialDir.set(Math.sin(stageAng), 0, Math.cos(stageAng)).normalize();
      rightDir.crossVectors(worldUp, radialDir).normalize(); // Points right from camera's perspective facing stage

      const isWideStage =
        activeProduct.id === 'alpha-arc-atmos' || activeProduct.id === 'alpha-studio-duo';
      const baseFocusDist =
        mode === 'inspect360'
          ? (isWideStage ? 3.05 : 2.35) * inspectZoom
          : isWideStage
            ? 3.85
            : 3.15;

      if (isPortrait) {
        desiredCam
          .set(sx, prodCenterY + 0.38, sz)
          .addScaledVector(radialDir, baseFocusDist * 1.28);
        desiredLook.set(sx, prodCenterY - (mode === 'focus' ? 0.50 : 0.04), sz);
        persp.fov = THREE.MathUtils.lerp(persp.fov, 44, damp);
      } else {
        // Shift lookAt to the right in Stage Focus so the 3D stage sits cleanly on the left 54% of the screen!
        const lateralShift = mode === 'focus' ? (isWideStage ? 0.92 : 0.78) : 0.0;
        desiredCam
          .set(sx, prodCenterY + (mode === 'inspect360' ? 0.24 : 0.38), sz)
          .addScaledVector(radialDir, baseFocusDist)
          .addScaledVector(rightDir, mode === 'focus' ? 0.42 : 0.08);

        desiredLook
          .set(sx, prodCenterY - 0.04, sz)
          .addScaledVector(rightDir, lateralShift);
        persp.fov = THREE.MathUtils.lerp(persp.fov, mode === 'inspect360' ? 33 : 36, damp);
      }
    }

    currentCamPos.current.lerp(desiredCam, damp);
    currentLookAt.current.lerp(desiredLook, damp);

    persp.position.copy(currentCamPos.current);
    persp.lookAt(currentLookAt.current);
    persp.updateProjectionMatrix();

    // Update sculpted stage spotlight & colored rim light to illuminate the active/focused stage!
    keyTargetObj.position.lerp(new THREE.Vector3(sx, prodCenterY, sz), damp);
    keyTargetObj.updateMatrixWorld();

    if (stageKeySpotRef.current) {
      stageKeySpotRef.current.position.lerp(
        new THREE.Vector3(sx * 1.28, prodCenterY + 2.65, sz * 1.28),
        damp
      );
      stageKeySpotRef.current.intensity = THREE.MathUtils.lerp(
        stageKeySpotRef.current.intensity,
        mode === 'overview' ? 3.2 : 4.8,
        damp
      );
    }

    rimColorObj.set(activeProduct.orbitRimHex);
    if (stageRimLightRef.current) {
      stageRimLightRef.current.position.lerp(
        new THREE.Vector3(sx * 0.74, prodCenterY + 0.95, sz * 0.74),
        damp
      );
      stageRimLightRef.current.color.lerp(rimColorObj, damp);
      stageRimLightRef.current.intensity = THREE.MathUtils.lerp(
        stageRimLightRef.current.intensity,
        mode === 'overview' ? 2.1 : 3.6,
        damp
      );
    }

    if (ambientHemiRef.current) {
      ambientHemiRef.current.intensity = THREE.MathUtils.lerp(
        ambientHemiRef.current.intensity,
        mode === 'overview' ? 0.68 : 0.46,
        damp
      );
    }
  });

  return (
    <group name="orbit-lighting-rig">
      <primitive object={keyTargetObj} />

      <Environment
        files="/hdri/studio_small_09_1k.hdr"
        environmentIntensity={quality.envIntensity * 1.08}
      />

      <hemisphereLight ref={ambientHemiRef} args={['#CFD9F2', '#131C42', 0.68]} />

      {/* Architectural Overhead Rotunda Key */}
      <directionalLight
        position={[5.5, 9.2, 6.5]}
        color="#DCE6FA"
        intensity={2.15}
        castShadow={quality.shadows}
        shadow-mapSize-width={quality.shadowMapSize}
        shadow-mapSize-height={quality.shadowMapSize}
        shadow-camera-near={1}
        shadow-camera-far={26}
        shadow-camera-left={-9.5}
        shadow-camera-right={9.5}
        shadow-camera-top={9.5}
        shadow-camera-bottom={-9.5}
        shadow-bias={-0.0004}
      />

      {/* Central Architectural Core Glow Illuminating Surrounding Stages */}
      <pointLight position={[0, 2.35, 0]} color="#405CFF" intensity={2.45} distance={13.5} decay={1.55} />

      {/* Dedicated Active Stage Sculpting Key */}
      <spotLight
        ref={stageKeySpotRef}
        position={[0, 3.8, 8.2]}
        target={keyTargetObj}
        color="#EEF2FA"
        intensity={3.4}
        distance={11}
        angle={0.72}
        penumbra={0.88}
        decay={1.4}
      />

      {/* Dedicated Product-Specific Colored Rim Light */}
      <pointLight
        ref={stageRimLightRef}
        position={[0, 1.8, 4.6]}
        color="#50D9E8"
        intensity={2.4}
        distance={6.8}
        decay={1.55}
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
      color: '#141D40',
      map: textures.pietraMarbleColor,
      normalMap: textures.stoneNormal,
      normalScale: new THREE.Vector2(0.18, 0.18),
      roughness: 0.44,
      metalness: 0.22,
      envMapIntensity: 0.72,
    });
    const frost = new THREE.MeshStandardMaterial({
      color: '#D6E0F2',
      map: textures.travertineColor,
      normalMap: textures.stoneNormal,
      normalScale: new THREE.Vector2(0.14, 0.14),
      roughness: 0.34,
      metalness: 0.15,
      envMapIntensity: 0.76,
    });
    const indigo = new THREE.MeshPhysicalMaterial({
      color: '#223270',
      normalMap: textures.anodizedMicroNormal,
      roughnessMap: textures.anodizedRoughness,
      normalScale: new THREE.Vector2(0.10, 0.10),
      roughness: 0.36,
      metalness: 0.72,
      clearcoat: 0.22,
      envMapIntensity: 0.88,
    });
    const titanium = new THREE.MeshStandardMaterial({
      color: '#95A3C4',
      normalMap: textures.brushedAlloyNormal,
      roughnessMap: textures.brushedAlloyRoughness,
      roughness: 0.26,
      metalness: 0.88,
      envMapIntensity: 0.96,
    });
    const shadow = new THREE.MeshBasicMaterial({
      map: textures.contactShadowDisc,
      transparent: true,
      opacity: 0.76,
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
      <color attach="background" args={['#10152B']} />
      <fog attach="fog" args={['#10152B', 14.8, 30.0]} />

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

  // Phase 6 Prototype Gate Support (`?orbitProto=3`) vs Phase 7 Full 8-Product Orbit
  const orbitProducts = useMemo(() => {
    if (typeof window !== 'undefined') {
      const proto = new URLSearchParams(window.location.search).get('orbitProto');
      if (proto === '3') {
        return [
          CATALOG_PRODUCTS[0], // Monolith 01 (Electric Ultramarine)
          CATALOG_PRODUCTS[2], // Arc Cinema Bar (Ceramic Frost)
          CATALOG_PRODUCTS[5], // Nomad Pro (Ion Cyan Alloy)
        ];
      }
    }
    return CATALOG_PRODUCTS;
  }, []);

  // Progressive staggered stage mounting for instant first-frame responsiveness (Part F)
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
      setSelectedIndex(nextIdx);
      setInspectYaw(0);
      setInspectPitch(0);
      setInspectZoom(1.0);
      installationSound.triggerUiTick(640);
    },
    [frontIndex, mode, orbitProducts.length, selectedIndex]
  );

  // Keyboard navigation around the 3D circular orbit + Escape to return to Orbit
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
  const activeSwatch = FINISH_SWATCHES[activeFinish];
  const conciseSpecsLine = focusedProduct.essentialSpecs.map((s) => s.value).join('  ·  ');
  const compareProducts = compareIds
    .map((id) => CATALOG_PRODUCTS.find((p) => p.id === id))
    .filter((p): p is CatalogProduct => Boolean(p));

  return (
    <main
      data-testid="spatial-orbit-collections"
      data-orbit-mode={mode}
      aria-label="ALPHA Circular Spatial Collections"
      className="fixed inset-0 overflow-hidden bg-[#10152B] text-[#E8ECF5] select-none"
    >
      {/* =====================================================================
          INTERACTIVE 3D CIRCULAR GALLERY VIEWPORT (Drag / Wheel / Touch Orbit)
          ===================================================================== */}
      <div
        data-testid="orbit-3d-viewport"
        className="absolute inset-0 z-0 cursor-grab active:cursor-grabbing"
        style={{ touchAction: 'none' }}
        onWheel={(e) => {
          if (mode === 'inspect360') {
            setInspectZoom((z) => Math.max(0.74, Math.min(1.38, z + (e.deltaY > 0 ? 0.06 : -0.06))));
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
            // Direct 360-degree product rotation on its architectural stage!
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
          camera={{ position: [0, 3.85, 13.8], fov: 38.5, near: 0.05, far: 42 }}
          gl={{
            antialias: quality.antialias,
            powerPreference: 'high-performance',
            toneMapping: THREE.ACESFilmicToneMapping,
            toneMappingExposure: 1.15,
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
          LAYER 1 & 2: OVERVIEW & DISCOVER SPATIAL OVERLAY (Default Entry View)
          ===================================================================== */}
      {mode === 'overview' && discoverProduct && (
        <>
          {/* Top-Left Spatial Title Statement (Restrained, Non-Boxy, Unobstructed 3D Center) */}
          <div className="pointer-events-none fixed top-20 left-6 z-20 max-w-md md:top-24 md:left-14">
            <div className="flex items-center gap-3">
              <span className="h-px w-7 bg-[#50D9E8]/80" aria-hidden="true" />
              <span className="font-spec text-[11.5px] tracking-[0.20em] uppercase text-[#50D9E8]">
                SPATIAL COLLECTIONS · 0{orbitProducts.indexOf(discoverProduct) + 1} / 0
                {orbitProducts.length}
              </span>
            </div>
            <h1 className="font-editorial mt-2 text-[38px] leading-[0.95] tracking-[-0.02em] text-[#E8ECF5] md:text-[54px]">
              The ALPHA Product Orbit.
            </h1>
            <p className="mt-2 hidden max-w-[36ch] text-[15px] leading-[1.55] text-[#9AA9CE] md:block">
              Drag, scroll, or step around the circular gallery. Select any architectural
              stage to focus and inspect in 360°.
            </p>
          </div>

          {/* Bottom Spatial Discovery Bar & Circular Station Selector */}
          <div className="pointer-events-none fixed inset-x-0 bottom-0 z-20 bg-gradient-to-t from-[#0B0F23]/92 via-[#0E132B]/58 to-transparent px-6 pt-16 pb-7 md:px-14 md:pb-10">
            <div className="mx-auto flex max-w-[1620px] flex-col justify-between gap-6 md:flex-row md:items-end">
              {/* Layer 2: Active Stage Discovery Identity */}
              <div className="pointer-events-auto max-w-xl">
                <p className="text-[13px] tracking-[0.06em] text-[#50D9E8]">
                  {discoverProduct.categoryLabel}
                </p>
                <div className="mt-1 flex flex-wrap items-baseline gap-4">
                  <h2
                    data-testid="orbit-discover-name"
                    className="font-editorial text-[34px] leading-none text-[#E8ECF5] md:text-[46px]"
                  >
                    {discoverProduct.name}
                  </h2>
                  <span className="font-sans-brand text-[20px] font-medium tabular-nums text-[#C8D3EC] md:text-[24px]">
                    {formatUsd(discoverProduct.price)}
                  </span>
                </div>
                <p className="mt-2 max-w-[46ch] text-[15px] leading-[1.55] text-[#BFCBE8]">
                  {discoverProduct.shortDiscoveryLine}
                </p>

                <div className="mt-4 flex flex-wrap items-center gap-4">
                  <button
                    type="button"
                    data-testid="orbit-enter-stage-btn"
                    onClick={() => handleSelectStage(orbitProducts.indexOf(discoverProduct))}
                    className="bg-[#405CFF] px-6 py-2.5 text-[14px] font-medium text-[#E8ECF5] transition-colors hover:bg-[#526CFF]"
                  >
                    Focus Stage →
                  </button>
                  <button
                    type="button"
                    onClick={() => onNavigateProduct(discoverProduct.id)}
                    className="text-[14px] text-[#C8D3EC] underline-offset-4 hover:text-[#50D9E8] hover:underline"
                  >
                    Specifications
                  </button>
                </div>
              </div>

              {/* Circular Orbit Navigation Controls & Direct Stage Dots */}
              <div className="pointer-events-auto flex flex-col items-start gap-4 md:items-end">
                <div className="flex items-center gap-2.5" role="tablist" aria-label="Orbit Product Stages">
                  {orbitProducts.map((prod, idx) => {
                    const isFront = orbitProducts.indexOf(discoverProduct) === idx;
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
                          setSelectedIndex(idx);
                          installationSound.triggerUiTick(620);
                        }}
                        onDoubleClick={() => handleSelectStage(idx)}
                        className={`group flex items-center gap-2 px-2 py-1.5 text-[12px] transition-all ${
                          isFront
                            ? 'text-[#E8ECF5]'
                            : 'text-[#8E9DC4]/70 hover:text-[#C8D3EC]'
                        }`}
                      >
                        <span
                          className={`block rounded-full transition-all ${
                            isFront
                              ? 'h-2 w-6 bg-[#D5F36A]'
                              : 'h-1.5 w-1.5 bg-[#8E9DC4]/50 group-hover:bg-[#50D9E8]'
                          }`}
                        />
                        <span className="hidden lg:inline">{prod.shortTitle}</span>
                      </button>
                    );
                  })}
                </div>

                <div className="flex items-center gap-4 text-[13px] text-[#C8D3EC]">
                  <button
                    type="button"
                    data-testid="orbit-prev-btn"
                    onClick={() => stepOrbitStation(-1)}
                    className="inline-flex items-center gap-2 border border-[#E8ECF5]/16 px-4 py-2 transition-colors hover:border-[#50D9E8] hover:text-[#E8ECF5]"
                  >
                    <ArrowLeft className="h-3.5 w-3.5" />
                    <span>Prev Stage</span>
                  </button>
                  <button
                    type="button"
                    data-testid="orbit-next-btn"
                    onClick={() => stepOrbitStation(1)}
                    className="inline-flex items-center gap-2 border border-[#E8ECF5]/16 px-4 py-2 transition-colors hover:border-[#50D9E8] hover:text-[#E8ECF5]"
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
          LAYER 3: FOCUSED STAGE EDITORIAL & 360° PRODUCT INSPECTION (D4-D6)
          ===================================================================== */}
      {mode !== 'overview' && (
        <>
          {/* Top-Left Persistent Return-to-Orbit Control + Prev/Next Stage Stepper */}
          <div className="pointer-events-auto fixed top-20 left-6 z-30 flex flex-wrap items-center gap-3 md:top-24 md:left-14">
            <button
              type="button"
              data-testid="return-to-orbit-btn"
              onClick={handleReturnToOrbit}
              className="inline-flex items-center gap-2.5 bg-[#141C3D]/90 px-4 py-2 text-[13.5px] font-medium text-[#E8ECF5] ring-1 ring-[#50D9E8]/35 transition-colors hover:bg-[#1D2856] hover:text-[#50D9E8]"
            >
              <ArrowLeft className="h-4 w-4 stroke-[1.7]" />
              <span>Return to Orbit</span>
            </button>

            <div className="hidden items-center gap-1.5 text-[12.5px] text-[#9AA9CE] sm:flex">
              <button
                type="button"
                aria-label="Previous stage in orbit"
                onClick={() => stepOrbitStation(-1)}
                className="px-2.5 py-2 transition-colors hover:text-[#E8ECF5]"
              >
                ← Prev
              </button>
              <span className="font-spec text-[11.5px] text-[#50D9E8]">
                0{selectedIndex + 1} / 0{orbitProducts.length}
              </span>
              <button
                type="button"
                aria-label="Next stage in orbit"
                onClick={() => stepOrbitStation(1)}
                className="px-2.5 py-2 transition-colors hover:text-[#E8ECF5]"
              >
                Next →
              </button>
            </div>
          </div>

          {mode === 'focus' ? (
            <>
              {/* Seamless Atmospheric Right Veil (Matching Homepage Non-Boxy Editorial!) */}
              <div
                aria-hidden="true"
                className="alpha-editorial-field-right pointer-events-none fixed inset-y-0 right-0 z-10 hidden w-[56vw] md:block"
              />

              {/* Bottom-Left Stage 360° Trigger Hint */}
              <div className="pointer-events-auto fixed bottom-8 left-6 z-20 hidden items-center gap-4 md:left-14 md:flex">
                <button
                  type="button"
                  data-testid="enter-360-inspect-btn"
                  onClick={() => {
                    setMode('inspect360');
                    installationSound.triggerUiTick(740);
                  }}
                  className="inline-flex items-center gap-2.5 border border-[#50D9E8]/45 bg-[#10152B]/75 px-4 py-2 text-[12px] font-medium tracking-[0.16em] uppercase text-[#50D9E8] transition-colors hover:border-[#50D9E8] hover:text-[#E8ECF5]"
                >
                  <Rotate3d className="h-4 w-4" />
                  <span>Inspect 360° Stage</span>
                </button>
                <span className="text-[12px] tracking-[0.14em] uppercase text-[#8E9DC4]">
                  Or drag product directly
                </span>
              </div>

              {/* Spacious Right Spatial Editorial Composition */}
              <aside
                data-testid={`orbit-stage-editorial-${focusedProduct.id}`}
                aria-label={focusedProduct.name}
                className="pointer-events-auto fixed inset-x-0 bottom-0 z-20 max-h-[54vh] overflow-y-auto bg-gradient-to-t from-[#0B0F23] via-[#0E132B]/95 to-transparent px-6 pt-8 pb-6 md:inset-y-0 md:right-0 md:left-auto md:flex md:max-h-none md:w-[46%] md:max-w-[640px] md:flex-col md:justify-center md:bg-none md:pr-16 md:pl-6"
              >
                <div className="flex items-center gap-3.5">
                  <span className="h-px w-7 bg-[#50D9E8]/80" aria-hidden="true" />
                  <span className="text-[14px] text-[#94A3C8] md:text-[15px]">
                    {focusedProduct.categoryLabel}
                  </span>
                </div>

                <h2
                  data-testid="orbit-focused-product-name"
                  className="mt-2 text-[20px] font-medium tracking-[-0.014em] text-[#C8D3EC] md:mt-3 md:text-[28px]"
                >
                  {focusedProduct.name}
                </h2>

                <p
                  className="alpha-editorial-headline mt-1.5 text-[#E8ECF5] md:mt-3"
                  style={{ textShadow: '0 16px 46px rgba(7, 10, 26, 0.72)' }}
                >
                  {focusedProduct.editorialHeadline}
                </p>

                <p className="mt-3 max-w-[42ch] text-[15.5px] leading-[1.58] text-[#BFCBE8] md:mt-5 md:text-[18px] md:leading-[1.62]">
                  {focusedProduct.description}
                </p>

                <p className="mt-4 font-spec text-[12.5px] text-[#8595BF] md:mt-6 md:text-[13px]">
                  {conciseSpecsLine}
                </p>

                {/* Live 3D Material Finish Swatches */}
                <div className="mt-4 flex items-center gap-4 md:mt-5">
                  <div className="flex items-center gap-3">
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
                          className={`h-4.5 w-4.5 rounded-full border border-white/15 transition-transform ${
                            selected
                              ? 'scale-125 ring-1.5 ring-[#D5F36A] ring-offset-2 ring-offset-[#10152B]'
                              : 'opacity-75 hover:opacity-100'
                          }`}
                          style={{ backgroundColor: sw.chassisHex }}
                        />
                      );
                    })}
                  </div>
                  <span className="text-[14px] text-[#9AA9CE]">{activeSwatch.name}</span>
                </div>

                {/* Price & Actions */}
                <div className="mt-5 flex flex-wrap items-center gap-6 pt-2 md:mt-8">
                  <span
                    data-testid="orbit-focused-product-price"
                    className="font-sans-brand text-[26px] font-medium tracking-[-0.02em] tabular-nums text-[#E8ECF5] md:text-[34px]"
                  >
                    {formatUsd(focusedProduct.price)}
                  </span>

                  <button
                    type="button"
                    data-testid="orbit-reserve-btn"
                    onClick={() => {
                      installationSound.triggerUiTick(760);
                      onAddToBag(focusedProduct.id, activeFinish);
                    }}
                    className="bg-[#405CFF] px-7 py-3 text-[14.5px] font-medium text-[#E8ECF5] transition-colors hover:bg-[#526CFF] md:px-8 md:py-3.5"
                  >
                    Reserve
                  </button>

                  <button
                    type="button"
                    data-testid="orbit-product-details-btn"
                    onClick={() => onNavigateProduct(focusedProduct.id)}
                    className="text-[14.5px] text-[#C8D3EC] underline-offset-4 transition-colors hover:text-[#50D9E8] hover:underline"
                  >
                    Product Details →
                  </button>

                  <button
                    type="button"
                    onClick={() => toggleCompare(focusedProduct.id)}
                    className="inline-flex items-center gap-1.5 text-[13.5px] text-[#94A3C8] transition-colors hover:text-[#E8ECF5]"
                  >
                    {compareIds.includes(focusedProduct.id) ? (
                      <>
                        <Check className="h-3.5 w-3.5 text-[#D5F36A]" />
                        <span className="text-[#D5F36A]">Compared</span>
                      </>
                    ) : (
                      <span>+ Compare</span>
                    )}
                  </button>
                </div>

                {focusedProduct.inListeningRoom &&
                  typeof focusedProduct.listeningRoomStopIndex === 'number' && (
                    <div className="mt-5 hidden md:block">
                      <button
                        type="button"
                        onClick={() => onNavigateHomeStop(focusedProduct.listeningRoomStopIndex)}
                        className="inline-flex items-center gap-2 text-[13px] text-[#50D9E8] transition-colors hover:text-[#E8ECF5]"
                      >
                        <Sparkles className="h-3.5 w-3.5" />
                        <span>Experience installed inside the Listening Room →</span>
                      </button>
                    </div>
                  )}
              </aside>
            </>
          ) : (
            /* =================================================================
               360° STUDIO STAGE INSPECTION BAR (Unobstructed Full-Viewport 3D)
               ================================================================= */
            <div
              data-testid="orbit-360-hud"
              className="pointer-events-none fixed inset-x-0 bottom-0 z-20 bg-gradient-to-t from-[#0B0F23]/92 via-[#0E132B]/45 to-transparent px-6 pt-14 pb-8 md:px-14"
            >
              <div className="mx-auto flex max-w-[1540px] flex-wrap items-end justify-between gap-6">
                <div className="pointer-events-auto">
                  <p className="font-spec text-[11.5px] tracking-[0.18em] uppercase text-[#50D9E8]">
                    360° ARCHITECTURAL STAGE INSPECTION · DRAG TO ROTATE · SCROLL TO ZOOM
                  </p>
                  <h2 className="font-editorial mt-1 text-[34px] leading-none text-[#E8ECF5] md:text-[44px]">
                    {focusedProduct.name} — {activeSwatch.name}
                  </h2>
                </div>

                <div className="pointer-events-auto flex flex-wrap items-center gap-4">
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
                          className={`h-4.5 w-4.5 rounded-full border border-white/15 ${
                            selected
                              ? 'scale-125 ring-1.5 ring-[#D5F36A] ring-offset-2 ring-offset-[#10152B]'
                              : 'opacity-75'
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
                    className="border border-[#E8ECF5]/18 px-4 py-2 text-[13px] text-[#C8D3EC] hover:border-[#50D9E8] hover:text-[#E8ECF5]"
                  >
                    Reset Angle
                  </button>

                  <button
                    type="button"
                    data-testid="exit-360-inspect-btn"
                    onClick={() => setMode('focus')}
                    className="bg-[#405CFF] px-5 py-2 text-[13.5px] font-medium text-[#E8ECF5] hover:bg-[#526CFF]"
                  >
                    Editorial View
                  </button>
                </div>
              </div>
            </div>
          )}
        </>
      )}

      {/* Floating Compare Pill when user adds products to compare */}
      {compareIds.length > 0 && (
        <div className="pointer-events-auto fixed right-6 bottom-6 z-30 md:right-14 md:bottom-8">
          <button
            type="button"
            data-testid="open-compare-sheet-btn"
            onClick={() => setIsCompareOpen(true)}
            className="bg-[#141C3D] px-5 py-2.5 text-[13px] font-medium text-[#E8ECF5] ring-1 ring-[#D5F36A]/65 transition-colors hover:bg-[#1E2959]"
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
