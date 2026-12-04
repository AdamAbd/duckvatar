import type { BodyId, DuckDefinition } from "./types.ts";
import {
  SLEEVED_OUTFITS,
  dark,
  ellipse,
  hats,
  light,
  linear,
  outfits,
  props,
  radial,
  roundRect,
  silhouette,
} from "./wardrobe.ts";
import type { PaintPair, Shape } from "./wardrobe.ts";

export type DuckStyle = "sticker" | "soft";

export const OUTLINE = "#442c38";
export const BORDER = "#fffdf4";

const palettes = {
  white: {
    body: "#fff0d9",
    head: "#fff5e4",
    shade: "#efdbca",
    wing: "#f9e4cf",
    lights: ["#fffdf4", "#fcebd0", "#cfac8c", "#dcba96"],
    feathers: ["#fff3da", "#f0d4b2", "#b78869"],
  },
  mallard: {
    body: "#dac1a5",
    head: "#378d74",
    shade: "#bba086",
    wing: "#ac8065",
    lights: ["#8dd4ab", "#419e80", "#206658", "#2b7a6a"],
    feathers: ["#dfad83", "#ac7f63", "#795442"],
  },
  yellow: {
    body: "#ffd55e",
    head: "#ffdb68",
    shade: "#f3b64a",
    wing: "#ffcb53",
    lights: ["#fff6af", "#ffdd63", "#eda030", "#f9bb49"],
    feathers: ["#ffe788", "#ffc443", "#d98727"],
  },
  brown: {
    body: "#a87b5c",
    head: "#9a6c4e",
    shade: "#805339",
    wing: "#7d5039",
    lights: ["#d4a886", "#a87b5c", "#6c4531", "#82573e"],
    feathers: ["#ba8a69", "#835740", "#593729"],
  },
} satisfies Record<BodyId, Record<string, string | Array<string>>>;

export interface Part {
  id: string;
  shapes: ReadonlyArray<Shape>;
  children?: ReadonlyArray<Part>;
  /** Static clip path applied outside this part's animated transform. */
  clip?: string;
}

const WHITE: PaintPair = ["#fffaf0", "#fff8e5"];
const CATCHLIGHT: PaintPair = ["#ffffff", "#ffffff"];
const SWEAT: PaintPair = ["#9fdcff", radial(["#e8faff", "#9fdcff", "#5baee0"], 35, 30, 76)];
const FEET: PaintPair = ["#f5a04d", radial(["#ffca6e", "#f3a24b", "#c66a2d"])];
const EYES: PaintPair = [OUTLINE, radial(["#634136", "#372321", "#1d1414"], 36, 26, 72)];
const BROW_COLOR: PaintPair = [OUTLINE, "#4a3035"];
const BLUSH: PaintPair = [
  "#f4a29c",
  { ...radial(["#f3a08e", "#f3a08e", "#f3a08e"], 50, 50, 50), fade: true, offsets: [0, 25, 100] },
];
const BILL: PaintPair = ["#ffac57", radial(["#ffeb9c", "#ffb43f", "#db7525"], 39, 15, 92)];
const LOWER_BILL: PaintPair = ["#eb8440", linear(["#d17b2e", "#ed963d", "#b6581f"])];
const NOSTRIL: PaintPair = ["#a95d45", "#b97128"];
const BILL_GLOSS: PaintPair = [
  "none",
  { ...radial(["#ffefb7", "#ffefb7"], 45, 20, 67), fade: true },
];

// The crown is shared by the outer silhouette, the head volume and the neck markings.
const CROWN =
  "M63 144C50 136 43 121 43 103C43 78 58 59 81 51C75 47 72 40 76 36C81 32 91 36 99 43C98 35 103 31 108 34C112 36 114 41 116 45C146 45 169 60 177 84C185 108 178 132 158 144";
const BODY =
  CROWN +
  "C165 153 169 166 167 180C165 203 145 217 108 217C68 217 40 202 40 176C40 162 49 151 63 144Z";
const HEAD = CROWN + "C144 153 126 156 103 154C86 153 72 150 63 144Z";
const NECK_RING = CROWN + "C146 159 126 164 101 162C84 161 69 155 61 148L63 144Z";
const BELLY_SHADE =
  "M42 172C46 196 76 205 111 205C135 205 155 199 164 187C157 205 138 217 108 217C68 217 40 202 40 176Z";

const TAIL =
  "M63 171C45 174 25 163 19 145C16 137 21 134 28 137L36 142C33 135 38 132 43 136C54 143 64 155 69 165Z";
const WING =
  "M76 157C87 153 99 161 102 172C107 186 94 199 78 200C71 200 69 196 73 192C58 193 52 186 55 177C58 168 66 161 76 157Z";

function plumage(body: BodyId, soft: boolean): Part {
  const { body: base, head, shade, lights } = palettes[body];
  const coat: PaintPair = [
    base,
    radial(body === "mallard" ? ["#f5e3c7", base, "#a77f62"] : lights, 35, 55, 61),
  ];
  const shapes: Array<Shape> = [silhouette(BODY, coat)];

  if (body === "mallard") {
    shapes.push({ d: NECK_RING, fill: [WHITE[0], linear(["#fff5d9", "#fff5d9", "#d9bfa2"])] });
  }

  if (body === "brown") {
    shapes.push({
      d: "M90 152C112 158 143 155 161 148C167 163 167 185 155 201C140 211 116 213 98 205C88 195 85 174 90 152Z",
      fill: ["#ead1b5", radial(["#f8e8d4", "#e3c5a4", "#bd9574"], 40, 35, 78)],
    });
  }

  if (body === "mallard" || soft) {
    if (soft) {
      shapes.push({
        d: "M63 139Q105 152 158 140L162 148C150 169 90 173 58 154Z",
        fill: [shade, { ...radial(["#865638", "#865638"], 55, 0, 87), fade: true }],
      });
    }
    shapes.push({ d: HEAD, fill: [head, radial(lights, 30, 26, 98)] });
  }

  if (!soft) {
    shapes.push({ d: BELLY_SHADE, fill: [shade, shade] }, { d: BODY, ink: "outline" });
  }

  return { id: "body", shapes };
}

const LID_FILLS: Record<BodyId, PaintPair> = {
  white: ["#fff5e4", linear(["#fae9ce", "#e8ceb1"])],
  mallard: ["#378d74", linear(["#3e9578", "#27705e"])],
  yellow: ["#ffdb68", linear(["#ffda65", "#eeb03b"])],
  brown: ["#9a6c4e", linear(["#ab7c5d", "#7a5039"])],
};

function eyes(body: BodyId): Array<Part> {
  const lid = LID_FILLS[body];
  return [
    {
      id: "eye-near",
      shapes: [{ d: ellipse(107, 104, 9.7, 12.7), fill: EYES }],
      children: [
        {
          id: "gaze-near",
          shapes: [{ d: ellipse(103.8, 99.4, 3.5, 3.9), fill: CATCHLIGHT }],
        },
      ],
    },
    {
      id: "eye-far",
      shapes: [{ d: ellipse(150, 97.9, 7.7, 9.4), fill: EYES }],
      children: [
        {
          id: "gaze-far",
          shapes: [{ d: ellipse(147.4, 94.4, 2.8, 3.1), fill: CATCHLIGHT }],
        },
      ],
    },
    {
      id: "sleepy-eyes",
      clip: `${ellipse(107, 104, 11.4, 13.4)}${ellipse(150, 97.9, 9.2, 10.1)}`,
      shapes: [
        {
          d: "M94 76H120V102.2Q107 106.4 94 102.6Z",
          fill: lid,
        },
        {
          d: "M139 76H161V96.4Q150 99.6 139 96.8Z",
          fill: lid,
        },
        {
          d: "M95.6 102.4Q107 106.8 118.4 102.0M141.0 96.6Q150 100.0 159.0 96.2",
          ink: "brow",
          fill: BROW_COLOR,
        },
      ],
    },
    {
      id: "happy-eyes",
      shapes: [
        {
          d: "M96 107Q100 91 109 93Q117 95 118 105Q118 109 114 107Q106 97 100 108Q97 111 96 107ZM141 101Q143 89 150 89Q155 89 158 97Q160 101 156 101Q150 93 145 102Q142 105 141 101Z",
          fill: EYES,
        },
      ],
    },
    {
      id: "brows-thinking",
      shapes: [
        {
          d: "M98.4 86.4Q106.4 83.2 114.6 85.4M143.8 82.0Q150 78.8 156.6 81.8",
          ink: "brow",
          fill: BROW_COLOR,
        },
      ],
    },
    {
      id: "brows-working",
      shapes: [
        {
          d: "M99.2 86.0Q107.2 87.2 115.2 89.2M143.6 86.2Q149.6 84.8 156.0 83.8",
          ink: "brow",
          fill: BROW_COLOR,
        },
      ],
    },
    {
      id: "brows-blocked",
      shapes: [
        {
          d: "M97.2 88.2Q104.2 85.6 112.2 82.4M145.0 80.2Q151.2 81.8 157.8 84.8",
          ink: "brow",
          fill: BROW_COLOR,
        },
      ],
    },
    {
      id: "sweat",
      shapes: [
        silhouette(
          "M44 97C48 104 52 108 52 113C52 118 48.5 121 44 121C39.5 121 36 118 36 113C36 108 40 104 44 97Z",
          SWEAT,
        ),
        { d: ellipse(41, 114, 2, 2), fill: CATCHLIGHT },
      ],
    },
  ];
}

const FACE: Part = {
  id: "face",
  shapes: [
    { d: ellipse(86, 122, 12, 7.5), fill: BLUSH },
    { d: ellipse(168, 109, 4.1, 3.2), fill: BLUSH },
  ],
};

const BEAK: Part = {
  id: "beak",
  shapes: [
    silhouette(
      "M119 122C126 121 136 121 147 119C156 118 166 114 172 116C176 121 171 133 164 137C154 144 139 146 128 141C122 138 118 133 119 122Z",
      LOWER_BILL,
    ),
    silhouette(
      "M119 120C122 115 129 116 133 111C139 107 148 107 155 111C160 113 169 110 174 116C181 124 168 133 153 136C139 139 126 137 120 132C116 129 116 124 119 120Z",
      BILL,
    ),
    {
      d: "M122 123C124 119 130 118 135 118C139 118 138 121 135 122L125 126C123 127 121 126 122 123Z",
      fill: BILL_GLOSS,
    },
    { d: ellipse(139, 114.8, 2.25, 1.55), fill: NOSTRIL },
    { d: ellipse(151.7, 113.5, 1.8, 1.25), fill: NOSTRIL },
  ],
};

const LAPTOP: Part = {
  id: "laptop",
  shapes: [
    // Keyboard deck + solid lower lip, aligned cleanly to the right-side hinge.
    silhouette(
      "M98 193L124 177.5Q126.5 176.2 130 176.6L177 182Q179.5 182.5 178 185.5L151 204Q148.5 206 144.5 205.5L99 200.5Q95 200 95 196.8Q95 194.8 98 193Z",
      ["#a3cbc4", linear(["#e3f1dd", "#8cbcb6", "#457d80"])],
    ),
    {
      d: "M96 197L145.5 202.2Q148 202.5 149.8 201L151 204Q148.5 206 144.5 205.5L99 200.5Q95.5 200 96 197Z",
      fill: ["#74a5a0", linear(["#7baaa5", "#3f7176"])],
    },
    {
      d: "M108.5 191L129 179.5M119 192.5L139.5 181M129.5 194L150 182.5M116 196.2L128 197.4",
      ink: "seam",
      fill: ["#416768", "#285356"],
    },
    // Subtle glowing cyan screen edge facing the duck along the inner lid rim.
    {
      d: "M145.8 196.2L161 162",
      ink: "glow",
      fill: ["#86ecff", "#86ecff"],
    },
    // Angled lid rising straight from the base's right hinge with clean perspective depth.
    silhouette(
      "M147 198L162 162.5Q163.5 158.8 167.2 156.6L190 144Q194.2 141.8 193 146.5L178 182.5Q176.5 186 172.8 188.2L150 200.5Q145.5 202.5 147 198Z",
      ["#5c9c9a", linear(["#b1d4c2", "#62a6a2", "#346b74"])],
    ),
    // Perspective-aligned emblem centered on the lid back.
    { d: "M172.0 166.8L176.0 170.5L168.4 178.4L164.4 174.7Z", fill: WHITE },
  ],
};

const QUESTION: PaintPair = ["#72529e", linear(["#b696db", "#73569d"])];
const ALERT: PaintPair = ["#cb504b", linear(["#ef8966", "#bf423d"])];
const DROWSY: PaintPair = ["#8ca0e0", "#687ec2"];
const GOLD: PaintPair = ["#edac38", linear(["#ffe499", "#e9a23e"])];
const SLEEP_Z = "M163 42H175L163 55H175";

export const CONFETTI_COUNT = 12;

const CONFETTI_COLORS: ReadonlyArray<PaintPair> = [
  ["#ff7d95", linear(["#ffb2c0", "#ff7d95"])],
  ["#47b8a8", linear(["#8be0d3", "#47b8a8"])],
  ["#ffc93e", linear(["#ffe58a", "#f2ae24"])],
  ["#6a8ee8", linear(["#a4bdf7", "#5c7ee0"])],
];

export const confettiParts: ReadonlyArray<Part> = Array.from({ length: CONFETTI_COUNT }, (_, i) => {
  const cx = 106;
  const cy = 62;
  const d = i % 3 === 2 ? ellipse(cx, cy, 3.8, 3.8) : roundRect(cx - 5.5, cy - 3.2, 11, 6.4, 2);
  return {
    id: `confetti-${i}`,
    shapes: [{ d, fill: CONFETTI_COLORS[i % CONFETTI_COLORS.length], ink: "confetti" }],
  };
});

export const signals: ReadonlyArray<Part> = [
  {
    id: "question",
    shapes: [
      silhouette(
        "M159 29C159 19 167 14 177 14C188 14 195 20 195 29C195 40 183 42 182 47H172C172 36 184 34 184 29C184 22 171 22 170 29Z",
        QUESTION,
      ),
      silhouette(ellipse(177, 56, 5.5, 5.5), QUESTION),
    ],
  },
  {
    id: "drowsy",
    shapes: [],
    children: [
      { id: "drowsy-1", shapes: [{ d: SLEEP_Z, fill: DROWSY, ink: "z", edge: true }] },
      { id: "drowsy-2", shapes: [{ d: SLEEP_Z, fill: DROWSY, ink: "z", edge: true }] },
      { id: "drowsy-3", shapes: [{ d: SLEEP_Z, fill: DROWSY, ink: "z", edge: true }] },
    ],
  },
  {
    id: "alert",
    shapes: [
      silhouette("M171 15Q177 11 184 15L182 44Q177 47 173 44Z", ALERT),
      silhouette(ellipse(177.5, 56, 5.5, 5.5), ALERT),
    ],
  },
  {
    id: "sparkle-left",
    shapes: [
      silhouette("M23 57Q25 70 37 72Q25 74 23 87Q21 74 9 72Q21 70 23 57Z", GOLD),
      { d: ellipse(33, 46, 3.5, 3.5), fill: QUESTION },
    ],
  },
  {
    id: "sparkle-right",
    shapes: [
      silhouette("M178 16Q180 30 193 32Q180 34 178 48Q176 34 163 32Q176 30 178 16Z", GOLD),
      { d: ellipse(192, 52, 4, 4), fill: ALERT },
    ],
  },
];

export function buildArt(def: DuckDefinition, style: DuckStyle): Array<Part> {
  const palette = palettes[def.body];
  const feather: PaintPair = [palette.wing, radial(palette.feathers)];
  const outfitColor = def.outfitColor ?? "#4f7fbf";
  const propColor = def.propColor ?? "#e0a943";
  const propLayers = props(def.prop ?? "none", propColor);
  const wing: PaintPair = SLEEVED_OUTFITS.has(def.outfit)
    ? [outfitColor, radial([light(outfitColor, 0.57), outfitColor, dark(outfitColor, 0.42)])]
    : feather;

  return [
    { id: "tail", shapes: [silhouette(TAIL, feather)] },
    {
      id: "wing-far",
      shapes: [
        silhouette(
          "M152 153C157 144 168 132 176 127C182 123 187 127 184 135C190 130 193 134 190 141C185 152 173 166 157 170Z",
          wing,
        ),
      ],
    },
    {
      id: "feet",
      shapes: [
        silhouette(
          "M115 209C117 215 131 215 139 219C146 223 145 230 139 231L112 232C106 231 104 227 106 222L109 210Z",
          FEET,
        ),
        { d: "M125 223Q129 224 130 228", ink: "detail" },
      ],
    },
    {
      id: "foot-near",
      shapes: [
        silhouette(
          "M85 208C88 215 99 216 105 221C110 226 106 232 99 232L73 232C65 232 62 225 68 220L75 216L77 208Z",
          FEET,
        ),
        { d: "M87 224Q91 225 92 228", ink: "detail" },
      ],
    },
    { id: "prop", shapes: propLayers.ground },
    plumage(def.body, style === "soft"),
    { id: "outfit", shapes: outfits(outfitColor)[def.outfit] },
    LAPTOP,
    {
      id: "wing",
      shapes: [silhouette(WING, wing), { d: "M72 184Q78 185 82 181", ink: "detail" }],
    },
    { id: "prop-hand", shapes: propLayers.hand },
    FACE,
    ...eyes(def.body),
    BEAK,
    { id: "prop", shapes: propLayers.face },
    { id: "hat", shapes: hats(def.hatColor ?? "#d9534f")[def.hat] },
  ];
}
