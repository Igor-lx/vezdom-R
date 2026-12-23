import { useTranslation } from "react-i18next";
import { PageTitle } from "@/components/PageTitle/PageTitle";

export function HomePage() {
  const { t } = useTranslation();
  return <PageTitle>{t("home")}</PageTitle>;
}
