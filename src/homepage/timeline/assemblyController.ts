import { useSyncExternalStore } from 'react';
import { installationSound } from '../../audio/installationSound';
import { ROOM_PRODUCT_PLACEMENTS } from '../../catalog/products';

export type ExperiencePhase = 'arrival' | 'opening' | 'assembling' | 'ready';

export interface ChapterWindow {
  stopIndex: number;
  productId: string;
  start: number;
  approachEnd: number;
  choreoEnd: number;
  dwellEnd: number;
  end: number;
}

export const CAMPAIGN_LINE = 'HEAR THE UNSEEN.';
export const SECONDARY_OPENING_LINE = 'A ROOM. A SOUND. A NEW PERSPECTIVE.';

/**
 * Five continuous scroll chapters across normalized homepage scroll [0..1]:
 * - [0.000 .. 0.055]: Completed architectural room hold + subtle "Scroll to explore"
 * - [0.055 .. 0.930]: Five continuous product journeys (0.175 normalized span each)
 * - [0.930 .. 1.000]: Wide architectural return & brand finale
 */
export const CHAPTER_WINDOWS: ChapterWindow[] = ROOM_PRODUCT_PLACEMENTS.map((p, idx) => {
  const span = 0.175;
  const start = 0.055 + idx * span;
  return {
    stopIndex: idx,
    productId: p.productId,
    start,
    approachEnd: start + span * 0.24,
    choreoEnd: start + span * 0.70,
    dwellEnd: start + span * 0.88,
    end: start + span,
  };
});

export interface ProductSculpturalPose {
  yaw: number;
  pitchX: number;
  slantZ: number;
  zoomPulse: number;
}

/**
 * Non-linear 20% / 60% / 20% sculptural 360-degree rotation & short inspection zoom curve:
 * - First 20% (r in 0.00..0.20): Confident, relatively quick reveal (covers 38% of total angle).
 * - Middle 60% (r in 0.20..0.80): Slower, deliberate inspection (38% -> 86%) with subtle X-axis
 *   depth variation, small Z-axis sculptural inclination, and a brief purposeful detail zoom.
 * - Final 20% (r in 0.80..1.00): Controlled quintic deceleration into the curated three-quarter view.
 */
export function evalSculpturalChoreography(
  rRaw: number,
  direction: 1 | -1,
  sculpturalRestYaw: number,
  maxPitchX: number,
  maxSlantZ: number,
  inspectionZoomDepth: number
): ProductSculpturalPose {
  const r = Math.max(0, Math.min(1, rRaw));
  const totalYaw = direction * Math.PI * 2 + sculpturalRestYaw;

  let progressYaw = 0;
  if (r <= 0.20) {
    // Smooth cubic accelerate-into-cruise reaching 0.38 at r = 0.20 (slope matching = 0.80)
    const u = r / 0.20;
    // Hermite p(0)=0, p(1)=0.38, m0=0.0, m1=0.16 (so dr slope = 0.16 / 0.20 = 0.80!)
    const u2 = u * u;
    const u3 = u2 * u;
    progressYaw = (2 * u3 - 3 * u2 + 1) * 0 + (u3 - 2 * u2 + u) * 0 + (-2 * u3 + 3 * u2) * 0.38 + (u3 - u2) * 0.16;
  } else if (r <= 0.80) {
    // Steady slow luxury inspection across middle 60% (slope = 0.48 / 0.60 = 0.80)
    const u = (r - 0.20) / 0.60;
    progressYaw = 0.38 + u * 0.48;
  } else {
    // Controlled deceleration from 0.86 -> 1.00 across final 20% (matching entry slope 0.80 -> exit slope 0)
    const u = (r - 0.80) / 0.20;
    const u2 = u * u;
    const u3 = u2 * u;
    const h00 = 2 * u3 - 3 * u2 + 1;
    const h10 = u3 - 2 * u2 + u;
    const h01 = -2 * u3 + 3 * u2;
    progressYaw = h00 * 0.86 + h10 * 0.16 + h01 * 1.0;
  }

  // Subtle X-axis depth reveal & small sculptural Z-axis slant peaking smoothly in middle 60%
  let bellXZ = 0;
  if (r > 0.08 && r < 0.92) {
    const w = (r - 0.08) / 0.84;
    const s = Math.sin(Math.PI * w);
    bellXZ = s * s;
  }

  // Short purposeful inspection zoom (active briefly inside r in [0.34 .. 0.68], much shorter than camera journey)
  let zoomPulse = 0;
  if (r > 0.34 && r < 0.68) {
    const zw = (r - 0.34) / 0.34;
    const zs = Math.sin(Math.PI * zw);
    zoomPulse = zs * zs * inspectionZoomDepth;
  }

  return {
    yaw: progressYaw * totalYaw,
    pitchX: bellXZ * maxPitchX,
    slantZ: bellXZ * maxSlantZ * direction,
    zoomPulse,
  };
}

export interface TimelineSnapshot {
  phase: ExperiencePhase;
  typedCount: number;
  showSecondaryLine: boolean;
  openingRetract: number;
  assemblyProgress: number;
  scrollProgress: number;
  activeStopIndex: number;
  chapterLocalU: number;
  infoGatherProgress: number;
  infoExitProgress: number;
  isClosingSection: boolean;
  hasInteractedWithProduct: boolean;
  isManualInspect: boolean;
}

export const liveTimeline = {
  phase: 'arrival' as ExperiencePhase,
  typedCount: 0,
  showSecondaryLine: false,
  openingRetract: 0,
  assemblyProgress: 0,
  scrollProgress: 0,
  smoothedScroll: 0,
  activeStopIndex: -1,
  chapterLocalU: 0,
  infoGatherProgress: 0,
  infoExitProgress: 0,
  isClosingSection: false,
  hasInteractedWithProduct: false,
  isManualInspect: false,
  manualYawOffset: 0,
  targetManualYawOffset: 0,
  manualPitchOffset: 0,
  targetManualPitchOffset: 0,
  manualZoomFactor: 1,
  targetManualZoomFactor: 1,
};

let snapshot: TimelineSnapshot = {
  phase: 'arrival',
  typedCount: 0,
  showSecondaryLine: false,
  openingRetract: 0,
  assemblyProgress: 0,
  scrollProgress: 0,
  activeStopIndex: -1,
  chapterLocalU: 0,
  infoGatherProgress: 0,
  infoExitProgress: 0,
  isClosingSection: false,
  hasInteractedWithProduct: false,
  isManualInspect: false,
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
    showSecondaryLine: liveTimeline.showSecondaryLine,
    openingRetract: Number(liveTimeline.openingRetract.toFixed(2)),
    assemblyProgress: Number(liveTimeline.assemblyProgress.toFixed(2)),
    scrollProgress: Number(liveTimeline.scrollProgress.toFixed(3)),
    activeStopIndex: liveTimeline.activeStopIndex,
    chapterLocalU: Number(liveTimeline.chapterLocalU.toFixed(3)),
    infoGatherProgress: Number(liveTimeline.infoGatherProgress.toFixed(2)),
    infoExitProgress: Number(liveTimeline.infoExitProgress.toFixed(2)),
    isClosingSection: liveTimeline.isClosingSection,
    hasInteractedWithProduct: liveTimeline.hasInteractedWithProduct,
    isManualInspect: liveTimeline.isManualInspect,
  };
  if (typeof window !== 'undefined') {
    (window as unknown as { __ALPHA2_ASSEMBLY_PROGRESS__?: number }).__ALPHA2_ASSEMBLY_PROGRESS__ =
      liveTimeline.assemblyProgress;
  }
  listeners.forEach((fn) => fn());
}

function fireSoundOnce(id: string, fn: () => void): void {
  if (firedSoundCues.has(id)) return;
  firedSoundCues.add(id);
  fn();
}

function evaluateAssemblySoundCues(p: number): void {
  if (p >= 0.03) fireSoundOnce('arch-floor', () => installationSound.triggerArchitecturalLock(0.0, 68));
  if (p >= 0.14) fireSoundOnce('arch-walls', () => installationSound.triggerArchitecturalLock(-0.35, 78));
  if (p >= 0.25) fireSoundOnce('arch-window', () => installationSound.triggerArchitecturalLock(-0.65, 92));

  if (p >= 0.24) fireSoundOnce('furn-console', () => installationSound.triggerFurnitureSettle(1.25, 0.05));
  if (p >= 0.34) fireSoundOnce('furn-sofa', () => installationSound.triggerFurnitureSettle(1.35, 0.15));
  if (p >= 0.44) fireSoundOnce('furn-tables', () => installationSound.triggerFurnitureSettle(0.95, -0.2));

  if (p >= 0.46) fireSoundOnce('glide-monolith', () => installationSound.triggerProductGlide(-0.55, 340));
  if (p >= 0.55) fireSoundOnce('glide-arc', () => installationSound.triggerProductGlide(0.0, 410));
  if (p >= 0.64) fireSoundOnce('glide-nomad', () => installationSound.triggerProductGlide(-0.15, 470));

  if (p >= 0.78) fireSoundOnce('land-monolith', () => installationSound.triggerProductLand(4.6, -0.55));
  if (p >= 0.82) fireSoundOnce('land-arc', () => installationSound.triggerProductLand(5.4, 0.0));
  if (p >= 0.85) fireSoundOnce('land-sub', () => installationSound.triggerProductLand(13.2, 0.48));
  if (p >= 0.87) fireSoundOnce('land-nomad', () => installationSound.triggerProductLand(1.15, -0.12));
  if (p >= 0.89) fireSoundOnce('land-dock', () => installationSound.triggerProductLand(0.62, 0.45));

  if (p >= 0.94) fireSoundOnce('room-activate', () => installationSound.triggerRoomActivation());
}

export function startIntroAndAssembly(skipImmediately = false): void {
  if (rafId !== null) {
    cancelAnimationFrame(rafId);
    rafId = null;
  }
  firedSoundCues.clear();

  if (typeof window !== 'undefined') {
    const freezeParam = new URLSearchParams(window.location.search).get('freezeAssembly');
    if (freezeParam !== null) {
      const frozen = Math.max(0, Math.min(1, Number(freezeParam)));
      liveTimeline.phase = 'assembling';
      liveTimeline.typedCount = CAMPAIGN_LINE.length;
      liveTimeline.showSecondaryLine = false;
      liveTimeline.openingRetract = 1;
      liveTimeline.assemblyProgress = frozen;
      notifySnapshot();
      return;
    }
  }

  if (skipImmediately) {
    liveTimeline.phase = 'ready';
    liveTimeline.typedCount = CAMPAIGN_LINE.length;
    liveTimeline.showSecondaryLine = false;
    liveTimeline.openingRetract = 1;
    liveTimeline.assemblyProgress = 1;
    notifySnapshot();
    return;
  }

  // Stage 00: Almost-black architectural arrival (no navbar, no cards)
  liveTimeline.phase = 'arrival';
  liveTimeline.typedCount = 0;
  liveTimeline.showSecondaryLine = false;
  liveTimeline.openingRetract = 0;
  liveTimeline.assemblyProgress = 0;
  sequenceStartMs = performance.now();
  assemblyAnchorMs = null;
  notifySnapshot();

  // Stage 00 -> Stage 01 -> Part 3 Visible Parallel Room Assembly:
  // 0.00s - 0.45s: Stage 00 quiet dark architectural threshold
  // 0.45s - 1.85s: Stage 01 character-by-character "HEAR THE UNSEEN."
  // 1.95s - 2.95s: Emotional hold + subtle "A ROOM. A SOUND. A NEW PERSPECTIVE."
  // 2.95s - 3.60s: Masked typographic retraction -> UNOBSTRUCTED 3D VIEWPORT!
  // 3.10s - 8.60s: Full 5.5s visible parallel architecture + furniture + ALPHA product assembly!
  const TYPE_START_MS = 450;
  const MS_PER_CHAR = 82;
  const SECONDARY_LINE_MS = TYPE_START_MS + CAMPAIGN_LINE.length * MS_PER_CHAR + 220;
  const READY_FOR_ASSEMBLY_MS = SECONDARY_LINE_MS + 900;
  const RETRACT_DURATION_MS = 680;
  const ASSEMBLY_DURATION_MS = 5500;

  let lastChar = -1;
  let lastBucket = -1;
  let lastSec = false;

  const tick = (now: number) => {
    const elapsed = now - sequenceStartMs;

    if (elapsed >= TYPE_START_MS && liveTimeline.phase === 'arrival') {
      liveTimeline.phase = 'opening';
    }

    const rawChars = Math.floor(Math.max(0, elapsed - TYPE_START_MS) / MS_PER_CHAR);
    const nextChars = Math.min(CAMPAIGN_LINE.length, rawChars);
    if (nextChars !== liveTimeline.typedCount) {
      liveTimeline.typedCount = nextChars;
      if (nextChars > 0 && nextChars <= CAMPAIGN_LINE.length) {
        installationSound.triggerUiTick(480 + nextChars * 10);
      }
    }

    if (elapsed >= SECONDARY_LINE_MS && !liveTimeline.showSecondaryLine) {
      liveTimeline.showSecondaryLine = true;
    }

    const canStartAssembly =
      elapsed >= READY_FOR_ASSEMBLY_MS && (roomSceneMounted || elapsed >= 6800);

    if (canStartAssembly && assemblyAnchorMs === null) {
      assemblyAnchorMs = now;
    }

    if (assemblyAnchorMs !== null) {
      const asmElapsed = now - assemblyAnchorMs;
      const retractRaw = Math.min(1, asmElapsed / RETRACT_DURATION_MS);
      liveTimeline.openingRetract = retractRaw * retractRaw * (3 - 2 * retractRaw);

      if (retractRaw > 0.15 && liveTimeline.phase !== 'assembling') {
        liveTimeline.phase = 'assembling';
      }

      // Begin visible room + furniture + product assembly as text retracts so visitor sees 100% of construction!
      const rawP = Math.min(1, Math.max(0, (asmElapsed - 120) / ASSEMBLY_DURATION_MS));
      liveTimeline.assemblyProgress = rawP;
      evaluateAssemblySoundCues(rawP);

      if (rawP >= 1) {
        liveTimeline.assemblyProgress = 1;
        liveTimeline.openingRetract = 1;
        liveTimeline.phase = 'ready';
        notifySnapshot();
        rafId = null;
        return;
      }
    }

    const bucket = Math.floor(liveTimeline.assemblyProgress * 25 + liveTimeline.openingRetract * 10);
    if (
      liveTimeline.typedCount !== lastChar ||
      bucket !== lastBucket ||
      liveTimeline.showSecondaryLine !== lastSec
    ) {
      lastChar = liveTimeline.typedCount;
      lastBucket = bucket;
      lastSec = liveTimeline.showSecondaryLine;
      notifySnapshot();
    }

    rafId = requestAnimationFrame(tick);
  };

  rafId = requestAnimationFrame(tick);
}

export function skipIntroAndCompleteRoom(): void {
  startIntroAndAssembly(true);
}

function clamp01(v: number): number {
  return Math.max(0, Math.min(1, v));
}

export function updateChapterMetricsFromScroll(sRaw: number): void {
  const s = clamp01(sRaw);
  const prevStop = liveTimeline.activeStopIndex;

  let activeIdx = -1;
  let localU = 0;
  let gather = 0;
  let exit = 0;

  for (const ch of CHAPTER_WINDOWS) {
    if (s >= ch.start && s < ch.end) {
      activeIdx = ch.stopIndex;
      localU = (s - ch.start) / (ch.end - ch.start);
      // Editorial composition gathers from center once camera approaches product (localU 0.18..0.44)
      gather = clamp01((localU - 0.18) / 0.26);
      // Editorial composition disassembles cleanly via masks as user scrolls out (localU 0.85..0.98)
      exit = clamp01((localU - 0.85) / 0.13);
      break;
    }
  }

  const nextClosing = s >= 0.935;

  liveTimeline.scrollProgress = s;
  liveTimeline.activeStopIndex = activeIdx;
  liveTimeline.chapterLocalU = localU;
  liveTimeline.infoGatherProgress = gather;
  liveTimeline.infoExitProgress = exit;
  liveTimeline.isClosingSection = nextClosing;

  if (activeIdx !== prevStop) {
    liveTimeline.isManualInspect = false;
    liveTimeline.targetManualYawOffset = 0;
    liveTimeline.targetManualPitchOffset = 0;
    liveTimeline.targetManualZoomFactor = 1;
  }
}

export function setScrollProgress(nextRaw: number): void {
  const clamped = clamp01(nextRaw);
  const jumpDelta = Math.abs(clamped - liveTimeline.scrollProgress);
  liveTimeline.scrollProgress = clamped;

  // Keep continuous wheel/touch scrolling (< 0.09 per event) silky-damped in RoomCameraDirector,
  // while snapping large programmatic scrollTo jumps (> 0.09) or pre-mount scrolls immediately.
  if (!roomSceneMounted || jumpDelta > 0.09) {
    liveTimeline.smoothedScroll = clamped;
    syncSnapshotFromSmoothedScroll();
  }
}

/**
 * Called by RoomCameraDirector inside R3F useFrame() after updating smoothedScroll,
 * ensuring Camera, 3D Product Choreography, and Right Editorial Card stay in 100% lockstep!
 */
export function syncSnapshotFromSmoothedScroll(): void {
  const prevStop = snapshot.activeStopIndex;
  const prevGather = snapshot.infoGatherProgress;
  const prevExit = snapshot.infoExitProgress;
  const prevClosing = snapshot.isClosingSection;

  updateChapterMetricsFromScroll(liveTimeline.smoothedScroll);

  if (
    liveTimeline.activeStopIndex !== prevStop ||
    liveTimeline.isClosingSection !== prevClosing ||
    Math.abs(liveTimeline.infoGatherProgress - prevGather) >= 0.025 ||
    Math.abs(liveTimeline.infoExitProgress - prevExit) >= 0.025 ||
    Math.abs(liveTimeline.smoothedScroll - snapshot.scrollProgress) >= 0.015
  ) {
    snapshot = {
      ...snapshot,
      scrollProgress: Number(liveTimeline.smoothedScroll.toFixed(3)),
      activeStopIndex: liveTimeline.activeStopIndex,
      chapterLocalU: Number(liveTimeline.chapterLocalU.toFixed(3)),
      infoGatherProgress: Number(liveTimeline.infoGatherProgress.toFixed(2)),
      infoExitProgress: Number(liveTimeline.infoExitProgress.toFixed(2)),
      isClosingSection: liveTimeline.isClosingSection,
      isManualInspect: liveTimeline.isManualInspect,
    };
    listeners.forEach((fn) => fn());
  }
}

export function adjustProductOrbit(deltaYaw: number, deltaPitch: number): void {
  if (liveTimeline.activeStopIndex < 0) return;
  liveTimeline.hasInteractedWithProduct = true;
  liveTimeline.isManualInspect = true;
  liveTimeline.targetManualYawOffset += deltaYaw;
  liveTimeline.targetManualPitchOffset = Math.max(
    -0.26,
    Math.min(0.36, liveTimeline.targetManualPitchOffset + deltaPitch)
  );
  notifySnapshot();
}

export function adjustProductZoom(deltaZoom: number): void {
  if (liveTimeline.activeStopIndex < 0) return;
  liveTimeline.hasInteractedWithProduct = true;
  liveTimeline.isManualInspect = true;
  liveTimeline.targetManualZoomFactor = Math.max(
    0.76,
    Math.min(1.28, liveTimeline.targetManualZoomFactor + deltaZoom)
  );
  notifySnapshot();
}

export function resetProductInspection(): void {
  installationSound.triggerUiTick(620);
  liveTimeline.isManualInspect = false;
  liveTimeline.targetManualYawOffset = 0;
  liveTimeline.targetManualPitchOffset = 0;
  liveTimeline.targetManualZoomFactor = 1;
  notifySnapshot();
}

export function scrollToStop(stopIndex: number): void {
  if (typeof window === 'undefined') return;
  if (liveTimeline.phase !== 'ready') {
    skipIntroAndCompleteRoom();
  }
  const ch = CHAPTER_WINDOWS[stopIndex];
  if (!ch) return;
  // Scroll directly into the settled sculptural three-quarter dwell plateau (localU = 0.74)
  const targetNormalized = ch.start + (ch.end - ch.start) * 0.74;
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
    top: maxScroll * 0.975,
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

/** Quintic smooth deceleration curve with subtle physical contact weight */
export function evalStageProgress(masterProgress: number, start: number, end: number): number {
  if (masterProgress <= start) return 0;
  if (masterProgress >= end) return 1;
  const t = (masterProgress - start) / (end - start);
  const inv = 1 - t;
  return 1 - inv * inv * inv * inv * (1 + 0.5 * t);
}
