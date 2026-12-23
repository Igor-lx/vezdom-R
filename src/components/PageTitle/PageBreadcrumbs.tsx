import { useTranslation } from "react-i18next";
import { useLocation } from "react-router-dom";
import { href, languageFromUrl } from "@/shared/config/routes";
import { Breadcrumbs } from "@/shared/ui";
import type { PageBreadcrumbsProps } from "./types";

export function PageBreadcrumbs({ current, classNames }: PageBreadcrumbsProps) {
  const { t } = useTranslation();
  const lang = languageFromUrl(useLocation());
  return (
    <Breadcrumbs
      aria-label={t("breadcrumbs")}
      ancestors={[{ to: href("forCustomers", lang), label: t("home", { ns: "terms" }) }]}
      current={current}
      classNames={classNames}
    />
  );
}
