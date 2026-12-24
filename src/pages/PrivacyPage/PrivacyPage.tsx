import type { PrivacyPageProps } from "./types";
import { useStyleMap } from "@/shared/styles";
import styles from "./PrivacyPage.module.scss";
import { useTranslation } from "react-i18next";
import { PageTitle } from "@/components/PageTitle/PageTitle";

export function PrivacyPage({ classNames }: PrivacyPageProps) {
  const { t } = useTranslation();
  const s = useStyleMap(styles, classNames);
  return (
    <>
      <PageTitle classNames={classNames}>{t("privacy")}</PageTitle>
      <section className={s.content}>
        <h2>{t("privacy.summary", { ns: "terms" })}</h2>
        <p>{t("privacy.matching", { ns: "terms" })}</p>
        <p>{t("privacy.demo", { ns: "terms" })}</p>
        <h2>{t("cookie.settings", { ns: "terms" })}</h2>
        <p>{t("cookie.description", { ns: "terms" })}</p>
      </section>
    </>
  );
}
