import { ChevronDown } from "lucide-react";
import clsx from "clsx";
import { Field } from "../Field/Field";
import type { SelectProps } from "./types";

export function Select({
  label,
  error,
  hint,
  id,
  className,
  classNames,
  "aria-describedby": describedBy,
  ...props
}: SelectProps) {
  return (
    <Field {...{ label, error, hint, id, classNames, describedBy }}>
      {(attributes, classes) => (
        <div className={classes.wrapper}>
          <select {...attributes} {...props} className={clsx(classes.control, className)} />
          <ChevronDown className={classes.icon} aria-hidden="true" />
        </div>
      )}
    </Field>
  );
}
