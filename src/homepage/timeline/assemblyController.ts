import { useSyncExternalStore } from 'react';
import { installationSound } from '../../audio/installationSound';

export type ExperiencePhase = 'opening' | 'assembling' | 'ready';
export type InspectionAnglePreset = 'room' | 'front' | 'craft' | 'rear';

export interface StopWindow {
  stopIndex: number;
  productId: string;
  enter: number;
  dwellStart: number;
  dwellEnd: number;
  exit: number;
}

export const CAMPAIGN_LINE = 'HEAR THE UNSEEN.';

/**
 * Scroll journey windows along normalized [0..1] homepage scroll.
 * Designed so each of the 5 room products gets a generous, calm dwell plateau
 * where the camera holds steady on the Left and the editorial sheet is crisp on the Right.
 */
export const STOP_WINDOWS: StopWindow[] = [
  {
    stopIndex: 0,
    productId: 'alpha-monolith-01',
    enter: 0.07,
    dwellStart: 0.11,
    dwellEnd: 0.23,
    exit: 0.26,
  },
  {
    stopIndex: 1,
    productId: 'alpha-arc-atmos',
    enter: 0.25,
    dwellStart: 0.29,
    dwellEnd: 0.41,
    exit: 0.44,
  },
  {
    stopIndex: 2,
    productId: 'alpha-terra-sub',
    enter: 0.43,
    dwellStart: 0.47,
    dwellEnd: 0.59,
    exit: 0.62,
  },
  {
    stopIndex: 3,
    productId: 'alpha-nomad-pro',
    enter: 0.61,
    dwellStart: 0.65,
    dwellEnd: 0.76,
    exit: 0.79,
  },
  {
    stopIndex: 4,
    productId: 'alpha-iso-dock',
    enter: 0.78,
    dwellStart: 0.81,
    dwellEnd: 0.90,
    exit: 0.93,
  },
];

export interface TimelineSnapshot {
  phase: ExperiencePhase;
  typedCount: number;
  openingFade: number;
  assemblyProgress: number;
  scrollProgress: number;
  activeStopIndex: number;
  isClosingSection: boolean;
  isInspecting: boolean;
  activeAnglePreset: InspectionAnglePreset;
  yawOffset: number;
  pitchOffset: number;
  zoomFactor: number;
}

/**
 * High-frequency mutable state read directly inside R3F useFrame() at 60fps
 * without triggering React component re-renders on every animation frame.
 */
export const liveTimeline = {
  phase: 'opening' as ExperiencePhase,
  typedCount: 0,
  openingFade: 1,
  assemblyProgress: 0,
  scrollProgress: 0,
  smoothedScroll: 0,
  activeStopIndex: -1,
  isClosingSection: false,
  isInspecting: false,
  activeAnglePreset: 'room' as InspectionAnglePreset,
  yawOffset: 0,
  targetYawOffset: 0,
  pitchOffset: 0,
  targetPitchOffset: 0,
  zoomFactor: 1,
  targetZoomFactor: 1,
};

let snapshot: TimelineSnapshot = {
  phase: 'opening',
  typedCount: 0,
  openingFade: 1,
  assemblyProgress: 0,
  scrollProgress: 0,
  activeStopIndex: -1,
  isClosingSection: false,
  isInspecting: false,
  activeAnglePreset: 'room',
  yawOffset: 0,
  pitchOffset: 0,
  zoomFactor: 1,
};

const listeners = new Set<() => void>();
let rafId: number | null = null;
let sequenceStartMs = 0;
let assemblyAnchorMs: number | null = null;
let roomSceneMounted = false;
const firedSoundCues = new Set<string>();

export function notifyRoomSceneMounted(): void {
  roomSceneMounted = true;
  if (typeof window !== 'undefined') {
    (window as unknown as { __ALPHA2_ROOM_READY__?: boolean }).__ALPHA2_ROOM_READY__ = true;
  }
}

function notifySnapshot(): void {
  snapshot = {
    phase: liveTimeline.phase,
    typedCount: liveTimeline.typedCount,
    openingFade: Number(liveTimeline.openingFade.toFixed(2)),
    assemblyProgress: Number(liveTimeline.assemblyProgress.toFixed(2)),
    scrollProgress: Number(liveTimeline.scrollProgress.toFixed(3)),
    activeStopIndex: liveTimeline.activeStopIndex,
    isClosingSection: liveTimeline.isClosingSection,
    isInspecting: liveTimeline.isInspecting,
    activeAnglePreset: liveTimeline.activeAnglePreset,
    yawOffset: Number(liveTimeline.targetYawOffset.toFixed(2)),
    pitchOffset: Number(liveTimeline.targetPitchOffset.toFixed(2)),
    zoomFactor: Number(liveTimeline.targetZoomFactor.toFixed(2)),
  };
  listeners.forEach((fn) => fn());
}

function fireSoundOnce(id: string, fn: () => void): void {
  if (firedSoundCues.has(id)) return;
  firedSoundCues.add(id);
  fn();
}

function evaluateAssemblySoundCues(p: number): void {
  // Stage A: Architectural shell locks
  if (p >= 0.04) fireSoundOnce('arch-floor', () => installationSound.triggerArchitecturalLock(0.0, 68));
  if (p >= 0.16) fireSoundOnce('arch-walls', () => installationSound.triggerArchitecturalLock(-0.35, 78));
  if (p >= 0.28) fireSoundOnce('arch-window', () => installationSound.triggerArchitecturalLock(-0.65, 92));

  // Stage B: Furniture installation
  if (p >= 0.26) fireSoundOnce('furn-console', () => installationSound.triggerFurnitureSettle(1.25, 0.05));
  if (p >= 0.36) fireSoundOnce('furn-sofa', () => installationSound.triggerFurnitureSettle(1.35, 0.15));
  if (p >= 0.45) fireSoundOnce('furn-tables', () => installationSound.triggerFurnitureSettle(0.95, -0.2));

  // Stage C: 5 ALPHA products glide & land
  if (p >= 0.47) fireSoundOnce('glide-monolith', () => installationSound.triggerProductGlide(-0.55, 340));
  if (p >= 0.56) fireSoundOnce('glide-arc', () => installationSound.triggerProductGlide(0.0, 410));
  if (p >= 0.65) fireSoundOnce('glide-nomad', () => installationSound.triggerProductGlide(-0.15, 470));

  if (p >= 0.77) fireSoundOnce('land-monolith', () => installationSound.triggerProductLand(4.6, -0.55));
  if (p >= 0.81) fireSoundOnce('land-arc', () => installationSound.triggerProductLand(5.4, 0.0));
  if (p >= 0.84) fireSoundOnce('land-sub', () => installationSound.triggerProductLand(13.2, 0.48));
  if (p >= 0.86) fireSoundOnce('land-nomad', () => installationSound.triggerProductLand(1.15, -0.12));
  if (p >= 0.88) fireSoundOnce('land-dock', () => installationSound.triggerProductLand(0.62, 0.45));

  // Stage D: Warm room activation
  if (p >= 0.94) fireSoundOnce('room-activate', () => installationSound.triggerRoomActivation());
}

export function startIntroAndAssembly(skipImmediately = false): void {
  if (rafId !== null) {
    cancelAnimationFrame(rafId);
    rafId = null;
  }
  firedSoundCues.clear();

  if (skipImmediately) {
    liveTimeline.phase = 'ready';
    liveTimeline.typedCount = CAMPAIGN_LINE.length;
    liveTimeline.openingFade = 0;
    liveTimeline.assemblyProgress = 1;
    notifySnapshot();
    return;
  }

  liveTimeline.phase = 'opening';
  liveTimeline.typedCount = 0;
  liveTimeline.openingFade = 1;
  liveTimeline.assemblyProgress = 0;
  sequenceStartMs = performance.now();
  assemblyAnchorMs = null;
  notifySnapshot();

  // Timeline choreography:
  // 1. Character-by-character "HEAR THE UNSEEN." begins immediately (~1.45s).
  // 2. Once typing finishes AND the 3D Listening Room assets have mounted inside Suspense,
  //    the architectural threshold parts smoothly into the 5.4s 4-stage parallel assembly!
  const TYPE_START_MS = 160;
  const MS_PER_CHAR = 76;
  const MIN_TYPING_DONE_MS = TYPE_START_MS + CAMPAIGN_LINE.length * MS_PER_CHAR + 420;
  const FADE_DURATION_MS = 900;
  const ASSEMBLY_DURATION_MS = 5400;

  let lastNotifiedChar = -1;
  let lastNotifiedTenth = -1;

  const tick = (now: number) => {
    const elapsed = now - sequenceStartMs;

    // 1. Character-by-character campaign line
    const rawChars = Math.floor(Math.max(0, elapsed - TYPE_START_MS) / MS_PER_CHAR);
    const nextChars = Math.min(CAMPAIGN_LINE.length, rawChars);
    if (nextChars !== liveTimeline.typedCount) {
      liveTimeline.typedCount = nextChars;
      if (nextChars > 0 && nextChars <= CAMPAIGN_LINE.length) {
        installationSound.triggerUiTick(520 + nextChars * 12);
      }
    }

    // 2. Begin veil fade & 4-stage parallel assembly only after typing completes AND 3D room is mounted (with 6s safety cap)
    const canBeginAssembly =
      elapsed >= MIN_TYPING_DONE_MS && (roomSceneMounted || elapsed >= 6500);

    if (canBeginAssembly && assemblyAnchorMs === null) {
      assemblyAnchorMs = now;
    }

    if (assemblyAnchorMs !== null) {
      const asmElapsed = now - assemblyAnchorMs;
      const f = Math.min(1, asmElapsed / FADE_DURATION_MS);
      liveTimeline.openingFade = 1 - f * f * (3 - 2 * f);
      if (liveTimeline.phase === 'opening' && f > 0.12) {
        liveTimeline.phase = 'assembling';
      }

      const rawP = Math.min(1, asmElapsed / ASSEMBLY_DURATION_MS);
      liveTimeline.assemblyProgress = rawP;
      evaluateAssemblySoundCues(rawP);

      if (rawP >= 1) {
        liveTimeline.assemblyProgress = 1;
        liveTimeline.openingFade = 0;
        liveTimeline.phase = 'ready';
        notifySnapshot();
        rafId = null;
        return;
      }
    }

    const tenth = Math.floor(liveTimeline.assemblyProgress * 20);
    if (liveTimeline.typedCount !== lastNotifiedChar || tenth !== lastNotifiedTenth) {
      lastNotifiedChar = liveTimeline.typedCount;
      lastNotifiedTenth = tenth;
      notifySnapshot();
    }

    rafId = requestAnimationFrame(tick);
  };

  rafId = requestAnimationFrame(tick);
}

export function skipIntroAndCompleteRoom(): void {
  startIntroAndAssembly(true);
}

export function computeActiveStopFromScroll(s: number): number {
  for (const w of STOP_WINDOWS) {
    if (s >= w.enter && s <= w.exit) {
      return w.stopIndex;
    }
  }
  return -1;
}

export function setScrollProgress(nextRaw: number): void {
  const clamped = Math.max(0, Math.min(1, nextRaw));
  const prevStop = liveTimeline.activeStopIndex;
  const nextStop = computeActiveStopFromScroll(clamped);
  const nextClosing = clamped >= 0.925;

  liveTimeline.scrollProgress = clamped;
  liveTimeline.activeStopIndex = nextStop;
  liveTimeline.isClosingSection = nextClosing;

  // Whenever the user scrolls from one product chapter to another, smoothly release custom orbit offsets
  // so page scroll is NEVER trapped and every product opens in its hero composition.
  if (nextStop !== prevStop) {
    liveTimeline.isInspecting = false;
    liveTimeline.activeAnglePreset = 'room';
    liveTimeline.targetYawOffset = 0;
    liveTimeline.targetPitchOffset = 0;
    liveTimeline.targetZoomFactor = 1;
  }

  if (
    nextStop !== snapshot.activeStopIndex ||
    nextClosing !== snapshot.isClosingSection ||
    Math.abs(clamped - snapshot.scrollProgress) >= 0.012
  ) {
    notifySnapshot();
  }
}

export function adjustProductOrbit(deltaYaw: number, deltaPitch: number): void {
  if (liveTimeline.activeStopIndex < 0) return;
  liveTimeline.isInspecting = true;
  liveTimeline.targetYawOffset += deltaYaw;
  liveTimeline.targetPitchOffset = Math.max(
    -0.28,
    Math.min(0.42, liveTimeline.targetPitchOffset + deltaPitch)
  );
  notifySnapshot();
}

export function adjustProductZoom(deltaZoom: number): void {
  if (liveTimeline.activeStopIndex < 0) return;
  liveTimeline.isInspecting = true;
  liveTimeline.targetZoomFactor = Math.max(
    0.74,
    Math.min(1.34, liveTimeline.targetZoomFactor + deltaZoom)
  );
  notifySnapshot();
}

export function applyAnglePreset(preset: InspectionAnglePreset): void {
  if (liveTimeline.activeStopIndex < 0) return;
  installationSound.triggerUiTick(690);
  liveTimeline.activeAnglePreset = preset;

  if (preset === 'room') {
    liveTimeline.isInspecting = false;
    liveTimeline.targetYawOffset = 0;
    liveTimeline.targetPitchOffset = 0;
    liveTimeline.targetZoomFactor = 1;
  } else if (preset === 'front') {
    liveTimeline.isInspecting = true;
    liveTimeline.targetYawOffset = 0.0;
    liveTimeline.targetPitchOffset = 0.04;
    liveTimeline.targetZoomFactor = 0.88;
  } else if (preset === 'craft') {
    liveTimeline.isInspecting = true;
    liveTimeline.targetYawOffset = 0.62;
    liveTimeline.targetPitchOffset = 0.14;
    liveTimeline.targetZoomFactor = 0.90;
  } else if (preset === 'rear') {
    liveTimeline.isInspecting = true;
    liveTimeline.targetYawOffset = Math.PI;
    liveTimeline.targetPitchOffset = 0.06;
    liveTimeline.targetZoomFactor = 0.90;
  }
  notifySnapshot();
}

export function resetProductInspection(): void {
  applyAnglePreset('room');
}

export function scrollToStop(stopIndex: number): void {
  if (typeof window === 'undefined') return;
  if (liveTimeline.phase !== 'ready') {
    skipIntroAndCompleteRoom();
  }
  const win = STOP_WINDOWS[stopIndex];
  if (!win) return;
  const targetNormalized = (win.dwellStart + win.dwellEnd) * 0.5;
  const maxScroll = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
  window.scrollTo({
    top: targetNormalized * maxScroll,
    behavior: 'smooth',
  });
}

export function scrollToClosing(): void {
  if (typeof window === 'undefined') return;
  if (liveTimeline.phase !== 'ready') {
    skipIntroAndCompleteRoom();
  }
  const maxScroll = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
  window.scrollTo({
    top: maxScroll * 0.965,
    behavior: 'smooth',
  });
}

export function useTimelineSnapshot(): TimelineSnapshot {
  return useSyncExternalStore(
    (listener) => {
      listeners.add(listener);
      return () => listeners.delete(listener);
    },
    () => snapshot,
    () => snapshot
  );
}

/** Smooth critically-damped interpolation helper for 4-stage parallel assembly */
export function evalStageProgress(masterProgress: number, start: number, end: number): number {
  if (masterProgress <= start) return 0;
  if (masterProgress >= end) return 1;
  const t = (masterProgress - start) / (end - start);
  // Quintic smooth-out with subtle physical weight
  const inv = 1 - t;
  return 1 - inv * inv * inv * (1 + 0.6 * t);
}
