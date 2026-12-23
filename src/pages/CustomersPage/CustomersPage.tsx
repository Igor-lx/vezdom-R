import { useTranslation } from "react-i18next";
import { PageTitle } from "@/components/PageTitle/PageTitle";

export function CustomersPage() {
  const { t } = useTranslation();
  return <PageTitle>{t("customers")}</PageTitle>;
}
