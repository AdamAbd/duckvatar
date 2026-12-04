import { BORDER, OUTLINE, buildArt, confettiParts, signals } from "./parts.ts";
import type { DuckStyle, Part } from "./parts.ts";
import { appearance, stateFrame, isTrack, pivots } from "./poses.ts";
import type { DuckDefinition, DuckState } from "./types.ts";

export interface RenderOptions {
  /** Rendered width in pixels. Height follows the duck box. Defaults to 220. */
  size?: number;
  /** Still pose of the agent. Defaults to "idle". */
  state?: DuckState;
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
const VIEW = { x: -8, y: -19, w: 224, h: 267 };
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
  if (ink === "brow") {
    return `<path d="${d}" fill="none" stroke="${value}" stroke-width="${soft ? 3.2 : 3.6}"${soft ? ' stroke-opacity="0.88"' : ""}/>`;
  }
  if (ink === "glow") {
    return `<path d="${d}" fill="none" stroke="${value}" stroke-width="${soft ? 3.8 : 3.4}" stroke-opacity="0.92"/>`;
  }
  if (ink === "z") {
    if (soft) {
      return `<path d="${d}" fill="none" stroke="${value}" stroke-width="5"/>`;
    }
    return `<path d="${d}" fill="none" stroke="${OUTLINE}" stroke-width="8.4"/><path d="${d}" fill="none" stroke="${value}" stroke-width="4"/>`;
  }
  if (ink === "confetti") {
    const stroke = soft ? "" : ` stroke="${OUTLINE}" stroke-width="2.8"`;
    return `<path d="${d}" fill="${value}"${stroke}/>`;
  }
  if (ink === "glass") {
    return `<path d="${d}" fill="#d6f4ff" fill-opacity="0.3" stroke="${value}" stroke-width="${soft ? 2.6 : 3.4}"/>`;
  }
  if (ink === "stroke") {
    return `<path d="${d}" fill="none" stroke="${value}" stroke-width="${soft ? 2.6 : 3.2}"/>`;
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

function edges(part: Part): string {
  return part.shapes
    .filter((shape) => shape.edge)
    .map((shape) =>
      shape.ink === "z" ? `<path d="${shape.d}" fill="none"/>` : `<path d="${shape.d}"/>`,
    )
    .join("");
}

/** Render a duck as a standalone SVG string. */
export function renderDuckSvg(def: DuckDefinition, options: RenderOptions = {}): string {
  return renderArt(def, options, false);
}

/** For the DOM entry point, keep hidden pose parts available for transitions. */
export function renderArt(def: DuckDefinition, options: RenderOptions, live: boolean): string {
  const {
    size = 220,
    state = "idle",
    style = "sticker",
    sticker = style === "sticker",
    shadow = true,
  } = options;
  const soft = style === "soft";
  const height = Math.round((size * VIEW.h) / VIEW.w);
  const label = (options.idPrefix ?? "duck").replaceAll(/[^a-z\d_-]/gi, "-");
  let namespace = "";
  function ensureNamespace(): string {
    if (!namespace) {
      namespace = `dv-${label}-${++nextSvgId}`;
    }
    return namespace;
  }
  const gradients = new Map<Gradient, string>();
  const clips: Array<[id: string, d: string]> = [];

  function registerGradient(value: Gradient): string {
    let id = gradients.get(value);
    if (!id) {
      id = `${ensureNamespace()}-${gradients.size + 1}`;
      gradients.set(value, id);
    }
    return `url(#${id})`;
  }

  function registerClip(d: string): string {
    const id = `${ensureNamespace()}-c${clips.length + 1}`;
    clips.push([id, d]);
    return `url(#${id})`;
  }

  function group(id: string, content: string, edge = false): string {
    const part = edge ? `data-edge="${id}"` : `data-part="${id}"`;
    if (!isTrack(id)) {
      return `<g ${part}>${content}</g>`;
    }

    const [x, y] = pivots[id];
    const { transform, opacity } = appearance(stateFrame(state, id));
    const motion = live ? ` data-motion="${id}"` : "";
    const pose =
      transform !== "none" || opacity !== 1 ? `;transform:${transform};opacity:${opacity}` : "";
    return `<g ${part}${motion} style="transform-origin:${x}px ${y}px${pose}">${content}</g>`;
  }

  function visible({ id, shapes, children }: Part): boolean {
    return (
      (shapes.length > 0 || (children?.length ?? 0) > 0) &&
      (live || !isTrack(id) || stateFrame(state, id).opacity !== 0)
    );
  }

  function renderPart(part: Part): string {
    const content = [
      ...part.shapes.map((shape) => paint(shape, soft, registerGradient)),
      ...(part.children?.filter(visible).map(renderPart) ?? []),
    ].join("");
    const grouped = group(part.id, content);
    return part.clip ? `<g clip-path="${registerClip(part.clip)}">${grouped}</g>` : grouped;
  }

  function renderMark(part: Part): string {
    const ownBacking = sticker ? edges(part) : "";
    const content = [
      ownBacking ? `<g ${backingAttributes}>${ownBacking}</g>` : "",
      ...part.shapes.map((shape) => paint(shape, soft, registerGradient)),
      ...(part.children?.filter(visible).map(renderMark) ?? []),
    ].join("");
    return group(part.id, content);
  }

  const width = (soft ? 0 : LINE) + STICKER * 2;
  const backingAttributes = `fill="${BORDER}" stroke="${BORDER}" stroke-width="${width}"`;

  const floorColor =
    soft && shadow
      ? registerGradient({ stops: ["#68454b", "#68454b"], radial: [50, 50, 50], fade: true })
      : OUTLINE;
  const floor = shadow
    ? group(
        "shadow",
        `<ellipse cx="99" cy="231" rx="${soft ? 78 : 69}" ry="${soft ? 13 : 8}" fill="${floorColor}" opacity="${soft ? 0.34 : 0.18}"/>`,
      )
    : "";
  const parts = buildArt(def, style).filter(visible);
  const backing = sticker
    ? `<g data-part="sticker" ${backingAttributes}>${parts
        .map((part) => {
          const paths = edges(part);
          return paths ? group(part.id, paths, true) : "";
        })
        .join("")}</g>`
    : "";
  const burst = confettiParts.filter(visible).map(renderPart).join("");
  const groups = parts.map(renderPart).join("");
  const marks = signals.filter(visible).map(renderMark).join("");
  const defs = [
    ...Array.from(gradients, ([value, id]) => gradient(id, value)),
    ...clips.map(([id, d]) => `<clipPath id="${id}"><path d="${d}"/></clipPath>`),
  ].join("");

  return [
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${VIEW.x} ${VIEW.y} ${VIEW.w} ${VIEW.h}" width="${size}" height="${height}" stroke-linejoin="round" stroke-linecap="round" data-state="${state}" role="img" aria-label="${state} duck">`,
    defs ? `<defs>${defs}</defs>` : "",
    floor,
    burst,
    group("duck", backing + groups),
    marks,
    "</svg>",
  ].join("");
}
