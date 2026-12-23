import type { ReactNode } from "react";
import type { StyleProps } from "@/shared/styles";

export type DropdownProps = {
  label: ReactNode;
  "aria-label"?: string;
  children: ReactNode;
  disabled?: boolean;
  icon?: ReactNode;
} & StyleProps<"root" | "trigger" | "label" | "icon" | "arrow" | "options">;
