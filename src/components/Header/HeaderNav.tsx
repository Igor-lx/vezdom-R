import { useTranslation } from "react-i18next";
import { useRootClass, useStyleMap } from "@/shared/styles";
import { DotSeparator } from "@/shared/ui";
import { AudienceLink } from "./AudienceLink";
import { PageLinks } from "./PageLinks";
import type { HeaderNavProps } from "./types";
import styles from "./Header.module.scss";

export function HeaderNav({ classNames }: HeaderNavProps) {
  const s = useStyleMap(styles, classNames);
  const separatorClasses = useRootClass(s.separator);
  const { t } = useTranslation();
  return (
    <nav className={s.navigation} aria-label={t("mainNavigation")}>
      <AudienceLink classNames={classNames} />
      <PageLinks classNames={classNames} before={<DotSeparator classNames={separatorClasses} />} />
    </nav>
  );
}
