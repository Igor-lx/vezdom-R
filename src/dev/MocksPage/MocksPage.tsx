import type { MocksPageProps } from "./types";
import { useStyleMap } from "@/shared/styles";
import { useTranslation } from "react-i18next";
import { PageTitle } from "@/components/PageTitle/PageTitle";
import { useLoginProfile, useScenario } from "@/mocks/useScenario";
import { DataPreview } from "./DataPreview";
import { Scenarios } from "./Scenarios";
import styles from "./MocksPage.module.scss";

function ScenarioSummary({ classNames }: MocksPageProps) {
  const s = useStyleMap(styles, classNames);
  const { t } = useTranslation("dev");
  const { scenario } = useScenario();
  const { loginProfile } = useLoginProfile();
  return (
    <div className={s.summary}>
      <span>
        {t("currentSession")} · <strong>{t(`profiles.${scenario.profile}`)}</strong>
      </span>
      <span>
        {t("loginProfile")} · <strong>{t(`profiles.${loginProfile}`)}</strong>
      </span>
      <span>
        {t("otherTelegram")} · <strong>{t(`telegramStates.${scenario.otherTelegram}`)}</strong>
      </span>
      <span>
        {t(`modes.${scenario.mode}`)} · {t("duration", { ms: scenario.delay })}
      </span>
    </div>
  );
}

export function MocksPage({ classNames }: MocksPageProps) {
  const s = useStyleMap(styles, classNames);
  const { t } = useTranslation("dev");
  return (
    <>
      <PageTitle>{t("mocks")}</PageTitle>
      <div className={s.row}>
        <Scenarios />
        <ScenarioSummary classNames={classNames} />
      </div>
      <DataPreview />
    </>
  );
}
