import type { StyleProps } from "@/shared/styles";
import type { AccordionProps } from "@/shared/ui";

export type QuestionsProps = StyleProps<
  | "root"
  | "title"
  | "contact"
  | "description"
  | "support"
  | "accordion"
  | "accordionHeader"
  | "collapseAll"
  | "item"
  | "summary"
  | "content"
  | "icon"
> & {
  id?: string;
  items?: AccordionProps["items"];
};
