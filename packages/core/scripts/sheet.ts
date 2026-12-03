// Renders a sample sheet of ducks to an HTML file, for judging the art by eye.
// Usage: vpx packages/core/scripts/sheet.ts <out.html> [--states]
import { writeFileSync } from "node:fs";
import { DUCK_STATES, renderDuckSvg } from "../src/index.ts";
import type { DuckDefinition } from "../src/index.ts";

const ducks: Array<[string, DuckDefinition]> = [
  ["Plain", { body: "white", hat: "none", outfit: "none" }],
  ["Beanie + scarf", { body: "white", hat: "beanie", outfit: "scarf" }],
  ["Mallard + bucket hat", { body: "mallard", hat: "bucket", outfit: "none", hatColor: "#e9b44c" }],
  ["Yellow + sweater", { body: "yellow", hat: "none", outfit: "sweater", outfitColor: "#5aa9a3" }],
  [
    "Mallard + sweater + beanie",
    {
      body: "mallard",
      hat: "beanie",
      outfit: "sweater",
      outfitColor: "#c9603f",
      hatColor: "#4f7fbf",
    },
  ],
  [
    "Yellow + scarf + bucket",
    { body: "yellow", hat: "bucket", outfit: "scarf", hatColor: "#7d6bb3", outfitColor: "#d9534f" },
  ],
];

const styles = [
  { style: "sticker", title: "Paper sticker" },
  { style: "soft", title: "Soft 3D" },
] as const;

const showStates = process.argv.includes("--states");
const example: DuckDefinition = {
  body: "white",
  hat: "beanie",
  outfit: "scarf",
};

const sections = styles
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
          .map(
            ([label, def]) =>
              `<figure>${renderDuckSvg(def, { size: 172, style })}<figcaption>${label}</figcaption></figure>`,
          )
          .join("");
    return `<section class="${style}"><h2>${title}</h2><div class="ducks">${cells}</div></section>`;
  })
  .join("");

const html = `<!doctype html>
<html lang="en"><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">
<title>Duckvatar style sheet</title>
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
.states .deck {grid-template-columns:minmax(0,1fr)}
.states .ducks {grid-template-columns:repeat(6,minmax(0,1fr))}
.states figure {grid-template-rows:auto 25px auto}
.states figcaption {text-transform:capitalize}
.ducks {display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:18px 8px}
figure {display:grid;grid-template-rows:auto 37px;justify-items:center;align-items:start;margin:0;text-align:center}
figure svg {display:block;max-width:100%;height:auto}
figcaption {max-width:145px;line-height:1.25;font-size:12px;font-weight:600}
@media(max-width:830px) {
  main {padding:24px 16px}
  .deck {grid-template-columns:minmax(0,1fr)}
  .states .ducks {grid-template-columns:repeat(3,minmax(0,1fr))}
}
</style>
<main${showStates ? ' class="states"' : ""}><h1>${showStates ? "Duckvatar agent states" : "Duckvatar"}</h1><div class="deck">${sections}</div></main></html>`;

const out = process.argv[2];
if (!out) {
  throw new Error("Pass the output path: vpx packages/core/scripts/sheet.ts <out.html>");
}
writeFileSync(out, html);
