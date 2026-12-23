import type { ReactNode } from "react";
import type { StyleProps } from "@/shared/styles";

export type AccordionItem = { id: string; label: ReactNode; content: ReactNode };
export type AccordionProps = {
  items: readonly AccordionItem[];
  multiple?: boolean;
  onItemToggle?: (id: string, open: boolean) => void;
} & StyleProps<"root" | "item" | "summary" | "icon" | "content">;
