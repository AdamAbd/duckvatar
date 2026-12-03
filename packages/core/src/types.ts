export const DUCK_STATES = ["idle", "thinking", "working", "waiting", "blocked", "done"] as const;
export type DuckState = (typeof DUCK_STATES)[number];

export const BODIES = ["white", "mallard", "yellow"] as const;
export type BodyId = (typeof BODIES)[number];

export const HATS = ["none", "beanie", "bucket"] as const;
export type HatId = (typeof HATS)[number];

export const OUTFITS = ["none", "scarf", "sweater"] as const;
export type OutfitId = (typeof OUTFITS)[number];

export interface DuckDefinition {
  body: BodyId;
  hat: HatId;
  outfit: OutfitId;
  /** Main colour of the hat. */
  hatColor?: string;
  /** Main colour of the outfit. */
  outfitColor?: string;
}

/** Colour slots a shape can be filled with. */
export type ColorKey =
  | "body"
  | "bodyShade"
  | "head"
  | "ring"
  | "wing"
  | "beak"
  | "beakShade"
  | "feet"
  | "blush"
  | "eye"
  | "hat"
  | "hatAccent"
  | "outfit"
  | "outfitAccent";

export type Palette = Record<ColorKey, string>;

export interface Shape {
  /** Path data in the 200 x 240 duck box. */
  d: string;
  /** Fill slot. Omit for a line-only detail. */
  fill?: ColorKey;
  /** Draw the dark outline. Defaults to true. */
  outline?: boolean;
  /** Keep the shape inside the body silhouette (markings, shading). */
  clip?: boolean;
  /** Outline width override. */
  width?: number;
  /** SVG transform applied to this shape only. */
  transform?: string;
}
