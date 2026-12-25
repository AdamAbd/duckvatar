import { useMemo } from "react";
import { duckFromSeed } from "./seed.ts";
import type { DuckDefinition } from "./types.ts";

export const DEFAULT_DUCK: DuckDefinition = {
  body: "white",
  hat: "none",
  outfit: "none",
  prop: "none",
};

/** Resolve a duck definition from `seed` and optional `definition` overrides, memoized by field. */
export function useResolvedDuckDefinition(
  definition: DuckDefinition | undefined,
  seed: string | number | undefined,
): DuckDefinition {
  const body = definition?.body;
  const hat = definition?.hat;
  const outfit = definition?.outfit;
  const prop = definition?.prop;
  const hatColor = definition?.hatColor;
  const outfitColor = definition?.outfitColor;
  const propColor = definition?.propColor;

  return useMemo<DuckDefinition>(() => {
    if (seed !== undefined) {
      const overrides: Partial<DuckDefinition> = {};
      if (body !== undefined) {
        overrides.body = body;
      }
      if (hat !== undefined) {
        overrides.hat = hat;
      }
      if (outfit !== undefined) {
        overrides.outfit = outfit;
      }
      if (prop !== undefined) {
        overrides.prop = prop;
      }
      if (hatColor !== undefined) {
        overrides.hatColor = hatColor;
      }
      if (outfitColor !== undefined) {
        overrides.outfitColor = outfitColor;
      }
      if (propColor !== undefined) {
        overrides.propColor = propColor;
      }
      return duckFromSeed(seed, overrides);
    }

    if (body !== undefined && hat !== undefined && outfit !== undefined) {
      const next: DuckDefinition = { body, hat, outfit };
      if (prop !== undefined) {
        next.prop = prop;
      }
      if (hatColor !== undefined) {
        next.hatColor = hatColor;
      }
      if (outfitColor !== undefined) {
        next.outfitColor = outfitColor;
      }
      if (propColor !== undefined) {
        next.propColor = propColor;
      }
      return next;
    }

    return DEFAULT_DUCK;
  }, [seed, body, hat, outfit, prop, hatColor, outfitColor, propColor]);
}
