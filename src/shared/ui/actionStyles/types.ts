import type { ClassNames } from "@/shared/styles";

export type ActionPart = "appearance" | "root" | "disabled" | "press";
export type ActionClasses = ClassNames<ActionPart>;
export type ActionPreset = ActionClasses & { appearance: string };
