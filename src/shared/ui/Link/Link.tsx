import type { ComponentPropsWithRef } from "react";
import { NavLink } from "react-router-dom";
import clsx from "clsx";
import { useStyleMap, type ClassNames } from "@/shared/styles";
import styles from "./Link.module.scss";

export type LinkProps = Omit<ComponentPropsWithRef<"a">, "href"> & {
  to: string;
  end?: boolean;
  activeClassName?: string;
  disabled?: boolean;
  classNames?: ClassNames<"root" | "active" | "disabled">;
};

export function Link({
  to,
  end,
  activeClassName,
  disabled = false,
  className,
  classNames,
  target,
  rel,
  ...props
}: LinkProps) {
  const classes = useStyleMap(styles, classNames);
  const base = clsx(classes.root, className);
  if (disabled) {
    return (
      <a
        {...props}
        className={clsx(base, classes.disabled)}
        role="link"
        aria-disabled="true"
        tabIndex={-1}
        onClick={(event) => event.preventDefault()}
      />
    );
  }
  const native =
    /^(?:[a-z][a-z0-9+.-]*:|\/\/|#)/i.test(to) ||
    (props.download != null && props.download !== false) ||
    target === "_blank";
  if (native) {
    return (
      <a
        {...props}
        className={base}
        href={to}
        target={target}
        rel={rel ?? (target === "_blank" ? "noopener noreferrer" : undefined)}
      />
    );
  }
  return (
    <NavLink
      {...props}
      to={to}
      end={end}
      target={target}
      rel={rel}
      className={({ isActive }) =>
        clsx(base, isActive && classes.active, isActive && activeClassName)
      }
    />
  );
}
