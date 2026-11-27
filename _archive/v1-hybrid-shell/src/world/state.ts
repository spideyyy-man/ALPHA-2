import type { StationId, StudioViewPreset } from './journey';
import { getInitialQualityTier, QualityTier } from './quality';

const initialWidth = typeof window !== 'undefined' ? window.innerWidth : 1440;
const initialMobile = initialWidth < 768;
const initialTablet = initialWidth >= 768 && initialWidth < 1080;

export const world = {
  progress: 0,
  scrollVelocity: 0,
  station: 'silence' as StationId,
  quality: getInitialQualityTier(initialMobile) as QualityTier,
  reduced: false,
  isMobile: initialMobile,
  isTablet: initialTablet,
  focus: {
    active: false,
    index: -1,
    blend: 0,
    cutaway: false,
    zoom: 1.0,
  },
  flagship: {
    hoveredId: null as string | null,
    inspectedId: null as string | null,
    blend: 0,
  },
  exhibition: {
    activeCoord: 0,
    hoveredIdx: -1,
    hoveredArchDetail: null as string | null,
    rippleOrigin: [0, -45.4] as [number, number],
    rippleTriggerTime: -10,
  },
  studio: {
    view: 'hero' as StudioViewPreset,
    finishRingColor: '#f2a33a',
  },
  audio: {
    enabled: false,
    level: 0,
    bass: 0,
    mid: 0,
    treble: 0,
    kickAge: 1,
  },
  frequency: 2.4,
  debug: {
    fps: 60,
    calls: 0,
    triangles: 0,
  },
};
