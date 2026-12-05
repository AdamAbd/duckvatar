import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { expect, test } from "vite-plus/test";
import { renderDuckSvg, validateDuck } from "../src/index.ts";

test("accepts valid definitions and defaults omitted prop to none", () => {
  const result = validateDuck({
    body: "white",
    hat: "deerstalker",
    outfit: "trench",
    hatColor: "#8a684f",
  });
  expect(result.ok).toBe(true);
  if (result.ok) {
    expect(result.value).toEqual({
      body: "white",
      hat: "deerstalker",
      outfit: "trench",
      prop: "none",
      hatColor: "#8a684f",
    });
  }
});

test("rejects non-objects, unknown parts, and invalid colours", () => {
  expect(validateDuck(null).ok).toBe(false);
  expect(validateDuck([]).ok).toBe(false);
  expect(validateDuck("duck").ok).toBe(false);

  const bad = validateDuck({
    body: "flamingo",
    hat: "sombrero",
    outfit: "tuxedo",
    prop: "laser",
    hatColor: "red",
    outfitColor: "#12345",
    propColor: 42,
  });
  expect(bad.ok).toBe(false);
  if (!bad.ok) {
    expect(bad.errors).toHaveLength(7);
  }
});

test("every entry in gallery/ducks.json validates and renders cleanly", () => {
  const galleryPath = fileURLToPath(new URL("../../../gallery/ducks.json", import.meta.url));
  const parsed: unknown = JSON.parse(readFileSync(galleryPath, "utf8"));
  expect(Array.isArray(parsed)).toBe(true);
  if (!Array.isArray(parsed)) {
    return;
  }
  expect(parsed.length).toBeGreaterThanOrEqual(8);
  for (const entry of parsed) {
    const def: unknown =
      typeof entry === "object" && entry !== null
        ? new Map<string, unknown>(Object.entries(entry)).get("definition")
        : undefined;
    const result = validateDuck(def);
    expect(result.ok).toBe(true);
    if (result.ok) {
      const svg = renderDuckSvg(result.value);
      expect(svg.startsWith("<svg")).toBe(true);
      expect(svg).not.toContain("undefined");
    }
  }
});
