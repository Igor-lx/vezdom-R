import { useTranslation } from "react-i18next";
import { useStyleMap } from "@/shared/styles";
import { DotSeparator } from "@/shared/ui";
import { AudienceLink } from "./AudienceLink";
import { PageLinks } from "./PageLinks";
import type { HeaderNavProps } from "./types";
import styles from "./Header.module.scss";

export function HeaderNav({ classNames }: HeaderNavProps) {
  const s = useStyleMap(styles, classNames);
  const { t } = useTranslation();
  return (
    <nav className={s.navigation} aria-label={t("mainNavigation")}>
      <AudienceLink classNames={classNames} />
      <PageLinks
        classNames={classNames}
        before={<DotSeparator classNames={{ root: s.separator }} />}
      />
    </nav>
  );
}
