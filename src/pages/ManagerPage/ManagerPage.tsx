import { useTranslation } from "react-i18next";
import { PageTitle } from "@/components/PageTitle/PageTitle";

export function ManagerPage() {
  const { t } = useTranslation();
  return <PageTitle>{t("manager")}</PageTitle>;
}
