import type { ComponentPropsWithRef } from "react";
import type { FieldProps, FieldEnd } from "../Field/types";
export type InputProps = FieldProps<"wrapper" | "icon" | "action"> &
  FieldEnd &
  ComponentPropsWithRef<"input">;
