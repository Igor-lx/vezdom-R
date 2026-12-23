import type { DataPreviewProps, Source } from "./types";
import { useStyleMap } from "@/shared/styles";
import { useState } from "react";
import { AddRequest } from "./AddRequest";
import { useTranslation } from "react-i18next";
import { Select } from "@/shared/ui";
import { useScenario } from "@/mocks/useScenario";
import styles from "./MocksPage.module.scss";
import { sources } from "./sources";
import { SessionPreview } from "./SessionPreview";
import { List } from "./List";

export function DataPreview({ lang, classNames }: DataPreviewProps) {
  const s = useStyleMap(styles, classNames);
  const { t } = useTranslation("dev");
  const [source, setSource] = useState<Source>("requests");
  const { scenario } = useScenario();
  return (
    <div className={s.data}>
      <Select
        label={t("source")}
        value={source}
        onChange={(e) => setSource(e.target.value as Source)}
      >
        {sources.map((k) => (
          <option key={k} value={k}>
            {t(`sources.${k}`)}
          </option>
        ))}
      </Select>
      {source === "requests" && (
        <AddRequest
          lang={lang}
          key={scenario.profile}
          disabled={scenario.mode === "empty" || scenario.mode === "many"}
        />
      )}
      {source === "session" ? (
        <SessionPreview classNames={classNames} lang={lang} />
      ) : (
        <List classNames={classNames} source={source} />
      )}
    </div>
  );
}
