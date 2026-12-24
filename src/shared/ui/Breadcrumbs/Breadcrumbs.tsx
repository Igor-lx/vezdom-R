import { useStyleMap } from "@/shared/styles";
import { Link } from "../Link";
import type { BreadcrumbsProps } from "./types";
import styles from "./Breadcrumbs.module.scss";

export function Breadcrumbs({
  "aria-label": label,
  ancestors,
  current,
  separator = "/",
  classNames,
}: BreadcrumbsProps) {
  const s = useStyleMap(styles, classNames);
  return (
    <nav aria-label={label} className={s.root}>
      <ol className={s.list}>
        {ancestors.map(({ id, to, label }) => (
          <li key={id ?? to} className={s.item}>
            <Link to={to} end aria-current={false} className={s.link}>
              {label}
            </Link>
            <span className={s.separator} aria-hidden="true">
              {separator}
            </span>
          </li>
        ))}
        <li className={s.current} aria-current="page">
          {current}
        </li>
      </ol>
    </nav>
  );
}
