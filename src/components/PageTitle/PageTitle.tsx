import { brand } from "@/shared/i18n/glossary";
import type { PageTitleProps } from "./types";
import { useStyleMap } from "@/shared/styles";
import { PageBreadcrumbs } from "./PageBreadcrumbs";
import styles from "./PageTitle.module.scss";

export function PageTitle({ children, classNames, showBreadcrumbs = true }: PageTitleProps) {
  const s = useStyleMap(styles, classNames);
  return (
    <>
      <title>{children + " · " + brand}</title>
      {showBreadcrumbs && (
        <PageBreadcrumbs current={children} classNames={{ root: s.breadcrumbs }} />
      )}
      <h1 className={s.title}>{children}</h1>
    </>
  );
}
