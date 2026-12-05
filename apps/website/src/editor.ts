import {
  BODIES,
  COLOR_PALETTES,
  DUCK_STATES,
  HAT_COLORS,
  HATS,
  OUTFIT_COLORS,
  OUTFITS,
  PROP_COLORS,
  PROPS,
  duckFromSeed,
  renderDuckSvg,
  validateDuck,
} from "duckvatar";
import type { DuckDefinition, DuckState } from "duckvatar";
import { mountDuck } from "duckvatar/dom";
import type { MountedDuck } from "duckvatar/dom";
import { copyText, downloadPng, downloadSvg, encodeShareQuery } from "./export.ts";
import type { DuckStyle } from "./export.ts";

export interface EditorState {
  def: DuckDefinition;
  style: DuckStyle;
  state: DuckState;
  seed: string;
}

type Category = "body" | "hat" | "outfit" | "prop" | "colors";
type StageBg = "rose" | "sage" | "cream" | "dark" | "checker";
type ColorField = "hatColor" | "outfitColor" | "propColor";

const COLOR_FIELDS: ReadonlyArray<ColorField> = ["hatColor", "outfitColor", "propColor"];

const STAGE_BGS: ReadonlyArray<{ id: StageBg; label: string }> = [
  { id: "rose", label: "Rose" },
  { id: "sage", label: "Sage" },
  { id: "cream", label: "Cream" },
  { id: "dark", label: "Dark" },
  { id: "checker", label: "Clear" },
];

const CATEGORIES: ReadonlyArray<{ id: Category; label: string }> = [
  { id: "body", label: "Body (4)" },
  { id: "hat", label: "Hat (8)" },
  { id: "outfit", label: "Outfit (8)" },
  { id: "prop", label: "Prop (8)" },
  { id: "colors", label: "Colors" },
];

function flashButton(btn: HTMLButtonElement, label: string): void {
  const original = btn.dataset.label ?? btn.textContent ?? "";
  btn.dataset.label = original;
  btn.textContent = label;
  setTimeout(() => {
    btn.textContent = original;
  }, 1400);
}

export function mountEditorView(
  container: HTMLElement,
  shared: EditorState,
  onChange: () => void,
): () => void {
  let category: Category = "hat";
  let stageBg: StageBg = shared.style === "soft" ? "sage" : "rose";
  let reducedMotion = false;
  let jsonOpen = false;
  const mounted: Array<MountedDuck> = [];

  container.innerHTML = `
  <section class="editor-grid">
    <div class="stage-card" data-bg="${stageBg}">
      <div class="stage-topbar">
        <div class="pill-switch" id="ed-style">
          <button type="button" data-style="sticker" aria-pressed="${shared.style === "sticker"}">Paper Sticker</button>
          <button type="button" data-style="soft" aria-pressed="${shared.style === "soft"}">Soft 3D</button>
        </div>
        <div class="stage-tools">
          <label class="toggle-chip">
            <input type="checkbox" id="ed-reduced">
            <span>Still pose</span>
          </label>
          <div class="bg-dots" id="ed-bgs" aria-label="Stage background">
            ${STAGE_BGS.map(
              (bg) =>
                `<button type="button" class="bg-dot" data-bg="${bg.id}" title="${bg.label} background" aria-pressed="${bg.id === stageBg}"></button>`,
            ).join("")}
          </div>
        </div>
      </div>
      <div class="hero-stage" id="ed-hero"></div>
      <div class="state-pills" id="ed-states">
        ${DUCK_STATES.map(
          (s) =>
            `<button type="button" data-state="${s}" aria-pressed="${s === shared.state}">${s}</button>`,
        ).join("")}
      </div>
    </div>

    <div class="panel picker-card">
      <div class="seed-bar">
        <input type="text" id="ed-seed" value="${shared.seed}" placeholder="Type a seed (e.g. eugene, agent-01)" aria-label="Seed">
        <button type="button" class="btn-accent" id="ed-roll">Random</button>
      </div>
      <div class="cat-tabs" id="ed-cats">
        ${CATEGORIES.map(
          (c) =>
            `<button type="button" data-cat="${c.id}" aria-pressed="${c.id === category}">${c.label}</button>`,
        ).join("")}
      </div>
      <div id="ed-picker"></div>
    </div>

    <div class="panel export-card">
      <div class="panel-head">
        <h2>Export &amp; JSON</h2>
        <button type="button" class="btn-ghost" id="ed-toggle-json">Import / Edit JSON</button>
      </div>
      <div class="export-row">
        <button type="button" class="btn-primary" id="ed-dl-svg">Download SVG</button>
        <button type="button" class="btn-primary" id="ed-dl-png">Download PNG</button>
        <button type="button" class="btn-secondary" id="ed-copy-svg">Copy SVG</button>
        <button type="button" class="btn-secondary" id="ed-copy-json">Copy JSON</button>
        <button type="button" class="btn-secondary" id="ed-copy-link">Copy Link</button>
      </div>
      <div class="json-drawer" id="ed-json-drawer" hidden>
        <textarea id="ed-json-input" rows="8" spellcheck="false" aria-label="Duck definition JSON"></textarea>
        <div class="json-actions">
          <button type="button" class="btn-primary" id="ed-apply-json">Apply JSON</button>
          <span class="json-status" id="ed-json-status"></span>
        </div>
      </div>
    </div>
  </section>`;

  const stageCard = container.querySelector<HTMLElement>(".stage-card")!;
  const heroHost = container.querySelector<HTMLElement>("#ed-hero")!;
  const pickerHost = container.querySelector<HTMLElement>("#ed-picker")!;
  const seedInput = container.querySelector<HTMLInputElement>("#ed-seed")!;
  const jsonDrawer = container.querySelector<HTMLElement>("#ed-json-drawer")!;
  const jsonInput = container.querySelector<HTMLTextAreaElement>("#ed-json-input")!;
  const jsonStatus = container.querySelector<HTMLElement>("#ed-json-status")!;

  const heroDuck = mountDuck(heroHost, {
    definition: shared.def,
    state: shared.state,
    style: shared.style,
    size: 256,
    reducedMotion,
  });
  mounted.push(heroDuck);

  function syncJsonBox(): void {
    jsonInput.value = JSON.stringify(shared.def, null, 2);
  }

  function syncDucks(): void {
    heroDuck.update({
      definition: shared.def,
      state: shared.state,
      style: shared.style,
      reducedMotion,
    });
    for (const btn of container.querySelectorAll<HTMLButtonElement>("#ed-states button")) {
      btn.setAttribute("aria-pressed", String(btn.dataset.state === shared.state));
    }
    syncJsonBox();
    onChange();
  }

  function setState(next: DuckState): void {
    shared.state = next;
    syncDucks();
  }

  function renderSwatchRow(
    key: "hatColor" | "outfitColor" | "propColor",
    label: string,
    swatches: ReadonlyArray<string>,
  ): string {
    const current = shared.def[key] ?? swatches[0];
    const dots = swatches
      .map(
        (hex) =>
          `<button type="button" class="color-dot" data-color-key="${key}" data-color="${hex}" style="background:${hex}" aria-pressed="${current.toLowerCase() === hex.toLowerCase()}" title="${hex}"></button>`,
      )
      .join("");
    return (
      `<div class="color-group">` +
      `<div class="color-group-head"><span>${label}</span><input type="color" data-color-input="${key}" value="${current}" aria-label="${label}"></div>` +
      `<div class="color-dots">${dots}</div>` +
      `</div>`
    );
  }

  function renderPicker(): void {
    if (category === "colors") {
      const schemes = COLOR_PALETTES.map(
        (s) =>
          `<button type="button" class="scheme-card" data-scheme="${s.id}">` +
          `<div class="scheme-dots">` +
          `<span style="background:${s.hatColor}"></span>` +
          `<span style="background:${s.outfitColor}"></span>` +
          `<span style="background:${s.propColor}"></span>` +
          `</div><span>${s.id}</span></button>`,
      ).join("");

      pickerHost.innerHTML =
        `<div class="colors-pane">` +
        `<div class="subhead">Curated Palettes</div>` +
        `<div class="scheme-grid">${schemes}</div>` +
        renderSwatchRow("hatColor", "Hat Colour", HAT_COLORS) +
        renderSwatchRow("outfitColor", "Outfit Colour", OUTFIT_COLORS) +
        renderSwatchRow("propColor", "Prop Colour", PROP_COLORS) +
        `</div>`;
      bindColorEvents();
      return;
    }

    const items: ReadonlyArray<string> =
      category === "body"
        ? BODIES
        : category === "hat"
          ? HATS
          : category === "outfit"
            ? OUTFITS
            : PROPS;

    const currentValue = category === "prop" ? (shared.def.prop ?? "none") : shared.def[category];

    const tiles = items
      .map((item) => {
        const previewDef: DuckDefinition = { ...shared.def, [category]: item };
        const svg = renderDuckSvg(previewDef, {
          size: 86,
          style: shared.style,
          state: "idle",
          shadow: false,
        });
        return (
          `<button type="button" class="part-tile" data-part-val="${item}" aria-pressed="${item === currentValue}">` +
          `<div class="part-thumb">${svg}</div>` +
          `<span>${item}</span>` +
          `</button>`
        );
      })
      .join("");

    pickerHost.innerHTML = `<div class="part-grid">${tiles}</div>`;

    for (const tile of pickerHost.querySelectorAll<HTMLButtonElement>(".part-tile")) {
      tile.addEventListener("click", () => {
        const val = tile.dataset.partVal;
        if (!val) {
          return;
        }
        shared.def = { ...shared.def, [category]: val };
        syncDucks();
        renderPicker();
      });
    }
  }

  function bindColorEvents(): void {
    for (const btn of pickerHost.querySelectorAll<HTMLButtonElement>(".scheme-card")) {
      btn.addEventListener("click", () => {
        const scheme = COLOR_PALETTES.find((s) => s.id === btn.dataset.scheme);
        if (!scheme) {
          return;
        }
        shared.def = {
          ...shared.def,
          hatColor: scheme.hatColor,
          outfitColor: scheme.outfitColor,
          propColor: scheme.propColor,
        };
        syncDucks();
        renderPicker();
      });
    }

    for (const dot of pickerHost.querySelectorAll<HTMLButtonElement>(".color-dot")) {
      dot.addEventListener("click", () => {
        const key = COLOR_FIELDS.find((f) => f === dot.dataset.colorKey);
        const hex = dot.dataset.color;
        if (!key || !hex) {
          return;
        }
        shared.def = { ...shared.def, [key]: hex };
        syncDucks();
        renderPicker();
      });
    }

    for (const input of pickerHost.querySelectorAll<HTMLInputElement>("input[data-color-input]")) {
      input.addEventListener("input", () => {
        const key = COLOR_FIELDS.find((f) => f === input.dataset.colorInput);
        if (!key) {
          return;
        }
        shared.def = { ...shared.def, [key]: input.value };
        syncDucks();
      });
    }
  }

  // Style switcher
  for (const btn of container.querySelectorAll<HTMLButtonElement>("#ed-style button")) {
    btn.addEventListener("click", () => {
      const next = btn.dataset.style === "soft" ? "soft" : "sticker";
      shared.style = next;
      for (const b of container.querySelectorAll<HTMLButtonElement>("#ed-style button")) {
        b.setAttribute("aria-pressed", String(b === btn));
      }
      if (stageBg === "rose" && next === "soft") {
        stageBg = "sage";
      } else if (stageBg === "sage" && next === "sticker") {
        stageBg = "rose";
      }
      stageCard.dataset.bg = stageBg;
      for (const d of container.querySelectorAll<HTMLButtonElement>("#ed-bgs .bg-dot")) {
        d.setAttribute("aria-pressed", String(d.dataset.bg === stageBg));
      }
      syncDucks();
      renderPicker();
    });
  }

  // Stage background swatches
  for (const dot of container.querySelectorAll<HTMLButtonElement>("#ed-bgs .bg-dot")) {
    dot.addEventListener("click", () => {
      const next = STAGE_BGS.find((b) => b.id === dot.dataset.bg)?.id;
      if (!next) {
        return;
      }
      stageBg = next;
      stageCard.dataset.bg = stageBg;
      for (const d of container.querySelectorAll<HTMLButtonElement>("#ed-bgs .bg-dot")) {
        d.setAttribute("aria-pressed", String(d === dot));
      }
    });
  }

  // Reduced motion toggle
  const reducedCheckbox = container.querySelector<HTMLInputElement>("#ed-reduced")!;
  reducedCheckbox.addEventListener("change", () => {
    reducedMotion = reducedCheckbox.checked;
    syncDucks();
  });

  // State selector pills
  for (const btn of container.querySelectorAll<HTMLButtonElement>("#ed-states button")) {
    btn.addEventListener("click", () => {
      const next = DUCK_STATES.find((s) => s === btn.dataset.state);
      if (next) {
        setState(next);
      }
    });
  }

  // Category tabs
  for (const btn of container.querySelectorAll<HTMLButtonElement>("#ed-cats button")) {
    btn.addEventListener("click", () => {
      const next = CATEGORIES.find((c) => c.id === btn.dataset.cat)?.id;
      if (!next) {
        return;
      }
      category = next;
      for (const b of container.querySelectorAll<HTMLButtonElement>("#ed-cats button")) {
        b.setAttribute("aria-pressed", String(b === btn));
      }
      renderPicker();
    });
  }

  // Seed input & Random
  seedInput.addEventListener("input", () => {
    const val = seedInput.value.trim();
    shared.seed = val;
    if (!val) {
      return;
    }
    shared.def = duckFromSeed(val);
    syncDucks();
    renderPicker();
  });

  container.querySelector<HTMLButtonElement>("#ed-roll")?.addEventListener("click", () => {
    const nextSeed = `duck-${Math.floor(Math.random() * 100_000)}`;
    shared.seed = nextSeed;
    seedInput.value = nextSeed;
    shared.def = duckFromSeed(nextSeed);
    syncDucks();
    renderPicker();
  });

  // Exports
  const baseFilename = () => `duckvatar-${shared.def.body}-${shared.state}-${shared.style}`;

  container.querySelector<HTMLButtonElement>("#ed-dl-svg")?.addEventListener("click", () => {
    downloadSvg(shared.def, { state: shared.state, style: shared.style }, `${baseFilename()}.svg`);
  });

  const pngBtn = container.querySelector<HTMLButtonElement>("#ed-dl-png")!;
  pngBtn.addEventListener("click", () => {
    void downloadPng(
      shared.def,
      { state: shared.state, style: shared.style, size: 512 },
      `${baseFilename()}.png`,
    ).then(() => flashButton(pngBtn, "Saved PNG!"));
  });

  const copySvgBtn = container.querySelector<HTMLButtonElement>("#ed-copy-svg")!;
  copySvgBtn.addEventListener("click", () => {
    const svg = renderDuckSvg(shared.def, {
      size: 256,
      state: shared.state,
      style: shared.style,
    });
    void copyText(svg).then((ok) => flashButton(copySvgBtn, ok ? "Copied SVG!" : "Copy failed"));
  });

  const copyJsonBtn = container.querySelector<HTMLButtonElement>("#ed-copy-json")!;
  copyJsonBtn.addEventListener("click", () => {
    void copyText(JSON.stringify(shared.def, null, 2)).then((ok) =>
      flashButton(copyJsonBtn, ok ? "Copied JSON!" : "Copy failed"),
    );
  });

  const copyLinkBtn = container.querySelector<HTMLButtonElement>("#ed-copy-link")!;
  copyLinkBtn.addEventListener("click", () => {
    const query = encodeShareQuery(shared.def, shared.style, shared.state);
    const shareUrl = `${window.location.origin}${window.location.pathname}#/editor?${query}`;
    void copyText(shareUrl).then((ok) =>
      flashButton(copyLinkBtn, ok ? "Copied Link!" : "Copy failed"),
    );
  });

  // Import / Edit JSON drawer
  container.querySelector<HTMLButtonElement>("#ed-toggle-json")?.addEventListener("click", () => {
    jsonOpen = !jsonOpen;
    jsonDrawer.hidden = !jsonOpen;
    if (jsonOpen) {
      syncJsonBox();
      jsonStatus.textContent = "";
    }
  });

  container.querySelector<HTMLButtonElement>("#ed-apply-json")?.addEventListener("click", () => {
    try {
      const parsed: unknown = JSON.parse(jsonInput.value);
      const checked = validateDuck(parsed);
      if (!checked.ok) {
        jsonStatus.textContent = checked.errors.join("; ");
        jsonStatus.dataset.kind = "error";
        return;
      }
      shared.def = checked.value;
      shared.seed = "";
      seedInput.value = "";
      jsonStatus.textContent = "Applied!";
      jsonStatus.dataset.kind = "ok";
      syncDucks();
      renderPicker();
    } catch {
      jsonStatus.textContent = "Invalid JSON syntax";
      jsonStatus.dataset.kind = "error";
    }
  });

  syncJsonBox();
  renderPicker();

  return () => {
    for (const duck of mounted) {
      duck.destroy();
    }
  };
}
