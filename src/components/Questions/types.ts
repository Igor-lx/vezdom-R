import type { StyleProps } from "@/shared/styles";
import type { AccordionProps } from "@/shared/ui";
import type { TermKey } from "@/shared/i18n/types";

type TopicFromAnswer<Key> = Key extends `faq.${infer Topic}.answer` ? Topic : never;
type QuestionTopic = TopicFromAnswer<TermKey>;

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
  topics?: readonly QuestionTopic[];
  items?: AccordionProps["items"];
};
