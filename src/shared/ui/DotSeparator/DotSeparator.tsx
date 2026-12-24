import { useStyleMap } from "@/shared/styles";
import type { DotSeparatorProps } from "./types";
import styles from "./DotSeparator.module.scss";

export function DotSeparator({ classNames }: DotSeparatorProps) {
  const s = useStyleMap(styles, classNames);
  return <span aria-hidden="true" className={s.root} />;
}
