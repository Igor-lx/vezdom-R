import { useTranslation } from "react-i18next";
import { PageTitle } from "@/components/PageTitle/PageTitle";
import type { PageProps } from "@/pages/types";

export function ExamplePage({ classNames }: PageProps) {
  const { t } = useTranslation();
  return <PageTitle classNames={classNames}>{t("examplePage")}</PageTitle>;
}
