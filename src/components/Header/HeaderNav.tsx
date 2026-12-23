import { useSiteLocale } from "@/shared/navigation/useSiteLocale";
import { useTranslation } from "react-i18next";
import { usePageContext } from "@/shared/navigation/usePageContext";
import { audienceTarget } from "./model/navigation";
import { href } from "@/shared/config/routes";
import { useStyleMap } from "@/shared/styles";
import { Link } from "@/shared/ui";
import type { HeaderNavProps } from "./types";
import styles from "./Header.module.scss";

export function HeaderNav({ classNames }: HeaderNavProps) {
  const locale = useSiteLocale();
  const s = useStyleMap(styles, classNames);
  const { t } = useTranslation();
  const target = audienceTarget(usePageContext().id);
  return (
    <nav className={s.navigation} aria-label={t("mainNavigation")}>
      {target && (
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
