import type { ComponentPropsWithRef } from "react";
import clsx from "clsx";
import { useStyleMap, type ClassNames } from "@/shared/styles";
import styles from "./Card.module.scss";

export type CardProps = ComponentPropsWithRef<"div"> & { classNames?: ClassNames<"root"> };

export function Card({ className, classNames, ...props }: CardProps) {
  const classes = useStyleMap(styles, classNames);
  return <div {...props} className={clsx(classes.root, className)} />;
}
