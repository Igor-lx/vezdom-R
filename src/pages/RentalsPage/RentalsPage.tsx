import { useTranslation } from "react-i18next";
import { PageTitle } from "@/components/PageTitle/PageTitle";

export function RentalsPage() {
  const { t } = useTranslation();
  return <PageTitle>{t("rentals")}</PageTitle>;
}
