import { BODY_PATH, BORDER, NECK, OUTLINE, buildParts, resolvePalette } from "./parts.ts";
import type { Part } from "./parts.ts";
import type { DuckDefinition, Palette, Shape } from "./types.ts";

export interface RenderOptions {
  /** Rendered width in pixels. Height follows the duck box. Defaults to 220. */
  size?: number;
  /** Draw the white die-cut border. Defaults to true. */
  sticker?: boolean;
  /** Draw the floor shadow. Defaults to true. */
  shadow?: boolean;
  /** Prefix for ids inside the SVG. Defaults to "duck". */
  idPrefix?: string;
}

const LINE = 5;
const STICKER = 7;
const VIEW = { x: -10, y: -28, w: 220, h: 276 };

function hash(text: string): string {
  let h = 2_166_136_261;
  for (let i = 0; i < text.length; i++) {
    h = Math.imul(h ^ text.charCodeAt(i), 16_777_619);
  }
  return (h >>> 0).toString(36);
}

function partTransform(part: Part): string {
  if (!part.scale) {
    return "";
  }
  const { x, y } = NECK;
  return ` transform="translate(${x} ${y}) scale(${part.scale}) translate(${-x} ${-y})"`;
}

function paint(shape: Shape, palette: Palette, clipId: string, scale: number): string {
  const fill = shape.fill ? palette[shape.fill] : "none";
  const width = (shape.width ?? LINE) / scale;
  const stroke = shape.outline === false ? "" : ` stroke="${OUTLINE}" stroke-width="${width}"`;
  const transform = shape.transform ? ` transform="${shape.transform}"` : "";
  const path = `<path d="${shape.d}" fill="${fill}"${stroke}${transform}/>`;
  // The clip sits on a wrapper so a shape's own transform does not move it.
  return shape.clip ? `<g clip-path="url(#${clipId})">${path}</g>` : path;
}

/** The part's silhouette, fattened in white, to sit behind the whole duck. */
function backing(part: Part): string {
  const scale = part.scale ?? 1;
  const paths = part.shapes
    .filter((shape) => shape.fill && !shape.clip)
    .map((shape) => `<path d="${shape.d}"/>`)
    .join("");
  if (!paths) {
    return "";
  }
  const width = (LINE + STICKER * 2) / scale;
  return `<g stroke-width="${width}"${partTransform(part)}>${paths}</g>`;
}

/** Render a duck as a standalone SVG string. */
export function renderDuckSvg(def: DuckDefinition, options: RenderOptions = {}): string {
  const { size = 220, sticker = true, shadow = true } = options;
  const palette = resolvePalette(def);
  const parts = buildParts(def).filter((part) => part.shapes.length > 0);
  const clipId = `${options.idPrefix ?? "duck"}-${hash(JSON.stringify(def))}-body`;
  const height = Math.round((size * VIEW.h) / VIEW.w);

  const out: Array<string> = [
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${VIEW.x} ${VIEW.y} ${VIEW.w} ${VIEW.h}" width="${size}" height="${height}" stroke-linejoin="round" stroke-linecap="round">`,
    `<defs><clipPath id="${clipId}"><path d="${BODY_PATH}"/></clipPath></defs>`,
  ];

  if (shadow) {
    out.push(`<ellipse cx="96" cy="232" rx="66" ry="10" fill="${OUTLINE}" opacity="0.22"/>`);
  }

  if (sticker) {
    out.push(
      `<g data-part="sticker" fill="${BORDER}" stroke="${BORDER}">${parts.map(backing).join("")}</g>`,
    );
  }

  for (const part of parts) {
    const scale = part.scale ?? 1;
    const shapes = part.shapes.map((shape) => paint(shape, palette, clipId, scale)).join("");
    out.push(`<g data-part="${part.id}"${partTransform(part)}>${shapes}</g>`);
  }

  out.push("</svg>");
  return out.join("");
}
