import { expect, test } from "vite-plus/test";
import {
  BODIES,
  COLOR_PALETTES,
  HAT_COLORS,
  HATS,
  OUTFIT_COLORS,
  OUTFITS,
  PALETTE,
  PROP_COLORS,
  PROPS,
  duckFromSeed,
  renderDuckSvg,
} from "../src/index.ts";

test("duckFromSeed is deterministic for string and numeric seeds", () => {
  expect(duckFromSeed("eugene-mcquacklin")).toEqual(duckFromSeed("eugene-mcquacklin"));
  expect(duckFromSeed(42)).toEqual(duckFromSeed(42));
  expect(duckFromSeed(42)).toEqual(duckFromSeed("42"));
  expect(duckFromSeed("alpha")).not.toEqual(duckFromSeed("beta"));
});

test("duckFromSeed covers all bodies, hats, outfits, and props with valid colours", () => {
  const bodies = new Set<string>();
  const hats = new Set<string>();
  const outfits = new Set<string>();
  const props = new Set<string>();

  for (let i = 0; i < 400; i += 1) {
    const def = duckFromSeed(`agent-${i}`);
    expect(BODIES).toContain(def.body);
    expect(HATS).toContain(def.hat);
    expect(OUTFITS).toContain(def.outfit);
    expect(PROPS).toContain(def.prop);
    expect(def.hatColor).toMatch(/^#[\da-f]{6}$/i);
    expect(def.outfitColor).toMatch(/^#[\da-f]{6}$/i);
    expect(def.propColor).toMatch(/^#[\da-f]{6}$/i);
    expect(def.hatColor).not.toBe(def.outfitColor);
    bodies.add(def.body);
    hats.add(def.hat);
    outfits.add(def.outfit);
    props.add(def.prop!);
  }

  expect(bodies.size).toBe(BODIES.length);
  expect(hats.size).toBe(HATS.length);
  expect(outfits.size).toBe(OUTFITS.length);
  expect(props.size).toBe(PROPS.length);
});

test("duckFromSeed respects overrides and renders cleanly", () => {
  const def = duckFromSeed("case-007", {
    body: "brown",
    hat: "deerstalker",
    outfit: "trench",
    prop: "magnifier",
    hatColor: PALETTE.trench,
  });
  expect(def.body).toBe("brown");
  expect(def.hat).toBe("deerstalker");
  expect(def.outfit).toBe("trench");
  expect(def.prop).toBe("magnifier");
  expect(def.hatColor).toBe(PALETTE.trench);
  const svg = renderDuckSvg(def, { style: "soft" });
  expect(svg.startsWith("<svg")).toBe(true);
  expect(svg).not.toContain("undefined");
});

test("curated palettes contain valid hex colours", () => {
  for (const hex of [...Object.values(PALETTE), ...HAT_COLORS, ...OUTFIT_COLORS, ...PROP_COLORS]) {
    expect(hex).toMatch(/^#[\da-f]{6}$/i);
  }
  expect(COLOR_PALETTES.length).toBeGreaterThanOrEqual(6);
  for (const scheme of COLOR_PALETTES) {
    expect(scheme.hatColor).toMatch(/^#[\da-f]{6}$/i);
    expect(scheme.outfitColor).toMatch(/^#[\da-f]{6}$/i);
    expect(scheme.propColor).toMatch(/^#[\da-f]{6}$/i);
  }
});
