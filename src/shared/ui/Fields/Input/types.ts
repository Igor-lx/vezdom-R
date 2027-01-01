import type { ComponentPropsWithRef } from "react";
import type { FieldProps, FrameProps } from "../Field/types";
export type InputProps = FieldProps<"wrapper" | "icon"> &
  Pick<FrameProps, "endIcon"> &
  ComponentPropsWithRef<"input">;
