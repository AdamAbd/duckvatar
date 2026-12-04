import { COLOR_PALETTES, HAT_COLORS, OUTFIT_COLORS, PALETTE, PROP_COLORS } from "./palette.ts";
import { BODIES, HATS, OUTFITS, PROPS } from "./types.ts";
import type { BodyId, DuckDefinition } from "./types.ts";

/** FNV-1a 32-bit hash for stable string/number seeding. */
function hashSeed(seed: string | number): number {
  const input = String(seed);
  let hash = 2_166_136_261;
  for (let i = 0; i < input.length; i += 1) {
    hash ^= input.charCodeAt(i);
    hash = Math.imul(hash, 16_777_619);
  }
  return hash >>> 0;
}

/** Deterministic Mulberry32 PRNG returning numbers in [0, 1). */
function createRng(seed: string | number): () => number {
  let state = hashSeed(seed) || 1;
  return () => {
    state = (state + 0x6d_2b_79_f5) | 0;
    let t = Math.imul(state ^ (state >>> 15), 1 | state);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4_294_967_296;
  };
}

function pick<T>(rng: () => number, items: ReadonlyArray<T>): T {
  return items[Math.floor(rng() * items.length)];
}

const AVOID_HAT_BY_BODY: Partial<Record<BodyId, ReadonlySet<string>>> = {
  mallard: new Set([PALETTE.sage, PALETTE.pine]),
  yellow: new Set([PALETTE.mustard, PALETTE.ochre]),
  brown: new Set([PALETTE.trench, PALETTE.camel]),
};

const AVOID_OUTFIT_BY_BODY: Partial<Record<BodyId, ReadonlySet<string>>> = {
  yellow: new Set([PALETTE.mustard, PALETTE.ochre]),
  brown: new Set([PALETTE.trench]),
};

/**
 * Deterministically generate a harmonious duck avatar definition from any string or number seed.
 * Optional overrides can pin specific parts or colours while the seed decides the rest.
 */
export function duckFromSeed(
  seed: string | number,
  overrides: Partial<DuckDefinition> = {},
): DuckDefinition {
  const rng = createRng(seed);

  const body = overrides.body ?? pick(rng, BODIES);
  const wearableHats = HATS.slice(1);
  const wearableOutfits = OUTFITS.slice(1);
  const wearableProps = PROPS.slice(1);

  const hat = overrides.hat ?? (rng() < 0.14 ? "none" : pick(rng, wearableHats));
  const outfit = overrides.outfit ?? (rng() < 0.14 ? "none" : pick(rng, wearableOutfits));
  const prop = overrides.prop ?? (rng() < 0.25 ? "none" : pick(rng, wearableProps));

  // Blend curated schemes (65%) with individual colour sampling (35%) for lively variety.
  const scheme = pick(rng, COLOR_PALETTES);
  const useScheme = rng() < 0.65;

  const avoidHat = AVOID_HAT_BY_BODY[body];
  const validHats = HAT_COLORS.filter((c) => !avoidHat?.has(c));
  const hatColor =
    overrides.hatColor ??
    (hat === "crown"
      ? PALETTE.mustard
      : useScheme && !avoidHat?.has(scheme.hatColor)
        ? scheme.hatColor
        : pick(rng, validHats));

  const avoidOutfit = AVOID_OUTFIT_BY_BODY[body];
  const validOutfits = OUTFIT_COLORS.filter((c) => c !== hatColor && !avoidOutfit?.has(c));
  const outfitColor =
    overrides.outfitColor ??
    (useScheme && scheme.outfitColor !== hatColor && !avoidOutfit?.has(scheme.outfitColor)
      ? scheme.outfitColor
      : pick(rng, validOutfits));

  const validProps = PROP_COLORS.filter((c) => c !== outfitColor);
  const propColor = overrides.propColor ?? (useScheme ? scheme.propColor : pick(rng, validProps));

  return {
    body,
    hat,
    outfit,
    prop,
    hatColor,
    outfitColor,
    propColor,
  };
}
