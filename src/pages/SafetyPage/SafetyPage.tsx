import { useTranslation } from "react-i18next";
import { InformationLayout } from "@/components/InformationLayout/InformationLayout";
import { SupportContact } from "@/components/SupportContact/SupportContact";
import type { SafetyPageProps } from "./types";

const recommendations = [
  "safety.scope",
  "safety.costs",
  "safety.credentials",
  "safety.records",
  "safety.data",
  "safety.advance",
] as const;

export function SafetyPage({ classNames }: SafetyPageProps) {
  const { t } = useTranslation("terms");
  return (
    <InformationLayout heading={t("safety")} classNames={classNames}>
      <h2>{t("safety.recommendations")}</h2>
      <p>{t("safety.intro")}</p>
      <ul>
        {recommendations.map((key) => (
          <li key={key}>{t(key)}</li>
        ))}
      </ul>
      <p>{t("safety.report")}</p>
      <SupportContact classNames={classNames} />
    </InformationLayout>
  );
}
