import "./style.css";
import {
  BODIES,
  COLOR_PALETTES,
  DUCK_STATES,
  HATS,
  OUTFITS,
  PROPS,
  duckFromSeed,
  renderDuckSvg,
} from "duckvatar";
import type { DuckDefinition, DuckState, RenderOptions } from "duckvatar";
import { mountDuck } from "duckvatar/dom";

const STYLES = ["sticker", "soft"] as const;
let style: NonNullable<RenderOptions["style"]> = "sticker";
let state: DuckState = "idle";
let def: DuckDefinition = {
  body: "white",
  hat: "deerstalker",
  outfit: "trench",
  prop: "magnifier",
  hatColor: "#8a684f",
  outfitColor: "#b89068",
  propColor: "#e0a943",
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
  <h2>Seeded ducks</h2>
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

function color(key: "hatColor" | "outfitColor" | "propColor"): string {
  return `<label>${key}<input type="color" name="${key}" value="${def[key] ?? "#e0a943"}"></label>`;
}

function renderControls(): void {
  const paletteButtons = COLOR_PALETTES.map(
    (scheme) =>
      `<button type="button" data-scheme="${scheme.id}" title="${scheme.id}">` +
      `<span style="background:${scheme.hatColor}"></span>` +
      `<span style="background:${scheme.outfitColor}"></span>` +
      `<span style="background:${scheme.propColor}"></span>` +
      `</button>`,
  ).join("");

  controls.innerHTML = [
    `<label>seed<div class="seed-row"><input type="text" name="seed" placeholder="e.g. eugene"><button type="button" id="roll">Random</button></div></label>`,
    select("state", DUCK_STATES, state),
    select("style", STYLES, style),
    select("body", BODIES, def.body),
    select("hat", HATS, def.hat),
    select("outfit", OUTFITS, def.outfit),
    select("prop", PROPS, def.prop ?? "none"),
    `<div class="schemes">${paletteButtons}</div>`,
    color("hatColor"),
    color("outfitColor"),
    color("propColor"),
  ].join("");
}

function setField(name: string, value: string): void {
  const el = controls.querySelector<HTMLInputElement | HTMLSelectElement>(`[name="${name}"]`);
  if (el) {
    el.value = value;
  }
}

function syncForm(): void {
  setField("body", def.body);
  setField("hat", def.hat);
  setField("outfit", def.outfit);
  setField("prop", def.prop ?? "none");
  setField("hatColor", def.hatColor ?? "#d9534f");
  setField("outfitColor", def.outfitColor ?? "#4f7fbf");
  setField("propColor", def.propColor ?? "#e0a943");
}

const SAMPLE_SEEDS = [
  "eugene",
  "watson",
  "quackers",
  "detective-01",
  "agent-alpha",
  "claude",
  "codex",
  "gemini",
  "salami",
  "bread",
  "pond",
  "mallard-99",
];

function drawSeededGrid(): void {
  grid.innerHTML = SAMPLE_SEEDS.map((seed) => {
    const seeded = duckFromSeed(seed);
    return `<figure data-seed="${seed}">${renderDuckSvg(seeded, { size: 128, style })}<figcaption>${seed}</figcaption></figure>`;
  }).join("");
}

function pick<T extends string>(options: ReadonlyArray<T>, value: unknown, fallback: T): T {
  return options.find((option) => option === value) ?? fallback;
}

function text(value: unknown, fallback: string | undefined): string | undefined {
  return typeof value === "string" ? value : fallback;
}

function applyAll(costumeChanged: boolean, styleChanged: boolean): void {
  const appearance = costumeChanged ? { style, definition: def } : { style };
  liveDuck.update({ ...appearance, state });
  if (costumeChanged || styleChanged) {
    for (const sample of samples) {
      sample.update(appearance);
    }
    if (styleChanged) {
      drawSeededGrid();
    }
  }
}

renderControls();
drawSeededGrid();

const seedInput = controls.querySelector<HTMLInputElement>('input[name="seed"]');
seedInput?.addEventListener("input", () => {
  const value = seedInput.value.trim();
  if (!value) {
    return;
  }
  def = duckFromSeed(value);
  syncForm();
  applyAll(true, false);
});

controls.querySelector<HTMLButtonElement>("#roll")?.addEventListener("click", () => {
  const seed = `duck-${Math.floor(Math.random() * 10_000)}`;
  setField("seed", seed);
  def = duckFromSeed(seed);
  syncForm();
  applyAll(true, false);
});

for (const schemeBtn of controls.querySelectorAll<HTMLButtonElement>("button[data-scheme]")) {
  schemeBtn.addEventListener("click", () => {
    const scheme = COLOR_PALETTES.find((s) => s.id === schemeBtn.dataset.scheme);
    if (!scheme) {
      return;
    }
    def = {
      ...def,
      hatColor: scheme.hatColor,
      outfitColor: scheme.outfitColor,
      propColor: scheme.propColor,
    };
    syncForm();
    applyAll(true, false);
  });
}

function bindSeedCards(): void {
  for (const fig of grid.querySelectorAll<HTMLElement>("figure[data-seed]")) {
    fig.addEventListener("click", () => {
      if (!fig.dataset.seed) {
        return;
      }
      setField("seed", fig.dataset.seed);
      def = duckFromSeed(fig.dataset.seed);
      syncForm();
      applyAll(true, false);
    });
  }
}

bindSeedCards();

controls.addEventListener("input", (event) => {
  if (event.target === seedInput) {
    return;
  }
  const data = new FormData(controls);
  const nextState = pick(DUCK_STATES, data.get("state"), state);
  const nextStyle = pick(STYLES, data.get("style"), style);
  const definition: DuckDefinition = {
    body: pick(BODIES, data.get("body"), def.body),
    hat: pick(HATS, data.get("hat"), def.hat),
    outfit: pick(OUTFITS, data.get("outfit"), def.outfit),
    prop: pick(PROPS, data.get("prop"), def.prop ?? "none"),
    hatColor: text(data.get("hatColor"), def.hatColor),
    outfitColor: text(data.get("outfitColor"), def.outfitColor),
    propColor: text(data.get("propColor"), def.propColor),
  };
  const costumeChanged =
    definition.body !== def.body ||
    definition.hat !== def.hat ||
    definition.outfit !== def.outfit ||
    definition.prop !== def.prop ||
    definition.hatColor !== def.hatColor ||
    definition.outfitColor !== def.outfitColor ||
    definition.propColor !== def.propColor;
  const styleChanged = nextStyle !== style;
  state = nextState;
  style = nextStyle;
  def = definition;

  applyAll(costumeChanged, styleChanged);
  if (styleChanged) {
    bindSeedCards();
  }
});
