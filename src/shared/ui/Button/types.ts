import type { ActionPart, ActionPreset } from "../actionStyles/types";
import type { StyleProps } from "@/shared/styles";
import type { ComponentPropsWithRef, ReactNode } from "react";
export type ButtonVariant = "primary" | "outline" | "text" | "danger";
export type ButtonPresets = Record<ButtonVariant, ActionPreset & { small?: string }>;
export type ButtonSize = "normal" | "small";
export type ButtonProps = ComponentPropsWithRef<"button"> & {
  variant?: ButtonVariant;
  size?: ButtonSize;
  icon?: ReactNode;
  loading?: boolean;
} & StyleProps<ActionPart | "small" | "label" | "icon" | "spinner" | ButtonVariant>;
