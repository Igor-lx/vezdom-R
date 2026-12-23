import clsx from "clsx";
import { useStyleMap } from "@/shared/styles";
import type { ChoiceProps } from "./types";
import styles from "./Choice.module.scss";

function Choice({
  label,
  className,
  classNames,
  ...props
}: ChoiceProps & { type: "checkbox" | "radio" }) {
  const classes = useStyleMap(styles, classNames);
  return (
    <label className={clsx(classes.root, className)}>
      <input {...props} className={classes.control} />
      <span className={classes.label}>{label}</span>
    </label>
  );
}

export function Checkbox(props: ChoiceProps) {
  return <Choice {...props} type="checkbox" />;
}
export function Radio(props: ChoiceProps) {
  return <Choice {...props} type="radio" />;
}
