import { useMemo } from "react";
import { useTranslation } from "react-i18next";
import { usePageContext } from "@/shared/navigation/usePageContext";
import { useStyleMap } from "@/shared/styles";
import { NavLinks, Separator } from "@/shared/ui";
import { pageAnchors } from "./model/navigation";
import type { HeaderNavProps } from "./types";
import styles from "./Header.module.scss";

export function HeaderNav({ classNames }: HeaderNavProps) {
  const { t } = useTranslation("terms");
  const anchors = pageAnchors(usePageContext().id);
  const s = useStyleMap(styles, classNames);
  const linkClasses = useMemo(
    () => ({ root: s.pageLinks, link: s.navLink, separator: s.navSeparator }),
    [s.pageLinks, s.navLink, s.navSeparator],
  );
  if (!anchors.length) return null;
  const items = anchors.map(({ label, ...link }) => ({ ...link, label: t(label), className: s[label] }));
  return (
    <nav className={s.navigation} aria-label={t("mainNavigation", { ns: "translation" })}>
      <NavLinks classNames={linkClasses} items={items} separator={<Separator />} />
    </nav>
  );
}
