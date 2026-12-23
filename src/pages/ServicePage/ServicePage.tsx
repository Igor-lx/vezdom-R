import type { FallbackPageProps } from "../types";
import { useParams } from "react-router-dom";
import { PageTitle } from "@/components/PageTitle/PageTitle";
import { useTranslation } from "react-i18next";
import { findService } from "@/shared/config/services";
import { NotFoundPage } from "../NotFoundPage/NotFoundPage";

export function ServicePage({ classNames }: FallbackPageProps) {
  const { slug } = useParams();
  const { t } = useTranslation("services");
  const service = findService(slug);

  if (!service) return <NotFoundPage classNames={classNames} />;
  return <PageTitle classNames={classNames}>{t(service.slug)}</PageTitle>;
}
