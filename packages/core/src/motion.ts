import type { Frame, Track } from "./poses.ts";
import type { DuckState } from "./types.ts";

interface Motion {
  duration: number;
  iterations?: number;
  beats: ReadonlyArray<readonly [offset: number, frame: Frame]>;
}

type Score = Partial<Record<Track, Motion>>;

const blink: Motion = {
  duration: 5200,
  beats: [
    [0.42, {}],
    [0.435, { scaleY: 0.16 }],
    [0.454, {}],
    [0.86, {}],
    [0.874, { scaleY: 0.16 }],
    [0.894, {}],
  ],
};
const doneDuration = 850;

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
    "eye-near": blink,
    "eye-far": blink,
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
    drowsy: {
      duration: 3000,
      beats: [
        [0.3, { y: -5, x: -1, opacity: 0.9 }],
        [0.6, { y: -12, x: -3, opacity: 0.24 }],
        [0.66, { opacity: 0.12 }],
      ],
    },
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
      iterations: 1,
      beats: [
        [0.18, { scaleY: 0.94 }],
        [0.47, { y: -13, angle: -3 }],
        [0.76, { scaleY: 0.965 }],
        [0.88, { y: -2, scaleY: 1.01 }],
      ],
    },
    wing: {
      duration: doneDuration,
      iterations: 1,
      beats: [
        [0.2, { angle: 85 }],
        [0.48, { angle: 137 }],
        [0.77, { angle: 93 }],
      ],
    },
    "wing-far": {
      duration: doneDuration,
      iterations: 1,
      beats: [
        [0.2, { angle: -4 }],
        [0.48, { angle: 14 }],
        [0.77, { angle: 4 }],
      ],
    },
    shadow: {
      duration: doneDuration,
      iterations: 1,
      beats: [
        [0.47, { scaleX: 0.76, opacity: 0.68 }],
        [0.76, {}],
      ],
    },
    "sparkle-left": {
      duration: doneDuration,
      iterations: 1,
      beats: [[0.43, { x: -5, y: -12, angle: -14, scaleX: 1.13, scaleY: 1.13 }]],
    },
    "sparkle-right": {
      duration: doneDuration,
      iterations: 1,
      beats: [[0.52, { x: 2, y: -7, angle: 15, scaleX: 1.13, scaleY: 1.13 }]],
    },
  },
};
