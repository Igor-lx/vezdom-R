import { useId, useMemo, type ReactNode } from "react";
import { ChevronDown } from "lucide-react";
import { useStyleMap, type ClassNames } from "@/shared/styles";
import { Button } from "../Button";
import { useDropdown } from "./useDropdown";
import styles from "./Dropdown.module.scss";

export type DropdownProps = {
  label: ReactNode;
  "aria-label"?: string;
  children: ReactNode;
  disabled?: boolean;
  icon?: ReactNode;
  classNames?: ClassNames<"root" | "trigger" | "label" | "icon" | "arrow" | "options">;
};

// Disclosure for actions and links. Forms use the native Select.
export function Dropdown({
  label,
  children,
  disabled = false,
  icon,
  classNames,
  "aria-label": ariaLabel,
}: DropdownProps) {
  const id = useId();
  const classes = useStyleMap(styles, classNames);
  const buttonParts = useMemo(
    () => ({ label: classes.label, icon: classes.icon }),
    [classes.label, classes.icon],
  );
  const { root, trigger, events, open, toggle, close } = useDropdown(disabled);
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
        hidden={!open}
        onClick={(event) => {
          if (!(event.target instanceof Element)) return;
          const action = event.target.closest("button,a");
          if (action && action.getAttribute("aria-disabled") !== "true") close();
        }}
      >
        {children}
      </div>
    </div>
  );
}
