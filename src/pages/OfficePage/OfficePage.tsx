import { useTranslation } from "react-i18next";
import { PageTitle } from "@/components/PageTitle/PageTitle";

export function OfficePage() {
  const { t } = useTranslation();
  return <PageTitle>{t("office")}</PageTitle>;
}
