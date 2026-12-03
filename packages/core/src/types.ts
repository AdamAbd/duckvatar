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
