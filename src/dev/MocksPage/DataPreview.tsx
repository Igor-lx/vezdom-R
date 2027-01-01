import type { DataPreviewProps, Source } from "./types";
import { useStyleMap } from "@/shared/styles";
import { useState } from "react";
import { AddRequest } from "./AddRequest";
import { useTranslation } from "react-i18next";
import { Select } from "@/shared/ui";
import { isPersonal } from "@/mocks/data/scenarios";
import { useScenario } from "@/mocks/useScenario";
import styles from "./MocksPage.module.scss";
import { sources } from "./sources";
import { SessionPreview } from "./SessionPreview";
import { List } from "./List";

export function DataPreview({ classNames }: DataPreviewProps) {
  const s = useStyleMap(styles, classNames);
  const { t } = useTranslation("dev");
  const [source, setSource] = useState<Source>("requests");
  const { scenario } = useScenario();
  const blocked = source === "requests" && !isPersonal(scenario.profile);
  return (
    <div className={s.data}>
      <Select
        label={t("source")}
        value={source}
        onChange={(e) => {
          const selected = sources.find((key) => key === e.target.value);
          if (selected) setSource(selected);
        }}
      >
        {sources.map((k) => (
          <option key={k} value={k}>
            {t(`sources.${k}`)}
          </option>
        ))}
      </Select>
      {source === "requests" && !blocked && (
        <AddRequest
          key={scenario.revision}
          revision={scenario.revision}
          disabled={scenario.mode === "empty" || scenario.mode === "many"}
        />
      )}
      {blocked ? (
        <p>{t("requestsLogin")}</p>
      ) : source === "session" ? (
        <SessionPreview classNames={classNames} />
      ) : (
        <List classNames={classNames} source={source} />
      )}
    </div>
  );
}
