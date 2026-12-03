import { BORDER, OUTLINE, buildArt } from "./parts.ts";
import type { DuckStyle, Part } from "./parts.ts";
import type { DuckDefinition } from "./types.ts";

export interface RenderOptions {
  /** Rendered width in pixels. Height follows the duck box. Defaults to 220. */
  size?: number;
  /** Flat paper sticker or softly lit 3D duck. Defaults to "sticker". */
  style?: DuckStyle;
  /** Draw the white die-cut border. Defaults to true for sticker style. */
  sticker?: boolean;
  /** Draw the floor shadow. Defaults to true. */
  shadow?: boolean;
  /** Label for generated SVG IDs. A unique suffix is added per render. */
  idPrefix?: string;
}

type Shape = Part["shapes"][number];
type Gradient = Exclude<NonNullable<Shape["fill"]>[1], string>;

const LINE = 4.6;
const STICKER = 6.5;
const VIEW = { x: -4, y: -6, w: 207, h: 254 };
let nextSvgId = 0;

function attribute(value: string): string {
  return value.replaceAll("&", "&amp;").replaceAll('"', "&quot;").replaceAll("<", "&lt;");
}

function gradient(id: string, { stops, offsets, radial, fade }: Gradient): string {
  const colors = stops
    .map((color, i) => {
      const offset = offsets?.[i] ?? (i * 100) / (stops.length - 1);
      const opacity = fade && i === stops.length - 1 ? ' stop-opacity="0"' : "";
      return `<stop offset="${offset}%" stop-color="${attribute(color)}"${opacity}/>`;
    })
    .join("");

  if (radial) {
    const [x, y, radius] = radial;
    return `<radialGradient id="${id}" cx="${x}%" cy="${y}%" r="${radius}%">${colors}</radialGradient>`;
  }
  return `<linearGradient id="${id}" x2="28%" y2="100%">${colors}</linearGradient>`;
}

function paint(shape: Shape, soft: boolean, registerGradient: (value: Gradient) => string): string {
  const { d, fill, ink } = shape;
  const color = fill?.[soft ? 1 : 0];
  const value = typeof color === "object" ? registerGradient(color) : attribute(color ?? "none");
  if (ink === "seam") {
    return `<path d="${d}" fill="none" stroke="${value}" stroke-width="${soft ? 1.6 : 2}" stroke-opacity="${soft ? 0.48 : 0.85}"/>`;
  }
  if (ink === "detail") {
    const stroke = soft
      ? ' stroke="#805338" stroke-width="1.4" stroke-opacity="0.34"'
      : ` stroke="${OUTLINE}" stroke-width="2.2"`;
    return `<path d="${d}" fill="none"${stroke}/>`;
  }
  const stroke = !soft && ink === "outline" ? ` stroke="${OUTLINE}" stroke-width="${LINE}"` : "";
  return `<path d="${d}" fill="${value}"${stroke}/>`;
}

function backing(parts: ReadonlyArray<Part>, soft: boolean): string {
  const paths = parts
    .flatMap((part) => part.shapes.filter((shape) => shape.edge))
    .map((shape) => `<path d="${shape.d}"/>`)
    .join("");
  const width = (soft ? 0 : LINE) + STICKER * 2;
  return `<g data-part="sticker" fill="${BORDER}" stroke="${BORDER}" stroke-width="${width}">${paths}</g>`;
}

/** Render a duck as a standalone SVG string. */
export function renderDuckSvg(def: DuckDefinition, options: RenderOptions = {}): string {
  const { size = 220, style = "sticker", sticker = style === "sticker", shadow = true } = options;
  const soft = style === "soft";
  const parts = buildArt(def, style).filter((part) => part.shapes.length > 0);
  const height = Math.round((size * VIEW.h) / VIEW.w);
  const label = (options.idPrefix ?? "duck").replaceAll(/[^a-z\d_-]/gi, "-");
  const namespace = soft ? `dv-${label}-${++nextSvgId}` : "";
  const gradients = new Map<Gradient, string>();

  function registerGradient(value: Gradient): string {
    let id = gradients.get(value);
    if (!id) {
      id = `${namespace}-${gradients.size + 1}`;
      gradients.set(value, id);
    }
    return `url(#${id})`;
  }

  const floorColor =
    soft && shadow
      ? registerGradient({ stops: ["#68454b", "#68454b"], radial: [50, 50, 50], fade: true })
      : OUTLINE;
  const floor = shadow
    ? `<ellipse data-part="shadow" cx="99" cy="231" rx="${soft ? 78 : 69}" ry="${soft ? 13 : 8}" fill="${floorColor}" opacity="${soft ? 0.34 : 0.18}"/>`
    : "";
  const groups = parts
    .map((part) => {
      const shapes = part.shapes.map((shape) => paint(shape, soft, registerGradient)).join("");
      return `<g data-part="${part.id}">${shapes}</g>`;
    })
    .join("");
  const defs = Array.from(gradients, ([value, id]) => gradient(id, value)).join("");

  return [
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${VIEW.x} ${VIEW.y} ${VIEW.w} ${VIEW.h}" width="${size}" height="${height}" stroke-linejoin="round" stroke-linecap="round">`,
    defs ? `<defs>${defs}</defs>` : "",
    floor,
    sticker ? backing(parts, soft) : "",
    groups,
    "</svg>",
  ].join("");
}
