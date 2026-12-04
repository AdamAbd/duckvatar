import type { DuckState } from "./types.ts";

export const pivots = {
  duck: [104, 226],
  shadow: [99, 231],
  tail: [58, 160],
  wing: [77, 163],
  "wing-far": [158, 162],
  "foot-near": [79, 213],
  "eye-near": [107, 104],
  "eye-far": [150, 98],
  "gaze-near": [107, 104],
  "gaze-far": [150, 98],
  "sleepy-eyes": [127, 98],
  "happy-eyes": [127, 103],
  "brows-thinking": [127, 86],
  "brows-working": [127, 87],
  "brows-blocked": [127, 85],
  sweat: [44, 110],
  "prop-hand": [134, 182],
  laptop: [148, 184],
  question: [177, 39],
  drowsy: [182, 30],
  "drowsy-1": [169, 48.5],
  "drowsy-2": [169, 48.5],
  "drowsy-3": [169, 48.5],
  alert: [177, 39],
  "sparkle-left": [23, 72],
  "sparkle-right": [178, 32],
  "confetti-0": [106, 62],
  "confetti-1": [106, 62],
  "confetti-2": [106, 62],
  "confetti-3": [106, 62],
  "confetti-4": [106, 62],
  "confetti-5": [106, 62],
  "confetti-6": [106, 62],
  "confetti-7": [106, 62],
  "confetti-8": [106, 62],
  "confetti-9": [106, 62],
  "confetti-10": [106, 62],
  "confetti-11": [106, 62],
} as const;

export type Track = keyof typeof pivots;

export interface Frame {
  x?: number;
  y?: number;
  angle?: number;
  scaleX?: number;
  scaleY?: number;
  opacity?: number;
}

type Pose = Partial<Record<Track, Frame>>;

const TAU = Math.PI * 2;
const round = (n: number) => Math.round(n * 100) / 100;

/** Neon-style floating sleep Z trajectory for normalized phase p in [0, 1]. */
export function sleepZFrame(p: number): Frame {
  const alpha = Math.sin(p * Math.PI);
  const scale = round(0.64 + p * 0.64);
  return {
    x: round(Math.sin(p * TAU) * 3.4 + p * 26),
    y: round(2 - p * 44),
    angle: round(Math.sin(p * TAU) * 8.5),
    scaleX: scale,
    scaleY: scale,
    opacity: round(Math.pow(Math.max(0, alpha), 0.6) * 0.96),
  };
}

export const SLEEP_Z_PHASES = [0.16, 0.5, 0.82] as const;

const hidden = { opacity: 0 };
const open = { opacity: 1 };

const poses: Record<DuckState, Pose> = {
  idle: {},
  thinking: {
    duck: { angle: -5 },
    wing: { angle: -108 },
    "eye-near": { x: 0.4, y: -0.5 },
    "eye-far": { x: 0.4, y: -0.4 },
    "gaze-near": { x: 2.3, y: -2.4 },
    "gaze-far": { x: 1.9, y: -2.0 },
    "brows-thinking": open,
    question: { x: 7, y: -6, opacity: 1 },
  },
  working: {
    duck: { angle: 3 },
    wing: { angle: -66 },
    "eye-near": { x: 0.8, y: 1.2 },
    "eye-far": { x: 0.6, y: 0.8 },
    "gaze-near": { x: 2.2, y: 2.2 },
    "gaze-far": { x: 1.7, y: 1.8 },
    "brows-working": open,
    "prop-hand": hidden,
    laptop: { x: -3, opacity: 1 },
  },
  waiting: {
    duck: { angle: 5, scaleY: 0.96 },
    tail: { angle: -8 },
    "foot-near": { angle: -9 },
    "gaze-near": { x: 0.6, y: 3.4 },
    "gaze-far": { x: 0.5, y: 2.6 },
    "sleepy-eyes": open,
    drowsy: open,
    "drowsy-1": sleepZFrame(SLEEP_Z_PHASES[0]),
    "drowsy-2": sleepZFrame(SLEEP_Z_PHASES[1]),
    "drowsy-3": sleepZFrame(SLEEP_Z_PHASES[2]),
  },
  blocked: {
    duck: { angle: -3, y: -3 },
    wing: { angle: 42 },
    tail: { angle: 12 },
    "eye-near": { scaleX: 1.12, scaleY: 1.12 },
    "eye-far": { scaleX: 1.12, scaleY: 1.12 },
    "brows-blocked": open,
    sweat: open,
    alert: { x: 8, y: -5, opacity: 1 },
  },
  done: {
    wing: { angle: 105 },
    "wing-far": open,
    "eye-near": hidden,
    "eye-far": hidden,
    "happy-eyes": open,
    "sparkle-left": { x: -4, y: -4, opacity: 1 },
    "sparkle-right": open,
  },
};

const defaults: Pose = {
  "wing-far": hidden,
  "sleepy-eyes": hidden,
  "happy-eyes": hidden,
  "brows-thinking": hidden,
  "brows-working": hidden,
  "brows-blocked": hidden,
  sweat: hidden,
  laptop: hidden,
  question: hidden,
  drowsy: hidden,
  "drowsy-1": sleepZFrame(SLEEP_Z_PHASES[0]),
  "drowsy-2": sleepZFrame(SLEEP_Z_PHASES[1]),
  "drowsy-3": sleepZFrame(SLEEP_Z_PHASES[2]),
  alert: hidden,
  "sparkle-left": hidden,
  "sparkle-right": hidden,
  "confetti-0": hidden,
  "confetti-1": hidden,
  "confetti-2": hidden,
  "confetti-3": hidden,
  "confetti-4": hidden,
  "confetti-5": hidden,
  "confetti-6": hidden,
  "confetti-7": hidden,
  "confetti-8": hidden,
  "confetti-9": hidden,
  "confetti-10": hidden,
  "confetti-11": hidden,
};

export function isTrack(part: string): part is Track {
  return Object.hasOwn(pivots, part);
}

export function stateFrame(state: DuckState, track: Track): Frame {
  return poses[state][track] ?? defaults[track] ?? {};
}

export function appearance(frame: Frame) {
  const { x = 0, y = 0, angle = 0, scaleX = 1, scaleY = 1, opacity = 1 } = frame;
  const transform =
    x === 0 && y === 0 && angle === 0 && scaleX === 1 && scaleY === 1
      ? "none"
      : `translate(${x}px,${y}px) rotate(${angle}deg) scale(${scaleX},${scaleY})`;
  return { transform, opacity };
}
