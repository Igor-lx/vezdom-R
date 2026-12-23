import { useTranslation } from "react-i18next";
import { useOutletContext } from "react-router-dom";
import { PageTitle } from "@/components/PageTitle/PageTitle";
import { pages, officePages, href, type PageId, type Language } from "@/shared/config/routes";
import { services } from "@/shared/config/services";
import { Link } from "@/shared/ui";

export function RoutesPage() {
  const { t } = useTranslation();
  const lang = useOutletContext<Language>();
  const ids = Object.keys({ ...pages, ...officePages }) as PageId[];
  return (
    <>
      <PageTitle>{t("pages", { ns: "dev" })}</PageTitle>
      <ul>
        {ids
          .filter((id) => id !== "service")
          .map((id) => {
            const url = href(id, lang, id === "fleet" ? "demo-rent" : undefined);
            return (
              <li key={id}>
                <Link to={url}>
                  {t(id)} · {url}
                </Link>
              </li>
            );
          })}
      </ul>
      <h2>{t("services")}</h2>
      <ul>
        {services.map(({ slug, name }) => (
          <li key={slug}>
            <Link to={href("service", lang, slug)}>{name[lang]}</Link>
          </li>
        ))}
      </ul>
    </>
  );
}
