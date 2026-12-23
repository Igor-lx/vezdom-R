import { useTranslation } from "react-i18next";
import { PageTitle } from "@/components/PageTitle/PageTitle";

export function RequestsPage() {
  const { t } = useTranslation();
  return <PageTitle>{t("customer")}</PageTitle>;
}
