import { pageModules } from "./registry";
import { useEffect, type ComponentType, type ReactNode } from "react";
import { useTranslation } from "react-i18next";
import { useOutletContext, useParams } from "react-router-dom";
import { isLanguage, href, type Language, type PageId } from "@/shared/config/routes";
import { services } from "@/shared/config/services";
import { Link } from "@/shared/ui";

export type MountProps = { id: PageId; lang: Language; title: string; children?: ReactNode };
export function NotFound() {
  const lang = useOutletContext<Language>();
  const { t } = useTranslation();
  return (
    <>
      <h1>404 · {t("missing")}</h1>
      <Link to={href("home", lang)}>{t("backHome")}</Link>
    </>
  );
}
export function PageMount({
  id,
  Workbench,
}: {
  id: PageId;
  Workbench?: ComponentType<MountProps>;
}) {
  const params = useParams();
  const lang = useOutletContext<Language>();
  const { t } = useTranslation();
  const service = services.find((item) => item.slug === params.slug);
  const title = id === "service" ? (service?.name[lang] ?? t("missing")) : t(id);
  useEffect(() => {
    document.title = title + " · VEZDOM";
  }, [title]);
  if ((params.lang !== undefined && !isLanguage(params.lang)) || (id === "service" && !service))
    return <NotFound />;
  const Page = pageModules[id];
  const content = Page ? <Page key={params.slug ?? params.company ?? id} /> : null;
  return Workbench ? (
    <Workbench id={id} lang={lang} title={title}>
      {content}
    </Workbench>
  ) : (
    (content ?? <h1>{title}</h1>)
  );
}
