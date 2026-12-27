import { brand } from "@/shared/i18n/glossary";
import type { PageTitleProps } from "./types";
import { useRootClass, useStyleMap } from "@/shared/styles";
import { PageBreadcrumbs } from "./PageBreadcrumbs";
import styles from "./PageTitle.module.scss";

export function PageTitle({
  children,
  classNames,
  showBreadcrumbs = true,
  showHeading = true,
}: PageTitleProps) {
  const s = useStyleMap(styles, classNames);
  const breadcrumbsClasses = useRootClass(s.breadcrumbs);
  return (
    <>
      <title>{children + " · " + brand}</title>
      {showBreadcrumbs && <PageBreadcrumbs current={children} classNames={breadcrumbsClasses} />}
      {showHeading && <h1 className={s.title}>{children}</h1>}
    </>
  );
}
