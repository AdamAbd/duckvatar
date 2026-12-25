# duckvatar

Zero-dependency Duck Detective–style animated SVG avatars in two styles (`sticker` and `soft`), with six agent states (`idle`, `thinking`, `working`, `waiting`, `blocked`, `done`), curated colour palettes, and deterministic seeding.

## Install

```bash
npm install duckvatar
# or
pnpm add duckvatar
```

## Static SVG (SSR / Node / Vanilla)

```ts
import { duckFromSeed, renderDuckSvg } from "duckvatar";

const definition = duckFromSeed("agent-42");
const svg = renderDuckSvg(definition, {
  size: 160,
  style: "sticker", // or "soft"
  state: "thinking",
});
```

## Live Animated Avatar (Vanilla DOM)

```ts
import { duckFromSeed } from "duckvatar";
import { mountDuck } from "duckvatar/dom";

const duck = mountDuck(element, {
  definition: duckFromSeed("agent-42"),
  size: 96,
  style: "sticker",
  state: "idle",
});

duck.update({ state: "working" });
duck.update({ state: "done" });

// When unmounting:
duck.destroy();
```

## React Component

Requires `react >= 18` (optional peer dependency):

```tsx
import { Duckvatar } from "duckvatar/react";

export function AgentBadge({
  state,
}: {
  state: "idle" | "thinking" | "working" | "waiting" | "blocked" | "done";
}) {
  return <Duckvatar seed="agent-42" state={state} variant="sticker" size={72} />;
}
```

## React Native Component

Requires `react >= 18`, `react-native >= 0.72`, and `react-native-svg >= 13` (optional peer dependencies):

```tsx
import { Duckvatar } from "duckvatar/react-native";

export function AgentBadge({
  state,
}: {
  state: "idle" | "thinking" | "working" | "waiting" | "blocked" | "done";
}) {
  return <Duckvatar seed="agent-42" state={state} variant="sticker" size={72} />;
}
```

## JSON Validation

```ts
import { validateDuck } from "duckvatar";

const result = validateDuck(JSON.parse(rawJson));
if (result.ok) {
  console.log(result.value);
}
```

## Variations

- **4 bodies:** `white`, `mallard`, `yellow`, `brown`
- **8 hats** (+ `none`): `beanie`, `bucket`, `deerstalker`, `fedora`, `beret`, `cap`, `crown`, `chef`
- **8 outfits** (+ `none`): `scarf`, `sweater`, `trench`, `hoodie`, `bowtie`, `vest`, `overalls`, `cape`
- **8 props** (+ `none`): `glasses`, `sunglasses`, `monocle`, `headphones`, `magnifier`, `coffee`, `rubberduck`, `bread`
- **6 agent states:** `idle`, `thinking`, `working`, `waiting`, `blocked`, `done`

## License

MIT
