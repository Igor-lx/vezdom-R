import { useTranslation } from "react-i18next";
import { PageTitle } from "@/components/PageTitle/PageTitle";

export function PartnersPage() {
  const { t } = useTranslation();
  return <PageTitle>{t("partners")}</PageTitle>;
}
