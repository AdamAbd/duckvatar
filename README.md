# duckvatar

Duck avatars in two styles: outlined paper stickers and soft 3D illustrations.
Each duck is a small JSON definition rendered to SVG. The six agent states are `idle`, `thinking`,
`working`, `waiting`, `blocked`, and `done`.

## Variations

- **4 bodies:** `white`, `mallard`, `yellow`, `brown`
- **8 hats** (+ `none`): `beanie`, `bucket`, `deerstalker`, `fedora`, `beret`, `cap`, `crown`, `chef`
- **8 outfits** (+ `none`): `scarf`, `sweater`, `trench`, `hoodie`, `bowtie`, `vest`, `overalls`, `cape`
- **8 props** (+ `none`): `glasses`, `sunglasses`, `monocle`, `headphones`, `magnifier`, `coffee`, `rubberduck`, `bread`
- **Curated palettes:** `PALETTE`, `COLOR_PALETTES`, `HAT_COLORS`, `OUTFIT_COLORS`, `PROP_COLORS`
- **Deterministic generator:** `duckFromSeed(seed, overrides?)`

## Layout

- `packages/core`: the `duckvatar` package. Parts, palettes, seed generator, JSON validator, and the SVG/DOM renderer.
- `apps/website`: interactive Studio Editor (visual pickers, 6-state preview, SVG/PNG/JSON export & share links), Gallery, and Docs.
- `gallery/ducks.json`: curated starter duck definitions validated against `validateDuck`.

## Usage

```ts
import { duckFromSeed, renderDuckSvg } from "duckvatar";

const definition = duckFromSeed("agent-42");
const svg = renderDuckSvg(definition, { size: 160, style: "soft", state: "thinking" });
```

`renderDuckSvg` returns a still pose and works in Node. The default style is `"sticker"` and the
default state is `"idle"`.

In the browser, mount a live duck into an existing element.

```ts
import { mountDuck } from "duckvatar/dom";

const duck = mountDuck(element, { definition, size: 64, state: "working" });
duck.update({ state: "done" });
// When the host view unmounts:
duck.destroy();
```

Live ducks follow the browser's reduced-motion preference and show the same still poses as
`renderDuckSvg`. Pass `reducedMotion: true` to force still poses or `false` to force animation.

## Development

```bash
vp install
vp run dev          # playground
vp check            # format, lint, type check
vp run -r test
vp run -r build
```
