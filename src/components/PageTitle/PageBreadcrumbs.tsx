import { useTranslation } from "react-i18next";
import { useSectionHome } from "@/shared/navigation/useSectionHome";
import { Breadcrumbs } from "@/shared/ui";
import type { PageBreadcrumbsProps } from "./types";

export function PageBreadcrumbs({ current, classNames }: PageBreadcrumbsProps) {
  const { t } = useTranslation();
  const home = useSectionHome();
  return (
    <Breadcrumbs
      aria-label={t("breadcrumbs")}
      ancestors={[{ id: "home", to: home, label: t("home", { ns: "terms" }) }]}
      current={current}
      classNames={classNames}
    />
  );
}
