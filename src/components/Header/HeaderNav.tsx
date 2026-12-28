import { useMemo } from "react";
import { useTranslation } from "react-i18next";
import { usePageContext } from "@/shared/navigation/usePageContext";
import { useSectionHome } from "@/shared/navigation/useSectionHome";
import { useStyleMap } from "@/shared/styles";
import { NavLinks, Separator, type NavLinkItem } from "@/shared/ui";
import { pageAnchors } from "@/shared/navigation/anchors";
import type { HeaderNavProps } from "./types";
import styles from "./Header.module.scss";

export function HeaderNav({ classNames }: HeaderNavProps) {
  const { t } = useTranslation("terms");
  const { id, kind } = usePageContext();
  const home = useSectionHome();
  const s = useStyleMap(styles, classNames);
  const linkClasses = useMemo(
    () => ({ root: s.pageLinks, link: s.navLink, separator: s.navSeparator }),
    [s.pageLinks, s.navLink, s.navSeparator],
  );
  const items: NavLinkItem[] = pageAnchors(id).map(({ label, ...link }) => ({
    ...link,
    label: t(label),
  }));
  if (kind !== "showcase") {
    items.unshift({ itemKey: "home", to: home, end: true, label: t("backHome", { ns: "translation" }) });
  }
  if (!items.length) return null;
  return (
    <nav className={s.navigation} aria-label={t("mainNavigation", { ns: "translation" })}>
      <NavLinks classNames={linkClasses} items={items} separator={<Separator />} />
    </nav>
  );
}
