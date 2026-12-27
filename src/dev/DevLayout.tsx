import type { DevLayoutProps } from "./types";
import { useStyleMap } from "@/shared/styles";
import { useTranslation } from "react-i18next";
import { Outlet } from "react-router-dom";
import { NavLinks } from "@/shared/ui";
import { devPaths } from "@/shared/config/routes";
import { siteRoot } from "@/shared/config/locale";
import { useSiteLocale } from "@/shared/navigation/useSiteLocale";
import { registerDevTranslations } from "./i18n";
import styles from "./DevLayout.module.scss";

// The router imports this module only when a development route is opened.
registerDevTranslations();

export function DevLayout({ classNames }: DevLayoutProps) {
  const s = useStyleMap(styles, classNames);
  const { t } = useTranslation("dev");
  const root = `${siteRoot(useSiteLocale())}/${devPaths.root}`;
  const links = [
    { itemKey: "pages", to: root, label: t("pages"), end: true },
    { itemKey: "ui", to: `${root}/${devPaths.ui}`, label: t("ui") },
    { itemKey: "mocks", to: `${root}/${devPaths.mocks}`, label: t("mocks") },
  ];
  return (
    <section className={s.tools}>
      <nav className={s.links} aria-label={t("development")}>
        <NavLinks items={links} />
      </nav>
      <Outlet />
    </section>
  );
}
