import { useTranslation } from "react-i18next";
import { useMatch } from "react-router-dom";
import { href } from "@/shared/config/routes";
import { useStyleMap } from "@/shared/styles";
import { Link } from "@/shared/ui";
import type { HeaderNavProps } from "./types";
import styles from "./Header.module.scss";

export function HeaderNav({ lang, classNames }: HeaderNavProps) {
  const s = useStyleMap(styles, classNames);
  const { t } = useTranslation();
  const providers = useMatch(href("forProviders", lang));
  const customers = useMatch(href("forCustomers", lang));
  if (!providers && !customers) return null;

  const target = providers ? "forCustomers" : "forProviders";
  return (
    <nav className={s.navigation} aria-label={t("mainNavigation")}>
      <Link to={href(target, lang)} end className={s.navLink}>
        {t(target)}
      </Link>
    </nav>
  );
}
