import type { FallbackPageProps } from "../types";
import { usePageContext } from "@/shared/navigation/usePageContext";
import { PageTitle } from "@/components/PageTitle/PageTitle";
import { useTranslation } from "react-i18next";
import { NotFoundPage } from "../NotFoundPage/NotFoundPage";

export function ServicePage({ classNames }: FallbackPageProps) {
  const { service } = usePageContext();
  const { t } = useTranslation("services");

  if (!service) return <NotFoundPage classNames={classNames} />;
  return <PageTitle classNames={classNames}>{t(service.slug)}</PageTitle>;
}
