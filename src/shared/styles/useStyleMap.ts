import { useMemo } from "react";
import { mergeStyleMaps } from "./mergeStyleMaps";
import type { ClassNames } from "./types";

// A CSS module is already a stable map. Only allocate a merged map for overrides.
export function useStyleMap(base: ClassNames<string>, overrides?: ClassNames<string>) {
  return useMemo(() => (overrides ? mergeStyleMaps(base, overrides) : base), [base, overrides]);
}
