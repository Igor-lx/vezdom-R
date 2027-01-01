import type { AccordionProps } from "./types";
import { useId, useRef } from "react";
import { ChevronDown, X } from "lucide-react";
import { focusWithoutScroll } from "@/shared/focus";
import { useStyleMap } from "@/shared/styles";
import { Button } from "../Button";
import styles from "./Accordion.module.scss";

export function Accordion({
  items,
  heading,
  collapseAllLabel,
  multiple = false,
  onItemToggle,
  classNames,
}: AccordionProps) {
  const root = useRef<HTMLDivElement>(null);
  const groupId = useId();
  const classes = useStyleMap(styles, classNames);

  function collapseAll() {
    const group = root.current;
    if (!group) return;
    // Nested accordions own their open state and toggle events.
    for (const item of group.querySelectorAll<HTMLDetailsElement>(":scope > details[open]")) {
      item.open = false;
    }
    focusWithoutScroll(group.querySelector<HTMLElement>(":scope > details > summary"));
  }

  // A shared name lets the browser handle mutually exclusive panels and keyboard input.
  return (
    <div ref={root} className={classes.root}>
      {(heading != null || collapseAllLabel) && (
        <div className={classes.header}>
          {heading}
          {collapseAllLabel && (
            <Button
              variant="text"
              size="small"
              className={classes.collapseAll}
              icon={<X />}
              aria-label={collapseAllLabel}
              title={collapseAllLabel}
              onClick={collapseAll}
            />
          )}
        </div>
      )}
      {items.map(({ id, label, content, ref }) => (
        <details
          key={id}
          ref={ref}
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
