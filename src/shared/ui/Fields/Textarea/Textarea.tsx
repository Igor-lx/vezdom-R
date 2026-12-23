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
  ...props
}: TextareaProps) {
  return (
    <Field {...{ label, error, hint, id, classNames, describedBy }}>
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
