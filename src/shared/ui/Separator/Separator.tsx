import clsx from "clsx";
import { useStyleMap } from "@/shared/styles";
import type { SeparatorProps } from "./types";
import styles from "./Separator.module.scss";

export function Separator({ variant = "dot", classNames }: SeparatorProps) {
  const s = useStyleMap(styles, classNames);
  return <span aria-hidden="true" className={clsx(s.root, s[variant])} />;
}
