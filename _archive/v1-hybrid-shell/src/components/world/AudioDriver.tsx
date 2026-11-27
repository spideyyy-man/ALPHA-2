import React, { useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import { world } from '../../world/state';
import { acousticEngine } from '../../utils/audioEngine';

export const AudioDriver: React.FC = () => {
  const lastSyncRef = useRef(0);

  useFrame((state) => {
    const t = state.clock.getElapsedTime();

    if (world.reduced) {
      world.audio.level = 0.12;
      world.audio.bass = 0.12;
      world.audio.mid = 0.1;
      world.audio.treble = 0.08;
      world.audio.kickAge = 1;
      return;
    }

    if (world.audio.enabled) {
      if (t - lastSyncRef.current > 0.12) {
        lastSyncRef.current = t;
        acousticEngine.syncNarrative(world.progress, world.station);
      }
      const levels = acousticEngine.getLevels();
      world.audio.level = levels.level;
      world.audio.bass = levels.bass;
      world.audio.mid = levels.mid;
      world.audio.treble = levels.treble;
      world.audio.kickAge = levels.kickAge;
    } else {
      const breath = 0.15 + 0.1 * Math.sin(t * 0.8);
      world.audio.level = breath;
      world.audio.bass = breath * 1.1;
      world.audio.mid = breath * 0.8;
      world.audio.treble = breath * 0.5;
      world.audio.kickAge = (t % 1.25) / 1.25;
    }
  });

  return null;
};
