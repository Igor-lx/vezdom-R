import type { MocksPageProps } from "./types";
import { useStyleMap } from "@/shared/styles";
import { useTranslation } from "react-i18next";
import { useOutletContext } from "react-router-dom";
import { PageTitle } from "@/components/PageTitle/PageTitle";
import { useScenario } from "@/mocks/useScenario";
import type { Language } from "@/shared/config/routes";
import { DataPreview } from "./DataPreview";
import { Scenarios } from "./Scenarios";
import styles from "./MocksPage.module.scss";

export function MocksPage({ classNames }: MocksPageProps) {
  const s = useStyleMap(styles, classNames);
  const { t } = useTranslation("dev");
  const lang = useOutletContext<Language>();
  const { scenario } = useScenario();
  return (
    <>
      <PageTitle>{t("mocks")}</PageTitle>
      <div className={s.row}>
        <Scenarios />
        <span>
          {t(`profiles.${scenario.profile}`)} · {t(`modes.${scenario.mode}`)} ·{" "}
          {t("duration", { ms: scenario.delay })}
        </span>
      </div>
      <DataPreview lang={lang} />
    </>
  );
}
