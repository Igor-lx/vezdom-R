import type { MouseEvent } from "react";
import type { AnchorProps, LinkProps } from "./types";
import {
  useHref,
  useInRouterContext,
  useLinkClickHandler,
  useLocation,
  useMatch,
  useResolvedPath,
} from "react-router-dom";
import clsx from "clsx";
import { pressClass, useActionStyles } from "../actionStyles/useActionStyles";
import { linkStyles } from "./styles";

export function Link({ end, preventScrollReset, ...props }: LinkProps) {
  const inRouter = useInRouterContext();
  const native =
    /^(?:[a-z][a-z0-9+.-]*:|\/\/)/i.test(props.to) ||
    (props.download != null && props.download !== false) ||
    props.target === "_blank";
  if (!inRouter || native) return <Anchor {...props} />;
  return <RouterAnchor end={end} preventScrollReset={preventScrollReset} {...props} />;
}

// Keep the same anchor and ref when switching between a local fragment and a route.
function RouterAnchor({ end = false, preventScrollReset, ...props }: LinkProps) {
  const { to, target, onClick } = props;
  const { pathname, search } = useLocation();
  // Give fragment visits their own router history entries while retaining the native href.
  const fragment = to.startsWith("#");
  const destination = fragment ? pathname + search + to : to;
  const href = useHref(destination);
  const path = useResolvedPath(destination).pathname;
  const active = Boolean(useMatch({ path, end: end || path === "/" }));
  const follow = useLinkClickHandler<HTMLAnchorElement>(destination, {
    target,
    preventScrollReset,
  });
  function handleClick(event: MouseEvent<HTMLAnchorElement>) {
    onClick?.(event);
    if (!event.defaultPrevented) follow(event);
  }
  return (
    <Anchor
      {...props}
      to={fragment ? to : href}
      active={fragment ? undefined : active}
      onClick={handleClick}
    />
  );
}

function Anchor({
  to,
  active,
  activeClassName,
  disabled = false,
  className,
  classNames,
  target,
  rel,
  onClick,
  role,
  tabIndex,
  "aria-current": current,
  ...props
}: AnchorProps) {
  const classes = useActionStyles(linkStyles, classNames);
  const selected = active && !disabled;
  const ariaCurrent = active ? (current ?? "page") : current;
  return (
    <a
      {...props}
      href={disabled ? undefined : to}
      role={disabled ? "link" : role}
      aria-disabled={disabled || props["aria-disabled"]}
      aria-current={active === false || disabled ? undefined : ariaCurrent}
      tabIndex={disabled ? -1 : tabIndex}
      target={disabled ? undefined : target}
      rel={
        disabled ? undefined : (rel ?? (target === "_blank" ? "noopener noreferrer" : undefined))
      }
      className={clsx(
        classes.appearance,
        pressClass(classes, linkStyles),
        classes.root,
        selected && classes.active,
        selected && activeClassName,
        disabled && classes.disabled,
        className,
      )}
      onClick={disabled ? preventClick : onClick}
    />
  );
}

function preventClick(event: MouseEvent<HTMLAnchorElement>) {
  event.preventDefault();
}
