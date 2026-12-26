import clsx from "clsx";
import { Field } from "../Field/Field";
import type { TextareaProps } from "./types";

export function Textarea({
  label,
  error,
  hint,
  id,
  className,
  classNames,
  "aria-describedby": describedBy,
  "aria-invalid": invalid,
  ...props
}: TextareaProps) {
  const field = { label, error, hint, id, classNames, invalid, describedBy };
  return (
    <Field {...field}>
      {(attributes, classes) => (
        <textarea
          {...attributes}
          {...props}
          className={clsx(classes.control, classes.area, className)}
        />
      )}
    </Field>
  );
}
