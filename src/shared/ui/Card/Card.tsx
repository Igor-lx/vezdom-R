import type { CardProps } from "./types";
import clsx from "clsx";
import { useStyleMap } from "@/shared/styles";
import styles from "./Card.module.scss";

export function Card({ className, classNames, ...props }: CardProps) {
  const classes = useStyleMap(styles, classNames);
  return <div {...props} className={clsx(classes.root, className)} />;
}
