/** Curated storybook colours tuned for both paper-sticker and soft-3D ducks. */
export const PALETTE = {
  crimson: "#d9534f",
  terracotta: "#c9603f",
  rose: "#d9778b",
  ochre: "#e0a943",
  mustard: "#e9b44c",
  sage: "#4d9078",
  pine: "#3d7463",
  teal: "#4f9b96",
  cobalt: "#4f7fbf",
  navy: "#3d5a84",
  slate: "#5e6a82",
  lavender: "#7d6bb3",
  plum: "#8c5777",
  camel: "#b89068",
  trench: "#8a684f",
  charcoal: "#535866",
} as const;

export type PaletteName = keyof typeof PALETTE;

export interface ColorScheme {
  readonly id: string;
  readonly hatColor: string;
  readonly outfitColor: string;
  readonly propColor: string;
}

/** Harmonious Duck Detective–inspired colour combinations for seeded or preset ducks. */
export const COLOR_PALETTES: ReadonlyArray<ColorScheme> = [
  {
    id: "classic",
    hatColor: PALETTE.crimson,
    outfitColor: PALETTE.cobalt,
    propColor: PALETTE.ochre,
  },
  {
    id: "detective",
    hatColor: PALETTE.trench,
    outfitColor: PALETTE.camel,
    propColor: PALETTE.ochre,
  },
  {
    id: "autumn",
    hatColor: PALETTE.terracotta,
    outfitColor: PALETTE.pine,
    propColor: PALETTE.mustard,
  },
  {
    id: "coastal",
    hatColor: PALETTE.mustard,
    outfitColor: PALETTE.teal,
    propColor: PALETTE.crimson,
  },
  { id: "berry", hatColor: PALETTE.plum, outfitColor: PALETTE.rose, propColor: PALETTE.ochre },
  {
    id: "twilight",
    hatColor: PALETTE.lavender,
    outfitColor: PALETTE.navy,
    propColor: PALETTE.teal,
  },
  {
    id: "noir",
    hatColor: PALETTE.charcoal,
    outfitColor: PALETTE.slate,
    propColor: PALETTE.crimson,
  },
  {
    id: "forest",
    hatColor: PALETTE.sage,
    outfitColor: PALETTE.trench,
    propColor: PALETTE.terracotta,
  },
] as const;

export const HAT_COLORS: ReadonlyArray<string> = [
  PALETTE.crimson,
  PALETTE.terracotta,
  PALETTE.mustard,
  PALETTE.sage,
  PALETTE.teal,
  PALETTE.cobalt,
  PALETTE.lavender,
  PALETTE.plum,
  PALETTE.trench,
  PALETTE.charcoal,
];

export const OUTFIT_COLORS: ReadonlyArray<string> = [
  PALETTE.cobalt,
  PALETTE.navy,
  PALETTE.teal,
  PALETTE.pine,
  PALETTE.crimson,
  PALETTE.terracotta,
  PALETTE.rose,
  PALETTE.lavender,
  PALETTE.camel,
  PALETTE.trench,
  PALETTE.slate,
];

export const PROP_COLORS: ReadonlyArray<string> = [
  PALETTE.ochre,
  PALETTE.crimson,
  PALETTE.cobalt,
  PALETTE.teal,
  PALETTE.terracotta,
  PALETTE.lavender,
  PALETTE.plum,
  PALETTE.charcoal,
];
