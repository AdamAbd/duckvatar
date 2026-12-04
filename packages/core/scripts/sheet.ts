// Renders sample sheets of ducks to an HTML file, for judging the art by eye.
// Usage: vpx packages/core/scripts/sheet.ts <out.html> [--states | --variations]
import { writeFileSync } from "node:fs";
import {
  BODIES,
  DUCK_STATES,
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
import type { DuckDefinition } from "../src/index.ts";

const ducks: Array<[string, DuckDefinition]> = [
  ["Plain", { body: "white", hat: "none", outfit: "none" }],
  [
    "Duck Detective",
    {
      body: "white",
      hat: "deerstalker",
      outfit: "trench",
      prop: "magnifier",
      hatColor: PALETTE.trench,
      outfitColor: PALETTE.camel,
      propColor: PALETTE.ochre,
    },
  ],
  [
    "Mallard + bucket + coffee",
    {
      body: "mallard",
      hat: "bucket",
      outfit: "vest",
      prop: "coffee",
      hatColor: PALETTE.mustard,
      outfitColor: PALETTE.trench,
      propColor: PALETTE.crimson,
    },
  ],
  [
    "Yellow + hoodie + headphones",
    {
      body: "yellow",
      hat: "none",
      outfit: "hoodie",
      prop: "headphones",
      outfitColor: PALETTE.teal,
      propColor: PALETTE.crimson,
    },
  ],
  [
    "Brown + fedora + scarf + monocle",
    {
      body: "brown",
      hat: "fedora",
      outfit: "scarf",
      prop: "monocle",
      hatColor: PALETTE.charcoal,
      outfitColor: PALETTE.crimson,
    },
  ],
  [
    "White + chef + bowtie + bread",
    {
      body: "white",
      hat: "chef",
      outfit: "bowtie",
      prop: "bread",
      hatColor: PALETTE.crimson,
      outfitColor: PALETTE.cobalt,
    },
  ],
];

const styles = [
  { style: "sticker", title: "Paper sticker" },
  { style: "soft", title: "Soft 3D" },
] as const;

const showStates = process.argv.includes("--states");
const showVariations = process.argv.includes("--variations");
const example: DuckDefinition = {
  body: "white",
  hat: "beanie",
  outfit: "scarf",
};

function figure(svg: string, label: string): string {
  return `<figure>${svg}<figcaption>${label}</figcaption></figure>`;
}

let sections: string;
let heading = "Duckvatar";
let mainClass = "";

if (showVariations) {
  heading = "Duckvatar variations";
  mainClass = "variations";
  const bodyCards = BODIES.map((body) =>
    figure(renderDuckSvg({ body, hat: "none", outfit: "none" }, { size: 128 }), body),
  ).join("");
  const bodySoftCards = BODIES.map((body) =>
    figure(
      renderDuckSvg({ body, hat: "none", outfit: "none" }, { size: 128, style: "soft" }),
      `${body} (soft)`,
    ),
  ).join("");
  const hatCards = HATS.filter((h) => h !== "none")
    .map((hat, i) =>
      figure(
        renderDuckSvg(
          {
            body: "white",
            hat,
            outfit: "none",
            hatColor: hat === "crown" ? PALETTE.mustard : HAT_COLORS[i % HAT_COLORS.length],
          },
          { size: 128 },
        ),
        hat,
      ),
    )
    .join("");
  const outfitCards = OUTFITS.filter((o) => o !== "none")
    .map((outfit, i) =>
      figure(
        renderDuckSvg(
          {
            body: "white",
            hat: "none",
            outfit,
            outfitColor: OUTFIT_COLORS[i % OUTFIT_COLORS.length],
          },
          { size: 128 },
        ),
        outfit,
      ),
    )
    .join("");
  const propCards = PROPS.filter((p) => p !== "none")
    .map((prop, i) =>
      figure(
        renderDuckSvg(
          {
            body: "white",
            hat: "none",
            outfit: "none",
            prop,
            propColor: PROP_COLORS[i % PROP_COLORS.length],
          },
          { size: 128 },
        ),
        prop,
      ),
    )
    .join("");
  const seedCards = ["eugene", "watson", "claude", "codex", "gemini", "quack", "salami", "pond"]
    .map((seed, i) =>
      figure(
        renderDuckSvg(duckFromSeed(seed), {
          size: 128,
          style: i % 2 === 0 ? "sticker" : "soft",
        }),
        `seed: ${seed}`,
      ),
    )
    .join("");

  sections = [
    `<section class="sticker"><h2>4 Bodies (Sticker &amp; Soft 3D)</h2><div class="row8">${bodyCards}${bodySoftCards}</div></section>`,
    `<section class="soft"><h2>8 Hats</h2><div class="row8">${hatCards}</div></section>`,
    `<section class="sticker"><h2>8 Outfits</h2><div class="row8">${outfitCards}</div></section>`,
    `<section class="soft"><h2>8 Props</h2><div class="row8">${propCards}</div></section>`,
    `<section class="sticker"><h2>duckFromSeed samples</h2><div class="row8">${seedCards}</div></section>`,
  ].join("");
} else {
  if (showStates) {
    heading = "Duckvatar agent states";
    mainClass = "states";
  }
  sections = styles
    .map(({ style, title }) => {
      const cells = showStates
        ? DUCK_STATES.map(
            (state) => `<figure>
          ${renderDuckSvg(example, { size: 148, style, state })}
          <figcaption>${state}</figcaption>
          ${renderDuckSvg(example, { size: 64, style, state })}
        </figure>`,
          ).join("")
        : ducks
            .map(([label, def]) => figure(renderDuckSvg(def, { size: 172, style }), label))
            .join("");
      return `<section class="${style}"><h2>${title}</h2><div class="ducks">${cells}</div></section>`;
    })
    .join("");
}

const html = `<!doctype html>
<html lang="en"><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">
<title>${heading}</title>
<style>
* {box-sizing:border-box}
body {margin:0;background:#fbf6ee;color:#41323b;font-family:system-ui,sans-serif}
main {max-width:1200px;margin:auto;padding:34px 32px 38px}
h1 {margin:0 0 22px;font-family:Georgia,serif;font-size:46px;font-weight:normal;letter-spacing:-1.6px}
h2 {margin:0 0 14px;font-size:19px;letter-spacing:-.25px}
.deck {display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:20px}
section {border-radius:24px;padding:22px 18px 18px}
.sticker {background:#ecd1d5}
.soft {background:#d8e7dc}
.states .deck, .variations .deck {grid-template-columns:minmax(0,1fr)}
.states .ducks {grid-template-columns:repeat(6,minmax(0,1fr))}
.states figure {grid-template-rows:auto 25px auto}
.states figcaption, .variations figcaption {text-transform:capitalize}
.ducks {display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:18px 8px}
.row8 {display:grid;grid-template-columns:repeat(8,minmax(0,1fr));gap:12px 6px}
figure {display:grid;grid-template-rows:auto 37px;justify-items:center;align-items:start;margin:0;text-align:center}
figure svg {display:block;max-width:100%;height:auto}
figcaption {max-width:145px;line-height:1.25;font-size:12px;font-weight:600}
@media(max-width:830px) {
  main {padding:24px 16px}
  .deck {grid-template-columns:minmax(0,1fr)}
  .states .ducks {grid-template-columns:repeat(3,minmax(0,1fr))}
  .row8 {grid-template-columns:repeat(4,minmax(0,1fr))}
}
</style>
<main${mainClass ? ` class="${mainClass}"` : ""}><h1>${heading}</h1><div class="deck">${sections}</div></main></html>`;

const out = process.argv[2];
if (!out) {
  throw new Error("Pass the output path: vpx packages/core/scripts/sheet.ts <out.html>");
}
writeFileSync(out, html);
