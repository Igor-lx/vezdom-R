import { useTranslation } from "react-i18next";
import { PageTitle } from "@/components/PageTitle/PageTitle";

export function ForProvidersPage() {
  const { t } = useTranslation();
  return <PageTitle>{t("forProviders")}</PageTitle>;
}
