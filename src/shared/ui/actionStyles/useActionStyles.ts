import { useStyleMap } from "@/shared/styles";
import type { ActionClasses, ActionPreset } from "./types";

// A complete appearance replaces the default. A partial map decorates it.
export function useActionStyles(preset: ActionPreset, overrides?: ActionClasses) {
  const base = overrides?.appearance ? overrides : preset;
  return useStyleMap(base, base === overrides ? undefined : overrides);
}
