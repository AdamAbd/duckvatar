import { DUCK_STATES, duckFromSeed, renderDuckSvg, validateDuck } from "duckvatar";
import type { DuckDefinition, DuckState } from "duckvatar";
import { mountDuck } from "duckvatar/dom";
import type { MountedDuck } from "duckvatar/dom";
import rawGallery from "../../../gallery/ducks.json";
import type { EditorState } from "./editor.ts";
import { copyText } from "./export.ts";

interface GalleryEntry {
  id: string;
  name: string;
  role: string;
  definition: DuckDefinition;
}

const GALLERY: ReadonlyArray<GalleryEntry> = rawGallery.flatMap((item) => {
  const checked = validateDuck(item.definition);
  return checked.ok
    ? [{ id: item.id, name: item.name, role: item.role, definition: checked.value }]
    : [];
});

const INITIAL_SEEDS = [
  "eugene",
  "watson",
  "claude",
  "codex",
  "gemini",
  "salami",
  "bread",
  "pond",
  "detective-01",
  "agent-alpha",
  "quack-ops",
  "mallard-99",
];

export function mountGalleryView(
  container: HTMLElement,
  shared: EditorState,
  openInEditor: (def: DuckDefinition, seed?: string) => void,
): () => void {
  const mounted: Array<MountedDuck> = [];
  let batch = 0;

  container.innerHTML = `
  <section class="gallery-view">
    <div class="gallery-toolbar panel">
      <div class="toolbar-copy">
        <h1>Duck Gallery</h1>
        <p>Preview all starter characters across all 6 live agent states, or click any duck to customize it in the Editor.</p>
      </div>
      <div class="toolbar-controls">
        <div class="pill-switch" id="gal-style">
          <button type="button" data-style="sticker" aria-pressed="${shared.style === "sticker"}">Paper Sticker</button>
          <button type="button" data-style="soft" aria-pressed="${shared.style === "soft"}">Soft 3D</button>
        </div>
        <div class="state-pills" id="gal-states">
          ${DUCK_STATES.map(
            (s) =>
              `<button type="button" data-state="${s}" aria-pressed="${s === shared.state}">${s}</button>`,
          ).join("")}
        </div>
      </div>
    </div>

    <div class="gallery-cards" id="gal-cards"></div>

    <div class="panel seed-explorer">
      <div class="panel-head">
        <div>
          <h2>Deterministic Seed Explorer</h2>
          <p class="hint">Generated on the fly with <code>duckFromSeed(seed)</code>. Click any card to edit.</p>
        </div>
        <button type="button" class="btn-accent" id="gal-shuffle">Shuffle Seeds</button>
      </div>
      <div class="seed-cards" id="gal-seeds"></div>
    </div>
  </section>`;

  const cardsHost = container.querySelector<HTMLElement>("#gal-cards")!;
  const seedsHost = container.querySelector<HTMLElement>("#gal-seeds")!;

  for (const entry of GALLERY) {
    const card = document.createElement("article");
    card.className = "gallery-card";
    card.innerHTML = `
      <div class="gallery-stage" data-bg="${shared.style === "soft" ? "sage" : "rose"}"></div>
      <div class="gallery-meta">
        <div>
          <h3>${entry.name}</h3>
          <span class="role-badge">${entry.role}</span>
        </div>
        <div class="gallery-actions">
          <button type="button" class="btn-primary btn-sm" data-action="edit">Edit</button>
          <button type="button" class="btn-secondary btn-sm" data-action="copy">JSON</button>
        </div>
      </div>`;
    cardsHost.append(card);

    const stage = card.querySelector<HTMLElement>(".gallery-stage")!;
    const duck = mountDuck(stage, {
      definition: entry.definition,
      state: shared.state,
      style: shared.style,
      size: 136,
    });
    mounted.push(duck);

    card.querySelector<HTMLButtonElement>('[data-action="edit"]')?.addEventListener("click", () => {
      openInEditor(entry.definition, "");
    });
    const copyBtn = card.querySelector<HTMLButtonElement>('[data-action="copy"]')!;
    copyBtn.addEventListener("click", () => {
      void copyText(JSON.stringify(entry.definition, null, 2)).then((ok) => {
        copyBtn.textContent = ok ? "Copied!" : "Failed";
        setTimeout(() => {
          copyBtn.textContent = "JSON";
        }, 1200);
      });
    });
  }

  function currentSeeds(): Array<string> {
    if (batch === 0) {
      return INITIAL_SEEDS;
    }
    return Array.from({ length: 12 }, (_, i) => `case-${batch * 12 + i + 1}`);
  }

  function renderSeeds(): void {
    const seeds = currentSeeds();
    seedsHost.innerHTML = seeds
      .map((seed) => {
        const def = duckFromSeed(seed);
        return (
          `<button type="button" class="seed-card" data-seed="${seed}">` +
          `<div class="seed-thumb">${renderDuckSvg(def, { size: 96, style: shared.style, state: shared.state })}</div>` +
          `<code>${seed}</code>` +
          `</button>`
        );
      })
      .join("");

    for (const card of seedsHost.querySelectorAll<HTMLButtonElement>(".seed-card")) {
      card.addEventListener("click", () => {
        const seed = card.dataset.seed;
        if (seed) {
          openInEditor(duckFromSeed(seed), seed);
        }
      });
    }
  }

  function syncAll(): void {
    const bg = shared.style === "soft" ? "sage" : "rose";
    for (const stage of cardsHost.querySelectorAll<HTMLElement>(".gallery-stage")) {
      stage.dataset.bg = bg;
    }
    for (const duck of mounted) {
      duck.update({ state: shared.state, style: shared.style });
    }
    renderSeeds();
  }

  for (const btn of container.querySelectorAll<HTMLButtonElement>("#gal-style button")) {
    btn.addEventListener("click", () => {
      shared.style = btn.dataset.style === "soft" ? "soft" : "sticker";
      for (const b of container.querySelectorAll<HTMLButtonElement>("#gal-style button")) {
        b.setAttribute("aria-pressed", String(b === btn));
      }
      syncAll();
    });
  }

  for (const btn of container.querySelectorAll<HTMLButtonElement>("#gal-states button")) {
    btn.addEventListener("click", () => {
      const next: DuckState | undefined = DUCK_STATES.find((s) => s === btn.dataset.state);
      if (!next) {
        return;
      }
      shared.state = next;
      for (const b of container.querySelectorAll<HTMLButtonElement>("#gal-states button")) {
        b.setAttribute("aria-pressed", String(b === btn));
      }
      syncAll();
    });
  }

  container.querySelector<HTMLButtonElement>("#gal-shuffle")?.addEventListener("click", () => {
    batch += 1;
    renderSeeds();
  });

  renderSeeds();

  return () => {
    for (const duck of mounted) {
      duck.destroy();
    }
  };
}
