import { ChevronDown } from "lucide-react";
import clsx from "clsx";
import { Field } from "../Field/Field";
import type { SelectProps } from "./types";

export function Select({
  label,
  error,
  hint,
  reserveMessage,
  id,
  className,
  classNames,
  "aria-describedby": describedBy,
  "aria-invalid": invalid,
  ...props
}: SelectProps) {
  const field = { label, error, hint, reserveMessage, id, classNames, invalid, describedBy };
  return (
    <Field {...field}>
      {(attributes, classes) => (
        <div className={classes.wrapper}>
          <select {...attributes} {...props} className={clsx(classes.control, className)} />
          <ChevronDown className={classes.icon} aria-hidden="true" />
        </div>
      )}
    </Field>
  );
}
