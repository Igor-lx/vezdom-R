import { useOutletContext, useParams } from "react-router-dom";
import { PageTitle } from "@/components/PageTitle/PageTitle";
import type { Language } from "@/shared/config/routes";
import { services } from "@/shared/config/services";
import { NotFoundPage } from "../NotFoundPage/NotFoundPage";

export function ServicePage() {
  const { slug } = useParams();
  const lang = useOutletContext<Language>();
  const service = services.find((item) => item.slug === slug);

  if (!service) return <NotFoundPage />;
  return <PageTitle>{service.name[lang]}</PageTitle>;
}
