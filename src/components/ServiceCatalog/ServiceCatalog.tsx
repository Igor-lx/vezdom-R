import { useTranslation } from "react-i18next";
import { href } from "@/shared/config/routes";
import { useSiteLocale } from "@/shared/navigation/useSiteLocale";
import { useRootClass, useStyleMap } from "@/shared/styles";
import { CardGroups, LinkCard } from "@/shared/ui";
import { catalog, catalogRows, sections } from "./catalog";
import { icons } from "./icons";
import type { CatalogItem, CatalogSection, ServiceCatalogProps } from "./types";
import styles from "./ServiceCatalog.module.scss";

export function ServiceCatalog({ id, items = catalog, classNames }: ServiceCatalogProps) {
  const { t } = useTranslation("terms");
  const locale = useSiteLocale();
  const s = useStyleMap(styles, classNames);
  const groups = useRootClass(s.groups);
  const card = useRootClass(s.card);
  if (!items.length) return null;

  function renderHeading(section: CatalogSection) {
    const Icon = sections[section];
    return (
      <span className={s.sectionLabel}>
        <Icon aria-hidden="true" />
        {t(`catalog.group.${section}`)}
      </span>
    );
  }

  function renderCard(item: CatalogItem) {
    const direct = "page" in item;
    return (
      <LinkCard
        classNames={card}
        icon={
          <svg className={s.cardIcon} viewBox="0 0 24 24">
            <path d={direct ? item.icon : icons[item.id]} />
          </svg>
        }
        to={direct ? href(item.page, locale) : href("service", locale, item.id)}
        label={direct ? t(item.label) : t(item.id, { ns: "services" })}
        description={t(direct ? item.description : `catalog.${item.id}`)}
      />
    );
  }

  return (
    <section className={s.root} id={id}>
      <h2 className={s.title}>{t("catalog.title")}</h2>
      <CardGroups
        items={items}
        rows={catalogRows}
        renderHeading={renderHeading}
        renderCard={renderCard}
        classNames={groups}
      />
    </section>
  );
}
