import { Check, UsersRound } from "lucide-react";
import { useTranslation } from "react-i18next";
import { href } from "@/shared/config/routes";
import { sectionHomes } from "@/shared/navigation/sections";
import { usePageContext } from "@/shared/navigation/usePageContext";
import { useSiteLocale } from "@/shared/navigation/useSiteLocale";
import { useStyleMap } from "@/shared/styles";
import { Dropdown, Link } from "@/shared/ui";
import type { AudienceMenuProps } from "./types";
import styles from "./LocaleMenu.module.scss";

const destinations = Object.values(sectionHomes);

export function AudienceMenu({ classNames }: AudienceMenuProps) {
  const { t } = useTranslation();
  const locale = useSiteLocale();
  const { home } = usePageContext();
  const s = useStyleMap(styles, classNames);
  return (
    <Dropdown
      icon={<UsersRound />}
      classNames={s}
      aria-label={t("siteSection") + " " + t(home)}
      label={<span className={s.audience}>{t(home)}</span>}
    >
      {destinations.map((target) => (
        <Link key={target} className={s.link} end to={href(target, locale)}>
          {t(target)}
          {target === home && <Check className={s.check} aria-hidden="true" />}
        </Link>
      ))}
    </Dropdown>
  );
}
