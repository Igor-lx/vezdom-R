import { ChevronDown } from "lucide-react";
import clsx from "clsx";
import { Field } from "./Field";
import type { InputProps, TextareaProps, SelectProps } from "./types";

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
