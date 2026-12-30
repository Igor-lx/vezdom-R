import { useMemo } from "react";
import { mergeStyleMaps } from "./mergeStyleMaps";
import type { ClassNames } from "./types";

// A CSS module is already a stable map. Only allocate a merged map for overrides.
export function useStyleMap<Part extends string>(
  base: ClassNames<string>,
  overrides?: ClassNames<Part>,
): ClassNames<Part> {
  return useMemo(() => (overrides ? mergeStyleMaps(base, overrides) : base), [base, overrides]);
}

// A stable part map prevents unnecessary merges when its owner renders for another reason.
export function useRootClass(root?: string) {
  return useMemo(() => ({ root }), [root]);
}
