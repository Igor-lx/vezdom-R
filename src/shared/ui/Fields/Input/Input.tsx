import clsx from "clsx";
import { Field } from "../Field/Field";
import type { InputProps } from "./types";

export function Input({
  label,
  error,
  hint,
  id,
  className,
  classNames,
  "aria-describedby": describedBy,
  ...props
}: InputProps) {
  return (
    <Field {...{ label, error, hint, id, classNames, describedBy }}>
      {(attributes, classes) => (
        <input {...attributes} {...props} className={clsx(classes.control, className)} />
      )}
    </Field>
  );
}
