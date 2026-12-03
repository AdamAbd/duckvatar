import type { BodyId, DuckDefinition, HatId, OutfitId, Palette, Shape } from "./types.ts";

/** A named group of shapes. Groups are the units the rig will move later. */
export interface Part {
  id: string;
  shapes: Array<Shape>;
  /** Uniform scale around the neck pivot. Outlines keep their width. */
  scale?: number;
}

/** Where the head meets the body. Head parts scale and, later, turn around it. */
export const NECK = { x: 110, y: 114 };

/** The head is drawn small and scaled up, which keeps hats and faces in one space. */
const HEAD_SCALE = 1.2;

export const OUTLINE = "#3b2640";
export const BORDER = "#fff8f2";

/** Silhouette of head and body in one piece. Markings are clipped to it. */
export const BODY_PATH =
  "M110 32C140 32 156 54 156 80C156 95 151 105 146 113C158 125 160 147 160 170C160 198 138 212 102 212C66 212 42 198 42 170C42 147 54 125 72 114C67 105 64 95 64 80C64 54 80 32 110 32Z";

function circle(cx: number, cy: number, r: number): string {
  return ellipse(cx, cy, r, r);
}

function ellipse(cx: number, cy: number, rx: number, ry: number): string {
  return `M${cx - rx} ${cy}a${rx} ${ry} 0 1 0 ${rx * 2} 0a${rx} ${ry} 0 1 0 ${-rx * 2} 0Z`;
}

const BASE_COLORS = {
  beak: "#f47b3c",
  beakShade: "#dd5f2e",
  feet: "#f08a3c",
  blush: "#f6a9a8",
  eye: OUTLINE,
};

const BODY_COLORS: Record<
  BodyId,
  Pick<Palette, "body" | "bodyShade" | "head" | "ring" | "wing">
> = {
  white: {
    body: "#fbf4ea",
    bodyShade: "#e9dcd6",
    head: "#fbf4ea",
    ring: "#fbf4ea",
    wing: "#efe2da",
  },
  mallard: {
    body: "#dccbb9",
    bodyShade: "#c5b0a2",
    head: "#58a37f",
    ring: "#fbf4ea",
    wing: "#a88670",
  },
  yellow: {
    body: "#ffd96a",
    bodyShade: "#f4bf4e",
    head: "#ffd96a",
    ring: "#ffd96a",
    wing: "#f8c856",
  },
};

export function resolvePalette(def: DuckDefinition): Palette {
  return {
    ...BASE_COLORS,
    ...BODY_COLORS[def.body],
    hat: def.hatColor ?? "#d9534f",
    hatAccent: "#fbf4ea",
    outfit: def.outfitColor ?? "#4f7fbf",
    outfitAccent: "#f2c14e",
  };
}

const TAIL: Part = {
  id: "tail",
  shapes: [{ d: "M56 152C42 150 28 140 24 124C40 126 54 132 66 144Z", fill: "wing" }],
};

const FEET: Part = {
  id: "feet",
  shapes: [
    {
      d: "M74 200V220C66 221 62 226 64 230H98C100 224 94 220 84 220V200Z",
      fill: "feet",
    },
    {
      d: "M112 200V220C104 221 100 226 102 230H136C138 224 132 220 122 220V200Z",
      fill: "feet",
    },
  ],
};

function body(id: BodyId): Part {
  // Shade first, then the lit side as the same silhouette nudged up and forward.
  const shapes: Array<Shape> = [
    { d: BODY_PATH, fill: "bodyShade", outline: false },
    { d: BODY_PATH, fill: "body", outline: false, clip: true, transform: "translate(9 -7)" },
  ];
  if (id === "mallard") {
    shapes.push(
      { d: "M0 0H200V104Q110 118 0 104Z", fill: "head", outline: false, clip: true },
      {
        d: "M0 104Q110 118 200 104V113Q110 127 0 113Z",
        fill: "ring",
        outline: false,
        clip: true,
      },
    );
  }
  // Outline goes last so markings never cover it.
  shapes.push({ d: BODY_PATH });
  return { id: "body", shapes };
}

function wing(sleeve: boolean): Part {
  return {
    id: "wing",
    shapes: [
      {
        d: "M84 138C72 156 76 184 98 192C114 182 118 160 108 142C102 134 90 132 84 138Z",
        fill: sleeve ? "outfit" : "wing",
      },
    ],
  };
}

const FACE: Part = {
  id: "face",
  scale: HEAD_SCALE,
  shapes: [
    { d: ellipse(104, 96, 8, 5), fill: "blush", outline: false },
    { d: circle(114, 79, 5), fill: "eye", outline: false },
    { d: circle(139, 78, 4.5), fill: "eye", outline: false },
    // Heavy lids give the deadpan look.
    { d: "M105 73L123 74", width: 4 },
    { d: "M132 73L146 72", width: 4 },
  ],
};

const BEAK: Part = {
  id: "beak",
  scale: HEAD_SCALE,
  shapes: [
    {
      d: "M131 87C143 81 167 85 177 95C181 100 178 106 171 108C157 112 141 111 131 107C127 101 127 93 131 87Z",
      fill: "beak",
    },
    {
      d: "M130 99C146 103 163 102 177 97C180 101 177 106 171 108C157 112 141 111 131 107C129 104 129 101 130 99Z",
      fill: "beakShade",
      outline: false,
    },
    { d: "M131 99C146 103 163 102 176 97", width: 3 },
    { d: circle(160, 91, 1.6), fill: "eye", outline: false },
    // Redraw the rim so the shaded lower bill sits inside the outline.
    {
      d: "M131 87C143 81 167 85 177 95C181 100 178 106 171 108C157 112 141 111 131 107C127 101 127 93 131 87Z",
    },
  ],
};

const HAT_PARTS: Record<HatId, Array<Shape>> = {
  none: [],
  beanie: [
    { d: circle(111, 18, 9), fill: "hatAccent" },
    { d: "M78 56C74 34 92 22 111 22C130 22 148 34 144 56Z", fill: "hat" },
    {
      d: "M74 52C94 44 128 44 148 52C151 56 151 62 148 66C128 58 94 58 74 66C71 62 71 56 74 52Z",
      fill: "hatAccent",
    },
  ],
  bucket: [
    { d: "M84 56C82 36 94 26 111 26C128 26 140 36 138 56Z", fill: "hat" },
    {
      d: "M60 60C68 48 94 44 111 44C128 44 154 48 162 60C152 69 130 66 111 66C92 66 70 69 60 60Z",
      fill: "hat",
    },
    { d: "M84 50C100 45 122 45 138 50", width: 3 },
  ],
};

const OUTFIT_PARTS: Record<OutfitId, Array<Shape>> = {
  none: [],
  scarf: [
    { d: "M84 122L78 158L98 162L102 126Z", fill: "outfit" },
    { d: "M79 150L78 158L98 162L99 154Z", fill: "outfitAccent", outline: false },
    { d: "M84 122L78 158L98 162L102 126Z" },
    {
      d: "M68 102C90 112 128 112 150 102C154 108 154 116 150 122C128 132 90 132 68 122C64 116 64 108 68 102Z",
      fill: "outfit",
    },
  ],
  sweater: [
    {
      d: "M74 114C54 126 38 146 38 170C38 184 44 195 54 202H150C158 195 164 184 164 170C164 148 158 126 144 112C124 122 94 124 74 114Z",
      fill: "outfit",
    },
    { d: "M46 190H157", width: 3 },
    {
      d: "M70 104C90 112 128 112 148 102C151 107 151 113 148 118C128 128 92 128 70 120C67 115 67 109 70 104Z",
      fill: "outfitAccent",
    },
  ],
};

/** Parts of a duck, ordered back to front. */
export function buildParts(def: DuckDefinition): Array<Part> {
  return [
    TAIL,
    FEET,
    body(def.body),
    { id: "outfit", shapes: OUTFIT_PARTS[def.outfit] },
    wing(def.outfit === "sweater"),
    FACE,
    BEAK,
    { id: "hat", shapes: HAT_PARTS[def.hat], scale: HEAD_SCALE },
  ];
}
