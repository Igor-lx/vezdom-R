import type { ClassNames } from "@/shared/styles";
import type { ComponentPropsWithRef, ReactNode } from "react";
export type ButtonVariant = "primary" | "outline" | "text" | "danger";
export type ButtonProps = ComponentPropsWithRef<"button"> & {
  variant?: ButtonVariant;
  size?: "normal" | "small";
  icon?: ReactNode;
  loading?: boolean;
  classNames?: ClassNames<"root" | "label" | "icon" | "spinner" | "small" | ButtonVariant>;
};
