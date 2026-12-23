import { useTranslation } from "react-i18next";
import { PageTitle } from "@/components/PageTitle/PageTitle";

export function ProviderPage() {
  const { t } = useTranslation();
  return <PageTitle>{t("provider")}</PageTitle>;
}
