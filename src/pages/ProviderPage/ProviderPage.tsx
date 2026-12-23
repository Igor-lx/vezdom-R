import type { PageProps } from "../types";
import { useTranslation } from "react-i18next";
import { PageTitle } from "@/components/PageTitle/PageTitle";

export function ProviderPage({ classNames }: PageProps) {
  const { t } = useTranslation();
  return <PageTitle classNames={classNames}>{t("provider")}</PageTitle>;
}
