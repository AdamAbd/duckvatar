import { CONFETTI_COUNT } from "./parts.ts";
import { SLEEP_Z_PHASES, sleepZFrame } from "./poses.ts";
import type { Frame, Track } from "./poses.ts";
import type { DuckState } from "./types.ts";

export interface Motion {
  duration: number;
  iterations?: number;
  delay?: number;
  easing?: string;
  /** Use beat frames directly across [0..1] instead of layering on top of the still pose. */
  absolute?: boolean;
  beats: ReadonlyArray<readonly [offset: number, frame: Frame]>;
}

type Score = Partial<Record<Track, Motion>>;

/** Natural single + occasional double blink for lively eyes. */
const doubleBlink: Motion = {
  duration: 5400,
  beats: [
    [0.36, {}],
    [0.376, { scaleY: 0.12 }],
    [0.394, {}],
    [0.78, {}],
    [0.794, { scaleY: 0.12 }],
    [0.81, {}],
    [0.832, {}],
    [0.846, { scaleY: 0.12 }],
    [0.864, {}],
  ],
};

const softBlink: Motion = {
  duration: 4600,
  beats: [
    [0.64, {}],
    [0.656, { scaleY: 0.12 }],
    [0.676, {}],
  ],
};

const doneDuration = 1100;
const sparkleDuration = 1800;
const confettiDuration = 1750;
const sleepCycle = 3000;
const sleepSteps = 16;

const sparkleTwinkleBeats: ReadonlyArray<readonly [offset: number, frame: Frame]> = [
  [0, { opacity: 0, scaleX: 0.35, scaleY: 0.35, angle: -18 }],
  [0.14, { opacity: 1, scaleX: 1.15, scaleY: 1.15, angle: 0 }],
  [0.3, { opacity: 1, scaleX: 1, scaleY: 1, angle: 12 }],
  [0.48, { opacity: 0, scaleX: 0.35, scaleY: 0.35, angle: 24 }],
  [1, { opacity: 0, scaleX: 0.35, scaleY: 0.35, angle: 24 }],
];

function confettiTrack(i: number): Motion {
  const angle = (-166 + (i * 152) / (CONFETTI_COUNT - 1)) * (Math.PI / 180);
  const reach = 74 + (i % 3) * 14;
  const dx = Math.round(Math.cos(angle) * reach * 1.15);
  const dy = Math.round(Math.sin(angle) * reach * 0.72);
  const spin = (i % 2 === 0 ? 1 : -1) * (200 + (i % 4) * 75);
  const start = 0.04 + (i % 4) * 0.02;
  return {
    duration: confettiDuration,
    iterations: 1,
    easing: "cubic-bezier(0.22, 0.72, 0.36, 1)",
    absolute: true,
    beats: [
      [0, { opacity: 0, scaleX: 0.4, scaleY: 0.4 }],
      [start, { opacity: 0, scaleX: 0.4, scaleY: 0.4 }],
      [start + 0.05, { opacity: 1, scaleX: 1, scaleY: 1, x: dx * 0.28, y: dy * 0.28 }],
      [
        start + 0.28,
        { opacity: 1, scaleX: 1, scaleY: 1, x: dx, y: dy, angle: Math.round(spin * 0.4) },
      ],
      [
        start + 0.65,
        {
          opacity: 0.9,
          scaleX: 0.95,
          scaleY: 0.95,
          x: Math.round(dx * 1.1),
          y: dy + 82 + (i % 3) * 12,
          angle: Math.round(spin * 0.8),
        },
      ],
      [
        1,
        {
          opacity: 0,
          scaleX: 0.8,
          scaleY: 0.8,
          x: Math.round(dx * 1.14),
          y: dy + 138,
          angle: spin,
        },
      ],
    ],
  };
}

const confettiTracks: Score = Object.fromEntries(
  Array.from({ length: CONFETTI_COUNT }, (_, i) => [`confetti-${i}`, confettiTrack(i)]),
);

const sleepZBeats: ReadonlyArray<readonly [offset: number, frame: Frame]> = Array.from(
  { length: sleepSteps + 1 },
  (_, i) => {
    const p = i / sleepSteps;
    return [p, sleepZFrame(p)] as const;
  },
);

function sleepZTrack(phase: number): Motion {
  return {
    duration: sleepCycle,
    delay: -Math.round(phase * sleepCycle),
    easing: "linear",
    absolute: true,
    beats: sleepZBeats,
  };
}

// Each track starts and ends at the still pose so loops and state changes share the same rest point.
export const scores: Record<DuckState, Score> = {
  idle: {
    duck: {
      duration: 3600,
      beats: [
        [0.44, { scaleY: 1.022 }],
        [0.78, { scaleY: 0.984 }],
      ],
    },
    tail: {
      duration: 5900,
      beats: [
        [0.62, {}],
        [0.66, { angle: -12 }],
        [0.71, { angle: 6 }],
        [0.78, {}],
      ],
    },
    "eye-near": doubleBlink,
    "eye-far": doubleBlink,
    "gaze-near": {
      duration: 6800,
      beats: [
        [0.18, {}],
        [0.24, { x: 2.4, y: -0.6 }],
        [0.4, { x: 2.4, y: -0.6 }],
        [0.46, {}],
        [0.64, {}],
        [0.7, { x: -2.2, y: -0.4 }],
        [0.82, { x: -2.2, y: -0.4 }],
        [0.88, {}],
      ],
    },
    "gaze-far": {
      duration: 6800,
      beats: [
        [0.18, {}],
        [0.24, { x: 1.9, y: -0.5 }],
        [0.4, { x: 1.9, y: -0.5 }],
        [0.46, {}],
        [0.64, {}],
        [0.7, { x: -1.8, y: -0.3 }],
        [0.82, { x: -1.8, y: -0.3 }],
        [0.88, {}],
      ],
    },
  },
  thinking: {
    duck: {
      duration: 2400,
      beats: [
        [0.26, { angle: -8, y: -1 }],
        [0.7, { angle: -8, y: -1 }],
      ],
    },
    wing: {
      duration: 2400,
      beats: [
        [0.36, { angle: -115 }],
        [0.51, { angle: -108 }],
        [0.64, { angle: -115 }],
      ],
    },
    "eye-near": softBlink,
    "eye-far": softBlink,
    "gaze-near": {
      duration: 4800,
      beats: [
        [0.25, { x: 3.1, y: -2.6 }],
        [0.65, { x: 1.0, y: -2.0 }],
      ],
    },
    "gaze-far": {
      duration: 4800,
      beats: [
        [0.25, { x: 2.5, y: -2.1 }],
        [0.65, { x: 0.8, y: -1.6 }],
      ],
    },
    "brows-thinking": {
      duration: 2400,
      beats: [[0.48, { y: -1.2 }]],
    },
    question: {
      duration: 2400,
      beats: [
        [0.25, { y: -11, scaleX: 1.1, scaleY: 1.1 }],
        [0.76, { y: -8, opacity: 0.78 }],
      ],
    },
  },
  working: {
    duck: {
      duration: 760,
      beats: [
        [0.28, { y: 1, angle: 4.5 }],
        [0.51, {}],
        [0.78, { y: 2, angle: 4 }],
      ],
    },
    wing: {
      duration: 760,
      beats: [
        [0.18, { angle: -73 }],
        [0.36, { angle: -53 }],
        [0.63, { angle: -71 }],
        [0.82, { angle: -52 }],
      ],
    },
    laptop: {
      duration: 760,
      beats: [
        [0.28, { x: -3, y: 0.7 }],
        [0.51, { x: -3, y: 0 }],
        [0.78, { x: -3, y: 0.8 }],
      ],
    },
    "eye-near": softBlink,
    "eye-far": softBlink,
    "gaze-near": {
      duration: 2200,
      beats: [
        [0.22, { x: 1.3, y: 2.4 }],
        [0.55, { x: 3.1, y: 2.0 }],
        [0.8, { x: 1.7, y: 2.5 }],
      ],
    },
    "gaze-far": {
      duration: 2200,
      beats: [
        [0.22, { x: 1.0, y: 1.9 }],
        [0.55, { x: 2.4, y: 1.6 }],
        [0.8, { x: 1.3, y: 2.0 }],
      ],
    },
    tail: {
      duration: 760,
      beats: [
        [0.26, { angle: -5 }],
        [0.74, { angle: 4 }],
      ],
    },
  },
  waiting: {
    duck: {
      duration: 3000,
      beats: [
        [0.42, { angle: 6.5, scaleY: 0.93 }],
        [0.78, { angle: 6, scaleY: 0.94 }],
      ],
    },
    "sleepy-eyes": {
      duration: 3000,
      beats: [
        [0.45, { y: 2.4 }],
        [0.76, { y: 2.8 }],
        [0.88, { y: -0.6 }],
      ],
    },
    "gaze-near": {
      duration: 3000,
      beats: [
        [0.48, { x: 1.0, y: 4.0 }],
        [0.82, { x: 0.4, y: 3.2 }],
      ],
    },
    "gaze-far": {
      duration: 3000,
      beats: [
        [0.48, { x: 0.8, y: 3.1 }],
        [0.82, { x: 0.3, y: 2.5 }],
      ],
    },
    "foot-near": {
      duration: 1500,
      beats: [
        [0.2, { angle: -24 }],
        [0.36, { angle: 0 }],
        [0.5, { angle: -20 }],
        [0.65, { angle: 0 }],
        [0.83, { angle: 0 }],
      ],
    },
    "drowsy-1": sleepZTrack(SLEEP_Z_PHASES[0]),
    "drowsy-2": sleepZTrack(SLEEP_Z_PHASES[1]),
    "drowsy-3": sleepZTrack(SLEEP_Z_PHASES[2]),
  },
  blocked: {
    duck: {
      duration: 1950,
      beats: [
        [0.14, { y: -12, x: -1, angle: -6 }],
        [0.24, { y: -6, x: 2, angle: 1 }],
        [0.32, { y: -1, x: -2, angle: -5 }],
        [0.4, { y: 0, angle: -2, scaleY: 0.98 }],
        [0.49, {}],
      ],
    },
    wing: {
      duration: 1950,
      beats: [
        [0.14, { angle: 70 }],
        [0.29, { angle: 29 }],
        [0.44, { angle: 49 }],
      ],
    },
    "eye-near": {
      duration: 1950,
      beats: [
        [0.08, { scaleX: 1.22, scaleY: 1.22 }],
        [0.32, { scaleX: 1.12, scaleY: 1.12 }],
      ],
    },
    "eye-far": {
      duration: 1950,
      beats: [
        [0.08, { scaleX: 1.22, scaleY: 1.22 }],
        [0.32, { scaleX: 1.12, scaleY: 1.12 }],
      ],
    },
    "brows-blocked": {
      duration: 1950,
      beats: [
        [0.14, { y: -2.0 }],
        [0.42, { y: -0.6 }],
      ],
    },
    sweat: {
      duration: 3400,
      delay: -750,
      easing: "linear",
      absolute: true,
      beats: [
        [0, { y: -3, opacity: 0 }],
        [0.15, { y: -3, opacity: 0 }],
        [0.22, { y: 0, opacity: 1 }],
        [0.79, { y: 5, opacity: 1 }],
        [0.91, { y: 8, opacity: 0 }],
        [1, { y: 8, opacity: 0 }],
      ],
    },
    alert: {
      duration: 1950,
      beats: [
        [0.14, { y: -11, angle: 10, scaleX: 1.08, scaleY: 1.08 }],
        [0.31, { angle: -7 }],
        [0.44, {}],
      ],
    },
    shadow: {
      duration: 1950,
      beats: [
        [0.14, { scaleX: 0.8, opacity: 0.75 }],
        [0.4, {}],
      ],
    },
  },
  done: {
    duck: {
      duration: doneDuration,
      beats: [
        [0.14, { scaleY: 0.93, scaleX: 1.04 }],
        [0.4, { y: -14, angle: -3, scaleY: 1.04, scaleX: 0.97 }],
        [0.68, { y: 0, scaleY: 0.94, scaleX: 1.04 }],
        [0.82, { y: -2, scaleY: 1.01 }],
      ],
    },
    wing: {
      duration: doneDuration,
      beats: [
        [0.14, { angle: 86 }],
        [0.4, { angle: 138 }],
        [0.68, { angle: 92 }],
      ],
    },
    "wing-far": {
      duration: doneDuration,
      beats: [
        [0.14, { angle: -4 }],
        [0.4, { angle: 16 }],
        [0.68, { angle: 2 }],
      ],
    },
    shadow: {
      duration: doneDuration,
      beats: [
        [0.14, { scaleX: 1.04 }],
        [0.4, { scaleX: 0.74, opacity: 0.65 }],
        [0.68, { scaleX: 1.04, opacity: 1 }],
      ],
    },
    "sparkle-left": {
      duration: sparkleDuration,
      delay: -250,
      easing: "ease-in-out",
      absolute: true,
      beats: sparkleTwinkleBeats,
    },
    "sparkle-right": {
      duration: sparkleDuration,
      delay: -1150,
      easing: "ease-in-out",
      absolute: true,
      beats: sparkleTwinkleBeats,
    },
    ...confettiTracks,
  },
};
