import { NavLink } from "react-router-dom";
import type { ComponentProps } from "react";
import clsx from "clsx";
import s from "./Link.module.scss";
type LinkProps = Omit<ComponentProps<"a">, "href"> & {
  to: string;
  end?: boolean;
  activeClassName?: string;
};
export function Link({ to, end, activeClassName, className, target, rel, ...props }: LinkProps) {
  const classes = clsx(s.link, className);
  const external = /^(?:[a-z][a-z0-9+.-]*:|\/\/|#)/i.test(to);
  if (external || props.download || target === "_blank")
    return (
      <a
        {...props}
        className={classes}
        href={to}
        target={target}
        rel={rel ?? (target === "_blank" ? "noopener noreferrer" : undefined)}
      />
    );
  return (
    <NavLink
      {...props}
      to={to}
      end={end}
      target={target}
      rel={rel}
      className={({ isActive }) => clsx(classes, isActive && activeClassName)}
    />
  );
}
