import { useId, type ComponentPropsWithRef, type ReactNode } from "react";
import { ChevronDown } from "lucide-react";
import clsx from "clsx";
import s from "./Fields.module.scss";

type DescribedField = { label: ReactNode; error?: string; hint?: string };
type Parts = { id: string; "aria-invalid": boolean; "aria-describedby": string | undefined };

function Field({
  id,
  label,
  error,
  hint,
  children,
}: { id: string; children: (parts: Parts) => ReactNode } & DescribedField) {
  const message = error || hint;
  return (
    <div className={s.field}>
      <label htmlFor={id}>{label}</label>
      {children({
        id,
        "aria-invalid": Boolean(error),
        "aria-describedby": message ? id + "-note" : undefined,
      })}
      {message && (
        <small
          id={id + "-note"}
          className={error ? s.error : s.hint}
          role={error ? "alert" : undefined}
        >
          {message}
        </small>
      )}
    </div>
  );
}

export function Input({
  label,
  error,
  hint,
  id,
  className,
  ...props
}: DescribedField & ComponentPropsWithRef<"input">) {
  const uid = useId();
  return (
    <Field {...{ label, error, hint }} id={id ?? uid}>
      {(parts) => <input {...parts} {...props} className={clsx(s.control, className)} />}
    </Field>
  );
}
export function Textarea({
  label,
  error,
  hint,
  id,
  className,
  ...props
}: DescribedField & ComponentPropsWithRef<"textarea">) {
  const uid = useId();
  return (
    <Field {...{ label, error, hint }} id={id ?? uid}>
      {(parts) => <textarea {...parts} {...props} className={clsx(s.control, s.area, className)} />}
    </Field>
  );
}

export function Select({
  label,
  error,
  hint,
  id,
  className,
  ...props
}: DescribedField & Omit<ComponentPropsWithRef<"select">, "multiple" | "size">) {
  const uid = useId();
  return (
    <Field {...{ label, error, hint }} id={id ?? uid}>
      {(parts) => (
        <div className={s.select}>
          <select {...parts} {...props} className={clsx(s.control, className)} />
          <ChevronDown aria-hidden="true" />
        </div>
      )}
    </Field>
  );
}

type ChoiceProps = Omit<ComponentPropsWithRef<"input">, "type" | "children"> & { label: ReactNode };
function Choice({ label, className, ...props }: ChoiceProps & { type: "checkbox" | "radio" }) {
  return (
    <label className={clsx(s.choice, className)}>
      <input {...props} />
      <span>{label}</span>
    </label>
  );
}
export function Checkbox(props: ChoiceProps) {
  return <Choice {...props} type="checkbox" />;
}
export function Radio(props: ChoiceProps) {
  return <Choice {...props} type="radio" />;
}
