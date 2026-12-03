import type { BodyId, DuckDefinition, HatId, OutfitId } from "./types.ts";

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
} satisfies Record<BodyId, Record<string, string | Array<string>>>;

type Gradient = {
  stops: ReadonlyArray<string>;
  offsets?: ReadonlyArray<number>;
  /** Focal point and radius as percentages of the painted shape's box. */
  radial?: [number, number, number];
  /** Fade out the last stop for color that feathers into underlying paths. */
  fade?: boolean;
};
type Paint = string | Gradient;
type PaintPair = [sticker: string, soft: Paint];
type Ink = "outline" | "detail" | "seam";

interface Shape {
  d: string;
  fill?: PaintPair;
  ink?: Ink;
  /** Include this filled path in the die-cut silhouette. */
  edge?: boolean;
}

export interface Part {
  id: string;
  shapes: ReadonlyArray<Shape>;
}

const radial = (stops: ReadonlyArray<string>, x = 33, y = 24, radius = 78): Gradient => ({
  stops,
  radial: [x, y, radius],
});
const linear = (stops: ReadonlyArray<string>, offsets?: ReadonlyArray<number>): Gradient => ({
  stops,
  offsets,
});

const WHITE: PaintPair = ["#fffaf0", "#fff8e5"];
const FEET: PaintPair = ["#f5a04d", radial(["#ffca6e", "#f3a24b", "#c66a2d"])];
const EYES: PaintPair = [OUTLINE, radial(["#694637", "#3c2721", "#211815"], 35, 25, 70)];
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

function silhouette(d: string, fill: PaintPair): Shape {
  return { d, fill, ink: "outline", edge: true };
}

function ellipse(cx: number, cy: number, rx: number, ry: number): string {
  return `M${cx - rx} ${cy}a${rx} ${ry} 0 1 0 ${rx * 2} 0a${rx} ${ry} 0 1 0 ${-rx * 2} 0Z`;
}

function mix(color: string, target: string, amount: number): string {
  const short = /^#([\da-f])([\da-f])([\da-f])$/i.exec(color);
  const hex = short
    ? short
        .slice(1)
        .map((digit) => digit + digit)
        .join("")
    : color.slice(1);
  if (!/^#[\da-f]{6}$/i.test(color) && !short) {
    return `color-mix(in srgb, ${color}, ${target} ${amount * 100}%)`;
  }
  return (
    "#" +
    [0, 2, 4]
      .map((i) => {
        const from = Number.parseInt(hex.slice(i, i + 2), 16);
        const to = Number.parseInt(target.slice(i + 1, i + 3), 16);
        return Math.round(from + (to - from) * amount)
          .toString(16)
          .padStart(2, "0");
      })
      .join("")
  );
}

const light = (color: string, amount: number) => mix(color, "#fff4db", amount);
const dark = (color: string, amount: number) => mix(color, "#3c233e", amount);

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

function eyes(soft: boolean): Array<Part> {
  const reflected: PaintPair = ["#b18162", "#997658"];
  return [
    {
      id: "eye-near",
      shapes: [
        { d: ellipse(107, 104, 9.7, 12.7), fill: EYES },
        { d: ellipse(104.1, 99.8, 3.25, 3.75), fill: WHITE },
        ...(soft ? [{ d: ellipse(111, 110, 1.5, 1.8), fill: reflected }] : []),
      ],
    },
    {
      id: "eye-far",
      shapes: [
        { d: ellipse(150, 97.9, 7.7, 9.4), fill: EYES },
        { d: ellipse(147.6, 94.7, 2.7, 3), fill: WHITE },
        ...(soft ? [{ d: ellipse(152.5, 102.6, 1.3, 1.5), fill: reflected }] : []),
      ],
    },
    {
      id: "sleepy-eyes",
      shapes: [
        {
          d: "M96 103Q105 106 117 101Q118 112 109 114Q100 116 96 103ZM142 98Q150 100 158 96Q157 105 151 107Q145 107 142 98Z",
          fill: EYES,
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

function hats(color: string): Record<HatId, ReadonlyArray<Shape>> {
  const fabric: PaintPair = [color, radial([light(color, 0.59), color, dark(color, 0.45)])];
  const brim: PaintPair = [color, linear([light(color, 0.38), color, dark(color, 0.37)])];
  const cuff: PaintPair = ["#fff1d8", linear(["#fff8e5", "#f9e4c6", "#c29c7d"])];
  const stitchColor: PaintPair = [dark(color, 0.24), dark(color, 0.27)];
  const cuffStitch: PaintPair = ["#d6b598", "#c6a285"];

  return {
    none: [],
    beanie: [
      silhouette("M90 30C85 23 89 13 97 11C104 7 114 11 116 18C121 26 115 34 107 35Z", [
        "#fff1d8",
        radial(["#fffae8", "#ebd3b0", "#ac866e"]),
      ]),
      silhouette("M42 77C44 48 58 30 84 25C119 18 152 32 169 62L176 78Z", fabric),
      {
        d: "M61 59C64 47 71 39 79 35M88 55C91 45 96 37 101 33M119 53C118 46 116 40 113 36",
        ink: "seam",
        fill: stitchColor,
      },
      silhouette(
        "M38 75C53 62 80 55 107 55C133 54 154 58 168 65C176 70 182 78 182 85C182 91 178 94 173 92C155 83 133 78 107 79C81 80 59 85 43 96C34 102 29 83 38 75Z",
        cuff,
      ),
      {
        d: "M46 79L49 86M60 72L63 79M76 67L78 74M92 64L93 71M108 62V69M124 63V70M140 65L139 72M155 69L153 76M168 75L166 82",
        ink: "seam",
        fill: cuffStitch,
      },
    ],
    bucket: [
      silhouette(
        "M38 72C52 58 79 50 106 49C137 48 165 54 177 66C183 71 188 77 186 83C184 90 173 93 159 89C139 84 125 82 104 84C83 86 62 91 46 97C38 100 29 99 28 93C26 87 30 80 38 72Z",
        brim,
      ),
      silhouette(
        "M53 72C53 62 55 46 59 40C65 31 83 25 104 24C124 23 139 26 146 32C152 37 157 54 159 64C137 60 117 60 98 62C80 64 67 67 53 72Z",
        fabric,
      ),
      {
        d: "M58 60C82 51 122 47 152 53",
        ink: "seam",
        fill: stitchColor,
      },
      {
        d: "M40 86C67 74 99 70 122 70C142 70 161 73 176 80",
        ink: "seam",
        fill: stitchColor,
      },
    ],
  };
}

function outfits(color: string): Record<OutfitId, ReadonlyArray<Shape>> {
  const fabric: PaintPair = [color, radial([light(color, 0.53), color, dark(color, 0.43)])];
  const trim: PaintPair = [
    dark(color, 0.22),
    linear([light(color, 0.19), color, dark(color, 0.44)]),
  ];
  const yarn: PaintPair = [dark(color, 0.26), dark(color, 0.36)];
  const cream: PaintPair = ["#ffe1a0", linear(["#fff0bb", "#f4cd7e", "#b27c4e"])];
  return {
    none: [],
    scarf: [
      silhouette(
        "M75 144C72 158 60 171 48 173L51 179L42 182L47 191C58 191 70 184 78 174C87 164 89 156 90 151Z",
        fabric,
      ),
      { d: "M49 181Q60 179 65 172", ink: "seam", fill: yarn },
      silhouette(
        "M60 137C81 148 132 151 157 137C161 135 166 141 166 147C166 153 164 157 160 159C134 172 87 167 61 156C55 153 54 142 60 137Z",
        fabric,
      ),
      { d: "M65 147C89 157 134 160 158 147", ink: "seam", fill: yarn },
    ],
    sweater: [
      silhouette(
        "M62 145C47 153 38 165 38 179C38 198 51 211 76 216C99 222 131 220 151 211C172 201 174 188 170 172C168 161 164 153 157 145C133 156 90 157 62 145Z",
        fabric,
      ),
      {
        d: "M45 193C65 205 117 212 160 194C160 204 149 211 132 215C103 221 58 216 48 204Z",
        fill: trim,
      },
      silhouette(
        "M62 142C85 150 133 151 157 141C161 140 164 146 162 151C156 164 90 170 64 157C58 154 57 145 62 142Z",
        cream,
      ),
      {
        d: "M62 202L64 206M76 206L78 211M91 209L92 214M107 210V215M123 208V213M138 205L137 210M151 200L149 204",
        ink: "seam",
        fill: yarn,
      },
    ],
  };
}

const LAPTOP: Part = {
  id: "laptop",
  shapes: [
    silhouette("M108 190L132 172L193 173L171 203L111 203Q104 202 104 197Q104 194 108 190Z", [
      "#a3cbc4",
      linear(["#e3f1dd", "#8cbcb6", "#457d80"]),
    ]),
    {
      d: "M117 191L127 183M125 193L134 186M134 193L143 185",
      ink: "seam",
      fill: ["#416768", "#285356"],
    },
    silhouette(
      "M141 191L156 155Q157 151 163 151H193Q199 151 197 157L183 194Q181 199 176 199H145Q138 199 141 191Z",
      ["#5c9c9a", linear(["#b1d4c2", "#62a6a2", "#346b74"])],
    ),
    { d: "M161 174L168 167L174 173L167 180Z", fill: WHITE },
  ],
};

const QUESTION: PaintPair = ["#72529e", linear(["#b696db", "#73569d"])];
const ALERT: PaintPair = ["#cb504b", linear(["#ef8966", "#bf423d"])];
const DROWSY: PaintPair = ["#536697", linear(["#a3b2de", "#576a9b"])];
const GOLD: PaintPair = ["#edac38", linear(["#ffe499", "#e9a23e"])];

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
    shapes: [
      silhouette("M11 66H33V72L22 84H33V91H10V85L21 73H11Z", DROWSY),
      { d: "M31 49H43V53L37 59H43V63H30V59L36 53H31Z", fill: DROWSY },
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
  const wing: PaintPair =
    def.outfit === "sweater"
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
    plumage(def.body, style === "soft"),
    { id: "outfit", shapes: outfits(outfitColor)[def.outfit] },
    {
      id: "wing",
      shapes: [silhouette(WING, wing), { d: "M72 184Q78 185 82 181", ink: "detail" }],
    },
    FACE,
    ...eyes(style === "soft"),
    BEAK,
    { id: "hat", shapes: hats(def.hatColor ?? "#d9534f")[def.hat] },
    LAPTOP,
  ];
}
