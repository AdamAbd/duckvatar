import { createElement, useEffect, useMemo, useRef, useState } from "react";
import type { CSSProperties, ReactElement } from "react";
import { mountDuck } from "./dom.ts";
import type { MountedDuck } from "./dom.ts";
import type { DuckStyle } from "./parts.ts";
import { duckFromSeed } from "./seed.ts";
import type { DuckDefinition, DuckState } from "./types.ts";

export interface DuckvatarProps {
  /** Explicit duck definition. When omitted, `seed` generates one deterministically. */
  definition?: DuckDefinition;
  /** Deterministic seed string or number. Combined with `definition` as overrides when both are provided. */
  seed?: string | number;
  /** Animated agent state. Defaults to `"idle"`. */
  state?: DuckState;
  /** Visual rendering style: `"sticker"` (outlined paper sticker) or `"soft"` (3D gradient). Defaults to `"sticker"`. */
  variant?: DuckStyle;
  /** Width in CSS pixels. Defaults to `220`. */
  size?: number;
  /** Force still poses (`true`) or live animation (`false`). Defaults to the OS preference. */
  reducedMotion?: boolean;
  /** Optional class name applied to the wrapper element. */
  className?: string;
  /** Optional inline styles applied to the wrapper element. */
  style?: CSSProperties;
}

const DEFAULT_DUCK: DuckDefinition = {
  body: "white",
  hat: "none",
  outfit: "none",
  prop: "none",
};

/** React wrapper around `mountDuck` that transitions smoothly across state changes. */
export function Duckvatar(props: DuckvatarProps): ReactElement {
  const {
    definition,
    seed,
    state = "idle",
    variant = "sticker",
    size = 220,
    reducedMotion,
    className,
    style,
  } = props;

  const [host, setHost] = useState<HTMLSpanElement | null>(null);
  const mountedRef = useRef<MountedDuck | null>(null);

  // Memoize by individual fields so inline object literals do not trigger unnecessary redraws.
  const body = definition?.body;
  const hat = definition?.hat;
  const outfit = definition?.outfit;
  const prop = definition?.prop;
  const hatColor = definition?.hatColor;
  const outfitColor = definition?.outfitColor;
  const propColor = definition?.propColor;

  const resolvedDefinition = useMemo<DuckDefinition>(() => {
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

  useEffect(() => {
    if (!host) {
      return;
    }
    if (!mountedRef.current) {
      mountedRef.current = mountDuck(host, {
        definition: resolvedDefinition,
        state,
        style: variant,
        size,
        reducedMotion,
      });
      return;
    }
    mountedRef.current.update({
      definition: resolvedDefinition,
      state,
      style: variant,
      size,
      reducedMotion,
    });
  }, [host, resolvedDefinition, state, variant, size, reducedMotion]);

  useEffect(
    () => () => {
      mountedRef.current?.destroy();
      mountedRef.current = null;
    },
    [host],
  );

  const wrapperStyle: CSSProperties = {
    display: "inline-flex",
    lineHeight: 0,
    ...style,
  };

  return createElement("span", {
    ref: setHost,
    className,
    style: wrapperStyle,
  });
}
