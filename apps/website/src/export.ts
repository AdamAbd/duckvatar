import { DUCK_STATES, renderDuckSvg, validateDuck } from "duckvatar";
import type { DuckDefinition, DuckState, RenderOptions } from "duckvatar";

export type DuckStyle = NonNullable<RenderOptions["style"]>;

function triggerDownload(url: string, filename: string): void {
  const link = document.createElement("a");
  link.href = url;
  link.download = filename;
  document.body.append(link);
  link.click();
  link.remove();
}

export function downloadSvg(
  def: DuckDefinition,
  options: { state: DuckState; style: DuckStyle; size?: number },
  filename = "duckvatar.svg",
): void {
  const svg = renderDuckSvg(def, {
    size: options.size ?? 512,
    state: options.state,
    style: options.style,
  });
  const blob = new Blob([svg], { type: "image/svg+xml;charset=utf-8" });
  const url = URL.createObjectURL(blob);
  triggerDownload(url, filename);
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

export async function downloadPng(
  def: DuckDefinition,
  options: { state: DuckState; style: DuckStyle; size?: number },
  filename = "duckvatar.png",
): Promise<void> {
  const width = options.size ?? 512;
  const svg = renderDuckSvg(def, {
    size: width,
    state: options.state,
    style: options.style,
  });
  const heightMatch = /height="(\d+)"/.exec(svg);
  const height = heightMatch ? Number(heightMatch[1]) : Math.round((width * 267) / 224);

  const blob = new Blob([svg], { type: "image/svg+xml;charset=utf-8" });
  const url = URL.createObjectURL(blob);

  try {
    const img = new Image();
    await new Promise<void>((resolve, reject) => {
      img.onload = () => resolve();
      img.onerror = () => reject(new Error("Failed to rasterize SVG"));
      img.src = url;
    });

    const canvas = document.createElement("canvas");
    canvas.width = width;
    canvas.height = height;
    const ctx = canvas.getContext("2d");
    if (!ctx) {
      throw new Error("Canvas 2D context unavailable");
    }
    ctx.drawImage(img, 0, 0, width, height);

    const pngBlob = await new Promise<Blob | null>((resolve) => {
      canvas.toBlob(resolve, "image/png");
    });
    if (!pngBlob) {
      throw new Error("Failed to encode PNG");
    }
    const pngUrl = URL.createObjectURL(pngBlob);
    triggerDownload(pngUrl, filename);
    setTimeout(() => URL.revokeObjectURL(pngUrl), 1000);
  } finally {
    URL.revokeObjectURL(url);
  }
}

export async function copyText(text: string): Promise<boolean> {
  try {
    await navigator.clipboard.writeText(text);
    return true;
  } catch {
    return false;
  }
}

export function encodeShareQuery(def: DuckDefinition, style: DuckStyle, state: DuckState): string {
  const params = new URLSearchParams();
  params.set("body", def.body);
  params.set("hat", def.hat);
  params.set("outfit", def.outfit);
  if (def.prop && def.prop !== "none") {
    params.set("prop", def.prop);
  }
  if (def.hatColor) {
    params.set("hatColor", def.hatColor);
  }
  if (def.outfitColor) {
    params.set("outfitColor", def.outfitColor);
  }
  if (def.propColor) {
    params.set("propColor", def.propColor);
  }
  if (style !== "sticker") {
    params.set("style", style);
  }
  if (state !== "idle") {
    params.set("state", state);
  }
  return params.toString();
}

export interface DecodedShare {
  def?: DuckDefinition;
  style?: DuckStyle;
  state?: DuckState;
}

export function decodeShareQuery(query: string): DecodedShare {
  const params = new URLSearchParams(query);
  const candidate: Record<string, string> = {};
  for (const key of ["body", "hat", "outfit", "prop", "hatColor", "outfitColor", "propColor"]) {
    const val = params.get(key);
    if (val) {
      candidate[key] = val;
    }
  }
  const validated = validateDuck(candidate);
  const rawStyle = params.get("style");
  const style: DuckStyle | undefined =
    rawStyle === "sticker" || rawStyle === "soft" ? rawStyle : undefined;
  const rawState = params.get("state");
  const state = DUCK_STATES.find((s) => s === rawState);
  return {
    def: validated.ok ? validated.value : undefined,
    style,
    state,
  };
}
