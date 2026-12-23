import { useMemo } from "react";
import { Options } from "../Options/Options";
import type { ChoiceValue } from "../Options/types";
import type { CheckboxGroupProps } from "./types";

export function CheckboxGroup<T extends ChoiceValue>({
  value,
  onChange,
  ...props
}: CheckboxGroupProps<T>) {
  const selected = useMemo(() => new Set(value), [value]);
  function toggle(key: T) {
    onChange(selected.has(key) ? value.filter((v) => v !== key) : [...value, key]);
  }
  return (
    <Options {...props} type="checkbox" selected={(key) => selected.has(key)} onSelect={toggle} />
  );
}
