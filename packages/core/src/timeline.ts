import { scores } from "./motion.ts";
import type { Motion } from "./motion.ts";
import { stateFrame } from "./poses.ts";
import type { Frame, Track } from "./poses.ts";
import type { DuckState } from "./types.ts";

export interface ResolvedFrame {
  x: number;
  y: number;
  angle: number;
  scaleX: number;
  scaleY: number;
  opacity: number;
}

export const TRANSITION_DURATION_MS = 200;
export const TRANSITION_EASING = "cubic-bezier(0.23, 1, 0.32, 1)";
export const LOOP_EASING = "cubic-bezier(0.77, 0, 0.175, 1)";

const BEZIER_CACHE = new Map<string, readonly [number, number, number, number]>();

function parseCubicBezier(easing: string): readonly [number, number, number, number] | null {
  if (easing === "linear") {
    return null;
  }
  const cached = BEZIER_CACHE.get(easing);
  if (cached) {
    return cached;
  }
  const match =
    /^cubic-bezier\(\s*([\d.+-]+)\s*,\s*([\d.+-]+)\s*,\s*([\d.+-]+)\s*,\s*([\d.+-]+)\s*\)$/.exec(
      easing,
    );
  if (!match) {
    return null;
  }
  const points = [Number(match[1]), Number(match[2]), Number(match[3]), Number(match[4])] as const;
  BEZIER_CACHE.set(easing, points);
  return points;
}

function cubicCoord(p1: number, p2: number, t: number): number {
  const u = 1 - t;
  return 3 * u * u * t * p1 + 3 * u * t * t * p2 + t * t * t;
}

/** Evaluate a CSS easing function (`linear` or `cubic-bezier(...)`) at progress `t` in [0, 1]. */
export function evaluateEasing(easing: string, t: number): number {
  if (t <= 0) {
    return 0;
  }
  if (t >= 1) {
    return 1;
  }
  const bezier = parseCubicBezier(easing);
  if (!bezier) {
    return t;
  }
  const [x1, y1, x2, y2] = bezier;
  let lo = 0;
  let hi = 1;
  for (let i = 0; i < 12; i++) {
    const mid = (lo + hi) * 0.5;
    if (cubicCoord(x1, x2, mid) < t) {
      lo = mid;
    } else {
      hi = mid;
    }
  }
  return cubicCoord(y1, y2, (lo + hi) * 0.5);
}

/** Fill missing frame properties with neutral defaults. */
export function resolveFrame(frame: Frame): ResolvedFrame {
  return {
    x: frame.x ?? 0,
    y: frame.y ?? 0,
    angle: frame.angle ?? 0,
    scaleX: frame.scaleX ?? 1,
    scaleY: frame.scaleY ?? 1,
    opacity: frame.opacity ?? 1,
  };
}

/** Linearly interpolate between two resolved frames at factor `t` in [0, 1]. */
export function interpolateFrame(from: ResolvedFrame, to: ResolvedFrame, t: number): ResolvedFrame {
  return {
    x: from.x + (to.x - from.x) * t,
    y: from.y + (to.y - from.y) * t,
    angle: from.angle + (to.angle - from.angle) * t,
    scaleX: from.scaleX + (to.scaleX - from.scaleX) * t,
    scaleY: from.scaleY + (to.scaleY - from.scaleY) * t,
    opacity: from.opacity + (to.opacity - from.opacity) * t,
  };
}

/** Sample a single track's animated frame for `state` at `elapsedMs` since playback began. */
export function sampleTrackMotion(
  state: DuckState,
  track: Track,
  elapsedMs: number,
): ResolvedFrame {
  const still = stateFrame(state, track);
  const motion: Motion | undefined = scores[state][track];
  if (!motion || motion.duration <= 0) {
    return resolveFrame(still);
  }

  const delay = motion.delay ?? 0;
  const iterations = motion.iterations ?? Infinity;
  const activeMs = elapsedMs - delay;

  if (activeMs < 0) {
    return resolveFrame(still);
  }

  const totalDuration = iterations * motion.duration;
  if (Number.isFinite(totalDuration) && activeMs >= totalDuration) {
    return resolveFrame(still);
  }

  const cycleProgress = (activeMs % motion.duration) / motion.duration;
  const beats = motion.absolute
    ? motion.beats
    : ([[0, {}], ...motion.beats, [1, {}]] as ReadonlyArray<readonly [number, Frame]>);

  if (beats.length === 0) {
    return resolveFrame(still);
  }

  const easing = motion.easing ?? LOOP_EASING;
  let prevIndex = 0;
  let nextIndex = beats.length - 1;
  for (let i = 0; i < beats.length; i++) {
    if (beats[i][0] <= cycleProgress) {
      prevIndex = i;
    }
    if (beats[i][0] >= cycleProgress) {
      nextIndex = i;
      break;
    }
  }

  const [prevOffset, prevBeat] = beats[prevIndex];
  const [nextOffset, nextBeat] = beats[nextIndex];
  const fromFrame = resolveFrame(motion.absolute ? prevBeat : { ...still, ...prevBeat });
  if (prevIndex === nextIndex || nextOffset === prevOffset) {
    return fromFrame;
  }

  const toFrame = resolveFrame(motion.absolute ? nextBeat : { ...still, ...nextBeat });
  const localT = (cycleProgress - prevOffset) / (nextOffset - prevOffset);
  return interpolateFrame(fromFrame, toFrame, evaluateEasing(easing, localT));
}

/** Whether a state has any active motion tracks. */
export function hasStateMotion(state: DuckState): boolean {
  return Object.keys(scores[state]).length > 0;
}
