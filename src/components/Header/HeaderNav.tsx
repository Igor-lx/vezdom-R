import { ArrowLeft } from "lucide-react";
import { useMemo } from "react";
import { useTranslation } from "react-i18next";
import { SHOW_RIGHT_HOME_SEPARATOR } from "@/shared/config/tuning/layout";
import { usePageContext } from "@/shared/navigation/usePageContext";
import { useSectionHome } from "@/shared/navigation/useSectionHome";
import { useRootClass, useStyleMap } from "@/shared/styles";
import { NavLinks, Separator, type NavLinkItem } from "@/shared/ui";
import { pageAnchors } from "@/shared/navigation/anchors";
import { isProviderCabinet } from "./model/navigation";
import type { HeaderNavProps } from "./types";
import styles from "./Header.module.scss";

export function HeaderNav({ classNames }: HeaderNavProps) {
  const { t } = useTranslation("terms");
  const { id, kind } = usePageContext();
  const showHome = kind !== "showcase";
  const showHomeSeparator = showHome && (isProviderCabinet(id) || SHOW_RIGHT_HOME_SEPARATOR);
  const home = useSectionHome();
  const s = useStyleMap(styles, classNames);
  const homeSeparator = useRootClass(s.homeSeparator);
  const linkClasses = useMemo(
    () => ({ root: s.pageLinks, link: s.navLink, separator: s.navSeparator }),
    [s.pageLinks, s.navLink, s.navSeparator],
  );
  const items: NavLinkItem[] = pageAnchors(id).map(({ label, ...link }) => ({
    ...link,
    label: t(label),
  }));
  if (showHome) {
    const homeLabel = t("backHome", { ns: "translation" });
    items.unshift({
      itemKey: "home",
      to: home,
      end: true,
      label: (
        <>
          <ArrowLeft aria-hidden="true" />
          <span>{homeLabel}</span>
        </>
      ),
    });
  }
  if (!items.length) return null;
  return (
    <nav
      className={s.navigation}
      data-home={showHome || undefined}
      aria-label={t("mainNavigation", { ns: "translation" })}
    >
      {showHomeSeparator && <Separator variant="line" classNames={homeSeparator} />}
      <NavLinks classNames={linkClasses} items={items} separator={<Separator />} />
    </nav>
  );
}
