import clsx from "clsx";
import { Field } from "../Field/Field";
import type { InputProps } from "./types";

export function Input({
  label,
  error,
  hint,
  reserveMessage,
  id,
  className,
  classNames,
  endIcon,
  endAction,
  "aria-describedby": describedBy,
  "aria-invalid": invalid,
  ...props
}: InputProps) {
  const field = { label, error, hint, reserveMessage, id, classNames, invalid, describedBy };
  return (
    <Field {...field} endIcon={endIcon} endAction={endAction}>
      {(attributes, classes) => (
        <input {...attributes} {...props} className={clsx(classes.control, className)} />
      )}
    </Field>
  );
}
