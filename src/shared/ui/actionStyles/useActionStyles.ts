import { useStyleMap } from "@/shared/styles";
import { BUTTON_PRESS_ENABLED } from "@/shared/config/tuning/controls";
import type { ActionClasses, ActionPreset } from "./types";

// A complete appearance replaces the default. A partial map decorates it.
export function useActionStyles<Extra extends string>(
  preset: ActionPreset,
  overrides?: ActionClasses<Extra>,
): ActionClasses<Extra> {
  const base = overrides?.appearance ? overrides : preset;
  return useStyleMap(base, base === overrides ? undefined : overrides);
}

// Changing appearance must not remove the native button's press feedback.
export function pressClass(classes: ActionClasses, preset: ActionPreset) {
  return BUTTON_PRESS_ENABLED ? (classes.press ?? preset.press) : undefined;
}
