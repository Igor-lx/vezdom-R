import type { ComponentPropsWithRef, ReactNode } from "react";
import type { StyleProps } from "@/shared/styles";

export type ChoiceProps = Omit<ComponentPropsWithRef<"input">, "type" | "children"> & {
  label: ReactNode;
} & StyleProps<"root" | "control" | "label">;

export type ControlProps = ChoiceProps & { type: "checkbox" | "radio" };
