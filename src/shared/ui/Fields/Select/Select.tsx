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
    <Field {...field} endIcon={ChevronDown}>
      {(attributes, classes) => (
        <select {...attributes} {...props} className={clsx(classes.control, className)} />
      )}
    </Field>
  );
}
