import type { ComponentPropsWithRef, ReactNode } from "react";
import type { StyleProps } from "@/shared/styles";

export type FilePickerProps = StyleProps<"root" | "input"> &
  Omit<
    ComponentPropsWithRef<"input">,
    "type" | "value" | "defaultValue" | "multiple" | "onChange" | "children"
  > & {
    children: ReactNode;
    onPick: (file: File) => void;
  };
