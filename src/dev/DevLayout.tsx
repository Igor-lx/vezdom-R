import type { DevLayoutProps } from "./types";
import { useStyleMap } from "@/shared/styles";
import { useTranslation } from "react-i18next";
import { Outlet, useOutletContext } from "react-router-dom";
import { Link } from "@/shared/ui";
import type { Language } from "@/shared/config/routes";
import { registerDevTranslations } from "./i18n";
import styles from "./DevLayout.module.scss";

// The router imports this module only when a development route is opened.
registerDevTranslations();

export function DevLayout({ classNames }: DevLayoutProps) {
  const s = useStyleMap(styles, classNames);
  const { t } = useTranslation("dev");
  const lang = useOutletContext<Language>();
  return (
    <section className={s.tools}>
      <nav className={s.links} aria-label={t("development")}>
        <Link end to={`/${lang}/dev`}>
          {t("pages")}
        </Link>
        <Link to={`/${lang}/dev/ui`}>{t("ui")}</Link>
        <Link to={`/${lang}/dev/mocks`}>{t("mocks")}</Link>
      </nav>
      <Outlet context={lang} />
    </section>
  );
}
