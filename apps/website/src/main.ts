import "./style.css";
import type { DuckDefinition } from "duckvatar";
import { mountDuck } from "duckvatar/dom";
import { mountDocsView } from "./docs.ts";
import { mountEditorView } from "./editor.ts";
import type { EditorState } from "./editor.ts";
import { decodeShareQuery } from "./export.ts";
import { mountGalleryView } from "./gallery.ts";

type Route = "editor" | "gallery" | "docs";

interface ParsedRoute {
  route: Route;
  query: string;
}

const shared: EditorState = {
  def: {
    body: "white",
    hat: "deerstalker",
    outfit: "trench",
    prop: "magnifier",
    hatColor: "#8a684f",
    outfitColor: "#b89068",
    propColor: "#e0a943",
  },
  style: "sticker",
  state: "idle",
  seed: "",
};

function parseRoute(hash: string): ParsedRoute {
  const cleaned = hash.replace(/^#\/?/, "");
  const [path = "", query = ""] = cleaned.split("?");
  if (path === "gallery") {
    return { route: "gallery", query };
  }
  if (path === "docs") {
    return { route: "docs", query };
  }
  return { route: "editor", query };
}

const initial = parseRoute(window.location.hash);
if (initial.query) {
  const decoded = decodeShareQuery(initial.query);
  if (decoded.def) {
    shared.def = decoded.def;
  }
  if (decoded.style) {
    shared.style = decoded.style;
  }
  if (decoded.state) {
    shared.state = decoded.state;
  }
}

const app = document.querySelector<HTMLDivElement>("#app")!;
app.innerHTML = `
<div class="site-shell">
  <header class="site-header">
    <a class="brand" href="#/editor">
      <span class="brand-icon" id="brand-duck" aria-hidden="true"></span>
      <span class="brand-text">
        <strong>duckvatar</strong>
        <span>animated duck avatars</span>
      </span>
    </a>
    <nav class="site-nav" aria-label="Main navigation">
      <a href="#/editor" data-route="editor">Editor</a>
      <a href="#/gallery" data-route="gallery">Gallery</a>
      <a href="#/docs" data-route="docs">Docs</a>
    </nav>
  </header>
  <main id="view"></main>
  <footer class="site-footer">
    <span>duckvatar — zero-dependency SVG avatars in paper sticker &amp; soft 3D styles</span>
    <nav class="site-footer-links" aria-label="Project links">
      <a href="https://github.com/AdamAbd/duckvatar">GitHub</a>
      <a href="https://www.npmjs.com/package/duckvatar">npm</a>
    </nav>
  </footer>
</div>`;

const brandHost = app.querySelector<HTMLElement>("#brand-duck")!;
const brandDuck = mountDuck(brandHost, {
  definition: shared.def,
  state: "idle",
  style: shared.style,
  size: 40,
});

const viewHost = app.querySelector<HTMLElement>("#view")!;
let cleanupView: (() => void) | undefined;

function renderRoute(): void {
  const { route, query } = parseRoute(window.location.hash);
  if (route === "editor" && query) {
    const decoded = decodeShareQuery(query);
    if (decoded.def) {
      shared.def = decoded.def;
    }
    if (decoded.style) {
      shared.style = decoded.style;
    }
    if (decoded.state) {
      shared.state = decoded.state;
    }
  }

  for (const link of app.querySelectorAll<HTMLAnchorElement>(".site-nav a[data-route]")) {
    link.setAttribute("aria-current", link.dataset.route === route ? "page" : "false");
  }

  cleanupView?.();
  viewHost.replaceChildren();

  if (route === "gallery") {
    cleanupView = mountGalleryView(viewHost, shared, (def: DuckDefinition, seed = "") => {
      shared.def = def;
      shared.seed = seed;
      brandDuck.update({ definition: shared.def, style: shared.style });
      window.location.hash = "#/editor";
    });
  } else if (route === "docs") {
    cleanupView = mountDocsView(viewHost);
  } else {
    cleanupView = mountEditorView(viewHost, shared, () => {
      brandDuck.update({ definition: shared.def, style: shared.style });
    });
  }
}

window.addEventListener("hashchange", renderRoute);
renderRoute();
