import "./style.css";
import { BODIES, DUCK_STATES, HATS, OUTFITS, renderDuckSvg } from "duckvatar";
import type { DuckDefinition, DuckState, RenderOptions } from "duckvatar";
import { mountDuck } from "duckvatar/dom";

const STYLES = ["sticker", "soft"] as const;
let style: NonNullable<RenderOptions["style"]> = "sticker";

let state: DuckState = "idle";

let def: DuckDefinition = {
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
  <h2>Agent states at 64 px</h2>
  <div class="stage state-row" id="states"></div>
  <h2>All combinations</h2>
  <div class="stage grid" id="grid"></div>
</main>`;

const stage = app.querySelector<HTMLDivElement>("#stage")!;
const controls = app.querySelector<HTMLFormElement>("#controls")!;
const grid = app.querySelector<HTMLDivElement>("#grid")!;

const states = app.querySelector<HTMLDivElement>("#states")!;
const liveDuck = mountDuck(stage, { definition: def, size: 320, style, state });
const samples = DUCK_STATES.map((sampleState) => {
  const figure = document.createElement("figure");
  const avatar = document.createElement("div");
  const caption = document.createElement("figcaption");
  caption.textContent = sampleState;
  avatar.setAttribute("aria-hidden", "true");
  figure.append(avatar, caption);
  states.append(figure);
  return mountDuck(avatar, { definition: def, size: 64, style, state: sampleState });
});

function select(key: string, options: ReadonlyArray<string>, selected: string): string {
  const items = options
    .map((o) => `<option value="${o}"${selected === o ? " selected" : ""}>${o}</option>`)
    .join("");
  return `<label>${key}<select name="${key}">${items}</select></label>`;
}

function color(key: "hatColor" | "outfitColor"): string {
  return `<label>${key}<input type="color" name="${key}" value="${def[key]}"></label>`;
}

controls.innerHTML = [
  select("state", DUCK_STATES, state),
  select("style", STYLES, style),
  select("body", BODIES, def.body),
  select("hat", HATS, def.hat),
  select("outfit", OUTFITS, def.outfit),
  color("hatColor"),
  color("outfitColor"),
].join("");

function drawCombinations(): void {
  const cells: Array<string> = [];
  for (const body of BODIES) {
    for (const hat of HATS) {
      for (const outfit of OUTFITS) {
        cells.push(renderDuckSvg({ ...def, body, hat, outfit }, { size: 140, style }));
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
  const nextState = pick(DUCK_STATES, data.get("state"), state);
  const nextStyle = pick(STYLES, data.get("style"), style);
  const definition = {
    body: pick(BODIES, data.get("body"), def.body),
    hat: pick(HATS, data.get("hat"), def.hat),
    outfit: pick(OUTFITS, data.get("outfit"), def.outfit),
    hatColor: text(data.get("hatColor"), def.hatColor),
    outfitColor: text(data.get("outfitColor"), def.outfitColor),
  };
  const costumeChanged =
    definition.body !== def.body ||
    definition.hat !== def.hat ||
    definition.outfit !== def.outfit ||
    definition.hatColor !== def.hatColor ||
    definition.outfitColor !== def.outfitColor;
  const styleChanged = nextStyle !== style;
  state = nextState;
  style = nextStyle;
  def = definition;

  const appearance = costumeChanged ? { style, definition } : { style };
  liveDuck.update({ ...appearance, state });
  if (costumeChanged || styleChanged) {
    for (const sample of samples) {
      sample.update(appearance);
    }
    drawCombinations();
  }
});

drawCombinations();
