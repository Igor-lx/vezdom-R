import { useTranslation } from "react-i18next";
import { usePageContext } from "@/shared/navigation/usePageContext";
import { useStyleMap } from "@/shared/styles";
import { NavLinks } from "@/shared/ui";
import { pageAnchors } from "./model/navigation";
import type { PageLinksProps } from "./types";
import styles from "./Header.module.scss";

export function PageLinks({ before, classNames }: PageLinksProps) {
  const { t } = useTranslation("terms");
  const anchors = pageAnchors(usePageContext().id);
  const s = useStyleMap(styles, classNames);
  if (!anchors.length) return null;
  return (
    <>
      {before}
      <NavLinks
        classNames={{ root: s.pageLinks, link: s.navLink }}
        items={anchors.map(({ label, ...link }) => ({ ...link, label: t(label) }))}
      />
    </>
  );
}
