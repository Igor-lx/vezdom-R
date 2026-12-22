import type { ReactNode } from "react";
import { Radio, Checkbox } from "./Fields";
import s from "./Fields.module.scss";

// Adapted from Components/03_Input Elements. Keep the original value type.
type Choice = string | number;
type GroupProps<T extends Choice> = {
  legend: ReactNode;
  name: string;
  disabled?: boolean;
  options: readonly { value: T; label: ReactNode; disabled?: boolean }[];
};
export function CheckboxGroup<T extends Choice>({
  name,
  options,
  legend,
  disabled,
  value,
  onChange,
}: GroupProps<T> & { value: readonly T[]; onChange: (next: T[]) => void }) {
  const toggle = (key: T) =>
    onChange(value.includes(key) ? value.filter((v) => v !== key) : [...value, key]);
  return (
    <fieldset className={s.group} disabled={disabled}>
      <legend>{legend}</legend>
      {options.map((opt) => (
        <Checkbox
          key={opt.value}
          label={opt.label}
          name={name}
          disabled={opt.disabled}
          value={opt.value}
          checked={value.includes(opt.value)}
          onChange={() => toggle(opt.value)}
        />
      ))}
    </fieldset>
  );
}
export function RadioGroup<T extends Choice>({
  name,
  options,
  legend,
  disabled,
  value,
  onChange,
}: GroupProps<T> & { value: T; onChange: (next: T) => void }) {
  return (
    <fieldset className={s.group} disabled={disabled}>
      <legend>{legend}</legend>
      {options.map((opt) => (
        <Radio
          key={opt.value}
          label={opt.label}
          name={name}
          disabled={opt.disabled}
          value={opt.value}
          checked={opt.value === value}
          onChange={() => onChange(opt.value)}
        />
      ))}
    </fieldset>
  );
}
