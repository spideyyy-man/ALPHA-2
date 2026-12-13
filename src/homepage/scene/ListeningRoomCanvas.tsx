import { Component, ReactNode, Suspense, useEffect, useMemo, useRef } from 'react';
import * as THREE from 'three';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import { ContactShadows, useGLTF, useTexture } from '@react-three/drei';
import { FinishId, ROOM_PRODUCT_PLACEMENTS } from '../../catalog/products';
import { QualitySettings } from '../../rendering/quality';
import { useRoomTextures } from '../../rendering/roomTextures';
import {
  liveTimeline,
  notifyRoomSceneMounted,
  productMotions,
  useTimelineSnapshot,
} from '../timeline/assemblyController';
import { ListeningRoomLighting } from './ListeningRoomLighting';
import { ListeningRoomArchitecture } from './ListeningRoomArchitecture';
import { ListeningRoomFurniture } from './ListeningRoomFurniture';
import { InstalledProductActor } from './InstalledProductActor';
import { RoomCameraDirector } from './RoomCameraDirector';

[
  '/models/room/residential_drapery.glb',
  '/models/room/residential_rug.glb',
  '/models/room/residential_sofa.glb',
  '/models/room/residential_console.glb',
  '/models/room/residential_coffee_table.glb',
  '/models/room/residential_side_table.glb',
  '/models/room/residential_floor_lamp.glb',
  '/models/lounge_chair.glb',
  '/models/planter_urn.glb',
  ...ROOM_PRODUCT_PLACEMENTS.map((p) => p.modelUrl),
].forEach((url) => useGLTF.preload(url));

useTexture.preload([
  '/textures/walnut/color.webp',
  '/textures/walnut/normal.webp',
  '/textures/walnut/roughness.webp',
  '/textures/stone/color.webp',
  '/textures/stone/normal.webp',
  '/textures/stone/roughness.webp',
  '/textures/granite/color.webp',
  '/textures/granite/normal.webp',
  '/textures/granite/roughness.webp',
  '/textures/fabric/color.webp',
  '/textures/fabric/normal.webp',
  '/textures/fabric/roughness.webp',
]);

interface ListeningRoomCanvasProps {
  quality: QualitySettings;
  selectedFinishes: Record<string, FinishId>;
  onContextLostFallback: () => void;
}

class SceneErrorBoundary extends Component<
  { children: ReactNode; onErrorFallback: () => void },
  { hasError: boolean }
> {
  state = { hasError: false };

  static getDerivedStateFromError() {
    return { hasError: true };
  }

  componentDidCatch() {
    this.props.onErrorFallback();
  }

  render() {
    if (this.state.hasError) return null;
    return this.props.children;
  }
}

/**
 * Manages shader pre-compilation, diagnostics, and smart on-demand PCFSoft shadow updates:
 * - While room assembly or product departure/retraction is moving, updates shadow maps every frame.
 * - Once settled, freezes shadowMap.autoUpdate = false so Intel Iris Xe gets crisp 1024px soft shadows at 0ms GPU cost!
 */
function RendererDiagnosticsProbe({ shadowsEnabled }: { shadowsEnabled: boolean }) {
  const { gl, scene, camera } = useThree();
  const warmFramesRef = useRef(0);
  const notifiedRef = useRef(false);
  const lastAssemblyRef = useRef(-1);
  const shadowRefreshFramesRef = useRef(4);

  useEffect(() => {
    if (shadowsEnabled) {
      gl.shadowMap.autoUpdate = false;
      gl.shadowMap.needsUpdate = true;
    }
  }, [gl, shadowsEnabled]);

  if (typeof window !== 'undefined') {
    (window as unknown as { __ALPHA2_RENDER_INFO__?: () => unknown }).__ALPHA2_RENDER_INFO__ = () => ({
      calls: gl.info.render.calls,
      triangles: gl.info.render.triangles,
      geometries: gl.info.memory.geometries,
      textures: gl.info.memory.textures,
      programs: gl.info.programs?.length ?? 0,
    });
  }

  useFrame(() => {
    // 1:1 synced assembly progress (zero 200ms audio-visual lag)
    const p = liveTimeline.assemblyProgress;
    liveTimeline.smoothedAssemblyProgress = p;

    if (shadowsEnabled) {
      const assemblyChanged = Math.abs(p - lastAssemblyRef.current) > 0.0005;
      lastAssemblyRef.current = p;

      let anyProductAnimating = false;
      for (let i = 0; i < productMotions.length; i++) {
        const ph = productMotions[i].stagePhase;
        if (ph === 'entering' || ph === 'exiting' || ph === 'zooming') {
          anyProductAnimating = true;
          break;
        }
      }

      if (assemblyChanged || anyProductAnimating || shadowRefreshFramesRef.current > 0) {
        gl.shadowMap.needsUpdate = true;
        if (shadowRefreshFramesRef.current > 0) shadowRefreshFramesRef.current -= 1;
      }
    }

    if (notifiedRef.current) return;
    warmFramesRef.current += 1;
    if (warmFramesRef.current === 1) {
      try {
        gl.compile(scene, camera);
      } catch {
        // Ignore if driver skips precompile
      }
    }
    if (warmFramesRef.current >= 3) {
      notifiedRef.current = true;
      shadowRefreshFramesRef.current = 3;
      notifyRoomSceneMounted();
    }
  });

  return null;
}

function ListeningRoomWorld({
  quality,
  selectedFinishes,
}: {
  quality: QualitySettings;
  selectedFinishes: Record<string, FinishId>;
}) {
  const textures = useRoomTextures();
  const snap = useTimelineSnapshot();
  const hideProductsForRoomAudit = useMemo(
    () =>
      typeof window !== 'undefined' &&
      new URLSearchParams(window.location.search).get('roomOnly') === '1',
    []
  );

  return (
    <>
      <color attach="background" args={['#08090C']} />
      <fog attach="fog" args={['#08090C', 11.8, 25.0]} />

      <RendererDiagnosticsProbe shadowsEnabled={quality.shadows} />
      <RoomCameraDirector />
      <ListeningRoomLighting quality={quality} />
      <ListeningRoomArchitecture textures={textures} quality={quality} />
      <ListeningRoomFurniture textures={textures} />

      {/* 1-frame baked architectural ContactShadows once room assembly lands (0ms steady-state GPU cost!) */}
      {quality.contactShadows && snap.phase === 'ready' && (
        <ContactShadows
          position={[0, 0.004, -0.3]}
          opacity={0.44}
          scale={11.5}
          blur={2.1}
          far={2.6}
          resolution={256}
          frames={1}
          color="#06070B"
        />
      )}

      {!hideProductsForRoomAudit &&
        ROOM_PRODUCT_PLACEMENTS.map((placement) => (
          <InstalledProductActor
            key={placement.productId}
            placement={placement}
            selectedFinish={selectedFinishes[placement.productId]}
            textures={textures}
          />
        ))}
    </>
  );
}

export function ListeningRoomCanvas({
  quality,
  selectedFinishes,
  onContextLostFallback,
}: ListeningRoomCanvasProps) {
  const isMountedRef = useRef(true);
  const cleanupLossRef = useRef<(() => void) | null>(null);

  useEffect(() => {
    isMountedRef.current = true;
    return () => {
      isMountedRef.current = false;
      cleanupLossRef.current?.();
      cleanupLossRef.current = null;
    };
  }, []);

  return (
    <SceneErrorBoundary onErrorFallback={onContextLostFallback}>
      <div className="fixed inset-0 z-0 select-none" aria-hidden="true">
        <Canvas
          dpr={quality.dpr}
          shadows={quality.shadows ? 'percentage' : false}
          camera={{
            position: [0.38, 1.46, 4.18],
            fov: 38.5,
            near: 0.04,
            far: 32,
          }}
          gl={{
            antialias: quality.antialias,
            powerPreference: 'high-performance',
            toneMapping: THREE.AgXToneMapping,
            toneMappingExposure: 1.02,
          }}
          onCreated={({ gl }) => {
            const onLost = (e: Event) => {
              if (!isMountedRef.current) return;
              e.preventDefault();
              onContextLostFallback();
            };
            gl.domElement.addEventListener('webglcontextlost', onLost, false);
            cleanupLossRef.current = () => {
              gl.domElement.removeEventListener('webglcontextlost', onLost, false);
            };
          }}
        >
          <Suspense fallback={null}>
            <ListeningRoomWorld
              quality={quality}
              selectedFinishes={selectedFinishes}
            />
          </Suspense>
        </Canvas>
      </div>
    </SceneErrorBoundary>
  );
}
