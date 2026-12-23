import { useTranslation } from "react-i18next";
import { PageTitle } from "@/components/PageTitle/PageTitle";

export function ProviderProfilePage() {
  const { t } = useTranslation();
  return <PageTitle>{t("profile")}</PageTitle>;
}
