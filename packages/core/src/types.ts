export const DUCK_STATES = ["idle", "thinking", "working", "waiting", "blocked", "done"] as const;
export type DuckState = (typeof DUCK_STATES)[number];

export const BODIES = ["white", "mallard", "yellow", "brown"] as const;
export type BodyId = (typeof BODIES)[number];

export const HATS = [
  "none",
  "beanie",
  "bucket",
  "deerstalker",
  "fedora",
  "beret",
  "cap",
  "crown",
  "chef",
] as const;
export type HatId = (typeof HATS)[number];

export const OUTFITS = [
  "none",
  "scarf",
  "sweater",
  "trench",
  "hoodie",
  "bowtie",
  "vest",
  "overalls",
  "cape",
] as const;
export type OutfitId = (typeof OUTFITS)[number];

export const PROPS = [
  "none",
  "glasses",
  "sunglasses",
  "monocle",
  "headphones",
  "magnifier",
  "coffee",
  "rubberduck",
  "bread",
] as const;
export type PropId = (typeof PROPS)[number];

export interface DuckDefinition {
  body: BodyId;
  hat: HatId;
  outfit: OutfitId;
  /** Optional accessory or handheld prop. Defaults to "none". */
  prop?: PropId;
  /** Main colour of the hat. */
  hatColor?: string;
  /** Main colour of the outfit. */
  outfitColor?: string;
  /** Accent colour of the prop. */
  propColor?: string;
}
