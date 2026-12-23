import type { FallbackPageProps } from "../types";
import { useParams } from "react-router-dom";
import { PageTitle } from "@/components/PageTitle/PageTitle";
import { useTranslation } from "react-i18next";
import { services } from "@/shared/config/services";
import { NotFoundPage } from "../NotFoundPage/NotFoundPage";

export function ServicePage({ classNames }: FallbackPageProps) {
  const { slug } = useParams();
  const { t } = useTranslation("services");
  const service = services.find((item) => item.slug === slug);

  if (!service) return <NotFoundPage classNames={classNames} />;
  return <PageTitle classNames={classNames}>{t(service.slug)}</PageTitle>;
}
