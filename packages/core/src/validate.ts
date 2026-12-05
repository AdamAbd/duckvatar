import { BODIES, HATS, OUTFITS, PROPS } from "./types.ts";
import type { DuckDefinition } from "./types.ts";

export type ValidationResult =
  | { readonly ok: true; readonly value: DuckDefinition }
  | { readonly ok: false; readonly errors: ReadonlyArray<string> };

const HEX_COLOR = /^#(?:[\da-f]{3}|[\da-f]{6})$/i;

function matchOneOf<T extends string>(list: ReadonlyArray<T>, value: unknown): T | undefined {
  return typeof value === "string" ? list.find((item) => item === value) : undefined;
}

function validateColor(field: string, value: unknown, errors: Array<string>): string | undefined {
  if (value === undefined) {
    return undefined;
  }
  if (typeof value !== "string" || !HEX_COLOR.test(value)) {
    errors.push(`${field} must be a hex colour like "#d9534f"`);
    return undefined;
  }
  return value;
}

/** Validate an untrusted JSON value as a DuckDefinition. */
export function validateDuck(input: unknown): ValidationResult {
  if (typeof input !== "object" || input === null || Array.isArray(input)) {
    return { ok: false, errors: ["Definition must be a JSON object"] };
  }

  const fields = new Map<string, unknown>(Object.entries(input));
  const errors: Array<string> = [];
  const body = matchOneOf(BODIES, fields.get("body"));
  const hat = matchOneOf(HATS, fields.get("hat"));
  const outfit = matchOneOf(OUTFITS, fields.get("outfit"));
  const rawProp = fields.get("prop");
  const prop = rawProp === undefined ? "none" : matchOneOf(PROPS, rawProp);

  if (!body) {
    errors.push(`body must be one of: ${BODIES.join(", ")}`);
  }
  if (!hat) {
    errors.push(`hat must be one of: ${HATS.join(", ")}`);
  }
  if (!outfit) {
    errors.push(`outfit must be one of: ${OUTFITS.join(", ")}`);
  }
  if (!prop) {
    errors.push(`prop must be one of: ${PROPS.join(", ")}`);
  }

  const hatColor = validateColor("hatColor", fields.get("hatColor"), errors);
  const outfitColor = validateColor("outfitColor", fields.get("outfitColor"), errors);
  const propColor = validateColor("propColor", fields.get("propColor"), errors);

  if (errors.length > 0 || !body || !hat || !outfit || !prop) {
    return { ok: false, errors };
  }

  const value: DuckDefinition = { body, hat, outfit, prop };
  if (hatColor !== undefined) {
    value.hatColor = hatColor;
  }
  if (outfitColor !== undefined) {
    value.outfitColor = outfitColor;
  }
  if (propColor !== undefined) {
    value.propColor = propColor;
  }

  return { ok: true, value };
}
