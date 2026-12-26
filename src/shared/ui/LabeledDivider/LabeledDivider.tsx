import clsx from "clsx";
import { useStyleMap } from "@/shared/styles";
import type { LabeledDividerProps } from "./types";
import styles from "./LabeledDivider.module.scss";

export function LabeledDivider({ children, classNames, className, ...props }: LabeledDividerProps) {
  const s = useStyleMap(styles, classNames);
  return (
    <span {...props} className={clsx(s.root, className)}>
      {children}
    </span>
  );
}
