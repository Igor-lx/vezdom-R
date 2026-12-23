import { useTranslation } from "react-i18next";
import { PageTitle } from "@/components/PageTitle/PageTitle";

export function SignInPage() {
  const { t } = useTranslation();
  return <PageTitle>{t("signin")}</PageTitle>;
}
