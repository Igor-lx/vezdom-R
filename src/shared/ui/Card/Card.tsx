import type { ComponentPropsWithRef } from "react";
import clsx from "clsx";
import s from "./Card.module.scss";
export function Card({ className, ...props }: ComponentPropsWithRef<"div">) {
  return <div className={clsx(s.root, className)} {...props} />;
}
