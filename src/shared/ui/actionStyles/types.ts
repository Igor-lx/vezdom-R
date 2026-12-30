import type { ClassNames } from "@/shared/styles";

export type ActionPart = "appearance" | "root" | "disabled" | "press";
export type ActionClasses<Extra extends string = never> = ClassNames<ActionPart | Extra>;
export type ActionPreset = ActionClasses & { appearance: string };
