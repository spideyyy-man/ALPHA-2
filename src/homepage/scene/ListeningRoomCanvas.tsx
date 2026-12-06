import { Component, ReactNode, Suspense, useEffect, useRef } from 'react';
import * as THREE from 'three';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import { useGLTF, useTexture } from '@react-three/drei';
import { FinishId, ROOM_PRODUCT_PLACEMENTS } from '../../catalog/products';
import { QualitySettings } from '../../rendering/quality';
import { useRoomTextures } from '../../rendering/roomTextures';
import { liveTimeline, notifyRoomSceneMounted } from '../timeline/assemblyController';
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
  '/textures/stone/color.webp',
  '/textures/stone/normal.webp',
  '/textures/fabric/color.webp',
  '/textures/fabric/normal.webp',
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

function RendererDiagnosticsProbe() {
  const { gl, scene, camera } = useThree();
  const warmFramesRef = useRef(0);
  const notifiedRef = useRef(false);

  if (typeof window !== 'undefined') {
    (window as unknown as { __ALPHA2_RENDER_INFO__?: () => unknown }).__ALPHA2_RENDER_INFO__ = () => ({
      calls: gl.info.render.calls,
      triangles: gl.info.render.triangles,
      geometries: gl.info.memory.geometries,
      textures: gl.info.memory.textures,
      programs: gl.info.programs?.length ?? 0,
    });
  }

  useFrame((_, delta) => {
    // Frame-rate-independent silky damping on assemblyProgress so every 3D trajectory is 100% C2 smooth!
    const targetP = liveTimeline.assemblyProgress;
    if (targetP <= 0.0001 || Math.abs(targetP - liveTimeline.smoothedAssemblyProgress) > 0.65) {
      liveTimeline.smoothedAssemblyProgress = targetP;
    } else if (targetP >= 1 && liveTimeline.smoothedAssemblyProgress > 0.9992) {
      liveTimeline.smoothedAssemblyProgress = 1;
    } else {
      const k = 1 - Math.exp(-Math.min(0.05, delta) * 7.2);
      liveTimeline.smoothedAssemblyProgress +=
        (targetP - liveTimeline.smoothedAssemblyProgress) * k;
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
  const hideProductsForRoomAudit =
    typeof window !== 'undefined' &&
    new URLSearchParams(window.location.search).get('roomOnly') === '1';

  return (
    <>
      <color attach="background" args={['#141312']} />
      <fog attach="fog" args={['#141312', 9.2, 20.5]} />

      <RendererDiagnosticsProbe />
      <RoomCameraDirector />
      <ListeningRoomLighting quality={quality} />
      <ListeningRoomArchitecture textures={textures} quality={quality} />
      <ListeningRoomFurniture textures={textures} />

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
          shadows={quality.shadows}
          camera={{
            position: [0.38, 1.46, 4.18],
            fov: 38.5,
            near: 0.04,
            far: 28,
          }}
          gl={{
            antialias: quality.antialias,
            powerPreference: 'high-performance',
            toneMapping: THREE.ACESFilmicToneMapping,
            toneMappingExposure: 1.10,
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
