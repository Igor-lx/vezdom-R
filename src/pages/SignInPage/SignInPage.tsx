import type { PageProps } from "../types";
import { useTranslation } from "react-i18next";
import { PageTitle } from "@/components/PageTitle/PageTitle";

export function SignInPage({ classNames }: PageProps) {
  const { t } = useTranslation("terms");
  return <PageTitle classNames={classNames}>{t("auth.sign_in_title")}</PageTitle>;
}
