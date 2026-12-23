import { useTranslation } from "react-i18next";
import { PageTitle } from "@/components/PageTitle/PageTitle";

export function ForCustomersPage() {
  const { t } = useTranslation();
  return <PageTitle>{t("forCustomers")}</PageTitle>;
}
