import { expect, test } from "vite-plus/test";
import { BODIES, DUCK_STATES, HATS, OUTFITS, PROPS, renderDuckSvg } from "../src/index.ts";

const plain = { body: "white", hat: "none", outfit: "none" } as const;

test.each(["sticker", "soft"] as const)(
  "renders every body, hat, outfit, and prop in %s as valid svg",
  (style) => {
    for (const body of BODIES) {
      const svg = renderDuckSvg({ body, hat: "none", outfit: "none", prop: "none" }, { style });
      expect(svg.startsWith("<svg")).toBe(true);
      expect(svg.endsWith("</svg>")).toBe(true);
      expect(svg).not.toContain("undefined");
      for (const part of ["tail", "feet", "body", "wing", "face", "beak"]) {
        expect(svg).toContain(`data-part="${part}"`);
      }
      expect(svg).not.toContain('data-part="hat"');
      expect(svg).not.toContain('data-part="outfit"');
      expect(svg).not.toContain('data-part="prop"');
      expect(svg).not.toContain('data-part="prop-hand"');
    }

    for (const hat of HATS) {
      const svg = renderDuckSvg({ body: "white", hat, outfit: "none" }, { style });
      expect(svg).not.toContain("undefined");
      expect(svg.includes('data-part="hat"')).toBe(hat !== "none");
    }

    for (const outfit of OUTFITS) {
      const svg = renderDuckSvg({ body: "brown", hat: "none", outfit }, { style });
      expect(svg).not.toContain("undefined");
      expect(svg.includes('data-part="outfit"')).toBe(outfit !== "none");
    }

    for (const prop of PROPS) {
      const svg = renderDuckSvg(
        { body: "mallard", hat: "deerstalker", outfit: "trench", prop },
        { style },
      );
      expect(svg).not.toContain("undefined");
      const hasProp = svg.includes('data-part="prop"') || svg.includes('data-part="prop-hand"');
      expect(hasProp).toBe(prop !== "none");
    }
  },
);

test("handheld props hide during working state while worn and ground props stay visible", () => {
  for (const prop of ["magnifier", "coffee", "bread"] as const) {
    const idle = renderDuckSvg({ ...plain, prop }, { state: "idle" });
    const working = renderDuckSvg({ ...plain, prop }, { state: "working" });
    expect(idle).toContain('data-part="prop-hand"');
    expect(working).not.toContain('data-part="prop-hand"');
    expect(working).toContain('data-part="laptop"');
  }
  for (const prop of ["glasses", "sunglasses", "monocle", "headphones", "rubberduck"] as const) {
    const working = renderDuckSvg({ ...plain, prop }, { state: "working" });
    expect(working).toContain('data-part="prop"');
  }
});

test("defaults to a deterministic paper sticker", () => {
  const def = { body: "mallard", hat: "beanie", outfit: "scarf" } as const;
  const svg = renderDuckSvg(def);
  expect(svg).toBe(renderDuckSvg(def, { style: "sticker" }));
  expect(svg).toContain('data-part="sticker"');
  expect(svg).not.toContain("Gradient");
});

test("soft renders are self-contained and repeated ducks use distinct gradient IDs", () => {
  const options = { style: "soft", idPrefix: "repeated duck" } as const;
  const first = renderDuckSvg(plain, options);
  const second = renderDuckSvg(plain, options);
  expect(first).toContain("<radialGradient");
  expect(first).toContain("<linearGradient");
  expect(first).not.toContain('data-part="sticker"');
  const allIds = new Set<string>();
  for (const svg of [first, second]) {
    const ownIds = Array.from(svg.matchAll(/\bid="([^"]+)"/g), ([, id]) => id);
    for (const id of ownIds) {
      expect(id).toMatch(/^dv-repeated-duck-/);
      expect(allIds.has(id)).toBe(false);
      allIds.add(id);
    }
    for (const [, id] of svg.matchAll(/url\(#([^)]+)\)/g)) {
      expect(ownIds).toContain(id);
    }
  }
});

test.each(["sticker", "soft"] as const)("border and shadow can be toggled in %s", (style) => {
  const bare = renderDuckSvg(plain, { style, sticker: false, shadow: false });
  expect(bare).not.toContain('data-part="sticker"');
  expect(bare).not.toContain('data-part="shadow"');
  const framed = renderDuckSvg(plain, { style, sticker: true, shadow: true });
  expect(framed).toContain('data-part="sticker"');
  expect(framed).toContain('data-part="shadow"');
});

test.each(["sticker", "soft"] as const)("custom colours reach %s output", (style) => {
  const svg = renderDuckSvg(
    {
      body: "white",
      hat: "bucket",
      outfit: "scarf",
      prop: "magnifier",
      hatColor: "#123456",
      outfitColor: "#654321",
      propColor: "#abcdef",
    },
    { style },
  );
  expect(svg).toContain("#123456");
  expect(svg).toContain("#654321");
  expect(svg).toContain("#abcdef");
});

test.each(["sticker", "soft"] as const)(
  "renders all six %s state poses with no animation",
  (style) => {
    const cues = {
      idle: "eye-near",
      thinking: "question",
      working: "laptop",
      waiting: "drowsy",
      blocked: "alert",
      done: "happy-eyes",
    };
    for (const state of DUCK_STATES) {
      for (const body of BODIES) {
        const svg = renderDuckSvg(
          { body, hat: "deerstalker", outfit: "trench", prop: "glasses" },
          { state, style },
        );
        expect(svg).toContain(`data-state="${state}"`);
        expect(svg).toContain(`data-part="${cues[state]}"`);
        for (const other of DUCK_STATES) {
          if (other !== state && other !== "idle") {
            expect(svg).not.toContain(`data-part="${cues[other]}"`);
          }
        }
        expect(svg).not.toMatch(/undefined|data-motion|<animate|<script|@keyframes/);
      }
    }
  },
);

test("renders expressive eye parts and staggered sleep Z tracks for each state", () => {
  const idle = renderDuckSvg(plain, { state: "idle" });
  expect(idle).toContain('data-part="gaze-near"');
  expect(idle).toContain('data-part="gaze-far"');

  const thinking = renderDuckSvg(plain, { state: "thinking" });
  expect(thinking).toContain('data-part="brows-thinking"');

  const working = renderDuckSvg(plain, { state: "working" });
  expect(working).toContain('data-part="brows-working"');
  expect(working).toContain('data-part="laptop"');

  const waiting = renderDuckSvg(plain, { state: "waiting" });
  expect(waiting).toContain('data-part="eye-near"');
  expect(waiting).toContain('data-part="sleepy-eyes"');
  expect(waiting).toContain('data-part="drowsy-1"');
  expect(waiting).toContain('data-part="drowsy-2"');
  expect(waiting).toContain('data-part="drowsy-3"');

  const blocked = renderDuckSvg(plain, { state: "blocked" });
  expect(blocked).toContain('data-part="eye-near"');
  expect(blocked).toContain('data-part="brows-blocked"');
  expect(blocked).toContain('data-part="sweat"');
});
