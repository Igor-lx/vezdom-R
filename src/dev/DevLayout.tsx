import type { DevLayoutProps } from "./types";
import { useStyleMap } from "@/shared/styles";
import { useTranslation } from "react-i18next";
import { Outlet } from "react-router-dom";
import { Link } from "@/shared/ui";
import { siteRoot } from "@/shared/config/locale";
import { useSiteLocale } from "@/shared/navigation/useSiteLocale";
import { registerDevTranslations } from "./i18n";
import styles from "./DevLayout.module.scss";

// The router imports this module only when a development route is opened.
registerDevTranslations();

export function DevLayout({ classNames }: DevLayoutProps) {
  const s = useStyleMap(styles, classNames);
  const { t } = useTranslation("dev");
  const root = siteRoot(useSiteLocale());
  return (
    <section className={s.tools}>
      <nav className={s.links} aria-label={t("development")}>
        <Link end to={`${root}/dev`}>
          {t("pages")}
        </Link>
        <Link to={`${root}/dev/ui`}>{t("ui")}</Link>
        <Link to={`${root}/dev/mocks`}>{t("mocks")}</Link>
      </nav>
      <Outlet />
    </section>
  );
}
