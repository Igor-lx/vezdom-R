import type { AccordionProps } from "./types";
import { useId } from "react";
import { ChevronDown } from "lucide-react";
import { useStyleMap } from "@/shared/styles";
import styles from "./Accordion.module.scss";

export function Accordion({ items, multiple = false, onItemToggle, classNames }: AccordionProps) {
  const groupId = useId();
  const classes = useStyleMap(styles, classNames);
  // A shared name lets the browser handle mutually exclusive panels and keyboard input.
  return (
    <div className={classes.root}>
      {items.map(({ id, label, content }) => (
        <details
          key={id}
          name={multiple ? undefined : groupId}
          className={classes.item}
          onToggle={(event) => {
            if (event.target === event.currentTarget) onItemToggle?.(id, event.currentTarget.open);
          }}
        >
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
