import type { ComponentPropsWithRef } from "react";
import type { FieldProps } from "../Field/types";
export type SelectProps = FieldProps<"wrapper" | "icon"> &
  Omit<ComponentPropsWithRef<"select">, "multiple" | "size">;
