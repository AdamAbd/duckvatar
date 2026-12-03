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
  "sleepy-eyes": [127, 103],
  "happy-eyes": [127, 103],
  laptop: [152, 182],
  question: [177, 39],
  drowsy: [23, 79],
  alert: [177, 39],
  "sparkle-left": [23, 72],
  "sparkle-right": [178, 32],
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

const hidden = { opacity: 0 };
const open = { opacity: 1 };

const poses: Record<DuckState, Pose> = {
  idle: {},
  thinking: {
    duck: { angle: -5 },
    wing: { angle: -108 },
    "eye-near": { x: -1, y: -4 },
    "eye-far": { x: -1, y: -3 },
    question: { x: 7, y: -6, opacity: 1 },
  },
  working: {
    duck: { angle: 3 },
    wing: { angle: -63 },
    "eye-near": { y: 2, scaleY: 0.75 },
    "eye-far": { y: 1, scaleY: 0.75 },
    laptop: { x: -3, opacity: 1 },
  },
  waiting: {
    duck: { angle: 5, scaleY: 0.96 },
    tail: { angle: -8 },
    "foot-near": { angle: -9 },
    "eye-near": hidden,
    "eye-far": hidden,
    "sleepy-eyes": open,
    drowsy: open,
  },
  blocked: {
    duck: { angle: -3, y: -3 },
    wing: { angle: 42 },
    tail: { angle: 12 },
    "eye-near": { scaleX: 1.14, scaleY: 1.12 },
    "eye-far": { scaleX: 1.14, scaleY: 1.1 },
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
  laptop: hidden,
  question: hidden,
  drowsy: hidden,
  alert: hidden,
  "sparkle-left": hidden,
  "sparkle-right": hidden,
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
