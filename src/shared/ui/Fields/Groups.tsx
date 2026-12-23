import { useMemo } from "react";
import { useStyleMap } from "@/shared/styles";
import { Checkbox, Radio } from "./Choice";
import type { CheckboxGroupProps, ChoiceValue, GroupProps, RadioGroupProps } from "./types";
import styles from "./Groups.module.scss";

type OptionsProps<T extends ChoiceValue> = GroupProps<T> & {
  type: "checkbox" | "radio";
  selected: (key: T) => boolean;
  onSelect: (key: T) => void;
};

function Options<T extends ChoiceValue>({
  type,
  options,
  legend,
  name,
  disabled,
  selected,
  onSelect,
  classNames,
}: OptionsProps<T>) {
  const classes = useStyleMap(styles, classNames);
  const Control = type === "checkbox" ? Checkbox : Radio;
  const parts = useMemo(
    () =>
      classNames
        ? { root: classes.option, control: classes.control, label: classes.label }
        : undefined,
    [classNames, classes],
  );
  return (
    <fieldset className={classes.root} disabled={disabled}>
      <legend className={classes.legend}>{legend}</legend>
      {options.map(({ value, label, disabled: locked }) => (
        <Control
          key={typeof value + ":" + value}
          name={name}
          value={value}
          label={label}
          classNames={parts}
          disabled={locked}
          checked={selected(value)}
          onChange={() => onSelect(value)}
        />
      ))}
    </fieldset>
  );
}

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

export function RadioGroup<T extends ChoiceValue>({
  value,
  onChange,
  ...props
}: RadioGroupProps<T>) {
  return <Options {...props} type="radio" selected={(key) => key === value} onSelect={onChange} />;
}
