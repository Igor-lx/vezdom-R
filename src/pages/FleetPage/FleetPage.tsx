import { useTranslation } from "react-i18next";
import { PageTitle } from "@/components/PageTitle/PageTitle";

export function FleetPage() {
  const { t } = useTranslation();
  return <PageTitle>{t("fleet")}</PageTitle>;
}
