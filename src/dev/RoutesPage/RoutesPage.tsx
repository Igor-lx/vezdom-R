import { useSiteLocale } from "@/shared/navigation/useSiteLocale";
import type { RoutesPageProps } from "./types";
import { useStyleMap } from "@/shared/styles";
import styles from "./RoutesPage.module.scss";
import { useTranslation } from "react-i18next";
import { PageTitle } from "@/components/PageTitle/PageTitle";
import { pages, href, type PageId } from "@/shared/config/routes";
import { services } from "@/shared/config/services";
import { Link } from "@/shared/ui";

export function RoutesPage({ classNames }: RoutesPageProps) {
  const locale = useSiteLocale();
  const s = useStyleMap(styles, classNames);
  const { t } = useTranslation();
  const ids = Object.keys(pages) as PageId[];
  return (
    <>
      <PageTitle>{t("pages", { ns: "dev" })}</PageTitle>
      <ul className={s.list}>
        {ids
          .filter((id) => id !== "service")
          .map((id) => {
            const url = href(id, locale, id === "fleet" ? "demo-rent" : undefined);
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
      <ul className={s.list}>
        {services.map(({ slug }) => (
          <li key={slug}>
            <Link to={href("service", locale, slug)}>{t(slug, { ns: "services" })}</Link>
          </li>
        ))}
      </ul>
    </>
  );
}
