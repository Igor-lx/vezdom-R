import type { NavigationExamplesProps } from "./types";
import { useStyleMap } from "@/shared/styles";
import { memo } from "react";
import { useTranslation } from "react-i18next";
import { useOutletContext } from "react-router-dom";
import { href, type Language } from "@/shared/config/routes";
import { buttonStyles, Accordion, Card, Checkbox, Dropdown, Link, Radio } from "@/shared/ui";
import styles from "./UiPage.module.scss";

export const NavigationExamples = memo(function NavigationExamples({
  classNames,
}: NavigationExamplesProps) {
  const s = useStyleMap(styles, classNames);
  const { t } = useTranslation("dev");
  const lang = useOutletContext<Language>();
  return (
    <Card className={s.stack}>
      <h2>{t("links")}</h2>
      <div className={s.menu}>
        <Link classNames={buttonStyles.primary} to={href("forCustomers", lang)}>
          {t("backHome", { ns: "translation" })}
        </Link>
        <Dropdown label={t("sections")}>
          <Link to={href("forProviders", lang)}>{t("forProviders", { ns: "translation" })}</Link>
          <Link to={href("rentals", lang)}>{t("rentals", { ns: "translation" })}</Link>
          <Link to={href("customer", lang)}>{t("customer", { ns: "translation" })}</Link>
        </Dropdown>
      </div>
      <h2>{t("choice")}</h2>
      <div className={s.row}>
        <Checkbox label={t("urgent")} defaultChecked />
        <Checkbox label={t("noCall")} />
      </div>
      <div className={s.row} role="radiogroup" aria-label={t("when")}>
        <Radio name="date" label={t("today")} defaultChecked />
        <Radio name="date" label={t("tomorrow")} />
      </div>
      <h2>{t("accordion")}</h2>
      <Accordion
        items={[
          {
            id: "request",
            label: t("how"),
            content: t("instructions"),
          },
          {
            id: "status",
            label: t("status"),
            content: <Link to={href("customer", lang)}>{t("openRequests")}</Link>,
          },
        ]}
      />
    </Card>
  );
});
