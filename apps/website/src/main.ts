import "./style.css";
import { BODIES, HATS, OUTFITS, renderDuckSvg } from "duckvatar";
import type { DuckDefinition } from "duckvatar";

const def: DuckDefinition = {
  body: "white",
  hat: "beanie",
  outfit: "scarf",
  hatColor: "#d9534f",
  outfitColor: "#4f7fbf",
};

const app = document.querySelector<HTMLDivElement>("#app")!;
app.innerHTML = `
<main>
  <h1>duckvatar playground</h1>
  <div class="layout">
    <div class="stage" id="stage"></div>
    <form id="controls"></form>
  </div>
  <h2>All combinations</h2>
  <div class="stage grid" id="grid"></div>
</main>`;

const stage = app.querySelector<HTMLDivElement>("#stage")!;
const controls = app.querySelector<HTMLFormElement>("#controls")!;
const grid = app.querySelector<HTMLDivElement>("#grid")!;

function select(key: "body" | "hat" | "outfit", options: ReadonlyArray<string>): string {
  const items = options
    .map((o) => `<option value="${o}"${def[key] === o ? " selected" : ""}>${o}</option>`)
    .join("");
  return `<label>${key}<select name="${key}">${items}</select></label>`;
}

function color(key: "hatColor" | "outfitColor"): string {
  return `<label>${key}<input type="color" name="${key}" value="${def[key]}"></label>`;
}

controls.innerHTML = [
  select("body", BODIES),
  select("hat", HATS),
  select("outfit", OUTFITS),
  color("hatColor"),
  color("outfitColor"),
].join("");

function draw(): void {
  stage.innerHTML = renderDuckSvg(def, { size: 320 });
  const cells: Array<string> = [];
  for (const body of BODIES) {
    for (const hat of HATS) {
      for (const outfit of OUTFITS) {
        cells.push(renderDuckSvg({ ...def, body, hat, outfit }, { size: 140 }));
      }
    }
  }
  grid.innerHTML = cells.join("");
}

function pick<T extends string>(options: ReadonlyArray<T>, value: unknown, fallback: T): T {
  return options.find((option) => option === value) ?? fallback;
}

function text(value: unknown, fallback: string | undefined): string | undefined {
  return typeof value === "string" ? value : fallback;
}

controls.addEventListener("input", () => {
  const data = new FormData(controls);
  def.body = pick(BODIES, data.get("body"), def.body);
  def.hat = pick(HATS, data.get("hat"), def.hat);
  def.outfit = pick(OUTFITS, data.get("outfit"), def.outfit);
  def.hatColor = text(data.get("hatColor"), def.hatColor);
  def.outfitColor = text(data.get("outfitColor"), def.outfitColor);
  draw();
});

draw();
