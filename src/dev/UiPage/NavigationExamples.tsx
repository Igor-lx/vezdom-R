import { useSessionSelection } from "@/entities/session";
import { selectPersonalCabinets } from "@/features/session/model";
import { useSiteLocale } from "@/shared/navigation/useSiteLocale";
import type { NavigationExamplesProps } from "./types";
import { useStyleMap } from "@/shared/styles";
import { memo } from "react";
import { useTranslation } from "react-i18next";
import { href } from "@/shared/config/routes";
import {
  buttonStyles,
  Accordion,
  Card,
  CardGroups,
  Checkbox,
  Dropdown,
  Link,
  LinkCard,
  Radio,
  Separator,
} from "@/shared/ui";
import styles from "./UiPage.module.scss";

const pageCards = [
  { id: "tailoring", section: "services" },
  { id: "tutoring", section: "services" },
] as const;

export const NavigationExamples = memo(function NavigationExamples({
  classNames,
}: NavigationExamplesProps) {
  const locale = useSiteLocale();
  const s = useStyleMap(styles, classNames);
  const { t } = useTranslation("dev");
  const state = useSessionSelection(selectPersonalCabinets);
  const account =
    state.status === "ready" && state.value ? (
      <Link to={href("account", locale)}>{t(state.value.customer, { ns: "terms" })}</Link>
    ) : null;
  const panels = [
    {
      id: "request",
      label: t("how"),
      content: t("instructions"),
    },
    {
      id: "status",
      label: t("status"),
      content: account ?? t("account", { ns: "terms" }),
    },
  ];
  return (
    <Card className={s.stack}>
      <h3>{t("links")}</h3>
      <div className={s.menu}>
        <Link classNames={buttonStyles.primary} to={href("forCustomers", locale)}>
          {t("backHome", { ns: "translation" })}
        </Link>
        <Separator variant="line" />
        <Dropdown label={t("sections")}>
          <Link to={href("forProviders", locale)}>{t("forProviders", { ns: "translation" })}</Link>
          <Link to={href("rentals", locale)}>{t("rentals", { ns: "translation" })}</Link>
          {account}
        </Dropdown>
      </div>
      <Link to={href("forCustomers", locale)} disabled>
        {t("unavailableLink")}
      </Link>
      <h3>{t("choice")}</h3>
      <div className={s.row}>
        <Checkbox label={t("urgent")} defaultChecked />
        <Checkbox label={t("noCall")} />
        <Checkbox label={t("unavailableChoice")} disabled />
      </div>
      <div className={s.row} role="radiogroup" aria-label={t("when")}>
        <Radio name="date" label={t("today")} defaultChecked />
        <Radio name="date" label={t("tomorrow")} />
        <Radio name="date" label={t("unavailableChoice")} disabled />
      </div>
      <Accordion
        heading={<h3>{t("accordion")}</h3>}
        collapseAllLabel={t("collapseAll", { ns: "terms" })}
        items={panels}
      />
      <CardGroups
        items={pageCards}
        renderHeading={(section) => t(section, { ns: "terms" })}
        renderCard={({ id }) => (
          <LinkCard
            to={href("service", locale, id)}
            label={t(id, { ns: "services" })}
            description={t(`catalog.${id}`, { ns: "terms" })}
          />
        )}
      />
    </Card>
  );
});
