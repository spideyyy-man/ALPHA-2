import React, { useState, Suspense, useEffect, useRef, useMemo, lazy } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import { PerformanceMonitor, Environment, useProgress } from '@react-three/drei';
import * as THREE from 'three';
import { PALETTE } from '../../world/palette';
import { world } from '../../world/state';
import {
  QUALITY_PRESETS,
  QualityTier,
  stepQualityDown,
  stepQualityUp,
} from '../../world/quality';
import { StationId, StudioViewPreset } from '../../world/journey';
import { CameraDirector } from './CameraDirector';
import { StationLightRig } from './StationLightRig';
import { AcousticDust } from './AcousticDust';
import { AudioDriver } from './AudioDriver';
import { DebugStats } from './DebugStats';
import { SilenceTunnel } from './stations/SilenceTunnel';
import { MonolithHall } from './stations/MonolithHall';

const PersonaWorlds = lazy(() =>
  import('./stations/PersonaWorlds').then((m) => ({ default: m.PersonaWorlds }))
);
const Exhibition = lazy(() =>
  import('./stations/Exhibition').then((m) => ({ default: m.Exhibition }))
);
const Atelier = lazy(() =>
  import('./stations/Atelier').then((m) => ({ default: m.Atelier }))
);
import {
  MaterialFinish,
  AcousticGrilleMaterial,
  SpeakerFormFactor,
  ProductCategory,
} from '../../types';

interface WorldCanvasProps {
  activeStation: StationId;
  finish: MaterialFinish;
  grilleMaterial: AcousticGrilleMaterial;
  formFactor: SpeakerFormFactor;
  studioView: StudioViewPreset;
  activeCategory: ProductCategory;
  currentExhibit: number;
  focusedIndex: number;
  focusFinish: MaterialFinish;
  focusCutaway: boolean;
  onFocusProduct: (index: number) => void;
  onSelectExhibit: (index: number) => void;
  onHoverExhibitChange?: (index: number | null) => void;
  onHoverArchDetail?: (detailId: string | null) => void;
  onFocusZoomChange?: (zoom: number) => void;
  onSelectFinish: (finish: MaterialFinish) => void;
  isFocusActive: boolean;
  soundEnabled: boolean;
  frequency: number;
  isDebug: boolean;
  paused?: boolean;
  dragRotationRef: React.MutableRefObject<{ x: number; y: number }>;
}

/**
 * Graceful Error Boundary around 3D Asset Suspense subtrees (Section 13.4 / Scenario 17)
 */
class SceneAssetBoundary extends React.Component<
  { children: React.ReactNode },
  { hasError: boolean }
> {
  constructor(props: { children: React.ReactNode }) {
    super(props);
    this.state = { hasError: false };
  }
  static getDerivedStateFromError() {
    return { hasError: true };
  }
  render() {
    if (this.state.hasError) return null;
    return this.props.children;
  }
}

/**
 * Subtle Architectural Asset Loading Indicator (Section 13.4)
 */
const GalleryAssetLoaderPill: React.FC = () => {
  const { active, progress } = useProgress();
  if (!active) return null;
  return (
    <div
      aria-live="polite"
      data-testid="gallery-loading-indicator"
      className="fixed bottom-4 left-1/2 -translate-x-1/2 z-30 pointer-events-none flex items-center gap-2.5 px-3.5 py-1.5 rounded-full bg-[#121316]/88 border border-[#f1ece2]/14 backdrop-blur-md"
    >
      <span className="w-1.5 h-1.5 rounded-full bg-[#d4a359] animate-pulse" />
      <span className="mono-label text-[9px] text-[#f1ece2]/75 tracking-[0.16em]">
        PREPARING GALLERY · {Math.min(99, Math.max(1, Math.round(progress)))}%
      </span>
    </div>
  );
};

const AtmosphericHorizon: React.FC<{ quality: QualityTier }> = ({ quality }) => {
  const { skyMat, groundMat } = useMemo(() => {
    const ink = new THREE.Color(PALETTE.ink);
    const sMat = new THREE.ShaderMaterial({
      side: THREE.BackSide,
      depthWrite: false,
      fog: false,
      uniforms: {
        uHorizon: { value: new THREE.Color('#131926') },
        uTwilight: { value: new THREE.Color('#1c2740') },
        uZenith: { value: new THREE.Color('#05070c') },
      },
      vertexShader: /* glsl */ `
        varying vec3 vLocalPos;
        void main() {
          vLocalPos = position;
          gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
        }
      `,
      fragmentShader: /* glsl */ `
        uniform vec3 uHorizon;
        uniform vec3 uTwilight;
        uniform vec3 uZenith;
        varying vec3 vLocalPos;
        void main() {
          float h = normalize(vLocalPos).y;
          float band = smoothstep(-0.04, 0.16, h) * (1.0 - smoothstep(0.16, 0.56, h));
          vec3 col = mix(uHorizon, uZenith, smoothstep(0.0, 0.68, max(h, 0.0)));
          col = mix(col, uTwilight, band * 0.78);
          float dither = fract(52.9829189 * fract(dot(gl_FragCoord.xy, vec2(0.06711056, 0.00583715)))) - 0.5;
          col += dither / 255.0;
          gl_FragColor = vec4(col, 1.0);
        }
      `,
    });

    const gMat = new THREE.ShaderMaterial({
      fog: false,
      uniforms: {
        uCore: { value: new THREE.Color('#080b12') },
        uEdge: { value: ink },
      },
      vertexShader: /* glsl */ `
        varying vec3 vW;
        void main() {
          vec4 wp = modelMatrix * vec4(position, 1.0);
          vW = wp.xyz;
          gl_Position = projectionMatrix * viewMatrix * wp;
        }
      `,
      fragmentShader: /* glsl */ `
        uniform vec3 uCore;
        uniform vec3 uEdge;
        varying vec3 vW;
        void main() {
          float dist = length(vW.xz - vec2(4.0, -34.0));
          float fade = smoothstep(26.0, 118.0, dist);
          gl_FragColor = vec4(mix(uCore, uEdge, fade), 1.0);
        }
      `,
    });

    return { skyMat: sMat, groundMat: gMat };
  }, []);

  useEffect(() => {
    return () => {
      skyMat.dispose();
      groundMat.dispose();
    };
  }, [skyMat, groundMat]);

  return (
    <group>
      {quality !== 'low' && (
        <mesh position={[0, 0, -32]} material={skyMat}>
          <sphereGeometry args={[175, 24, 14]} />
        </mesh>
      )}
      <mesh
        position={[0, -0.07, -36]}
        rotation={[-Math.PI / 2, 0, 0]}
        material={groundMat}
      >
        <planeGeometry args={[280, 240]} />
      </mesh>
    </group>
  );
};

const DragMomentumDriver: React.FC<{
  dragRotationRef: React.MutableRefObject<{ x: number; y: number }>;
  dragVelocityRef: React.MutableRefObject<{ x: number; y: number }>;
  isDraggingRef: React.MutableRefObject<boolean>;
}> = ({ dragRotationRef, dragVelocityRef, isDraggingRef }) => {
  useFrame((_, rawDelta) => {
    if (isDraggingRef.current || world.reduced) return;
    const vel = dragVelocityRef.current;
    if (Math.abs(vel.x) < 0.00005 && Math.abs(vel.y) < 0.00005) {
      vel.x = 0;
      vel.y = 0;
      return;
    }
    const dt = Math.min(rawDelta, 0.05);
    const step = dt * 60;
    dragRotationRef.current.y += vel.y * step;
    dragRotationRef.current.x = Math.max(
      -0.44,
      Math.min(0.44, dragRotationRef.current.x + vel.x * step)
    );
    // Controlled machined damping (avoids excessive spin inertia)
    const decay = Math.exp(-7.2 * dt);
    vel.x *= decay;
    vel.y *= decay;
  });
  return null;
};

export const WorldCanvas: React.FC<WorldCanvasProps> = ({
  activeStation,
  finish,
  grilleMaterial,
  formFactor,
  studioView,
  activeCategory,
  currentExhibit,
  focusedIndex,
  focusFinish,
  focusCutaway,
  onFocusProduct,
  onSelectExhibit,
  onHoverExhibitChange,
  onHoverArchDetail,
  onFocusZoomChange,
  onSelectFinish,
  isFocusActive,
  soundEnabled,
  frequency,
  isDebug,
  paused = false,
  dragRotationRef,
}) => {
  const [maxTier] = useState<QualityTier>(() =>
    typeof window !== 'undefined' ? world.quality : 'high'
  );
  const [quality, setQuality] = useState<QualityTier>(world.quality);
  const [isDragging, setIsDragging] = useState(false);

  const lastPointerRef = useRef({ x: 0, y: 0 });
  const dragVelocityRef = useRef({ x: 0, y: 0 });
  const isDraggingRef = useRef(false);
  const activeTouchesRef = useRef<Map<number, { x: number; y: number }>>(new Map());
  const pinchDistRef = useRef<number | null>(null);

  useEffect(() => {
    world.quality = quality;
    document.documentElement.dataset.quality = quality;
  }, [quality]);

  const dpr = QUALITY_PRESETS[quality].dpr;
  const canDragModel = isFocusActive || world.station === 'atelier';

  const [visited, setVisited] = useState<Record<StationId, boolean>>({
    silence: true,
    monolith: true,
    worlds: false,
    exhibition: false,
    atelier: false,
  });

  useEffect(() => {
    setVisited((prev) =>
      prev[activeStation] ? prev : { ...prev, [activeStation]: true }
    );
  }, [activeStation]);

  useEffect(() => {
    if (isFocusActive) {
      setVisited((prev) =>
        prev.exhibition ? prev : { ...prev, exhibition: true }
      );
    }
  }, [isFocusActive]);

  const activePointerIdRef = useRef<number | null>(null);

  const handlePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!canDragModel) return;
    activeTouchesRef.current.set(e.pointerId, { x: e.clientX, y: e.clientY });

    if (activeTouchesRef.current.size === 2 && isFocusActive) {
      const pts = Array.from(activeTouchesRef.current.values());
      pinchDistRef.current = Math.hypot(pts[0].x - pts[1].x, pts[0].y - pts[1].y);
      isDraggingRef.current = false;
      setIsDragging(false);
      return;
    }

    if (activePointerIdRef.current !== null) return;
    activePointerIdRef.current = e.pointerId;
    e.currentTarget.setPointerCapture(e.pointerId);
    isDraggingRef.current = true;
    dragVelocityRef.current.x = 0;
    dragVelocityRef.current.y = 0;
    setIsDragging(true);
    lastPointerRef.current = { x: e.clientX, y: e.clientY };
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (activeTouchesRef.current.has(e.pointerId)) {
      activeTouchesRef.current.set(e.pointerId, { x: e.clientX, y: e.clientY });
    }

    // Two-finger pinch zoom during 360° Product Inspection
    if (activeTouchesRef.current.size === 2 && isFocusActive) {
      const pts = Array.from(activeTouchesRef.current.values());
      const dist = Math.hypot(pts[0].x - pts[1].x, pts[0].y - pts[1].y);
      if (pinchDistRef.current && pinchDistRef.current > 10) {
        const ratio = pinchDistRef.current / Math.max(10, dist);
        const nextZoom = THREE.MathUtils.clamp(
          world.focus.zoom * ratio,
          0.72,
          1.32
        );
        world.focus.zoom = nextZoom;
        onFocusZoomChange?.(nextZoom);
      }
      pinchDistRef.current = dist;
      return;
    }

    if (!isDragging || activePointerIdRef.current !== e.pointerId) return;
    const dx = e.clientX - lastPointerRef.current.x;
    const dy = e.clientY - lastPointerRef.current.y;
    lastPointerRef.current = { x: e.clientX, y: e.clientY };
    const vy = THREE.MathUtils.clamp(dx * 0.0095, -0.14, 0.14);
    const vx = THREE.MathUtils.clamp(dy * 0.0055, -0.09, 0.09);
    dragRotationRef.current.y += vy;
    dragRotationRef.current.x = Math.max(
      -0.44,
      Math.min(0.44, dragRotationRef.current.x + vx)
    );
    dragVelocityRef.current.y = dragVelocityRef.current.y * 0.5 + vy * 0.5;
    dragVelocityRef.current.x = dragVelocityRef.current.x * 0.5 + vx * 0.5;
  };

  const handlePointerUp = (e: React.PointerEvent<HTMLDivElement>) => {
    activeTouchesRef.current.delete(e.pointerId);
    if (activeTouchesRef.current.size < 2) {
      pinchDistRef.current = null;
    }
    if (activePointerIdRef.current !== e.pointerId) return;
    activePointerIdRef.current = null;
    isDraggingRef.current = false;
    if (e.currentTarget.hasPointerCapture(e.pointerId)) {
      e.currentTarget.releasePointerCapture(e.pointerId);
    }
    setIsDragging(false);
  };

  const handleWheel = (e: React.WheelEvent<HTMLDivElement>) => {
    if (!isFocusActive) return;
    const nextZoom = THREE.MathUtils.clamp(
      world.focus.zoom + e.deltaY * 0.00055,
      0.72,
      1.32
    );
    if (Math.abs(nextZoom - world.focus.zoom) > 0.001) {
      world.focus.zoom = nextZoom;
      onFocusZoomChange?.(nextZoom);
    }
  };

  return (
    <div
      data-testid="world-canvas-stage"
      className={`fixed inset-0 z-10 select-none ${
        canDragModel ? (isDragging ? 'cursor-grabbing' : 'cursor-grab') : ''
      }`}
      style={{ touchAction: isFocusActive ? 'none' : 'pan-y' }}
      onPointerDown={handlePointerDown}
      onPointerMove={handlePointerMove}
      onPointerUp={handlePointerUp}
      onPointerCancel={handlePointerUp}
      onPointerLeave={handlePointerUp}
      onWheel={handleWheel}
    >
      <GalleryAssetLoaderPill />

      <Canvas
        frameloop={paused ? 'demand' : 'always'}
        camera={{ fov: 34, near: 0.1, far: 220, position: [0, 2.38, 16.4] }}
        dpr={dpr}
        gl={{
          antialias: maxTier !== 'low',
          powerPreference: 'high-performance',
          toneMapping: THREE.ACESFilmicToneMapping,
          toneMappingExposure: 1.04,
        }}
      >
        <color attach="background" args={[PALETTE.ink]} />
        <fog attach="fog" args={[PALETTE.ink, 28, 112]} />

        <PerformanceMonitor
          flipflops={3}
          onDecline={() => setQuality((prev) => stepQualityDown(prev))}
          onIncline={() => setQuality((prev) => stepQualityUp(prev, maxTier))}
        />

        <CameraDirector />
        <DragMomentumDriver
          dragRotationRef={dragRotationRef}
          dragVelocityRef={dragVelocityRef}
          isDraggingRef={isDraggingRef}
        />
        <AudioDriver />
        {isDebug && <DebugStats />}

        {/* Natural Architectural Daylight & Indirect Gallery Illumination */}
        <hemisphereLight args={[PALETTE.bone, '#1b1917', 0.44]} />
        <ambientLight intensity={0.14} color="#9aa8bf" />
        <directionalLight
          position={[8, 14, 9]}
          intensity={1.52}
          color={PALETTE.bone}
        />
        <directionalLight
          position={[-10, 8, -6]}
          intensity={0.98}
          color="#9cb4db"
        />

        {/* Constant-count global & product-specific lighting rig (zero shader recompiles) */}
        <StationLightRig />

        {/* CC0 Poly Haven 1K Studio HDRI IBL */}
        <SceneAssetBoundary>
          <Suspense fallback={null}>
            <Environment
              files="/hdri/studio_small_09_1k.hdr"
              environmentIntensity={0.5}
            />
          </Suspense>
        </SceneAssetBoundary>

        <AtmosphericHorizon quality={quality} />
        <AcousticDust quality={quality} />

        <SilenceTunnel quality={quality} />
        <SceneAssetBoundary>
          <Suspense fallback={null}>
            <MonolithHall
              quality={quality}
              soundEnabled={soundEnabled}
              frequency={frequency}
            />
          </Suspense>
        </SceneAssetBoundary>

        {visited.worlds && (
          <SceneAssetBoundary>
            <Suspense fallback={null}>
              <PersonaWorlds />
            </Suspense>
          </SceneAssetBoundary>
        )}

        {(visited.exhibition || isFocusActive) && (
          <SceneAssetBoundary>
            <Suspense fallback={null}>
              <Exhibition
                quality={quality}
                activeCategory={activeCategory}
                currentExhibit={currentExhibit}
                focusedIndex={focusedIndex}
                focusFinish={focusFinish}
                focusCutaway={focusCutaway}
                onFocusProduct={onFocusProduct}
                onSelectExhibit={onSelectExhibit}
                onHoverExhibitChange={onHoverExhibitChange}
                onHoverArchDetail={onHoverArchDetail}
                dragRotationRef={dragRotationRef}
              />
            </Suspense>
          </SceneAssetBoundary>
        )}

        {visited.atelier && (
          <SceneAssetBoundary>
            <Suspense fallback={null}>
              <Atelier
                quality={quality}
                formFactor={formFactor}
                finish={finish}
                grilleMaterial={grilleMaterial}
                studioView={studioView}
                soundEnabled={soundEnabled}
                onSelectFinish={onSelectFinish}
                dragRotationRef={dragRotationRef}
              />
            </Suspense>
          </SceneAssetBoundary>
        )}
      </Canvas>
    </div>
  );
};
