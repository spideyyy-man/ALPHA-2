import React, { useRef } from 'react';
import { useFrame, useThree } from '@react-three/fiber';
import { world } from '../../world/state';

export const DebugStats: React.FC = () => {
  const { gl } = useThree();
  const framesRef = useRef(0);
  const lastTimeRef = useRef(performance.now());

  useFrame(() => {
    framesRef.current += 1;
    const now = performance.now();
    const elapsed = now - lastTimeRef.current;
    if (elapsed >= 500) {
      world.debug.fps = Math.round((framesRef.current * 1000) / elapsed);
      world.debug.calls = gl.info.render.calls;
      world.debug.triangles = gl.info.render.triangles;
      framesRef.current = 0;
      lastTimeRef.current = now;
    }
  });

  return null;
};

export const DebugOverlay: React.FC = () => {
  const [stats, setStats] = React.useState({
    fps: 60,
    calls: 0,
    triangles: 0,
    quality: world.quality,
    progress: 0,
    station: world.station,
  });

  React.useEffect(() => {
    const id = window.setInterval(() => {
      setStats({
        fps: world.debug.fps,
        calls: world.debug.calls,
        triangles: world.debug.triangles,
        quality: world.quality,
        progress: Number(world.progress.toFixed(3)),
        station: world.station,
      });
    }, 500);
    return () => window.clearInterval(id);
  }, []);

  return (
    <div
      data-testid="debug-readout"
      className="fixed bottom-3 left-3 z-50 px-3 py-2 rounded-lg bg-[#0b0e13]/90 border border-[#f1ece2]/20 mono-label text-[10px] text-[#f1ece2] pointer-events-none space-y-0.5"
    >
      <div>
        FPS {stats.fps} · CALLS {stats.calls} · TRIS {stats.triangles}
      </div>
      <div>
        TIER {stats.quality.toUpperCase()} · P {stats.progress} ·{' '}
        {stats.station.toUpperCase()}
      </div>
    </div>
  );
};
