import { useSiteLocale } from "@/shared/navigation/useSiteLocale";
import { useTranslation } from "react-i18next";
import { useMatch } from "react-router-dom";
import { href } from "@/shared/config/routes";
import { useStyleMap } from "@/shared/styles";
import { Link } from "@/shared/ui";
import type { HeaderNavProps } from "./types";
import styles from "./Header.module.scss";

export function HeaderNav({ classNames }: HeaderNavProps) {
  const locale = useSiteLocale();
  const s = useStyleMap(styles, classNames);
  const { t } = useTranslation();
  const providers = useMatch(href("forProviders", locale));
  const customers = useMatch(href("forCustomers", locale));

  const target = providers ? "forCustomers" : "forProviders";
  return (
    <nav className={s.navigation} aria-label={t("mainNavigation")}>
      {(providers || customers) && (
        <Link to={href(target, locale)} end className={s.navLink}>
          {t(target)}
        </Link>
      )}
      {/* Enable each link when its section is available. */}
      <Link disabled to="#services" className={s.navLink}>
        {t("services")}
      </Link>
      <Link disabled to="#how" className={s.navLink}>
        {t("how", { ns: "terms" })}
      </Link>
    </nav>
  );
}
