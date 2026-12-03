# duckvatar

Duck avatars in two styles: outlined paper stickers and soft 3D illustrations.
Each duck is a small JSON definition rendered to SVG. Agent states (idle, thinking, working,
waiting, blocked, done) are planned on top of the same rig.

The style is still being explored, so the definition format will change.

## Layout

- `packages/core`: the `duckvatar` package. Parts, palette and the SVG renderer.
- `apps/website`: a playground for trying parts and colours.

## Usage

```ts
import { renderDuckSvg } from "duckvatar";

const svg = renderDuckSvg(
  { body: "mallard", hat: "beanie", outfit: "scarf" },
  { size: 160, style: "soft" },
);
```

`style` defaults to `"sticker"`.

## Development

```bash
vp install
vp run dev          # playground
vp check            # format, lint, type check
vp run -r test
vp run -r build
```
