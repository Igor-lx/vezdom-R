import { useId, type ReactNode } from "react";
import { ChevronDown } from "lucide-react";
import { useStyleMap, type ClassNames } from "@/shared/styles";
import styles from "./Accordion.module.scss";

export type AccordionItem = { id: string; label: ReactNode; content: ReactNode };
export type AccordionProps = {
  items: readonly AccordionItem[];
  multiple?: boolean;
  classNames?: ClassNames<"root" | "item" | "summary" | "icon" | "content">;
};

export function Accordion({ items, multiple = false, classNames }: AccordionProps) {
  const groupId = useId();
  const classes = useStyleMap(styles, classNames);
  // A shared name lets the browser handle mutually exclusive panels and keyboard input.
  return (
    <div className={classes.root}>
      {items.map(({ id, label, content }) => (
        <details key={id} name={multiple ? undefined : groupId} className={classes.item}>
          <summary className={classes.summary}>
            {label}
            <ChevronDown className={classes.icon} aria-hidden="true" />
          </summary>
          <div className={classes.content}>{content}</div>
        </details>
      ))}
    </div>
  );
}
