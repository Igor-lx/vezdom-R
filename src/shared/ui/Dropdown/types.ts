import type { ButtonProps } from "../Button";
import type { ReactNode } from "react";
import type { StyleProps } from "@/shared/styles";

export type OpenChangeHandler = (open: boolean) => void;
export type DropdownProps = {
  onOpenChange?: OpenChangeHandler;
  triggerClassNames?: ButtonProps["classNames"];
  label: ReactNode;
  "aria-label"?: string;
  children: ReactNode;
  disabled?: boolean;
  icon?: ReactNode;
} & StyleProps<"root" | "trigger" | "label" | "icon" | "arrow" | "options">;
