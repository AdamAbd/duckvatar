# duckvatar

Duck Detective–style animated SVG avatars in two styles: **outlined paper stickers** (`sticker`) and **soft 3D illustrations** (`soft`).
Each duck is a small JSON definition rendered to SVG, with six agent states: `idle`, `thinking`, `working`, `waiting`, `blocked`, and `done`.

## Install

```sh
npm install duckvatar
```

[View duckvatar on npm](https://www.npmjs.com/package/duckvatar)

## Variations

- **4 bodies:** `white`, `mallard`, `yellow`, `brown`
- **8 hats** (+ `none`): `beanie`, `bucket`, `deerstalker`, `fedora`, `beret`, `cap`, `crown`, `chef`
- **8 outfits** (+ `none`): `scarf`, `sweater`, `trench`, `hoodie`, `bowtie`, `vest`, `overalls`, `cape`
- **8 props** (+ `none`): `glasses`, `sunglasses`, `monocle`, `headphones`, `magnifier`, `coffee`, `rubberduck`, `bread`
- **Curated palettes:** `PALETTE`, `COLOR_PALETTES`, `HAT_COLORS`, `OUTFIT_COLORS`, `PROP_COLORS`
- **Deterministic generator & validator:** `duckFromSeed(seed, overrides?)` and `validateDuck(input)`

## Monorepo Layout

- `packages/core` (`duckvatar`): core SVG renderer, animated DOM mount (`duckvatar/dom`), React wrapper (`duckvatar/react`), palettes, seed generator, and JSON validator.
- `apps/website`: Duckvatar Studio website (interactive Editor with SVG/PNG/JSON export & share links, live Gallery, and Docs) configured for **Cloudflare Workers Static Assets**.
- `gallery/ducks.json`: 12 starter duck definitions validated against `validateDuck`.

## Usage

### Static SVG (`duckvatar`)

```ts
import { duckFromSeed, renderDuckSvg } from "duckvatar";

const definition = duckFromSeed("agent-42");
const svg = renderDuckSvg(definition, { size: 160, style: "soft", state: "thinking" });
```

### Live DOM (`duckvatar/dom`)

```ts
import { duckFromSeed } from "duckvatar";
import { mountDuck } from "duckvatar/dom";

const duck = mountDuck(element, {
  definition: duckFromSeed("agent-42"),
  size: 64,
  state: "working",
});
duck.update({ state: "done" });
duck.destroy();
```

### React (`duckvatar/react`)

```tsx
import { Duckvatar } from "duckvatar/react";

export function AgentStatus({
  state,
}: {
  state: "idle" | "thinking" | "working" | "waiting" | "blocked" | "done";
}) {
  return <Duckvatar seed="agent-42" state={state} variant="sticker" size={72} />;
}
```

### React Native (`duckvatar/react-native`)

Requires `react >= 18`, `react-native >= 0.72`, and `react-native-svg >= 13` (optional peer dependencies):

```tsx
import { Duckvatar } from "duckvatar/react-native";

export function AgentStatus({
  state,
}: {
  state: "idle" | "thinking" | "working" | "waiting" | "blocked" | "done";
}) {
  return <Duckvatar seed="agent-42" state={state} variant="sticker" size={72} />;
}
```

## Deploy Website to Cloudflare

The Studio website is configured for **Cloudflare Workers with Static Assets** via [apps/website/cloudflare.config.ts](apps/website/cloudflare.config.ts) and [apps/website/wrangler.config.ts](apps/website/wrangler.config.ts).

### Deploy via `cf` CLI

```bash
# 1. Authenticate once with Cloudflare
cf auth login

# 2. Preview locally on Cloudflare's workerd runtime
pnpm --filter website run preview:cf

# 3. Build and deploy to Cloudflare via cf
vp run deploy
```

### Deploy via Cloudflare Dashboard (Git Integration)

Connect the repository in **Cloudflare Workers & Pages → Create → Workers → Connect Git**, then set:

- **Build command:** `pnpm install --frozen-lockfile && vp run -r build && pnpm --filter website exec cf-wrangler build`
- **Deploy command:** `pnpm --filter website exec cf deploy --prebuilt`
- **Root directory:** `/`

## Publish `duckvatar` to npm

```bash
# Inspect the exact package tarball before publishing
pnpm run pack:check

# Run full format, lint, typecheck, test, and build gate
pnpm run ready

# Publish packages/core to npm
pnpm --filter duckvatar publish --access public
```

## Development

```bash
vp install
vp run dev          # Duckvatar Studio dev server
vp check            # format, lint, type check
vp run -r test      # core, dom, react, seed, and validator tests
vp run -r build     # build library + website
```

## License

[MIT](./LICENSE)
