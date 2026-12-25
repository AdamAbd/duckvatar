import { OUTLINE } from "./parts.ts";
import type { Part } from "./parts.ts";

export type Shape = Part["shapes"][number];
export type Gradient = Exclude<NonNullable<Shape["fill"]>[1], string>;

export const LINE = 4.6;
export const STICKER = 6.5;
export const VIEW = { x: -8, y: -19, w: 224, h: 267 } as const;

export interface PathInstruction {
  d: string;
  fill: string;
  fillOpacity?: number;
  stroke?: string;
  strokeWidth?: number;
  strokeOpacity?: number;
}

/** Convert a part shape into structured path paint instructions for SVG or React Native SVG. */
export function describeShape(
  shape: Shape,
  soft: boolean,
  registerGradient: (value: Gradient) => string,
): ReadonlyArray<PathInstruction> {
  const { d, fill, ink } = shape;
  const color = fill?.[soft ? 1 : 0];
  const value = typeof color === "object" ? registerGradient(color) : (color ?? "none");

  if (ink === "seam") {
    return [
      {
        d,
        fill: "none",
        stroke: value,
        strokeWidth: soft ? 1.6 : 2,
        strokeOpacity: soft ? 0.48 : 0.85,
      },
    ];
  }
  if (ink === "brow") {
    return [
      {
        d,
        fill: "none",
        stroke: value,
        strokeWidth: soft ? 3.2 : 3.6,
        strokeOpacity: soft ? 0.88 : undefined,
      },
    ];
  }
  if (ink === "glow") {
    return [
      {
        d,
        fill: "none",
        stroke: value,
        strokeWidth: soft ? 3.8 : 3.4,
        strokeOpacity: 0.92,
      },
    ];
  }
  if (ink === "z") {
    if (soft) {
      return [{ d, fill: "none", stroke: value, strokeWidth: 5 }];
    }
    return [
      { d, fill: "none", stroke: OUTLINE, strokeWidth: 8.4 },
      { d, fill: "none", stroke: value, strokeWidth: 4 },
    ];
  }
  if (ink === "confetti") {
    return [
      {
        d,
        fill: value,
        stroke: soft ? undefined : OUTLINE,
        strokeWidth: soft ? undefined : 2.8,
      },
    ];
  }
  if (ink === "glass") {
    return [
      {
        d,
        fill: "#d6f4ff",
        fillOpacity: 0.3,
        stroke: value,
        strokeWidth: soft ? 2.6 : 3.4,
      },
    ];
  }
  if (ink === "stroke") {
    return [
      {
        d,
        fill: "none",
        stroke: value,
        strokeWidth: soft ? 2.6 : 3.2,
      },
    ];
  }
  if (ink === "detail") {
    return soft
      ? [{ d, fill: "none", stroke: "#805338", strokeWidth: 1.4, strokeOpacity: 0.34 }]
      : [{ d, fill: "none", stroke: OUTLINE, strokeWidth: 2.2 }];
  }

  return [
    {
      d,
      fill: value,
      stroke: !soft && ink === "outline" ? OUTLINE : undefined,
      strokeWidth: !soft && ink === "outline" ? LINE : undefined,
    },
  ];
}
