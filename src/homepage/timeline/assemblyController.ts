import { useSyncExternalStore } from 'react';
import gsap from 'gsap';
import { installationSound } from '../../audio/installationSound';
import { ROOM_PRODUCT_PLACEMENTS } from '../../catalog/products';
import { detectReducedMotion } from '../../rendering/quality';

export type ExperiencePhase = 'arrival' | 'opening' | 'opening-exit' | 'assembling' | 'ready';

export type CinematicState =
  | 'intro'
  | 'typography-exit'
  | 'room-assembly'
  | 'room-complete'
  | 'camera-approach'
  | 'product-launch'
  | 'product-rotation'
  | 'editorial-reveal'
  | 'inspection'
  | 'product-exit'
  | 'next-product-transition'
  | 'closing';

export interface ChapterWindow {
  stopIndex: number;
  productId: string;
  start: number;
  approachEnd: number;
  exitStart: number;
  end: number;
}

export const CAMPAIGN_LINE = 'HEAR THE UNSEEN.';
export const SECONDARY_OPENING_LINE = 'A ROOM. A SOUND. A NEW PERSPECTIVE.';

/**
 * Authored rhythmic character cadence (cumulative ms offsets from type start)
 * for "HEAR THE UNSEEN." — subtle poise after "HEAR " and "THE ", decisive final period.
 */
const AUTHORED_CHAR_OFFSETS_MS: number[] = [
  0,    // H
  74,   // E
  146,  // A
  222,  // R
  340,  // ' '
  455,  // T
  528,  // H
  602,  // E
  715,  // ' '
  825,  // U
  902,  // N
  980,  // S
  1056, // E
  1134, // E
  1214, // N
  1345, // .
];

/**
 * Five continuous scroll chapters across normalized homepage scroll [0..1]:
 * - [0.000 .. 0.060]: Completed architectural room hold ("Scroll to explore")
 * - [0.060 .. 0.920]: Five continuous product chapters (0.172 normalized span each)
 * - [0.920 .. 1.000]: Wide architectural return & brand finale
 */
export const CHAPTER_WINDOWS: ChapterWindow[] = ROOM_PRODUCT_PLACEMENTS.map((p, idx) => {
  const span = 0.172;
  const start = 0.06 + idx * span;
  return {
    stopIndex: idx,
    productId: p.productId,
    start,
    approachEnd: start + span * 0.24,
    exitStart: start + span * 0.86,
    end: start + span,
  };
});

export interface ProductSculpturalPose {
  yaw: number;
  pitchX: number;
  slantZ: number;
}

/**
 * Non-linear 20% / 60% / 20% sculptural 360-degree rotation curve:
 * - Initial 20% (r in 0.00..0.20): Confident reveal (covers 38% of angle).
 * - Middle 60% (r in 0.20..0.80): Slower inspection (38% -> 86%) with secondary X variation & subtle Z inclination.
 * - Final 20% (r in 0.80..1.00): Controlled C1 Hermite deceleration into curated three-quarter hero angle.
 */
export function evalSculpturalChoreography(
  rRaw: number,
  direction: 1 | -1,
  sculpturalRestYaw: number,
  maxPitchX: number,
  maxSlantZ: number
): ProductSculpturalPose {
  const r = Math.max(0, Math.min(1, rRaw));
  const totalYaw = direction * Math.PI * 2 + sculpturalRestYaw;

  let progressYaw = 0;
  if (r <= 0.20) {
    const u = r / 0.20;
    const u2 = u * u;
    const u3 = u2 * u;
    progressYaw = (-2 * u3 + 3 * u2) * 0.38 + (u3 - u2) * 0.16;
  } else if (r <= 0.80) {
    const u = (r - 0.20) / 0.60;
    progressYaw = 0.38 + u * 0.48;
  } else {
    const u = (r - 0.80) / 0.20;
    const u2 = u * u;
    const u3 = u2 * u;
    const h00 = 2 * u3 - 3 * u2 + 1;
    const h10 = u3 - 2 * u2 + u;
    const h01 = -2 * u3 + 3 * u2;
    progressYaw = h00 * 0.86 + h10 * 0.16 + h01 * 1.0;
  }

  let bellXZ = 0;
  if (r > 0.06 && r < 0.94) {
    const w = (r - 0.06) / 0.88;
    const s = Math.sin(Math.PI * w);
    bellXZ = s * s;
  }

  return {
    yaw: progressYaw * totalYaw,
    pitchX: bellXZ * maxPitchX,
    slantZ: bellXZ * maxSlantZ * direction,
  };
}

export interface ProductStageMotion {
  departProgress: number;
  spinProgress: number;
  detailZoomPulse: number;
  editorialCross: number;
  editorialSurface: number;
  eyebrowReveal: number;
  headlineReveal: number;
  copyReveal: number;
  specsReveal: number;
  actionReveal: number;
  stagePhase: 'idle' | 'entering' | 'zooming' | 'inspecting' | 'exiting';
}

function createInitialMotion(): ProductStageMotion {
  return {
    departProgress: 0,
    spinProgress: 0,
    detailZoomPulse: 0,
    editorialCross: 0,
    editorialSurface: 0,
    eyebrowReveal: 0,
    headlineReveal: 0,
    copyReveal: 0,
    specsReveal: 0,
    actionReveal: 0,
    stagePhase: 'idle',
  };
}

export const productMotions: ProductStageMotion[] = ROOM_PRODUCT_PLACEMENTS.map(() =>
  createInitialMotion()
);

const productTimelines: (gsap.core.Timeline | null)[] = ROOM_PRODUCT_PLACEMENTS.map(() => null);

export interface TimelineSnapshot {
  phase: ExperiencePhase;
  cinematicState: CinematicState;
  typedCount: number;
  showSecondaryLine: boolean;
  openingRetract: number;
  assemblyProgress: number;
  scrollProgress: number;
  activeStopIndex: number;
  visibleEditorialStopIndex: number;
  isClosingSection: boolean;
  hasInteractedWithProduct: boolean;
  isManualInspect: boolean;
  canInteractWithProduct: boolean;
}

export const liveTimeline = {
  phase: 'arrival' as ExperiencePhase,
  cinematicState: 'intro' as CinematicState,
  typedCount: 0,
  showSecondaryLine: false,
  openingRetract: 0,
  assemblyProgress: 0,
  rawScrollProgress: 0,
  scrollProgress: 0,
  smoothedScroll: 0,
  activeStopIndex: -1,
  visibleEditorialStopIndex: -1,
  chapterLocalU: 0,
  isClosingSection: false,
  hasInteractedWithProduct: false,
  isManualInspect: false,
  canInteractWithProduct: false,
  manualYawOffset: 0,
  targetManualYawOffset: 0,
  manualPitchOffset: 0,
  targetManualPitchOffset: 0,
  manualZoomFactor: 1,
  targetManualZoomFactor: 1,
  activeDepartProgress: 0,
  activeDetailZoomPulse: 0,
  activeProductWorldPos: null as [number, number, number] | null,
};

let snapshot: TimelineSnapshot = {
  phase: 'arrival',
  cinematicState: 'intro',
  typedCount: 0,
  showSecondaryLine: false,
  openingRetract: 0,
  assemblyProgress: 0,
  scrollProgress: 0,
  activeStopIndex: -1,
  visibleEditorialStopIndex: -1,
  isClosingSection: false,
  hasInteractedWithProduct: false,
  isManualInspect: false,
  canInteractWithProduct: false,
};

const listeners = new Set<() => void>();
let introRafId: number | null = null;
let sequenceStartMs = 0;
let assemblyAnchorMs: number | null = null;
let roomSceneMounted = false;
const firedSoundCues = new Set<string>();

// Gentle non-trapping scroll detent so fast wheel bursts don't skip product launch
let detentStopIndex = -1;
let detentUntilMs = 0;
let detentAnchorRawScroll = 0;

function syncWindowDebug(): void {
  if (typeof window === 'undefined') return;
  const w = window as unknown as Record<string, unknown>;
  w.__ALPHA2_ASSEMBLY_PROGRESS__ = liveTimeline.assemblyProgress;
  w.__ALPHA2_CINEMATIC_STATE__ = liveTimeline.cinematicState;
  const visIdx = liveTimeline.visibleEditorialStopIndex;
  w.__ALPHA2_PRODUCT_STAGE_PHASE__ =
    visIdx >= 0 ? productMotions[visIdx]?.stagePhase ?? 'idle' : 'idle';
}

export function notifyRoomSceneMounted(): void {
  roomSceneMounted = true;
  if (typeof window !== 'undefined') {
    (window as unknown as { __ALPHA2_ROOM_READY__?: boolean }).__ALPHA2_ROOM_READY__ = true;
  }
}

function notifySnapshot(): void {
  snapshot = {
    phase: liveTimeline.phase,
    cinematicState: liveTimeline.cinematicState,
    typedCount: liveTimeline.typedCount,
    showSecondaryLine: liveTimeline.showSecondaryLine,
    openingRetract: Number(liveTimeline.openingRetract.toFixed(2)),
    assemblyProgress: Number(liveTimeline.assemblyProgress.toFixed(2)),
    scrollProgress: Number(liveTimeline.smoothedScroll.toFixed(3)),
    activeStopIndex: liveTimeline.activeStopIndex,
    visibleEditorialStopIndex: liveTimeline.visibleEditorialStopIndex,
    isClosingSection: liveTimeline.isClosingSection,
    hasInteractedWithProduct: liveTimeline.hasInteractedWithProduct,
    isManualInspect: liveTimeline.isManualInspect,
    canInteractWithProduct: liveTimeline.canInteractWithProduct,
  };
  syncWindowDebug();
  listeners.forEach((fn) => fn());
}

function fireSoundOnce(id: string, fn: () => void): void {
  if (firedSoundCues.has(id)) return;
  firedSoundCues.add(id);
  fn();
}

function evaluateAssemblySoundCues(p: number): void {
  if (p >= 0.02) fireSoundOnce('arch-floor', () => installationSound.triggerArchitecturalLock(0.0, 68));
  if (p >= 0.12) fireSoundOnce('arch-walls', () => installationSound.triggerArchitecturalLock(-0.35, 78));
  if (p >= 0.22) fireSoundOnce('arch-window', () => installationSound.triggerArchitecturalLock(-0.65, 92));

  if (p >= 0.28) fireSoundOnce('furn-console', () => installationSound.triggerFurnitureSettle(1.25, 0.05));
  if (p >= 0.36) fireSoundOnce('furn-sofa', () => installationSound.triggerFurnitureSettle(1.35, 0.15));
  if (p >= 0.44) fireSoundOnce('furn-tables', () => installationSound.triggerFurnitureSettle(0.95, -0.2));

  if (p >= 0.48) fireSoundOnce('glide-monolith', () => installationSound.triggerProductGlide(-0.55, 340));
  if (p >= 0.56) fireSoundOnce('glide-arc', () => installationSound.triggerProductGlide(0.0, 410));
  if (p >= 0.64) fireSoundOnce('glide-nomad', () => installationSound.triggerProductGlide(-0.15, 470));

  if (p >= 0.76) fireSoundOnce('land-monolith', () => installationSound.triggerProductLand(4.6, -0.55));
  if (p >= 0.80) fireSoundOnce('land-arc', () => installationSound.triggerProductLand(5.4, 0.0));
  if (p >= 0.84) fireSoundOnce('land-sub', () => installationSound.triggerProductLand(13.2, 0.48));
  if (p >= 0.87) fireSoundOnce('land-nomad', () => installationSound.triggerProductLand(1.15, -0.12));
  if (p >= 0.90) fireSoundOnce('land-dock', () => installationSound.triggerProductLand(0.62, 0.45));

  if (p >= 0.95) fireSoundOnce('room-activate', () => installationSound.triggerRoomActivation());
}

function isInstantChoreoRequested(): boolean {
  if (typeof window === 'undefined') return false;
  if (detectReducedMotion()) return true;
  return new URLSearchParams(window.location.search).get('instantChoreo') === '1';
}

/**
 * TIMELINE B — Independent Time-Driven GSAP Product & Coordinated Cross-Stage Editorial Entrance!
 * Triggered by scroll arriving at a product's presentation zone, then executes on real clock time
 * regardless of scroll velocity.
 */
function launchProductPresentation(stopIndex: number): void {
  const m = productMotions[stopIndex];
  const placement = ROOM_PRODUCT_PLACEMENTS[stopIndex];
  if (!m || !placement) return;

  if (
    m.stagePhase === 'entering' ||
    m.stagePhase === 'zooming' ||
    m.stagePhase === 'inspecting'
  ) {
    return;
  }

  // Smoothly return any other departed product to its home plinth in the room
  for (let j = 0; j < productMotions.length; j++) {
    if (j !== stopIndex) {
      retractProductPresentation(j);
    }
  }

  if (productTimelines[stopIndex]) {
    productTimelines[stopIndex]!.kill();
    productTimelines[stopIndex] = null;
  }

  liveTimeline.visibleEditorialStopIndex = stopIndex;
  liveTimeline.canInteractWithProduct = false;

  if (isInstantChoreoRequested()) {
    m.departProgress = 1;
    m.spinProgress = 1;
    m.detailZoomPulse = 0;
    m.editorialCross = 1;
    m.editorialSurface = 1;
    m.eyebrowReveal = 1;
    m.headlineReveal = 1;
    m.copyReveal = 1;
    m.specsReveal = 1;
    m.actionReveal = 1;
    m.stagePhase = 'inspecting';
    liveTimeline.cinematicState = 'inspection';
    liveTimeline.canInteractWithProduct = true;
    notifySnapshot();
    return;
  }

  m.stagePhase = 'entering';
  liveTimeline.cinematicState = 'product-launch';
  installationSound.triggerProductGlide(placement.heroSide === 'left' ? -0.45 : 0.45, 390);
  notifySnapshot();

  const dur = placement.departDuration;
  const tl = gsap.timeline({
    onComplete: () => {
      m.stagePhase = 'inspecting';
      m.detailZoomPulse = 0;
      liveTimeline.cinematicState = 'inspection';
      liveTimeline.canInteractWithProduct = true;
      notifySnapshot();
    },
  });

  // 1. Product physical departure from installed room location -> foreground hero stage
  tl.to(
    m,
    {
      departProgress: 1,
      duration: dur * 0.88,
      ease: 'power3.inOut',
      onUpdate: () => {
        if (m.departProgress > 0.22 && liveTimeline.cinematicState === 'product-launch') {
          liveTimeline.cinematicState = 'product-rotation';
          syncWindowDebug();
        }
      },
    },
    0
  );

  // 2. Deliberate 360-degree sculptural rotation settling into three-quarter hero angle
  tl.to(
    m,
    {
      spinProgress: 1,
      duration: dur,
      ease: 'none', // Internal non-linear 20%/60%/20% C1 Hermite curve handled in evalSculpturalChoreography!
    },
    0
  );

  // 3. Coordinated Editorial Cross-Stage Arrival (emerges from product's side -> settles on opposite side!)
  const edStart = dur * 0.26;
  tl.call(
    () => {
      if (liveTimeline.cinematicState === 'product-rotation') {
        liveTimeline.cinematicState = 'editorial-reveal';
        syncWindowDebug();
      }
    },
    undefined,
    edStart
  );

  tl.to(
    m,
    {
      editorialCross: 1,
      duration: 1.18,
      ease: 'power3.out',
    },
    edStart
  );

  tl.to(
    m,
    {
      editorialSurface: 1,
      duration: 0.92,
      ease: 'expo.out',
    },
    edStart + 0.14
  );

  tl.to(m, { eyebrowReveal: 1, duration: 0.55, ease: 'power3.out' }, edStart + 0.16);
  tl.to(m, { headlineReveal: 1, duration: 0.78, ease: 'power3.out' }, edStart + 0.26);
  tl.to(m, { copyReveal: 1, duration: 0.72, ease: 'power3.out' }, edStart + 0.44);
  tl.to(m, { specsReveal: 1, duration: 0.65, ease: 'power3.out' }, edStart + 0.62);
  tl.to(m, { actionReveal: 1, duration: 0.60, ease: 'power3.out' }, edStart + 0.76);

  // 4. Brief, purposeful automated detail zoom after entrance rotation settles, then smooth return
  const zoomStart = dur + 0.06;
  tl.call(
    () => {
      m.stagePhase = 'zooming';
      syncWindowDebug();
    },
    undefined,
    zoomStart
  );

  tl.to(
    m,
    {
      detailZoomPulse: 1,
      duration: 0.54,
      ease: 'power2.inOut',
    },
    zoomStart
  );

  tl.to(
    m,
    {
      detailZoomPulse: 0,
      duration: 0.58,
      ease: 'power2.inOut',
    },
    zoomStart + 0.66
  );

  productTimelines[stopIndex] = tl;
}

/**
 * Smoothly retracts editorial content & returns the product to its physical room coordinates.
 */
function retractProductPresentation(stopIndex: number): void {
  const m = productMotions[stopIndex];
  if (!m) return;
  if (m.stagePhase === 'idle' || m.stagePhase === 'exiting') return;

  if (productTimelines[stopIndex]) {
    productTimelines[stopIndex]!.kill();
    productTimelines[stopIndex] = null;
  }

  m.stagePhase = 'exiting';
  if (liveTimeline.visibleEditorialStopIndex === stopIndex) {
    liveTimeline.canInteractWithProduct = false;
    liveTimeline.cinematicState = 'product-exit';
    notifySnapshot();
  }

  const tl = gsap.timeline({
    onComplete: () => {
      m.stagePhase = 'idle';
      m.editorialCross = 0;
      if (liveTimeline.visibleEditorialStopIndex === stopIndex) {
        liveTimeline.visibleEditorialStopIndex = -1;
        notifySnapshot();
      }
    },
  });

  tl.to(
    m,
    {
      actionReveal: 0,
      specsReveal: 0,
      copyReveal: 0,
      headlineReveal: 0,
      eyebrowReveal: 0,
      editorialSurface: 0,
      detailZoomPulse: 0,
      duration: 0.34,
      ease: 'power2.in',
    },
    0
  );

  tl.to(
    m,
    {
      departProgress: 0,
      spinProgress: 0,
      duration: 0.58,
      ease: 'power3.inOut',
    },
    0.06
  );

  productTimelines[stopIndex] = tl;
}

export function startIntroAndAssembly(skipImmediately = false): void {
  if (introRafId !== null) {
    cancelAnimationFrame(introRafId);
    introRafId = null;
  }
  firedSoundCues.clear();

  // Reset all product motions cleanly
  for (let i = 0; i < productMotions.length; i++) {
    if (productTimelines[i]) {
      productTimelines[i]!.kill();
      productTimelines[i] = null;
    }
    Object.assign(productMotions[i], createInitialMotion());
  }
  liveTimeline.visibleEditorialStopIndex = -1;
  liveTimeline.activeDepartProgress = 0;
  liveTimeline.activeDetailZoomPulse = 0;
  liveTimeline.canInteractWithProduct = false;

  if (typeof window !== 'undefined') {
    const freezeParam = new URLSearchParams(window.location.search).get('freezeAssembly');
    if (freezeParam !== null) {
      const frozen = Math.max(0, Math.min(1, Number(freezeParam)));
      liveTimeline.phase = 'assembling';
      liveTimeline.cinematicState = 'room-assembly';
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
    liveTimeline.cinematicState = 'room-complete';
    liveTimeline.typedCount = CAMPAIGN_LINE.length;
    liveTimeline.showSecondaryLine = false;
    liveTimeline.openingRetract = 1;
    liveTimeline.assemblyProgress = 1;
    notifySnapshot();
    updateChapterMetricsFromScroll(liveTimeline.smoothedScroll);
    return;
  }

  liveTimeline.phase = 'arrival';
  liveTimeline.cinematicState = 'intro';
  liveTimeline.typedCount = 0;
  liveTimeline.showSecondaryLine = false;
  liveTimeline.openingRetract = 0;
  liveTimeline.assemblyProgress = 0;
  sequenceStartMs = -1;
  assemblyAnchorMs = null;
  notifySnapshot();

  // Strictly Staged 4-Part Opening & Assembly (Clamped Real-Render Delta Accumulation):
  // - Stage A (Brand Introduction): Typewriter "HEAR THE UNSEEN." -> Secondary line -> Deliberate hold (waits for GPU warmup!)
  // - Stage B (Typography Exit): Dedicated 760ms masked vertical/depth exit; finishes 100% BEFORE room assembly begins!
  // - Stage C (Room Construction): 6400ms clamped real-render 10-stage overlapping room, furniture & ALPHA product installation!
  // - Stage D (Final Reveal): Progressive lighting lock + camera reveal + "SCROLL TO EXPLORE"
  const TYPE_START_MS = 200;
  const SECONDARY_LINE_MS =
    TYPE_START_MS + AUTHORED_CHAR_OFFSETS_MS[AUTHORED_CHAR_OFFSETS_MS.length - 1] + 180;
  const STAGE_A_HOLD_END_MS = SECONDARY_LINE_MS + 1150;
  const STAGE_B_EXIT_DURATION_MS = 760;
  const STAGE_C_ASSEMBLY_DURATION_MS = 6400;

  let prevTickMs = -1;
  let introElapsedMs = 0;
  let exitElapsedMs = 0;
  let assemblyElapsedMs = 0;
  let stageBStarted = false;
  let stageCStarted = false;
  let lastChar = -1;
  let lastSec = false;
  let lastBucket = -1;

  const tick = (now: number) => {
    if (sequenceStartMs < 0) {
      sequenceStartMs = now;
      prevTickMs = now;
    }
    // Clamp frame delta to <= 42ms so GPU shader compile or tab focus spikes NEVER skip animation frames!
    const rawDt = Math.max(0, now - prevTickMs);
    const dt = Math.min(42, rawDt);
    prevTickMs = now;
    introElapsedMs += dt;

    if (!stageBStarted) {
      if (introElapsedMs >= TYPE_START_MS && liveTimeline.phase === 'arrival') {
        liveTimeline.phase = 'opening';
      }

      const typeElapsed = introElapsedMs - TYPE_START_MS;
      let nextChars = 0;
      if (typeElapsed >= 0) {
        for (let i = 0; i < AUTHORED_CHAR_OFFSETS_MS.length; i++) {
          if (typeElapsed >= AUTHORED_CHAR_OFFSETS_MS[i]) {
            nextChars = i + 1;
          }
        }
      }

      if (nextChars !== liveTimeline.typedCount) {
        liveTimeline.typedCount = nextChars;
        if (nextChars > 0 && nextChars <= CAMPAIGN_LINE.length) {
          const ch = CAMPAIGN_LINE[nextChars - 1];
          if (ch !== ' ') {
            installationSound.triggerUiTick(460 + nextChars * 11);
          }
        }
      }

      if (introElapsedMs >= SECONDARY_LINE_MS && !liveTimeline.showSecondaryLine) {
        liveTimeline.showSecondaryLine = true;
      }

      // Only transition to Stage B once Stage A hold completes AND WebGL GPU warmup is ready (with 12s safety cap)
      const gpuReady = roomSceneMounted || now - sequenceStartMs >= 12000;
      if (introElapsedMs >= STAGE_A_HOLD_END_MS && gpuReady) {
        stageBStarted = true;
        assemblyAnchorMs = now;
        liveTimeline.phase = 'opening-exit';
        liveTimeline.cinematicState = 'typography-exit';
        notifySnapshot();
      } else if (
        liveTimeline.typedCount !== lastChar ||
        liveTimeline.showSecondaryLine !== lastSec
      ) {
        lastChar = liveTimeline.typedCount;
        lastSec = liveTimeline.showSecondaryLine;
        notifySnapshot();
      }
    } else if (!stageCStarted) {
      // STAGE B — Dedicated Typography Exit (assemblyProgress stays 0.00 until headline completely exits!)
      exitElapsedMs += dt;
      const u = Math.min(1, exitElapsedMs / STAGE_B_EXIT_DURATION_MS);
      // Smooth C1 cubic ease-in-out mask exit
      liveTimeline.openingRetract = u < 0.5 ? 4 * u * u * u : 1 - Math.pow(-2 * u + 2, 3) / 2;
      liveTimeline.assemblyProgress = 0;

      if (u >= 1) {
        liveTimeline.openingRetract = 1;
        stageCStarted = true;
        liveTimeline.phase = 'assembling';
        liveTimeline.cinematicState = 'room-assembly';
      }
      // Notify every frame during Stage B so the masked typography exit is 60fps butter-smooth
      notifySnapshot();
    } else {
      // STAGE C & STAGE D — Unobstructed 10-Stage Room Construction -> Final Lighting & Camera Reveal!
      assemblyElapsedMs += dt;
      const rawP = Math.min(1, assemblyElapsedMs / STAGE_C_ASSEMBLY_DURATION_MS);
      liveTimeline.assemblyProgress = rawP;
      evaluateAssemblySoundCues(rawP);

      if (rawP >= 1) {
        liveTimeline.assemblyProgress = 1;
        liveTimeline.openingRetract = 1;
        liveTimeline.phase = 'ready';
        liveTimeline.cinematicState = 'room-complete';
        notifySnapshot();
        introRafId = null;
        return;
      }

      const bucket = Math.floor(rawP * 40);
      if (bucket !== lastBucket) {
        lastBucket = bucket;
        notifySnapshot();
      } else {
        syncWindowDebug();
      }
    }

    introRafId = requestAnimationFrame(tick);
  };

  introRafId = requestAnimationFrame(tick);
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

  for (const ch of CHAPTER_WINDOWS) {
    if (s >= ch.start && s < ch.end) {
      activeIdx = ch.stopIndex;
      localU = (s - ch.start) / (ch.end - ch.start);
      break;
    }
  }

  const nextClosing = s >= 0.925;

  liveTimeline.activeStopIndex = activeIdx;
  liveTimeline.chapterLocalU = localU;
  liveTimeline.isClosingSection = nextClosing;

  if (activeIdx !== prevStop) {
    liveTimeline.isManualInspect = false;
    liveTimeline.targetManualYawOffset = 0;
    liveTimeline.targetManualPitchOffset = 0;
    liveTimeline.targetManualZoomFactor = 1;
  }

  if (liveTimeline.phase !== 'ready') return;

  if (nextClosing) {
    for (let i = 0; i < productMotions.length; i++) {
      retractProductPresentation(i);
    }
    if (liveTimeline.cinematicState !== 'closing') {
      liveTimeline.cinematicState = 'closing';
      notifySnapshot();
    }
    return;
  }

  if (activeIdx < 0) {
    for (let i = 0; i < productMotions.length; i++) {
      retractProductPresentation(i);
    }
    if (liveTimeline.cinematicState !== 'room-complete') {
      liveTimeline.cinematicState = 'room-complete';
      notifySnapshot();
    }
    return;
  }

  // Inside chapter `activeIdx`
  if (localU < 0.20) {
    // Camera is approaching the product's architectural zone in the room
    retractProductPresentation(activeIdx);
    const desiredState: CinematicState =
      activeIdx === 0 ? 'camera-approach' : 'next-product-transition';
    if (liveTimeline.cinematicState !== desiredState) {
      liveTimeline.cinematicState = desiredState;
      notifySnapshot();
    }
  } else if (localU <= 0.87) {
    // Camera has arrived at the product zone -> authorize Time-Driven GSAP Product & Editorial Timeline!
    launchProductPresentation(activeIdx);
  } else {
    // Visitor is scrolling out of the product zone -> smooth exit & return to room!
    retractProductPresentation(activeIdx);
  }
}

export function setScrollProgress(nextRaw: number): void {
  const clamped = clamp01(nextRaw);
  const jumpDelta = Math.abs(clamped - liveTimeline.rawScrollProgress);
  liveTimeline.rawScrollProgress = clamped;

  const now = typeof performance !== 'undefined' ? performance.now() : 0;

  // Large programmatic jump (e.g. menu click or test scrollTo) bypasses detent & snaps cleanly
  if (!roomSceneMounted || jumpDelta > 0.09) {
    detentStopIndex = -1;
    detentUntilMs = 0;
    liveTimeline.scrollProgress = clamped;
    liveTimeline.smoothedScroll = clamped;
    syncSnapshotFromSmoothedScroll();
    return;
  }

  // Gentle non-trapping scroll buffer when entering a product's launch window via wheel/touch
  let targetScroll = clamped;
  for (const ch of CHAPTER_WINDOWS) {
    if (clamped >= ch.start && clamped < ch.end) {
      const u = (clamped - ch.start) / (ch.end - ch.start);
      if (u >= 0.24 && u <= 0.68 && detentStopIndex !== ch.stopIndex) {
        const m = productMotions[ch.stopIndex];
        if (m && m.stagePhase === 'idle') {
          detentStopIndex = ch.stopIndex;
          detentUntilMs = now + 1050;
          detentAnchorRawScroll = clamped;
        }
      }
      if (detentStopIndex === ch.stopIndex && now < detentUntilMs) {
        // Release immediately if user intentionally scrolls strongly past buffer (> 0.105)
        if (Math.abs(clamped - detentAnchorRawScroll) > 0.105) {
          detentUntilMs = 0;
        } else {
          const plateau = ch.start + (ch.end - ch.start) * 0.50;
          targetScroll = THREE.MathUtilsLerp(detentAnchorRawScroll, plateau, 0.55);
        }
      }
      break;
    }
  }

  liveTimeline.scrollProgress = targetScroll;
}

function THREE_MathUtilsLerp(a: number, b: number, t: number): number {
  return a + (b - a) * t;
}
const THREE = { MathUtilsLerp: THREE_MathUtilsLerp };

export function syncSnapshotFromSmoothedScroll(): void {
  const prevStop = snapshot.activeStopIndex;
  const prevVis = snapshot.visibleEditorialStopIndex;
  const prevClosing = snapshot.isClosingSection;
  const prevState = snapshot.cinematicState;

  updateChapterMetricsFromScroll(liveTimeline.smoothedScroll);

  if (
    liveTimeline.activeStopIndex !== prevStop ||
    liveTimeline.visibleEditorialStopIndex !== prevVis ||
    liveTimeline.isClosingSection !== prevClosing ||
    liveTimeline.cinematicState !== prevState ||
    Math.abs(liveTimeline.smoothedScroll - snapshot.scrollProgress) >= 0.015
  ) {
    notifySnapshot();
  }
}

export function adjustProductOrbit(deltaYaw: number, deltaPitch: number): void {
  if (liveTimeline.visibleEditorialStopIndex < 0) return;
  liveTimeline.hasInteractedWithProduct = true;
  liveTimeline.isManualInspect = true;
  liveTimeline.targetManualYawOffset += deltaYaw;
  liveTimeline.targetManualPitchOffset = Math.max(
    -0.28,
    Math.min(0.36, liveTimeline.targetManualPitchOffset + deltaPitch)
  );
  notifySnapshot();
}

export function adjustProductZoom(deltaZoom: number): void {
  if (liveTimeline.visibleEditorialStopIndex < 0) return;
  liveTimeline.hasInteractedWithProduct = true;
  liveTimeline.isManualInspect = true;
  liveTimeline.targetManualZoomFactor = Math.max(
    0.76,
    Math.min(1.30, liveTimeline.targetManualZoomFactor + deltaZoom)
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
  const targetNormalized = ch.start + (ch.end - ch.start) * 0.54;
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

/**
 * Asymmetric C1 smooth-acceleration -> controlled-deceleration S-curve:
 * - First 30%: smooth quadratic acceleration from zero velocity (no instant pop)
 * - Final 70%: long, weighty cubic deceleration into exact architectural lock
 */
export function evalStageProgress(masterProgress: number, start: number, end: number): number {
  if (masterProgress <= start) return 0;
  if (masterProgress >= end) return 1;
  const t = (masterProgress - start) / (end - start);
  const split = 0.30;
  if (t < split) {
    const u = t / split;
    // Matches value 0.2308 and slope 1.5385 at t = 0.30
    return 0.230769 * u * u;
  }
  const u = (t - split) / (1 - split);
  const inv = 1 - u;
  // Cubic Hermite from 0.230769 (slope 1.5385 * 0.7 = 1.0769) to 1.0 (slope 0)
  const u2 = u * u;
  const u3 = u2 * u;
  return (
    (2 * u3 - 3 * u2 + 1) * 0.230769 +
    (u3 - 2 * u2 + u) * 1.076923 +
    (-2 * u3 + 3 * u2) * 1.0 +
    inv * 0
  );
}
