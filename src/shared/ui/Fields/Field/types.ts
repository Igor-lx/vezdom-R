import type { AriaAttributes, ReactNode } from "react";
import type { LucideIcon } from "lucide-react";
import type { ClassNames, StyleProps } from "@/shared/styles";
type FieldPart = "root" | "label" | "control" | "error" | "hint";
export type FieldProps<Extra extends string = never> = {
  label: ReactNode;
  hint?: ReactNode;
  error?: ReactNode;
  reserveMessage?: boolean;
} & StyleProps<FieldPart | Extra>;
type Attributes = {
  id: string;
  "aria-invalid": AriaAttributes["aria-invalid"];
  "aria-describedby": string | undefined;
};

export type FieldEnd =
  { endIcon?: LucideIcon; endAction?: never } | { endIcon?: never; endAction?: ReactNode };
export type FrameProps = FieldProps<"wrapper" | "icon" | "area" | "action"> & {
  endIcon?: LucideIcon;
  endAction?: ReactNode;
  id?: string;
  describedBy?: string;
  invalid?: AriaAttributes["aria-invalid"];
  children: (
    attributes: Attributes,
    classes: ClassNames<FieldPart | "wrapper" | "icon" | "area">,
  ) => ReactNode;
};
