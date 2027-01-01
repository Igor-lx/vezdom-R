import type { ReactNode, Ref } from "react";
import type { StyleProps } from "@/shared/styles";

export type AccordionItem = {
  id: string;
  label: ReactNode;
  content: ReactNode;
  ref?: Ref<HTMLDetailsElement>;
};
export type AccordionProps = {
  items: readonly AccordionItem[];
  heading?: ReactNode;
  collapseAllLabel?: string;
  multiple?: boolean;
  onItemToggle?: (id: string, open: boolean) => void;
} & StyleProps<"root" | "header" | "collapseAll" | "item" | "summary" | "icon" | "content">;
