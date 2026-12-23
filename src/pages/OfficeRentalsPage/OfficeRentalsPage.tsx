import { useTranslation } from "react-i18next";
import { PageTitle } from "@/components/PageTitle/PageTitle";

export function OfficeRentalsPage() {
  const { t } = useTranslation();
  return <PageTitle>{t("officeRentals")}</PageTitle>;
}
