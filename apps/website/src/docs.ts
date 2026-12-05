import { BODIES, COLOR_PALETTES, DUCK_STATES, HATS, OUTFITS, PROPS, duckFromSeed } from "duckvatar";
import type { DuckState } from "duckvatar";
import { mountDuck } from "duckvatar/dom";
import type { MountedDuck } from "duckvatar/dom";
import { copyText } from "./export.ts";

function escapeHtml(text: string): string {
  return text.replaceAll("&", "&amp;").replaceAll("<", "&lt;").replaceAll(">", "&gt;");
}

function codeBlock(code: string, lang = "ts"): string {
  return (
    `<div class="code-wrap">` +
    `<div class="code-head"><span>${lang}</span><button type="button" class="copy-code">Copy</button></div>` +
    `<pre><code>${escapeHtml(code)}</code></pre>` +
    `</div>`
  );
}

const INSTALL_CODE = `pnpm add duckvatar
# or
npm install duckvatar`;

const STATIC_CODE = `import { renderDuckSvg } from "duckvatar";

const svg = renderDuckSvg(
  {
    body: "white",
    hat: "deerstalker",
    outfit: "trench",
    prop: "magnifier",
    hatColor: "#8a684f",
    outfitColor: "#b89068",
    propColor: "#e0a943",
  },
  { size: 160, style: "sticker", state: "thinking" },
);`;

const DOM_CODE = `import { duckFromSeed } from "duckvatar";
import { mountDuck } from "duckvatar/dom";

const duck = mountDuck(element, {
  definition: duckFromSeed("agent-42"),
  size: 96,
  style: "sticker",
  state: "idle",
});

// Smoothly transition between agent states:
duck.update({ state: "working" });
duck.update({ state: "done" });

// Clean up when unmounting:
duck.destroy();`;

const SEED_CODE = `import { duckFromSeed, PALETTE } from "duckvatar";

// Deterministic: same seed always returns the same duck
const agentDuck = duckFromSeed("claude-code");

// Override specific traits while letting the seed pick the rest
const detective = duckFromSeed("case-007", {
  hat: "deerstalker",
  outfit: "trench",
  hatColor: PALETTE.trench,
});`;

const VALIDATE_CODE = `import { validateDuck } from "duckvatar";

const result = validateDuck(JSON.parse(userInput));
if (result.ok) {
  // result.value is a strongly typed DuckDefinition
  console.log(result.value);
} else {
  console.error(result.errors);
}`;

const REACT_CODE = `import { Duckvatar } from "duckvatar/react";

export function AgentAvatar({ state }) {
  return (
    <Duckvatar
      seed="agent-42"
      state={state}
      variant="sticker"
      size={72}
    />
  );
}`;

export function mountDocsView(container: HTMLElement): () => void {
  const mounted: Array<MountedDuck> = [];
  let demoState: DuckState = "idle";
  let demoSeed = "agent-42";

  container.innerHTML = `
  <div class="docs-layout">
    <aside class="docs-toc panel">
      <h3>On this page</h3>
      <nav>
        <a href="#doc-install">Installation</a>
        <a href="#doc-static">Static SVG</a>
        <a href="#doc-dom">Live DOM Mount</a>
        <a href="#doc-react">React Component</a>
        <a href="#doc-seed">Seeds &amp; Palettes</a>
        <a href="#doc-validate">JSON Validation</a>
        <a href="#doc-catalog">Parts Reference</a>
      </nav>
    </aside>

    <article class="docs-content">
      <header class="docs-hero panel">
        <h1>Duckvatar Documentation</h1>
        <p>Zero-dependency Duck Detective–style SVG avatars with two visual styles (<code>sticker</code> &amp; <code>soft</code>), six animated agent states, curated palettes, and deterministic seeding.</p>
      </header>

      <section id="doc-install" class="panel doc-section">
        <h2>Installation</h2>
        <p>Duckvatar ships two lightweight subpath exports: <code>duckvatar</code> (SSR-safe static SVG renderer, seed generator, palettes, validator) and <code>duckvatar/dom</code> (live Web Animations API mount).</p>
        ${codeBlock(INSTALL_CODE, "bash")}
      </section>

      <section id="doc-static" class="panel doc-section">
        <h2>Static SVG — <code>renderDuckSvg</code></h2>
        <p>Works in Node, edge runtimes, and browsers with zero DOM required. Returns a deterministic standalone <code>&lt;svg&gt;</code> string representing the key still pose for any state.</p>
        ${codeBlock(STATIC_CODE, "ts")}
        <div class="table-scroll">
          <table>
            <thead>
              <tr><th>Option</th><th>Type</th><th>Default</th><th>Description</th></tr>
            </thead>
            <tbody>
              <tr><td><code>size</code></td><td><code>number</code></td><td><code>220</code></td><td>Width in pixels (height scales proportionally).</td></tr>
              <tr><td><code>state</code></td><td><code>DuckState</code></td><td><code>"idle"</code></td><td>One of <code>idle</code>, <code>thinking</code>, <code>working</code>, <code>waiting</code>, <code>blocked</code>, <code>done</code>.</td></tr>
              <tr><td><code>style</code></td><td><code>"sticker" | "soft"</code></td><td><code>"sticker"</code></td><td>Outlined die-cut paper sticker or soft 3D gradient illustration.</td></tr>
              <tr><td><code>sticker</code></td><td><code>boolean</code></td><td><code>style === "sticker"</code></td><td>Toggle the white die-cut sticker border.</td></tr>
              <tr><td><code>shadow</code></td><td><code>boolean</code></td><td><code>true</code></td><td>Toggle the soft floor shadow beneath the feet.</td></tr>
              <tr><td><code>idPrefix</code></td><td><code>string</code></td><td><code>"duck"</code></td><td>Prefix for generated SVG gradient and clipPath IDs.</td></tr>
            </tbody>
          </table>
        </div>
      </section>

      <section id="doc-dom" class="panel doc-section">
        <h2>Live Animated Avatar — <code>mountDuck</code></h2>
        <p>Mount a live animated duck into any DOM container. State transitions interpolate smoothly over 200 ms, and <code>prefers-reduced-motion: reduce</code> is respected automatically.</p>
        ${codeBlock(DOM_CODE, "ts")}
        <div class="doc-live-box">
          <div class="doc-live-stage" id="doc-demo-stage"></div>
          <div class="doc-live-controls">
            <div class="subhead">Interactive <code>mountDuck</code> demo</div>
            <div class="state-pills" id="doc-demo-states">
              ${DUCK_STATES.map(
                (s) =>
                  `<button type="button" data-state="${s}" aria-pressed="${s === demoState}">${s}</button>`,
              ).join("")}
            </div>
            <div class="seed-bar">
              <input type="text" id="doc-demo-seed" value="${demoSeed}" aria-label="Demo seed">
              <button type="button" class="btn-accent" id="doc-demo-roll">Try Random</button>
            </div>
          </div>
        </div>
      </section>

      <section id="doc-react" class="panel doc-section">
        <h2>React Component — <code>duckvatar/react</code></h2>
        <p>Thin wrapper around <code>mountDuck</code> with optional <code>react &gt;= 18</code> peer dependency. Accepts either <code>seed</code> or <code>definition</code> (or both, treating <code>definition</code> fields as overrides) and smoothly transitions states without remounting the SVG.</p>
        ${codeBlock(REACT_CODE, "tsx")}
      </section>

      <section id="doc-seed" class="panel doc-section">
        <h2>Deterministic Seeds — <code>duckFromSeed</code></h2>
        <p>Generate consistent avatars directly from a username, email, or agent ID without needing an editor UI. Colour contrast against the duck's plumage is balanced automatically.</p>
        ${codeBlock(SEED_CODE, "ts")}
        <h3>Curated Colour Palettes (<code>COLOR_PALETTES</code>)</h3>
        <div class="doc-palettes">
          ${COLOR_PALETTES.map(
            (p) =>
              `<div class="doc-palette-chip">` +
              `<span class="swatch-trio">` +
              `<i style="background:${p.hatColor}"></i>` +
              `<i style="background:${p.outfitColor}"></i>` +
              `<i style="background:${p.propColor}"></i>` +
              `</span>` +
              `<strong>${p.id}</strong>` +
              `</div>`,
          ).join("")}
        </div>
      </section>

      <section id="doc-validate" class="panel doc-section">
        <h2>JSON Validation — <code>validateDuck</code></h2>
        <p>Validate stored or user-imported avatar JSON safely before rendering.</p>
        ${codeBlock(VALIDATE_CODE, "ts")}
      </section>

      <section id="doc-catalog" class="panel doc-section">
        <h2>Parts &amp; States Reference</h2>
        <div class="ref-group">
          <h3>States (<code>DUCK_STATES</code>)</h3>
          <div class="chip-list">${DUCK_STATES.map((x) => `<code>${x}</code>`).join("")}</div>
        </div>
        <div class="ref-group">
          <h3>Bodies (<code>BODIES</code>)</h3>
          <div class="chip-list">${BODIES.map((x) => `<code>${x}</code>`).join("")}</div>
        </div>
        <div class="ref-group">
          <h3>Hats (<code>HATS</code>)</h3>
          <div class="chip-list">${HATS.map((x) => `<code>${x}</code>`).join("")}</div>
        </div>
        <div class="ref-group">
          <h3>Outfits (<code>OUTFITS</code>)</h3>
          <div class="chip-list">${OUTFITS.map((x) => `<code>${x}</code>`).join("")}</div>
        </div>
        <div class="ref-group">
          <h3>Props (<code>PROPS</code>)</h3>
          <div class="chip-list">${PROPS.map((x) => `<code>${x}</code>`).join("")}</div>
          <p class="hint">Handheld props (<code>magnifier</code>, <code>coffee</code>, <code>bread</code>) step aside cleanly during <code>working</code> so they never overlap the laptop.</p>
        </div>
      </section>
    </article>
  </div>`;

  // Wire interactive TOC smooth scroll without hijacking hash route
  for (const link of container.querySelectorAll<HTMLAnchorElement>(".docs-toc a")) {
    link.addEventListener("click", (event) => {
      event.preventDefault();
      const id = link.getAttribute("href")?.slice(1);
      if (id) {
        container.querySelector(`#${id}`)?.scrollIntoView({ behavior: "smooth", block: "start" });
      }
    });
  }

  // Copy buttons on code blocks
  for (const btn of container.querySelectorAll<HTMLButtonElement>(".copy-code")) {
    btn.addEventListener("click", () => {
      const code = btn.closest(".code-wrap")?.querySelector("code")?.textContent ?? "";
      void copyText(code).then((ok) => {
        btn.textContent = ok ? "Copied!" : "Failed";
        setTimeout(() => {
          btn.textContent = "Copy";
        }, 1200);
      });
    });
  }

  // Live embedded demo
  const demoHost = container.querySelector<HTMLElement>("#doc-demo-stage")!;
  const demoDuck = mountDuck(demoHost, {
    definition: duckFromSeed(demoSeed),
    state: demoState,
    style: "sticker",
    size: 132,
  });
  mounted.push(demoDuck);

  for (const btn of container.querySelectorAll<HTMLButtonElement>("#doc-demo-states button")) {
    btn.addEventListener("click", () => {
      const next = DUCK_STATES.find((s) => s === btn.dataset.state);
      if (!next) {
        return;
      }
      demoState = next;
      for (const b of container.querySelectorAll<HTMLButtonElement>("#doc-demo-states button")) {
        b.setAttribute("aria-pressed", String(b === btn));
      }
      demoDuck.update({ state: demoState });
    });
  }

  const seedInput = container.querySelector<HTMLInputElement>("#doc-demo-seed")!;
  seedInput.addEventListener("input", () => {
    const val = seedInput.value.trim();
    if (!val) {
      return;
    }
    demoSeed = val;
    demoDuck.update({ definition: duckFromSeed(demoSeed) });
  });

  container.querySelector<HTMLButtonElement>("#doc-demo-roll")?.addEventListener("click", () => {
    demoSeed = `agent-${Math.floor(Math.random() * 1000)}`;
    seedInput.value = demoSeed;
    demoDuck.update({ definition: duckFromSeed(demoSeed) });
  });

  return () => {
    for (const duck of mounted) {
      duck.destroy();
    }
  };
}
