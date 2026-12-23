import { useTranslation } from "react-i18next";
import { PageTitle } from "@/components/PageTitle/PageTitle";

export function RentalCompanyPage() {
  const { t } = useTranslation();
  return <PageTitle>{t("company")}</PageTitle>;
}
