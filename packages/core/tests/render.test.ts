import { expect, test } from "vite-plus/test";
import { BODIES, HATS, OUTFITS, renderDuckSvg } from "../src/index.ts";

test("renders every combination as one svg", () => {
  for (const body of BODIES) {
    for (const hat of HATS) {
      for (const outfit of OUTFITS) {
        const svg = renderDuckSvg({ body, hat, outfit });
        expect(svg.startsWith("<svg")).toBe(true);
        expect(svg.endsWith("</svg>")).toBe(true);
        expect(svg).not.toContain("undefined");
      }
    }
  }
});

test("is deterministic", () => {
  const def = { body: "mallard", hat: "beanie", outfit: "scarf" } as const;
  expect(renderDuckSvg(def)).toBe(renderDuckSvg(def));
});

test("sticker and shadow can be turned off", () => {
  const def = { body: "white", hat: "none", outfit: "none" } as const;
  const bare = renderDuckSvg(def, { sticker: false, shadow: false });
  expect(bare).not.toContain('data-part="sticker"');
  expect(bare).not.toContain("<ellipse");
  expect(renderDuckSvg(def)).toContain('data-part="sticker"');
});

test("custom colours reach the output", () => {
  const svg = renderDuckSvg({ body: "white", hat: "bucket", outfit: "none", hatColor: "#123456" });
  expect(svg).toContain("#123456");
});
