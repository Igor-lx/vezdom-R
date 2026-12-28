import { useTranslation } from "react-i18next";
import { InformationLayout } from "@/components/InformationLayout/InformationLayout";
import type { InformationStyles } from "@/components/InformationLayout/types";
import { useStyleMap } from "@/shared/styles";
import styles from "./PrivacyPage.module.scss";

export function PrivacyPage({ classNames }: InformationStyles) {
  const { t } = useTranslation("terms");
  const s = useStyleMap(styles, classNames);
  return (
    <InformationLayout heading={t("privacy.title")} classNames={s}>
      <h2>{t("privacy.summary")}</h2>
      <p>{t("privacy.matching")}</p>
      <p>{t("privacy.demo")}</p>
      <h2>{t("cookie.settings")}</h2>
      <p>{t("cookie.description")}</p>
    </InformationLayout>
  );
}
