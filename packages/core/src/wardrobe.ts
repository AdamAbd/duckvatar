import type { HatId, OutfitId, PropId } from "./types.ts";

export interface Gradient {
  stops: ReadonlyArray<string>;
  offsets?: ReadonlyArray<number>;
  /** Focal point and radius as percentages of the painted shape's box. */
  radial?: [number, number, number];
  /** Fade out the last stop for color that feathers into underlying paths. */
  fade?: boolean;
}

export type Paint = string | Gradient;
export type PaintPair = [sticker: string, soft: Paint];
export type Ink =
  | "outline"
  | "detail"
  | "seam"
  | "brow"
  | "glow"
  | "z"
  | "confetti"
  | "glass"
  | "stroke";

export interface Shape {
  d: string;
  fill?: PaintPair;
  ink?: Ink;
  /** Include this filled path in the die-cut silhouette. */
  edge?: boolean;
}

export const radial = (stops: ReadonlyArray<string>, x = 33, y = 24, radius = 78): Gradient => ({
  stops,
  radial: [x, y, radius],
});

export const linear = (
  stops: ReadonlyArray<string>,
  offsets?: ReadonlyArray<number>,
): Gradient => ({
  stops,
  offsets,
});

export function silhouette(d: string, fill: PaintPair): Shape {
  return { d, fill, ink: "outline", edge: true };
}

export function ellipse(cx: number, cy: number, rx: number, ry: number): string {
  return `M${cx - rx} ${cy}a${rx} ${ry} 0 1 0 ${rx * 2} 0a${rx} ${ry} 0 1 0 ${-rx * 2} 0Z`;
}

export function roundRect(x: number, y: number, w: number, h: number, r: number): string {
  return `M${x + r} ${y}H${x + w - r}Q${x + w} ${y} ${x + w} ${y + r}V${y + h - r}Q${x + w} ${y + h} ${x + w - r} ${y + h}H${x + r}Q${x} ${y + h} ${x} ${y + h - r}V${y + r}Q${x} ${y} ${x + r} ${y}Z`;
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

export const light = (color: string, amount: number) => mix(color, "#fff4db", amount);
export const dark = (color: string, amount: number) => mix(color, "#3c233e", amount);

const GOLD_METAL: PaintPair = ["#f0bb45", linear(["#fff0a6", "#f0bb45", "#b87924"])];
const BRIGHT_WHITE: PaintPair = ["#ffffff", "#ffffff"];

export const SLEEVED_OUTFITS: ReadonlySet<OutfitId> = new Set(["sweater", "trench", "hoodie"]);

export function hats(color: string): Record<HatId, ReadonlyArray<Shape>> {
  const fabric: PaintPair = [color, radial([light(color, 0.59), color, dark(color, 0.45)])];
  const brim: PaintPair = [color, linear([light(color, 0.38), color, dark(color, 0.37)])];
  const deep: PaintPair = [dark(color, 0.24), linear([color, dark(color, 0.3), dark(color, 0.52)])];
  const cuff: PaintPair = ["#fff1d8", linear(["#fff8e5", "#f9e4c6", "#c29c7d"])];
  const chefWhite: PaintPair = ["#fffaf0", radial(["#ffffff", "#fff4e2", "#d8c7b6"], 34, 24, 82)];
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
      { d: "M58 60C82 51 122 47 152 53", ink: "seam", fill: stitchColor },
      { d: "M40 86C67 74 99 70 122 70C142 70 161 73 176 80", ink: "seam", fill: stitchColor },
    ],
    deerstalker: [
      silhouette("M28 84C32 71 45 63 62 62L58 80C44 85 33 90 28 84Z", deep),
      silhouette("M144 59C164 60 182 67 190 77C192 81 187 86 177 84C162 80 148 76 136 74Z", deep),
      silhouette(
        "M45 78C46 46 66 25 104 23C141 21 164 40 169 68C144 63 116 63 90 67C70 70 55 74 45 78Z",
        fabric,
      ),
      {
        d: "M73 68C75 49 85 33 102 25M135 64C134 45 123 30 108 24M55 56C82 47 124 45 157 52",
        ink: "seam",
        fill: stitchColor,
      },
      silhouette("M83 68C81 48 92 34 105 34C118 34 126 48 124 65C111 63 96 64 83 68Z", deep),
      silhouette("M95 25C92 18 99 16 104 22C109 16 116 18 113 25C108 27 100 27 95 25Z", cuff),
    ],
    fedora: [
      silhouette(
        "M24 85C34 70 68 58 106 55C144 52 178 58 190 70C195 76 190 83 177 83C155 76 130 74 102 77C74 80 48 87 33 93C25 96 20 90 24 85Z",
        brim,
      ),
      silhouette(
        "M54 74L60 36C62 27 78 24 96 27C103 29 109 29 116 25C132 21 147 26 151 36L159 66C136 62 115 62 96 65C78 67 64 70 54 74Z",
        fabric,
      ),
      silhouette("M55 64C78 56 126 51 157 57L159 67C128 61 80 65 54 74Z", deep),
      { d: "M76 34C92 38 116 37 134 32", ink: "seam", fill: stitchColor },
    ],
    beret: [
      silhouette("M104 22C103 15 109 13 112 18L110 26Z", deep),
      silhouette(
        "M34 74C26 54 44 30 82 23C124 16 164 28 175 54C180 65 174 75 162 76C138 69 108 69 78 74C56 78 40 83 34 74Z",
        fabric,
      ),
      silhouette(
        "M46 77C72 67 128 63 166 72C168 76 165 81 158 80C125 73 78 76 52 85C45 87 43 80 46 77Z",
        deep,
      ),
      { d: "M52 54C74 42 114 37 148 45", ink: "seam", fill: stitchColor },
    ],
    cap: [
      silhouette("M110 64C138 56 172 56 190 66C196 70 194 79 183 80C162 76 138 75 112 77Z", deep),
      silhouette(ellipse(104, 22, 6, 4), cuff),
      silhouette(
        "M43 81C43 49 65 25 105 23C142 21 168 41 173 67C148 63 120 63 92 68C69 72 52 77 43 81Z",
        fabric,
      ),
      {
        d: "M78 68C79 47 89 32 103 25M128 64C126 44 117 30 107 25M136 69C156 67 173 69 184 73",
        ink: "seam",
        fill: stitchColor,
      },
    ],
    crown: [
      silhouette("M58 67L54 30L79 44L104 16L127 42L153 26L151 64C128 59 84 61 58 67Z", fabric),
      silhouette("M57 59C84 53 128 52 152 57L151 66C128 61 84 62 58 69Z", brim),
      { d: ellipse(78, 60, 3.6, 3.6), fill: ["#d9534f", "#ef6662"] },
      { d: ellipse(105, 57, 4.4, 4.4), fill: ["#4f7fbf", "#6ba0e6"] },
      { d: ellipse(132, 58, 3.6, 3.6), fill: ["#4d9078", "#65b598"] },
    ],
    chef: [
      silhouette(
        "M50 66C38 56 36 38 48 28C54 14 73 8 90 14C100 5 122 5 132 14C149 10 166 19 169 34C178 44 174 58 162 66Z",
        chefWhite,
      ),
      {
        d: "M72 56C70 43 72 33 76 26M105 54V22M138 55C140 42 138 33 134 26",
        ink: "seam",
        fill: cuffStitch,
      },
      silhouette("M47 64C76 55 134 54 165 62L168 78C136 69 78 70 46 81Z", fabric),
    ],
  };
}

export function outfits(color: string): Record<OutfitId, ReadonlyArray<Shape>> {
  const fabric: PaintPair = [color, radial([light(color, 0.53), color, dark(color, 0.43)])];
  const trim: PaintPair = [
    dark(color, 0.22),
    linear([light(color, 0.19), color, dark(color, 0.44)]),
  ];
  const deep: PaintPair = [
    dark(color, 0.34),
    linear([dark(color, 0.18), dark(color, 0.36), dark(color, 0.56)]),
  ];
  const stripe: PaintPair = [
    light(color, 0.78),
    linear([light(color, 0.88), light(color, 0.72), light(color, 0.52)]),
  ];
  const tailShade: PaintPair = [dark(color, 0.14), dark(color, 0.2)];
  const yarn: PaintPair = [dark(color, 0.26), dark(color, 0.36)];
  const cream: PaintPair = ["#ffe1a0", linear(["#fff0bb", "#f4cd7e", "#b27c4e"])];
  const shirtWhite: PaintPair = ["#fff9ee", linear(["#ffffff", "#f6ebd9", "#d6c3ad"])];
  const torsoWrap =
    "M62 145C47 153 38 165 38 179C38 198 51 211 76 216C99 222 131 220 151 211C172 201 174 188 170 172C168 161 164 153 157 145C133 156 90 157 62 145Z";
  const scarfTail =
    "M125 153L149 151L151 189Q151 195 144.5 196.2Q136 197.5 127.5 195.8Q122 194.5 122 188.5Z";

  return {
    none: [],
    scarf: [
      silhouette(scarfTail, fabric),
      { d: "M143.5 151.5L149 151L150.5 178.2L144.8 179Z", fill: tailShade },
      {
        d: "M122.4 178.5Q136.5 181.2 150.5 178.2L151 189Q151 195 144.5 196.2Q136 197.5 127.5 195.8Q122 194.5 122 188.5Z",
        fill: stripe,
      },
      { d: "M123.5 178.7Q136.5 181.2 149.8 178.4", ink: "outline" },
      { d: scarfTail, ink: "outline" },
      silhouette(
        "M60 137C81 148 132 151 157 137C161 135 166 141 166 147C166 153 164 157 160 159C134 172 87 167 61 156C55 153 54 142 60 137Z",
        fabric,
      ),
      { d: "M65 147C89 157 134 160 158 147", ink: "seam", fill: yarn },
    ],
    sweater: [
      silhouette(torsoWrap, fabric),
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
    trench: [
      silhouette(torsoWrap, fabric),
      { d: "M112 151L141 149L128 175Z", fill: shirtWhite },
      { d: "M93 148L124 152L126 177L98 168L104 160Z", fill: trim, ink: "outline" },
      { d: "M154 145L138 150L132 174L154 165L149 158Z", fill: trim, ink: "outline" },
      {
        d: "M42 184C72 197 132 198 170 185L170 195C132 207 72 206 44 194Z",
        fill: deep,
        ink: "outline",
      },
      { d: roundRect(120, 189, 15, 13, 2.5), fill: GOLD_METAL, ink: "outline" },
      { d: ellipse(112, 180, 2.7, 2.7), fill: deep },
      { d: ellipse(141, 179, 2.7, 2.7), fill: deep },
    ],
    hoodie: [
      silhouette(torsoWrap, fabric),
      {
        d: "M45 196C68 208 118 213 160 197C159 206 149 212 132 216C103 221 59 216 48 206Z",
        fill: trim,
      },
      {
        d: "M100 183H147L153 203Q124 209 94 203Z",
        fill: trim,
        ink: "outline",
      },
      silhouette(
        "M58 139C83 152 135 153 160 139C165 143 166 153 159 158C134 171 84 169 59 157C52 153 53 143 58 139Z",
        trim,
      ),
      {
        d: "M112 162Q111 173 113 180M136 161Q138 172 136 179",
        ink: "stroke",
        fill: shirtWhite,
      },
      { d: ellipse(113, 181, 2.4, 2.4), fill: shirtWhite },
      { d: ellipse(136, 180, 2.4, 2.4), fill: shirtWhite },
    ],
    bowtie: [
      silhouette("M123 154L103 144Q98 142 97 148L97 162Q98 168 104 165L123 158Z", fabric),
      silhouette("M130 154L149 143Q154 140 155 146L155 159Q154 165 149 163L130 158Z", fabric),
      { d: "M105 155L116 156M137 155L147 153", ink: "seam", fill: yarn },
      silhouette(ellipse(126.5, 156, 6.2, 6.6), trim),
    ],
    vest: [
      silhouette("M63 142C86 151 132 151 156 141L152 158C128 168 88 167 66 156Z", shirtWhite),
      silhouette(
        "M61 146C48 155 41 168 41 182C41 200 56 213 84 217C108 220 138 218 156 209C170 201 171 186 167 171C164 160 160 151 155 146L138 152L126 174L102 152Z",
        fabric,
      ),
      { d: "M126 174L126 215", ink: "seam", fill: yarn },
      { d: ellipse(126, 184, 2.8, 2.8), fill: GOLD_METAL },
      { d: ellipse(126, 196, 2.8, 2.8), fill: GOLD_METAL },
      { d: ellipse(126, 207, 2.8, 2.8), fill: GOLD_METAL },
    ],
    overalls: [
      silhouette(
        "M40 176C68 187 136 187 169 175C172 191 167 204 150 212C128 221 86 221 62 213C44 206 38 192 40 176Z",
        fabric,
      ),
      silhouette("M86 146L98 148L104 166L92 166Z", fabric),
      silhouette("M144 146L155 144L152 166L142 166Z", fabric),
      silhouette("M98 156H150L153 184H96Z", fabric),
      { d: "M112 169H138V179Q125 183 112 179Z", fill: trim, ink: "seam" },
      { d: ellipse(101, 161, 3.2, 3.2), fill: GOLD_METAL },
      { d: ellipse(146, 160, 3.2, 3.2), fill: GOLD_METAL },
    ],
    cape: [
      silhouette(
        "M59 142C44 150 32 166 30 183C44 188 64 186 80 181C98 189 124 190 144 182C157 185 168 183 174 176C172 162 166 149 156 141C132 151 86 151 59 142Z",
        fabric,
      ),
      { d: "M78 156L80 181M142 156L144 182", ink: "seam", fill: yarn },
      silhouette(
        "M59 140C84 151 132 152 157 140C161 144 160 151 154 154C131 164 85 163 62 153C56 150 56 144 59 140Z",
        trim,
      ),
      { d: ellipse(126, 159, 4.6, 4.6), fill: GOLD_METAL, ink: "outline" },
    ],
  };
}

export interface PropLayers {
  /** Sits beside the duck on the ground, visible in all states. */
  ground: ReadonlyArray<Shape>;
  /** Worn on head/face, visible in all states. */
  face: ReadonlyArray<Shape>;
  /** Held near the wing/chest; yields cleanly to the laptop in working state. */
  hand: ReadonlyArray<Shape>;
}

export function props(prop: PropId, color: string): PropLayers {
  const accent: PaintPair = [color, radial([light(color, 0.5), color, dark(color, 0.42)])];
  const frame: PaintPair = [dark(color, 0.28), dark(color, 0.34)];
  const shadesFill: PaintPair = [dark(color, 0.65), linear([dark(color, 0.42), dark(color, 0.72)])];
  const wood: PaintPair = ["#9e633d", linear(["#c7885a", "#8d5432"])];
  const cupWhite: PaintPair = ["#fff9ee", linear(["#ffffff", "#f2e5d3", "#cfbda8"])];
  const crust: PaintPair = ["#c77f3d", linear(["#e09d55", "#b5692b"])];
  const crumb: PaintPair = ["#fff0cd", radial(["#fff9e6", "#f7e0b2", "#dfc08c"], 40, 35, 75)];
  const miniDuck: PaintPair = ["#ffd857", radial(["#fff49e", "#ffd54f", "#e39b2b"], 35, 25, 76)];
  const miniBill: PaintPair = ["#ff9a3d", "#f58c32"];

  switch (prop) {
    case "none":
      return { ground: [], face: [], hand: [] };

    case "glasses":
      return {
        ground: [],
        hand: [],
        face: [
          { d: "M122.5 101.5Q130 98 138 99.5M91.5 103L52 99", ink: "stroke", fill: frame },
          { d: ellipse(107, 104, 15.2, 16.2), ink: "glass", fill: frame },
          { d: ellipse(150, 97.9, 12.2, 13.2), ink: "glass", fill: frame },
          { d: "M97 96L103 92M142 91L147 88", ink: "seam", fill: BRIGHT_WHITE },
        ],
      };

    case "sunglasses":
      return {
        ground: [],
        hand: [],
        face: [
          { d: "M122 97H139M91 97L52 96", ink: "stroke", fill: frame },
          {
            d: "M91 94Q107 90 123 94Q124 109 116 116Q107 121 96 116Q89 109 91 94Z",
            fill: shadesFill,
            ink: "outline",
          },
          {
            d: "M138 89Q150 86 163 90Q164 102 157 109Q149 113 141 108Q136 101 138 89Z",
            fill: shadesFill,
            ink: "outline",
          },
          { d: "M96 99L105 94M99 105L110 97M143 94L151 90", ink: "seam", fill: BRIGHT_WHITE },
        ],
      };

    case "monocle":
      return {
        ground: [],
        hand: [],
        face: [
          { d: "M93 111Q86 126 84 146", ink: "stroke", fill: GOLD_METAL },
          { d: ellipse(107, 104, 15.2, 16.2), ink: "glass", fill: GOLD_METAL },
          { d: "M98 96L104 92", ink: "seam", fill: BRIGHT_WHITE },
        ],
      };

    case "headphones":
      return {
        ground: [],
        hand: [],
        face: [
          {
            d: "M53 102C47 62 70 34 108 31C139 29 162 43 170 65",
            ink: "z",
            fill: accent,
            edge: true,
          },
          silhouette(ellipse(58, 109, 7, 14), ["#535866", linear(["#707787", "#3d414d"])]),
          silhouette(ellipse(51, 109, 10.5, 15.5), accent),
          { d: ellipse(49, 109, 4.2, 6.2), fill: [light(color, 0.55), light(color, 0.65)] },
        ],
      };

    case "magnifier":
      return {
        ground: [],
        face: [],
        hand: [
          silhouette("M113 196L134 176L141 183L120 203Q114 205 112 201Q111 198 113 196Z", wood),
          silhouette(ellipse(152, 165, 16.5, 16.5), accent),
          {
            d: ellipse(152, 165, 11.5, 11.5),
            fill: ["#c8eeff", radial(["#f0fbff", "#a7e3ff", "#7ac8f0"])],
          },
          { d: "M145 159Q149 154 156 155", ink: "seam", fill: BRIGHT_WHITE },
        ],
      };

    case "coffee":
      return {
        ground: [],
        face: [],
        hand: [
          {
            d: "M128 151Q126 144 130 140M139 150Q137 143 141 139",
            ink: "seam",
            fill: ["#b8a99e", "#c9bab0"],
          },
          silhouette("M118 164H150L145 202Q134 205 123 202Z", cupWhite),
          { d: "M120 175H148L146.5 191H121.5Z", fill: accent, ink: "outline" },
          { d: "M134 179L138 183L134 187L130 183Z", fill: BRIGHT_WHITE },
          silhouette(roundRect(114, 157, 40, 8, 3.5), cupWhite),
        ],
      };

    case "bread":
      return {
        ground: [],
        face: [],
        hand: [
          silhouette(
            "M116 174C111 167 115 158 125 158C131 157 137 157 143 158C153 158 157 167 152 174L151 196Q151 202 144 202H124Q117 202 117 196Z",
            crust,
          ),
          {
            d: "M121 175C118 170 120 164 127 164H141C148 164 150 170 147 175L146 194Q146 197 142 197H126Q122 197 122 194Z",
            fill: crumb,
          },
          { d: roundRect(128, 174, 12, 11, 2.5), fill: GOLD_METAL },
        ],
      };

    case "rubberduck":
      return {
        face: [],
        hand: [],
        ground: [
          silhouette(
            "M12 224C8 219 10 211 16 209C15 201 21 195 28 195C35 195 40 201 39 209C44 212 45 220 40 226C35 231 17 231 12 224Z",
            miniDuck,
          ),
          silhouette("M35 206C40 205 45 207 45 210C45 213 39 214 34 212Z", miniBill),
          { d: ellipse(31, 203, 2.1, 2.4), fill: ["#442c38", "#2d1d24"] },
          { d: ellipse(30.3, 202.2, 0.8, 0.9), fill: BRIGHT_WHITE },
          { d: "M17 217Q24 214 29 218Q25 224 17 222Z", fill: accent },
        ],
      };
  }
}
