import clsx from "clsx";
import { useStyleMap } from "@/shared/styles";
import type { ControlProps } from "./types";
import styles from "./Choice.module.scss";

export function Choice({ label, className, classNames, ...props }: ControlProps) {
  const classes = useStyleMap(styles, classNames);
  return (
    <label className={clsx(classes.root, className)}>
      <input {...props} className={classes.control} />
      {label != null && <span className={classes.label}>{label}</span>}
    </label>
  );
}
