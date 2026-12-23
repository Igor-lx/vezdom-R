import { useOutletContext } from "react-router-dom";
import { PageTitle } from "@/components/PageTitle/PageTitle";
import { profiles, responseModes } from "@/mocks/data/scenarios";
import { useScenario } from "@/mocks/useScenario";
import type { Language } from "@/shared/config/routes";
import { DataPreview } from "./DataPreview";
import { Scenarios } from "./Scenarios";
import s from "./MocksPage.module.scss";

export function MocksPage() {
  const lang = useOutletContext<Language>();
  const { scenario } = useScenario();
  return (
    <>
      <PageTitle>Моки</PageTitle>
      <div className={s.row}>
        <Scenarios />
        <span>
          {profiles[scenario.profile]} · {responseModes[scenario.mode]} · {scenario.delay} мс
        </span>
      </div>
      <DataPreview lang={lang} />
    </>
  );
}
