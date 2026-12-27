import { useSiteLocale } from "@/shared/navigation/useSiteLocale";
import type { RoutesPageProps } from "./types";
import { useStyleMap } from "@/shared/styles";
import styles from "./RoutesPage.module.scss";
import { useTranslation } from "react-i18next";
import { PageTitle } from "@/components/PageTitle/PageTitle";
import { pages, href, type PageId } from "@/shared/config/routes";
import { services } from "@/shared/config/services";
import { primaryAction } from "@/components/Header/model/navigation";
import { selectPersonalCabinets } from "@/features/session/model";
import { pageRules } from "@/shared/navigation/pageContext";
import { canAccess, useSession } from "@/entities/session";
import { Button, Link } from "@/shared/ui";

export function RoutesPage({ classNames }: RoutesPageProps) {
  const locale = useSiteLocale();
  const s = useStyleMap(styles, classNames);
  const { t } = useTranslation();
  const state = useSession();
  const session = state.status === "ready" ? state.session : undefined;
  const cabinets = session && selectPersonalCabinets(session);
  const ids = Object.keys(pages) as PageId[];
  return (
    <>
      <PageTitle>{t("pages", { ns: "dev" })}</PageTitle>
      {state.status === "loading" && <p role="status">{t("loading")}</p>}
      {state.status === "error" && (
        <div role="alert">
          {t("error")} <Button onClick={state.retry}>{t("retry")}</Button>
        </div>
      )}
      <ul className={s.list}>
        {ids
          .filter((id) => id !== "service")
          .filter((id) => {
            const { access } = pageRules[id];
            return access === "public" || (session && canAccess(session, access));
          })
          .map((id) => {
            const action = primaryAction(id, session);
            const url = href(id, locale, id === "fleet" ? "demo-rent" : undefined);
            return (
              <li key={id}>
                <Link to={url}>
                  {id === "account" && cabinets ? t(cabinets.customer, { ns: "terms" }) : t(id)} ·{" "}
                  {url}
                </Link>
                {action && <span> · {t(action.kind, { ns: "terms" })}</span>}
              </li>
            );
          })}
      </ul>
      <h2>{t("services")}</h2>
      <ul className={s.list}>
        {services.map((service) => {
          const { slug } = service;
          const action = primaryAction("service", session, service);
          return (
            <li key={slug}>
              <Link to={href("service", locale, slug)}>{t(slug, { ns: "services" })}</Link>
              {action && <span> · {t(action.kind, { ns: "terms" })}</span>}
            </li>
          );
        })}
      </ul>
    </>
  );
}
