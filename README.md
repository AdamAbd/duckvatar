# duckvatar

Duck avatars in a paper-sticker style: flat colour, thick dark outline, white die-cut border.
Each duck is a small JSON definition rendered to SVG. Agent states (idle, thinking, working,
waiting, blocked, done) are planned on top of the same rig.

The style is still being explored, so the definition format will change.

## Layout

- `packages/core`: the `duckvatar` package. Parts, palette and the SVG renderer.
- `apps/website`: a playground for trying parts and colours.

## Usage

```ts
import { renderDuckSvg } from "duckvatar";

const svg = renderDuckSvg({ body: "mallard", hat: "beanie", outfit: "scarf" }, { size: 160 });
```

## Development

```bash
vp install
vp run dev          # playground
vp check            # format, lint, type check
vp run -r test
vp run -r build
```
