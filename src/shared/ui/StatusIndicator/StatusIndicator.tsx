import clsx from "clsx";
import { useStyleMap } from "@/shared/styles";
import type { StatusIndicatorProps } from "./types";
import styles from "./StatusIndicator.module.scss";

export function StatusIndicator({ tone, children, classNames }: StatusIndicatorProps) {
  const s = useStyleMap(styles, classNames);
  return (
    <span className={s.root}>
      <span className={clsx(s.light, s[tone])} aria-hidden="true" />
      {children}
    </span>
  );
}
