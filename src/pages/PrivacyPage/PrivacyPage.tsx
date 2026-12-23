import { useTranslation } from "react-i18next";
import { PageTitle } from "@/components/PageTitle/PageTitle";

export function PrivacyPage() {
  const { t } = useTranslation();
  return <PageTitle>{t("privacy")}</PageTitle>;
}
