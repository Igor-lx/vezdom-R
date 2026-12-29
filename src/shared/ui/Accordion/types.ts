import type { ReactNode } from "react";
import type { StyleProps } from "@/shared/styles";

export type AccordionItem = { id: string; label: ReactNode; content: ReactNode };
export type AccordionProps = {
  items: readonly AccordionItem[];
  heading?: ReactNode;
  collapseAllLabel?: string;
  multiple?: boolean;
  onItemToggle?: (id: string, open: boolean) => void;
} & StyleProps<"root" | "header" | "collapseAll" | "item" | "summary" | "icon" | "content">;
