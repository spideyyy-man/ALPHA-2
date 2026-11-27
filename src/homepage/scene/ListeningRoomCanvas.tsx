import { Component, ReactNode, Suspense, useEffect } from 'react';
import * as THREE from 'three';
import { Canvas, useThree } from '@react-three/fiber';
import { FinishId, ROOM_PRODUCT_PLACEMENTS } from '../../catalog/products';
import { QualitySettings } from '../../rendering/quality';
import { useRoomTextures } from '../../rendering/roomTextures';
import { notifyRoomSceneMounted } from '../timeline/assemblyController';
import { ListeningRoomLighting } from './ListeningRoomLighting';
import { ListeningRoomArchitecture } from './ListeningRoomArchitecture';
import { ListeningRoomFurniture } from './ListeningRoomFurniture';
import { InstalledProductActor } from './InstalledProductActor';
import { RoomCameraDirector } from './RoomCameraDirector';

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
  const { gl } = useThree();
  if (typeof window !== 'undefined') {
    (window as unknown as { __ALPHA2_RENDER_INFO__?: () => unknown }).__ALPHA2_RENDER_INFO__ = () => ({
      calls: gl.info.render.calls,
      triangles: gl.info.render.triangles,
      geometries: gl.info.memory.geometries,
      textures: gl.info.memory.textures,
      programs: gl.info.programs?.length ?? 0,
    });
  }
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

  useEffect(() => {
    notifyRoomSceneMounted();
  }, []);

  return (
    <>
      <color attach="background" args={['#11100f']} />
      <fog attach="fog" args={['#141311', 6.8, 15.5]} />

      <RendererDiagnosticsProbe />
      <RoomCameraDirector />
      <ListeningRoomLighting quality={quality} />
      <ListeningRoomArchitecture textures={textures} quality={quality} />
      <ListeningRoomFurniture textures={textures} />

      {ROOM_PRODUCT_PLACEMENTS.map((placement) => (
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
  return (
    <SceneErrorBoundary onErrorFallback={onContextLostFallback}>
      <div className="fixed inset-0 z-0 select-none" aria-hidden="true">
        <Canvas
          dpr={quality.dpr}
          shadows={quality.shadows}
          camera={{
            position: [0.92, 1.62, 3.88],
            fov: 37,
            near: 0.04,
            far: 28,
          }}
          gl={{
            antialias: quality.antialias,
            powerPreference: 'high-performance',
            toneMapping: THREE.ACESFilmicToneMapping,
            toneMappingExposure: 1.08,
          }}
          onCreated={({ gl }) => {
            gl.domElement.addEventListener(
              'webglcontextlost',
              (e) => {
                e.preventDefault();
                onContextLostFallback();
              },
              false
            );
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
