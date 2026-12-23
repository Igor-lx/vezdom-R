import type { StyleProps } from "@/shared/styles";
import type { ComponentPropsWithRef, ReactNode } from "react";
export type ButtonVariant = "primary" | "outline" | "text" | "danger";
export type ButtonSize = "normal" | "small";
export type ButtonProps = ComponentPropsWithRef<"button"> & {
  variant?: ButtonVariant;
  size?: ButtonSize;
  icon?: ReactNode;
  loading?: boolean;
} & StyleProps<"root" | "label" | "icon" | "spinner" | "small" | ButtonVariant>;
