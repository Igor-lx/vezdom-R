import { useMemo } from "react";
import { mergeStyleMaps } from "./mergeStyleMaps";

export type ClassNames<Part extends string> = Partial<Record<Part, string>>;

// A CSS module is already a stable map. Only allocate a merged map for overrides.
export function useStyleMap(base: Record<string, string>, overrides?: ClassNames<string>) {
  return useMemo(() => (overrides ? mergeStyleMaps(base, overrides) : base), [base, overrides]);
}
