# duckvatar

Duck avatars in two styles: outlined paper stickers and soft 3D illustrations.
Each duck is a small JSON definition rendered to SVG. The six agent states are idle, thinking,
working, waiting, blocked, and done.

The style is still being explored, so the definition format will change.

## Layout

- `packages/core`: the `duckvatar` package. Parts, palette and the SVG renderer.
- `apps/website`: a playground for trying parts and colours.

## Usage

```ts
import { renderDuckSvg } from "duckvatar";

const definition = { body: "mallard", hat: "beanie", outfit: "scarf" } as const;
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
