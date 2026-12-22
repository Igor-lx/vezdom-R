import type { ComponentPropsWithRef, ReactNode } from "react";
export type ButtonVariant = "primary" | "outline" | "text" | "danger";
export type ButtonProps = ComponentPropsWithRef<"button"> & {
  variant?: ButtonVariant;
  size?: "normal" | "small";
  icon?: ReactNode;
  loading?: boolean;
  classNames?: Partial<Record<"root" | "label" | "icon", string>>;
};
