import { brand } from "@/shared/i18n/glossary";
import type { PageTitleProps } from "./types";
import { useStyleMap } from "@/shared/styles";
import styles from "./PageTitle.module.scss";
export function PageTitle({ children, classNames }: PageTitleProps) {
  const s = useStyleMap(styles, classNames);
  return (
    <>
      <title>{children + " · " + brand}</title>
      <h1 className={s.title}>{children}</h1>
    </>
  );
}
