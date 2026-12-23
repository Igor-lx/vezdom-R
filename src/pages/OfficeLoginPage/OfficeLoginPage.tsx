import { useTranslation } from "react-i18next";
import { PageTitle } from "@/components/PageTitle/PageTitle";

export function OfficeLoginPage() {
  const { t } = useTranslation();
  return <PageTitle>{t("officeLogin")}</PageTitle>;
}
