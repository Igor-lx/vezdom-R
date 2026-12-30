import { Trans, useTranslation } from "react-i18next";
import { InformationLayout } from "@/components/InformationLayout/InformationLayout";
import { htmlLanguage } from "@/shared/config/locale";
import { href } from "@/shared/config/routes";
import { useSectionPages } from "@/shared/navigation/useSectionPages";
import { useSiteLocale } from "@/shared/navigation/useSiteLocale";
import { useStyleMap } from "@/shared/styles";
import { Link } from "@/shared/ui";
import { termsUpdatedOn } from "./config";
import type { TermsPageProps } from "./types";
import styles from "./TermsPage.module.scss";

export function TermsPage({ classNames }: TermsPageProps) {
  const { t } = useTranslation("terms");
  const locale = useSiteLocale();
  const pages = useSectionPages();
  const s = useStyleMap(styles, classNames);
  const updated = new Intl.DateTimeFormat(htmlLanguage(locale.lang), {
    dateStyle: "long",
    timeZone: "UTC",
  }).format(new Date(termsUpdatedOn));
  return (
    <InformationLayout heading={t("termsOfUse")} classNames={classNames}>
      <h2>{t("terms.general")}</h2>
      <p>{t("terms.purpose")}</p>
      <p>
        <Trans
          ns="terms"
          i18nKey="terms.acceptance"
          components={{ policy: <Link to={href(pages.privacy, locale)} selectable /> }}
        />
      </p>
      <h2>{t("terms.use")}</h2>
      <p>{t("terms.conduct")}</p>
      <p>{t("terms.restrictions")}</p>
      <h2>{t("terms.responsibility")}</h2>
      <p>{t("terms.matching")}</p>
      <p>{t("terms.agreement")}</p>
      <p>{t("terms.liability")}</p>
      <h2>{t("terms.changes")}</h2>
      <p>{t("terms.revision")}</p>
      <p className={s.updated}>
        {t("terms.updated")} <time dateTime={termsUpdatedOn}>{updated}</time>
      </p>
    </InformationLayout>
  );
}
