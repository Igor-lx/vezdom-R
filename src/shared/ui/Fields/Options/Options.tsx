import { useMemo } from "react";
import { useStyleMap } from "@/shared/styles";
import { Checkbox } from "../Checkbox/Checkbox";
import { Radio } from "../Radio/Radio";
import type { OptionsProps, ChoiceValue } from "./types";
import styles from "./Options.module.scss";

export function Options<T extends ChoiceValue>({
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
      classes.option || classes.control || classes.label
        ? { root: classes.option, control: classes.control, label: classes.label }
        : undefined,
    [classes.option, classes.control, classes.label],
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
