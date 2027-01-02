import type { DropdownProps } from "./types";
import { useId, useMemo } from "react";
import { ChevronDown } from "lucide-react";
import { useStyleMap } from "@/shared/styles";
import { Button } from "../Button";
import { useDropdown } from "./useDropdown";
import styles from "./Dropdown.module.scss";

// Disclosure for actions and links. Forms use the native Select.
export function Dropdown({
  label,
  children,
  disabled = false,
  icon,
  classNames,
  triggerClassNames,
  onOpenChange,
  "aria-label": ariaLabel,
}: DropdownProps) {
  const id = useId();
  const classes = useStyleMap(styles, classNames);
  const triggerDefaults = useMemo(
    () => ({ label: classes.label, icon: classes.icon }),
    [classes.label, classes.icon],
  );
  const buttonParts = useStyleMap(triggerDefaults, triggerClassNames);
  const { root, trigger, events, open, toggle, close } = useDropdown(disabled, onOpenChange);
  return (
    <div ref={root} className={classes.root} {...events}>
      <Button
        ref={trigger}
        variant="outline"
        size="small"
        icon={icon}
        disabled={disabled}
        aria-label={ariaLabel}
        aria-controls={id}
        aria-expanded={open}
        onClick={toggle}
        className={classes.trigger}
        classNames={buttonParts}
      >
        {label}
        <ChevronDown className={classes.arrow} aria-hidden="true" />
      </Button>
      <div
        id={id}
        className={classes.options}
        tabIndex={-1}
        hidden={!open}
        onClick={(event) => {
          if (!(event.target instanceof Element)) return;
          const action = event.target.closest("button,a");
          if (action && !action.matches(':disabled, [aria-disabled="true"]')) close();
        }}
      >
        {children}
      </div>
    </div>
  );
}
