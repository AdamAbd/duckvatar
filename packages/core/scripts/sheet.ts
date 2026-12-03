// Renders a sample sheet of ducks to an HTML file, for judging the art by eye.
// Usage: vpx packages/core/scripts/sheet.ts <out.html>
import { writeFileSync } from "node:fs";
import { renderDuckSvg } from "../src/index.ts";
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

const cells = ducks
  .map(
    ([label, def]) =>
      `<figure>${renderDuckSvg(def, { size: 190 })}<figcaption>${label}</figcaption></figure>`,
  )
  .join("");

const html = `<!doctype html><html><body><style>
.stage{background:#f3cfd6;background-image:linear-gradient(#e9bfc9 2px,transparent 2px),linear-gradient(90deg,#e9bfc9 2px,transparent 2px);background-size:64px 64px;border-radius:12px;padding:16px;display:grid;grid-template-columns:repeat(3,1fr);gap:8px}
.stage figure{margin:0;display:flex;flex-direction:column;align-items:center}
.stage svg{max-width:100%;height:auto}
.stage figcaption{font:600 13px system-ui;color:#3b2640;margin-top:2px}
</style><div class="stage">${cells}</div></body></html>`;

const out = process.argv[2];
if (!out) {
  throw new Error("Pass the output path: vpx packages/core/scripts/sheet.ts <out.html>");
}
writeFileSync(out, html);
