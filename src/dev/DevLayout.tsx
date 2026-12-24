import type { DevLayoutProps } from "./types";
import { useStyleMap } from "@/shared/styles";
import { useTranslation } from "react-i18next";
import { Outlet } from "react-router-dom";
import { NavLinks } from "@/shared/ui";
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
        <NavLinks
          items={[
            { to: `${root}/dev`, label: t("pages"), end: true },
            { to: `${root}/dev/ui`, label: t("ui") },
            { to: `${root}/dev/mocks`, label: t("mocks") },
          ]}
        />
      </nav>
      <Outlet />
    </section>
  );
}
