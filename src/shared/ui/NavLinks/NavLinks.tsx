import clsx from "clsx";
import { useStyleMap } from "@/shared/styles";
import { Link } from "../Link";
import type { NavLinksProps } from "./types";
import styles from "./NavLinks.module.scss";

export function NavLinks({ items, classNames, className, ...props }: NavLinksProps) {
  const s = useStyleMap(styles, classNames);
  if (!items.length) return null;
  return (
    <ul {...props} className={clsx(s.root, className)}>
      {items.map(({ label, itemKey, className: linkClass, ...link }) => (
        <li key={itemKey ?? link.id ?? link.to} className={s.item}>
          <Link {...link} className={clsx(s.link, linkClass)}>
            {label}
          </Link>
        </li>
      ))}
    </ul>
  );
}
